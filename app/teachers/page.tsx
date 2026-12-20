import type { Metadata } from "next";
import { TeacherCard } from "@/components/cards/teacher-card";
import { PageHero, SampleNotice, Section } from "@/components/ui/section";
import { teachers } from "@/lib/data/teachers";

export const metadata: Metadata = {
  title: "Teachers",
  description: "Meet the Physics and Chemistry teachers of Education Bangladesh.",
};

export default function TeachersPage() {
  return (
    <>
      <PageHero
        eyebrow="Our teachers"
        title="Meet your teachers"
        description="Dedicated subject teachers who guide students from the first lesson to the exam hall."
        breadcrumb={[{ label: "Teachers" }]}
      />
      <Section>
        <div className="mb-8">
          <SampleNotice>
            Teacher biographies are short placeholders. Add full profiles in lib/data/teachers.ts.
          </SampleNotice>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {teachers.map((teacher) => (
            <li key={teacher.id} className="min-w-0">
              <TeacherCard teacher={teacher} showPhone />
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
