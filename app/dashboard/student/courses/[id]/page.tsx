import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionForm, SubmitButton } from "@/components/dashboard/courses/action-form";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { requireRole } from "@/lib/auth/session";
import { isUuid } from "@/lib/courses/validation";
import { setProgress } from "@/lib/lms/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My course", robots: { index: false } };

type Lesson = { id: string; title: string; description: string | null; type: string; url: string | null; pdfUrl: string | null; classNotesUrl: string | null; text: string | null; done: boolean };
type Content = { title: string; modules: { id: string; title: string; lessons: Lesson[] }[] };


async function Course({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("student");
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("course_content", { p_course: id });
  if (error) throw new Error("Could not load the course.");
  if (!data) notFound(); // No active access looks the same as no such course.
  const course = data as Content;

  return (
    <>
      <h1 className="text-3xl">{course.title}</h1>
      {course.modules.map((unit) => (
        <section key={unit.id} className="space-y-3">
          <h2 className="text-xl">{unit.title}</h2>
          {unit.lessons.map((lesson) => (
            <Card key={lesson.id} className="space-y-2">
              <h3 className="font-semibold">{lesson.title}</h3>
              {lesson.description ? <p className="text-muted">{lesson.description}</p> : null}
              {lesson.url && /^https?:\/\//i.test(lesson.url) ? (
                <a className="block font-semibold underline" href={lesson.url} target="_blank" rel="noopener noreferrer">
                  Watch YouTube class
                </a>
              ) : null}
              {lesson.pdfUrl && /^https?:\/\//i.test(lesson.pdfUrl) ? (
                <a className="block font-semibold underline" href={lesson.pdfUrl} target="_blank" rel="noopener noreferrer">
                  Open PDF
                </a>
              ) : null}
              {lesson.classNotesUrl && /^https?:\/\//i.test(lesson.classNotesUrl) ? (
                <a className="block font-semibold underline" href={lesson.classNotesUrl} target="_blank" rel="noopener noreferrer">
                  Open class notes
                </a>
              ) : null}
              {lesson.text ? <div className="whitespace-pre-line break-words">{lesson.text}</div> : null}
              <ActionForm action={setProgress} quiet>
                <input type="hidden" name="lesson" value={lesson.id} />
                <input type="hidden" name="done" value={String(!lesson.done)} />
                <SubmitButton variant={lesson.done ? "ghost" : "secondary"}>
                  {lesson.done ? "Done. Mark as not done" : "Mark as done"}
                </SubmitButton>
              </ActionForm>
            </Card>
          ))}
        </section>
      ))}
    </>
  );
}

export default function CourseContentPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Container className="max-w-3xl space-y-6 py-8">
      <Link className="underline" href="/dashboard/student">Back to dashboard</Link>
      <Suspense fallback={<p>Loading…</p>}>
        <Course params={params} />
      </Suspense>
    </Container>
  );
}
