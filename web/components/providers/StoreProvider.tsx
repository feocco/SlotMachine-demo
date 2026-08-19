"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const finish = () => setReady(true);
    const unsub = useAppStore.persist.onFinishHydration(finish);
    void useAppStore.persist.rehydrate();
    if (useAppStore.persist.hasHydrated()) {
      finish();
    }
    return unsub;
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-text-muted">
        Loading lounge…
      </div>
    );
  }

  return <>{children}</>;
}
