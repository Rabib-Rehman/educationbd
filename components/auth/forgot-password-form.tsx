"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authErrorMessage, isEmail, NETWORK_ERROR } from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/client";

export function ForgotPasswordForm() {
  const [emailError, setEmailError] = useState<string>();
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setFormError(null);
    if (!isEmail(email)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailError(undefined);

    setPending(true);
    try {
      const { error } = await createClient().auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/confirm`,
      });
      if (error) setFormError(authErrorMessage(error));
      else setSent(true);
    } catch {
      setFormError(NETWORK_ERROR);
    }
    setPending(false);
  }

  if (sent) {
    return (
      <Card className="space-y-4" role="status">
        <h2 className="text-2xl">Check your email</h2>
        {/* Same message whether or not the account exists. */}
        <p>If an account uses that address, we have sent a link to reset the password.</p>
        <p className="text-sm text-muted">Open the link on this device, in this browser.</p>
        <ButtonLink href="/login" fullWidth>
          Back to sign in
        </ButtonLink>
      </Card>
    );
  }

  return (
    <Card>
      <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormAlert message={formError} />
        <Field label="Email" htmlFor="forgot-email" error={emailError}>
          <Input id="forgot-email" name="email" type="email" autoComplete="email" invalid={!!emailError} />
        </Field>
        <Button type="submit" size="lg" fullWidth disabled={pending}>
          {pending ? "Please wait…" : "Send reset link"}
        </Button>
        <p className="text-center">
          <Link href="/login" className="font-medium underline underline-offset-4">
            Back to sign in
          </Link>
        </p>
      </form>
    </Card>
  );
}
