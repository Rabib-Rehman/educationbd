import type { Metadata } from "next";
import { PageHero, SampleNotice, Section } from "@/components/ui/section";
import { contact, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Education Bangladesh handles personal information.",
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        title="Privacy Policy"
        breadcrumb={[{ label: "Privacy Policy" }]}
      />
      <Section>
        <div className="mx-auto max-w-3xl space-y-6">
          <SampleNotice>
            Placeholder text. Have a legal professional review and replace it before launch.
          </SampleNotice>
          <h2>What this website collects</h2>
          <p className="text-muted">
            {siteConfig.name} does not store personal information on this website. The
            enrollment and contact forms prepare a message that you choose to send on WhatsApp.
            We receive it only if you send it.
          </p>
          <h2>How we use your message</h2>
          <p className="text-muted">
            Details you send us, such as name, phone number and course choice, are used only to
            reply to your request and to arrange your enrollment.
          </p>
          <h2>Third-party services</h2>
          <p className="text-muted">
            Links to YouTube, Facebook and WhatsApp open those services, which have their own
            privacy policies.
          </p>
          <h2>Contact</h2>
          <p className="text-muted">
            Questions about privacy: {contact.email}.
          </p>
        </div>
      </Section>
    </>
  );
}
