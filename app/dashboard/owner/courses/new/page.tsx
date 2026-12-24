import type { Metadata } from "next";
import { Suspense } from "react";
import { CourseForm } from "@/components/dashboard/courses/course-form";
import { Loading } from "@/components/dashboard/students/parts";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New course", robots: { index: false } };

async function NewCourse() {
  await requireRole("owner_admin");
  return (
    <Card>
      <CourseForm />
    </Card>
  );
}

export default function NewCoursePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">New course</h1>
      <p className="text-muted">Save it first, then add teachers, modules and lessons.</p>
      <Suspense fallback={<Loading />}>
        <NewCourse />
      </Suspense>
    </div>
  );
}
