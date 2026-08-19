import { describe, expect, it, beforeEach } from "vitest";
import { useAppStore } from "./store";
import { DEFAULT_WALLET, WELCOME_PACK } from "./types";

describe("useAppStore", () => {
  beforeEach(() => {
    useAppStore.setState({
      session: null,
      wallet: { ...DEFAULT_WALLET },
    });
  });

  it("register grants welcome pack", () => {
    useAppStore.getState().register("maya", "Maya");
    const { session, wallet } = useAppStore.getState();
    expect(session?.handle).toBe("maya");
    expect(wallet.gc).toBe(DEFAULT_WALLET.gc + WELCOME_PACK.gc);
    expect(wallet.dc).toBeCloseTo(DEFAULT_WALLET.dc + WELCOME_PACK.dc);
  });

  it("purchasePack credits wallet", () => {
    useAppStore.getState().purchasePack(100_000, 10);
    const { wallet } = useAppStore.getState();
    expect(wallet.gc).toBe(DEFAULT_WALLET.gc + 100_000);
    expect(wallet.dc).toBeCloseTo(DEFAULT_WALLET.dc + 10);
  });

  it("debitGc returns false when insufficient", () => {
    useAppStore.setState({ wallet: { gc: 5, dc: 0 } });
    expect(useAppStore.getState().debitGc(10)).toBe(false);
    expect(useAppStore.getState().wallet.gc).toBe(5);
  });
});
