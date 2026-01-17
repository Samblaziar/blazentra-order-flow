import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface PriceInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
}

const quickPrices = [50, 100, 200, 500, 1000, 2000];

export const PriceInput = ({ value, onChange, placeholder = "Enter price" }: PriceInputProps) => {
  const [showCustom, setShowCustom] = useState(false);
  const [customValue, setCustomValue] = useState('');

  const handleQuickSelect = (price: number) => {
    onChange(price);
    setShowCustom(false);
  };

  const handleCustomSubmit = () => {
    const numValue = parseInt(customValue) || 0;
    if (numValue > 0) {
      onChange(numValue);
      setShowCustom(false);
      setCustomValue('');
    }
  };

  return (
    <div className="space-y-2">
      {/* Quick Price Buttons */}
      <div className="flex flex-wrap gap-1.5">
        {quickPrices.map((price) => (
          <button
            key={price}
            type="button"
            onClick={() => handleQuickSelect(price)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              value === price
                ? 'bg-accent text-white'
                : 'bg-secondary hover:bg-secondary/80 text-foreground'
            }`}
          >
            Ksh {price}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowCustom(!showCustom)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
            showCustom || (value > 0 && !quickPrices.includes(value))
              ? 'bg-accent text-white'
              : 'bg-secondary hover:bg-secondary/80 text-foreground'
          }`}
        >
          Custom
        </button>
      </div>

      {/* Custom Price Input */}
      {showCustom && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">Ksh</span>
            <input
              type="number"
              value={customValue}
              onChange={(e) => setCustomValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCustomSubmit()}
              placeholder="Enter amount"
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              min={1}
              autoFocus
            />
          </div>
          <Button type="button" onClick={handleCustomSubmit} variant="accent" size="sm">
            Set
          </Button>
        </div>
      )}

      {/* Display Current Value */}
      {value > 0 && !showCustom && (
        <div className="text-sm text-muted-foreground">
          Selected: <span className="font-semibold text-accent">Ksh {value.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
};
