
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { MainNavbar } from "@/components/layout/main-navbar";
import { SiteFooter } from "@/components/layout/site-footer";
import { fontBangla, fontEnglish } from "@/lib/fonts";
import { getPublishedCourses } from "@/lib/courses/public";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | University Admission Preparation`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    images: [{ url: "/brand-logo.png", width: 1024, height: 1024, alt: siteConfig.name }],
  },
  twitter: {
    card: "summary",
    title: siteConfig.name,
    description: siteConfig.description,
    images: ["/brand-logo.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Colors the browser bar on phones with the brand navy.
  themeColor: "#27254c",
};

async function NavbarWithCourses() {
  const courseLinks = ((await getPublishedCourses()) ?? []).map((course) => ({
    id: course.slug,
    label: course.title,
    href: `/courses/${course.slug}`,
  }));

  return <MainNavbar courseLinks={courseLinks} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fontEnglish.variable} ${fontBangla.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-white focus:px-4 focus:py-3 focus:font-semibold focus:text-ink focus:shadow-raised"
        >
          Skip to content
        </a>
        <Suspense fallback={<div aria-hidden="true" className="min-h-18" />}>
          <NavbarWithCourses />
        </Suspense>
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
