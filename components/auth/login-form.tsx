"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authErrorMessage, isEmail, NETWORK_ERROR } from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/client";

type Errors = Partial<Record<"email" | "password", string>>;

export function LoginForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    const next: Errors = {};
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    setFormError(null);
    setNotice(null);
    setUnverified(null);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      const { error } = await createClient().auth.signInWithPassword({ email, password });
      if (!error) {
        // A full page load, so nothing cached from before sign-in is reused.
        // The server reads the role and picks the destination.
        // Deliberately a full load, to drop the client router cache.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/dashboard");
        return;
      }
      if (error.code === "email_not_confirmed") setUnverified(email);
      setFormError(authErrorMessage(error));
    } catch {
      setFormError(NETWORK_ERROR);
    }
    setPending(false);
  }

  async function resendVerification(email: string) {
    setPending(true);
    try {
      const { error } = await createClient().auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/confirm` },
      });
      setFormError(error ? authErrorMessage(error) : null);
      setNotice(error ? null : "A new verification email is on its way.");
      if (!error) setUnverified(null);
    } catch {
      setFormError(NETWORK_ERROR);
    }
    setPending(false);
  }

  return (
    <Card>
      <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormAlert message={formError} />
        {notice ? (
          <p role="status" className="rounded-control bg-success-100 px-4 py-3 text-sm text-success-700">
            {notice}
          </p>
        ) : null}
        {unverified ? (
          <Button
            variant="secondary"
            fullWidth
            disabled={pending}
            onClick={() => resendVerification(unverified)}
          >
            Send the verification email again
          </Button>
        ) : null}
        <Field label="Email" htmlFor="login-email" error={errors.email}>
          <Input id="login-email" name="email" type="email" autoComplete="email" invalid={!!errors.email} />
        </Field>
        <Field label="Password" htmlFor="login-password" error={errors.password}>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            invalid={!!errors.password}
          />
        </Field>
        <p>
          <Link href="/forgot-password" className="font-medium underline underline-offset-4">
            Forgot your password?
          </Link>
        </p>
        <Button type="submit" size="lg" fullWidth disabled={pending}>
          {pending ? "Please wait…" : "Sign in"}
        </Button>
        <p className="text-center text-muted">
          New student?{" "}
          <Link href="/register" className="font-medium text-ink underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </form>
    </Card>
  );
}
