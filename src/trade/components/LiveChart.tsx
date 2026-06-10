import { useEffect, useState } from "react";
import { LineChart, Line, YAxis, XAxis, ResponsiveContainer, Tooltip } from "recharts";
import { motion } from "framer-motion";
import { Plus, Minus, Activity } from "lucide-react";
import { useTradeStore } from "../store";

export const LiveChart = () => {
  const prices = useTradeStore((s) => s.prices);
  const pushPrice = useTradeStore((s) => s.pushPrice);
  const [zoom, setZoom] = useState(60);

  useEffect(() => {
    const id = setInterval(() => {
      const last = useTradeStore.getState().prices.slice(-1)[0] ?? 1000;
      const next = +(last + (Math.random() - 0.5) * 2.4).toFixed(2);
      pushPrice(next);
    }, 1000);
    return () => clearInterval(id);
  }, [pushPrice]);

  const data = prices.slice(-zoom).map((p, i) => ({ i, p }));
  const last = prices[prices.length - 1] ?? 0;
  const prev = prices[prices.length - 2] ?? last;
  const pct = ((last - prev) / prev) * 100;
  const up = pct >= 0;
  const min = Math.min(...data.map((d) => d.p));
  const max = Math.max(...data.map((d) => d.p));
  const vol = +(((max - min) / min) * 100).toFixed(2);

  return (
    <div className="t-glass relative p-4 overflow-hidden">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--t-muted)" }}>
            <span className="t-live-dot" /> Volatility 100 Index
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <motion.span
              key={last}
              initial={{ opacity: 0.4, y: -3 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl font-semibold tracking-tight"
            >
              {last.toFixed(2)}
            </motion.span>
            <span
              className="text-xs font-medium"
              style={{ color: up ? "var(--t-green)" : "var(--t-pink)" }}
            >
              {up ? "▲" : "▼"} {Math.abs(pct).toFixed(3)}%
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[10px] px-2 py-1 t-chip">
          <Activity size={12} /> Vol {vol}%
        </div>
      </div>

      <div className="h-[220px] -mx-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#ffffff" stopOpacity={1} />
              </linearGradient>
            </defs>
            <XAxis dataKey="i" hide />
            <YAxis domain={["dataMin - 1", "dataMax + 1"]} hide />
            <Tooltip
              contentStyle={{
                background: "rgba(8,12,32,0.95)",
                border: "1px solid rgba(255,255,255,.1)",
                borderRadius: 12,
                fontSize: 12,
                color: "#fff",
              }}
              labelFormatter={() => ""}
              formatter={(v: number) => [v.toFixed(2), "Price"]}
            />
            <Line
              type="monotone"
              dataKey="p"
              stroke="url(#lineGrad)"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex flex-col gap-2">
        <button
          aria-label="Zoom in"
          onClick={() => setZoom((z) => Math.max(20, z - 10))}
          className="w-8 h-8 t-chip flex items-center justify-center hover:bg-white/10"
        >
          <Plus size={14} />
        </button>
        <button
          aria-label="Zoom out"
          onClick={() => setZoom((z) => Math.min(120, z + 10))}
          className="w-8 h-8 t-chip flex items-center justify-center hover:bg-white/10"
        >
          <Minus size={14} />
        </button>
      </div>

      <div className="flex justify-between text-[10px] mt-1" style={{ color: "var(--t-muted)" }}>
        <span>-{zoom}s</span><span>-{Math.floor(zoom/2)}s</span><span>now</span>
      </div>
    </div>
  );
};
