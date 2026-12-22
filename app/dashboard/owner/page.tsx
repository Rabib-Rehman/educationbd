import type { Metadata } from "next";
import { RoleHome } from "@/components/auth/role-home";

export const metadata: Metadata = { title: "Owner Admin area", robots: { index: false } };

export default function OwnerAreaPage() {
  return <RoleHome role="owner_admin" />;
}
