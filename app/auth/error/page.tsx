import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = { title: "Link not valid", robots: { index: false } };

export default function AuthErrorPage() {
  return (
    <AuthPage title="Link not valid">
      <Card className="space-y-4">
        <p>This link is invalid, has expired, or was already used.</p>
        <p className="text-muted">
          If you were verifying your email, try signing in: your address may already be verified.
          If you were resetting your password, request a new link.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/login">Sign in</ButtonLink>
          <ButtonLink href="/forgot-password" variant="secondary">
            Request a new reset link
          </ButtonLink>
        </div>
      </Card>
    </AuthPage>
  );
}
