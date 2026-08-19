"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { NavItem } from "@/components/ui/NavItem";
import { WalletPill } from "@/components/ui/WalletPill";
import { useAppStore } from "@/lib/store";

export function Header() {
  const router = useRouter();
  const session = useAppStore((s) => s.session);
  const wallet = useAppStore((s) => s.wallet);
  const logout = useAppStore((s) => s.logout);

  const openAuth = (tab: "login" | "register") => {
    const params = new URLSearchParams(window.location.search);
    params.set("auth", tab);
    router.push(`${window.location.pathname}?${params.toString()}`);
  };

  return (
    <header className="sticky top-0 z-40 flex h-[63px] shrink-0 items-center justify-between border-b border-border bg-surface px-6">
      <div className="flex items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          <NavItem href="/">Lounge</NavItem>
          <NavItem href="/casino">Casino</NavItem>
          <NavItem href="/challenges">Challenges</NavItem>
          <NavItem href="/vip">VIP</NavItem>
          <NavItem href="/support">Support</NavItem>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        {session ? (
          <>
            <WalletPill kind="gc" value={wallet.gc} />
            <WalletPill kind="dc" value={wallet.dc} />
          </>
        ) : null}
        <Link href="/wallet">
          <Button variant="cta" className="hidden sm:inline-flex">
            Get Coins
          </Button>
        </Link>
        {session ? (
          <Button variant="secondary" onClick={logout}>
            {session.displayName}
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => openAuth("login")}>
            Log in
          </Button>
        )}
      </div>
    </header>
  );
}
