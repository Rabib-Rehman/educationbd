/**
 * Basic facts about the website, kept in one place.
 * Every contact detail, social link and address used on the site comes from here.
 */
export const siteConfig = {
  name: "Education Bangladesh",
  shortName: "EBD",
  description:
    "University admission preparation for students in Bangladesh: Physics and Chemistry courses, free YouTube playlists and personal guidance.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
};

export const contact = {
  phone: "+880 1571 727367",
  whatsapp: "01410822001",
  email: "rabib46rehman@gmail.com",
  addressLines: ["Malo Para, Mohila College Road", "Rajshahi"],
  hours: "Saturday - Thursday: 10:00 AM - 8:00 PM",
} as const;

export const youtubeChannelUrl = "https://www.youtube.com/@EducationBangladesh-EBD";
export const facebookUrl = "https://www.facebook.com/educationbangladeshebd";

/** "+880 1571 727367" -> "tel:+8801571727367" */
export function telHref(phone: string): string {
  return `tel:+${phone.replace(/\D/g, "")}`;
}

/** Opens WhatsApp with an optional ready-made message. */
export function whatsappHref(phone: string, text?: string): string {
  const digits = phone.replace(/\D/g, "");
  const internationalDigits = digits.startsWith("880")
    ? digits
    : digits.startsWith("0")
      ? `880${digits.slice(1)}`
      : digits;
  const base = `https://wa.me/${internationalDigits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const socialLinks = [
  { label: "Facebook", href: facebookUrl },
  { label: "WhatsApp", href: whatsappHref(contact.whatsapp) },
  { label: "YouTube", href: youtubeChannelUrl },
] as const;
