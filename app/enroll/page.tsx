import type { Metadata } from "next";
import { Suspense } from "react";
import { EnrollForm } from "@/components/forms/enroll-form";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icons";
import { PageHero, Section } from "@/components/ui/section";
import { getPublishedCourses } from "@/lib/courses/public";

export const metadata: Metadata = {
  title: "Enroll",
  description: "Send an enrollment request for an Education Bangladesh course.",
};

const steps = [
  "Choose your course and enter your details.",
  "Send the prepared message to us on WhatsApp.",
  "Our team replies with the fee and payment steps.",
];

export default async function EnrollPage() {
  const courses = ((await getPublishedCourses()) ?? []).map(({ slug, title }) => ({ slug, title }));

  return (
    <>
      <PageHero
        eyebrow="Enrollment"
        title="Enroll in a course"
        description="Send your request in two minutes. No account and no online payment needed."
        breadcrumb={[{ label: "Enroll" }]}
      />
      <Section>
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
          <Suspense fallback={<Card>Loading form…</Card>}>
            <EnrollForm courses={courses} />
          </Suspense>
          <aside aria-label="How enrollment works">
            <Card className="space-y-4">
              <h2 className="text-xl">How it works</h2>
              <ol className="space-y-4">
                {steps.map((step, index) => (
                  <li key={step} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-900 text-sm font-bold text-white"
                    >
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="flex items-start gap-2 border-t border-line pt-4 text-sm text-muted">
                <Icon name="check" className="mt-1 size-4 text-success-700" />
                Payment is arranged directly with our team. Online payment is not part of this
                website yet.
              </p>
            </Card>
          </aside>
        </div>
      </Section>
    </>
  );
}
