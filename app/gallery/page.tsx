import type { Metadata } from "next";
import { PageHero, SampleNotice, Section } from "@/components/ui/section";
import { galleryItems } from "@/lib/data/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Moments from Education Bangladesh classes, events and office.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="Life at Education Bangladesh"
        description="Classes, events and the people who make them happen."
        breadcrumb={[{ label: "Gallery" }]}
      />
      <Section>
        <div className="mb-8">
          <SampleNotice>
            Photos are not added yet. These tiles are placeholders; add images to the public
            folder and list them in lib/data/content.ts.
          </SampleNotice>
        </div>
        <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {galleryItems.map((item) => (
            <li key={item.id} className="min-w-0">
              <figure
                className={cn(
                  "relative flex aspect-[4/3] items-end overflow-hidden rounded-card bg-gradient-to-br p-4 shadow-card",
                  item.tone,
                )}
              >
                <figcaption className="rounded-control bg-navy-950/70 px-3 py-1 text-sm font-medium text-white">
                  {item.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
