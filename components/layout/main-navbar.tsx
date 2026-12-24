"use client"; // Needed because the menus react to clicks and keys.

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import {
  enrollLink,
  joinLink,
  menuLinks,
  allCoursesLink,
  freePlaylistsLink,
  youtubeLink,
  type NavLink,
} from "@/lib/navigation";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const linkStyles =
  "inline-flex min-h-11 items-center gap-2 rounded-control px-3 text-base font-medium text-ink transition-colors hover:bg-periwinkle-100";

const rowStyles = cn(linkStyles, "w-full justify-between");

function SoonBadge() {
  return (
    <span className="rounded-full bg-orange-100 px-2 text-sm font-medium text-orange-700">
      Soon
    </span>
  );
}

/** One link. Handles real pages, outside websites and "not ready yet" links. */
function NavItemLink({
  link,
  className,
  onSelect,
  showBadge = true,
}: {
  link: NavLink;
  className: string;
  onSelect?: () => void;
  showBadge?: boolean;
}) {
  const pathname = usePathname();

  if (!link.href) {
    return (
      <a
        href={`#${link.id}-coming-soon`}
        className={className}
        title={`${link.label} is coming soon`}
        data-placeholder="true"
        onClick={onSelect}
      >
        {link.label}
        {showBadge ? <SoonBadge /> : <span className="sr-only">(coming soon)</span>}
      </a>
    );
  }

  if (link.href.startsWith("http")) {
    return (
      <a
        href={link.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
        onClick={onSelect}
      >
        {link.label}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  }

  return (
    <Link
      href={link.href}
      className={className}
      onClick={onSelect}
      aria-current={pathname === link.href ? "page" : undefined}
    >
      {link.label}
    </Link>
  );
}

function ProgrammeList({
  courseLinks,
  onSelect,
}: {
  courseLinks: NavLink[];
  onSelect: () => void;
}) {
  const programmeLinks = [allCoursesLink, ...courseLinks];

  return (
    <ul>
      {programmeLinks.map((link) => (
        <li key={link.id}>
          <NavItemLink link={link} className={rowStyles} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
}

/** "Our Programmes" button that opens a list under it. */
function ProgrammesDropdown({
  id,
  courseLinks,
  floating = false,
  onSelect,
}: {
  id: string;
  courseLinks: NavLink[];
  /** true: the list floats over the page. false: it pushes items down. */
  floating?: boolean;
  onSelect?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: PointerEvent) {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      // Close only this list, not the side menu around it.
      event.preventDefault();
      setOpen(false);
      button.current?.focus();
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div
      ref={wrapper}
      className="relative"
      // Close when the keyboard moves focus somewhere else.
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className={cn(linkStyles, "cursor-pointer", !floating && "w-full justify-between")}
      >
        Our Courses
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={cn("size-4 transition-transform", open && "rotate-180")}
        >
          <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div
        id={id}
        hidden={!open}
        className={cn(
          floating
            ? "absolute right-0 top-full z-50 mt-2 w-64 rounded-card border border-line bg-surface p-2 shadow-raised"
            : "ml-3 border-l-2 border-line pl-1",
        )}
      >
        <ProgrammeList
          courseLinks={courseLinks}
          onSelect={() => {
            setOpen(false);
            onSelect?.();
          }}
        />
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
  ...props
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
  "aria-haspopup"?: "dialog";
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-line text-brand transition-colors hover:bg-periwinkle-100"
      {...props}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="size-6"
      >
        {children}
      </svg>
    </button>
  );
}

/** The box-shaped logo button. Takes the visitor to the homepage. */
function BrandButton() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-12 min-w-0 items-center gap-2 rounded-card border border-navy-900 bg-navy-900 py-1 pl-1 pr-3 text-white shadow-card transition-colors hover:bg-navy-800 sm:gap-3 sm:pr-4"
    >
      <span className="relative size-11 shrink-0 overflow-hidden rounded-control bg-periwinkle-200">
        <Image
          src="/brand-logo-transparent.png"
          alt=""
          fill
          preload
          sizes="56px"
          // The picture file has wide empty edges, so it is enlarged a little.
          className="scale-[1.35] object-contain"
        />
      </span>
      <span className="text-sm font-semibold leading-tight min-[380px]:text-base sm:text-lg">
        {siteConfig.name}
      </span>
    </Link>
  );
}

/**
 * Main navigation bar.
 * Wide screens (1024px and up): links in a row, hamburger holds extra pages.
 * Phones and tablets: logo and hamburger, everything is inside the side menu.
 */
export function MainNavbar({ courseLinks }: { courseLinks: NavLink[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  // The browser's <dialog> keeps keyboard focus inside the menu,
  // closes it with Escape and returns focus to the hamburger button.
  useEffect(() => {
    const element = dialog.current;
    if (!element || !menuOpen) return;
    element.showModal();
    // Stop the page behind the menu from scrolling.
    document.documentElement.style.overflow = "hidden";
    return () => {
      element.close();
      document.documentElement.style.overflow = "";
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <Container className="flex min-h-18 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <IconButton
            label="Open menu"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen(true)}
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </IconButton>
          <BrandButton />
        </div>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 whitespace-nowrap">
            <li>
              <NavItemLink link={freePlaylistsLink} className={linkStyles} showBadge={false} />
            </li>
            <li>
              <ProgrammesDropdown id="programmes-desktop" courseLinks={courseLinks} floating />
            </li>
            <li>
              <NavItemLink link={youtubeLink} className={linkStyles} showBadge={false} />
            </li>
            <li>
              <NavItemLink link={joinLink} className={linkStyles} showBadge={false} />
            </li>
            <li className="ml-2">
              <NavItemLink
                link={enrollLink}
                className={buttonStyles({ variant: "accent" })}
                showBadge={false}
              />
            </li>
          </ul>
        </nav>
      </Container>

      <dialog
        ref={dialog}
        id="site-menu"
        aria-label="Site menu"
        onClose={closeMenu}
        // A click on the dark area outside the panel closes the menu.
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-80 max-w-[85vw] border-r border-line bg-surface p-0 text-ink shadow-raised backdrop:bg-navy-950/50"
      >
        <div className="flex h-full flex-col overflow-y-auto p-4">
          <div className="mb-3 flex items-center justify-between border-b border-line pb-3">
            <p className="font-semibold">Menu</p>
            <IconButton label="Close menu" onClick={closeMenu}>
              <path d="M6 6l12 12M18 6 6 18" />
            </IconButton>
          </div>

          {/* These links are already in the top bar on wide screens. */}
          <nav aria-label="Main mobile" className="mb-3 border-b border-line pb-3 lg:hidden">
            <ul className="space-y-1">
              <li>
                <NavItemLink link={freePlaylistsLink} className={rowStyles} onSelect={closeMenu} />
              </li>
              <li>
                {/* key resets the list to closed each time the menu closes. */}
                <ProgrammesDropdown
                  key={String(menuOpen)}
                  id="programmes-mobile"
                  courseLinks={courseLinks}
                  onSelect={closeMenu}
                />
              </li>
              <li>
                <NavItemLink link={youtubeLink} className={rowStyles} onSelect={closeMenu} />
              </li>
              <li>
                <NavItemLink link={joinLink} className={rowStyles} onSelect={closeMenu} />
              </li>
              <li className="pt-2">
                <NavItemLink
                  link={enrollLink}
                  className={buttonStyles({ variant: "accent", fullWidth: true })}
                  onSelect={closeMenu}
                  showBadge={false}
                />
              </li>
            </ul>
          </nav>

          <nav aria-label="More pages">
            <ul className="space-y-1">
              {menuLinks.map((link) => (
                <li key={link.id}>
                  <NavItemLink link={link} className={rowStyles} onSelect={closeMenu} />
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </dialog>
    </header>
  );
}
