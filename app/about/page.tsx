import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { PageHero, Section, SectionHeading } from "@/components/ui/section";
import { aboutValues } from "@/lib/data/content";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: "About Education Bangladesh: our mission to make university admission preparation clear and accessible.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="Making admission preparation clear and accessible"
        description={`${siteConfig.name} helps students across Bangladesh prepare for university admission with expert guidance and free learning resources.`}
        breadcrumb={[{ label: "About" }]}
      />
      <Section>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2>Our mission</h2>
            <p className="mt-4 text-lg text-muted">
              Empowering students to achieve their academic goals through quality guidance,
              expert instruction, and accessible learning resources. We want university
              admission preparation to be more effective, engaging, and accessible for students
              across Bangladesh.
            </p>
            <p className="mt-4 text-lg text-muted">
              We teach Physics and Chemistry for HSC and admission students, and we share free
              lessons on YouTube so every learner can start today.
            </p>
          </div>
          <div className="rounded-card bg-navy-900 p-8 text-white shadow-raised">
            <p className="text-sm font-semibold uppercase tracking-wide text-periwinkle-300">
              বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি
            </p>
            <p className="mt-4 text-2xl font-semibold">
              Clear lessons. Steady practice. Real guidance.
            </p>
          </div>
        </div>
      </Section>
      <Section tone="surface">
        <SectionHeading eyebrow="What we value" title="How we teach" />
        <ul className="grid gap-5 md:grid-cols-3">
          {aboutValues.map((value) => (
            <li key={value.title} className="min-w-0 rounded-card border border-line bg-page p-6">
              <h3>{value.title}</h3>
              <p className="mt-2 text-muted">{value.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/courses" size="lg">
            Explore courses
          </ButtonLink>
          <ButtonLink href="/contact" variant="secondary" size="lg">
            Contact us
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
