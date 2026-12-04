"use client";

import type { ReactNode } from "react";
import Link from "next/link";

export function ReloadBrandLink({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Reload Education Bangladesh homepage"
      title="Reload website"
      className={className}
      onClick={(event) => {
        event.preventDefault();
        window.location.reload();
      }}
    >
      {children}
    </Link>
  );
}
