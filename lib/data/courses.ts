import { formatPrice } from "@/lib/utils";

/*
 * SAMPLE CONTENT: course titles, durations, levels and syllabus are sample
 * text. Prices are not set (null) until real fees are confirmed.
 * Replace the values here and every page updates.
 */

export type CourseCategory = "admission" | "hsc" | "crash";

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
    id: "crash",
    label: "Crash Course",
    description: "Fast, focused revision close to the exam.",
  },
];

export type SyllabusUnit = { title: string; topics: string[] };

export type Course = {
  slug: string;
  title: string;
  category: CourseCategory;
  level: string;
  summary: string;
  description: string;
  duration: string;
  /** Fee in Taka. null = not announced yet. 0 = free. */
  price: number | null;
  teacherIds: string[];
  featured: boolean;
  highlights: string[];
  syllabus: SyllabusUnit[];
};

const physicsSyllabus: SyllabusUnit[] = [
  { title: "Vectors and Motion", topics: ["Vectors", "Kinematics", "Projectile motion"] },
  { title: "Newtonian Mechanics", topics: ["Laws of motion", "Work, energy and power", "Gravitation"] },
  { title: "Heat and Thermodynamics", topics: ["Heat and temperature", "Laws of thermodynamics", "Kinetic theory"] },
  { title: "Waves and Optics", topics: ["Wave motion", "Sound", "Geometrical and physical optics"] },
  { title: "Electricity and Magnetism", topics: ["Electrostatics", "Current electricity", "Magnetic effects"] },
  { title: "Modern Physics", topics: ["Atomic models", "Photoelectric effect", "Nuclear physics"] },
];

const chemistrySyllabus: SyllabusUnit[] = [
  { title: "Atomic Structure and Periodic Table", topics: ["Atomic models", "Electron configuration", "Periodic trends"] },
  { title: "Chemical Bonding", topics: ["Ionic and covalent bonds", "Molecular shape", "Intermolecular forces"] },
  { title: "Mole Concept and Stoichiometry", topics: ["Mole and molar mass", "Chemical equations", "Limiting reagents"] },
  { title: "Acids, Bases and Equilibrium", topics: ["pH and buffers", "Chemical equilibrium", "Le Chatelier's principle"] },
  { title: "Organic Chemistry Basics", topics: ["Nomenclature", "Functional groups", "Common reactions"] },
  { title: "Electrochemistry", topics: ["Redox reactions", "Galvanic cells", "Electrolysis"] },
];

export const courses: Course[] = [
  {
    slug: "admission-physics",
    title: "University Admission Physics",
    category: "admission",
    level: "Admission candidates",
    summary: "Concept-first Physics lessons with problem practice for admission tests.",
    description:
      "A complete Physics course that builds concepts first and then trains speed and accuracy on admission-style problems.",
    duration: "12 weeks",
    price: null,
    teacherIds: ["rakibul-islam-bilash"],
    featured: true,
    highlights: ["Concept lessons", "Problem-solving practice", "Revision sheets", "Doubt support"],
    syllabus: physicsSyllabus,
  },
  {
    slug: "admission-chemistry",
    title: "University Admission Chemistry",
    category: "admission",
    level: "Admission candidates",
    summary: "Clear Chemistry lessons that connect theory with admission-style questions.",
    description:
      "A structured Chemistry course covering physical, inorganic and organic topics with regular practice.",
    duration: "12 weeks",
    price: null,
    teacherIds: ["rabib-rehman"],
    featured: true,
    highlights: ["Concept lessons", "Reaction practice", "Revision sheets", "Doubt support"],
    syllabus: chemistrySyllabus,
  },
  {
    slug: "hsc-physics-booster",
    title: "HSC Physics Booster",
    category: "hsc",
    level: "HSC students",
    summary: "Build a strong Physics base for HSC and the admission season ahead.",
    description:
      "Step-by-step Physics coverage for HSC students, designed to make the later admission course easier.",
    duration: "10 weeks",
    price: null,
    teacherIds: ["arindom-ghosh"],
    featured: true,
    highlights: ["Step-by-step lessons", "Chapter practice", "Weekly review", "Doubt support"],
    syllabus: physicsSyllabus.slice(0, 4),
  },
  {
    slug: "hsc-chemistry-booster",
    title: "HSC Chemistry Booster",
    category: "hsc",
    level: "HSC students",
    summary: "Make HSC Chemistry simple with clear lessons and regular practice.",
    description:
      "Chapter-by-chapter Chemistry support for HSC students with practice and revision.",
    duration: "10 weeks",
    price: null,
    teacherIds: ["rabib-rehman"],
    featured: false,
    highlights: ["Step-by-step lessons", "Chapter practice", "Weekly review", "Doubt support"],
    syllabus: chemistrySyllabus.slice(0, 4),
  },
  {
    slug: "admission-crash-course",
    title: "Admission Crash Course: Physics and Chemistry",
    category: "crash",
    level: "Admission candidates",
    summary: "Focused revision of the highest-value topics before the admission test.",
    description:
      "A short, intensive revision course combining Physics and Chemistry for students close to their exam.",
    duration: "4 weeks",
    price: null,
    teacherIds: ["rakibul-islam-bilash", "rabib-rehman"],
    featured: false,
    highlights: ["Rapid revision", "Mock tests", "Formula sheets", "Exam strategy"],
    syllabus: [physicsSyllabus[1], physicsSyllabus[4], chemistrySyllabus[2], chemistrySyllabus[3]],
  },
];

export function getCourse(slug: string): Course | undefined {
  return courses.find((course) => course.slug === slug);
}

export function getCategory(id: CourseCategory) {
  return categories.find((category) => category.id === id);
}

export function coursePrice(course: Course): string {
  return course.price === null ? "Fee to be announced" : formatPrice(course.price);
}
