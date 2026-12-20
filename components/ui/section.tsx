import type { ReactNode } from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/** A full-width band of the page with comfortable vertical spacing. */
export function Section({
  id,
  tone = "page",
  className,
  children,
}: {
  id?: string;
  tone?: "page" | "surface" | "navy";
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "py-14 md:py-20",
        tone === "surface" && "bg-surface",
        tone === "navy" && "bg-navy-900 text-white",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}

/** Small orange label, a heading and an intro line. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  onDark = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  onDark?: boolean;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:mb-10 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <p
            className={cn(
              "mb-2 text-sm font-semibold uppercase tracking-wide",
              onDark ? "text-periwinkle-300" : "text-accent",
            )}
          >
            {eyebrow}
          </p>
        ) : null}
        <h2 className={onDark ? "text-white" : undefined}>{title}</h2>
        {description ? (
          <p className={cn("mt-3 text-lg", onDark ? "text-periwinkle-200" : "text-muted")}>
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/** Dark banner at the top of inner pages, with optional breadcrumb. */
export function PageHero({
  title,
  description,
  eyebrow,
  breadcrumb,
  children,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  breadcrumb?: { label: string; href?: string }[];
  children?: ReactNode;
}) {
  return (
    <div className="relative isolate overflow-hidden bg-navy-900 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_0%,rgba(159,165,213,0.35),transparent_40%),radial-gradient(circle_at_0%_100%,rgba(231,97,70,0.2),transparent_35%)]"
      />
      <Container className="py-12 md:py-16">
        {breadcrumb ? (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-periwinkle-200">
              <li>
                <Link href="/" className="underline-offset-4 hover:underline">
                  Home
                </Link>
              </li>
              {breadcrumb.map((item, index) => (
                <li key={item.label} className="flex items-center gap-2">
                  <span aria-hidden="true">/</span>
                  {item.href ? (
                    <Link href={item.href} className="underline-offset-4 hover:underline">
                      {item.label}
                    </Link>
                  ) : (
                    <span aria-current={index === breadcrumb.length - 1 ? "page" : undefined}>
                      {item.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
        {eyebrow ? (
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-periwinkle-300">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="max-w-3xl text-white">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-lg text-periwinkle-200">{description}</p>
        ) : null}
        {children ? <div className="mt-6 flex flex-wrap gap-3">{children}</div> : null}
      </Container>
    </div>
  );
}

/** Tells the team that text on a page is a placeholder. */
export function SampleNotice({ children }: { children: ReactNode }) {
  return (
    <p
      role="note"
      className="flex items-start gap-2 rounded-control border border-orange-500/40 bg-orange-100 px-4 py-3 text-sm text-orange-700"
    >
      <Icon name="tag" className="mt-1 size-4" />
      <span>{children}</span>
    </p>
  );
}
