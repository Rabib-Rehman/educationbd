import {
  categories,
  contentTypes,
  type ContentType,
  type CourseCategory,
} from "@/lib/data/courses";

/* Server-side checks for every course, module and lesson form. */

export type FieldErrors = Record<string, string>;
export type Parsed<T> = { data: T; errors?: never } | { data?: never; errors: FieldErrors };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/; // Same rule as the database.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

export function formText(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

function limit(errors: FieldErrors, field: string, value: string, max: number) {
  if (value.length > max) errors[field] = `Use at most ${max} characters.`;
}

function result<T>(errors: FieldErrors, data: T): Parsed<T> {
  return Object.keys(errors).length > 0 ? { errors } : { data };
}

export type CourseInput = {
  title: string;
  slug: string;
  category: CourseCategory;
  level: string | null;
  summary: string;
  description: string;
  duration: string | null;
  price: number | null;
  featured: boolean;
  highlights: string[];
};

/** `publishing` = the course will be visible to the public after saving. */
export function parseCourse(form: FormData, publishing: boolean): Parsed<CourseInput> {
  const errors: FieldErrors = {};
  const title = formText(form, "title");
  const slug = formText(form, "slug");
  const category = categories.find((item) => item.id === formText(form, "category"))?.id;
  const level = formText(form, "level");
  const summary = formText(form, "summary");
  const description = formText(form, "description");
  const duration = formText(form, "duration");
  const priceText = formText(form, "price");
  const highlights = formText(form, "highlights")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (title.length < 3) errors.title = "Enter a title of at least 3 characters.";
  else limit(errors, "title", title, 150);

  if (!SLUG.test(slug)) {
    errors.slug = "Use small English letters, numbers and single hyphens, like admission-physics.";
  } else limit(errors, "slug", slug, 80);

  if (!category) errors.category = "Choose a category.";
  limit(errors, "level", level, 80);
  limit(errors, "summary", summary, 300);
  limit(errors, "description", description, 5000);
  limit(errors, "duration", duration, 60);

  if (publishing && !summary) errors.summary = "A published course needs a short summary.";
  if (publishing && !description) errors.description = "A published course needs a description.";

  let price: number | null = null;
  if (priceText) {
    price = Number(priceText);
    if (!/^\d+(\.\d{1,2})?$/.test(priceText) || price > 1_000_000) {
      errors.price = "Enter a number from 0 to 1000000, or leave it blank.";
    }
  }

  if (highlights.length > 12) errors.highlights = "Use at most 12 highlights.";
  else if (highlights.some((line) => line.length > 120)) {
    errors.highlights = "Keep each highlight under 120 characters.";
  }

  return result(errors, {
    title,
    slug,
    category: category as CourseCategory,
    level: level || null,
    summary,
    description,
    duration: duration || null,
    price,
    featured: form.get("featured") === "on",
    highlights,
  });
}

export type ModuleInput = { title: string; description: string };

export function parseModule(form: FormData): Parsed<ModuleInput> {
  const errors: FieldErrors = {};
  const title = formText(form, "title");
  const description = formText(form, "description");
  if (!title) errors.title = "Enter a module title.";
  else limit(errors, "title", title, 150);
  limit(errors, "description", description, 1000);
  return result(errors, { title, description });
}

export type LessonInput = {
  title: string;
  description: string;
  content_type: ContentType;
  content_url: string;
  pdf_url: string | null;
  class_notes_url: string | null;
  content_text: string | null;
  is_preview: boolean;
};

const youtubeHosts = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"];

/** A full http(s) address with no embedded password. */
function webAddress(value: string): URL | null {
  try {
    const url = new URL(value);
    const safe = url.protocol === "https:" || url.protocol === "http:";
    return safe && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function optionalWebAddress(
  form: FormData,
  field: string,
  errors: FieldErrors,
): string | null {
  const value = formText(form, field);
  if (!value) return null;

  const url = webAddress(value);
  if (!url) {
    errors[field] = "Enter a valid http:// or https:// address, or leave it blank.";
    return null;
  }

  const normalized = url.href;
  limit(errors, field, normalized, 2000);
  return normalized;
}

export function parseLesson(form: FormData): Parsed<LessonInput> {
  const errors: FieldErrors = {};
  const title = formText(form, "title");
  const description = formText(form, "description");
  const youtube = webAddress(formText(form, "content_url"));
  const pdf_url = optionalWebAddress(form, "pdf_url", errors);
  const class_notes_url = optionalWebAddress(form, "class_notes_url", errors);
  const content_text = formText(form, "content_text") || null;

  if (!title) errors.title = "Enter a lesson title.";
  else limit(errors, "title", title, 150);

  limit(errors, "description", description, 1000);

  if (!youtube) {
    errors.content_url = "A valid YouTube video address is required.";
  } else if (!youtubeHosts.includes(youtube.hostname.toLowerCase())) {
    errors.content_url = "Enter a youtube.com or youtu.be address.";
  } else {
    limit(errors, "content_url", youtube.href, 2000);
  }

  if (content_text) limit(errors, "content_text", content_text, 20000);

  return result(errors, {
    title,
    description,
    content_type: "youtube",
    content_url: youtube?.href ?? "",
    pdf_url,
    class_notes_url,
    content_text,
    is_preview: form.get("is_preview") === "on",
  });
}