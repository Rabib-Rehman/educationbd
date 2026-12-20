import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icons";
import { PageHero, Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Your account",
  description: "Student accounts are coming soon to Education Bangladesh.",
};

const planned: { title: string; text: string; icon: IconName }[] = [
  { title: "My courses", text: "See every course you joined in one place.", icon: "book" },
  { title: "Class schedule", text: "Know your next class at a glance.", icon: "clock" },
  { title: "Progress", text: "Track practice and revision as you go.", icon: "target" },
  { title: "Payment history", text: "Keep a record of your course payments.", icon: "tag" },
];

export default function AccountPage() {
  return (
    <>
      <PageHero
        eyebrow="Student account"
        title="Your student account is coming soon"
        description="Sign-in is not available yet. You can still enroll and learn for free today."
        breadcrumb={[{ label: "Your account" }]}
      >
        <ButtonLink href="/enroll" variant="accent" size="lg">
          Enroll now
        </ButtonLink>
        <ButtonLink href="/free-playlists" variant="secondary" size="lg">
          Free playlists
        </ButtonLink>
      </PageHero>
      <Section>
        <h2 className="mb-6">What you will get</h2>
        <ul className="grid gap-5 sm:grid-cols-2">
          {planned.map((item) => (
            <li key={item.title} className="min-w-0">
              <Card className="flex h-full items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-control bg-periwinkle-100 text-navy-800">
                  <Icon name={item.icon} />
                </span>
                <div>
                  <h3 className="flex flex-wrap items-center gap-2">
                    {item.title}
                    <Badge tone="accent">Soon</Badge>
                  </h3>
                  <p className="mt-1 text-muted">{item.text}</p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
