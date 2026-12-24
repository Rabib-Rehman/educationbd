"use client"; // Reads the ?category= part of the address.

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CourseGrid } from "@/components/cards/course-card";
import { categories, type Course } from "@/lib/data/courses";
import { cn } from "@/lib/utils";

/** Category filter and course grid. The filter lives in the address, so it can be shared. */
export function CourseBrowser({ courses }: { courses: Course[] }) {
  const params = useSearchParams();
  const requested = params.get("category");
  const active = categories.find((category) => category.id === requested)?.id ?? "all";
  const visible =
    active === "all" ? courses : courses.filter((course) => course.category === active);

  const filters = [{ id: "all", label: "All courses" }, ...categories];

  return (
    <div>
      <nav aria-label="Course categories">
        <ul className="flex flex-wrap gap-2">
          {filters.map((filter) => {
            const isActive = filter.id === active;
            return (
              <li key={filter.id}>
                <Link
                  href={filter.id === "all" ? "/courses" : `/courses?category=${filter.id}`}
                  scroll={false}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full border px-5 text-base font-medium transition-colors",
                    isActive
                      ? "border-brand bg-brand text-white"
                      : "border-field bg-surface text-ink hover:bg-periwinkle-100",
                  )}
                >
                  {filter.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <p aria-live="polite" className="mb-5 mt-6 text-muted">
        Showing {visible.length} {visible.length === 1 ? "course" : "courses"}
      </p>
      {visible.length > 0 ? <CourseGrid courses={visible} /> : null}
    </div>
  );
}
