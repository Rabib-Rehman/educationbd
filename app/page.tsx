
import { MainNavbar } from "@/components/layout/main-navbar";
import { SiteFooter } from "@/components/layout/site-footer";

export default function Home() {
  return (
    <>
      <MainNavbar />

      <main className="relative min-h-screen overflow-hidden bg-page px-4 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_72%_18%,rgba(159,165,213,0.55),transparent_24%),radial-gradient(circle_at_20%_82%,rgba(231,97,70,0.12),transparent_22%)]"
        />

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
      <SiteFooter />
    </>
  );
}
