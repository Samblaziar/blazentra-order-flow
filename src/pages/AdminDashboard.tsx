import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OrderCard } from '@/components/OrderCard';
import { supabase } from '@/integrations/supabase/client';
import { OrderStatus, statusLabels } from '@/types/order';
import { LayoutDashboard, Package, Clock, CheckCircle, Truck, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import blazentraLogo from '@/assets/blazentra-logo.png';

interface DbOrder {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  location: string;
  category: string;
  items: { name: string; quantity: number; price: number }[];
  delivery_instructions: string | null;
  status: string;
  payment_status: string;
  total_amount: number;
  created_at: string;
  updated_at: string;
  mpesa_transaction_code: string | null;
}

const statusFilters: { status: OrderStatus | 'all'; label: string; icon: React.ElementType }[] = [
  { status: 'all', label: 'All Orders', icon: LayoutDashboard },
  { status: 'pending', label: 'Pending', icon: Clock },
  { status: 'preparing', label: 'Preparing', icon: Package },
  { status: 'ready', label: 'Ready', icon: Package },
  { status: 'onway', label: 'On the Way', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('orders-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders' },
        () => {
          loadOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } else {
      setOrders((data || []) as unknown as DbOrder[]);
    }
    setLoading(false);
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    // Find the order to get customer phone
    const order = orders.find(o => o.id === orderId);
    
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId);

    if (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order status');
    } else {
      toast.success(`Order updated to ${statusLabels[newStatus]}`);
      loadOrders();

      // Send SMS notification to customer
      if (order) {
        const statusMessages: Record<OrderStatus, string> = {
          pending: 'Your order has been received and is pending.',
          preparing: 'Great news! Your order is now being prepared.',
          ready: 'Your order is ready for delivery!',
          onway: 'Your order is on the way! Expect delivery soon.',
          delivered: 'Your order has been delivered. Thank you for choosing BLAZENTRA!',
        };

        try {
          await supabase.functions.invoke('send-sms', {
            body: {
              to: order.phone,
              message: `BLAZENTRA Order ${order.order_number}: ${statusMessages[newStatus]}`,
              orderId: order.id,
              type: 'status_update',
            },
          });
          console.log('SMS notification sent');
        } catch (smsError) {
          console.error('Failed to send SMS:', smsError);
          // Don't show error to admin, SMS is secondary
        }
      }
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  const orderCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => o.status === 'preparing').length,
    ready: orders.filter(o => o.status === 'ready').length,
    onway: orders.filter(o => o.status === 'onway').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
  };

  // Transform DB order to component format
  const transformOrder = (dbOrder: DbOrder) => ({
    id: dbOrder.order_number || dbOrder.id,
    dbId: dbOrder.id,
    customerName: dbOrder.customer_name,
    phone: dbOrder.phone,
    location: dbOrder.location,
    category: dbOrder.category as any,
    items: dbOrder.items,
    deliveryInstructions: dbOrder.delivery_instructions || undefined,
    status: dbOrder.status as OrderStatus,
    paymentStatus: dbOrder.payment_status,
    totalAmount: dbOrder.total_amount,
    createdAt: new Date(dbOrder.created_at),
    updatedAt: new Date(dbOrder.updated_at),
    mpesaTransactionCode: dbOrder.mpesa_transaction_code,
  });

  if (loading) {
    return (
      <div className="min-h-screen py-8 bg-secondary/30 flex items-center justify-center">
        <div className="text-center">
          <Package className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg">
                <img src={blazentraLogo} alt="BLAZENTRA" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground text-sm">Manage and track all orders</p>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate('/admin/manage')}>
              <Settings className="w-4 h-4 mr-2" />
              Manage Users
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statusFilters.map(({ status, label, icon: Icon }) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`p-4 rounded-2xl transition-all ${
                filter === status
                  ? 'gradient-accent text-white glow-green'
                  : 'bg-card shadow-elevated hover:shadow-elevated-lg'
              }`}
            >
              <Icon className={`w-6 h-6 mb-2 ${filter === status ? 'text-white' : 'text-accent'}`} />
              <div className={`text-2xl font-bold ${filter === status ? 'text-white' : 'text-foreground'}`}>
                {orderCounts[status]}
              </div>
              <div className={`text-xs ${filter === status ? 'text-white/80' : 'text-muted-foreground'}`}>
                {label}
              </div>
            </button>
          ))}
        </div>

        {/* Orders Grid */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl shadow-elevated">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Orders Found</h3>
            <p className="text-muted-foreground">
              {filter === 'all' 
                ? 'No orders have been placed yet.' 
                : `No ${statusLabels[filter as OrderStatus].toLowerCase()} orders.`}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={transformOrder(order)}
                showActions
                onStatusChange={(_, newStatus) => handleStatusChange(order.id, newStatus)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
