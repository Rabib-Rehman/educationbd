"use server";

import { refresh } from "next/cache";
import type { ActionState } from "@/app/dashboard/owner/courses/actions";
import { getCurrentUser, requireRole } from "@/lib/auth/session";
import { normalizePhone } from "@/lib/auth/validation";
import { formText, isUuid } from "@/lib/courses/validation";
import { createClient } from "@/lib/supabase/server";

/* Each action checks the role; the database functions check it again. */

const messages: Record<string, string> = {
  course_unavailable: "This course is not open for payment yet.",
  already_enrolled: "You already have access to this course.",
  too_many: "Too many submissions today. Try again tomorrow or contact us.",
  already_reviewed: "This payment has already been reviewed.",
  duplicate_transaction: "Another approved payment uses this transaction ID.",
  not_student: "This account is no longer a student account.",
};

function done(error: { code?: string; message: string } | null, ok: string): ActionState {
  if (!error) {
    refresh();
    return { ok };
  }
  if (error.code === "23505") {
    return { error: "That transaction ID has been used before, or a payment for this course is still pending. Contact us if you think this is a mistake." };
  }
  if (messages[error.message]) return { error: messages[error.message] };
  console.error("LMS change failed:", error.code, error.message);
  return { error: "Could not save. Please try again." };
}

export async function updateProfile(_: ActionState, form: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again." };
  const [full_name, school, college, hometown, phone] = ["full_name", "school", "college", "hometown", "contact_number"].map(
    (name) => formText(form, name),
  );
  const contact_number = normalizePhone(phone);
  if (!full_name || !contact_number) return { error: "Enter your name and a valid contact number." };
  if ([full_name, school, college, hometown].some((value) => value.length > 150)) {
    return { error: "Use at most 150 characters in each field." };
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ full_name, school, college, hometown, contact_number })
    .eq("id", user.id)
    .select("id");
  return done(error ?? (data?.length ? null : { message: "no profile row updated" }), "Profile saved.");
}

export async function submitPayment(_: ActionState, form: FormData): Promise<ActionState> {
  await requireRole("student");
  const course = form.get("course");
  const method = formText(form, "method");
  const sender = normalizePhone(formText(form, "sender"))?.replace(/^\+?88/, "") ?? "";
  const trx = formText(form, "trx").toUpperCase();
  const amount = Number(formText(form, "amount"));
  if (!isUuid(course)) return { error: "Choose a course." };
  if (method !== "bkash" && method !== "nagad") return { error: "Choose bKash or Nagad." };
  if (!/^01[3-9]\d{8}$/.test(sender)) return { error: "Enter the 11-digit number you sent the money from." };
  if (!/^[A-Z0-9]{8,20}$/.test(trx)) return { error: "Enter the transaction ID from your payment message." };
  if (!(amount > 0 && amount < 1_000_000)) return { error: "Enter the amount you sent." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_payment", {
    p_course: course, p_method: method, p_sender: sender, p_trx: trx, p_amount: amount,
  });
  return done(error, "Payment submitted. We will check it and update the status on your dashboard.");
}

export async function setProgress(_: ActionState, form: FormData): Promise<ActionState> {
  await requireRole("student");
  const lesson = form.get("lesson");
  if (!isUuid(lesson)) return { error: "Reload the page." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_lesson_progress", {
    p_lesson: lesson, p_done: form.get("done") === "true",
  });
  return done(error, "Saved.");
}

export async function reviewPayment(_: ActionState, form: FormData): Promise<ActionState> {
  await requireRole("owner_admin");
  const id = form.get("id");
  const decision = form.get("decision");
  if (!isUuid(id) || (decision !== "approve" && decision !== "reject")) return { error: "Reload the page." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_payment", {
    p_id: id, p_approve: decision === "approve", p_note: formText(form, "note"),
  });
  return done(error, decision === "approve" ? "Approved." : "Rejected.");
}

export async function setEnrollment(_: ActionState, form: FormData): Promise<ActionState> {
  await requireRole("owner_admin");
  const student = form.get("student");
  const course = form.get("course");
  if (!isUuid(student) || !isUuid(course)) return { error: "Choose a course." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_enrollment", {
    p_student: student, p_course: course, p_active: form.get("active") === "true",
  });
  return done(error, "Access updated.");
}
