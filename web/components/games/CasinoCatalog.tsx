"use client";

import { useMemo, useState } from "react";
import { CheckboxGroup } from "@/components/ui/CheckboxRow";
import { GameGrid } from "@/components/games/GameCard";
import { cn } from "@/lib/cn";
import { GAMES, type Game } from "@/lib/types";

const CATEGORY_OPTIONS = [
  { id: "originals", label: "Originals" },
  { id: "slots", label: "Slots" },
  { id: "live", label: "Live" },
  { id: "table", label: "Table" },
];

const PROVIDER_OPTIONS = [
  { id: "Dolphin", label: "Dolphin" },
  { id: "Manila Reels", label: "Manila Reels" },
  { id: "Dolphin Live", label: "Dolphin Live" },
];

const VOLATILITY_OPTIONS = [
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
];

type SortOption = "popular" | "new" | "az";

function sortGames(games: Game[], sort: SortOption): Game[] {
  const copy = [...games];
  if (sort === "popular") {
    return copy.sort((a, b) => b.playerCount - a.playerCount);
  }
  if (sort === "az") {
    return copy.sort((a, b) => a.name.localeCompare(b.name));
  }
  return copy.sort(
    (a, b) =>
      GAMES.findIndex((g) => g.id === a.id) -
      GAMES.findIndex((g) => g.id === b.id),
  );
}

export function CasinoCatalog() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("popular");
  const [categories, setCategories] = useState<string[]>([]);
  const [providers, setProviders] = useState<string[]>([]);
  const [volatilities, setVolatilities] = useState<string[]>([]);
  const [originalsOnly, setOriginalsOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    let result = GAMES;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (g) =>
          g.name.toLowerCase().includes(q) ||
          g.provider.toLowerCase().includes(q),
      );
    }
    if (categories.length) {
      result = result.filter((g) => categories.includes(g.category));
    }
    if (providers.length) {
      result = result.filter((g) => providers.includes(g.provider));
    }
    if (volatilities.length) {
      result = result.filter((g) => volatilities.includes(g.volatility));
    }
    if (originalsOnly) {
      result = result.filter((g) => g.category === "originals");
    }
    return sortGames(result, sort);
  }, [search, sort, categories, providers, volatilities, originalsOnly]);

  const filterPanel = (
    <aside className="w-full shrink-0 space-y-5 rounded-md border border-border bg-surface p-4 lg:w-60">
      <p className="font-semibold">Filters</p>
      <CheckboxGroup
        title="Category"
        options={CATEGORY_OPTIONS}
        selected={categories}
        onChange={setCategories}
      />
      <CheckboxGroup
        title="Provider"
        options={PROVIDER_OPTIONS}
        selected={providers}
        onChange={setProviders}
      />
      <CheckboxGroup
        title="Volatility"
        options={VOLATILITY_OPTIONS}
        selected={volatilities}
        onChange={setVolatilities}
      />
      <label className="flex items-center gap-2 text-sm text-text-muted">
        <input
          type="checkbox"
          checked={originalsOnly}
          onChange={(e) => setOriginalsOnly(e.target.checked)}
          className="accent-cta"
        />
        Originals only
      </label>
    </aside>
  );

  return (
    <div className="px-6 py-4">
      <div className="mb-4 flex gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Originals, slots, live…"
          className="min-w-0 flex-1 rounded-sm border border-border bg-elevated px-3 py-2 text-sm focus:border-dolphin-teal focus:outline-none"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOption)}
          className="rounded-sm border border-border bg-elevated px-3 py-2 text-sm"
        >
          <option value="popular">Sort: Popular</option>
          <option value="new">Sort: New</option>
          <option value="az">Sort: A–Z</option>
        </select>
        <button
          type="button"
          className="rounded-sm border border-border bg-elevated px-3 py-2 text-sm lg:hidden"
          onClick={() => setFiltersOpen((o) => !o)}
        >
          Filters
        </button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className={cn("lg:block", filtersOpen ? "block" : "hidden")}>
          {filterPanel}
        </div>
        <div className="min-w-0 flex-1">
          <p className="mb-3 text-sm text-text-muted">
            {filtered.length} games · including Originals and live
          </p>
          <GameGrid games={filtered} />
        </div>
      </div>
    </div>
  );
}
