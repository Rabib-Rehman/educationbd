import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons";
import type { Playlist } from "@/lib/data/content";
import { youtubeChannelUrl } from "@/lib/site";

export function PlaylistCard({ playlist }: { playlist: Playlist }) {
  const href = playlist.url ?? youtubeChannelUrl;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface shadow-card">
      <div
        aria-hidden="true"
        className="relative grid aspect-video place-items-center bg-gradient-to-br from-navy-900 to-navy-700"
      >
        <span className="grid size-14 place-items-center rounded-full bg-accent text-white shadow-raised">
          <Icon name="play" className="size-6" />
        </span>
        <Badge tone="dark" className="absolute left-3 top-3">
          Free
        </Badge>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <Badge className="self-start">{playlist.subject}</Badge>
        <h3 className="mt-3">{playlist.title}</h3>
        <p className="mt-2 text-muted">{playlist.description}</p>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonStyles({ variant: "secondary", className: "mt-auto self-start" })}
        >
          {playlist.url ? "Watch playlist" : "Watch on YouTube"}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}
