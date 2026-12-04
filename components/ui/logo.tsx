import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/site";

type LogoProps = {
  /** Width and height of the logo, in pixels. */
  size?: number;
  /** Show the site name next to the logo. */
  showName?: boolean;
};

/** The Education Bangladesh logo. Links to the home page and reloads it. */
export function Logo({ size = 40, showName = true }: LogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex min-h-11 items-center gap-3 rounded-control"
      aria-label={showName ? undefined : `${siteConfig.name} home`}
    >
      <Image
        src="/brand-logo-transparent.png"
        alt={showName ? "" : `${siteConfig.name} logo`}
        width={size}
        height={size}
        sizes={`${size}px`}
        className="shrink-0 object-contain"
      />
      {showName ? (
        <span className="text-lg font-semibold text-navy-900">
          {siteConfig.name}
        </span>
      ) : null}
    </Link>
  );
}
