import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ActionForm, SubmitButton } from "@/components/dashboard/courses/action-form";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { requireRole } from "@/lib/auth/session";
import { updateProfile } from "@/lib/lms/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Student dashboard", robots: { index: false } };

const fields = [
  ["full_name", "Full name"], ["contact_number", "Contact number"], ["school", "School"],
  ["college", "College"], ["hometown", "Hometown"],
] as const;

type MyCourse = { id: string; title: string; status: string; lessons: number; done: number };

async function Dashboard() {
  const user = await requireRole("student");
  const supabase = await createClient();
  const [profile, courses, payments] = await Promise.all([
    supabase.from("profiles").select("full_name, contact_number, school, college, hometown").eq("id", user.id).maybeSingle(),
    supabase.rpc("my_courses"),
    supabase
      .from("payments")
      .select("id, status, amount, transaction_id, note, courses(title)")
      .eq("student_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);
  if (profile.error) throw new Error("Could not load your profile.");
  const ready = !courses.error && !payments.error;
  const mine = (courses.data ?? []) as MyCourse[];

  return (
    <>
      <section className="space-y-3">
        <h2 className="text-xl">My courses</h2>
        {!ready ? <Card>Courses and payments could not be loaded. Please try again later.</Card> : null}
        {ready && mine.length === 0 ? <Card>You have no courses yet. Submit a payment to get access.</Card> : null}
        {mine.map((course) => (
          <Card key={course.id} className="space-y-2">
            <p className="font-semibold">{course.title}</p>
            {course.status === "active" ? (
              <>
                <progress className="w-full" max={course.lessons || 1} value={course.done} aria-label="Progress" />
                <p className="text-sm text-muted">{course.done} of {course.lessons} lessons done</p>
                <Link className="font-semibold underline" href={`/dashboard/student/courses/${course.id}`}>Open course</Link>
              </>
            ) : (
              <p className="text-muted">Access is turned off. Contact us if this is a mistake.</p>
            )}
          </Card>
        ))}
        <ButtonLink href="/dashboard/student/enroll" variant="accent">Enroll in a course</ButtonLink>
      </section>

      {payments.data?.length ? (
        <section className="space-y-3">
          <h2 className="text-xl">Payments</h2>
          {payments.data.map((payment) => (
            <Card key={payment.id} className="space-y-1">
              <p className="font-semibold">{(payment.courses as unknown as { title: string } | null)?.title ?? "Course"}</p>
              <Badge>{payment.status}</Badge>
              <p className="break-all text-sm text-muted">৳{payment.amount}, transaction {payment.transaction_id}</p>
              {payment.note ? <p className="text-sm">{payment.note}</p> : null}
            </Card>
          ))}
        </section>
      ) : null}

      <Card className="space-y-4">
        <h2 className="text-xl">Personal information</h2>
        <p className="break-all text-muted">{user.email}</p>
        <ActionForm action={updateProfile} className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label]) => (
            <label key={name} className="block">
              <span className="text-sm font-medium">{label}</span>
              <Input name={name} maxLength={150} defaultValue={profile.data?.[name] ?? ""} />
            </label>
          ))}
          <SubmitButton>Save profile</SubmitButton>
        </ActionForm>
        <SignOutButton />
      </Card>
    </>
  );
}

export default function StudentPage() {
  return (
    <Container className="max-w-3xl space-y-8 py-8">
      <h1 className="text-3xl">My dashboard</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <Dashboard />
      </Suspense>
    </Container>
  );
}
