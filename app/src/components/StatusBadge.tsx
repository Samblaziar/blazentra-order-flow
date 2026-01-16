import { OrderStatus, statusLabels } from '@/types/order';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md' | 'lg';
}

const statusStyles: Record<OrderStatus, string> = {
  pending: 'gradient-status-pending',
  preparing: 'gradient-status-preparing',
  ready: 'gradient-status-ready',
  onway: 'gradient-status-onway',
  delivered: 'gradient-status-delivered',
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-semibold text-white shadow-elevated-sm',
        statusStyles[status],
        sizeClasses[size]
      )}
    >
      {statusLabels[status]}
    </span>
  );
}
