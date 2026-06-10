import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTradeStore } from "@/trade/store";
import { toast } from "sonner";
import { CreditCard, Wallet as WalletIcon, Smartphone, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function TradeWallet() {
  const balance = useTradeStore((s) => s.balance);
  const deposit = useTradeStore((s) => s.deposit);
  const [amount, setAmount] = useState(100);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [params, setParams] = useSearchParams();

  // Handle Pesapal return: verify status and credit wallet if completed
  useEffect(() => {
    const orderTrackingId = params.get("OrderTrackingId");
    const merchantRef = params.get("OrderMerchantReference");
    if (!orderTrackingId) return;
    (async () => {
      toast.loading("Verifying payment…", { id: "verify" });
      const projectRef = (import.meta.env.VITE_SUPABASE_URL as string).split("//")[1].split(".")[0];
      const res = await fetch(
        `https://${projectRef}.functions.supabase.co/pesapal-ipn?OrderTrackingId=${orderTrackingId}&OrderMerchantReference=${merchantRef || ""}`
      );
      const data = await res.json();
      toast.dismiss("verify");
      if (data.status === "COMPLETED") {
        const amt = Number(data.details?.amount || 0);
        if (amt) deposit(amt);
        toast.success(`Deposit confirmed: KES ${amt}`);
      } else {
        toast.error(`Payment ${data.status?.toLowerCase() || "pending"}`);
      }
      params.delete("OrderTrackingId");
      params.delete("OrderMerchantReference");
      params.delete("OrderNotificationType");
      setParams(params, { replace: true });
    })();
  }, [params, setParams, deposit]);

  const payWithPesapal = async () => {
    if (!amount || amount < 1) return toast.error("Enter a valid amount");
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("pesapal-initiate", {
        body: {
          amount,
          phone,
          callback_url: `${window.location.origin}/trade/wallet`,
        },
      });
      if (error) throw error;
      if (data?.redirect_url) {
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
        </div>
      </div>

      <div className="t-glass p-4 space-y-3">
        <div className="text-sm font-semibold flex items-center gap-2">
          <CreditCard size={16} /> Deposit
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
          className="w-full bg-transparent t-chip px-4 py-3 outline-none text-lg font-semibold"
        />
        <div className="relative">
          <Smartphone size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--t-muted)" }} />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (e.g. 254712345678)"
            className="w-full bg-transparent t-chip pl-9 pr-4 py-3 outline-none text-sm"
          />
        </div>

        <button
          onClick={payWithPesapal}
          disabled={loading}
          className="t-btn-green w-full rounded-2xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : null}
          Pay KES {amount} with Pesapal
        </button>
        <p className="text-[11px] text-center" style={{ color: "var(--t-muted)" }}>
          Cards, M-Pesa, Airtel Money & bank transfer · Secured by Pesapal
        </p>
      </div>
    </>
  );
}
