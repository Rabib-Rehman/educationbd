import type { Metadata } from "next";
import { Suspense } from "react";
import { StudentDetails } from "@/components/dashboard/students/student-profile";
import { StudentAccess } from "@/components/dashboard/lms/records";
import type { StudentArea } from "@/lib/dashboard/students";

export const metadata: Metadata = {
  title: "Student Profile",
  robots: { index: false },
};

export default function OwnerStudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const area: StudentArea = "owner_admin";

  return (
    <Suspense fallback={<p className="p-6">Loading student profile...</p>}>
      <StudentDetails area={area} params={params} />
      <StudentAccess params={params} />
    </Suspense>
  );
}
