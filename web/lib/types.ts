import gamesData from "@/data/games.json";
import chatSeed from "@/data/chat.json";
import coinPacksData from "@/data/coin-packs.json";

export interface Game {
  id: string;
  name: string;
  provider: string;
  category: "originals" | "slots" | "live";
  volatility: "low" | "medium" | "high";
  playerCount: number;
  badges: string[];
  gradient: string;
  playable: boolean;
  slug?: string;
}

export interface ChatMessage {
  id: string;
  handle: string;
  avatarColor: string;
  body: string;
  kind: "win" | "chat" | "system";
}

export interface CoinPack {
  id: string;
  priceUsd: number;
  gc: number;
  dcBonus: number;
  tag: string | null;
}

export interface Session {
  handle: string;
  displayName: string;
}

export interface Wallet {
  gc: number;
  dc: number;
}

export interface Streak {
  day: number;
  totalDays: number;
}

export interface Rakeback {
  percent: number;
  tier: string;
}

export interface KatipuneroProgress {
  spins: number;
  target: number;
}

export const GAMES = gamesData as Game[];
export const CHAT_SEED = chatSeed as ChatMessage[];
export const COIN_PACKS = coinPacksData as CoinPack[];

export const WELCOME_PACK = { gc: 250_000, dc: 25 };
export const DEFAULT_WALLET: Wallet = { gc: 482_150, dc: 126.4 };
export const DEFAULT_STREAK: Streak = { day: 12, totalDays: 31 };
export const DEFAULT_RAKEBACK: Rakeback = { percent: 3.5, tier: "VIP Silver" };
export const DEFAULT_KATIPUNERO_PROGRESS: KatipuneroProgress = {
  spins: 32,
  target: 50,
};

export const RECENT_GAME_IDS = [
  "katipunero",
  "crash",
  "jeepney-jackpot",
  "mines",
  "live-baccarat",
];
