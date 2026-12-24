import Link from "next/link";
import { CourseGrid } from "@/components/cards/course-card";
import { PlaylistCard } from "@/components/cards/playlist-card";
import { TeacherCard } from "@/components/cards/teacher-card";
import { CourseNotice } from "@/components/courses/course-notice";
import { Badge } from "@/components/ui/badge";
import { ButtonLink, buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Icon } from "@/components/ui/icons";
import { Section, SectionHeading } from "@/components/ui/section";
import { faqs, playlists, whyUs } from "@/lib/data/content";
import { getPublishedCourses } from "@/lib/courses/public";
import { categories } from "@/lib/data/courses";
import { teachers } from "@/lib/data/teachers";
import { contact, whatsappHref, youtubeChannelUrl } from "@/lib/site";

export async function Hero() {
  const courses = (await getPublishedCourses()) ?? [];
  const stats = [
    // Never advertise "0 courses".
    ...(courses.length > 0 ? [{ value: courses.length, label: "Courses" }] : []),
    { value: teachers.length, label: "Teachers" },
    { value: playlists.length, label: "Free playlists" },
  ];
  const steps = [
    { title: "Learn", text: "Clear concept lessons from subject teachers." },
    { title: "Practise", text: "Problem sets and revision built for admission tests." },
    { title: "Succeed", text: "Walk into the exam hall prepared and confident." },
  ];

  return (
    <section className="relative isolate overflow-hidden bg-navy-900 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_12%,rgba(159,165,213,0.4),transparent_38%),radial-gradient(circle_at_8%_95%,rgba(231,97,70,0.25),transparent_32%)]"
      />
      <Container className="grid items-center gap-12 py-14 md:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
        <div>
          <Badge tone="dark">বিশ্ববিদ্যালয় ভর্তি প্রস্তুতি · Admission prep</Badge>
          <h1 className="mt-5 text-4xl text-white sm:text-5xl lg:text-6xl">
            Your clear path to the{" "}
            <span className="text-periwinkle-300">university you dream of.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-periwinkle-200">
            ধাপে ধাপে প্রস্তুতি নাও, স্বপ্নের বিশ্ববিদ্যালয়ে জায়গা করে নাও। Expert-led
            Physics and Chemistry courses and free YouTube lessons for students across
            Bangladesh.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/courses" variant="accent" size="lg">
              Explore courses
              <Icon name="arrow" />
            </ButtonLink>
            <ButtonLink href="/free-playlists" variant="secondary" size="lg">
              Watch free playlists
            </ButtonLink>
          </div>
          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-white/20 pt-6">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="text-sm text-periwinkle-200">{stat.label}</dt>
                <dd className="text-3xl font-bold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-card border border-white/15 bg-white/10 p-6 shadow-raised backdrop-blur-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-periwinkle-300">
            Your admission roadmap
          </p>
          <ol className="mt-5 space-y-5">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-accent font-bold text-white"
                >
                  {index + 1}
                </span>
                <div>
                  <p className="text-lg font-semibold">{step.title}</p>
                  <p className="text-periwinkle-200">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2 border-t border-white/20 pt-5">
            <Badge tone="dark">Physics</Badge>
            <Badge tone="dark">Chemistry</Badge>
            <Badge tone="dark">HSC + Admission</Badge>
          </div>
        </div>
      </Container>
    </section>
  );
}

