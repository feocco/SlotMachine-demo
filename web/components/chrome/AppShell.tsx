"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AuthSheet } from "@/components/chrome/AuthSheet";
import { ChatDrawer } from "@/components/chrome/ChatDrawer";
import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { useAppStore } from "@/lib/store";

function ChatRouteSync({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const setChatOpen = useAppStore((s) => s.setChatOpen);

  useEffect(() => {
    setChatOpen(pathname === "/");
  }, [pathname, setChatOpen]);

  return <>{children}</>;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ChatRouteSync>
      <div className="flex min-h-screen flex-col bg-canvas">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
          <ChatDrawer />
        </div>
        <Footer />
      </div>
      <Suspense fallback={null}>
        <AuthSheet />
      </Suspense>
    </ChatRouteSync>
  );
}
