import type { ReactNode } from "react";
import { OwnerNav } from "@/components/dashboard/owner-nav";
import { Container } from "@/components/ui/container";

/** Frame around every Owner page. Each page still calls requireRole() itself. */
export default function OwnerLayout({ children }: { children: ReactNode }) {
  return (
    <Container className="grid gap-6 py-6 lg:grid-cols-[15rem_1fr] lg:items-start lg:py-10">
      <div className="min-w-0">
        <OwnerNav />
      </div>
      <div className="min-w-0">{children}</div>
    </Container>
  );
}
