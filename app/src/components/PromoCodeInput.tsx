import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tag, X, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface PromoCode {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order_value: number;
  description?: string;
}

interface PromoCodeInputProps {
  orderTotal: number;
  onApplyPromo: (discount: number, code: string) => void;
  onRemovePromo: () => void;
}

export const PromoCodeInput = ({ orderTotal, onApplyPromo, onRemovePromo }: PromoCodeInputProps) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);

  const applyPromoCode = async () => {
    if (!code.trim()) {
      toast.error('Please enter a promo code');
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('code', code.toUpperCase().trim())
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        toast.error('Invalid or expired promo code');
        return;
      }

      // Check minimum order value
      if (data.min_order_value && orderTotal < data.min_order_value) {
        toast.error(`Minimum order of Ksh ${data.min_order_value} required for this promo`);
        return;
      }

      // Check max uses
      if (data.max_uses && data.current_uses >= data.max_uses) {
        toast.error('This promo code has reached its maximum uses');
        return;
      }

      // Calculate discount
      let discount = 0;
      if (data.discount_type === 'percentage') {
        discount = Math.round((orderTotal * data.discount_value) / 100);
      } else {
        discount = data.discount_value;
      }

      setAppliedPromo(data as PromoCode);
      onApplyPromo(discount, data.code);
      toast.success(`Promo code applied! You save Ksh ${discount}`);
    } catch (error: any) {
      console.error('Promo code error:', error);
      toast.error('Failed to apply promo code');
    } finally {
      setLoading(false);
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setCode('');
    onRemovePromo();
    toast.info('Promo code removed');
  };

  if (appliedPromo) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
              <Check className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-green-700 dark:text-green-400">{appliedPromo.code}</div>
              <div className="text-sm text-green-600 dark:text-green-500">
                {appliedPromo.discount_type === 'percentage'
                  ? `${appliedPromo.discount_value}% off`
                  : `Ksh ${appliedPromo.discount_value} off`}
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={removePromo}
            className="text-green-700 hover:text-green-900 hover:bg-green-100"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <Tag className="w-5 h-5 text-accent" />
        <span className="font-medium">Have a promo code?</span>
      </div>
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="Enter code"
          className="flex-1 uppercase font-mono"
          disabled={loading}
        />
        <Button onClick={applyPromoCode} disabled={loading || !code.trim()}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
        </Button>
      </div>
    </div>
  );
};