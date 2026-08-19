"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CHAT_SEED,
  DEFAULT_KATIPUNERO_PROGRESS,
  DEFAULT_RAKEBACK,
  DEFAULT_STREAK,
  DEFAULT_WALLET,
  type ChatMessage,
  type KatipuneroProgress,
  type Rakeback,
  type Session,
  type Streak,
  type Wallet,
  WELCOME_PACK,
} from "@/lib/types";
import {
  DEFAULT_STARTING_JACKPOT,
  type BetAmount,
} from "@/lib/katipunero/engine";

interface AppState {
  session: Session | null;
  wallet: Wallet;
  streak: Streak;
  rakeback: Rakeback;
  katipuneroProgress: KatipuneroProgress;
  katipuneroJackpot: number;
  chatOpen: boolean;
  chatMessages: ChatMessage[];
  soundEnabled: boolean;

  login: (handle: string, displayName?: string) => void;
  register: (handle: string, displayName?: string) => void;
  logout: () => void;
  setChatOpen: (open: boolean) => void;
  toggleChat: () => void;
  addChatMessage: (message: Omit<ChatMessage, "id">) => void;
  purchasePack: (gc: number, dcBonus: number) => void;
  debitGc: (amount: number) => boolean;
  creditGc: (amount: number) => void;
  creditDc: (amount: number) => void;
  incrementKatipuneroSpin: () => void;
  setKatipuneroJackpot: (jackpot: number) => void;
  setWalletGc: (gc: number) => void;
  setSoundEnabled: (enabled: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      session: null,
      wallet: DEFAULT_WALLET,
      streak: DEFAULT_STREAK,
      rakeback: DEFAULT_RAKEBACK,
      katipuneroProgress: DEFAULT_KATIPUNERO_PROGRESS,
      katipuneroJackpot: DEFAULT_STARTING_JACKPOT,
      chatOpen: true,
      chatMessages: CHAT_SEED,
      soundEnabled: false,

      login: (handle, displayName) =>
        set({
          session: {
            handle,
            displayName: displayName ?? handle,
          },
        }),

      register: (handle, displayName) =>
        set((state) => ({
          session: {
            handle,
            displayName: displayName ?? handle,
          },
          wallet: {
            gc: state.wallet.gc + WELCOME_PACK.gc,
            dc: state.wallet.dc + WELCOME_PACK.dc,
          },
        })),

      logout: () => set({ session: null }),

      setChatOpen: (open) => set({ chatOpen: open }),
      toggleChat: () => set((s) => ({ chatOpen: !s.chatOpen })),

      addChatMessage: (message) =>
        set((state) => ({
          chatMessages: [
            ...state.chatMessages,
            { ...message, id: crypto.randomUUID() },
          ].slice(-50),
        })),

      purchasePack: (gc, dcBonus) =>
        set((state) => ({
          wallet: {
            gc: state.wallet.gc + gc,
            dc: state.wallet.dc + dcBonus,
          },
        })),

      debitGc: (amount) => {
        const { wallet } = get();
        if (wallet.gc < amount) return false;
        set({ wallet: { ...wallet, gc: wallet.gc - amount } });
        return true;
      },

      creditGc: (amount) =>
        set((state) => ({
          wallet: { ...state.wallet, gc: state.wallet.gc + amount },
        })),

      creditDc: (amount) =>
        set((state) => ({
          wallet: { ...state.wallet, dc: state.wallet.dc + amount },
        })),

      incrementKatipuneroSpin: () =>
        set((state) => ({
          katipuneroProgress: {
            ...state.katipuneroProgress,
            spins: Math.min(
              state.katipuneroProgress.spins + 1,
              state.katipuneroProgress.target,
            ),
          },
        })),

      setKatipuneroJackpot: (jackpot) => set({ katipuneroJackpot: jackpot }),
      setWalletGc: (gc) =>
        set((state) => ({ wallet: { ...state.wallet, gc } })),
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
    }),
    {
      name: "dolphin-casino-storage",
      skipHydration: true,
      partialize: (state) => ({
        session: state.session,
        wallet: state.wallet,
        streak: state.streak,
        rakeback: state.rakeback,
        katipuneroProgress: state.katipuneroProgress,
        katipuneroJackpot: state.katipuneroJackpot,
        chatOpen: state.chatOpen,
        chatMessages: state.chatMessages,
        soundEnabled: state.soundEnabled,
      }),
    },
  ),
);

export type { BetAmount };
