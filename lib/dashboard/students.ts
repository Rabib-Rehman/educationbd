import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getCurrentUser, requireRole, type CurrentUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export const STUDENTS_PER_PAGE = 20;

/** The two dashboard areas that can show students. */
export type StudentArea = "owner_admin" | "co_admin";

export const studentPaths: Record<StudentArea, string> = {
  owner_admin: "/dashboard/owner/students",
  co_admin: "/dashboard/co-admin/students",
};

export type AccountStatus = "active" | "unverified" | "suspended" | "deleted";

export type StudentSummary = {
  id: string;
  student_id: string | null;
  full_name: string | null;
  email: string | null;
  contact_number: string | null;
  school: string | null;
  college: string | null;
  hometown: string | null;
  status: AccountStatus;
};

export type StudentProfile = StudentSummary & {
  created_at: string | null;
  updated_at: string | null;
  email_confirmed_at: string | null;
  last_sign_in_at: string | null;
};

export type StudentFilters = {
  search: string;
  school: string;
  college: string;
  hometown: string;
  page: number;
};

/** True for the Owner Admin and for permitted Co-admins. The database decides. */
export const canViewStudents = cache(async (): Promise<boolean> => {
  const user = await getCurrentUser();
  if (user?.role !== "owner_admin" && user?.role !== "co_admin") return false;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("can_view_students");
  if (error) {
    console.error("Could not check student access:", error.code, error.message);
    // Before the migration is run only the Owner gets a page, which explains it.
    return user.role === "owner_admin" && error.code === "PGRST202";
  }
  return data === true;
});

/** Guard for every student page. Call it before reading anything. */
export async function requireStudentViewer(area: StudentArea): Promise<CurrentUser> {
  const user = await requireRole(area);
  if (!(await canViewStudents())) redirect("/dashboard/co-admin");
  return user;
}

/** null = the database migration has not been run yet. */
function handle<T>(data: unknown, error: { code?: string; message: string } | null): { data: T } | null {
  if (!error) return { data: data as T };
  if (error.code === "PGRST202") return null;
  if (error.code === "42501") redirect("/dashboard");
  console.error("Could not load students:", error.code, error.message);
  throw new Error("Could not load students.");
}

export async function listStudents(area: StudentArea, filters: StudentFilters) {
  await requireStudentViewer(area);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_students", {
    p_search: filters.search,
    p_school: filters.school,
    p_college: filters.college,
    p_hometown: filters.hometown,
    p_limit: STUDENTS_PER_PAGE,
    p_offset: (filters.page - 1) * STUDENTS_PER_PAGE,
  });
  return handle<{ total: number; students: StudentSummary[] }>(data, error);
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getStudent(area: StudentArea, id: string) {
  await requireStudentViewer(area);
  if (!uuid.test(id)) return { data: null };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_student", { p_id: id });
  return handle<StudentProfile | null>(data, error);
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Never trust the address bar: one value, trimmed, limited length. */
export function parseFilters(params: Awaited<SearchParams>): StudentFilters {
  const text = (value: string | string[] | undefined) =>
    typeof value === "string" ? value.trim().slice(0, 100) : "";
  const page = Number(text(params.page));
  return {
    search: text(params.q),
    school: text(params.school),
    college: text(params.college),
    hometown: text(params.hometown),
    page: Number.isInteger(page) && page > 0 && page <= 100000 ? page : 1,
  };
}
