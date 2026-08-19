import { ContinuePlayingSection } from "@/components/lounge/ContinuePlayingSection";
import { FeaturedSection } from "@/components/lounge/FeaturedSection";
import { PromoSection } from "@/components/lounge/PromoSection";
import { WalletHero } from "@/components/lounge/WalletHero";

export default function LoungePage() {
  return (
    <div className="space-y-8 px-7 py-4">
      <WalletHero />
      <PromoSection />
      <FeaturedSection />
      <ContinuePlayingSection />
    </div>
  );
}
