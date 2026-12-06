import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock3, LoaderCircle, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

type ViewState = "loading" | "pending" | "success" | "failed" | "missing";

export default function PaymentStatus() {
  const [params] = useSearchParams();
  const orderId = params.get("orderId");
  const [state, setState] = useState<ViewState>(orderId ? "loading" : "missing");
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [failureReason, setFailureReason] = useState<string | null>(null);

  const refresh = useCallback(async (): Promise<ViewState> => {
    if (!orderId) {
      setState("missing");
      return "missing";
    }

    const [{ data: order, error: orderError }, { data: payment }] = await Promise.all([
      supabase.from("orders").select("order_number, payment_status").eq("id", orderId).maybeSingle(),
      supabase.from("mpesa_payments").select("amount, status, result_desc").eq("order_id", orderId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    ]);

    if (orderError || !order) {
      setState("missing");
      return "missing";
    }

    setOrderNumber(order.order_number);
    setAmount(payment?.amount ?? null);
    const paymentStatus = String(order.payment_status || "").toLowerCase();
    const attemptStatus = String(payment?.status || "").toLowerCase();
    const failed = paymentStatus === "failed" || attemptStatus === "failed";
    setFailureReason(failed ? payment?.result_desc || "Transaction failed or was cancelled. Please try again." : null);

    const nextState: ViewState = ["paid", "deposit_paid"].includes(paymentStatus) ? "success" : failed ? "failed" : "pending";
    setState(nextState);
    return nextState;
  }, [orderId]);

  useEffect(() => {
    let active = true;
    let timer: number | undefined;
    const poll = async () => {
      const nextState = await refresh();
      if (active && (nextState === "pending" || nextState === "loading")) {
        timer = window.setTimeout(poll, 3000);
      }
    };
    void poll();
    return () => {
      active = false;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [refresh]);

  const details = {
    loading: { title: "Checking your payment", message: "We’re waiting for confirmation from M-Pesa.", Icon: LoaderCircle },
    pending: { title: "Complete payment", message: "An STK Push has been sent to your phone. Please enter your M-Pesa PIN to complete the transaction.", Icon: Clock3 },
    success: { title: "Payment successful", message: "Deposit successful. Your account balance has been updated.", Icon: CheckCircle2 },
    failed: { title: "Payment not completed", message: "Transaction failed or was cancelled. Please try again.", Icon: XCircle },
    missing: { title: "Payment not found", message: "We couldn’t find this order. Check the link or return to your orders.", Icon: XCircle },
  }[state];
  const Icon = details.Icon;

  return (
    <main className="container mx-auto max-w-xl px-4 py-10">
      <section className="rounded-2xl border bg-card p-6 text-center shadow-sm sm:p-8" aria-live="polite">
        <Icon className={`mx-auto mb-4 h-12 w-12 ${state === "loading" ? "animate-spin text-muted-foreground" : state === "success" ? "text-green-600" : state === "failed" || state === "missing" ? "text-destructive" : "text-accent"}`} />
        <h1 className="text-2xl font-bold">{details.title}</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{details.message}</p>
        {orderNumber && <p className="mt-4 font-mono text-sm">Order {orderNumber}</p>}
        {amount !== null && <p className="mt-1 text-sm font-semibold">KSh {Number(amount).toLocaleString()}</p>}
        {state === "failed" && failureReason && (
          <p className="mt-4 break-words rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-left text-sm text-destructive">{failureReason}</p>
        )}
        {state === "pending" && <p className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground"><RefreshCw className="h-3.5 w-3.5" />Checking automatically</p>}
        {orderNumber && state === "success" && (
          <Link to={`/track?orderId=${encodeURIComponent(orderNumber)}`} className="mt-6 inline-flex">
            <Button>View order</Button>
          </Link>
        )}
        {(state === "failed" || state === "missing") && (
          <Link to="/" className="mt-6 inline-flex"><Button variant="outline">Return home</Button></Link>
        )}
      </section>
    </main>
  );
}