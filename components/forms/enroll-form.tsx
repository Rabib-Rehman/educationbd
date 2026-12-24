"use client"; // Handles typing, checking and the hand-off to WhatsApp.

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Button, buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { contact, whatsappHref } from "@/lib/site";

type Errors = Partial<Record<"name" | "phone" | "course", string>>;

const phonePattern = /^(?:\+?88)?01[3-9]\d{8}$/;

/**
 * Enrollment request. There is no backend: after the checks pass, the
 * visitor sends the prepared message to our WhatsApp number.
 */
export function EnrollForm({ courses }: { courses: { slug: string; title: string }[] }) {
  const params = useSearchParams();
  const requested = params.get("course") ?? "";
  const initialCourse = courses.some((course) => course.slug === requested) ? requested : "";

  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").replace(/[\s-]/g, "");
    const slug = String(data.get("course") ?? "");
    const note = String(data.get("note") ?? "").trim();
    // With no course list, the visitor types the course name instead.
    const courseTitle =
      courses.length > 0 ? courses.find((item) => item.slug === slug)?.title : slug.trim();

    const next: Errors = {};
    if (name.length < 2) next.name = "Enter your full name.";
    if (!phonePattern.test(phone)) next.phone = "Enter a valid Bangladesh mobile number, like 01XXXXXXXXX.";
    if (!courseTitle) next.course = courses.length > 0 ? "Choose a course." : "Enter the course name.";
    setErrors(next);
    if (Object.keys(next).length > 0 || !courseTitle) {
      setMessage(null);
      return;
    }

    setMessage(
      [
        "Hello Education Bangladesh, I want to enroll.",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Course: ${courseTitle}`,
        note ? `Note: ${note}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    );
  }

  if (message) {
    return (
      <Card className="space-y-4" role="status">
        <h2 className="text-2xl">Almost done</h2>
        <p className="text-muted">
          Your request is ready. Press the button to send it on WhatsApp. Our team will reply
          with the course fee and payment steps.
        </p>
        <pre className="whitespace-pre-wrap rounded-control bg-periwinkle-100 p-4 text-sm">
          {message}
        </pre>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a
            href={whatsappHref(contact.whatsapp, message)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "accent", size: "lg" })}
          >
            Send on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <Button variant="secondary" size="lg" onClick={() => setMessage(null)}>
            Edit details
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field label="Full name" htmlFor="enroll-name" error={errors.name}>
          <Input id="enroll-name" name="name" autoComplete="name" invalid={!!errors.name} />
        </Field>
        <Field
          label="Mobile number"
          htmlFor="enroll-phone"
          hint="We will contact you on this number."
          error={errors.phone}
        >
          <Input
            id="enroll-phone"
            name="phone"
            inputMode="tel"
            autoComplete="tel"
            placeholder="01XXXXXXXXX"
            invalid={!!errors.phone}
          />
        </Field>
        <Field label="Course" htmlFor="enroll-course" error={errors.course}>
          {courses.length > 0 ? (
            <Select
              id="enroll-course"
              name="course"
              defaultValue={initialCourse}
              invalid={!!errors.course}
            >
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course.slug} value={course.slug}>
                  {course.title}
                </option>
              ))}
            </Select>
          ) : (
            <Input
              id="enroll-course"
              name="course"
              maxLength={150}
              placeholder="Which course do you want?"
              invalid={!!errors.course}
            />
          )}
        </Field>
        <Field label="Note (optional)" htmlFor="enroll-note">
          <Textarea id="enroll-note" name="note" placeholder="Class, batch or any question" />
        </Field>
        <Button type="submit" variant="accent" size="lg" fullWidth>
          Continue
        </Button>
      </form>
    </Card>
  );
}
