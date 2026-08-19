"use client";

import { Button } from "@/components/ui/Button";
import { WalletPill } from "@/components/ui/WalletPill";
import { COIN_PACKS } from "@/lib/types";
import { useAppStore } from "@/lib/store";

export function WalletPageContent() {
  const wallet = useAppStore((s) => s.wallet);
  const purchasePack = useAppStore((s) => s.purchasePack);

  return (
    <div className="px-10 py-5">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Get Coins</h1>
          <p className="mt-1 text-sm text-text-muted">
            Gold Coins to play. Bonus Dolphin Cash on every pack — sweepstakes
            cashier, not a crypto wallet.
          </p>
        </div>
        <div className="flex gap-2">
          <WalletPill kind="gc" value={wallet.gc} />
          <WalletPill kind="dc" value={wallet.dc} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {COIN_PACKS.map((pack) => (
          <article
            key={pack.id}
            className="flex flex-col rounded-md border border-border bg-elevated p-4"
          >
            {pack.tag ? (
              <span className="mb-2 w-fit rounded-full border border-gold/40 bg-gold/15 px-2 py-0.5 text-[11px] font-medium text-gold">
                {pack.tag}
              </span>
            ) : (
              <span className="mb-2 h-[19px]" />
            )}
            <p className="text-sm text-text-muted">${pack.priceUsd.toFixed(2)}</p>
            <p className="text-2xl font-bold">
              {pack.gc.toLocaleString()} GC
            </p>
            <p className="mt-1 text-sm text-dolphin-teal">
              +{pack.dcBonus} DC bonus
            </p>
            <p className="mt-2 text-xs text-text-muted">
              GC for play · DC is the redeemable prize balance
            </p>
            <Button
              fullWidth
              className="mt-4"
              onClick={() => {
                purchasePack(pack.gc, pack.dcBonus);
              }}
            >
              Buy pack
            </Button>
          </article>
        ))}
      </div>

      <div className="mt-8 text-xs text-text-muted">
        <p>Sweepstakes. No purchase necessary. AMOE available in eligible states.</p>
        <p className="mt-1">
          18+ · RG tools · Self-exclusion · Void where prohibited.
        </p>
      </div>
    </div>
  );
}
