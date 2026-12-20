import type { MetadataRoute } from "next";
import { courses } from "@/lib/data/courses";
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

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...staticRoutes, ...courses.map((course) => `/courses/${course.slug}`)];
  return paths.map((path) => ({ url: `${siteConfig.url}${path}` }));
}
