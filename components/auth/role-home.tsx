import { Suspense } from "react";
import { AuthLoading, AuthPage } from "@/components/auth/auth-page";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Card } from "@/components/ui/card";
import { roleLabels, type AppRole } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/session";

async function Content({ role }: { role: AppRole }) {
  const user = await requireRole(role);
  return (
    <Card className="space-y-4">
      <p>
        You are signed in as <strong className="break-all">{user.email}</strong>.
      </p>
      <p className="text-muted">Your {roleLabels[role]} dashboard is not built yet.</p>
      <SignOutButton />
    </Card>
  );
}

/** Temporary landing page for one role, until its dashboard is built. */
export function RoleHome({ role }: { role: AppRole }) {
  return (
    <AuthPage title={`${roleLabels[role]} area`}>
      <Suspense fallback={<AuthLoading />}>
        <Content role={role} />
      </Suspense>
    </AuthPage>
  );
}
