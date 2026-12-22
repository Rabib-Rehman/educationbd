import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/session";

/** Sends people who are already signed in to their own area. */
export async function GuestOnly({ children }: { children: ReactNode }) {
  if (await getCurrentUser()) redirect("/dashboard");
  return children;
}
