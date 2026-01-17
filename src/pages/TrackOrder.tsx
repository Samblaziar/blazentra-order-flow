import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { OrderCard } from '@/components/OrderCard';
import { OrderProgress } from '@/components/OrderProgress';
import { supabase } from '@/integrations/supabase/client';
import { OrderStatus } from '@/types/order';
import { Search, Package, AlertCircle, CheckCircle2, CreditCard } from 'lucide-react';
import blazentraLogo from '@/assets/blazentra-logo.png';

interface DbOrder {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  location: string;
  category: string;
  items: { name: string; quantity: number; price: number }[];
  delivery_instructions: string | null;
  status: string;
  payment_status: string;
  total_amount: number;
  created_at: string;
  updated_at: string;
  mpesa_transaction_code: string | null;
}

const TrackOrder = () => {
  const [searchParams] = useSearchParams();
  const initialOrderId = searchParams.get('orderId');
  
  const [searchType, setSearchType] = useState<'orderId' | 'phone'>('orderId');
  const [searchValue, setSearchValue] = useState(initialOrderId || '');
  const [orders, setOrders] = useState<DbOrder[]>([]);
  const [searched, setSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (initialOrderId) {
      handleSearch();
    }
  }, []);

  // Subscribe to realtime updates for found orders
  useEffect(() => {
    if (orders.length === 0) return;

    const orderIds = orders.map(o => o.id);
    const channel = supabase
      .channel('track-order-updates')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders' },
        (payload) => {
          if (orderIds.includes(payload.new.id as string)) {
            setOrders(prev => 
              prev.map(o => o.id === payload.new.id ? payload.new as DbOrder : o)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orders.length > 0 ? orders.map(o => o.id).join(',') : '']);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!searchValue.trim()) return;
    
    setIsSearching(true);
    setSearched(true);

    try {
      let query = supabase.from('orders').select('*');

      if (searchType === 'orderId') {
        // Search by order_number (BZ-XXXX format)
        query = query.ilike('order_number', `%${searchValue.toUpperCase()}%`);
      } else {
        // Search by phone number
        const normalizedPhone = searchValue.replace(/\s+/g, '').replace(/^0/, '');
        query = query.or(`phone.ilike.%${normalizedPhone}%,phone.ilike.%0${normalizedPhone}%`);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error searching orders:', error);
        setOrders([]);
      } else {
        setOrders((data || []) as unknown as DbOrder[]);
      }
    } catch (err) {
      console.error('Search error:', err);
      setOrders([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Transform DB order to component format
  const transformOrder = (dbOrder: DbOrder) => ({
    id: dbOrder.order_number || dbOrder.id,
    dbId: dbOrder.id,
    customerName: dbOrder.customer_name,
    phone: dbOrder.phone,
    location: dbOrder.location,
    category: dbOrder.category as any,
    items: dbOrder.items,
    deliveryInstructions: dbOrder.delivery_instructions || undefined,
    status: dbOrder.status as OrderStatus,
    paymentStatus: dbOrder.payment_status,
    totalAmount: dbOrder.total_amount,
    createdAt: new Date(dbOrder.created_at),
    updatedAt: new Date(dbOrder.updated_at),
    mpesaTransactionCode: dbOrder.mpesa_transaction_code,
  });

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-4 shadow-lg glow-green">
            <img src={blazentraLogo} alt="BLAZENTRA" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Track Your Order</h1>
          <p className="text-muted-foreground">
            Enter your order ID or phone number to check status
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-card rounded-2xl p-6 shadow-elevated mb-8">
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => setSearchType('orderId')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                searchType === 'orderId'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Order ID
            </button>
            <button
              type="button"
              onClick={() => setSearchType('phone')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-all ${
                searchType === 'phone'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Phone Number
            </button>
          </div>

          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={searchType === 'orderId' ? 'e.g., BZ-1001' : 'e.g., 0712345678'}
              className="flex-1"
            />
            <Button type="submit" disabled={isSearching}>
              <Search className="w-4 h-4 mr-2" />
              {isSearching ? 'Searching...' : 'Search'}
            </Button>
          </form>
        </div>

        {/* Results */}
        {searched && (
          <div className="animate-fade-in">
            {orders.length === 0 ? (
              <div className="text-center py-12 bg-card rounded-2xl shadow-elevated">
                <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Orders Found</h3>
                <p className="text-muted-foreground text-sm">
                  We couldn't find any orders matching your search.
                  <br />
                  Please check your {searchType === 'orderId' ? 'order ID' : 'phone number'} and try again.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => {
                  const transformedOrder = transformOrder(order);
                  return (
                    <div key={order.id} className="space-y-4">
                      {/* Payment Status Banner */}
                      {order.payment_status === 'paid' && (
                        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-3">
                          <CheckCircle2 className="w-6 h-6 text-green-500" />
                          <div>
                            <p className="font-semibold text-green-600">Payment Complete</p>
                            {order.mpesa_transaction_code && (
                              <p className="text-sm text-green-600/80">
                                M-Pesa Code: {order.mpesa_transaction_code}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {order.payment_status === 'pending' && (
                        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center gap-3">
                          <CreditCard className="w-6 h-6 text-yellow-600" />
                          <div>
                            <p className="font-semibold text-yellow-700">Payment Pending</p>
                            <p className="text-sm text-yellow-600/80">
                              Complete payment to process your order
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Progress Tracker */}
                      <div className="bg-card rounded-2xl p-6 shadow-elevated">
                        <h2 className="font-bold text-lg mb-2 text-center">Order Status</h2>
                        <OrderProgress currentStatus={transformedOrder.status} />
                      </div>
                      
                      {/* Order Details */}
                      <OrderCard order={transformedOrder} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Helpful Tips */}
        {!searched && (
          <div className="bg-secondary/50 rounded-2xl p-6 text-center">
            <h3 className="font-semibold mb-2">💡 Quick Tips</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>Your Order ID starts with "BZ-" (e.g., BZ-1001)</li>
              <li>You can also search using your phone number</li>
              <li>Status updates in real-time as your order progresses</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackOrder;
