import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CourseGrid } from "@/components/cards/course-card";
import { TeacherCard } from "@/components/cards/teacher-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icons";
import { PageHero, SampleNotice, Section, SectionHeading } from "@/components/ui/section";
import {
  coursePrice,
  courses,
  getCategory,
  getCourse,
} from "@/lib/data/courses";
import { getTeacher } from "@/lib/data/teachers";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return courses.map((course) => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) return {};
  return { title: course.title, description: course.summary };
}

/**
 * Reading `params` ties content to one URL, so it must sit inside <Suspense>.
 * That keeps the shared App Shell instant (Cache Components + Partial Prefetching).
 */
export default function CoursePage({ params }: Props) {
  return (
    <Suspense fallback={<div aria-busy="true" className="min-h-96" />}>
      <CourseDetails params={params} />
    </Suspense>
  );
}

async function CourseDetails({ params }: Props) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const category = getCategory(course.category);
  const teachers = course.teacherIds.flatMap((id) => getTeacher(id) ?? []);
  const related = courses
    .filter((item) => item.slug !== course.slug && item.category === course.category)
    .slice(0, 3);

  const facts = [
    { icon: "clock", label: "Duration", value: course.duration },
    { icon: "target", label: "Level", value: course.level },
    { icon: "users", label: "Teacher", value: teachers.map((t) => t.name).join(", ") },
  ] as const;

  return (
    <>
      <PageHero
        eyebrow={category?.label}
        title={course.title}
        description={course.summary}
        breadcrumb={[{ label: "Courses", href: "/courses" }, { label: course.title }]}
      >
        <ButtonLink href={`/enroll?course=${course.slug}`} variant="accent" size="lg">
          Enroll in this course
        </ButtonLink>
        <ButtonLink href="/contact" variant="secondary" size="lg">
          Ask a question
        </ButtonLink>
      </PageHero>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
          <div className="min-w-0 space-y-10">
            <SampleNotice>
              Duration, level and syllabus are sample content and will be confirmed.
            </SampleNotice>

            <div>
              <h2>About this course</h2>
              <p className="mt-3 text-lg text-muted">{course.description}</p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {course.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <span className="grid size-7 place-items-center rounded-full bg-success-100 text-success-700">
                      <Icon name="check" className="size-4" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2>Syllabus</h2>
              <div className="mt-4 space-y-3">
                {course.syllabus.map((unit, index) => (
                  <details
                    key={unit.title}
                    className="group rounded-card border border-line bg-surface open:shadow-card"
                    open={index === 0}
                  >
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="mr-2 text-accent">{index + 1}.</span>
                        {unit.title}
                      </span>
                      <Icon
                        name="chevron"
                        className="transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <ul className="list-disc space-y-1 px-5 pb-5 pl-10 text-muted">
                      {unit.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                  </details>
                ))}
              </div>
            </div>
          </div>

          <aside aria-label="Course summary" className="lg:sticky lg:top-24">
            <Card className="space-y-5">
              <div>
                <p className="text-sm text-muted">Course fee</p>
                <p className="text-3xl font-bold">{coursePrice(course)}</p>
              </div>
              <dl className="space-y-3 border-t border-line pt-4">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex items-start gap-3">
                    <Icon name={fact.icon} className="mt-1 size-4 text-accent" />
                    <div>
                      <dt className="text-sm text-muted">{fact.label}</dt>
                      <dd className="font-medium">{fact.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <ButtonLink
                href={`/enroll?course=${course.slug}`}
                variant="accent"
                size="lg"
                fullWidth
              >
                Enroll now
              </ButtonLink>
              <Badge className="w-full justify-center">Payment steps shared after you enroll</Badge>
            </Card>
          </aside>
        </div>
      </Section>

      <Section tone="surface">
        <SectionHeading
          eyebrow="Your teacher"
          title={teachers.length > 1 ? "Your teachers" : "Meet your teacher"}
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher) => (
            <li key={teacher.id} className="min-w-0">
              <TeacherCard teacher={teacher} />
            </li>
          ))}
        </ul>
      </Section>

      {related.length > 0 ? (
        <Section>
          <SectionHeading eyebrow="Keep exploring" title="Related courses" />
          <CourseGrid courses={related} />
        </Section>
      ) : null}
    </>
  );
}
