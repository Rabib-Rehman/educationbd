import type { CourseStatus } from "@/lib/data/courses";
import { cn } from "@/lib/utils";

const statuses: Record<CourseStatus, { label: string; style: string }> = {
  draft: { label: "Draft", style: "bg-orange-100 text-orange-700" },
  published: { label: "Published", style: "bg-success-100 text-success-700" },
  archived: { label: "Archived", style: "bg-periwinkle-200 text-navy-800" },
};

export function CourseStatusBadge({ status }: { status: CourseStatus }) {
  const { label, style } = statuses[status];
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-3 py-0.5 text-sm font-medium", style)}>
      {label}
    </span>
  );
}
