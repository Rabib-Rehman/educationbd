import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CourseEditor } from "@/components/dashboard/courses/course-editor";
import { Loading } from "@/components/dashboard/students/parts";

export const metadata: Metadata = { title: "Edit course", robots: { index: false } };

/** CourseEditor checks the Owner role before it reads anything. */
export default function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="space-y-4">
      <Link
        href="/dashboard/owner/courses"
        className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
      >
        ← All courses
      </Link>
      <Suspense fallback={<Loading />}>
        <CourseEditor params={params} />
      </Suspense>
    </div>
  );
}
