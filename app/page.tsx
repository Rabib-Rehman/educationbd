import Image from "next/image";
import { ReloadBrandLink } from "@/components/ui/reload-brand-link";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-page px-4 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,rgba(159,165,213,0.55),transparent_24%),radial-gradient(circle_at_20%_82%,rgba(231,97,70,0.12),transparent_22%)]"
      />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center gap-3 pt-5 sm:gap-4 sm:pt-7">
        <ReloadBrandLink className="group inline-flex items-center gap-3 rounded-card">
          <span className="relative size-12 shrink-0 sm:size-14 lg:size-16">
            <Image
              src="/brand-logo-transparent.png"
              alt=""
              fill
              priority
              sizes="(max-width: 640px) 48px, (max-width: 1024px) 56px, 64px"
              className="object-contain"
            />
          </span>
          <span className="text-lg font-semibold text-navy-900 sm:text-xl lg:text-2xl">
            Education Bangladesh
          </span>
        </ReloadBrandLink>
      </header>

      <section
        className="relative z-10 mx-auto flex min-h-[calc(100vh-6rem)] max-w-4xl items-center justify-center py-12 text-center sm:min-h-[calc(100vh-8rem)]"
        aria-labelledby="coming-soon-title"
      >
        <div className="flex flex-col items-center">
          <div
            aria-hidden="true"
            className="mb-5 h-1 w-16 rounded-full bg-orange-600 sm:mb-6 sm:w-20"
          />
          <h1 id="coming-soon-title" className="max-w-3xl text-4xl sm:text-5xl lg:text-6xl">
            Something wonderful
            <span className="mt-2 block text-navy-700">is coming soon.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-muted sm:mt-6 sm:text-lg">
            Your next step toward university admission starts here.
          </p>
        </div>
      </section>
    </main>
  );
}
