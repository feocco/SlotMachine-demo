"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { formatDc, formatGc, greetingName } from "@/lib/format";
import { useAppStore } from "@/lib/store";

export function WalletHero() {
  const router = useRouter();
  const session = useAppStore((s) => s.session);
  const wallet = useAppStore((s) => s.wallet);
  const streak = useAppStore((s) => s.streak);
  const rakeback = useAppStore((s) => s.rakeback);

  const openAuth = () => {
    router.push("/?auth=login");
  };

  if (!session) {
    return (
      <section className="rounded-md border border-border bg-surface p-6">
        <h1 className="text-xl font-semibold">Welcome to Dolphin Lounge</h1>
        <p className="mt-2 max-w-lg text-sm text-text-muted">
          Sign in to view your Gold Coins and Dolphin Cash balances, track your
          login streak, and jump back into Katipunero.
        </p>
        <Button className="mt-4" onClick={openAuth}>
          Log in or register
        </Button>
      </section>
    );
  }

  const streakPct = (streak.day / streak.totalDays) * 100;

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold">
        {greetingName(session.displayName)}
      </h1>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-md border border-border bg-elevated p-4">
          <div className="mb-2 flex items-center gap-2 text-xs text-text-muted">
            <span className="size-2.5 rounded-full bg-gold" />
            Gold Coins · play money
          </div>
          <p className="text-3xl font-bold">{formatGc(wallet.gc)}</p>
          <p className="mt-1 text-xs text-text-muted">
            Use on any Original or slot. Not redeemable.
          </p>
          <Link href="/wallet">
            <Button variant="cta" className="mt-3">
              Get Coins
            </Button>
          </Link>
        </div>

        <div className="rounded-md border border-border bg-elevated p-4">
          <div className="mb-2 flex items-center gap-2 text-xs text-text-muted">
            <span className="size-2.5 rounded-full bg-dolphin-teal" />
            Dolphin Cash · redeemable
          </div>
          <p className="text-3xl font-bold">{formatDc(wallet.dc)}</p>
          <p className="mt-1 text-xs text-text-muted">
            Sweeps prize balance. Redeem to bank once eligible.
          </p>
          <Button variant="secondary" className="mt-3">
            Redeem
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1 rounded-md border border-border bg-elevated px-4 py-3">
          <div className="mb-2 flex justify-between text-sm">
            <span>31-day login pack</span>
            <span className="text-text-muted">
              Day {streak.day} of {streak.totalDays}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-dolphin-teal"
              style={{ width: `${streakPct}%` }}
            />
          </div>
        </div>
        <div className="rounded-md border border-border bg-elevated px-4 py-3 text-center sm:w-36">
          <p className="text-[11px] font-semibold tracking-wide text-text-muted">
            RAKEBACK
          </p>
          <p className="text-2xl font-bold text-dolphin-teal">
            {rakeback.percent}%
          </p>
          <p className="text-xs text-text-muted">{rakeback.tier}</p>
        </div>
      </div>
    </section>
  );
}
