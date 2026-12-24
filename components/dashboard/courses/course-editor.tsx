import { notFound } from "next/navigation";
import {
  assignTeacher,
  changeStatus,
  deleteLesson,
  deleteModule,
  moveModule,
  removeTeacher,
} from "@/app/dashboard/owner/courses/actions";
import { ActionForm, SubmitButton } from "@/components/dashboard/courses/action-form";
import { CourseForm } from "@/components/dashboard/courses/course-form";
import { CourseStatusBadge } from "@/components/dashboard/courses/status-badge";
import { LessonForm, ModuleForm } from "@/components/dashboard/courses/syllabus-forms";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/input";
import { getCourseForEdit, type AdminModule, type TeacherOption } from "@/lib/courses/admin";
import { contentTypes } from "@/lib/data/courses";

type Data = NonNullable<Awaited<ReturnType<typeof getCourseForEdit>>>;

const summaryStyles = "flex min-h-11 cursor-pointer items-center font-semibold";

function StatusPanel({ id, status, slug }: { id: string; status: Data["course"]["status"]; slug: string }) {
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl">Status</h2>
        <CourseStatusBadge status={status} />
      </div>
      {status === "published" ? (
        <ButtonLink href={`/courses/${slug}`} variant="ghost">
          View public page
        </ButtonLink>
      ) : (
        <p className="text-muted">The public cannot see this course.</p>
      )}
      <ActionForm action={changeStatus} className="space-y-3">
        <input type="hidden" name="courseId" value={id} />
        <div className="flex flex-wrap gap-3">
          {status === "published" ? (
            <SubmitButton name="intent" value="unpublish" variant="secondary">
              Unpublish to draft
            </SubmitButton>
          ) : null}
          {status === "archived" ? (
            <SubmitButton name="intent" value="restore" variant="secondary">
              Restore as draft
            </SubmitButton>
          ) : (
            <SubmitButton name="intent" value="archive" variant="ghost">
              Archive
            </SubmitButton>
          )}
        </div>
      </ActionForm>
    </Card>
  );
}

function teacherLabel(option: TeacherOption | undefined, id: string): string {
  return option?.full_name || option?.email || `Teacher account ${id.slice(0, 8)}`;
}

function Teachers({ data }: { data: Data }) {
  const { course, teacherIds, teachers } = data;
  const available = teachers.options?.filter((option) => !teacherIds.includes(option.id)) ?? [];

  return (
    <Card className="space-y-4">
      <h2 className="text-xl">Teachers</h2>
      {teacherIds.length === 0 ? <p className="text-muted">No teacher assigned.</p> : null}
      <ul className="space-y-2">
        {teacherIds.map((id) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-2">
            <span className="min-w-0 break-words font-medium">
              {teacherLabel(teachers.options?.find((option) => option.id === id), id)}
            </span>
            <ActionForm action={removeTeacher} className="space-y-2">
              <input type="hidden" name="courseId" value={course.id} />
              <input type="hidden" name="teacherId" value={id} />
              <SubmitButton variant="ghost">Remove</SubmitButton>
            </ActionForm>
          </li>
        ))}
      </ul>

      {teachers.options === null ? (
        <p role="alert" className="text-sm text-muted">
          {teachers.reason === "setup" ? (
            <>
              To choose teachers, run{" "}
              <code className="break-all">supabase/migrations/20261223_course_teacher_names.sql</code> in the
              Supabase SQL Editor, then reload.
            </>
          ) : (
            "Your account needs both manage_courses and manage_teachers to assign teachers."
          )}
        </p>
      ) : available.length === 0 ? (
        <p className="text-sm text-muted">
          {teachers.options.length === 0 ? "There are no teacher accounts yet." : "All teachers are assigned."}
        </p>
      ) : (
        <ActionForm action={assignTeacher} resetOnSuccess className="space-y-3">
          <input type="hidden" name="courseId" value={course.id} />
          <Field label="Add a teacher" htmlFor={`teacher-${course.id}`}>
            <Select id={`teacher-${course.id}`} name="teacherId" defaultValue="">
              <option value="">Select a teacher</option>
              {available.map((option) => (
                <option key={option.id} value={option.id}>
                  {teacherLabel(option, option.id)}
                </option>
              ))}
            </Select>
          </Field>
          <SubmitButton variant="secondary">Assign</SubmitButton>
        </ActionForm>
      )}
    </Card>
  );
}

