
import Link from "next/link";
import { redirect } from "next/navigation";
import { SetupNeeded, StatusBadge } from "@/components/dashboard/students/parts";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  listStudents,
  parseFilters,
  STUDENTS_PER_PAGE,
  studentPaths,
  type SearchParams,
  type StudentArea,
  type StudentFilters,
} from "@/lib/dashboard/students";

function pageHref(base: string, filters: StudentFilters, page: number): string {
  const query = new URLSearchParams();
  if (filters.search) query.set("q", filters.search);
  if (filters.school) query.set("school", filters.school);
  if (filters.college) query.set("college", filters.college);
  if (filters.hometown) query.set("hometown", filters.hometown);
  if (page > 1) query.set("page", String(page));
  return query.size ? `${base}?${query}` : base;
}

const textFilters = [
  { name: "school", label: "School" },
  { name: "college", label: "College" },
  { name: "hometown", label: "Hometown" },
] as const;

export async function StudentDirectory({
  area,
  searchParams,
}: {
  area: StudentArea;
  searchParams: SearchParams;
}) {
  const filters = parseFilters(await searchParams);
  const result = await listStudents(area, filters);
  if (!result) return <SetupNeeded />;

  const { total, students } = result.data;
  const base = studentPaths[area];
  const pages = Math.max(1, Math.ceil(total / STUDENTS_PER_PAGE));

  if (filters.page > pages) {
    redirect(pageHref(base, filters, pages));
  }

  const filtered = Boolean(
    filters.search || filters.school || filters.college || filters.hometown
  );

  const first =
    total === 0 ? 0 : (filters.page - 1) * STUDENTS_PER_PAGE + 1;
  const last = (filters.page - 1) * STUDENTS_PER_PAGE + students.length;

  return (
    <div className="space-y-4">
      <Card>
        <form
          key={pageHref(base, filters, 1)}
          action={base}
          method="get"
          className="grid gap-4 sm:grid-cols-3"
        >
          <div className="sm:col-span-3">
            <Field label="Search" htmlFor="student-q">
              <Input
                id="student-q"
                name="q"
                type="search"
                maxLength={100}
                defaultValue={filters.search}
                placeholder="Name, email, phone or student ID"
              />
            </Field>
          </div>

          {textFilters.map((item) => (
            <Field
              key={item.name}
              label={item.label}
              htmlFor={`student-${item.name}`}
            >
              <Input
                id={`student-${item.name}`}
                name={item.name}
                maxLength={100}
                defaultValue={filters[item.name]}
              />
            </Field>
          ))}

          <div className="flex flex-wrap gap-3 sm:col-span-3">
            <Button type="submit">Search</Button>
            {filtered ? (
              <ButtonLink href={base} variant="ghost">
                Clear
              </ButtonLink>
            ) : null}
          </div>
        </form>
      </Card>

      <p role="status" className="text-muted">
        {total === 0
          ? filtered
            ? "No students match your search."
            : "No students have registered yet."
          : `Showing ${first}–${last} of ${total} students`}
      </p>

      <ul className="space-y-3">
        {students.map((student) => (
          <li key={student.id}>
            <Link
              href={`${base}/${student.id}`}
              className="block rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-periwinkle-500"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="min-w-0 font-semibold">
                  {student.full_name || "No name"}
                  <span className="ml-2 text-sm font-normal text-muted">
                    {student.student_id}
                  </span>
                </p>
                <StatusBadge status={student.status} />
              </div>

              <p className="mt-1 break-all text-sm">
                {[student.email, student.contact_number]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <p className="mt-1 text-sm text-muted">
                {[student.school, student.college, student.hometown]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      {pages > 1 ? (
        <nav
          aria-label="Pages"
          className="flex items-center justify-between gap-3"
        >
          {filters.page > 1 ? (
            <ButtonLink
              href={pageHref(base, filters, filters.page - 1)}
              variant="secondary"
            >
              Previous
            </ButtonLink>
          ) : (
            <span />
          )}

          <p className="text-sm text-muted">
            Page {filters.page} of {pages}
          </p>

          {filters.page < pages ? (
            <ButtonLink
              href={pageHref(base, filters, filters.page + 1)}
              variant="secondary"
            >
              Next
            </ButtonLink>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
