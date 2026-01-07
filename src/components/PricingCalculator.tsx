import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ServiceCategory } from '@/types/order';
import { Calculator, MapPin, Package, Clock, Tag } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface PricingRule {
  category: string;
  base_fee: number;
  per_km_rate: number;
  per_item_rate: number;
  min_order_value: number;
  peak_rate_multiplier: number;
  peak_hours_start: number;
  peak_hours_end: number;
  evening_peak_start: number;
  evening_peak_end: number;
}

interface PricingCalculatorProps {
  category: ServiceCategory | null;
  itemCount: number;
  itemsTotal: number;
  promoDiscount?: number;
  onDeliveryFeeChange?: (fee: number) => void;
  paymentMethod?: 'mpesa' | 'delivery';
}

export const PricingCalculator = ({ 
  category, 
  itemCount, 
  itemsTotal,
  promoDiscount = 0,
  onDeliveryFeeChange,
  paymentMethod = 'mpesa'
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
      setPricingRules(data as PricingRule[]);
    }
  };

  const isPeakHour = () => {
    const hour = new Date().getHours();
    const rule = getCurrentRule();
    if (!rule) return false;
    
    const lunchPeak = hour >= rule.peak_hours_start && hour < rule.peak_hours_end;
    const eveningPeak = hour >= rule.evening_peak_start && hour < rule.evening_peak_end;
    
    return lunchPeak || eveningPeak;
  };

  const calculateDeliveryFee = () => {
    if (!category) return;
    
    const rule = pricingRules.find(r => r.category === category);
    if (!rule) return;
    
    // Base Fee
    let baseFee = rule.base_fee;
    
    // Distance Fee (Zone/Distance Cost)
    const distanceFee = distance * rule.per_km_rate;
    
    // Extra Items Fee
    const itemFee = Math.max(0, itemCount - 1) * rule.per_item_rate;
    
    // Calculate subtotal before peak adjustment
    let subtotal = baseFee + distanceFee + itemFee;
    
    // Peak Hour Adjustment
    const peakMultiplier = isPeakHour() ? rule.peak_rate_multiplier : 1;
    subtotal = subtotal * peakMultiplier;
    
    const totalFee = Math.round(subtotal);
    setDeliveryFee(totalFee);
    onDeliveryFeeChange?.(totalFee);
  };

  const getCurrentRule = (): PricingRule | null => {
    if (!category) return null;
    return pricingRules.find(r => r.category === category) || null;
  };

  const rule = getCurrentRule();
  
  // Calculate discount for Pay on Delivery (30% of delivery fee, meaning 70% charged)
  const payOnDeliveryDiscount = paymentMethod === 'delivery' ? Math.round(deliveryFee * 0.3) : 0;
  const adjustedDeliveryFee = deliveryFee - payOnDeliveryDiscount;
  const grandTotal = Math.max(0, itemsTotal + adjustedDeliveryFee - promoDiscount);

  if (!category || !rule) return null;

  return (
    <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 gradient-accent rounded-lg flex items-center justify-center">
          <Calculator className="w-4 h-4 text-white" />
        </div>
        <h3 className="font-bold">Delivery Pricing</h3>
        {isPeakHour() && (
          <span className="ml-auto text-xs bg-amber-500/20 text-amber-600 px-2 py-1 rounded-full flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Peak Hours
          </span>
        )}
      </div>
      
      {/* Distance Input */}
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <MapPin className="w-4 h-4" />
          Estimated Distance (km)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="range"
            value={distance}
            onChange={(e) => setDistance(Number(e.target.value))}
            min={1}
            max={50}
            className="flex-1 h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-accent"
          />
          <Input
            type="number"
            value={distance}
            onChange={(e) => setDistance(Math.max(1, Math.min(50, Number(e.target.value))))}
            min={1}
            max={50}
            className="w-20 text-center"
          />
        </div>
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
        {isPeakHour() && rule.peak_rate_multiplier > 1 && (
          <div className="flex justify-between py-2 border-b border-border/50 text-amber-600">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Peak Hour (+{((rule.peak_rate_multiplier - 1) * 100).toFixed(0)}%)
            </span>
            <span className="font-medium">
              +Ksh {Math.round((rule.base_fee + distance * rule.per_km_rate + Math.max(0, itemCount - 1) * rule.per_item_rate) * (rule.peak_rate_multiplier - 1))}
            </span>
          </div>
        )}
        {payOnDeliveryDiscount > 0 && (
          <div className="flex justify-between py-2 border-b border-border/50 text-green-600">
            <span className="flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Pay on Delivery Discount (30% off delivery)
            </span>
            <span className="font-medium">-Ksh {payOnDeliveryDiscount}</span>
          </div>
        )}
        {promoDiscount > 0 && (
          <div className="flex justify-between py-2 border-b border-border/50 text-green-600">
            <span className="flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Promo Discount
            </span>
            <span className="font-medium">-Ksh {promoDiscount}</span>
          </div>
        )}
        <div className="flex justify-between py-2 text-accent font-bold">
          <span>Delivery Fee</span>
          <span>Ksh {adjustedDeliveryFee}</span>
        </div>
      </div>
      
      {/* Grand Total */}
      <div className="bg-card rounded-xl p-4 text-center">
        <div className="text-sm text-muted-foreground mb-1">Order Total</div>
        <div className="text-2xl font-bold text-foreground">Ksh {itemsTotal.toLocaleString()}</div>
        <div className="text-sm text-muted-foreground mt-2">+ Delivery Fee</div>
        <div className="text-lg font-bold text-accent">Ksh {adjustedDeliveryFee}</div>
        {promoDiscount > 0 && (
          <>
            <div className="text-sm text-green-600 mt-2">- Promo Discount</div>
            <div className="text-lg font-bold text-green-600">Ksh {promoDiscount}</div>
          </>
        )}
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