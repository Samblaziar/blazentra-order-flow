import { ServiceCategory, categoryLabels } from '@/types/order';
import { 
  Utensils, 
  Shirt, 
  ShoppingCart, 
  WashingMachine, 
  Bike, 
  PartyPopper, 
  ShoppingBag,
  Sparkles,
  Smartphone,
  Pill,
  Home,
  Dumbbell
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
  'beauty': Sparkles,
  'electronics': Smartphone,
  'pharmacy': Pill,
  'home-garden': Home,
  'sports': Dumbbell,
};

const categoryColors: Record<ServiceCategory, string> = {
  'fast-food': 'from-orange-400 to-red-500',
  'clothes': 'from-violet-400 to-purple-500',
  'groceries': 'from-emerald-400 to-green-500',
  'laundry': 'from-sky-400 to-blue-500',
  'delivery': 'from-amber-400 to-orange-500',
  'events': 'from-pink-400 to-rose-500',
  'shopping': 'from-teal-400 to-cyan-500',
  'beauty': 'from-pink-400 to-fuchsia-500',
  'electronics': 'from-slate-400 to-gray-600',
  'pharmacy': 'from-red-400 to-rose-500',
  'home-garden': 'from-lime-400 to-green-500',
  'sports': 'from-blue-400 to-indigo-500',
};

export function CategoryCard({ category, onClick, selected }: CategoryCardProps) {
  const Icon = categoryIcons[category];

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center p-6 rounded-2xl transition-all duration-300 group',
        selected 
          ? 'gradient-accent text-white shadow-lg glow-green scale-105' 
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
        <Icon className="w-8 h-8 text-white" />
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
