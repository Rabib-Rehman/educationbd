import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { AuthLoading, AuthPage } from "@/components/auth/auth-page";
import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RECOVERY_COOKIE } from "@/lib/auth/recovery";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Set a new password", robots: { index: false } };

/** Shows the form only to someone who has just followed a reset or invite link. */
async function RecoveryGate() {
  const user = await getCurrentUser();
  const marker = (await cookies()).get(RECOVERY_COOKIE)?.value;

  if (!user || marker !== user.id) {
    return (
      <Card className="space-y-4">
        <p>This password link is no longer active. Request a new one.</p>
        <ButtonLink href="/forgot-password" fullWidth>
          Request a new link
        </ButtonLink>
      </Card>
    );
  }

  return <UpdatePasswordForm />;
}

export default function UpdatePasswordPage() {
  return (
    <AuthPage title="Set a new password">
      <Suspense fallback={<AuthLoading />}>
        <RecoveryGate />
      </Suspense>
    </AuthPage>
  );
}
