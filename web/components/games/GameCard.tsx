"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { Game } from "@/lib/types";
import { useAppStore } from "@/lib/store";

interface GameCardProps {
  game: Game;
  size?: "compact" | "catalog";
}

export function GameCard({ game, size = "catalog" }: GameCardProps) {
  const router = useRouter();
  const session = useAppStore((s) => s.session);

  const handlePlay = () => {
    if (!session) {
      const params = new URLSearchParams(window.location.search);
      params.set("auth", "login");
      router.push(`${window.location.pathname}?${params.toString()}`);
      return;
    }
    if (game.playable && game.slug) {
      router.push(`/play/${game.slug}`);
    }
  };

  const isCompact = size === "compact";

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-md border border-border bg-elevated transition hover:border-dolphin-teal/40",
        !isCompact && "min-h-[220px]",
      )}
    >
      <div
        className={cn(
          "relative bg-gradient-to-br",
          game.gradient,
          isCompact ? "h-16" : "h-32 flex-1",
        )}
      >
        {game.badges.includes("original") ? (
          <Badge tone="original" className="absolute left-2 top-2">
            Original
          </Badge>
        ) : null}
        {game.badges.includes("flagship") ? (
          <Badge tone="flagship" className="absolute left-2 top-9">
            Flagship
          </Badge>
        ) : null}
      </div>
      <div className={cn("flex flex-col gap-2 p-3", isCompact && "p-2.5")}>
        <div>
          <h3 className="text-sm font-semibold">{game.name}</h3>
          <p className="text-xs text-text-muted">{game.provider}</p>
        </div>
        {!isCompact ? (
          <p className="text-xs text-text-muted">
            {game.playerCount.toLocaleString()} playing
          </p>
        ) : null}
        {!isCompact ? (
          <Button
            variant={game.playable ? "gold" : "secondary"}
            className="mt-auto"
            onClick={handlePlay}
            disabled={!game.playable}
          >
            {game.playable ? "Play" : "Coming soon"}
          </Button>
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            className="text-left text-xs text-dolphin-teal hover:underline"
          >
            {game.playable ? "Resume" : game.provider}
          </button>
        )}
      </div>
    </article>
  );
}

interface GameGridProps {
  games: Game[];
  compact?: boolean;
}

export function GameGrid({ games, compact }: GameGridProps) {
  return (
    <div
      className={cn(
        "grid gap-3",
        compact
          ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
      )}
    >
      {games.map((game) => (
        <GameCard key={game.id} game={game} size={compact ? "compact" : "catalog"} />
      ))}
    </div>
  );
}

export function BrowseAllLink() {
  return (
    <Link
      href="/casino"
      className="text-sm text-dolphin-teal hover:underline"
    >
      Browse all games →
    </Link>
  );
}
