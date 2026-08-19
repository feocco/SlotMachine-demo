import { cn } from "@/lib/cn";

type BadgeTone = "gold" | "original" | "flagship" | "muted";

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  gold: "bg-gold/20 text-gold border-gold/40",
  original: "bg-gold/15 text-gold border-gold/30",
  flagship: "bg-crimson/20 text-crimson border-crimson/40",
  muted: "bg-elevated text-text-muted border-border",
};

export function Badge({ children, tone = "muted", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium uppercase tracking-wide",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
