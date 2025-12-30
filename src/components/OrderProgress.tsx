import { OrderStatus, statusLabels } from '@/types/order';
import { Check, Clock, ChefHat, Package, Truck, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface OrderProgressProps {
  currentStatus: OrderStatus;
}

const steps: { status: OrderStatus; icon: React.ElementType; label: string }[] = [
  { status: 'pending', icon: Clock, label: 'Order Placed' },
  { status: 'preparing', icon: ChefHat, label: 'Preparing' },
  { status: 'ready', icon: Package, label: 'Ready' },
  { status: 'onway', icon: Truck, label: 'On the Way' },
  { status: 'delivered', icon: CheckCircle, label: 'Delivered' },
];

const statusOrder: OrderStatus[] = ['pending', 'preparing', 'ready', 'onway', 'delivered'];

export function OrderProgress({ currentStatus }: OrderProgressProps) {
  const currentIndex = statusOrder.indexOf(currentStatus);

  return (
    <div className="w-full py-6">
      <div className="flex justify-between items-center relative">
        {/* Progress Line Background */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-muted rounded-full mx-8" />
        
        {/* Active Progress Line */}
        <div 
          className="absolute top-5 left-0 h-1 gradient-hero rounded-full mx-8 transition-all duration-500"
          style={{ width: `calc(${(currentIndex / (steps.length - 1)) * 100}% - 4rem)` }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const Icon = step.icon;

          return (
            <div key={step.status} className="flex flex-col items-center relative z-10">
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300',
                  isCompleted && 'gradient-hero text-white shadow-glow',
                  isCurrent && 'gradient-hero text-white shadow-glow animate-pulse-soft',
                  !isCompleted && !isCurrent && 'bg-muted text-muted-foreground'
                )}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>
              <span
                className={cn(
                  'text-xs mt-2 font-medium text-center max-w-[80px]',
                  (isCompleted || isCurrent) ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
