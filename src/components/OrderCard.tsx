import { Order, categoryLabels } from '@/types/order';
import { StatusBadge } from './StatusBadge';
import { MapPin, Phone, Clock, ShoppingBag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface OrderCardProps {
  order: Order;
  showActions?: boolean;
  onStatusChange?: (orderId: string, status: Order['status']) => void;
}

export function OrderCard({ order, showActions, onStatusChange }: OrderCardProps) {
  const statuses: Order['status'][] = ['pending', 'preparing', 'ready', 'onway', 'delivered'];

  return (
    <div className="bg-card rounded-2xl p-6 shadow-elevated card-elevated border border-border/50">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              {order.id}
            </span>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
              {categoryLabels[order.category]}
            </span>
          </div>
          <h3 className="text-lg font-bold text-foreground">{order.customerName}</h3>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {/* Contact & Location */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="w-4 h-4 text-primary" />
          <span>{order.phone}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 text-primary" />
          <span>{order.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4 text-primary" />
          <span>{formatDistanceToNow(order.createdAt, { addSuffix: true })}</span>
        </div>
      </div>

      {/* Items */}
      <div className="bg-secondary/50 rounded-xl p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <ShoppingBag className="w-4 h-4 text-primary" />
          <span className="font-semibold text-sm">Order Items</span>
        </div>
        <ul className="space-y-1">
          {order.items.map((item, index) => (
            <li key={index} className="flex justify-between text-sm">
              <span className="text-foreground">
                {item.name} <span className="text-muted-foreground">×{item.quantity}</span>
              </span>
              <span className="font-medium text-foreground">Ksh {item.price * item.quantity}</span>
            </li>
          ))}
        </ul>
        <div className="border-t border-border mt-3 pt-3 flex justify-between">
          <span className="font-bold">Total</span>
          <span className="font-bold text-primary">Ksh {order.totalAmount}</span>
        </div>
      </div>

      {/* Delivery Instructions */}
      {order.deliveryInstructions && (
        <div className="text-sm text-muted-foreground italic bg-muted/50 rounded-lg p-3 mb-4">
          📝 {order.deliveryInstructions}
        </div>
      )}

      {/* Status Actions */}
      {showActions && onStatusChange && (
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
          {statuses.map((status) => (
            <button
              key={status}
              onClick={() => onStatusChange(order.id, status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                order.status === status
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1).replace('onway', 'On Way')}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
