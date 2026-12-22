import type { Metadata } from "next";
import { RoleHome } from "@/components/auth/role-home";

export const metadata: Metadata = { title: "Co-admin area", robots: { index: false } };

export default function CoAdminAreaPage() {
  return <RoleHome role="co_admin" />;
}
