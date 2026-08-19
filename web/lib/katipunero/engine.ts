export type SymbolId =
  | "sadface"
  | "katipunero_hat"
  | "bandana"
  | "camesa_de_chino"
  | "banyal"
  | "tsinelas"
  | "arnis"
  | "siete";

export interface SymbolDef {
  id: SymbolId;
  name: string;
  weight: number;
  trio: number;
  pair: number;
  bonus?: number;
  image: string;
}

export const BET_OPTIONS = [10, 20, 50, 100] as const;
export type BetAmount = (typeof BET_OPTIONS)[number];

export const DEFAULT_STARTING_GC = 1000;
export const DEFAULT_STARTING_JACKPOT = 10000;
export const JACKPOT_INCREASE_RATE = 0.15;
export const JACKPOT_WILDCARD = 7;

export const SYMBOLS: SymbolDef[] = [
  {
    id: "sadface",
    name: "Sad Face",
    weight: 40,
    trio: 0,
    pair: 0,
    bonus: 1,
    image: "/symbols/sadface.png",
  },
  {
    id: "katipunero_hat",
    name: "Katipunero Hat",
    weight: 16,
    trio: 10,
    pair: 1,
    image: "/symbols/katipunero_hat.png",
  },
  {
    id: "bandana",
    name: "Bandana",
    weight: 14,
    trio: 20,
    pair: 2,
    image: "/symbols/bandana.png",
  },
  {
    id: "camesa_de_chino",
    name: "Camesa De Chino",
    weight: 12,
    trio: 30,
    pair: 2,
    image: "/symbols/camesa_de_chino.png",
  },
  {
    id: "banyal",
    name: "Banyal",
    weight: 7,
    trio: 100,
    pair: 2,
    image: "/symbols/banyal.png",
  },
  {
    id: "tsinelas",
    name: "Tsinelas",
    weight: 6,
    trio: 200,
    pair: 2,
    image: "/symbols/tsinelas.png",
  },
  {
    id: "arnis",
    name: "Arnis",
    weight: 4,
    trio: 300,
    pair: 5,
    image: "/symbols/arnis.png",
  },
  {
    id: "siete",
    name: "Siete",
    weight: 1,
    trio: 1000,
    pair: 10,
    bonus: 5,
    image: "/symbols/siete.png",
  },
];

export type Rng = () => number;

export function pickSymbol(rng: Rng): SymbolId {
  const roll = Math.floor(rng() * 100);
  let cumulative = 0;
  for (const symbol of SYMBOLS) {
    cumulative += symbol.weight;
    if (roll < cumulative) return symbol.id;
  }
  return "sadface";
}

export function spinReels(rng: Rng): SymbolId[] {
  return [pickSymbol(rng), pickSymbol(rng), pickSymbol(rng)];
}

export interface SpinEvaluation {
  winnings: number;
  jackpotWon: number;
  message: string;
}

export function evaluateSpin(
  reels: SymbolId[],
  bet: number,
  currentJackpot: number,
  rng: Rng,
): SpinEvaluation {
  let winnings = 0;
  let jackpotWon = 0;

  for (const symbol of SYMBOLS) {
    const count = reels.filter((r) => r === symbol.id).length;
    if (count === 3) {
      winnings += bet * symbol.trio;
      if (symbol.id !== "sadface" && winnings > 0) {
        const jackpotTry = Math.floor(rng() * 100) + 1;
        if (jackpotTry === JACKPOT_WILDCARD) {
          jackpotWon = currentJackpot;
        }
      }
    }
    if (count === 2) {
      winnings += bet * symbol.pair;
    }
  }

  const siete = SYMBOLS.find((s) => s.id === "siete")!;
  if (reels.filter((r) => r === "siete").length === 1) {
    winnings += bet * (siete.bonus ?? 0);
  }

  const sadface = SYMBOLS.find((s) => s.id === "sadface")!;
  if (!reels.includes("sadface")) {
    winnings += bet * (sadface.bonus ?? 0);
  }

  let message: string;
  if (jackpotWon > 0) {
    message = `Jackpot won ${jackpotWon} GC with line win ${winnings} GC`;
  } else if (winnings > 0) {
    message = `You just won ${winnings} GC`;
  } else {
    message = `You just lost ${bet} GC`;
  }

  return { winnings, jackpotWon, message };
}

export interface GameState {
  gc: number;
  jackpot: number;
  bet: BetAmount;
  reels: SymbolId[];
  message: string;
}

export function createInitialGameState(
  gc = DEFAULT_STARTING_GC,
  jackpot = DEFAULT_STARTING_JACKPOT,
): GameState {
  return {
    gc,
    jackpot,
    bet: 10,
    reels: ["siete", "siete", "siete"],
    message: "Katipunero Slot Machine",
  };
}

export interface SpinResult {
  state: GameState;
  canSpin: boolean;
  reason?: string;
}

export function applySpin(state: GameState, rng: Rng): SpinResult {
  if (state.gc < state.bet) {
    return {
      state: { ...state, message: "Cannot spin. Change bet to a lower value." },
      canSpin: false,
      reason: "insufficient_gc",
    };
  }

  const gcAfterBet = state.gc - state.bet;
  const jackpotAfterAccrual =
    state.jackpot + Math.floor(state.bet * JACKPOT_INCREASE_RATE);
  const reels = spinReels(rng);
  const { winnings, jackpotWon, message } = evaluateSpin(
    reels,
    state.bet,
    jackpotAfterAccrual,
    rng,
  );

  const totalCredit = winnings + jackpotWon;
  const newJackpot =
    jackpotWon > 0 ? DEFAULT_STARTING_JACKPOT : jackpotAfterAccrual;

  return {
    state: {
      gc: gcAfterBet + totalCredit,
      jackpot: newJackpot,
      bet: state.bet,
      reels,
      message,
    },
    canSpin: true,
  };
}

export function getSymbolById(id: SymbolId): SymbolDef {
  return SYMBOLS.find((s) => s.id === id)!;
}
