import { Link } from "react-router-dom";
import { AlertCircle, CheckCircle2, ClipboardList, CreditCard, ExternalLink, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const steps = [
  "Ask an administrator to set the payment environment to sandbox and confirm the Safaricom sandbox consumer key, consumer secret, and passkey are configured together.",
  "Open a test order and enter the Safaricom sandbox test phone number supplied in your developer account.",
  "Choose Deposit Now / Pay Now once. The status page will confirm when the request is sent and keep checking for Safaricom’s callback.",
  "Complete or cancel the simulated prompt in the sandbox test flow, then verify the final status and exact provider response in Admin → Payment Verification.",
];

export default function PaymentTestGuide() {
  return (
    <main className="container mx-auto max-w-3xl space-y-6 px-4 py-8 sm:py-12">
      <header className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-medium text-accent"><ClipboardList className="h-4 w-4" /> M‑Pesa testing</p>
        <h1 className="text-3xl font-bold">Sandbox test guide</h1>
        <p className="max-w-2xl text-muted-foreground">Use this checklist to confirm the STK Push and payment confirmation flow without charging a real customer.</p>
      </header>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><ShieldCheck className="h-5 w-5 text-accent" /> Before you test</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>Sandbox must be selected for M‑Pesa, and the Safaricom sandbox key, secret, and passkey must all belong to the same sandbox app. The sandbox shortcode is selected automatically by the payment service.</p>
          <p>Use a sandbox test phone number from your Safaricom developer account. Sandbox prompts are simulated and do not move real funds.</p>
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-foreground">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>Do not enter live customer credentials or use a real payment while the sandbox is selected. Never share consumer secrets in chat or in the browser.</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><CreditCard className="h-5 w-5 text-accent" /> Run the test</CardTitle></CardHeader>
        <CardContent>
          <ol className="space-y-4">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 font-semibold text-accent">{index + 1}</span>
                <span className="pt-1 text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><CheckCircle2 className="h-5 w-5 text-accent" /> What to confirm</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p><strong className="text-foreground">Prompt received:</strong> the page shows “An STK Push has been sent to your phone. Please enter your M‑Pesa PIN to complete the transaction.”</p>
          <p><strong className="text-foreground">Completed:</strong> the callback marks the order paid and the status page confirms success.</p>
          <p><strong className="text-foreground">Declined or cancelled:</strong> the status page shows the exact Safaricom reason; administrators can review the result code and response in Payment Verification.</p>
          <p><strong className="text-foreground">Timeout:</strong> status stays uncertain until checked; verify before retrying to avoid duplicate prompts.</p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link to="/order"><Button>Start a test order</Button></Link>
        <Link to="/admin/payments"><Button variant="outline">Payment verification <ExternalLink className="ml-2 h-4 w-4" /></Button></Link>
      </div>
    </main>
  );
}