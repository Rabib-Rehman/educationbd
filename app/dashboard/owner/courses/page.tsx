import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CourseStatusBadge } from "@/components/dashboard/courses/status-badge";
import { Loading } from "@/components/dashboard/students/parts";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listCourses } from "@/lib/courses/admin";
import { coursePrice, getCategory } from "@/lib/data/courses";

export const metadata: Metadata = { title: "Courses", robots: { index: false } };

async function CourseList() {
  const courses = await listCourses();
  if (courses.length === 0) {
    return (
      <Card>
        <p>No courses yet. Create your first one.</p>
      </Card>
    );
  }

  return (
    <ul className="space-y-3">
      {courses.map((course) => (
        <li key={course.id}>
          <Link
            href={`/dashboard/owner/courses/${course.id}`}
            className="block rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-periwinkle-500"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="min-w-0 break-words font-semibold">{course.title}</p>
              <CourseStatusBadge status={course.status} />
            </div>
            <p className="mt-1 text-sm text-muted">
              {[getCategory(course.category)?.label, coursePrice(course.price), course.featured ? "Featured" : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function OwnerCoursesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Courses</h1>
        <ButtonLink href="/dashboard/owner/courses/new">New course</ButtonLink>
      </div>
      <Suspense fallback={<Loading />}>
        <CourseList />
      </Suspense>
    </div>
  );
}
