export type Teacher = {
  id: string;
  name: string;
  subject: "Physics" | "Chemistry";
  role: string;
  /** Short placeholder text. Replace with the real biography. */
  bio: string;
  phone: string;
};

export const teachers: Teacher[] = [
  {
    id: "rakibul-islam-bilash",
    name: "Rakibul Islam Bilash",
    subject: "Physics",
    role: "Physics Teacher",
    bio: "Teaches Physics for university admission. Full profile coming soon.",
    phone: "+8801744922001",
  },
  {
    id: "rabib-rehman",
    name: "Rabib Rehman",
    subject: "Chemistry",
    role: "Chemistry Teacher",
    bio: "Teaches Chemistry for university admission. Full profile coming soon.",
    phone: "+881717229602",
  },
  {
    id: "arindom-ghosh",
    name: "Arindom Ghosh",
    subject: "Physics",
    role: "Physics Teacher",
    bio: "Teaches Physics for HSC and admission students. Full profile coming soon.",
    phone: "+881717229602",
  },
];

export function getTeacher(id: string): Teacher | undefined {
  return teachers.find((teacher) => teacher.id === id);
}

/** Finds the website profile for a teacher account, matched by full name. */
export function findTeacherByName(name: string): Teacher | undefined {
  const key = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();
  return teachers.find((teacher) => key(teacher.name) === key(name));
}
