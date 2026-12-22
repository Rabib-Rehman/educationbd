import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import {
  appRoles,
  parseRole,
  roleHomes,
  ROLES_ROLE_COLUMN,
  ROLES_TABLE,
  ROLES_USER_COLUMN,
  type AppRole,
} from "@/lib/auth/roles";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string;
  /** null = signed in, but no recognised role. Gets no protected access. */
  role: AppRole | null;
};

/**
 * The signed-in user and their role, or null for visitors.
 * `getUser()` asks the Supabase Auth server, so signed-out or deleted accounts
 * are rejected. The role query runs as the user, under Row Level Security.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  await connection(); // Never prerender anything that depends on the session.
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from(ROLES_TABLE)
    .select(ROLES_ROLE_COLUMN)
    .eq(ROLES_USER_COLUMN, user.id);

  if (error) {
    console.error("Could not read the user role:", error.code, error.message);
    throw new Error("Could not verify your account permissions.");
  }

  const rows = (data ?? []) as unknown as Record<string, unknown>[];
  const found = rows.map((row) => parseRole(row[ROLES_ROLE_COLUMN]));
  const role = appRoles.find((candidate) => found.includes(candidate)) ?? null;

  return { id: user.id, email: user.email ?? "", role };
});

/**
 * Guard for a role's pages. Call it in every protected page, Server Action and
 * Route Handler; a layout check alone is not enough.
 * Visitors go to /login. Other roles are sent to their own area.
 */
export async function requireRole(allowed: AppRole): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== allowed) redirect(user.role ? roleHomes[user.role] : "/dashboard");
  return user;
}
