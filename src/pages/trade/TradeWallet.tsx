import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { useTradeStore } from "@/trade/store";
import { toast } from "sonner";
import { CreditCard, Wallet as WalletIcon, Smartphone, Loader2, TrendingUp, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface DepositRow {
  id: string;
  merchant_reference: string;
  amount: number;
  currency: string;
  status: string;
  payment_method: string | null;
  failure_reason: string | null;
  created_at: string;
}

const MIN = 10;
const MAX = 150000;

const statusStyle: Record<string, { bg: string; color: string }> = {
  COMPLETED: { bg: "rgba(0,208,156,0.15)", color: "var(--t-green)" },
  PENDING:   { bg: "rgba(245,165,36,0.15)", color: "#f5a524" },
  FAILED:    { bg: "rgba(239,68,68,0.15)", color: "var(--t-red)" },
  REVERSED:  { bg: "rgba(239,68,68,0.15)", color: "var(--t-red)" },
  INVALID:   { bg: "rgba(148,163,184,0.15)", color: "var(--t-muted)" },
};

export default function TradeWallet() {
  const balance = useTradeStore((s) => s.balance);
  const [amount, setAmount] = useState(100);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [deposits, setDeposits] = useState<DepositRow[]>([]);
  const [params] = useSearchParams();
  const nav = useNavigate();

  // If user returns directly here with Pesapal params, forward to status page
  useEffect(() => {
    const otid = params.get("OrderTrackingId");
    if (otid) {
      nav(`/trade/deposit/status?${params.toString()}`, { replace: true });
    }
  }, [params, nav]);

  const loadDeposits = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("wallet_deposits")
      .select("id, merchant_reference, amount, currency, status, payment_method, failure_reason, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);
    setDeposits((data as any) || []);
  };
  useEffect(() => { loadDeposits(); }, []);

  const totalDeposited = deposits.filter(d => d.status === "COMPLETED").reduce((a, b) => a + Number(b.amount), 0);
  const lastDeposit = deposits.find(d => d.status === "COMPLETED");

  const validPhone = /^(?:\+?254|0)?7\d{8}$/.test(phone.replace(/\s/g, ""));

  const payWithPesapal = async () => {
    if (!amount || amount < MIN) return toast.error(`Minimum deposit is KES ${MIN}`);
    if (amount > MAX) return toast.error(`Maximum deposit is KES ${MAX.toLocaleString()}`);
    if (!validPhone) return toast.error("Enter a valid Safaricom number (07xxxxxxxx)");
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("pesapal-initiate", {
        body: {
          amount,
          phone,
          callback_url: `${window.location.origin}/trade/deposit/status`,
        },
      });
      if (error) throw error;
      if (data?.redirect_url) {
        toast.success("An STK Push has been sent to your phone. Enter your M-Pesa PIN.");
        window.location.href = data.redirect_url;
      } else {
        throw new Error("No redirect URL returned");
      }
    } catch (e: any) {
      toast.error(e?.message || "Could not start payment");
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-xl font-semibold pt-2">Wallet</h1>

      {/* Balance card */}
      <div className="t-glass p-5 relative overflow-hidden">
        <div className="absolute inset-0 opacity-40" style={{
          background: "radial-gradient(500px 200px at 100% 0%, var(--t-green-glow), transparent 60%)"
        }} />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs" style={{ color: "var(--t-muted)" }}>
            <WalletIcon size={14} /> Available balance
          </div>
          <div className="text-3xl font-bold mt-1 tabular-nums">
            KES {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
            <div>
              <div className="text-[10px] uppercase tracking-wider flex items-center gap-1" style={{ color: "var(--t-muted)" }}>
                <TrendingUp size={10} /> Total deposits
              </div>
              <div className="text-sm font-semibold tabular-nums mt-0.5">KES {totalDeposited.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-wider flex items-center gap-1" style={{ color: "var(--t-muted)" }}>
                <Clock size={10} /> Last deposit
              </div>
              <div className="text-sm font-semibold tabular-nums mt-0.5">
                {lastDeposit ? `KES ${Number(lastDeposit.amount).toLocaleString()}` : "—"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Deposit form */}
      <div className="t-glass p-4 space-y-3">
        <div className="text-sm font-semibold flex items-center gap-2">
          <CreditCard size={16} /> Deposit via M-Pesa STK Push
        </div>
        <div className="grid grid-cols-4 gap-2">
          {[100, 500, 1000, 5000].map((v) => (
            <button
              key={v}
              onClick={() => setAmount(v)}
              className="t-chip py-2 text-sm"
              style={{
                background: amount === v ? "rgba(0,208,156,0.15)" : undefined,
                color: amount === v ? "var(--t-green)" : "var(--t-text)",
              }}
            >
              {v}
            </button>
          ))}
        </div>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
          placeholder="Amount (KES)"
          min={MIN}
          max={MAX}
          className="w-full bg-transparent t-chip px-4 py-3 outline-none text-lg font-semibold"
        />
        <div className="text-[11px]" style={{ color: "var(--t-muted)" }}>
          Min KES {MIN} · Max KES {MAX.toLocaleString()}
        </div>
        <div className="relative">
          <Smartphone size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--t-muted)" }} />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Safaricom number (07XXXXXXXX)"
            className="w-full bg-transparent t-chip pl-9 pr-4 py-3 outline-none text-sm"
          />
        </div>

        <button
          onClick={payWithPesapal}
          disabled={loading}
          className="t-btn-green w-full rounded-2xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Deposit Now · KES {amount}
        </button>
        <p className="text-[11px] text-center" style={{ color: "var(--t-muted)" }}>
          Cards, M-Pesa, Airtel Money & bank · Secured by Pesapal
        </p>
      </div>

      {/* Deposit history */}
      <div className="t-glass p-4 space-y-3">
        <div className="text-sm font-semibold">Deposit history</div>
        {deposits.length === 0 ? (
          <div className="text-xs text-center py-4" style={{ color: "var(--t-muted)" }}>
            No deposits yet. Your transactions will appear here.
          </div>
        ) : (
          <div className="space-y-2">
            {deposits.map((d) => {
              const s = statusStyle[d.status] || statusStyle.INVALID;
              return (
                <div key={d.id} className="t-chip p-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold tabular-nums">
                      {d.currency} {Number(d.amount).toLocaleString()}
                    </div>
                    <div className="text-[10px] truncate" style={{ color: "var(--t-muted)" }}>
                      {d.merchant_reference} · {new Date(d.created_at).toLocaleString()}
                    </div>
                    {d.failure_reason && (
                      <div className="text-[10px] mt-0.5" style={{ color: "var(--t-red)" }}>
                        {d.failure_reason}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{ background: s.bg, color: s.color }}>
                      {d.status}
                    </span>
                    <span className="text-[10px]" style={{ color: "var(--t-muted)" }}>
                      {d.payment_method || "M-Pesa"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
