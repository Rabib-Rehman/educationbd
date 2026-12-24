import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import { coursePrice, getCategory, type Course } from "@/lib/data/courses";

export function CourseCard({ course }: { course: Course }) {
  const category = getCategory(course.category);
  const teacherNames = course.teacherNames.join(", ");

  return (
    <article className="flex h-full flex-col rounded-card border border-line bg-surface p-5 shadow-card transition-shadow hover:shadow-raised sm:p-6">
      <Badge className="self-start">{category?.label}</Badge>
      <h3 className="mt-4">{course.title}</h3>
      <p className="mt-2 text-muted">{course.summary}</p>

      <dl className="mt-5 space-y-2 text-sm">
        {course.duration ? (
          <div className="flex items-center gap-2">
            <Icon name="clock" className="size-4 text-accent" />
            <dt className="sr-only">Duration</dt>
            <dd>{course.duration}</dd>
          </div>
        ) : null}
        {teacherNames ? (
          <div className="flex items-center gap-2">
            <Icon name="users" className="size-4 text-accent" />
            <dt className="sr-only">Teacher</dt>
            <dd>{teacherNames}</dd>
          </div>
        ) : null}
        <div className="flex items-center gap-2">
          <Icon name="tag" className="size-4 text-accent" />
          <dt className="sr-only">Fee</dt>
          <dd className="font-semibold">{coursePrice(course.price)}</dd>
        </div>
      </dl>

      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        <Link
          href={`/courses/${course.slug}`}
          className={buttonStyles({ variant: "primary" })}
        >
          View course
          <span className="sr-only"> {course.title}</span>
        </Link>
        <Link
          href={`/dashboard/student/enroll?course=${course.slug}`}
          className={buttonStyles({ variant: "ghost" })}
        >
          Enroll
          <span className="sr-only"> in {course.title}</span>
        </Link>
      </div>
    </article>
  );
}

export function CourseGrid({ courses }: { courses: Course[] }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course) => (
        <li key={course.slug} className="min-w-0">
          <CourseCard course={course} />
        </li>
      ))}
    </ul>
  );
}

