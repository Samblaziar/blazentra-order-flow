import { create } from "zustand";

export type TradeMode = "even-odd" | "matches-differs" | "over-under";
export type TradeSide = "even" | "odd";

export interface Trade {
  id: string;
  side: TradeSide;
  stake: number;
  payout: number;
  result: "win" | "loss";
  digit: number;
  at: number;
}

interface TradeState {
  balance: number;
  stake: number;
  takeProfit: number;
  stopLoss: number;
  multiplier: number;
  auto: boolean;
  selectedDigit: number | null;
  mode: TradeMode;
  history: Trade[];
  prices: number[];
  digitStats: number[]; // counts of last N digits
  setStake: (n: number) => void;
  bumpStake: (delta: number) => void;
  setTakeProfit: (n: number) => void;
  setStopLoss: (n: number) => void;
  setMultiplier: (n: number) => void;
  setAuto: (b: boolean) => void;
  selectDigit: (n: number | null) => void;
  setMode: (m: TradeMode) => void;
  pushPrice: (p: number) => void;
  placeTrade: (side: TradeSide) => Trade;
  deposit: (n: number) => void;
}

const seedPrices = () => {
  const arr: number[] = [];
  let p = 1234.56;
  for (let i = 0; i < 60; i++) {
    p += (Math.random() - 0.5) * 2;
    arr.push(+p.toFixed(2));
  }
  return arr;
};

export const useTradeStore = create<TradeState>((set, get) => ({
  balance: 10000,
  stake: 10,
  takeProfit: 50,
  stopLoss: 25,
  multiplier: 1,
  auto: false,
  selectedDigit: null,
  mode: "even-odd",
  history: [],
  prices: seedPrices(),
  digitStats: Array(10).fill(10),
  setStake: (n) => set({ stake: Math.max(1, +n.toFixed(2)) }),
  bumpStake: (delta) => set((s) => ({ stake: Math.max(1, +(s.stake + delta).toFixed(2)) })),
  setTakeProfit: (n) => set({ takeProfit: Math.max(0, n) }),
  setStopLoss: (n) => set({ stopLoss: Math.max(0, n) }),
  setMultiplier: (n) => set({ multiplier: n }),
  setAuto: (b) => set({ auto: b }),
  selectDigit: (n) => set({ selectedDigit: n }),
  setMode: (m) => set({ mode: m }),
  pushPrice: (p) =>
    set((s) => {
      const next = [...s.prices.slice(-119), p];
      const lastDigit = Math.floor((p * 100) % 10);
      const stats = [...s.digitStats];
      stats[lastDigit] = stats[lastDigit] + 1;
      return { prices: next, digitStats: stats };
    }),
  placeTrade: (side) => {
    const { stake, multiplier, prices } = get();
    const lastDigit = Math.floor((prices[prices.length - 1] * 100) % 10);
    const isEven = lastDigit % 2 === 0;
    const won = (side === "even" && isEven) || (side === "odd" && !isEven);
    const payout = won ? +(stake * 1.95 * multiplier).toFixed(2) : 0;
    const trade: Trade = {
      id: crypto.randomUUID(),
      side,
      stake,
      payout,
      result: won ? "win" : "loss",
      digit: lastDigit,
      at: Date.now(),
    };
    set((s) => ({
      history: [trade, ...s.history].slice(0, 50),
      balance: +(s.balance - stake + payout).toFixed(2),
    }));
    return trade;
  },
  deposit: (n) => set((s) => ({ balance: +(s.balance + n).toFixed(2) })),
}));
