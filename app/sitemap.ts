import type { MetadataRoute } from "next";
import { getPublishedCourses } from "@/lib/courses/public";
import { siteConfig } from "@/lib/site";

const staticRoutes = [
  "",
  "/courses",
  "/free-playlists",
  "/teachers",
  "/staff",
  "/about",
  "/gallery",
  "/contact",
  "/enroll",
  "/account",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const courses = (await getPublishedCourses()) ?? [];
  const paths = [...staticRoutes, ...courses.map((course) => `/courses/${course.slug}`)];
  return paths.map((path) => ({ url: `${siteConfig.url}${path}` }));
}
