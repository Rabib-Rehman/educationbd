import { Container } from "@/components/ui/container";

/*
 * ==========================
 * EDIT YOUR FOOTER DETAILS
 * ==========================
 * Replace the placeholder text and "#" links below with your real contacts.
 * These values are used by the footer and nowhere else on the website.
 */
const teacherContacts = [
  {
    name: "Rakibul Islam Bilash",
    subject: "Physics",
    phone: "+8801744922001",
    phoneHref: "tel:+880000000000",
  },
  {
    name: "Rabib Rehman",
    subject: "Chemistry",
    phone: "+881717229602",
    phoneHref: "tel:+880000000000",
  },
  {
    name: "Arindom Ghosh",
    subject: "Physics",
    phone: "+881717229602",
    phoneHref: "tel:+880000000000",
  },
];

const officeContacts = {
  phone: "+880 1571 727367",
  phoneHref: "tel:+880000000000",
  whatsapp: "+880 1404 822001",
  whatsappHref: "#",
  email: "rabib46rehman@gmail.com",
  emailHref: "mailto:hello@example.com",
  address: "Malo Para, Mohila College Road \n Rajshahi",
};

const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/educationbangladeshebd",
  },
  {
    label: "WhatsApp",
    href: "#",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@EducationBangladesh-EBD",
  },
];

const officeHours = "Saturday - Thursday: 10:00 AM - 8:00 PM";

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-navy-900 text-white">
      <Container className="grid gap-8 py-10 md:grid-cols-2 md:py-12 lg:grid-cols-[1.2fr_1fr_1fr]">
        <section aria-labelledby="footer-about">
          <h2 id="footer-about" className="text-white">
            Education Bangladesh
          </h2>
          <p className="mt-3 max-w-sm text-sm text-periwinkle-200">
            Empowering students to achieve their academic goals through quality guidance, expert instruction, and accessible learning resources. We are committed to making university admission preparation and academic preparation more effective, engaging, and accessible for students across Bangladesh.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel={link.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-11 items-center rounded-control border border-periwinkle-400 px-4 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-navy-900"
              >
                {link.label}
              </a>
            ))}
          </div>
        </section>

        <section aria-labelledby="footer-teachers">
          <h2 id="footer-teachers" className="text-lg text-white">
            Our Teachers
          </h2>
          <div className="mt-4 space-y-4">
            {teacherContacts.map((teacher) => (
              <div key={teacher.name}>
                <p className="font-semibold">{teacher.name}</p>
                <p className="text-sm text-periwinkle-200">{teacher.subject}</p>
                <a
                  href={teacher.phoneHref}
                  className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm hover:text-periwinkle-300"
                >
                  <PhoneIcon />
                  {teacher.phone}
                </a>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="footer-contact">
          <h2 id="footer-contact" className="text-lg text-white">
            Contact Us
          </h2>
          <div className="mt-4 space-y-3 text-sm">
            <a
              href={officeContacts.phoneHref}
              className="flex min-h-11 items-center gap-3 hover:text-periwinkle-300"
            >
              <PhoneIcon />
              <span>{officeContacts.phone}</span>
            </a>
            <a
              href={officeContacts.whatsappHref}
              target={officeContacts.whatsappHref.startsWith("http") ? "_blank" : undefined}
              rel={officeContacts.whatsappHref.startsWith("http") ? "noopener noreferrer" : undefined}
              className="flex min-h-11 items-center gap-3 hover:text-periwinkle-300"
            >
              <PhoneIcon />
              <span>WhatsApp: {officeContacts.whatsapp}</span>
            </a>
            <a
              href={officeContacts.emailHref}
              className="flex min-h-11 items-center gap-3 hover:text-periwinkle-300"
            >
              <MailIcon />
              <span>{officeContacts.email}</span>
            </a>
            <div className="flex min-h-11 items-start gap-3">
              <PinIcon />
              <span>{officeContacts.address}</span>
            </div>
            <p className="border-t border-periwinkle-400 pt-4 text-periwinkle-200">
              {officeHours}
            </p>
          </div>
        </section>
      </Container>

      <div className="border-t border-navy-800">
        <Container className="flex min-h-16 items-center justify-center py-4 text-center text-sm text-periwinkle-200">
          © Education Bangladesh. All rights reserved.
        </Container>
      </div>
    </footer>
  );
}
