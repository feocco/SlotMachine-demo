import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <Image
        src="/brand/company_logo.png"
        alt="Dolphin Casino"
        width={106}
        height={36}
        className="h-9 w-auto object-contain"
        priority
      />
    </Link>
  );
}
