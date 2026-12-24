import "server-only";
import { ROLES_ROLE_COLUMN, ROLES_TABLE, ROLES_USER_COLUMN, type AppRole } from "@/lib/auth/roles";
import { requireRole } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

/**
 * Number of accounts per role. Checks the role itself, and the query runs as
 * the signed-in user, so Row Level Security still applies.
 */
export async function getRoleCounts() {
  await requireRole("owner_admin");
  const supabase = await createClient();

  async function count(role: AppRole): Promise<number> {
    const { count, error } = await supabase
      .from(ROLES_TABLE)
      .select(ROLES_USER_COLUMN, { count: "exact", head: true })
      .eq(ROLES_ROLE_COLUMN, role);

    if (error || count === null) {
      console.error("Could not count accounts:", error?.code, error?.message);
      throw new Error("Could not load the dashboard numbers.");
    }
    return count;
  }

  const [students, teachers, coAdmins] = await Promise.all([
    count("student"),
    count("teacher"),
    count("co_admin"),
  ]);
  return { students, teachers, coAdmins };
}
