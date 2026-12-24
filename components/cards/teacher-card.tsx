import { Badge } from "@/components/ui/badge";
import { telHref } from "@/lib/site";
import type { Teacher } from "@/lib/data/teachers";

function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function TeacherCard({
  teacher,
  showPhone = false,
}: {
  /** Only the name is required: a new teacher may have no full profile yet. */
  teacher: Pick<Teacher, "name"> & Partial<Teacher>;
  showPhone?: boolean;
}) {
  return (
    <article className="flex h-full flex-col items-center rounded-card border border-line bg-surface p-6 text-center shadow-card">
      <div
        aria-hidden="true"
        className="grid size-20 place-items-center rounded-full bg-navy-900 text-2xl font-bold text-white ring-4 ring-periwinkle-200"
      >
        {initials(teacher.name)}
      </div>
      <h3 className="mt-4">{teacher.name}</h3>
      {teacher.subject ? (
        <Badge tone="accent" className="mt-2">
          {teacher.subject}
        </Badge>
      ) : null}
      {teacher.bio ? <p className="mt-3 text-sm text-muted">{teacher.bio}</p> : null}
      {showPhone && teacher.phone ? (
        <a
          href={telHref(teacher.phone)}
          className="mt-auto inline-flex min-h-11 items-center pt-3 text-sm font-semibold text-brand underline-offset-4 hover:underline"
        >
          {teacher.phone}
        </a>
      ) : null}
    </article>
  );
}
