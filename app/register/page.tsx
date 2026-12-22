import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLoading, AuthPage } from "@/components/auth/auth-page";
import { GuestOnly } from "@/components/auth/guest-only";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create your student account",
  description: "Register with your email. We will ask you to verify it.",
  robots: { index: false },
};

export default function RegisterPage() {
  return (
    <AuthPage title="Create your student account" description="Register with your email. We will ask you to verify it.">
      <Suspense fallback={<AuthLoading />}>
        <GuestOnly>
          <RegisterForm />
        </GuestOnly>
      </Suspense>
    </AuthPage>
  );
}
