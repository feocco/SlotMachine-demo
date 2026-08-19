"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  BET_OPTIONS,
  applySpin,
  createInitialGameState,
  getSymbolById,
  SYMBOLS,
  type BetAmount,
  type SymbolId,
} from "@/lib/katipunero/engine";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/cn";

type SpinPhase = "idle" | "hold" | "shuffle";

export function KatipuneroGame() {
  const wallet = useAppStore((s) => s.wallet);
  const jackpotStored = useAppStore((s) => s.katipuneroJackpot);
  const setKatipuneroJackpot = useAppStore((s) => s.setKatipuneroJackpot);
  const incrementKatipuneroSpin = useAppStore((s) => s.incrementKatipuneroSpin);
  const setWalletGc = useAppStore((s) => s.setWalletGc);
  const addChatMessage = useAppStore((s) => s.addChatMessage);
  const session = useAppStore((s) => s.session);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const setSoundEnabled = useAppStore((s) => s.setSoundEnabled);

  const [bet, setBet] = useState<BetAmount>(10);
  const [displayReels, setDisplayReels] = useState<SymbolId[]>([
    "siete",
    "siete",
    "siete",
  ]);
  const [message, setMessage] = useState("Katipunero Slot Machine");
  const [phase, setPhase] = useState<SpinPhase>("idle");
  const gameStateRef = useRef(
    createInitialGameState(wallet.gc, jackpotStored),
  );

  const spinSound = useRef<HTMLAudioElement | null>(null);
  const spinningSound = useRef<HTMLAudioElement | null>(null);
  const betNoCashSound = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    spinSound.current = new Audio("/sounds/spin_snd.ogg");
    spinningSound.current = new Audio("/sounds/spinning_snd.ogg");
    betNoCashSound.current = new Audio("/sounds/bet_no_cash_snd.wav");
  }, []);

  const playSound = (el: HTMLAudioElement | null) => {
    if (!soundEnabled || !el) return;
    el.currentTime = 0;
    void el.play().catch(() => undefined);
  };

  const syncWalletFromEngine = useCallback(
    (gc: number, jackpot: number) => {
      setWalletGc(gc);
      setKatipuneroJackpot(jackpot);
      gameStateRef.current = { ...gameStateRef.current, gc, jackpot };
    },
    [setWalletGc, setKatipuneroJackpot],
  );

  useEffect(() => {
    gameStateRef.current.gc = wallet.gc;
  }, [wallet.gc]);

  const shuffleInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spinningRef = useRef(false);
  const pendingSpinRef = useRef<{
    gcDelta: number;
    jackpot: number;
    reels: SymbolId[];
    message: string;
  } | null>(null);

  const randomShuffleReels = (): SymbolId[] => {
    const pool = SYMBOLS.map((s) => s.id);
    return [
      pool[Math.floor(Math.random() * pool.length)],
      pool[Math.floor(Math.random() * pool.length)],
      pool[Math.floor(Math.random() * pool.length)],
    ];
  };

  const clearSpinTimers = () => {
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (settleTimer.current) {
      clearTimeout(settleTimer.current);
      settleTimer.current = null;
    }
    if (shuffleInterval.current) {
      clearInterval(shuffleInterval.current);
      shuffleInterval.current = null;
    }
  };

  const commitPendingWallet = () => {
    const pending = pendingSpinRef.current;
    if (!pending) return;
    pendingSpinRef.current = null;
    const liveGc = useAppStore.getState().wallet.gc;
    syncWalletFromEngine(liveGc + pending.gcDelta, pending.jackpot);
    incrementKatipuneroSpin();
  };

  useEffect(() => {
    return () => {
      clearSpinTimers();
      spinningSound.current?.pause();
      if (pendingSpinRef.current) {
        const pending = pendingSpinRef.current;
        pendingSpinRef.current = null;
        const liveGc = useAppStore.getState().wallet.gc;
        useAppStore.getState().setWalletGc(liveGc + pending.gcDelta);
        useAppStore.getState().setKatipuneroJackpot(pending.jackpot);
        useAppStore.getState().incrementKatipuneroSpin();
      }
      spinningRef.current = false;
    };
  }, []);

  const spin = () => {
    if (spinningRef.current || phase !== "idle") return;
    if (wallet.gc < bet) {
      setMessage("Cannot spin. Change bet to a lower value.");
      playSound(betNoCashSound.current);
      return;
    }

    spinningRef.current = true;
    playSound(spinSound.current);
    const rng = () => Math.random();
    const stateBefore = {
      ...gameStateRef.current,
      bet,
      gc: wallet.gc,
      jackpot: jackpotStored,
    };
    const result = applySpin(stateBefore, rng);

    if (!result.canSpin) {
      spinningRef.current = false;
      setMessage(result.state.message);
      playSound(betNoCashSound.current);
      return;
    }

    pendingSpinRef.current = {
      gcDelta: result.state.gc - stateBefore.gc,
      jackpot: result.state.jackpot,
      reels: result.state.reels,
      message: result.state.message,
    };

    setPhase("hold");
    setMessage("Spinning…");

    holdTimer.current = setTimeout(() => {
      setPhase("shuffle");
      playSound(spinningSound.current);
      shuffleInterval.current = setInterval(() => {
        setDisplayReels(randomShuffleReels());
      }, 80);
    }, 1000);

    settleTimer.current = setTimeout(() => {
      const pending = pendingSpinRef.current;
      if (shuffleInterval.current) clearInterval(shuffleInterval.current);
      spinningSound.current?.pause();
      if (pending) {
        setDisplayReels(pending.reels);
        setMessage(pending.message);
        commitPendingWallet();
        if (session && pending.message.includes("won")) {
          addChatMessage({
            handle: session.handle,
            avatarColor: "#f5c518",
            body: pending.message,
            kind: "win",
          });
        }
      }
      spinningRef.current = false;
      setPhase("idle");
    }, 2000);
  };

  const cycleBet = (dir: -1 | 1) => {
    const idx = BET_OPTIONS.indexOf(bet);
    const next = BET_OPTIONS[idx + dir];
    if (next) setBet(next);
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="text-sm text-dolphin-teal hover:underline"
        >
          ← Back to Lounge
        </Link>
        <div className="text-center">
          <h1 className="text-2xl font-semibold">Katipunero</h1>
          <p className="text-xs text-text-muted">
            Dolphin Original · Flagship
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-border bg-elevated px-3 py-1.5 text-sm">
            Bet {bet} GC
          </span>
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="rounded-sm border border-border px-2 py-1 text-xs text-text-muted"
          >
            {soundEnabled ? "Sound on" : "Sound off"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-lg rounded-md border border-border bg-elevated p-6">
        <div className="mb-4 flex items-center justify-center gap-2 text-sm text-text-muted">
          <span className="size-4 rounded-full bg-gold/40" />
          Sun · Bolo · Cry of Pugad Lawin
        </div>

        <div className="mb-4 flex justify-center gap-3">
          {displayReels.map((symbolId, i) => (
            <div
              key={`${symbolId}-${i}-${phase}`}
              className={cn(
                "flex size-[140px] items-center justify-center rounded-md border border-border bg-surface",
                phase === "shuffle" && "animate-pulse",
              )}
            >
              <Image
                src={getSymbolById(symbolId).image}
                alt={getSymbolById(symbolId).name}
                width={96}
                height={96}
                className="object-contain"
              />
            </div>
          ))}
        </div>

        <p className="mb-4 text-center text-sm text-text-muted">{message}</p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {BET_OPTIONS.map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => setBet(amount)}
              className={cn(
                "rounded-sm border px-3 py-2 text-sm font-medium",
                bet === amount
                  ? "border-gold bg-gold/20 text-gold"
                  : "border-border bg-surface text-text-muted hover:text-text",
              )}
            >
              {amount}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <Button variant="secondary" onClick={() => cycleBet(-1)}>
            −
          </Button>
          <span className="min-w-[80px] text-center font-semibold">
            {bet} GC
          </span>
          <Button variant="secondary" onClick={() => cycleBet(1)}>
            +
          </Button>
          <Button
            variant="cta"
            onClick={spin}
            disabled={phase !== "idle"}
            className="min-w-[100px]"
          >
            Spin
          </Button>
        </div>

        <div className="mt-4 flex justify-center gap-6 text-sm text-text-muted">
          <span>Cash: {Math.floor(wallet.gc).toLocaleString()} GC</span>
          <span>Jackpot: {jackpotStored.toLocaleString()} GC</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Badge tone="original">Original</Badge>
        <Badge tone="flagship">Flagship</Badge>
      </div>

      <p className="mx-auto mt-6 max-w-lg text-center text-xs text-text-muted">
        This is a social-casino Original. Gold Coins have no cash value.
        Dolphin Cash is promotional prize currency.
      </p>
    </div>
  );
}
