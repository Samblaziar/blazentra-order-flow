import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OrderCard } from '@/components/OrderCard';
import { supabase } from '@/integrations/supabase/client';
import { OrderStatus, statusLabels } from '@/types/order';
import { 
  LayoutDashboard, Package, Clock, CheckCircle, Truck, Settings, 
  CheckSquare, Square, ArrowRight, DollarSign, Image, Store, Users,
  CreditCard, Tag, MapPin, Bike, MessageCircle, Activity, Archive, Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import blazentraLogo from '@/assets/blazentra-logo.png';
import { AdminNotifications } from '@/components/AdminNotifications';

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
  is_archived?: boolean;
}

const statusFilters: { status: OrderStatus | 'all' | 'archived'; label: string; icon: React.ElementType }[] = [
  { status: 'all', label: 'Active Orders', icon: LayoutDashboard },
  { status: 'pending', label: 'Pending', icon: Clock },
  { status: 'preparing', label: 'Preparing', icon: Package },
  { status: 'ready', label: 'Ready', icon: Package },
  { status: 'onway', label: 'On the Way', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle },
  { status: 'archived', label: 'Archived', icon: Archive },
];

const statuses: OrderStatus[] = ['pending', 'preparing', 'ready', 'onway', 'delivered'];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all' | 'archived'>('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [bulkMode, setBulkMode] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdminAndLoad();
  }, []);

  const checkAdminAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user) {
      navigate('/auth');
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .eq('role', 'admin');

    if (!roles || roles.length === 0) {
      toast.error('Access denied. Admin only.');
      navigate('/');
      return;
    }

    setIsAdmin(true);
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
  };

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

  // Bulk actions
  const toggleSelectOrder = (orderId: string) => {
    const newSelected = new Set(selectedOrders);
    if (newSelected.has(orderId)) {
      newSelected.delete(orderId);
    } else {
      newSelected.add(orderId);
    }
    setSelectedOrders(newSelected);
  };

  const selectAllFiltered = () => {
    const allIds = new Set(filteredOrders.map(o => o.id));
    setSelectedOrders(allIds);
  };

  const clearSelection = () => {
    setSelectedOrders(new Set());
    setBulkMode(false);
  };

  const bulkUpdateStatus = async (newStatus: OrderStatus) => {
    if (selectedOrders.size === 0) {
      toast.error('No orders selected');
      return;
    }

    const orderIds = Array.from(selectedOrders);
    
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .in('id', orderIds);

    if (error) {
      console.error('Bulk update error:', error);
      toast.error('Failed to update orders');
    } else {
      toast.success(`${orderIds.length} orders updated to ${statusLabels[newStatus]}`);
      
      // Send SMS notifications for each order
      const selectedOrderDetails = orders.filter(o => selectedOrders.has(o.id));
      const statusMessages: Record<OrderStatus, string> = {
        pending: 'Your order has been received and is pending.',
        preparing: 'Great news! Your order is now being prepared.',
        ready: 'Your order is ready for delivery!',
        onway: 'Your order is on the way! Expect delivery soon.',
        delivered: 'Your order has been delivered. Thank you for choosing BLAZENTRA!',
      };

      for (const order of selectedOrderDetails) {
        try {
          await supabase.functions.invoke('send-sms', {
            body: {
              to: order.phone,
              message: `BLAZENTRA Order ${order.order_number}: ${statusMessages[newStatus]}`,
              orderId: order.id,
              type: 'status_update',
            },
          });
        } catch (smsError) {
          console.error('Failed to send SMS:', smsError);
        }
      }

      loadOrders();
      clearSelection();
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders.filter(o => !o.is_archived)
    : filter === 'archived'
    ? orders.filter(o => o.is_archived)
    : orders.filter(order => order.status === filter && !order.is_archived);

  const orderCounts = {
    all: orders.filter(o => !o.is_archived).length,
    pending: orders.filter(o => o.status === 'pending' && !o.is_archived).length,
    preparing: orders.filter(o => o.status === 'preparing' && !o.is_archived).length,
    ready: orders.filter(o => o.status === 'ready' && !o.is_archived).length,
    onway: orders.filter(o => o.status === 'onway' && !o.is_archived).length,
    delivered: orders.filter(o => o.status === 'delivered' && !o.is_archived).length,
    archived: orders.filter(o => o.is_archived).length,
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

  if (loading || !isAdmin) {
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
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden shadow-lg">
                <img src={blazentraLogo} alt="BLAZENTRA" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground text-sm">Manage and track all orders</p>
              </div>
              <AdminNotifications />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/pricing')}>
                <DollarSign className="w-4 h-4 mr-1" />
                Pricing
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/categories')}>
                <Image className="w-4 h-4 mr-1" />
                Categories
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/vendors')}>
                <Store className="w-4 h-4 mr-1" />
                Vendors
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/deliveries')}>
                <MapPin className="w-4 h-4 mr-1" />
                Deliveries
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/promos')}>
                <Tag className="w-4 h-4 mr-1" />
                Promos
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/payments')}>
                <CreditCard className="w-4 h-4 mr-1" />
                Payments
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/messages')}>
                <MessageCircle className="w-4 h-4 mr-1" />
                Messages
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/activity')}>
                <Activity className="w-4 h-4 mr-1" />
                Activity
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/rider')}>
                <Bike className="w-4 h-4 mr-1" />
                Riders
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/manage')}>
                <Users className="w-4 h-4 mr-1" />
                Users
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/trusted')}>
                <Shield className="w-4 h-4 mr-1" />
                Trusted
              </Button>
            </div>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        <div className="bg-card rounded-2xl p-4 shadow-elevated mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant={bulkMode ? "accent" : "outline"}
                onClick={() => {
                  setBulkMode(!bulkMode);
                  if (bulkMode) clearSelection();
                }}
              >
                <CheckSquare className="w-4 h-4 mr-2" />
                {bulkMode ? 'Cancel Selection' : 'Bulk Actions'}
              </Button>
              
              {bulkMode && (
                <>
                  <Button variant="outline" size="sm" onClick={selectAllFiltered}>
                    Select All ({filteredOrders.length})
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    {selectedOrders.size} selected
                  </span>
                </>
              )}
            </div>
            
            {bulkMode && selectedOrders.size > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-muted-foreground mr-2">Move to:</span>
                {statuses.map((status) => (
                  <Button
                    key={status}
                    variant="outline"
                    size="sm"
                    onClick={() => bulkUpdateStatus(status)}
                    className="text-xs"
                  >
                    <ArrowRight className="w-3 h-3 mr-1" />
                    {status === 'onway' ? 'On Way' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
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
                {orderCounts[status as keyof typeof orderCounts]}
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
              <div key={order.id} className="relative">
                {/* Selection Checkbox for Bulk Mode */}
                {bulkMode && (
                  <button
                    onClick={() => toggleSelectOrder(order.id)}
                    className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                      selectedOrders.has(order.id)
                        ? 'gradient-accent text-white'
                        : 'bg-background/80 backdrop-blur border border-border hover:bg-accent/10'
                    }`}
                  >
                    {selectedOrders.has(order.id) ? (
                      <CheckSquare className="w-5 h-5" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                )}
                <OrderCard
                  order={transformOrder(order)}
                  showActions={!bulkMode}
                  onStatusChange={(_, newStatus) => handleStatusChange(order.id, newStatus)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
