import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { CheckCircle2, XCircle, Clock, Loader2, ArrowLeft } from "lucide-react";
import { useTradeStore } from "@/trade/store";
import { toast } from "sonner";

type Status = "LOADING" | "COMPLETED" | "FAILED" | "PENDING" | "REVERSED" | "INVALID";

export default function DepositStatus() {
  const [params] = useSearchParams();
  const orderTrackingId = params.get("OrderTrackingId") || params.get("orderTrackingId");
  const merchantRef = params.get("OrderMerchantReference") || params.get("merchant_reference");
  const [status, setStatus] = useState<Status>("LOADING");
  const [details, setDetails] = useState<any>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const deposit = useTradeStore((s) => s.deposit);

  useEffect(() => {
    if (!orderTrackingId) {
      setStatus("INVALID");
      return;
    }
    let credited = false;
    const verify = async () => {
      const projectRef = (import.meta.env.VITE_SUPABASE_URL as string).split("//")[1].split(".")[0];
      const res = await fetch(
        `https://${projectRef}.functions.supabase.co/pesapal-ipn?OrderTrackingId=${orderTrackingId}&OrderMerchantReference=${merchantRef || ""}`
      );
      const data = await res.json();
      const s = (data.status || "PENDING") as Status;
      setStatus(s);
      setDetails(data.details);
      setFailure(data.failure_reason || null);
      if (s === "COMPLETED" && !credited) {
        credited = true;
        const amt = Number(data.details?.amount || 0);
        if (amt) {
          deposit(amt);
          toast.success(`Deposit successful. KES ${amt} added to your wallet.`);
        }
      }
    };
    verify();
    const t = setInterval(() => {
      if (status === "PENDING" || status === "LOADING") verify();
    }, 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderTrackingId, merchantRef]);

  const cfg: Record<Status, { icon: any; color: string; title: string; msg: string }> = {
    LOADING: { icon: Loader2, color: "var(--t-muted)", title: "Verifying payment…", msg: "Please wait while we confirm your transaction." },
    PENDING: { icon: Clock, color: "#f5a524", title: "Awaiting confirmation", msg: "An STK Push has been sent to your phone. Please enter your M-Pesa PIN to complete the transaction." },
    COMPLETED: { icon: CheckCircle2, color: "var(--t-green)", title: "Deposit successful", msg: "Your account balance has been updated." },
    FAILED: { icon: XCircle, color: "var(--t-red)", title: "Transaction failed", msg: "Transaction failed or was cancelled. Please try again." },
    REVERSED: { icon: XCircle, color: "var(--t-red)", title: "Payment reversed", msg: "The payment was reversed by the provider." },
    INVALID: { icon: XCircle, color: "var(--t-red)", title: "Invalid transaction", msg: "We couldn't locate this transaction reference." },
  };
  const c = cfg[status];
  const Icon = c.icon;

  return (
    <div className="space-y-4 pt-2">
      <Link to="/trade/wallet" className="inline-flex items-center gap-1 text-sm" style={{ color: "var(--t-muted)" }}>
        <ArrowLeft size={14} /> Back to wallet
      </Link>
      <div className="t-glass p-6 text-center space-y-3">
        <Icon size={56} className={status === "LOADING" ? "animate-spin mx-auto" : "mx-auto"} style={{ color: c.color }} />
        <div className="text-lg font-semibold">{c.title}</div>
        <p className="text-sm" style={{ color: "var(--t-muted)" }}>{c.msg}</p>
        {failure && (
          <div className="text-xs rounded-lg p-2" style={{ background: "rgba(239,68,68,0.1)", color: "var(--t-red)" }}>
            Reason: {failure}
          </div>
        )}
      </div>
      {details && (
        <div className="t-glass p-4 text-sm space-y-2">
          <Row label="Amount" value={`KES ${Number(details.amount || 0).toLocaleString()}`} />
          <Row label="Method" value={details.payment_method || "—"} />
          <Row label="Confirmation" value={details.confirmation_code || "—"} />
          <Row label="Reference" value={merchantRef || "—"} />
          <Row label="Tracking ID" value={orderTrackingId?.slice(0, 12) + "…"} />
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span style={{ color: "var(--t-muted)" }}>{label}</span>
      <span className="font-mono">{value}</span>
    </div>
  );
}
