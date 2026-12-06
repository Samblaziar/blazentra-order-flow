import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  CreditCard, CheckCircle, XCircle, Clock, Search, 
  Eye, RefreshCw, Phone, User 
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Link } from 'react-router-dom';

interface PaymentOrder {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  total_amount: number;
  payment_status: string;
  payment_method: string;
  mpesa_transaction_code: string | null;
  created_at: string;
  latest_payment_error?: string | null;
  latest_payment_code?: string | null;
}

const PaymentVerification = () => {
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending_verification' | 'paid' | 'pending' | 'deposit_required' | 'deposit_paid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<PaymentOrder | null>(null);

  useEffect(() => {
    loadOrders();
  }, [filter]);

  const loadOrders = async () => {
    let query = supabase
      .from('orders')
      .select('id, order_number, customer_name, phone, total_amount, payment_status, payment_method, mpesa_transaction_code, created_at')
      .in('payment_method', ['mpesa'])
      .order('created_at', { ascending: false });

    if (filter !== 'all') {
      query = query.eq('payment_status', filter);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading orders:', error);
    } else {
      const rows = (data || []) as PaymentOrder[];
      const orderIds = rows.map((order) => order.id);
      if (orderIds.length) {
        const { data: attempts, error: attemptError } = await supabase
          .from('mpesa_payments')
          .select('order_id, result_desc, result_code, status, created_at')
          .in('order_id', orderIds)
          .order('created_at', { ascending: false });
        if (attemptError) console.error('Error loading M-Pesa response details:', attemptError);
        const latestByOrder = new Map<string, { result_desc: string | null; result_code: string | null }>();
        for (const attempt of attempts || []) {
          if (!latestByOrder.has(attempt.order_id)) latestByOrder.set(attempt.order_id, attempt);
        }
        setOrders(rows.map((order) => ({
          ...order,
          latest_payment_error: latestByOrder.get(order.id)?.result_desc || null,
          latest_payment_code: latestByOrder.get(order.id)?.result_code || null,
        })));
      } else {
        setOrders(rows);
      }
    }
    setLoading(false);
  };

  const approvePayment = async (orderId: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ payment_status: 'paid' })
      .eq('id', orderId);

    if (error) {
      toast.error('Failed to approve payment');
    } else {
      toast.success('Payment approved');
      loadOrders();
    }
  };

  const rejectPayment = async (orderId: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ payment_status: 'failed' })
      .eq('id', orderId);

    if (error) {
      toast.error('Failed to reject payment');
    } else {
      toast.success('Payment rejected');
      loadOrders();
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case 'deposit_paid':
        return <Badge className="bg-blue-100 text-blue-800">Deposit Paid</Badge>;
      case 'deposit_required':
        return <Badge className="bg-orange-100 text-orange-800">Deposit Required</Badge>;
      case 'pending_verification':
        return <Badge className="bg-amber-100 text-amber-800">Pending Verification</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
      case 'pay_on_delivery':
        return <Badge className="bg-purple-100 text-purple-800">Pay on Delivery</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const filteredOrders = orders.filter(order =>
    order.order_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    order.phone.includes(searchQuery) ||
    (order.mpesa_transaction_code?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <CreditCard className="w-12 h-12 text-accent mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading payments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Payment Verification</h1>
          <p className="text-muted-foreground">Verify and approve M-Pesa payments</p>
          <Link to="/payment-test-guide" className="mt-2 inline-flex text-sm text-accent underline underline-offset-4">Open sandbox test guide</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`p-4 rounded-xl text-center transition-all ${
              filter === 'all' ? 'gradient-accent text-white' : 'bg-card shadow-sm'
            }`}
          >
            <div className="text-2xl font-bold">{orders.length}</div>
            <div className="text-sm">All Payments</div>
          </button>
          <button
            onClick={() => setFilter('pending_verification')}
            className={`p-4 rounded-xl text-center transition-all ${
              filter === 'pending_verification' ? 'gradient-accent text-white' : 'bg-card shadow-sm'
            }`}
          >
            <div className="text-2xl font-bold">
              {orders.filter(o => o.payment_status === 'pending_verification').length}
            </div>
            <div className="text-sm">Pending Verification</div>
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`p-4 rounded-xl text-center transition-all ${
              filter === 'pending' ? 'gradient-accent text-white' : 'bg-card shadow-sm'
            }`}
          >
            <div className="text-2xl font-bold">
              {orders.filter(o => o.payment_status === 'pending').length}
            </div>
            <div className="text-sm">Awaiting Payment</div>
          </button>
          <button
            onClick={() => setFilter('paid')}
            className={`p-4 rounded-xl text-center transition-all ${
              filter === 'paid' ? 'gradient-accent text-white' : 'bg-card shadow-sm'
            }`}
          >
            <div className="text-2xl font-bold">
              {orders.filter(o => o.payment_status === 'paid').length}
            </div>
            <div className="text-sm">Approved</div>
          </button>
        </div>

        {/* Search */}
        <div className="bg-card rounded-xl p-4 shadow-sm mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search by order number, name, phone, or transaction code..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl">
            <CreditCard className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Payments Found</h3>
            <p className="text-muted-foreground">No payments match your current filters</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-card rounded-xl p-5 shadow-sm">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{order.order_number}</span>
                        {getStatusBadge(order.payment_status)}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {order.customer_name}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {order.phone}
                        </span>
                      </div>
                      {order.mpesa_transaction_code && (
                        <div className="mt-1">
                          <span className="text-xs bg-secondary px-2 py-0.5 rounded font-mono">
                            {order.mpesa_transaction_code}
                          </span>
                        </div>
                      )}
                      {order.latest_payment_error && order.payment_status !== 'paid' && (
                        <div className="mt-2 max-w-2xl rounded-md border border-destructive/30 bg-destructive/5 p-2 text-xs text-destructive">
                          <span className="font-semibold">Latest M-Pesa response{order.latest_payment_code ? ` (${order.latest_payment_code})` : ''}: </span>
                          <span className="break-words">{order.latest_payment_error}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold text-lg text-accent">
                        Ksh {order.total_amount.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(order.created_at).toLocaleString()}
                      </div>
                    </div>

                    {order.payment_status === 'pending_verification' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => approvePayment(order.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => rejectPayment(order.id)}
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setSelectedOrder(order)}>
                      <Eye className="mr-1 h-4 w-4" /> Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>M‑Pesa payment details</DialogTitle></DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 rounded-lg border p-3">
                <Detail label="Order" value={selectedOrder.order_number} />
                <Detail label="Status" value={selectedOrder.payment_status} />
                <Detail label="Amount" value={`KSh ${Number(selectedOrder.total_amount).toLocaleString()}`} />
                <Detail label="Phone" value={selectedOrder.phone} />
                <Detail label="Customer" value={selectedOrder.customer_name} />
                <Detail label="Latest result code" value={selectedOrder.latest_payment_code || '—'} />
              </div>
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                <div className="mb-1 font-semibold">Latest Safaricom response</div>
                <p className="break-words text-muted-foreground">{selectedOrder.latest_payment_error || 'No Safaricom error was recorded for the latest attempt.'}</p>
              </div>
              <p className="text-xs text-muted-foreground">Payment attempt details are recorded by the server; no payment credentials are shown here.</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PaymentVerification;

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="min-w-0"><div className="text-xs text-muted-foreground">{label}</div><div className="break-words font-medium">{value}</div></div>;
}