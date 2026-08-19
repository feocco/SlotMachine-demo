"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ChatMessageRow } from "@/components/ui/ChatMessage";
import { cn } from "@/lib/cn";
import { useAppStore } from "@/lib/store";

const TABS = ["Wins", "English", "Support"] as const;

export function ChatDrawer() {
  const chatOpen = useAppStore((s) => s.chatOpen);
  const toggleChat = useAppStore((s) => s.toggleChat);
  const messages = useAppStore((s) => s.chatMessages);
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const session = useAppStore((s) => s.session);
  const [tab, setTab] = useState<(typeof TABS)[number]>("Wins");
  const [draft, setDraft] = useState("");

  const send = () => {
    if (!draft.trim() || !session) return;
    addChatMessage({
      handle: session.handle,
      avatarColor: "#ce1126",
      body: draft.trim(),
      kind: "chat",
    });
    setDraft("");
  };

  if (!chatOpen) {
    return (
      <button
        type="button"
        onClick={toggleChat}
        className="fixed bottom-6 right-6 z-30 flex size-14 items-center justify-center rounded-full bg-cta text-cta-ink shadow-lg hover:brightness-110 xl:hidden"
        aria-label="Open lounge chat"
      >
        💬
      </button>
    );
  }

  return (
    <>
      <aside
        className={cn(
          "flex w-full shrink-0 flex-col border-l border-border bg-surface xl:w-80",
          "max-xl:fixed max-xl:inset-y-0 max-xl:right-0 max-xl:z-50 max-xl:shadow-2xl",
        )}
      >
        <div className="flex items-start justify-between border-b border-border px-4 py-3.5">
          <div>
            <p className="font-semibold">Lounge chat</p>
            <p className="text-xs text-text-muted">Win feed · 1,204 online</p>
          </div>
          <button
            type="button"
            onClick={toggleChat}
            className="text-text-muted hover:text-text"
            aria-label="Collapse chat"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-2 border-b border-border px-4 py-2.5">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={cn(
                "rounded-sm px-2.5 py-1.5 text-xs font-medium",
                tab === t
                  ? "bg-elevated text-text"
                  : "text-text-muted hover:text-text",
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-3.5 py-3">
          {messages.map((m) => (
            <ChatMessageRow key={m.id} message={m} />
          ))}
        </div>

        <div className="flex gap-2 border-t border-border p-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder={
              session
                ? "Say something in the lounge…"
                : "Log in to chat"
            }
            disabled={!session}
            className="min-w-0 flex-1 rounded-sm border border-border bg-elevated px-3 py-2 text-sm placeholder:text-text-muted/60 focus:border-dolphin-teal focus:outline-none"
          />
          <Button variant="cta" onClick={send} disabled={!session || !draft.trim()}>
            Send
          </Button>
        </div>
      </aside>

      <button
        type="button"
        className="fixed inset-0 z-40 bg-black/40 xl:hidden"
        onClick={toggleChat}
        aria-label="Close chat overlay"
      />
    </>
  );
}
