import type { Metadata } from "next";
import { PlaylistCard } from "@/components/cards/playlist-card";
import { buttonStyles } from "@/components/ui/button";
import { PageHero, SampleNotice, Section } from "@/components/ui/section";
import { playlists } from "@/lib/data/content";
import { youtubeChannelUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Playlists",
  description: "Free Physics, Chemistry and admission guidance playlists on the Education Bangladesh YouTube channel.",
};

export default function FreePlaylistsPage() {
  return (
    <>
      <PageHero
        eyebrow="Free on YouTube"
        title="Free playlists"
        description="Start learning right now. All playlists are free on our YouTube channel."
        breadcrumb={[{ label: "Free Playlists" }]}
      >
        <a
          href={youtubeChannelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({ variant: "accent", size: "lg" })}
        >
          Open YouTube channel
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </PageHero>
      <Section>
        <div className="mb-8">
          <SampleNotice>
            Playlist titles are sample content. Each card opens our YouTube channel until the
            exact playlist links are added in lib/data/content.ts.
          </SampleNotice>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {playlists.map((playlist) => (
            <li key={playlist.id} className="min-w-0">
              <PlaylistCard playlist={playlist} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
