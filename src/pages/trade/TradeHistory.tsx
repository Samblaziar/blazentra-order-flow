import { useTradeStore } from "@/trade/store";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function TradeHistory() {
  const history = useTradeStore((s) => s.history);
  return (
    <>
      <h1 className="text-xl font-semibold pt-2">Trade history</h1>
      {history.length === 0 && (
        <div className="t-glass p-8 text-center text-sm" style={{ color: "var(--t-muted)" }}>
          No trades yet. Place one from the dashboard.
        </div>
      )}
      <div className="space-y-2">
        {history.map((t) => {
          const win = t.result === "win";
          return (
            <div key={t.id} className="t-glass p-3 flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: win ? "rgba(0,208,156,0.15)" : "rgba(255,59,107,0.15)",
                  color: win ? "var(--t-green)" : "var(--t-pink)",
                }}
              >
                {win ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium capitalize">{t.side} • digit {t.digit}</div>
                <div className="text-[11px]" style={{ color: "var(--t-muted)" }}>
                  {new Date(t.at).toLocaleTimeString()} • stake ${t.stake}
                </div>
              </div>
              <div
                className="text-sm font-semibold tabular-nums"
                style={{ color: win ? "var(--t-green)" : "var(--t-pink)" }}
              >
                {win ? "+" : "-"}${win ? t.payout : t.stake}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
