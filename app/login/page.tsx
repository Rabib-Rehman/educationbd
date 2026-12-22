import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoading, AuthPage } from "@/components/auth/auth-page";
import { GuestOnly } from "@/components/auth/guest-only";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Education Bangladesh account.",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <AuthPage title="Sign in" description="Sign in to your Education Bangladesh account.">
      <Suspense fallback={<AuthLoading />}>
        <GuestOnly>
          <LoginForm />
        </GuestOnly>
      </Suspense>
    </AuthPage>
  );
}
