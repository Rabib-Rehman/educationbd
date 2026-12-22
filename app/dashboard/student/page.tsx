import type { Metadata } from "next";
import { RoleHome } from "@/components/auth/role-home";

export const metadata: Metadata = { title: "Student area", robots: { index: false } };

export default function StudentAreaPage() {
  return <RoleHome role="student" />;
}
