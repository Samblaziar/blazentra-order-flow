import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ServiceCategory } from '@/types/order';
import { Calculator, MapPin, Package } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface PricingRule {
  category: string;
  base_fee: number;
  per_km_rate: number;
  per_item_rate: number;
  min_order_value: number;
}

interface PricingCalculatorProps {
  category: ServiceCategory | null;
  itemCount: number;
  itemsTotal: number;
  onDeliveryFeeChange?: (fee: number) => void;
}

export const PricingCalculator = ({ 
  category, 
  itemCount, 
  itemsTotal,
  onDeliveryFeeChange 
}: PricingCalculatorProps) => {
  const [pricingRules, setPricingRules] = useState<PricingRule[]>([]);
  const [distance, setDistance] = useState<number>(5);
  const [deliveryFee, setDeliveryFee] = useState<number>(0);

  useEffect(() => {
    loadPricingRules();
  }, []);

  useEffect(() => {
    calculateDeliveryFee();
  }, [category, itemCount, distance, pricingRules]);

  const loadPricingRules = async () => {
    const { data } = await supabase
      .from('pricing_rules')
      .select('*')
      .eq('is_active', true);
    
    if (data) {
      setPricingRules(data);
    }
  };

  const calculateDeliveryFee = () => {
    if (!category) return;
    
    const rule = pricingRules.find(r => r.category === category);
    if (!rule) return;
    
    const baseFee = rule.base_fee;
    const distanceFee = distance * rule.per_km_rate;
    const itemFee = Math.max(0, itemCount - 1) * rule.per_item_rate;
    
    const totalFee = Math.round(baseFee + distanceFee + itemFee);
    setDeliveryFee(totalFee);
    onDeliveryFeeChange?.(totalFee);
  };

  const getCurrentRule = () => {
    if (!category) return null;
    return pricingRules.find(r => r.category === category);
  };

  const rule = getCurrentRule();
  const grandTotal = itemsTotal + deliveryFee;

  if (!category || !rule) return null;

  return (
    <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 gradient-accent rounded-lg flex items-center justify-center">
          <Calculator className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-bold">Delivery Pricing</h3>
      </div>
      
      {/* Distance Input */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <MapPin className="w-4 h-4" />
          Estimated Distance (km)
        </label>
        <Input
          type="number"
          value={distance}
          onChange={(e) => setDistance(Math.max(1, Number(e.target.value)))}
          min={1}
          max={50}
          className="w-full"
        />
      </div>
      
      {/* Fee Breakdown */}
      <div className="space-y-2 text-sm">
        <div className="flex justify-between py-2 border-b border-border/50">
          <span className="text-muted-foreground">Base Fee</span>
          <span className="font-medium">Ksh {rule.base_fee}</span>
        </div>
        <div className="flex justify-between py-2 border-b border-border/50">
          <span className="text-muted-foreground flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            Distance ({distance} km × Ksh {rule.per_km_rate})
          </span>
          <span className="font-medium">Ksh {distance * rule.per_km_rate}</span>
        </div>
        {itemCount > 1 && (
          <div className="flex justify-between py-2 border-b border-border/50">
            <span className="text-muted-foreground flex items-center gap-1">
              <Package className="w-3 h-3" />
              Extra Items ({itemCount - 1} × Ksh {rule.per_item_rate})
            </span>
            <span className="font-medium">Ksh {(itemCount - 1) * rule.per_item_rate}</span>
          </div>
        )}
        <div className="flex justify-between py-2 text-accent font-bold">
          <span>Delivery Fee</span>
          <span>Ksh {deliveryFee}</span>
        </div>
      </div>
      
      {/* Grand Total */}
      <div className="bg-card rounded-xl p-4 text-center">
        <div className="text-sm text-muted-foreground mb-1">Order Total</div>
        <div className="text-2xl font-bold text-foreground">Ksh {itemsTotal.toLocaleString()}</div>
        <div className="text-sm text-muted-foreground mt-2">+ Delivery Fee</div>
        <div className="text-lg font-bold text-accent">Ksh {deliveryFee}</div>
        <div className="border-t border-border mt-3 pt-3">
          <div className="text-xs text-muted-foreground">Grand Total</div>
          <div className="text-3xl font-black gradient-text">Ksh {grandTotal.toLocaleString()}</div>
        </div>
      </div>
      
      {rule.min_order_value > itemsTotal && (
        <div className="text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3">
          ⚠️ Minimum order value is Ksh {rule.min_order_value}
        </div>
      )}
    </div>
  );
};
