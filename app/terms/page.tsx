import type { Metadata } from "next";
import { PageHero, SampleNotice, Section } from "@/components/ui/section";
import { contact, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms for using the Education Bangladesh website.",
};

export default function TermsPage() {
  return (
    <>
      <PageHero title="Terms of Use" breadcrumb={[{ label: "Terms of Use" }]} />
      <Section>
        <div className="mx-auto max-w-3xl space-y-6">
          <SampleNotice>
            Placeholder text. Have a legal professional review and replace it before launch.
          </SampleNotice>
          <h2>Using this website</h2>
          <p className="text-muted">
            This website gives information about {siteConfig.name} courses and free learning
            resources. Course details, fees and schedules may change. Final details are
            confirmed by our team when you enroll.
          </p>
          <h2>Content</h2>
          <p className="text-muted">
            Lessons, notes and other material belong to {siteConfig.name} or its teachers. Please
            do not copy or resell them without permission.
          </p>
          <h2>Enrollment and payment</h2>
          <p className="text-muted">
            Sending an enrollment request does not complete enrollment. Fees and payment steps
            are agreed directly with our team.
          </p>
          <h2>Contact</h2>
          <p className="text-muted">Questions about these terms: {contact.email}.</p>
        </div>
      </Section>
    </>
  );
}