export async function Programs() {
  const courses = (await getPublishedCourses()) ?? [];

  return (
    <Section tone="surface">
      <SectionHeading
        eyebrow="Programs"
        title="Choose the program that fits your stage"
        description="From HSC foundations to last-month revision, every learner has a clear next step."
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {categories.map((category) => {
          const count = courses.filter((course) => course.category === category.id).length;
          return (
            <li key={category.id} className="min-w-0">
              <Link
                href={`/courses?category=${category.id}`}
                className="group flex h-full flex-col rounded-card border border-line bg-page p-6 transition-all hover:-translate-y-1 hover:shadow-raised"
              >
                <span className="grid size-12 place-items-center rounded-control bg-navy-900 text-white">
                  <Icon name="book" className="size-6" />
                </span>
                <h3 className="mt-4">{category.label}</h3>
                <p className="mt-2 text-muted">{category.description}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-5 font-semibold text-accent">
                  {count === 0 ? "View courses" : `${count} ${count === 1 ? "course" : "courses"}`}
                  <Icon
                    name="arrow"
                    className="size-4 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

export async function FeaturedCourses() {
  const courses = await getPublishedCourses();
  const chosen = courses?.filter((course) => course.featured) ?? [];
  // If none is marked as featured, show the first three.
  const featured = chosen.length > 0 ? chosen : (courses?.slice(0, 3) ?? []);
  return (
    <Section>
      <SectionHeading
        eyebrow="Featured courses"
        title="Start with our featured courses"
        action={
          <Link href="/courses" className={buttonStyles({ variant: "secondary" })}>
            View all courses
          </Link>
        }
      />
      {featured.length > 0 ? (
        <CourseGrid courses={featured} />
      ) : (
        <CourseNotice failed={courses === null} />
      )}
    </Section>
  );
}

export function FreePlaylists() {
  return (
    <Section tone="surface">
      <SectionHeading
        eyebrow="Free on YouTube"
        title="Learn today, for free"
        description="Free playlists from our YouTube channel. No sign-up needed."
        action={
          <a
            href={youtubeChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "primary" })}
          >
            Visit our channel
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        }
      />
      <ul className="grid gap-5 md:grid-cols-3">
        {playlists.map((playlist) => (
          <li key={playlist.id} className="min-w-0">
            <PlaylistCard playlist={playlist} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function TeachersSection() {
  return (
    <Section>
      <SectionHeading
        eyebrow="Our teachers"
        title="Learn from dedicated subject teachers"
        action={
          <Link href="/teachers" className={buttonStyles({ variant: "secondary" })}>
            Meet the team
          </Link>
        }
      />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {teachers.map((teacher) => (
          <li key={teacher.id} className="min-w-0">
            <TeacherCard teacher={teacher} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function WhyUs() {
  return (
    <Section tone="navy">
      <SectionHeading
        onDark
        eyebrow="Why choose us"
        title="Preparation that is built around you"
      />
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {whyUs.map((item) => (
          <li
            key={item.title}
            className="min-w-0 rounded-card border border-white/15 bg-white/5 p-6"
          >
            <span className="grid size-11 place-items-center rounded-control bg-accent text-white">
              <Icon name={item.icon} />
            </span>
            <h3 className="mt-4 text-white">{item.title}</h3>
            <p className="mt-2 text-periwinkle-200">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function FaqSection() {
  return (
    <Section tone="surface">
      <div className="mx-auto max-w-3xl">
        <SectionHeading eyebrow="FAQ" title="Questions students ask us" />
        <div className="space-y-3">
          {faqs.map((item) => (
            <details
              key={item.q}
              className="group rounded-card border border-line bg-page open:shadow-card"
            >
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <Icon
                  name="chevron"
                  className="transition-transform group-open:rotate-180"
                />
              </summary>
              <p className="px-5 pb-5 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

export function FinalCta() {
  return (
    <Section>
      <div className="relative isolate overflow-hidden rounded-card bg-navy-900 px-6 py-12 text-center text-white shadow-raised sm:px-12 md:py-16">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_85%_0%,rgba(159,165,213,0.4),transparent_40%),radial-gradient(circle_at_0%_100%,rgba(231,97,70,0.3),transparent_40%)]"
        />
        <h2 className="mx-auto max-w-2xl text-white">
          Ready to begin your admission journey?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-periwinkle-200">
          Send an enrollment request in two minutes, or talk to our team first.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/enroll" variant="accent" size="lg">
            Enroll now
          </ButtonLink>
          <a
            href={whatsappHref(contact.whatsapp, "Hello Education Bangladesh, I have a question.")}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({ variant: "secondary", size: "lg" })}
          >
            Chat on WhatsApp
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </Section>
  );
}
