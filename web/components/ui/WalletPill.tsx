import { cn } from "@/lib/cn";
import { formatDc, formatGc } from "@/lib/format";

interface WalletPillProps {
  kind: "gc" | "dc";
  value: number;
  className?: string;
}

const dotColor = {
  gc: "bg-gold",
  dc: "bg-dolphin-teal",
};

export function WalletPill({ kind, value, className }: WalletPillProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-elevated px-2.5 py-1.5 text-xs font-medium",
        className,
      )}
    >
      <span className={cn("size-2 rounded-full", dotColor[kind])} />
      {kind === "gc" ? formatGc(value) : formatDc(value)}
    </div>
  );
}
