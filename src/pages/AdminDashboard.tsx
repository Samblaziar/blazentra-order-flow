import { useState, useEffect } from 'react';
import { OrderCard } from '@/components/OrderCard';
import { StatusBadge } from '@/components/StatusBadge';
import { getAllOrders, updateOrderStatus } from '@/lib/orderStore';
import { Order, OrderStatus, statusLabels } from '@/types/order';
import { LayoutDashboard, Package, Clock, CheckCircle, Truck } from 'lucide-react';
import { toast } from 'sonner';

const statusFilters: { status: OrderStatus | 'all'; label: string; icon: React.ElementType }[] = [
  { status: 'all', label: 'All Orders', icon: LayoutDashboard },
  { status: 'pending', label: 'Pending', icon: Clock },
  { status: 'preparing', label: 'Preparing', icon: Package },
  { status: 'ready', label: 'Ready', icon: Package },
  { status: 'onway', label: 'On the Way', icon: Truck },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle },
];

const AdminDashboard = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = () => {
    setOrders(getAllOrders());
  };

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    const updatedOrder = updateOrderStatus(orderId, newStatus);
    if (updatedOrder) {
      loadOrders();
      toast.success(`Order ${orderId} updated to ${statusLabels[newStatus]}`);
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

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 gradient-hero rounded-xl flex items-center justify-center shadow-glow">
              <LayoutDashboard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Admin Dashboard</h1>
              <p className="text-muted-foreground text-sm">Manage and track all orders</p>
            </div>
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
                  ? 'bg-primary text-primary-foreground shadow-glow'
                  : 'bg-card shadow-elevated hover:shadow-elevated-lg'
              }`}
            >
              <Icon className={`w-6 h-6 mb-2 ${filter === status ? 'text-white' : 'text-primary'}`} />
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
                order={order}
                showActions
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
