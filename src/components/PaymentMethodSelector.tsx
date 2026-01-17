import { CreditCard, Truck, CheckCircle, Info } from 'lucide-react';

interface PaymentMethodSelectorProps {
  selectedMethod: 'mpesa' | 'delivery';
  onMethodChange: (method: 'mpesa' | 'delivery') => void;
  totalAmount?: number;
}

export const PaymentMethodSelector = ({ 
  selectedMethod, 
  onMethodChange,
  totalAmount = 0,
}: PaymentMethodSelectorProps) => {
  const depositAmount = Math.ceil(totalAmount * 0.7);
  const remainingAmount = totalAmount - depositAmount;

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
              <div className="text-xs text-muted-foreground">70% deposit required</div>
            </div>
            {selectedMethod === 'delivery' && (
              <CheckCircle className="w-5 h-5 text-accent" />
            )}
          </div>
        </button>
      </div>

      {/* Deposit Info for Pay on Delivery */}
      {selectedMethod === 'delivery' && totalAmount > 0 && (
        <div className="mt-4 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl border border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-amber-800 dark:text-amber-300 mb-2">
                70% Deposit Required
              </p>
              <div className="space-y-1 text-amber-700 dark:text-amber-400">
                <div className="flex justify-between">
                  <span>Deposit to pay now:</span>
                  <span className="font-bold">Ksh {depositAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Balance on delivery:</span>
                  <span className="font-medium">Ksh {remainingAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
