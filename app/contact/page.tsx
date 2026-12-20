import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { Icon } from "@/components/ui/icons";
import { PageHero, Section } from "@/components/ui/section";
import { contact, telHref, whatsappHref } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Education Bangladesh by phone, WhatsApp, email or visit our Rajshahi office.",
};

export default function ContactPage() {
  const items = [
    { label: "Phone", value: contact.phone, href: telHref(contact.phone), icon: "chat" },
    {
      label: "WhatsApp",
      value: contact.whatsapp,
      href: whatsappHref(contact.whatsapp),
      icon: "chat",
    },
    { label: "Email", value: contact.email, href: `mailto:${contact.email}`, icon: "globe" },
  ] as const;

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="We are happy to help"
        description="Ask about courses, fees or enrollment. We reply during office hours."
        breadcrumb={[{ label: "Contact" }]}
      />
      <Section>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h2>Reach us directly</h2>
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    {...(item.label === "WhatsApp"
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="flex min-h-14 items-center gap-4 rounded-card border border-line bg-surface p-4 shadow-card transition-shadow hover:shadow-raised"
                  >
                    <span className="grid size-11 place-items-center rounded-control bg-navy-900 text-white">
                      <Icon name={item.icon} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm text-muted">{item.label}</span>
                      <span className="block break-all font-semibold">{item.value}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="rounded-card border border-line bg-surface p-5 shadow-card">
              <h3>Visit our office</h3>
              <address className="mt-2 not-italic text-muted">
                {contact.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
              <p className="mt-3 text-sm font-medium">{contact.hours}</p>
            </div>
          </div>
          <div>
            <h2 className="mb-4">Send a message</h2>
            <ContactForm />
          </div>
        </div>
      </Section>
    </>
  );
}
