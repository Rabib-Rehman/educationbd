import { courses } from "@/lib/data/courses";
import { youtubeChannelUrl } from "@/lib/site";

export type NavLink = {
  id: string;
  label: string;
  /** null = a feature that is not built yet. */
  href: string | null;
};

export const freePlaylistsLink: NavLink = {
  id: "free",
  label: "Free Playlists",
  href: "/free-playlists",
};

export const youtubeLink: NavLink = {
  id: "youtube",
  label: "YouTube",
  href: youtubeChannelUrl,
};

export const joinLink: NavLink = {
  id: "join",
  label: "Join",
  href: "/account",
};

export const enrollLink: NavLink = {
  id: "enroll",
  label: "Enroll Now",
  href: "/enroll",
};

export const programmeLinks: NavLink[] = [
  { id: "all-courses", label: "All Courses", href: "/courses" },
  ...courses.map((course) => ({
    id: course.slug,
    label: course.title,
    href: `/courses/${course.slug}`,
  })),
];

export const menuLinks: NavLink[] = [
  { id: "teacher", label: "Teacher", href: "/teachers" },
  { id: "staff", label: "Staff", href: "/staff" },
  { id: "gallery", label: "Gallery", href: "/gallery" },
  { id: "account", label: "Your account", href: "/account" },
  { id: "about", label: "About", href: "/about" },
  { id: "contact", label: "Contact", href: "/contact" },
];

export const footerLinks: { label: string; href: string }[] = [
  { label: "All Courses", href: "/courses" },
  { label: "Free Playlists", href: "/free-playlists" },
  { label: "Teachers", href: "/teachers" },
  { label: "About", href: "/about" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
  { label: "Enroll Now", href: "/enroll" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
];
