import type { Metadata } from "next";
import { RoleHome } from "@/components/auth/role-home";

export const metadata: Metadata = { title: "Teacher area", robots: { index: false } };

export default function TeacherAreaPage() {
  return <RoleHome role="teacher" />;
}
