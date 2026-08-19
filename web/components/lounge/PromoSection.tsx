import promos from "@/data/promos.json";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function PromoSection() {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Challenges &amp; promotions</h2>
        <Link href="/challenges" className="text-sm text-dolphin-teal">
          View all
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {promos.map((promo) => (
          <article
            key={promo.id}
            className="flex gap-4 rounded-md border border-border bg-elevated p-4"
          >
            <div
              className={`h-28 w-[72px] shrink-0 rounded-md bg-gradient-to-b ${
                promo.type === "challenge"
                  ? "from-crimson/70 to-dolphin-green/50"
                  : "from-dolphin-teal/60 to-dolphin-blue/50"
              }`}
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
                {promo.type}
              </p>
              <h3 className="mt-1 font-semibold">{promo.title}</h3>
              <p className="mt-1 text-sm text-text-muted">
                {"progress" in promo
                  ? `${promo.progress} / ${promo.target} · Reward ${promo.reward}. ${promo.detail}`
                  : promo.detail}
              </p>
              <Link
                href={promo.cta === "Get Coins" ? "/wallet" : "/play/katipunero"}
                className="mt-auto pt-3"
              >
                <Button variant="cta" className="w-fit">
                  {promo.cta}
                </Button>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
