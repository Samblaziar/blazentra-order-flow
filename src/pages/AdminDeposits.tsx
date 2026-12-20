import { csvCell } from "@/lib/csv";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Download, Search, ShieldAlert, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

interface Deposit {
  id: string;
  user_id: string;
  merchant_reference: string;
  order_tracking_id: string | null;
  amount: number;
  currency: string;
  status: string;
  provider: string;
  payment_method: string | null;
  confirmation_code: string | null;
  failure_reason: string | null;
  phone: string | null;
  raw_response: any;
  created_at: string;
}

interface LogRow {
  id: string;
  event_type: string;
  source: string | null;
  status: string | null;
  signature_valid: boolean | null;
  ip_address: string | null;
  raw_payload: any;
  created_at: string;
}

const statusColor: Record<string, string> = {
  COMPLETED: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  PENDING: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  FAILED: "bg-red-500/20 text-red-400 border-red-500/30",
  REVERSED: "bg-red-500/20 text-red-400 border-red-500/30",
  INVALID: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
};

export default function AdminDeposits() {
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [selected, setSelected] = useState<Deposit | null>(null);
  const [logs, setLogs] = useState<LogRow[]>([]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setIsAdmin(false); return; }
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin");
      setIsAdmin((roles?.length ?? 0) > 0);
    })();
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      const { data } = await supabase
        .from("wallet_deposits")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      setDeposits((data as any) || []);
      setLoading(false);
    })();
  }, [isAdmin]);

  useEffect(() => {
    if (!selected) { setLogs([]); return; }
    (async () => {
      const { data } = await supabase
        .from("wallet_deposit_logs")
        .select("*")
        .eq("deposit_id", selected.id)
        .order("created_at", { ascending: false });
      setLogs((data as any) || []);
    })();
  }, [selected]);

  const filtered = useMemo(() => {
    return deposits.filter((d) => {
      if (statusFilter !== "ALL" && d.status !== statusFilter) return false;
      if (!search) return true;
      const s = search.toLowerCase();
      return (
        d.merchant_reference?.toLowerCase().includes(s) ||
        d.order_tracking_id?.toLowerCase().includes(s) ||
        d.confirmation_code?.toLowerCase().includes(s) ||
        d.phone?.toLowerCase().includes(s) ||
        d.user_id?.toLowerCase().includes(s)
      );
    });
  }, [deposits, search, statusFilter]);

  const stats = useMemo(() => {
    const sumIf = (s: string) => deposits.filter((d) => d.status === s).reduce((a, b) => a + Number(b.amount || 0), 0);
    return {
      total: deposits.reduce((a, b) => a + Number(b.amount || 0), 0),
      completed: sumIf("COMPLETED"),
      pending: deposits.filter((d) => d.status === "PENDING").length,
      failed: deposits.filter((d) => ["FAILED", "REVERSED", "INVALID"].includes(d.status)).length,
      countCompleted: deposits.filter((d) => d.status === "COMPLETED").length,
    };
  }, [deposits]);

  const exportCsv = () => {
    const rows = [
      ["id", "created_at", "user_id", "merchant_reference", "order_tracking_id", "amount", "currency", "status", "method", "confirmation", "phone", "failure_reason"],
      ...filtered.map((d) => [
        d.id, d.created_at, d.user_id, d.merchant_reference, d.order_tracking_id || "",
        d.amount, d.currency, d.status, d.payment_method || "", d.confirmation_code || "",
        d.phone || "", d.failure_reason || "",
      ]),
    ];
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `deposits-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (isAdmin === null) return <div className="p-8 text-center text-muted-foreground">Loading…</div>;
  if (!isAdmin) {
    return (
      <div className="p-8 max-w-md mx-auto text-center space-y-3">
        <ShieldAlert className="mx-auto text-red-500" size={48} />
        <h1 className="text-xl font-bold">Admins only</h1>
        <p className="text-sm text-muted-foreground">You need administrator privileges to view this page.</p>
        <Link to="/"><Button variant="outline">Go home</Button></Link>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <Link to="/admin" className="text-xs text-muted-foreground inline-flex items-center gap-1"><ArrowLeft size={12} /> Admin</Link>
          <h1 className="text-2xl font-bold">Wallet Deposits</h1>
        </div>
        <Button onClick={exportCsv} variant="outline" size="sm"><Download size={14} className="mr-1" /> Export CSV</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard title="Total deposited" value={`KES ${stats.completed.toLocaleString()}`} sub={`${stats.countCompleted} completed`} />
        <StatCard title="All submitted" value={`KES ${stats.total.toLocaleString()}`} sub={`${deposits.length} total`} />
        <StatCard title="Pending" value={String(stats.pending)} sub="awaiting confirmation" />
        <StatCard title="Failed / reversed" value={String(stats.failed)} sub="need attention" />
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row gap-2 md:items-center justify-between">
            <CardTitle className="text-base">Transactions</CardTitle>
            <div className="flex gap-2">
              <div className="relative">
                <Search size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Reference, phone, user id…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8 h-9 w-64" />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 rounded-md border bg-background px-2 text-sm">
                {["ALL", "PENDING", "COMPLETED", "FAILED", "REVERSED", "INVALID"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground text-sm">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">No transactions found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-muted-foreground border-b">
                  <tr>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Reference</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">Method</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Confirmation</th>
                    <th className="py-2 pr-3">User</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr key={d.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-2 pr-3 whitespace-nowrap">{new Date(d.created_at).toLocaleString()}</td>
                      <td className="py-2 pr-3 font-mono text-xs">{d.merchant_reference}</td>
                      <td className="py-2 pr-3 tabular-nums">{d.currency} {Number(d.amount).toLocaleString()}</td>
                      <td className="py-2 pr-3">{d.payment_method || "—"}</td>
                      <td className="py-2 pr-3">
                        <Badge variant="outline" className={statusColor[d.status] || ""}>{d.status}</Badge>
                      </td>
                      <td className="py-2 pr-3 font-mono text-xs">{d.confirmation_code || "—"}</td>
                      <td className="py-2 pr-3 font-mono text-xs">{d.user_id.slice(0, 8)}…</td>
                      <td className="py-2"><Button size="sm" variant="ghost" onClick={() => setSelected(d)}>View</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Deposit details</DialogTitle></DialogHeader>
          {selected && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <Info label="Status" value={<Badge variant="outline" className={statusColor[selected.status]}>{selected.status}</Badge>} />
                <Info label="Amount" value={`${selected.currency} ${Number(selected.amount).toLocaleString()}`} />
                <Info label="Merchant ref" value={selected.merchant_reference} mono />
                <Info label="Tracking ID" value={selected.order_tracking_id || "—"} mono />
                <Info label="Method" value={selected.payment_method || "—"} />
                <Info label="Confirmation" value={selected.confirmation_code || "—"} mono />
                <Info label="Phone" value={selected.phone || "—"} />
                <Info label="User" value={selected.user_id} mono />
              </div>
              {selected.failure_reason && (
                <div className="rounded-md border border-red-500/30 bg-red-500/10 p-3 text-red-400">
                  <div className="font-semibold mb-1">Failure reason</div>
                  {selected.failure_reason}
                </div>
              )}
              <div>
                <div className="font-semibold mb-2">Pesapal raw response</div>
                <pre className="bg-muted rounded-md p-3 text-xs overflow-x-auto max-h-60">{JSON.stringify(selected.raw_response, null, 2)}</pre>
              </div>
              <div>
                <div className="font-semibold mb-2">IPN / callback logs ({logs.length})</div>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {logs.map((l) => (
                    <div key={l.id} className="rounded-md border p-2 text-xs">
                      <div className="flex justify-between mb-1">
                        <span><Badge variant="outline" className="mr-1">{l.event_type}</Badge>{l.source}</span>
                        <span className="text-muted-foreground">{new Date(l.created_at).toLocaleString()}</span>
                      </div>
                      <div className="flex gap-2 mb-1">
                        <Badge variant="outline" className={statusColor[l.status || ""] || ""}>{l.status}</Badge>
                        <Badge variant="outline" className={l.signature_valid ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}>
                          sig {l.signature_valid ? "ok" : "unverified"}
                        </Badge>
                        {l.ip_address && <span className="text-muted-foreground">{l.ip_address}</span>}
                      </div>
                      <pre className="bg-muted rounded p-2 overflow-x-auto">{JSON.stringify(l.raw_payload, null, 2)}</pre>
                    </div>
                  ))}
                  {logs.length === 0 && <div className="text-muted-foreground text-xs">No IPN events recorded yet.</div>}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ title, value, sub }: { title: string; value: string; sub: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="text-xs text-muted-foreground">{title}</div>
        <div className="text-2xl font-bold mt-1 tabular-nums">{value}</div>
        <div className="text-xs text-muted-foreground mt-1">{sub}</div>
      </CardContent>
    </Card>
  );
}

function Info({ label, value, mono }: { label: string; value: React.ReactNode; mono?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={mono ? "font-mono text-xs break-all" : ""}>{value}</div>
    </div>
  );
}
