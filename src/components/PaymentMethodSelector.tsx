import { Button } from '@/components/ui/button';
import { CreditCard, Truck, CheckCircle } from 'lucide-react';

interface PaymentMethodSelectorProps {
  selectedMethod: 'mpesa' | 'delivery';
  onMethodChange: (method: 'mpesa' | 'delivery') => void;
}

export const PaymentMethodSelector = ({ 
  selectedMethod, 
  onMethodChange 
}: PaymentMethodSelectorProps) => {
  return (
    <div className="bg-card rounded-2xl p-6 shadow-elevated">
      <h3 className="font-bold text-lg mb-4">Payment Method</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onMethodChange('mpesa')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${
            selectedMethod === 'mpesa'
              ? 'border-accent bg-accent/10'
              : 'border-border hover:border-accent/50'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              selectedMethod === 'mpesa' ? 'gradient-accent' : 'bg-secondary'
            }`}>
              <CreditCard className={`w-5 h-5 ${selectedMethod === 'mpesa' ? 'text-white' : 'text-muted-foreground'}`} />
            </div>
            <div className="flex-1">
              <div className="font-bold">Pay Now (M-Pesa)</div>
              <div className="text-xs text-muted-foreground">Instant payment via STK push</div>
            </div>
            {selectedMethod === 'mpesa' && (
              <CheckCircle className="w-5 h-5 text-accent" />
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onMethodChange('delivery')}
          className={`p-4 rounded-xl border-2 transition-all text-left ${
            selectedMethod === 'delivery'
              ? 'border-accent bg-accent/10'
              : 'border-border hover:border-accent/50'
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              selectedMethod === 'delivery' ? 'gradient-accent' : 'bg-secondary'
            }`}>
              <Truck className={`w-5 h-5 ${selectedMethod === 'delivery' ? 'text-white' : 'text-muted-foreground'}`} />
            </div>
            <div className="flex-1">
              <div className="font-bold">Pay on Delivery</div>
              <div className="text-xs text-muted-foreground">Cash/M-Pesa when delivered</div>
            </div>
            {selectedMethod === 'delivery' && (
              <CheckCircle className="w-5 h-5 text-accent" />
            )}
          </div>
        </button>
      </div>
    </div>
  );
};
