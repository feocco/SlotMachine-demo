export function Footer() {
  return (
    <footer className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-border px-7 py-4 text-xs text-text-muted">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded border border-border bg-elevated px-1.5 py-0.5 text-[11px] font-semibold">
          18+
        </span>
        <span>Play responsibly</span>
        <span className="cursor-pointer hover:text-text">RG tools</span>
        <span className="cursor-pointer hover:text-text">Self-exclusion</span>
      </div>
      <p className="text-right">
        Dolphin Casino · sweepstakes. No purchase necessary. Void where
        prohibited.
      </p>
    </footer>
  );
}
