"use client"; // Handles typing, checking and the hand-off to WhatsApp.

import { useState, type FormEvent } from "react";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { contact, whatsappHref } from "@/lib/site";

type Errors = Partial<Record<"name" | "message", string>>;

/** Contact form with no backend: the visitor sends the prepared message on WhatsApp. */
export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const text = String(data.get("message") ?? "").trim();

    const next: Errors = {};
    if (name.length < 2) next.name = "Enter your name.";
    if (text.length < 5) next.message = "Write a short message.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setMessage(null);
      return;
    }

    setMessage(
      [`Hello Education Bangladesh, this is ${name}.`, phone ? `Phone: ${phone}` : "", text]
        .filter(Boolean)
        .join("\n"),
    );
  }

  if (message) {
    return (
      <Card className="space-y-4" role="status">
        <h2 className="text-2xl">Your message is ready</h2>
        <p className="text-muted">Press the button to send it to us on WhatsApp.</p>
        <pre className="whitespace-pre-wrap rounded-control bg-periwinkle-100 p-4 text-sm">
          {message}
        </pre>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappHref(contact.whatsapp, message)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "accent" })}
          >
            Send on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Button variant="secondary" onClick={() => setMessage(null)}>
            Edit message
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field label="Your name" htmlFor="contact-name" error={errors.name}>
          <Input id="contact-name" name="name" autoComplete="name" invalid={!!errors.name} />
        </Field>
        <Field label="Phone (optional)" htmlFor="contact-phone">
          <Input id="contact-phone" name="phone" inputMode="tel" autoComplete="tel" />
        </Field>
        <Field label="Message" htmlFor="contact-message" error={errors.message}>
          <Textarea id="contact-message" name="message" invalid={!!errors.message} />
        </Field>
        <Button type="submit" fullWidth>
          Continue
        </Button>
      </form>
    </Card>
  );
}
