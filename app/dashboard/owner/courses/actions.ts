"use server";

import { updateTag, refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth/session";
import { COURSES_TAG } from "@/lib/courses/public";
import {
  formText,
  isUuid,
  parseCourse,
  parseLesson,
  parseModule,
  type FieldErrors,
} from "@/lib/courses/validation";
import type { CourseStatus } from "@/lib/data/courses";
import { createClient } from "@/lib/supabase/server";

/*
 * Every exported function here can be called directly over the network, so each
 * one checks the Owner role first and validates everything it receives.
 */

export type ActionState = { ok?: string; error?: string; fieldErrors?: FieldErrors };

type DbError = { code?: string; message: string };

const INVALID: ActionState = { error: "That item no longer exists. Reload the page." };
const CHECK_FIELDS = "Please check the highlighted fields.";

async function ownerClient() {
  const user = await requireRole("owner_admin");
  return { user, supabase: await createClient() };
}

function dbFailure(error: DbError): ActionState {
  if (error.code === "23505" && error.message.includes("slug")) {
    return {
      error: CHECK_FIELDS,
      fieldErrors: { slug: "Another course already uses this address. Choose a different one." },
    };
  }
  if (error.code === "23503") {
    return { error: "This has enrollment or payment records. Archive the course instead of deleting it." };
  }
  console.error("Course change failed:", error.code, error.message);
  if (error.code === "42501") {
    return { error: "The database refused this change. Check your manage_courses permission." };
  }
  return { error: "Could not save. Please try again." };
}

/** Expires the public pages and reloads the current screen. */
function changed(message: string): ActionState {
  updateTag(COURSES_TAG);
  refresh();
  return { ok: message };
}

// --- Courses ---------------------------------------------------------------

export async function createCourse(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { user, supabase } = await ownerClient();
  const publish = form.get("intent") === "publish";
  const parsed = parseCourse(form, publish);
  if (parsed.errors) return { error: CHECK_FIELDS, fieldErrors: parsed.errors };

  const { data, error } = await supabase
    .from("courses")
    .insert({
      ...parsed.data,
      status: publish ? "published" : "draft",
      published_at: publish ? new Date().toISOString() : null,
      created_by: user.id,
    })
    .select("id")
    .single();
  if (error) return dbFailure(error);

  updateTag(COURSES_TAG);
  redirect(`/dashboard/owner/courses/${data.id}`);
}

export async function updateCourse(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const id = form.get("courseId");
  if (!isUuid(id)) return INVALID;

  const current = await supabase.from("courses").select("status").eq("id", id).maybeSingle();
  if (current.error) return dbFailure(current.error);
  if (!current.data) return INVALID;

  const status = current.data.status as CourseStatus;
  const publish = form.get("intent") === "publish" && status === "draft";
  const parsed = parseCourse(form, publish || status === "published");
  if (parsed.errors) return { error: CHECK_FIELDS, fieldErrors: parsed.errors };

  const { data, error } = await supabase
    .from("courses")
    .update({
      ...parsed.data,
      ...(publish ? { status: "published", published_at: new Date().toISOString() } : {}),
    })
    .eq("id", id)
    .eq("status", status)
    .select("id");
  if (error) return dbFailure(error);
  if (data.length === 0) return INVALID;

  return changed(publish ? "Saved and published." : "Changes saved.");
}

const transitions = {
  unpublish: { from: ["published"], to: "draft", done: "Unpublished. It is a draft again." },
  archive: { from: ["draft", "published"], to: "archived", done: "Course archived." },
  restore: { from: ["archived"], to: "draft", done: "Restored as a draft." },
} as const;

export async function changeStatus(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const id = form.get("courseId");
  const intent = formText(form, "intent");
  if (!isUuid(id) || !(intent === "unpublish" || intent === "archive" || intent === "restore")) {
    return INVALID;
  }
  const transition = transitions[intent];

  const { data, error } = await supabase
    .from("courses")
    .update({
      status: transition.to,
      ...(transition.to === "draft" ? { published_at: null } : {}),
    })
    .eq("id", id)
    .in("status", [...transition.from])
    .select("id");
  if (error) return dbFailure(error);
  if (data.length === 0) return INVALID;

  return changed(transition.done);
}

// --- Modules and lessons ---------------------------------------------------

type Client = Awaited<ReturnType<typeof createClient>>;
type Parent = { table: "course_modules"; column: "course_id" } | { table: "course_lessons"; column: "module_id" };

const moduleParent: Parent = { table: "course_modules", column: "course_id" };
const lessonParent: Parent = { table: "course_lessons", column: "module_id" };

/** Adds a row after the last one. Retries once if two saves pick the same position. */
async function append(supabase: Client, parent: Parent, parentId: string, values: object) {
  for (let attempt = 0; ; attempt++) {
    const last = await supabase
      .from(parent.table)
      .select("position")
      .eq(parent.column, parentId)
      .order("position", { ascending: false })
      .limit(1);
    if (last.error) return last.error;

    const position = last.data.length > 0 ? last.data[0].position + 1 : 0;
    const { error } = await supabase
      .from(parent.table)
      .insert({ ...values, [parent.column]: parentId, position });
    if (!error || error.code !== "23505" || attempt > 0) return error;
  }
}

/** True when the module exists and belongs to the course. */
async function moduleInCourse(supabase: Client, moduleId: string, courseId: string) {
  const { data } = await supabase
    .from("course_modules")
    .select("id")
    .eq("id", moduleId)
    .eq("course_id", courseId);
  return data?.length === 1;
}

export async function saveModule(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const courseId = form.get("courseId");
  const moduleId = form.get("moduleId");
  if (!isUuid(courseId) || (moduleId !== null && !isUuid(moduleId))) return INVALID;

  const parsed = parseModule(form);
  if (parsed.errors) return { error: CHECK_FIELDS, fieldErrors: parsed.errors };

  if (moduleId === null) {
    const error = await append(supabase, moduleParent, courseId, parsed.data);
    return error ? dbFailure(error) : changed("Module added.");
  }

  const { data, error } = await supabase
    .from("course_modules")
    .update(parsed.data)
    .eq("id", moduleId)
    .eq("course_id", courseId)
    .select("id");
  if (error) return dbFailure(error);
  return data.length === 0 ? INVALID : changed("Module saved.");
}

export async function deleteModule(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const courseId = form.get("courseId");
  const moduleId = form.get("moduleId");
  if (!isUuid(courseId) || !isUuid(moduleId)) return INVALID;

  // The database deletes the module's lessons with it.
  const { data, error } = await supabase
    .from("course_modules")
    .delete()
    .eq("id", moduleId)
    .eq("course_id", courseId)
    .select("id");
  if (error) return dbFailure(error);
  return data.length === 0 ? INVALID : changed("Module deleted.");
}

export async function moveModule(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const courseId = form.get("courseId");
  const moduleId = form.get("moduleId");
  const direction = form.get("direction");
  if (!isUuid(courseId) || !isUuid(moduleId) || (direction !== "up" && direction !== "down")) {
    return INVALID;
  }

  const list = await supabase
    .from("course_modules")
    .select("id, position")
    .eq("course_id", courseId)
    .order("position");
  if (list.error) return dbFailure(list.error);

  const index = list.data.findIndex((row) => row.id === moduleId);
  const current = list.data[index];
  const other = list.data[index + (direction === "up" ? -1 : 1)];
  if (!current || !other) return INVALID;

  // Positions are unique per course, so swap through a free position.
  const spare = list.data[list.data.length - 1].position + 1;
  const place = (id: string, position: number) =>
    supabase.from("course_modules").update({ position }).eq("id", id).eq("course_id", courseId);

  const first = await place(current.id, spare);
  if (first.error) return dbFailure(first.error);
  const second = await place(other.id, current.position);
  if (second.error) {
    await place(current.id, current.position);
    return dbFailure(second.error);
  }
  const third = await place(current.id, other.position);
  if (third.error) return dbFailure(third.error);

  return changed("Order updated.");
}

export async function saveLesson(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const courseId = form.get("courseId");
  const moduleId = form.get("moduleId");
  const lessonId = form.get("lessonId");
  if (!isUuid(courseId) || !isUuid(moduleId) || (lessonId !== null && !isUuid(lessonId))) {
    return INVALID;
  }

  const parsed = parseLesson(form);
  if (parsed.errors) return { error: CHECK_FIELDS, fieldErrors: parsed.errors };
  if (!(await moduleInCourse(supabase, moduleId, courseId))) return INVALID;

  if (lessonId === null) {
    const error = await append(supabase, lessonParent, moduleId, parsed.data);
    return error ? dbFailure(error) : changed("Lesson added.");
  }

  const { data, error } = await supabase
    .from("course_lessons")
    .update(parsed.data)
    .eq("id", lessonId)
    .eq("module_id", moduleId)
    .select("id");
  if (error) return dbFailure(error);
  return data.length === 0 ? INVALID : changed("Lesson saved.");
}

export async function deleteLesson(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const courseId = form.get("courseId");
  const moduleId = form.get("moduleId");
  const lessonId = form.get("lessonId");
  if (!isUuid(courseId) || !isUuid(moduleId) || !isUuid(lessonId)) return INVALID;
  if (!(await moduleInCourse(supabase, moduleId, courseId))) return INVALID;

  const { data, error } = await supabase
    .from("course_lessons")
    .delete()
    .eq("id", lessonId)
    .eq("module_id", moduleId)
    .select("id");
  if (error) return dbFailure(error);
  return data.length === 0 ? INVALID : changed("Lesson deleted.");
}

// --- Teachers --------------------------------------------------------------

export async function assignTeacher(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const courseId = form.get("courseId");
  const teacherId = form.get("teacherId");
  if (!isUuid(courseId)) return INVALID;
  if (!isUuid(teacherId)) return { error: "Choose a teacher." };

  // The database also checks that this account is a teacher.
  const { error } = await supabase
    .from("course_teachers")
    .insert({ course_id: courseId, teacher_id: teacherId });
  if (error?.code === "23505") return { error: "That teacher is already assigned." };
  return error ? dbFailure(error) : changed("Teacher assigned.");
}

export async function removeTeacher(_previous: ActionState, form: FormData): Promise<ActionState> {
  const { supabase } = await ownerClient();
  const courseId = form.get("courseId");
  const teacherId = form.get("teacherId");
  if (!isUuid(courseId) || !isUuid(teacherId)) return INVALID;

  const { data, error } = await supabase
    .from("course_teachers")
    .delete()
    .eq("course_id", courseId)
    .eq("teacher_id", teacherId)
    .select("teacher_id");
  if (error) return dbFailure(error);
  return data.length === 0 ? INVALID : changed("Teacher removed.");
}
