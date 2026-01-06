import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Phone, Loader2, CheckCircle, XCircle, CreditCard, RefreshCw } from 'lucide-react';

interface MpesaPaymentProps {
  orderId: string;
  orderNumber: string;
  amount: number;
  phone: string;
  onPaymentComplete?: () => void;
}

type PaymentStatus = 'idle' | 'processing' | 'success' | 'failed';

export const MpesaPayment = ({ 
  orderId, 
  orderNumber, 
  amount, 
  phone: initialPhone,
  onPaymentComplete 
}: MpesaPaymentProps) => {
  const [phone, setPhone] = useState(initialPhone);
  const [status, setStatus] = useState<PaymentStatus>('idle');
  const [showManual, setShowManual] = useState(false);
  const [transactionCode, setTransactionCode] = useState('');
  const [isRetrying, setIsRetrying] = useState(false);

  const formatPhoneDisplay = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '');
    // Format as 07XX XXX XXX
    if (digits.length <= 4) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 4)} ${digits.slice(4)}`;
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(raw);
  };

  const initiatePayment = async () => {
    if (!phone || phone.length < 9) {
      toast.error('Please enter a valid M-Pesa phone number');
      return;
    }

    setStatus('processing');
    setIsRetrying(false);

    try {
      console.log('Initiating M-Pesa STK Push...', { phone, amount, orderId, orderNumber });
      
      const { data, error } = await supabase.functions.invoke('mpesa-stk-push', {
        body: { phone, amount, orderId, orderNumber },
      });

      console.log('M-Pesa Response:', { data, error });

      if (error) {
        console.error('M-Pesa invocation error:', error);
        throw new Error(error.message || 'Failed to connect to payment service');
      }

      if (data?.success) {
        toast.success('Check your phone for M-Pesa prompt', {
          description: 'Enter your M-Pesa PIN to complete payment',
          duration: 10000,
        });
        // Poll for payment status
        pollPaymentStatus();
      } else {
        const errorMsg = data?.error || 'Payment initiation failed';
        console.error('M-Pesa business error:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Failed to initiate payment. Please try again.');
      setStatus('failed');
    }
  };

  const pollPaymentStatus = async () => {
    let attempts = 0;
    const maxAttempts = 40; // 40 seconds

    const checkStatus = async () => {
      try {
        const { data: order } = await supabase
          .from('orders')
          .select('payment_status, mpesa_transaction_code')
          .eq('id', orderId)
          .maybeSingle();

        if (order?.payment_status === 'paid') {
          setStatus('success');
          toast.success('Payment successful!', {
            description: `Transaction: ${order.mpesa_transaction_code}`,
          });
          onPaymentComplete?.();
          return;
        }

        if (order?.payment_status === 'failed') {
          setStatus('failed');
          toast.error('Payment failed. Please try again.');
          return;
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 1000);
        } else {
          setStatus('idle');
          setIsRetrying(true);
          toast.info('Payment timeout. Check your phone or try again.', {
            duration: 8000,
          });
        }
      } catch (e) {
        console.error('Error polling payment status:', e);
      }
    };

    setTimeout(checkStatus, 3000); // Start checking after 3 seconds
  };

  const submitManualPayment = async () => {
    if (!transactionCode || transactionCode.length < 8) {
      toast.error('Please enter a valid M-Pesa transaction code');
      return;
    }

    try {
      const { error } = await supabase
        .from('orders')
        .update({
          payment_status: 'pending_verification',
          mpesa_transaction_code: transactionCode.toUpperCase(),
        })
        .eq('id', orderId);

      if (error) throw error;

      toast.success('Transaction code submitted for verification');
      setStatus('success');
      onPaymentComplete?.();
    } catch (error) {
      toast.error('Failed to submit transaction code');
    }
  };

  return (
    <div className="bg-card rounded-2xl p-6 shadow-elevated">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 gradient-accent rounded-xl flex items-center justify-center">
          <CreditCard className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-bold text-lg">M-Pesa Payment</h3>
          <p className="text-muted-foreground">Amount: <span className="font-bold text-accent">Ksh {amount.toLocaleString()}</span></p>
        </div>
      </div>

      {status === 'success' ? (
        <div className="text-center py-8">
          <CheckCircle className="w-20 h-20 text-accent mx-auto mb-4" />
          <p className="font-bold text-xl mb-1">Payment Successful!</p>
          <p className="text-muted-foreground">Your order is being processed.</p>
        </div>
      ) : status === 'failed' ? (
        <div className="space-y-4">
          <div className="text-center py-6">
            <XCircle className="w-16 h-16 text-destructive mx-auto mb-3" />
            <p className="font-bold text-lg">Payment Failed</p>
            <p className="text-sm text-muted-foreground">Don't worry, you can try again</p>
          </div>
          <Button onClick={() => setStatus('idle')} variant="accent" className="w-full" size="lg">
            <RefreshCw className="w-5 h-5 mr-2" />
            Try Again
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Phone Input - Improved UX */}
          <div>
            <label className="block text-sm font-medium mb-2">M-Pesa Phone Number</label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                <Phone className="w-5 h-5 text-muted-foreground" />
                <span className="text-muted-foreground font-medium">+254</span>
              </div>
              <Input
                value={formatPhoneDisplay(phone)}
                onChange={handlePhoneChange}
                placeholder="7XX XXX XXX"
                className="pl-24 h-14 text-lg font-medium tracking-wide"
                disabled={status === 'processing'}
                inputMode="numeric"
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              Enter the phone number registered with M-Pesa
            </p>
          </div>

          {/* Pay Button - Made Prominent */}
          <Button
            onClick={initiatePayment}
            variant="accent"
            size="lg"
            className="w-full h-14 text-lg font-bold shadow-lg hover:shadow-xl transition-all"
            disabled={status === 'processing' || phone.length < 9}
          >
            {status === 'processing' ? (
              <div className="flex items-center gap-3">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Waiting for M-Pesa prompt...</span>
              </div>
            ) : (
              <>
                <CreditCard className="w-6 h-6 mr-2" />
                Pay Ksh {amount.toLocaleString()} Now
              </>
            )}
          </Button>

          {isRetrying && (
            <p className="text-sm text-center text-muted-foreground">
              Didn't receive the prompt? Make sure your phone is on and has network.
            </p>
          )}

          {/* Divider */}
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-3 text-muted-foreground">or pay manually</span>
            </div>
          </div>

          {/* Manual Payment Toggle */}
          <button
            onClick={() => setShowManual(!showManual)}
            className="text-sm text-accent hover:underline w-full text-center font-medium"
          >
            {showManual ? '← Hide manual payment' : 'Pay via Lipa Na M-Pesa (Pay Bill) →'}
          </button>

          {showManual && (
            <div className="bg-secondary/50 rounded-xl p-5 space-y-4">
              <div className="text-sm space-y-3">
                <p className="font-bold text-base">Pay Bill Instructions:</p>
                <ol className="list-decimal list-inside space-y-2 text-muted-foreground">
                  <li>Go to M-Pesa on your phone</li>
                  <li>Select <span className="font-medium text-foreground">Lipa Na M-Pesa</span></li>
                  <li>Select <span className="font-medium text-foreground">Pay Bill</span></li>
                  <li>Enter details below:</li>
                </ol>
                <div className="grid grid-cols-2 gap-3 bg-background rounded-lg p-4 mt-3">
                  <span className="text-muted-foreground">Business No:</span>
                  <span className="font-mono font-bold text-lg">400200</span>
                  <span className="text-muted-foreground">Account No:</span>
                  <span className="font-mono font-bold text-lg">40062762</span>
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-bold text-lg text-accent">Ksh {amount.toLocaleString()}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Enter M-Pesa Transaction Code
                </label>
                <Input
                  value={transactionCode}
                  onChange={(e) => setTransactionCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
                  placeholder="e.g., SHK7A2B3C4"
                  className="font-mono text-lg h-12 tracking-widest"
                  maxLength={12}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  You'll receive this code via SMS after payment
                </p>
              </div>

              <Button 
                onClick={submitManualPayment} 
                className="w-full" 
                size="lg"
                disabled={transactionCode.length < 8}
              >
                Submit Transaction Code
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};