"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

interface NavItemProps {
  href: string;
  children: React.ReactNode;
}

export function NavItem({ href, children }: NavItemProps) {
  const pathname = usePathname();
  const active =
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={cn(
        "rounded-sm px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-elevated text-text"
          : "text-text-muted hover:bg-elevated/50 hover:text-text",
      )}
    >
      {children}
    </Link>
  );
}
