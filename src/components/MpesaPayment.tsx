import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Phone, Loader2, CheckCircle, XCircle, CreditCard } from 'lucide-react';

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

  const initiatePayment = async () => {
    if (!phone) {
      toast.error('Please enter your M-Pesa phone number');
      return;
    }

    setStatus('processing');

    try {
      const { data, error } = await supabase.functions.invoke('mpesa-stk-push', {
        body: { phone, amount, orderId, orderNumber },
      });

      if (error) throw error;

      if (data.success) {
        toast.success('Check your phone for M-Pesa prompt');
        // Poll for payment status
        pollPaymentStatus();
      } else {
        throw new Error(data.error || 'Payment initiation failed');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast.error(error.message || 'Failed to initiate payment');
      setStatus('failed');
    }
  };

  const pollPaymentStatus = async () => {
    let attempts = 0;
    const maxAttempts = 30; // 30 seconds

    const checkStatus = async () => {
      const { data: order } = await supabase
        .from('orders')
        .select('payment_status, mpesa_transaction_code')
        .eq('id', orderId)
        .maybeSingle();

      if (order?.payment_status === 'paid') {
        setStatus('success');
        toast.success('Payment successful!');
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
        toast.info('Payment timeout. Check your M-Pesa messages and try again.');
      }
    };

    setTimeout(checkStatus, 3000); // Start checking after 3 seconds
  };

  const submitManualPayment = async () => {
    if (!transactionCode) {
      toast.error('Please enter the M-Pesa transaction code');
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
        <div className="w-10 h-10 gradient-accent rounded-xl flex items-center justify-center">
          <CreditCard className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold">M-Pesa Payment</h3>
          <p className="text-sm text-muted-foreground">Pay Ksh {amount}</p>
        </div>
      </div>

      {status === 'success' ? (
        <div className="text-center py-6">
          <CheckCircle className="w-16 h-16 text-accent mx-auto mb-3" />
          <p className="font-bold text-lg">Payment Successful!</p>
          <p className="text-sm text-muted-foreground">Your order is being processed.</p>
        </div>
      ) : status === 'failed' ? (
        <div className="space-y-4">
          <div className="text-center py-4">
            <XCircle className="w-12 h-12 text-destructive mx-auto mb-2" />
            <p className="font-medium">Payment Failed</p>
          </div>
          <Button onClick={() => setStatus('idle')} className="w-full">
            Try Again
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* STK Push Option */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">M-Pesa Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="07XXXXXXXX"
                  className="pl-10"
                  disabled={status === 'processing'}
                />
              </div>
            </div>

            <Button
              onClick={initiatePayment}
              variant="accent"
              size="lg"
              className="w-full"
              disabled={status === 'processing'}
            >
              {status === 'processing' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Waiting for payment...
                </>
              ) : (
                <>Pay Ksh {amount} via M-Pesa</>
              )}
            </Button>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-2 text-muted-foreground">or pay manually</span>
            </div>
          </div>

          {/* Manual Payment Option */}
          <button
            onClick={() => setShowManual(!showManual)}
            className="text-sm text-accent hover:underline w-full text-left"
          >
            {showManual ? 'Hide manual payment' : 'Pay via Lipa Na M-Pesa (Pay Bill)'}
          </button>

          {showManual && (
            <div className="bg-secondary/50 rounded-xl p-4 space-y-3">
              <div className="text-sm space-y-2">
                <p className="font-medium">Pay Bill Details:</p>
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-muted-foreground">Business No:</span>
                  <span className="font-mono font-bold">400200</span>
                  <span className="text-muted-foreground">Account No:</span>
                  <span className="font-mono font-bold">40062762</span>
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="font-bold">Ksh {amount}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Enter M-Pesa Transaction Code
                </label>
                <Input
                  value={transactionCode}
                  onChange={(e) => setTransactionCode(e.target.value.toUpperCase())}
                  placeholder="e.g., SHK7A2B3C4"
                  className="font-mono"
                />
              </div>

              <Button onClick={submitManualPayment} className="w-full">
                Submit Transaction Code
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};