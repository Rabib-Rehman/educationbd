# EducationBd

University admission preparation platform for students in Bangladesh.

Built with Next.js (App Router), React, TypeScript and Tailwind CSS. Deployed on Vercel.

## Run the project

You need Node.js 20.9 or newer.

```bash
npm install      # install packages (first time only)
npm run dev      # start the development site at http://localhost:3000
npm run build    # make a production build (run this before you push)
npm run lint     # check the code for mistakes
```

Environment variables: copy `.env.example` to `.env.local` and fill in the values. Never commit `.env.local`.

## Folder guide

```
app/               Pages and layouts. Each folder is one web address.
  courses/         Course list (with category filter) and course detail pages
  free-playlists/  teachers/  staff/  about/  gallery/  contact/  enroll/
  account/         Sign in / create account entry page
  login/ register/ forgot-password/ update-password/  Authentication pages
  auth/            Email link handler and its error page
  dashboard/       Role-protected areas (placeholders for now)
  privacy/  terms/ Placeholder legal pages (replace before launch)
  design-system/   Preview of colors, text, buttons and forms (hidden in production)
components/
  ui/              Small reusable parts: Button, Input, Select, Card, Badge, Section, PageHero
  cards/           CourseCard, TeacherCard, PlaylistCard
  forms/           Enrollment and contact forms (hand off to WhatsApp, no backend)
  home/            Homepage sections
  layout/          MainNavbar and SiteFooter (both rendered by app/layout.tsx)
lib/
  site.ts          Name, contacts, social links, site address
  data/            courses.ts, teachers.ts, content.ts: edit these to change content
  navigation.ts    Navbar and footer links
assets/fonts/      Font files stored in the project
public/            Files served as they are: logo, favicon
```

## Accounts and roles

Sign-in uses Supabase. Setup steps, the Owner Admin bootstrap and test steps are in `docs/authentication.md`.

- Role logic lives in `lib/auth/`. Call `requireRole()` in every protected page, Server Action and Route Handler.
- Never read a role from user metadata or from the browser.

## Editing content

All text that is likely to change lives in `lib/site.ts` and `lib/data/*`.
Sample content is marked with a notice on the page. Course prices are `null`
(shown as "Fee to be announced") until real fees are set.

## Design system

See `app/globals.css` for all colors, text sizes, corners and shadows.
To see them on screen, run `npm run dev` and open `/design-system`.

- Colors come from the logo: navy `#27254C`, periwinkle `#9FA5D5`, orange `#E76146`, white.
- English font: Geist. Bangla font: Noto Sans Bengali. Both work in one sentence.
- Breakpoints: phones (under 640px), `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px.
- Use the meaning-based color names in components: `text-ink`, `text-muted`, `bg-page`, `bg-surface`, `border-line`, `bg-brand`, `bg-accent`.
