"use client";

import { useRouter } from "next/navigation";
import leaderboard from "@/data/leaderboard.json";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";

export function FeaturedSection() {
  const router = useRouter();
  const session = useAppStore((s) => s.session);

  const play = () => {
    if (!session) {
      router.push("/?auth=login");
      return;
    }
    router.push("/play/katipunero");
  };

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <article className="flex overflow-hidden rounded-md border border-border bg-elevated">
        <div className="flex w-[180px] shrink-0 flex-col items-center justify-center bg-gradient-to-b from-crimson/80 to-dolphin-green/40 p-4">
          <div className="size-[72px] rounded-full bg-gold/30" />
          <p className="mt-3 text-[11px] font-bold tracking-widest text-gold">
            KATIPUNERO
          </p>
        </div>
        <div className="flex flex-col justify-center p-5">
          <div className="mb-2 flex gap-2">
            <Badge tone="original">Original</Badge>
            <Badge tone="flagship">Flagship</Badge>
          </div>
          <h2 className="text-xl font-semibold">Katipunero</h2>
          <p className="mt-1 max-w-sm text-sm text-text-muted">
            Three reels. Sun, bolo, the cry at Pugad Lawin. Flagship Original.
          </p>
          <Button variant="gold" className="mt-4 w-fit" onClick={play}>
            Play Katipunero
          </Button>
        </div>
      </article>

      <aside className="rounded-md border border-border bg-elevated p-4">
        <h3 className="font-semibold">Biggest wins today</h3>
        <p className="text-xs text-text-muted">
          Lounge feed · DC paid in prize coins
        </p>
        <ul className="mt-3 space-y-3">
          {leaderboard.map((row) => (
            <li
              key={row.rank}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-2">
                <span className="w-4 text-text-muted">{row.rank}</span>
                <div>
                  <p className="font-medium">{row.handle}</p>
                  <p className="text-xs text-text-muted">{row.game}</p>
                </div>
              </div>
              <span className="text-xs text-dolphin-teal">
                {row.multiplier} · {row.payoutDc} DC
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
