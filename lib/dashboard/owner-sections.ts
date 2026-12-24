/** Owner dashboard menu. Give a section an `href` once its page is built. */
export const ownerSections: { label: string; href: string | null }[] = [
  { label: "Overview", href: "/dashboard/owner" },
  { label: "Students", href: "/dashboard/owner/students" },
  { label: "Teachers", href: null },
  { label: "Co-admins", href: null },
  { label: "Courses", href: "/dashboard/owner/courses" },
  { label: "Enrollments", href: "/dashboard/owner/enrollments" },
  { label: "Payments", href: "/dashboard/owner/payments" },
  { label: "Announcements", href: null },
  { label: "Reports", href: null },
  { label: "Website settings", href: null },
];
