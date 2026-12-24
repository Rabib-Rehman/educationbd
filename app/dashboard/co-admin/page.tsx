import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoading, AuthPage } from "@/components/auth/auth-page";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/session";
import { canViewStudents, studentPaths } from "@/lib/dashboard/students";

export const metadata: Metadata = { title: "Co-admin area", robots: { index: false } };

async function Content() {
  const user = await requireRole("co_admin");
  const students = await canViewStudents();

  return (
    <Card className="space-y-4">
      <p>
        You are signed in as <strong className="break-all">{user.email}</strong>.
      </p>
      {students ? (
        <ButtonLink href={studentPaths.co_admin} fullWidth>
          View students
        </ButtonLink>
      ) : (
        <p className="text-muted">You do not have any dashboard tools yet.</p>
      )}
      <SignOutButton />
    </Card>
  );
}

export default function CoAdminAreaPage() {
  return (
    <AuthPage title="Co-admin area">
      <Suspense fallback={<AuthLoading />}>
        <Content />
      </Suspense>
    </AuthPage>
  );
}
