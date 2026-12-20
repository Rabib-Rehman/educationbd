/*
 * SAMPLE CONTENT: playlists, staff, gallery, FAQ and "why us" text.
 * Replace with real information. Nothing here is a real URL or person
 * unless it says so.
 */

export type Playlist = {
  id: string;
  title: string;
  subject: "Physics" | "Chemistry" | "Admission";
  description: string;
  /** Real playlist address. null = show the channel link instead. */
  url: string | null;
};

export const playlists: Playlist[] = [
  {
    id: "physics-basics",
    title: "Physics Basics for Admission",
    subject: "Physics",
    description: "Core Physics ideas explained step by step, free for everyone.",
    url: null,
  },
  {
    id: "chemistry-basics",
    title: "Chemistry Basics for Admission",
    subject: "Chemistry",
    description: "Start Chemistry from the ground up with clear, free lessons.",
    url: null,
  },
  {
    id: "admission-guidance",
    title: "Admission Test Guidance",
    subject: "Admission",
    description: "How to plan, practise and stay calm before the admission test.",
    url: null,
  },
];

export type StaffMember = { id: string; role: string; description: string };

export const staff: StaffMember[] = [
  { id: "admissions", role: "Admissions Desk", description: "Answers questions about courses and enrollment." },
  { id: "academic", role: "Academic Support", description: "Helps students with schedules, notes and doubts." },
  { id: "office", role: "Office Management", description: "Keeps the office and daily operations running." },
];

export type GalleryItem = { id: string; caption: string; tone: string };

export const galleryItems: GalleryItem[] = [
  { id: "classroom", caption: "Classroom sessions", tone: "from-navy-900 to-navy-700" },
  { id: "teachers", caption: "Our teachers", tone: "from-periwinkle-500 to-periwinkle-300" },
  { id: "students", caption: "Student success", tone: "from-orange-600 to-orange-500" },
  { id: "events", caption: "Events and seminars", tone: "from-navy-700 to-periwinkle-500" },
  { id: "office", caption: "Our office", tone: "from-periwinkle-300 to-periwinkle-100" },
  { id: "campus", caption: "Campus visits", tone: "from-navy-800 to-orange-600" },
];

export const whyUs = [
  { icon: "target", title: "Admission-focused", text: "Every lesson is planned around what university admission tests ask." },
  { icon: "book", title: "Concept first", text: "We build understanding before speed, so knowledge lasts." },
  { icon: "users", title: "Subject specialists", text: "Physics and Chemistry are taught by dedicated teachers." },
  { icon: "play", title: "Free resources", text: "Free YouTube playlists let you start learning today." },
  { icon: "globe", title: "Bangla and English", text: "Explanations that work in both languages." },
  { icon: "chat", title: "Personal guidance", text: "Reach our team on WhatsApp for questions and doubts." },
] as const;

export const faqs = [
  {
    q: "How do I enroll in a course?",
    a: "Open the Enroll page, choose your course and send your details. Our team will contact you on WhatsApp to confirm the next steps.",
  },
  {
    q: "Are there free resources?",
    a: "Yes. Free playlists are published on our YouTube channel and linked from the Free Playlists page.",
  },
  {
    q: "Which subjects do you teach?",
    a: "Physics and Chemistry for university admission and HSC students.",
  },
  {
    q: "How much do courses cost?",
    a: "Fees are announced with each course. Contact us or send an enrollment request and we will share the current fee.",
  },
  {
    q: "How are payments made?",
    a: "Payment instructions are shared by our team after you send your enrollment request. Online payment on this website is not available yet.",
  },
  {
    q: "Where is the office?",
    a: "Malo Para, Mohila College Road, Rajshahi. Office hours are Saturday to Thursday, 10:00 AM to 8:00 PM.",
  },
];

export const aboutValues = [
  { title: "Clarity", text: "Hard ideas explained in simple, honest language." },
  { title: "Consistency", text: "Regular practice and review, not last-minute cramming." },
  { title: "Care", text: "Every student gets attention, guidance and encouragement." },
];
