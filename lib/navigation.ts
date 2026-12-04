
export type NavLink = {
  id: string;
  label: string;
  href: string | null;
};

export const trialLink: NavLink = {
  id: "trial",
  label: "Trial",
  href: null,
};

export const youtubeLink: NavLink = {
  id: "youtube",
  label: "YouTube",
  href: null,
};

export const loginLink: NavLink = {
  id: "student-login",
  label: "Student Login",
  href: null,
};

export const joinLink: NavLink = {
  id: "enroll",
  label: "Enroll Now",
  href: null,
};

export const programmeLinks: NavLink[] = [];

export const menuLinks: NavLink[] = [
  { id: "teacher", label: "Teacher", href: null },
  { id: "staff", label: "Staff", href: null },
  { id: "gallery", label: "Gallery", href: null },
  { id: "account", label: "Your account", href: null },
  { id: "about", label: "About", href: null },
];
