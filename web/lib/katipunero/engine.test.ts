import { describe, expect, it } from "vitest";
import {
  JACKPOT_WILDCARD,
  SYMBOLS,
  applySpin,
  createInitialGameState,
  evaluateSpin,
  pickSymbol,
  spinReels,
  type SymbolId,
} from "./engine";

describe("pickSymbol", () => {
  it("covers all weights without a dead roll at 100", () => {
    const counts: Record<string, number> = {};
    for (let i = 0; i < 10_000; i++) {
      const id = pickSymbol(Math.random);
      counts[id] = (counts[id] ?? 0) + 1;
    }
    for (const sym of SYMBOLS) {
      expect(counts[sym.id]).toBeGreaterThan(0);
    }
  });

  it("maps roll 99 to siete (last bucket)", () => {
    let call = 0;
    const rng = () => {
      call += 1;
      return call === 1 ? 0.99 : 0;
    };
    expect(pickSymbol(rng)).toBe("siete");
  });
});

describe("evaluateSpin", () => {
  const rngNeverJackpot = () => 0.5;

  it("pays trio multiplier plus no-sad-face bonus", () => {
    const reels: SymbolId[] = ["arnis", "arnis", "arnis"];
    const { winnings } = evaluateSpin(reels, 10, 10_000, rngNeverJackpot);
    expect(winnings).toBe(10 * 300 + 10);
  });

  it("pays pair multiplier", () => {
    const reels: SymbolId[] = ["bandana", "bandana", "sadface"];
    const { winnings } = evaluateSpin(reels, 10, 10_000, rngNeverJackpot);
    expect(winnings).toBe(10 * 2);
  });

  it("pays lone siete bonus", () => {
    const reels: SymbolId[] = ["siete", "sadface", "bandana"];
    const { winnings } = evaluateSpin(reels, 10, 10_000, rngNeverJackpot);
    expect(winnings).toBe(10 * 5);
  });

  it("returns bet when no sad faces", () => {
    const reels: SymbolId[] = ["bandana", "katipunero_hat", "sadface"];
    const { winnings } = evaluateSpin(reels, 20, 10_000, rngNeverJackpot);
    expect(winnings).toBe(0);
    const noSad: SymbolId[] = ["bandana", "katipunero_hat", "banyal"];
    const result = evaluateSpin(noSad, 20, 10_000, rngNeverJackpot);
    expect(result.winnings).toBe(20);
  });

  it("credits line win and jackpot together", () => {
    const reels: SymbolId[] = ["arnis", "arnis", "arnis"];
    let call = 0;
    const rng = () => {
      call += 1;
      if (call === 1) return (JACKPOT_WILDCARD - 1) / 100;
      return 0;
    };
    const { winnings, jackpotWon } = evaluateSpin(reels, 10, 10_000, rng);
    expect(winnings).toBe(3010);
    expect(jackpotWon).toBe(10_000);
  });
});

describe("applySpin", () => {
  it("accrues jackpot on successful spin", () => {
    const state = createInitialGameState(1000, 10_000);
    state.bet = 100;
    const result = applySpin(state, () => 0.5);
    expect(result.canSpin).toBe(true);
    expect(result.state.jackpot).toBe(10_000 + 15);
  });

  it("refuses spin when gc is below bet", () => {
    const state = createInitialGameState(5, 10_000);
    state.bet = 10;
    const result = applySpin(state, Math.random);
    expect(result.canSpin).toBe(false);
    expect(result.state.gc).toBe(5);
  });

  it("spinReels returns three symbols", () => {
    expect(spinReels(Math.random)).toHaveLength(3);
  });
});
