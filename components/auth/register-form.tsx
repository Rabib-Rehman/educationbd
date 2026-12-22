"use client";

import Link from "next/link";
import { useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { FormAlert } from "@/components/auth/form-alert";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  authErrorMessage,
  isEmail,
  NETWORK_ERROR,
  normalizePhone,
  PASSWORD_MIN_LENGTH,
  passwordError,
} from "@/lib/auth/validation";
import { createClient } from "@/lib/supabase/client";

const fields = [
  { name: "full_name", label: "Full name", autoComplete: "name", maxLength: 120 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", maxLength: 72 },
  { name: "confirm_password", label: "Confirm password", type: "password", autoComplete: "new-password", maxLength: 72 },
  { name: "school", label: "School", maxLength: 160 },
  { name: "college", label: "College", maxLength: 160 },
  { name: "contact_number", label: "Contact number", type: "tel", autoComplete: "tel", maxLength: 24 },
  { name: "hometown", label: "Hometown", autoComplete: "address-level2", maxLength: 120 },
] satisfies (ComponentPropsWithoutRef<"input"> & { name: string; label: string })[];

type FieldName = (typeof fields)[number]["name"];
type Errors = Partial<Record<FieldName, string>>;

export function RegisterForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: FieldName) => String(data.get(name) ?? "");

    const fullName = value("full_name").trim();
    const email = value("email").trim();
    const password = value("password");
    const school = value("school").trim();
    const college = value("college").trim();
    const phone = normalizePhone(value("contact_number"));
    const hometown = value("hometown").trim();

    const next: Errors = {};
    if (fullName.length < 2) next.full_name = "Enter your full name.";
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    next.password = passwordError(password);
    if (value("confirm_password") !== password) next.confirm_password = "The passwords do not match.";
    if (!school) next.school = "Enter your school.";
    if (!college) next.college = "Enter your college.";
    if (!phone) next.contact_number = "Enter a valid contact number, like 01XXXXXXXXX.";
    if (!hometown) next.hometown = "Enter your hometown.";
    setErrors(next);
    setFormError(null);
    if (Object.values(next).some(Boolean)) return;

    setPending(true);
    try {
      const supabase = createClient();
      // No role is sent. The database trigger creates the profile and the student role.
      const { data: result, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm`,
          data: {
            full_name: fullName,
            school,
            college,
            contact_number: phone,
            hometown,
          },
        },
      });

      if (error) {
        setFormError(authErrorMessage(error));
      } else if (result.session) {
        // Only happens if "Confirm email" is switched off in Supabase.
        await supabase.auth.signOut({ scope: "local" });
        setFormError("Email verification is not set up yet. Please contact us before signing in.");
      } else {
        setSentTo(email);
      }
    } catch {
      setFormError(NETWORK_ERROR);
    }
    setPending(false);
  }

  if (sentTo) {
    return (
      <Card className="space-y-4" role="status">
        <h2 className="text-2xl">Check your email</h2>
        <p>
          We sent a verification link to <strong className="break-all">{sentTo}</strong>. Open it
          to activate your account, then sign in.
        </p>
        <p className="text-sm text-muted">
          Nothing after a few minutes? Look in your spam folder. If this email already has an
          account, sign in or reset your password.
        </p>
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
        {fields.map(({ name, label, ...props }) => (
          <Field
            key={name}
            label={label}
            htmlFor={`register-${name}`}
            hint={name === "password" ? `At least ${PASSWORD_MIN_LENGTH} characters.` : undefined}
            error={errors[name]}
          >
            <Input id={`register-${name}`} name={name} invalid={!!errors[name]} {...props} />
          </Field>
        ))}
        <Button type="submit" variant="accent" size="lg" fullWidth disabled={pending}>
          {pending ? "Please wait…" : "Create account"}
        </Button>
        <p className="text-center text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-ink underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </form>
    </Card>
  );
}
