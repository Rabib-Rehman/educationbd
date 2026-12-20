import Link from "next/link";
import { Container } from "@/components/ui/container";
import { teachers } from "@/lib/data/teachers";
import { footerLinks } from "@/lib/navigation";
import { contact, siteConfig, socialLinks, telHref, whatsappHref } from "@/lib/site";

/* All contact details come from lib/site.ts and lib/data/teachers.ts. */

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-current stroke-2">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-current stroke-2">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 fill-none stroke-current stroke-2">
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

const contactLink =
  "flex min-h-11 items-center gap-3 hover:text-periwinkle-300";

export function SiteFooter() {
  return (
    <footer className="bg-navy-900 text-white">
      <Container className="grid gap-8 py-10 sm:grid-cols-2 md:py-12 lg:grid-cols-[1.3fr_0.8fr_1fr_1fr]">
        <section aria-labelledby="footer-about">
          <h2 id="footer-about" className="text-white">
            {siteConfig.name}
          </h2>
          <p className="mt-3 max-w-sm text-sm text-periwinkle-200">
            Empowering students to achieve their academic goals through quality guidance, expert instruction, and accessible learning resources. We are committed to making university admission preparation and academic preparation more effective, engaging, and accessible for students across Bangladesh.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center rounded-control border border-periwinkle-400 px-4 text-sm font-semibold transition-colors hover:border-white hover:bg-white hover:text-navy-900"
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        </section>

        <nav aria-labelledby="footer-explore">
          <h2 id="footer-explore" className="text-lg text-white">
            Explore
          </h2>
          <ul className="mt-4 space-y-1 text-sm">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center hover:text-periwinkle-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="footer-teachers">
          <h2 id="footer-teachers" className="text-lg text-white">
            Our Teachers
          </h2>
          <div className="mt-4 space-y-4">
            {teachers.map((teacher) => (
              <div key={teacher.id}>
                <p className="font-semibold">{teacher.name}</p>
                <p className="text-sm text-periwinkle-200">{teacher.subject}</p>
                <a
                  href={telHref(teacher.phone)}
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
            <a href={telHref(contact.phone)} className={contactLink}>
              <PhoneIcon />
              <span>{contact.phone}</span>
            </a>
            <a
              href={whatsappHref(contact.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className={contactLink}
            >
              <PhoneIcon />
              <span>WhatsApp: {contact.whatsapp}</span>
            </a>
            <a href={`mailto:${contact.email}`} className={contactLink}>
              <MailIcon />
              <span className="break-all">{contact.email}</span>
            </a>
            <div className="flex items-start gap-3 py-2">
              <PinIcon />
              <address className="not-italic">
                {contact.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>
            <p className="border-t border-periwinkle-400 pt-4 text-periwinkle-200">
              {contact.hours}
            </p>
          </div>
        </section>
      </Container>

      <div className="border-t border-navy-800">
        <Container className="flex min-h-16 items-center justify-center py-4 text-center text-sm text-periwinkle-200">
          © {siteConfig.name}. All rights reserved.
        </Container>
      </div>
    </footer>
  );
}
