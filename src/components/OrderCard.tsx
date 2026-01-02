import { categoryLabels, OrderStatus } from '@/types/order';
import { StatusBadge } from './StatusBadge';
import { MapPin, Phone, Clock, ShoppingBag, CreditCard } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: string;
  dbId?: string;
  customerName: string;
  phone: string;
  location: string;
  category: string;
  items: OrderItem[];
  deliveryInstructions?: string;
  status: OrderStatus;
  paymentStatus?: string;
  totalAmount: number;
  createdAt: Date;
  updatedAt?: Date;
  mpesaTransactionCode?: string | null;
}

interface OrderCardProps {
  order: Order;
  showActions?: boolean;
  onStatusChange?: (orderId: string, status: OrderStatus) => void;
}

export function OrderCard({ order, showActions, onStatusChange }: OrderCardProps) {
  const statuses: OrderStatus[] = ['pending', 'preparing', 'ready', 'onway', 'delivered'];

  const getCategoryLabel = (category: string) => {
    return categoryLabels[category as keyof typeof categoryLabels] || category;
  };

  return (
    <div className="bg-card rounded-2xl p-6 shadow-elevated card-elevated border border-border/50">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
              {order.id}
            </span>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
              {getCategoryLabel(order.category)}
            </span>
            {order.paymentStatus && (
              <span className={`text-xs px-2 py-0.5 rounded-full flex items-center gap-1 ${
                order.paymentStatus === 'paid' 
                  ? 'bg-green-500/10 text-green-600' 
                  : 'bg-yellow-500/10 text-yellow-600'
              }`}>
                <CreditCard className="w-3 h-3" />
                {order.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
              </span>
            )}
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

      {/* M-Pesa Transaction Code */}
      {order.mpesaTransactionCode && (
        <div className="bg-green-500/10 rounded-lg p-3 mb-4 flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-green-600" />
          <span className="text-sm text-green-700 font-medium">
            M-Pesa: {order.mpesaTransactionCode}
          </span>
        </div>
      )}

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
        <div className="pt-4 border-t border-border space-y-3">
          {/* Quick Progress Button */}
          {order.status !== 'delivered' && (
            <button
              onClick={() => {
                const nextStatus = statuses[statuses.indexOf(order.status) + 1];
                if (nextStatus) onStatusChange(order.dbId || order.id, nextStatus);
              }}
              className="w-full py-3 px-4 rounded-xl font-semibold text-sm gradient-accent text-white hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              <span>→</span>
              Move to: {(() => {
                const next = statuses[statuses.indexOf(order.status) + 1];
                return next === 'onway' ? 'On the Way' : next ? next.charAt(0).toUpperCase() + next.slice(1) : '';
              })()}
            </button>
          )}
          
          {/* All Status Buttons */}
          <div className="flex flex-wrap gap-2">
            {statuses.map((status, index) => {
              const isCompleted = statuses.indexOf(order.status) >= index;
              const isCurrent = order.status === status;
              
              return (
                <button
                  key={status}
                  onClick={() => onStatusChange(order.dbId || order.id, status)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${
                    isCurrent
                      ? 'bg-primary text-primary-foreground shadow-md ring-2 ring-primary/30'
                      : isCompleted
                      ? 'bg-green-500/20 text-green-700 hover:bg-green-500/30'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${
                    isCurrent ? 'bg-white' : isCompleted ? 'bg-green-500' : 'bg-muted-foreground/50'
                  }`} />
                  {status === 'onway' ? 'On Way' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
