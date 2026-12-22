import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthLoading, AuthPage } from "@/components/auth/auth-page";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Card } from "@/components/ui/card";
import { roleHomes } from "@/lib/auth/roles";
import { getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Your area", robots: { index: false } };

/** Sends each signed-in user to the area for their role. */
async function RoleRedirect() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role) redirect(roleHomes[user.role]);

  return (
    <Card className="space-y-4">
      <p>Your account is not fully set up yet. Please contact Education Bangladesh.</p>
      <SignOutButton />
    </Card>
  );
}

export default function DashboardPage() {
  return (
    <AuthPage title="Your area">
      <Suspense fallback={<AuthLoading />}>
        <RoleRedirect />
      </Suspense>
    </AuthPage>
  );
}
