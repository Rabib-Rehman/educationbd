import "server-only";
import { requireRole } from "@/lib/auth/session";
import { isUuid } from "@/lib/courses/validation";
import type { ContentType, CourseCategory, CourseStatus } from "@/lib/data/courses";
import { createClient } from "@/lib/supabase/server";

/*
 * Reads for the Owner course screens. Each function checks the role itself and
 * queries as the signed-in user, so Row Level Security still applies.
 */

export type AdminCourse = {
  id: string;
  slug: string;
  title: string;
  category: CourseCategory;
  level: string | null;
  summary: string;
  description: string;
  duration: string | null;
  price: number | null;
  featured: boolean;
  highlights: string[];
  status: CourseStatus;
};

export type AdminLesson = {
  id: string;
  title: string;
  description: string;
  content_type: ContentType;
  content_url: string | null;
  pdf_url: string | null;
  class_notes_url: string | null;
  content_text: string | null;
  is_preview: boolean;
  position: number;
};

export type AdminModule = {
  id: string;
  title: string;
  description: string;
  position: number;
  lessons: AdminLesson[];
};

export type TeacherOption = { id: string; full_name: string | null; email: string | null };

const courseColumns =
  "id, slug, title, category, level, summary, description, duration, price, featured, highlights, status";

function fail(what: string, error: { code?: string; message: string }): never {
  console.error(`Could not load ${what}:`, error.code, error.message);
  throw new Error(`Could not load ${what}.`);
}

function toCourse(row: AdminCourse): AdminCourse {
  return {
    ...row,
    price: row.price === null ? null : Number(row.price),
    highlights: Array.isArray(row.highlights) ? row.highlights.map(String) : [],
  };
}

export async function listCourses(): Promise<AdminCourse[]> {
  await requireRole("owner_admin");
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select(courseColumns)
    .order("updated_at", { ascending: false });
  if (error) fail("courses", error);
  return (data as unknown as AdminCourse[]).map(toCourse);
}

/** null = there is no course with this id. */
export async function getCourseForEdit(id: string) {
  await requireRole("owner_admin");
  if (!isUuid(id)) return null;
  const supabase = await createClient();

  const [course, modules, assigned, teachers] = await Promise.all([
    supabase.from("courses").select(courseColumns).eq("id", id).maybeSingle(),
    supabase
      .from("course_modules")
      .select(
        "id, title, description, position, course_lessons(id, title, description, content_type, content_url, pdf_url, class_notes_url, content_text, is_preview, position)",
      )
      .eq("course_id", id)
      .order("position"),
    supabase.from("course_teachers").select("teacher_id").eq("course_id", id),
    supabase.rpc("course_teacher_options"),
  ]);

  if (course.error) fail("the course", course.error);
  if (!course.data) return null;
  if (modules.error) fail("the syllabus", modules.error);
  if (assigned.error) fail("the course teachers", assigned.error);

  // PGRST202: the teacher migration has not been run. 42501: no permission.
  const teacherError = teachers.error?.code;
  if (teachers.error && teacherError !== "PGRST202" && teacherError !== "42501") {
    fail("teacher accounts", teachers.error);
  }

  return {
    course: toCourse(course.data as unknown as AdminCourse),
    modules: (modules.data as unknown as (Omit<AdminModule, "lessons"> & { course_lessons: AdminLesson[] })[]).map(
      ({ course_lessons, ...module }): AdminModule => ({
        ...module,
        lessons: [...course_lessons].sort((a, b) => a.position - b.position),
      }),
    ),
    teacherIds: (assigned.data as { teacher_id: string }[]).map((row) => row.teacher_id),
    teachers:
      teacherError === undefined
        ? { options: (teachers.data ?? []) as TeacherOption[] }
        : { options: null, reason: teacherError === "PGRST202" ? ("setup" as const) : ("permission" as const) },
  };
}
