import { notFound } from "next/navigation";
import { SetupNeeded, StatusBadge } from "@/components/dashboard/students/parts";
import { Card } from "@/components/ui/card";
import { getStudent, type StudentArea } from "@/lib/dashboard/students";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

function formatDate(value: string | null): string | null {
  return value ? dateFormat.format(new Date(value)) : null;
}

function Details({ title, rows }: { title: string; rows: [string, string | null][] }) {
  return (
    <Card>
      <h2 className="text-xl">{title}</h2>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="break-words font-medium">{value || "Not provided"}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export async function StudentDetails({
  area,
  params,
}: {
  area: StudentArea;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getStudent(area, id);
  if (!result) return <SetupNeeded />;
  const student = result.data;
  if (!student) notFound();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl">{student.full_name || "No name"}</h1>
        <StatusBadge status={student.status} />
      </div>
      <Details
        title="Profile"
        rows={[
          ["Student ID", student.student_id],
          ["Email", student.email],
          ["Contact number", student.contact_number],
          ["Hometown", student.hometown],
          ["School", student.school],
          ["College", student.college],
        ]}
      />
      <Details
        title="Account"
        rows={[
          ["Registered", formatDate(student.created_at)],
          ["Profile updated", formatDate(student.updated_at)],
          ["Email verified", formatDate(student.email_confirmed_at)],
          ["Last sign-in", formatDate(student.last_sign_in_at)],
        ]}
      />
    </div>
  );
}