function MoveButton({ courseId, moduleId, direction, disabled, title }: {
  courseId: string;
  moduleId: string;
  direction: "up" | "down";
  disabled: boolean;
  title: string;
}) {
  return (
    <ActionForm action={moveModule} quiet className="space-y-2">
      <input type="hidden" name="courseId" value={courseId} />
      <input type="hidden" name="moduleId" value={moduleId} />
      <input type="hidden" name="direction" value={direction} />
      <SubmitButton variant="secondary" disabled={disabled} aria-label={`Move ${title} ${direction}`}>
        {direction === "up" ? "↑" : "↓"}
      </SubmitButton>
    </ActionForm>
  );
}

function ModuleCard({ courseId, module, index, count }: {
  courseId: string;
  module: AdminModule;
  index: number;
  count: number;
}) {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg">
            <span className="mr-2 text-accent">{index + 1}.</span>
            {module.title}
          </h3>
          {module.description ? <p className="whitespace-pre-line text-muted">{module.description}</p> : null}
        </div>
        <div className="flex gap-2">
          <MoveButton courseId={courseId} moduleId={module.id} title={module.title} direction="up" disabled={index === 0} />
          <MoveButton courseId={courseId} moduleId={module.id} title={module.title} direction="down" disabled={index === count - 1} />
        </div>
      </div>

      {module.lessons.length === 0 ? <p className="text-sm text-muted">No lessons yet.</p> : null}
      <ul className="space-y-2">
        {module.lessons.map((lesson) => (
          <li key={lesson.id} className="rounded-control border border-line px-3">
            <details>
              <summary className={summaryStyles}>
                <span className="min-w-0 break-words">
                  {lesson.title}
                  <span className="ml-2 text-sm font-normal text-muted">
                    {contentTypes.find((item) => item.id === lesson.content_type)?.label}
                    {lesson.is_preview ? " · Preview" : ""}
                  </span>
                </span>
              </summary>
              <div className="space-y-3 py-3">
                <LessonForm courseId={courseId} moduleId={module.id} lesson={lesson} />
                <ActionForm action={deleteLesson} confirm={`Delete the lesson "${lesson.title}"?`} className="space-y-2">
                  <input type="hidden" name="courseId" value={courseId} />
                  <input type="hidden" name="moduleId" value={module.id} />
                  <input type="hidden" name="lessonId" value={lesson.id} />
                  <SubmitButton variant="ghost">Delete lesson</SubmitButton>
                </ActionForm>
              </div>
            </details>
          </li>
        ))}
      </ul>

      <details>
        <summary className={summaryStyles}>+ Add lesson</summary>
        <div className="pt-3">
          <LessonForm courseId={courseId} moduleId={module.id} />
        </div>
      </details>
      <details>
        <summary className={summaryStyles}>Edit or delete module</summary>
        <div className="space-y-3 pt-3">
          <ModuleForm courseId={courseId} module={module} />
          <ActionForm action={deleteModule} confirm={`Delete "${module.title}" and all its lessons?`} className="space-y-2">
            <input type="hidden" name="courseId" value={courseId} />
            <input type="hidden" name="moduleId" value={module.id} />
            <SubmitButton variant="ghost">Delete module</SubmitButton>
          </ActionForm>
        </div>
      </details>
    </Card>
  );
}

export async function CourseEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getCourseForEdit(id);
  if (!data) notFound();
  const { course, modules } = data;

  return (
    // Keyed by course, so one course's form never shows another's values.
    <div key={course.id} className="space-y-6">
      <h1 className="break-words text-3xl">{course.title}</h1>
      <StatusPanel id={course.id} status={course.status} slug={course.slug} />
      <Card>
        <h2 className="mb-4 text-xl">Course details</h2>
        <CourseForm course={course} />
      </Card>
      <Teachers data={data} />
      <section aria-labelledby="syllabus" className="space-y-4">
        <h2 id="syllabus" className="text-2xl">Syllabus</h2>
        {modules.length === 0 ? <p className="text-muted">No modules yet.</p> : null}
        {modules.map((module, index) => (
          <ModuleCard key={module.id} courseId={course.id} module={module} index={index} count={modules.length} />
        ))}
        <Card className="space-y-3">
          <h3 className="text-lg">Add a module</h3>
          <ModuleForm courseId={course.id} />
        </Card>
      </section>
    </div>
  );
}
