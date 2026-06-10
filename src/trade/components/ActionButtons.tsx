import { motion } from "framer-motion";
import { toast } from "sonner";
import { useTradeStore } from "../store";

export const ActionButtons = () => {
  const stake = useTradeStore((s) => s.stake);
  const mult = useTradeStore((s) => s.multiplier);
  const place = useTradeStore((s) => s.placeTrade);
  const payout = +(stake * 1.95 * mult).toFixed(2);

  const onTrade = (side: "even" | "odd") => {
    const r = place(side);
    toast[r.result === "win" ? "success" : "error"](
      `${side.toUpperCase()} • digit ${r.digit}`,
      { description: r.result === "win" ? `+$${r.payout}` : `-$${r.stake}` }
    );
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => onTrade("even")}
        className="t-btn-green rounded-2xl py-3.5 flex flex-col items-center"
      >
        <span className="text-base font-bold">Even</span>
        <span className="text-[11px] opacity-80">Payout ${payout}</span>
      </motion.button>
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => onTrade("odd")}
        className="t-btn-pink rounded-2xl py-3.5 flex flex-col items-center"
      >
        <span className="text-base font-bold">Odd</span>
        <span className="text-[11px] opacity-80">Payout ${payout}</span>
      </motion.button>
    </div>
  );
};
