import type { Metadata } from "next";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Card } from "@/components/ui/card";
import { Icon, type IconName } from "@/components/ui/icons";
import { requireRole } from "@/lib/auth/session";
import { getRoleCounts } from "@/lib/dashboard/owner-stats";

export const metadata: Metadata = { title: "Owner dashboard", robots: { index: false } };

async function Overview() {
  const user = await requireRole("owner_admin");
  const counts = await getRoleCounts();

  const stats: { label: string; value: number; icon: IconName }[] = [
    { label: "Students", value: counts.students, icon: "users" },
    { label: "Teachers", value: counts.teachers, icon: "book" },
    { label: "Co-admins", value: counts.coAdmins, icon: "check" },
  ];

  return (
    <div className="space-y-6">
      <ul className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <li key={stat.label} className="min-w-0">
            <Card className="h-full">
              <p className="flex items-center gap-2 text-muted">
                <Icon name={stat.icon} className="text-accent" />
                {stat.label}
              </p>
              <p className="mt-2 text-4xl font-bold">{stat.value}</p>
            </Card>
          </li>
        ))}
      </ul>
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <p>
          Signed in as <strong className="break-all">{user.email}</strong>
        </p>
        <SignOutButton />
      </Card>
    </div>
  );
}

export default function OwnerOverviewPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl">Overview</h1>
      <Suspense
        fallback={
          <Card aria-busy="true">
            <p className="text-muted">Loading…</p>
          </Card>
        }
      >
        <Overview />
      </Suspense>
    </div>
  );
}
