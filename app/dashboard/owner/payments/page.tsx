import type { Metadata } from "next";
import { Suspense } from "react";
import { RecordsPage } from "@/components/dashboard/lms/records";

export const metadata: Metadata = { title: "Payments", robots: { index: false } };

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Payments</h1>
      <Suspense fallback={<p>Loading…</p>}>
        <RecordsPage kind="payments" searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
