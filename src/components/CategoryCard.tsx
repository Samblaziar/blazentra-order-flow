import { ServiceCategory, categoryLabels } from '@/types/order';
import { cn } from '@/lib/utils';

// Import category images
import fastFoodImg from '@/assets/categories/fast-food.jpg';
import groceriesImg from '@/assets/categories/groceries.jpg';
import clothesImg from '@/assets/categories/clothes.jpg';
import laundryImg from '@/assets/categories/laundry.jpg';
import deliveryImg from '@/assets/categories/delivery.jpg';
import eventsImg from '@/assets/categories/events.jpg';
import shoppingImg from '@/assets/categories/shopping.jpg';
import beautyImg from '@/assets/categories/beauty.jpg';
import electronicsImg from '@/assets/categories/electronics.jpg';
import pharmacyImg from '@/assets/categories/pharmacy.jpg';
import homeGardenImg from '@/assets/categories/home-garden.jpg';
import sportsImg from '@/assets/categories/sports.jpg';

interface CategoryCardProps {
  category: ServiceCategory;
  onClick: () => void;
  selected?: boolean;
}

const categoryImages: Record<ServiceCategory, string> = {
  'fast-food': fastFoodImg,
  'clothes': clothesImg,
  'groceries': groceriesImg,
  'laundry': laundryImg,
  'delivery': deliveryImg,
  'events': eventsImg,
  'shopping': shoppingImg,
  'beauty': beautyImg,
  'electronics': electronicsImg,
  'pharmacy': pharmacyImg,
  'home-garden': homeGardenImg,
  'sports': sportsImg,
};

export function CategoryCard({ category, onClick, selected }: CategoryCardProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex flex-col items-center justify-end p-4 rounded-2xl transition-all duration-300 group overflow-hidden h-40',
        selected 
          ? 'ring-4 ring-accent shadow-lg glow-green scale-105' 
          : 'shadow-elevated hover:shadow-elevated-lg hover:scale-105'
      )}
    >
      {/* Background Image */}
      <img
        src={categoryImages[category]}
        alt={categoryLabels[category]}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
      />
      
      {/* Gradient Overlay */}
      <div className={cn(
        "absolute inset-0 transition-opacity",
        selected 
          ? "bg-gradient-to-t from-accent/90 via-accent/50 to-transparent" 
          : "bg-gradient-to-t from-black/80 via-black/40 to-transparent"
      )} />
      
      {/* Content */}
      <div className="relative z-10 text-center">
        <span className={cn(
          'font-bold text-sm md:text-base drop-shadow-lg',
          'text-white'
        )}>
          {categoryLabels[category]}
        </span>
      </div>
      
      {/* Selected indicator */}
      {selected && (
        <div className="absolute top-2 right-2 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
          <svg className="w-4 h-4 text-accent" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>
      )}
    </button>
  );
}
