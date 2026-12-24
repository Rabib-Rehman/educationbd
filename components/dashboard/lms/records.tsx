import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/dashboard/courses/action-form";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { requireRole } from "@/lib/auth/session";
import { reviewPayment, setEnrollment } from "@/lib/lms/actions";
import { createClient } from "@/lib/supabase/server";

type Kind = "payments" | "enrollments";
type Row = {
  id: string; student_id: string; course_id: string; status: string; course: string;
  name: string | null; email: string; method: string | null; sender_number: string | null;
  transaction_id: string | null; amount: number | null; price: number | null; course_price?: number | null; note: string | null; at: string;
};

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });

async function History({ student }: { student: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("access_audit")
    .select("id, at, action, amount, course_price, note, course_id")
    .eq("student_id", student)
    .order("at", { ascending: false })
    .limit(30);
  if (error) return <Card>Run the payment hardening migration to see history.</Card>;
  const { data: courses } = await supabase.from("courses").select("id, title");
  const title = new Map(courses?.map((course) => [course.id, course.title]));

  return (
    <Card>
      <ul className="space-y-2 text-sm">
        {data.map((entry) => (
          <li key={entry.id} className="break-words">
            {date.format(new Date(entry.at))}: {entry.action.replace("_", " ")}, {title.get(entry.course_id) ?? "deleted course"}
            {entry.amount != null ? `, ৳${entry.amount} of ৳${entry.course_price ?? "unknown"}` : ""}
            {entry.note ? `. ${entry.note}` : ""}
          </li>
        ))}
        {data.length === 0 ? <li>No history yet.</li> : null}
      </ul>
    </Card>
  );
}

/** Owner list of payments or enrollments. */
export async function Records({
  kind, status = "", search = "", page = 1, student = null,
}: { kind: Kind; status?: string; search?: string; page?: number; student?: string | null }) {
  await requireRole("owner_admin");
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("owner_records", {
    p_kind: kind, p_status: status, p_search: search, p_student: student, p_page: page,
  });
  if (error?.code === "PGRST202") return <Card>Run the enrollment and payments migration first.</Card>;
  if (error) throw new Error(`Could not load ${kind}.`);
  const { total, rows } = data as { total: number; rows: Row[] };
  const href = (to: number) => `?${new URLSearchParams({ status, q: search, page: String(to) })}`;

  return (
    <div className="space-y-4">
      {student ? null : (
        <form className="flex flex-wrap gap-3">
          <Input name="q" defaultValue={search} placeholder="Name, email, course, transaction ID" aria-label="Search" className="max-w-sm" />
          <Select name="status" defaultValue={status} aria-label="Status" className="w-auto">
            <option value="">All statuses</option>
            {(kind === "payments" ? ["pending", "approved", "rejected"] : ["active", "revoked"]).map((value) => (
              <option key={value}>{value}</option>
            ))}
          </Select>
          <button className="min-h-11 rounded-control bg-brand px-5 font-semibold text-white">Search</button>
        </form>
      )}
      <p className="text-muted">{total} {kind}</p>
      {rows.map((row) => (
        <Card key={row.id} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold">{row.course}</p>
            <Badge>{row.status}</Badge>
          </div>
          <p className="break-words text-sm">
            <Link className="underline" href={`/dashboard/owner/students/${row.student_id}`}>{row.name || row.email}</Link>
            {" "}({row.email}), {date.format(new Date(row.at))}
          </p>
          {kind === "payments" ? (
            <p className="break-words">
              {row.method}: {row.transaction_id} from {row.sender_number}. Submitted ৳{row.amount}.{" "}
              {row.course_price != null
                ? `Original price when submitted: ৳${row.course_price}.`
                : `Current price: ৳${row.price ?? "not set"} (price at submission was not recorded).`}
              {row.note ? ` Note: ${row.note}` : ""}
            </p>
          ) : null}
          {kind === "payments" && row.status === "pending" ? (
            <ActionForm action={reviewPayment} confirm="Have you checked this in your bKash or Nagad statement?" className="flex flex-wrap gap-3">
              <input type="hidden" name="id" value={row.id} />
              <Input name="note" maxLength={300} placeholder="Note for the student (optional)" aria-label="Note" className="max-w-sm" />
              <SubmitButton name="decision" value="approve">Approve</SubmitButton>
              <SubmitButton name="decision" value="reject" variant="secondary">Reject</SubmitButton>
            </ActionForm>
          ) : null}
          {kind === "enrollments" ? (
            <ActionForm action={setEnrollment} confirm="Change this student's course access?" className="space-y-2">
              <input type="hidden" name="student" value={row.student_id} />
              <input type="hidden" name="course" value={row.course_id} />
              <input type="hidden" name="active" value={String(row.status !== "active")} />
              <SubmitButton variant="secondary">{row.status === "active" ? "Revoke access" : "Restore access"}</SubmitButton>
            </ActionForm>
          ) : null}
        </Card>
      ))}
      <div className="flex gap-3">
        {page > 1 ? <ButtonLink variant="ghost" href={href(page - 1)}>Previous</ButtonLink> : null}
        {page * 20 < total ? <ButtonLink variant="ghost" href={href(page + 1)}>Next</ButtonLink> : null}
      </div>
    </div>
  );
}

export async function RecordsPage({ kind, searchParams }: { kind: Kind; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const text = (key: string) => (typeof params[key] === "string" ? (params[key] as string).slice(0, 100) : "");
  const page = Number(text("page"));
  return (
    <Records
      kind={kind}
      search={text("q")}
      // With no choice made, the payment queue opens on what needs review.
      status={params.status === undefined && kind === "payments" ? "pending" : text("status")}
      page={Number.isInteger(page) && page > 0 && page <= 100000 ? page : 1}
    />
  );
}

export async function StudentAccess({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("owner_admin");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data: courses } = await supabase.from("courses").select("id, title").order("title");

  return (
    <section className="mt-6 space-y-4">
      <h2 className="text-xl">Course access</h2>
      <ActionForm action={setEnrollment} className="flex flex-wrap gap-3">
        <input type="hidden" name="student" value={id} />
        <input type="hidden" name="active" value="true" />
        <Select name="course" aria-label="Course" className="max-w-sm">
          {courses?.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
        </Select>
        <SubmitButton>Grant access</SubmitButton>
      </ActionForm>
      <Records kind="enrollments" student={id} />
      <h2 className="text-xl">Latest payments</h2>
      <Records kind="payments" student={id} />
      <h2 className="text-xl">Access history (latest 30)</h2>
      <History student={id} />
    </section>
  );
}
