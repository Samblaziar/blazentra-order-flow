import { useTradeStore, TradeMode } from "../store";
import { motion } from "framer-motion";

const tabs: { id: TradeMode; label: string }[] = [
  { id: "matches-differs", label: "Matches/Differs" },
  { id: "even-odd", label: "Even/Odd" },
  { id: "over-under", label: "Over/Under" },
];

export const ModeTabs = () => {
  const mode = useTradeStore((s) => s.mode);
  const setMode = useTradeStore((s) => s.setMode);
  return (
    <div className="flex gap-2 overflow-x-auto t-scrollbar -mx-1 px-1 pb-1">
      {tabs.map((t) => {
        const active = mode === t.id;
        return (
          <motion.button
            key={t.id}
            whileTap={{ scale: 0.96 }}
            onClick={() => setMode(t.id)}
            className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition-all ${active ? "font-semibold" : ""}`}
            style={{
              background: active ? "rgba(0,208,156,0.15)" : "rgba(255,255,255,0.04)",
              color: active ? "var(--t-green)" : "var(--t-muted)",
              border: active ? "1px solid var(--t-green)" : "1px solid var(--t-border)",
              boxShadow: active ? "0 0 16px var(--t-green-glow)" : "none",
            }}
          >
            {t.label}
          </motion.button>
        );
      })}
    </div>
  );
};
