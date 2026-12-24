import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseGrid } from "@/components/cards/course-card";
import { CourseBrowser } from "@/components/courses/course-browser";
import { CourseNotice } from "@/components/courses/course-notice";
import { PageHero, Section } from "@/components/ui/section";
import { getPublishedCourses } from "@/lib/courses/public";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse Education Bangladesh courses for university admission, HSC support and crash revision.",
};

export default async function CoursesPage() {
  const courses = await getPublishedCourses();

  return (
    <>
      <PageHero
        eyebrow="Courses"
        title="Find the right course"
        description="Physics and Chemistry courses for HSC students and university admission candidates."
        breadcrumb={[{ label: "Courses" }]}
      />
      <Section>
        {courses && courses.length > 0 ? (
          <Suspense fallback={<CourseGrid courses={courses} />}>
            <CourseBrowser courses={courses} />
          </Suspense>
        ) : (
          <CourseNotice failed={courses === null} />
        )}
      </Section>
    </>
  );
}
