import { useState } from "react";
import { useTradeStore } from "@/trade/store";
import { toast } from "sonner";
import { CreditCard, Wallet as WalletIcon } from "lucide-react";

export default function TradeWallet() {
  const balance = useTradeStore((s) => s.balance);
  const deposit = useTradeStore((s) => s.deposit);
  const [amount, setAmount] = useState(100);

  return (
    <>
      <h1 className="text-xl font-semibold pt-2">Wallet</h1>

      <div className="t-glass p-5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-40" style={{
          background: "radial-gradient(500px 200px at 100% 0%, var(--t-green-glow), transparent 60%)"
        }} />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--t-muted)" }}>
            <WalletIcon size={14} /> Available balance
          </div>
          <div className="text-3xl font-bold mt-1 tabular-nums">
            ${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div className="t-glass p-4 space-y-3">
        <div className="text-sm font-semibold flex items-center gap-2">
          <CreditCard size={16} /> Deposit
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[50, 100, 500, 1000].map((v) => (
            <button
              key={v}
              onClick={() => setAmount(v)}
              className="t-chip py-2 text-sm"
              style={{
                background: amount === v ? "rgba(0,208,156,0.15)" : undefined,
                color: amount === v ? "var(--t-green)" : "var(--t-text)",
              }}
            >
              ${v}
            </button>
          ))}
        </div>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
          className="w-full bg-transparent t-chip px-4 py-3 outline-none text-lg font-semibold"
        />
        <button
          onClick={() => {
            deposit(amount);
            toast.success(`Deposited $${amount}`);
          }}
          className="t-btn-green w-full rounded-2xl py-3 font-semibold"
        >
          Deposit ${amount}
        </button>
      </div>
    </>
  );
}
