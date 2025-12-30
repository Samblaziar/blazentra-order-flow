import { ServiceCategory, categoryLabels } from '@/types/order';
import { 
  Utensils, 
  Shirt, 
  ShoppingCart, 
  WashingMachine, 
  Bike, 
  PartyPopper, 
  ShoppingBag 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryCardProps {
  category: ServiceCategory;
  onClick: () => void;
  selected?: boolean;
}

const categoryIcons: Record<ServiceCategory, React.ElementType> = {
  'fast-food': Utensils,
  'clothes': Shirt,
  'groceries': ShoppingCart,
  'laundry': WashingMachine,
  'delivery': Bike,
  'events': PartyPopper,
  'shopping': ShoppingBag,
};

const categoryColors: Record<ServiceCategory, string> = {
  'fast-food': 'from-orange-400 to-red-500',
  'clothes': 'from-purple-400 to-pink-500',
  'groceries': 'from-green-400 to-emerald-500',
  'laundry': 'from-blue-400 to-cyan-500',
  'delivery': 'from-yellow-400 to-orange-500',
  'events': 'from-pink-400 to-rose-500',
  'shopping': 'from-teal-400 to-green-500',
};

export function CategoryCard({ category, onClick, selected }: CategoryCardProps) {
  const Icon = categoryIcons[category];

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center p-6 rounded-2xl transition-all duration-300 group',
        selected 
          ? 'bg-primary text-primary-foreground shadow-glow scale-105' 
          : 'bg-card hover:bg-secondary shadow-elevated hover:shadow-elevated-lg hover:scale-105'
      )}
    >
      <div
        className={cn(
          'w-16 h-16 rounded-2xl flex items-center justify-center mb-3 transition-all',
          selected 
            ? 'bg-white/20' 
            : `bg-gradient-to-br ${categoryColors[category]}`
        )}
      >
        <Icon className={cn('w-8 h-8', selected ? 'text-white' : 'text-white')} />
      </div>
      <span className={cn(
        'font-semibold text-sm',
        selected ? 'text-white' : 'text-foreground'
      )}>
        {categoryLabels[category]}
      </span>
    </button>
  );
}
