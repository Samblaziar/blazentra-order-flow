import { motion } from "framer-motion";
import { useTradeStore } from "../store";

export const DigitGrid = () => {
  const stats = useTradeStore((s) => s.digitStats);
  const selected = useTradeStore((s) => s.selectedDigit);
  const select = useTradeStore((s) => s.selectDigit);
  const total = stats.reduce((a, b) => a + b, 0) || 1;
  const max = Math.max(...stats);

  return (
    <div className="grid grid-cols-5 gap-2.5">
      {stats.map((c, n) => {
        const pct = ((c / total) * 100).toFixed(1);
        const isMax = c === max;
        const isSel = selected === n;
        const even = n % 2 === 0;
        return (
          <motion.button
            key={n}
            whileTap={{ scale: 0.92 }}
            whileHover={{ y: -2 }}
            onClick={() => select(isSel ? null : n)}
            className={`relative flex flex-col items-center justify-center aspect-square rounded-2xl t-chip ${
              isSel ? (even ? "t-glow-green" : "t-glow-pink") : ""
            }`}
            style={{
              background: isSel
                ? even
                  ? "rgba(0,208,156,0.12)"
                  : "rgba(255,59,107,0.12)"
                : undefined,
            }}
          >
            <span className="text-lg font-semibold">{n}</span>
            <span className="text-[10px]" style={{ color: isMax ? "var(--t-amber)" : "var(--t-muted)" }}>
              {pct}%
            </span>
            {isMax && (
              <span
                className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
                style={{ background: "var(--t-amber)" }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
};
