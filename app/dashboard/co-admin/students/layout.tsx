import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

/** Frame for the Co-admin student pages. Each page still checks permission. */
export default function CoAdminStudentsLayout({ children }: { children: ReactNode }) {
  return (
    <Container className="space-y-4 py-6 lg:py-10">
      <Link
        href="/dashboard/co-admin"
        className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
      >
        ← Co-admin area
      </Link>
      {children}
    </Container>
  );
}
