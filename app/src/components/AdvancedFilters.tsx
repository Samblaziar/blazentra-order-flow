import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { 
  SlidersHorizontal, X, ChevronDown, ChevronUp, 
  ArrowUpDown, Star 
} from 'lucide-react';

interface AdvancedFiltersProps {
  onFilterChange: (filters: FilterState) => void;
  maxPrice: number;
}

export interface FilterState {
  priceRange: [number, number];
  sortBy: 'newest' | 'price-low' | 'price-high' | 'popular';
  minRating: number;
  inStockOnly: boolean;
}

const AdvancedFilters = ({ onFilterChange, maxPrice }: AdvancedFiltersProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    priceRange: [0, maxPrice],
    sortBy: 'newest',
    minRating: 0,
    inStockOnly: true,
  });

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFilterChange(updated);
  };

  const resetFilters = () => {
    const defaultFilters: FilterState = {
      priceRange: [0, maxPrice],
      sortBy: 'newest',
      minRating: 0,
      inStockOnly: true,
    };
    setFilters(defaultFilters);
    onFilterChange(defaultFilters);
  };

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'popular', label: 'Most Popular' },
  ];

  return (
    <div className="bg-card rounded-xl shadow-sm border">
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 font-medium hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-accent" />
          <span>Advanced Filters</span>
        </div>
        {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
      </button>

      {/* Filters Panel */}
      {isOpen && (
        <div className="p-4 border-t space-y-6 animate-fade-in">
          {/* Sort By */}
          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4" />
              Sort By
            </label>
            <div className="grid grid-cols-2 gap-2">
              {sortOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={filters.sortBy === option.value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleFilterChange({ sortBy: option.value as FilterState['sortBy'] })}
                  className="text-xs"
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <label className="text-sm font-medium mb-2 block">
              Price Range: Ksh {filters.priceRange[0].toLocaleString()} - Ksh {filters.priceRange[1].toLocaleString()}
            </label>
            <div className="px-2">
              <Slider
                value={filters.priceRange}
                min={0}
                max={maxPrice}
                step={50}
                onValueChange={(value) => handleFilterChange({ priceRange: value as [number, number] })}
                className="my-4"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-xs text-muted-foreground">Min</label>
                <Input
                  type="number"
                  value={filters.priceRange[0]}
                  onChange={(e) => handleFilterChange({ 
                    priceRange: [parseInt(e.target.value) || 0, filters.priceRange[1]] 
                  })}
                  className="h-8 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-muted-foreground">Max</label>
                <Input
                  type="number"
                  value={filters.priceRange[1]}
                  onChange={(e) => handleFilterChange({ 
                    priceRange: [filters.priceRange[0], parseInt(e.target.value) || maxPrice] 
                  })}
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Minimum Rating */}
          <div>
            <label className="text-sm font-medium mb-2 flex items-center gap-2">
              <Star className="w-4 h-4" />
              Minimum Rating
            </label>
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4, 5].map((rating) => (
                <Button
                  key={rating}
                  variant={filters.minRating === rating ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleFilterChange({ minRating: rating })}
                  className="flex-1"
                >
                  {rating === 0 ? 'All' : `${rating}+`}
                </Button>
              ))}
            </div>
          </div>

          {/* In Stock Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">In Stock Only</span>
            <button
              onClick={() => handleFilterChange({ inStockOnly: !filters.inStockOnly })}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                filters.inStockOnly ? 'bg-accent' : 'bg-muted'
              }`}
            >
              <span
                className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  filters.inStockOnly ? 'left-7' : 'left-1'
                }`}
              />
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t">
            <Button variant="outline" size="sm" onClick={resetFilters} className="flex-1">
              <X className="w-4 h-4 mr-1" />
              Reset
            </Button>
            <Button variant="accent" size="sm" onClick={() => setIsOpen(false)} className="flex-1">
              Apply Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvancedFilters;