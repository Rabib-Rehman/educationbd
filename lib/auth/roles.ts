/**
 * The four account roles and where each one lands after signing in.
 *
 * Roles are read from `public.user_roles` only. They are never taken from
 * user metadata or from anything the browser sends.
 *
 * This file and `session.ts` are the only places that depend on the shape of
 * that table. If a column or role value differs in the database, change it here.
 */
export const ROLES_TABLE = "user_roles";
export const ROLES_USER_COLUMN = "user_id";
export const ROLES_ROLE_COLUMN = "role";

/** Listed from most to least privileged. */
export const appRoles = ["owner_admin", "co_admin", "teacher", "student"] as const;

export type AppRole = (typeof appRoles)[number];

export const roleLabels: Record<AppRole, string> = {
  owner_admin: "Owner Admin",
  co_admin: "Co-admin",
  teacher: "Teacher",
  student: "Student",
};

export const roleHomes: Record<AppRole, string> = {
  owner_admin: "/dashboard/owner",
  co_admin: "/dashboard/co-admin",
  teacher: "/dashboard/teacher",
  student: "/dashboard/student",
};

/** Returns null for anything that is not exactly one of the four roles. */
export function parseRole(value: unknown): AppRole | null {
  return appRoles.find((role) => role === value) ?? null;
}
