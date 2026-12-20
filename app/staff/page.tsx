import type { Metadata } from "next";
import { Icon } from "@/components/ui/icons";
import { PageHero, SampleNotice, Section } from "@/components/ui/section";
import { staff } from "@/lib/data/content";

export const metadata: Metadata = {
  title: "Staff",
  description: "The Education Bangladesh team that supports students every day.",
};

export default function StaffPage() {
  return (
    <>
      <PageHero
        eyebrow="Our team"
        title="The people behind the classes"
        description="Our staff keep admissions, schedules and support running smoothly."
        breadcrumb={[{ label: "Staff" }]}
      />
      <Section>
        <div className="mb-8">
          <SampleNotice>
            Roles are sample content. Add real staff names in lib/data/content.ts.
          </SampleNotice>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((member) => (
            <li
              key={member.id}
              className="min-w-0 rounded-card border border-line bg-surface p-6 shadow-card"
            >
              <span className="grid size-12 place-items-center rounded-full bg-periwinkle-100 text-navy-800">
                <Icon name="users" className="size-6" />
              </span>
              <h2 className="mt-4 text-xl">{member.role}</h2>
              <p className="mt-2 text-muted">{member.description}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
