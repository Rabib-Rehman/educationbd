import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseGrid } from "@/components/cards/course-card";
import { CourseBrowser } from "@/components/courses/course-browser";
import { PageHero, Section, SampleNotice } from "@/components/ui/section";
import { courses } from "@/lib/data/courses";

export const metadata: Metadata = {
  title: "Courses",
  description:
    "Browse Education Bangladesh courses for university admission, HSC support and crash revision.",
};

export default function CoursesPage() {
  return (
    <>
      <PageHero
        eyebrow="Courses"
        title="Find the right course"
        description="Physics and Chemistry courses for HSC students and university admission candidates."
        breadcrumb={[{ label: "Courses" }]}
      />
      <Section>
        <div className="mb-8">
          <SampleNotice>
            Course details are sample content. Real fees and schedules will be added soon.
          </SampleNotice>
        </div>
        <Suspense fallback={<CourseGrid courses={courses} />}>
          <CourseBrowser />
        </Suspense>
      </Section>
    </>
  );
}
