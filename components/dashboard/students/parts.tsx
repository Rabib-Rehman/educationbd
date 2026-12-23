import { Card } from "@/components/ui/card";
import type { AccountStatus } from "@/lib/dashboard/students";
import { cn } from "@/lib/utils";

const statuses: Record<AccountStatus, { label: string; style: string }> = {
  active: { label: "Active", style: "bg-success-100 text-success-700" },
  unverified: { label: "Email not verified", style: "bg-orange-100 text-orange-700" },
  suspended: { label: "Suspended", style: "bg-danger-100 text-danger-600" },
  deleted: { label: "Deleted", style: "bg-danger-100 text-danger-600" },
};

export function StatusBadge({ status }: { status: AccountStatus }) {
  const { label, style } = statuses[status];
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-3 py-0.5 text-sm font-medium", style)}>
      {label}
    </span>
  );
}

export function Loading() {
  return (
    <Card aria-busy="true">
      <p className="text-muted">Loading…</p>
    </Card>
  );
}

export function SetupNeeded() {
  return (
    <Card role="alert">
      <p>
        The student database setup has not been run yet. Run{" "}
        <code className="break-all">supabase/migrations/20261223_student_management.sql</code> in the
        Supabase SQL Editor, then reload this page.
      </p>
    </Card>
  );
}
