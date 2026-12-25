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

export const signInLink: NavLink = {
  id: "sign-in",
  label: "Sign In",
  href: "/login",
};

export const registerLink: NavLink = {
  id: "register",
  label: "Register",
  href: "/register",
};

export const dashboardLink: NavLink = {
  id: "dashboard",
  label: "Dashboard",
  href: "/dashboard",
};

export const profileLink: NavLink = {
  id: "profile",
  label: "My Profile",
  href: "/account",
};

/** Direct link to the courses page. */
export const allCoursesLink: NavLink = {
  id: "all-courses",
  label: "Our Courses",
  href: "/courses",
};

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
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
];
