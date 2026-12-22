"use client";

import { useState, type FormEvent } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  authErrorMessage,
  NETWORK_ERROR,
  PASSWORD_MIN_LENGTH,
  passwordError,
} from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/client";

type Errors = Partial<Record<"password" | "confirm", string>>;

export function UpdatePasswordForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");

    const next: Errors = {};
    next.password = passwordError(password);
    if (String(data.get("confirm") ?? "") !== password) next.confirm = "The passwords do not match.";
    setErrors(next);
    setFormError(null);
    if (Object.values(next).some(Boolean)) return;

    setPending(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setFormError(authErrorMessage(error));
      } else {
        // Ends every session, including any someone else may have had.
        await supabase.auth.signOut({ scope: "global" });
        setDone(true);
        await fetch("/auth/recovery", { method: "DELETE" }).catch(() => {});
      }
    } catch {
      setFormError(NETWORK_ERROR);
    }
    setPending(false);
  }

  if (done) {
    return (
      <Card className="space-y-4" role="status">
        <h2 className="text-2xl">Password updated</h2>
        <p>Sign in with your new password.</p>
        <ButtonLink href="/login" fullWidth>
          Go to sign in
        </ButtonLink>
      </Card>
    );
  }

  return (
    <Card>
      <form method="post" onSubmit={handleSubmit} noValidate className="space-y-5">
        <FormAlert message={formError} />
        <Field
          label="New password"
          htmlFor="new-password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={errors.password}
        >
          <Input id="new-password" name="password" type="password" autoComplete="new-password" invalid={!!errors.password} />
        </Field>
        <Field label="Confirm new password" htmlFor="confirm-password" error={errors.confirm}>
          <Input id="confirm-password" name="confirm" type="password" autoComplete="new-password" invalid={!!errors.confirm} />
        </Field>
        <Button type="submit" size="lg" fullWidth disabled={pending}>
          {pending ? "Please wait…" : "Save new password"}
        </Button>
      </form>
    </Card>
  );
}
