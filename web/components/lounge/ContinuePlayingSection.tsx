"use client";

import { BrowseAllLink, GameGrid } from "@/components/games/GameCard";
import { GAMES, RECENT_GAME_IDS } from "@/lib/types";

export function ContinuePlayingSection() {
  const recents = RECENT_GAME_IDS.map(
    (id) => GAMES.find((g) => g.id === id)!,
  ).filter(Boolean);

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Continue playing</h2>
        <BrowseAllLink />
      </div>
      <GameGrid games={recents} compact />
    </section>
  );
}
