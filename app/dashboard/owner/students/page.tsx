import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/dashboard/students/parts";
import { StudentDirectory } from "@/components/dashboard/students/student-directory";
import type { SearchParams } from "@/lib/dashboard/students";

export const metadata: Metadata = { title: "Students", robots: { index: false } };

export default function OwnerStudentsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Students</h1>
      <Suspense fallback={<Loading />}>
        <StudentDirectory area="owner_admin" searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
