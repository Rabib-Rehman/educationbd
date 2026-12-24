"use client"; // The lesson fields change with the lesson type.

import { useId } from "react";
import { saveLesson, saveModule } from "@/app/dashboard/owner/courses/actions";
import { ActionForm, SubmitButton, useFormState } from "@/components/dashboard/courses/action-form";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import type { AdminLesson, AdminModule } from "@/lib/courses/admin";


function ModuleFields({ module }: { module?: AdminModule }) {
  const { state } = useFormState();
  const errors = state.fieldErrors ?? {};
  const id = useId();

  return (
    <>
      <Field label="Module title" htmlFor={`${id}-title`} error={errors.title}>
        <Input id={`${id}-title`} name="title" maxLength={150} defaultValue={module?.title} invalid={!!errors.title} />
      </Field>
      <Field label="Module description (optional)" htmlFor={`${id}-description`} hint="Visible to the public when the course is published." error={errors.description}>
        <Textarea id={`${id}-description`} name="description" maxLength={1000} className="min-h-20" defaultValue={module?.description} invalid={!!errors.description} />
      </Field>
      <SubmitButton>{module ? "Save module" : "Add module"}</SubmitButton>
    </>
  );
}

export function ModuleForm({ courseId, module }: { courseId: string; module?: AdminModule }) {
  return (
    <ActionForm action={saveModule} resetOnSuccess={!module} className="space-y-4">
      <input type="hidden" name="courseId" value={courseId} />
      {module ? <input type="hidden" name="moduleId" value={module.id} /> : null}
      <ModuleFields module={module} />
    </ActionForm>
  );
}

function LessonFields({ lesson }: { lesson?: AdminLesson }) {
  const { state } = useFormState();
  const errors = state.fieldErrors ?? {};
  const id = useId();

  // Preserve older resource values when an existing lesson is edited.
  const youtubeUrl = lesson?.content_type === "youtube" ? lesson.content_url ?? "" : "";
  const pdfUrl = lesson?.pdf_url ?? (lesson?.content_type === "pdf" ? lesson.content_url ?? "" : "");
  const notesUrl = lesson?.class_notes_url ?? (lesson?.content_type === "link" ? lesson.content_url ?? "" : "");

  return (
    <>
      <input type="hidden" name="content_type" value="youtube" />

      <Field label="Lesson title" htmlFor={`${id}-title`} error={errors.title}>
        <Input id={`${id}-title`} name="title" maxLength={150} defaultValue={lesson?.title} invalid={!!errors.title} />
      </Field>

      <Field label="YouTube video URL (required)" htmlFor={`${id}-youtube`} hint="This link is private and is shown only to students with active course access." error={errors.content_url}>
        <Input id={`${id}-youtube`} name="content_url" type="url" maxLength={2000} placeholder="https://www.youtube.com/watch?v=..." defaultValue={youtubeUrl} invalid={!!errors.content_url} required />
      </Field>

      <Field label="PDF URL (optional)" htmlFor={`${id}-pdf`} hint="You can add or change this later without republishing the course." error={errors.pdf_url}>
        <Input id={`${id}-pdf`} name="pdf_url" type="url" maxLength={2000} placeholder="https://" defaultValue={pdfUrl} invalid={!!errors.pdf_url} />
      </Field>

      <Field label="Class notes URL (optional)" htmlFor={`${id}-notes-url`} hint="For example, a Google Drive document link." error={errors.class_notes_url}>
        <Input id={`${id}-notes-url`} name="class_notes_url" type="url" maxLength={2000} placeholder="https://" defaultValue={notesUrl} invalid={!!errors.class_notes_url} />
      </Field>

      <Field label="Written class notes (optional)" htmlFor={`${id}-text`} error={errors.content_text}>
        <Textarea id={`${id}-text`} name="content_text" maxLength={20000} className="min-h-40" defaultValue={lesson?.content_text ?? ""} invalid={!!errors.content_text} />
      </Field>

      <Field label="Lesson description (optional)" htmlFor={`${id}-description`} error={errors.description}>
        <Textarea id={`${id}-description`} name="description" maxLength={1000} className="min-h-20" defaultValue={lesson?.description} invalid={!!errors.description} />
      </Field>

      <label className="flex min-h-11 items-center gap-3 font-medium">
        <input type="checkbox" name="is_preview" defaultChecked={lesson?.is_preview} className="size-5 accent-navy-900" />
        Preview lesson
      </label>

      <SubmitButton>{lesson ? "Save lesson" : "Add lesson"}</SubmitButton>
    </>
  );
}

export function LessonForm({
  courseId,
  moduleId,
  lesson,
}: {
  courseId: string;
  moduleId: string;
  lesson?: AdminLesson;
}) {
  return (
    <ActionForm action={saveLesson} resetOnSuccess={!lesson} className="space-y-4">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="moduleId" value={moduleId} />
      {lesson ? <input type="hidden" name="lessonId" value={lesson.id} /> : null}
      <LessonFields lesson={lesson} />
    </ActionForm>
  );
}
