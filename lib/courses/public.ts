import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import type { Course, CourseCategory } from "@/lib/data/courses";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

/*
 * What visitors see. These queries use no cookies, so they always run as an
 * anonymous visitor, even when the Owner is signed in. Drafts and archived
 * courses are filtered here and also blocked by Row Level Security.
 */

export const COURSES_TAG = "courses";

const columns =
  "slug, title, category, level, summary, description, duration, price, featured, highlights";

type CourseRow = {
  slug: string;
  title: string;
  category: CourseCategory;
  level: string | null;
  summary: string;
  description: string;
  duration: string | null;
  price: number | string | null;
  featured: boolean;
  highlights: unknown;
};

export type PublicModule = { id: string; title: string; description: string };

function visitorClient() {
  const { url, key } = getSupabaseEnv();
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** After a failed read, try again soon instead of keeping the empty result. */
const RETRY_SOON = { stale: 30, revalidate: 30, expire: 3600 };

/** null = the list could not be loaded. */
export async function getPublishedCourses(): Promise<Course[] | null> {
  "use cache";
  cacheTag(COURSES_TAG);
  if (!isSupabaseConfigured()) {
    cacheLife("minutes");
    return [];
  }

  const supabase = visitorClient();
  const [courses, teachers] = await Promise.all([
    supabase
      .from("courses")
      .select(columns)
      .eq("status", "published")
      .order("created_at", { ascending: true }),
    supabase.rpc("published_course_teachers"),
  ]);

  if (courses.error) {
    console.error("Could not load courses:", courses.error.code, courses.error.message);
    cacheLife(RETRY_SOON);
    return null;
  }
  // PGRST202: the optional teacher-name migration has not been run.
  if (teachers.error && teachers.error.code !== "PGRST202") {
    console.error("Could not load course teachers:", teachers.error.code, teachers.error.message);
  }
  cacheLife("minutes");

  const names = (teachers.data ?? []) as { course_slug: string; full_name: string }[];
  return (courses.data as CourseRow[]).map((row) => ({
    ...row,
    price: row.price === null ? null : Number(row.price),
    highlights: Array.isArray(row.highlights)
      ? row.highlights.filter((item): item is string => typeof item === "string")
      : [],
    teacherNames: names.filter((item) => item.course_slug === row.slug).map((item) => item.full_name),
  }));
}

/** Module titles of one published course. Lessons are never read here. */
export async function getPublishedModules(slug: string): Promise<PublicModule[]> {
  "use cache";
  cacheTag(COURSES_TAG);
  if (!isSupabaseConfigured()) {
    cacheLife("minutes");
    return [];
  }

  const { data, error } = await visitorClient()
    .from("courses")
    .select("course_modules(id, title, description, position)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Could not load the syllabus:", error.code, error.message);
    cacheLife(RETRY_SOON);
    return [];
  }
  cacheLife("minutes");

  const modules = (data?.course_modules ?? []) as (PublicModule & { position: number })[];
  return [...modules]
    .sort((a, b) => a.position - b.position)
    .map(({ id, title, description }) => ({ id, title, description }));
}
