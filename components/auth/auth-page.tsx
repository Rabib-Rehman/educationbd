import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { PageHero, Section } from "@/components/ui/section";

/** Shared layout for the sign-in related pages. */
export function AuthPage({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero title={title} description={description} breadcrumb={[{ label: title }]} />
      <Section>
        <div className="mx-auto w-full max-w-lg">{children}</div>
      </Section>
    </>
  );
}

export function AuthLoading() {
  return (
    <Card aria-busy="true">
      <p className="text-muted">Loading…</p>
    </Card>
  );
}
