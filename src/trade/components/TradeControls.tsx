import { Minus, Plus, Sparkles, Target, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";
import { useTradeStore } from "../store";

const Field = ({
  label,
  icon,
  value,
  onChange,
  prefix,
}: {
  label: string;
  icon: React.ReactNode;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
}) => (
  <div className="t-glass p-3">
    <div className="flex items-center gap-1.5 text-[11px] mb-1.5" style={{ color: "var(--t-muted)" }}>
      {icon} {label}
    </div>
    <div className="flex items-center gap-2">
      <span className="text-xs" style={{ color: "var(--t-muted)" }}>{prefix}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="bg-transparent outline-none w-full text-base font-medium"
      />
    </div>
  </div>
);

export const TradeControls = () => {
  const {
    stake, bumpStake, setStake,
    takeProfit, setTakeProfit,
    stopLoss, setStopLoss,
    multiplier, setMultiplier,
    auto, setAuto,
  } = useTradeStore();

  const multipliers = [1, 2, 5, 10, 20];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between t-glass p-1">
        {(["Manual", "Auto"] as const).map((label) => {
          const active = (label === "Auto") === auto;
          return (
            <button
              key={label}
              onClick={() => setAuto(label === "Auto")}
              className={`flex-1 py-2 text-sm rounded-xl transition-all ${
                active ? "font-semibold" : ""
              }`}
              style={{
                background: active ? "rgba(0,208,156,0.15)" : "transparent",
                color: active ? "var(--t-green)" : "var(--t-muted)",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="t-glass p-3">
        <div className="text-[11px] mb-2" style={{ color: "var(--t-muted)" }}>Stake amount</div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => bumpStake(-1)}
            className="w-9 h-9 t-chip flex items-center justify-center hover:bg-white/10"
          >
            <Minus size={14} />
          </button>
          <input
            type="number"
            value={stake}
            onChange={(e) => setStake(parseFloat(e.target.value) || 0)}
            className="bg-transparent outline-none flex-1 text-center text-xl font-semibold"
          />
          <button
            onClick={() => bumpStake(1)}
            className="w-9 h-9 t-chip flex items-center justify-center hover:bg-white/10"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Take profit"
          icon={<Target size={12} />}
          value={takeProfit}
          onChange={setTakeProfit}
          prefix="$"
        />
        <Field
          label="Stop loss"
          icon={<ShieldAlert size={12} />}
          value={stopLoss}
          onChange={setStopLoss}
          prefix="$"
        />
      </div>

      <div className="t-glass p-3">
        <div className="text-[11px] mb-2" style={{ color: "var(--t-muted)" }}>Multiplier</div>
        <div className="flex gap-2">
          {multipliers.map((m) => {
            const active = multiplier === m;
            return (
              <button
                key={m}
                onClick={() => setMultiplier(m)}
                className={`flex-1 py-2 rounded-xl text-sm transition-all ${active ? "font-semibold" : ""}`}
                style={{
                  background: active ? "rgba(0,208,156,0.15)" : "rgba(255,255,255,0.04)",
                  color: active ? "var(--t-green)" : "var(--t-text)",
                  border: active ? "1px solid var(--t-green)" : "1px solid var(--t-border)",
                }}
              >
                x{m}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div whileHover={{ y: -2 }} className="t-glass p-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{
          background: "radial-gradient(400px 100px at 0% 0%, var(--t-green-glow), transparent 60%)"
        }} />
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(0,208,156,0.15)" }}>
            <Sparkles size={18} style={{ color: "var(--t-green)" }} />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold">AI Market Scanner</div>
            <div className="text-[11px]" style={{ color: "var(--t-muted)" }}>
              Detecting digit patterns in real-time
            </div>
          </div>
          <button className="text-xs px-3 py-1.5 rounded-lg" style={{ background: "var(--t-green)", color: "#042018" }}>
            Scan
          </button>
        </div>
      </motion.div>
    </div>
  );
};
