import { formatPrice } from "@/lib/utils";

/*
 * Course types and fixed lists, safe to import in the browser. The courses
 * themselves live in Supabase (see lib/courses/) and are edited in the Owner
 * dashboard.
 */

export type CourseCategory = "admission" | "hsc" | "ssc" | "crash";

export const categories: {
  id: CourseCategory;
  label: string;
  description: string;
}[] = [
  {
    id: "admission",
    label: "University Admission",
    description: "Subject courses built for admission tests.",
  },
  {
    id: "hsc",
    label: "HSC Support",
    description: "Strengthen the HSC base before admission season.",
  },
  {
    id: "ssc",
    label: "SSC Course",
    description: "Build a strong foundation for your SSC examinations with focused subject courses.",
  },
  {
    id: "crash",
    label: "Crash Course",
    description: "Fast, focused revision close to the exam.",
  },
];

export type CourseStatus = "draft" | "published" | "archived";

/** Lesson types. The ids must match what the database accepts. */
export const contentTypes = [
  { id: "youtube", label: "YouTube video" },
  { id: "pdf", label: "PDF" },
  { id: "link", label: "Web link" },
  { id: "note", label: "Note" },
] as const;

export type ContentType = (typeof contentTypes)[number]["id"];

/** A published course, as visitors see it. */
export type Course = {
  slug: string;
  title: string;
  category: CourseCategory;
  level: string | null;
  summary: string;
  description: string;
  duration: string | null;
  /** Fee in Taka. null = not announced yet. 0 = free. */
  price: number | null;
  featured: boolean;
  highlights: string[];
  teacherNames: string[];
};

export function getCategory(id: CourseCategory) {
  return categories.find((category) => category.id === id);
}

export function coursePrice(price: number | null): string {
  return price === null ? "Fee to be announced" : formatPrice(price);
}
