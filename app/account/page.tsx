import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ActionForm, SubmitButton } from "@/components/dashboard/courses/action-form";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHero, Section } from "@/components/ui/section";
import { getCurrentUser } from "@/lib/auth/session";
import { updateProfile } from "@/lib/lms/actions";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "My Profile",
  description: "View and update your Education Bangladesh profile.",
};

const fields = [
  ["full_name", "Full name"],
  ["contact_number", "Contact number"],
  ["school", "School"],
  ["college", "College"],
  ["hometown", "Hometown"],
] as const;

async function Profile() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, contact_number, school, college, hometown")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error("Could not load your profile.");

  return (
    <Card className="space-y-5">
      <ActionForm action={updateProfile} className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-medium">Email</span>
          <Input type="email" value={user.email} readOnly className="mt-1 bg-periwinkle-100" />
        </label>
        {fields.map(([name, label]) => (
          <label key={name} className="block">
            <span className="text-sm font-medium">{label}</span>
            <Input
              name={name}
              maxLength={150}
              defaultValue={profile?.[name] ?? ""}
              className="mt-1"
            />
          </label>
        ))}
        <div className="sm:col-span-2">
          <SubmitButton variant="accent">Save profile</SubmitButton>
        </div>
      </ActionForm>
      <div className="border-t border-line pt-5">
        <SignOutButton />
      </div>
    </Card>
  );
}

export default function AccountPage() {
  return (
    <>
      <PageHero
        eyebrow="Student account"
        title="My Profile"
        description="View and update the personal information connected to your account."
        breadcrumb={[{ label: "My Profile" }]}
      />
      <Section>
        <Suspense fallback={<Card>Loading profile…</Card>}>
          <Profile />
        </Suspense>
      </Section>
    </>
  );
}
