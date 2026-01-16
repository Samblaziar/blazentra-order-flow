import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/StatusBadge';
import { OrderStatus, categoryLabels } from '@/types/order';
import { 
  Package, Search, Phone, MapPin, Calendar, 
  Clock, Star, MessageSquare, RefreshCw 
} from 'lucide-react';
import { toast } from 'sonner';

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  phone: string;
  location: string;
  category: string;
  items: { name: string; quantity: number; price: number }[];
  status: OrderStatus;
  payment_status: string;
  total_amount: number;
  created_at: string;
}

const OrderHistory = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState('');
  const [searched, setSearched] = useState(false);
  const [reviewingOrder, setReviewingOrder] = useState<string | null>(null);
  const [reviewData, setReviewData] = useState({ rating: 5, text: '' });

  const searchOrders = async () => {
    if (!phone || phone.length < 9) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    setSearched(true);

    // Format phone for search
    let searchPhone = phone.replace(/\D/g, '');
    if (searchPhone.startsWith('0')) {
      searchPhone = searchPhone;
    } else if (searchPhone.startsWith('254')) {
      searchPhone = '0' + searchPhone.slice(3);
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .or(`phone.like.%${searchPhone}%,phone.like.%${phone}%`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error searching orders:', error);
      toast.error('Failed to search orders');
    } else {
      setOrders((data || []) as unknown as Order[]);
      if (data?.length === 0) {
        toast.info('No orders found for this phone number');
      }
    }
    setLoading(false);
  };

  const submitReview = async (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    try {
      const { error } = await supabase
        .from('customer_reviews')
        .insert({
          order_id: orderId,
          customer_phone: order.phone,
          customer_name: order.customer_name,
          rating: reviewData.rating,
          review_text: reviewData.text,
        });

      if (error) throw error;

      toast.success('Thank you for your review!');
      setReviewingOrder(null);
      setReviewData({ rating: 5, text: '' });
    } catch (error: any) {
      console.error('Review error:', error);
      toast.error('Failed to submit review');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-amber-600 bg-amber-100';
      case 'pay_on_delivery': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Order History</h1>
          <p className="text-muted-foreground">Track all your past orders</p>
        </div>

        {/* Search */}
        <div className="bg-card rounded-2xl p-6 shadow-elevated mb-6">
          <label className="block text-sm font-medium mb-2">Enter your phone number</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="07XXXXXXXX"
                className="pl-10"
                inputMode="numeric"
              />
            </div>
            <Button onClick={searchOrders} disabled={loading}>
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span className="ml-2">Search</span>
            </Button>
          </div>
        </div>

        {/* Orders List */}
        {searched && (
          orders.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-2xl">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Orders Found</h3>
              <p className="text-muted-foreground">No orders found for this phone number</p>
              <Button variant="link" onClick={() => navigate('/order')} className="mt-4">
                Place a new order →
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-card rounded-2xl p-5 shadow-elevated">
                  {/* Order Header */}
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="font-bold text-lg">{order.order_number}</span>
                      <Badge className="ml-2" variant="outline">
                        {categoryLabels[order.category as keyof typeof categoryLabels] || order.category}
                      </Badge>
                    </div>
                    <StatusBadge status={order.status as OrderStatus} />
                  </div>

                  {/* Order Details */}
                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      {new Date(order.created_at).toLocaleDateString('en-KE', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      {order.location}
                    </div>
                  </div>

                  {/* Items */}
                  <div className="border-t pt-3 mb-3">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm py-1">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="text-muted-foreground">Ksh {item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>

                  {/* Total & Payment Status */}
                  <div className="flex items-center justify-between pt-3 border-t">
                    <div>
                      <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(order.payment_status)}`}>
                        {order.payment_status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Total</div>
                      <div className="font-bold text-lg text-accent">
                        Ksh {order.total_amount.toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 mt-4">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => navigate(`/track?orderId=${order.order_number}`)}
                    >
                      <Clock className="w-4 h-4 mr-1" />
                      Track Order
                    </Button>
                    {order.status === 'delivered' && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => setReviewingOrder(reviewingOrder === order.id ? null : order.id)}
                      >
                        <MessageSquare className="w-4 h-4 mr-1" />
                        {reviewingOrder === order.id ? 'Cancel' : 'Leave Review'}
                      </Button>
                    )}
                  </div>

                  {/* Review Form */}
                  {reviewingOrder === order.id && (
                    <div className="mt-4 p-4 bg-secondary/50 rounded-xl space-y-3">
                      <div>
                        <label className="block text-sm font-medium mb-2">Rating</label>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => setReviewData({ ...reviewData, rating: star })}
                              className="p-1"
                            >
                              <Star 
                                className={`w-8 h-8 ${star <= reviewData.rating 
                                  ? 'text-yellow-500 fill-yellow-500' 
                                  : 'text-gray-300'}`} 
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Your Review (Optional)</label>
                        <textarea
                          value={reviewData.text}
                          onChange={(e) => setReviewData({ ...reviewData, text: e.target.value })}
                          placeholder="Tell us about your experience..."
                          className="w-full p-3 rounded-lg border bg-background resize-none"
                          rows={3}
                        />
                      </div>
                      <Button onClick={() => submitReview(order.id)} className="w-full">
                        Submit Review
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default OrderHistory;