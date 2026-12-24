"use client"; // Highlights the page you are on.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { ownerSections } from "@/lib/dashboard/owner-sections";
import { cn } from "@/lib/utils";

const itemStyles =
  "flex min-h-11 items-center justify-between gap-3 whitespace-nowrap rounded-control px-3 font-medium";

function Items({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {ownerSections.map((section) => {
        // A student's profile page keeps "Students" highlighted.
        const active =
          pathname === section.href ||
          (section.href !== "/dashboard/owner" && pathname?.startsWith(`${section.href}/`));

        return (
          <li key={section.label} className="shrink-0">
            {section.href ? (
              <Link
                href={section.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  itemStyles,
                  active
                    ? "bg-navy-900 text-white"
                    : "hover:bg-periwinkle-100",
                )}
              >
                {section.label}
              </Link>
            ) : (
              <span className={cn(itemStyles, "text-muted")}>
                {section.label}
                <span className="rounded-full bg-orange-100 px-2 text-sm text-orange-700">Soon</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ActiveItems() {
  return <Items pathname={usePathname()} />;
}

export function OwnerNav() {
  return (
    <nav aria-label="Owner dashboard" className="rounded-card border border-line bg-surface p-2">
      <Suspense fallback={<Items pathname={null} />}>
        <ActiveItems />
      </Suspense>
    </nav>
  );
}
