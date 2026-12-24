import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ActionForm, SubmitButton } from "@/components/dashboard/courses/action-form";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Input, Select } from "@/components/ui/input";
import { requireRole } from "@/lib/auth/session";
import { submitPayment } from "@/lib/lms/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Pay for a course", robots: { index: false } };

type Props = { searchParams: Promise<{ course?: string | string[] }> };

async function PaymentForm({ searchParams }: Props) {
  await requireRole("student");
  const { course } = await searchParams;
  const supabase = await createClient();
  const { data: courses, error } = await supabase
    .from("courses")
    .select("id, slug, title, price")
    .eq("status", "published")
    .gt("price", 0)
    .order("title");
  if (error) throw new Error("Could not load courses.");

  const numbers = [
    ["bkash", "bKash", process.env.PAYMENT_BKASH_NUMBER],
    ["nagad", "Nagad", process.env.PAYMENT_NAGAD_NUMBER],
  ].filter((item) => item[2]);

  if (!courses.length) {
    return <Card>No published paid courses are available. Please contact the administrator.</Card>;
  }

  if (!numbers.length) {
    return <Card>Payment receiving numbers are missing from the server configuration. Please contact the administrator.</Card>;
  }

  return (
    <Card className="space-y-4">
      <p>Send your payment to one of these numbers, then enter the exact amount you sent. If it is less than the course fee, our team decides whether to approve it. Each transaction ID can be submitted only once, so check it carefully. Never share your PIN or OTP with anyone.</p>
      <ul className="font-semibold">
        {numbers.map(([id, label, number]) => <li key={id}>{label}: {number}</li>)}
      </ul>
      <ActionForm action={submitPayment} resetOnSuccess className="grid gap-4">
        <label>Course
          <Select name="course" defaultValue={courses.find((item) => item.slug === course)?.id}>
            {courses.map((item) => <option key={item.id} value={item.id}>{item.title} (৳{item.price})</option>)}
          </Select>
        </label>
        <label>Paid with
          <Select name="method">
            {numbers.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </Select>
        </label>
        <label>Number you sent from<Input name="sender" inputMode="tel" maxLength={20} placeholder="01XXXXXXXXX" /></label>
        <label>Transaction ID<Input name="trx" maxLength={20} autoCapitalize="characters" /></label>
        <label>Amount sent (৳)<Input name="amount" inputMode="decimal" maxLength={10} /></label>
        <SubmitButton variant="accent">Submit payment</SubmitButton>
      </ActionForm>
    </Card>
  );
}

export default function EnrollAndPayPage({ searchParams }: Props) {
  return (
    <Container className="max-w-xl space-y-4 py-8">
      <Link className="underline" href="/dashboard/student">Back to dashboard</Link>
      <h1 className="text-3xl">Pay for a course</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <PaymentForm searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}


