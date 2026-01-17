import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  ArrowLeft,
  DollarSign,
  Users,
  Bike,
  Building2,
  CheckCircle,
  Clock,
  Search,
  RefreshCw,
  CreditCard,
} from 'lucide-react';

interface Distribution {
  id: string;
  order_id: string;
  mpesa_transaction_code: string | null;
  total_amount: number;
  vendor_amount: number;
  rider_amount: number;
  platform_amount: number;
  vendor_id: string | null;
  rider_id: string | null;
  vendor_paid: boolean;
  rider_paid: boolean;
  vendor_paid_at: string | null;
  rider_paid_at: string | null;
  created_at: string;
  order?: {
    order_number: string;
    customer_name: string;
    payment_status: string;
  };
  vendor?: {
    business_name: string;
    phone: string;
  };
  rider?: {
    business_name: string;
    phone: string;
  };
}

interface PaidOrder {
  id: string;
  order_number: string;
  total_amount: number;
  delivery_fee: number | null;
  vendor_id: string | null;
  customer_name: string;
  mpesa_transaction_code: string | null;
  created_at: string;
}

const PaymentDistribution = () => {
  const navigate = useNavigate();
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [paidOrders, setPaidOrders] = useState<PaidOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'distributed'>('pending');
  
  // Platform fee percentage (e.g., 10%)
  const PLATFORM_FEE_PERCENT = 10;
  const RIDER_FEE_PERCENT = 15; // 15% of total for delivery

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    
    // Load existing distributions
    const { data: distData } = await supabase
      .from('payment_distributions')
      .select(`
        *,
        order:orders(order_number, customer_name, payment_status),
        vendor:vendors!payment_distributions_vendor_id_fkey(business_name, phone),
        rider:vendors!payment_distributions_rider_id_fkey(business_name, phone)
      `)
      .order('created_at', { ascending: false });
    
    if (distData) {
      setDistributions(distData as unknown as Distribution[]);
    }
    
    // Load paid orders that don't have distributions yet
    const { data: ordersData } = await supabase
      .from('orders')
      .select('id, order_number, total_amount, delivery_fee, vendor_id, customer_name, mpesa_transaction_code, created_at')
      .eq('payment_status', 'paid')
      .order('created_at', { ascending: false });
    
    if (ordersData) {
      // Filter out orders that already have distributions
      const distributedOrderIds = distData?.map(d => d.order_id) || [];
      const pendingOrders = ordersData.filter(o => !distributedOrderIds.includes(o.id));
      setPaidOrders(pendingOrders);
    }
    
    setLoading(false);
  };

  const createDistribution = async (order: PaidOrder) => {
    // Calculate distribution amounts
    const totalAmount = order.total_amount;
    const deliveryFee = order.delivery_fee || 0;
    const productAmount = totalAmount - deliveryFee;
    
    // Platform takes percentage of product amount
    const platformAmount = Math.round(productAmount * (PLATFORM_FEE_PERCENT / 100));
    // Rider gets delivery fee + percentage of product
    const riderAmount = deliveryFee + Math.round(productAmount * (RIDER_FEE_PERCENT / 100));
    // Vendor gets the rest
    const vendorAmount = totalAmount - platformAmount - riderAmount;
    
    const { error } = await supabase
      .from('payment_distributions')
      .insert({
        order_id: order.id,
        mpesa_transaction_code: order.mpesa_transaction_code,
        total_amount: totalAmount,
        vendor_amount: vendorAmount,
        rider_amount: riderAmount,
        platform_amount: platformAmount,
        vendor_id: order.vendor_id,
      });
    
    if (error) {
      console.error('Error creating distribution:', error);
      toast.error('Failed to create distribution');
      return;
    }
    
    toast.success('Distribution created successfully');
    loadData();
  };

  const markAsPaid = async (distributionId: string, type: 'vendor' | 'rider') => {
    const updateData = type === 'vendor' 
      ? { vendor_paid: true, vendor_paid_at: new Date().toISOString() }
      : { rider_paid: true, rider_paid_at: new Date().toISOString() };
    
    const { error } = await supabase
      .from('payment_distributions')
      .update(updateData)
      .eq('id', distributionId);
    
    if (error) {
      toast.error('Failed to update payment status');
      return;
    }
    
    toast.success(`${type === 'vendor' ? 'Vendor' : 'Rider'} marked as paid`);
    loadData();
  };

  const filteredDistributions = distributions.filter(d => {
    const matchesSearch = 
      d.order?.order_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.mpesa_transaction_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.vendor?.business_name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const pendingPayments = filteredDistributions.filter(d => !d.vendor_paid || !d.rider_paid);
  const completedPayments = filteredDistributions.filter(d => d.vendor_paid && d.rider_paid);

  // Calculate totals
  const totalPlatformEarnings = distributions.reduce((sum, d) => sum + Number(d.platform_amount), 0);
  const totalVendorOwed = distributions.filter(d => !d.vendor_paid).reduce((sum, d) => sum + Number(d.vendor_amount), 0);
  const totalRiderOwed = distributions.filter(d => !d.rider_paid).reduce((sum, d) => sum + Number(d.rider_amount), 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30 py-6">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Payment Distribution</h1>
            <p className="text-muted-foreground">Manage payments to vendors and riders</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-card rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-sm text-muted-foreground">Platform Earnings</span>
            </div>
            <p className="text-2xl font-bold text-green-600">Ksh {totalPlatformEarnings.toLocaleString()}</p>
          </div>
          
          <div className="bg-card rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm text-muted-foreground">Owed to Vendors</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">Ksh {totalVendorOwed.toLocaleString()}</p>
          </div>
          
          <div className="bg-card rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/30 rounded-lg flex items-center justify-center">
                <Bike className="w-5 h-5 text-orange-600" />
              </div>
              <span className="text-sm text-muted-foreground">Owed to Riders</span>
            </div>
            <p className="text-2xl font-bold text-orange-600">Ksh {totalRiderOwed.toLocaleString()}</p>
          </div>
          
          <div className="bg-card rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-sm text-muted-foreground">Pending Orders</span>
            </div>
            <p className="text-2xl font-bold text-purple-600">{paidOrders.length}</p>
          </div>
        </div>

        {/* Pending Orders to Distribute */}
        {paidOrders.length > 0 && (
          <div className="bg-card rounded-2xl p-6 shadow-elevated mb-6">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-accent" />
              Paid Orders Awaiting Distribution
            </h2>
            <div className="space-y-3">
              {paidOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl">
                  <div>
                    <p className="font-medium">{order.order_number}</p>
                    <p className="text-sm text-muted-foreground">{order.customer_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {order.mpesa_transaction_code && `MPESA: ${order.mpesa_transaction_code}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">Ksh {order.total_amount.toLocaleString()}</p>
                    <Button 
                      size="sm" 
                      onClick={() => createDistribution(order)}
                      className="mt-2"
                    >
                      <DollarSign className="w-4 h-4 mr-1" />
                      Distribute
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search and Tabs */}
        <div className="bg-card rounded-2xl p-6 shadow-elevated">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by order number, transaction code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={activeTab === 'pending' ? 'default' : 'outline'}
                onClick={() => setActiveTab('pending')}
              >
                Pending ({pendingPayments.length})
              </Button>
              <Button
                variant={activeTab === 'distributed' ? 'default' : 'outline'}
                onClick={() => setActiveTab('distributed')}
              >
                Completed ({completedPayments.length})
              </Button>
            </div>
          </div>

          {/* Distributions List */}
          <div className="space-y-4">
            {(activeTab === 'pending' ? pendingPayments : completedPayments).length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No {activeTab} payments found
              </div>
            ) : (
              (activeTab === 'pending' ? pendingPayments : completedPayments).map((dist) => (
                <div key={dist.id} className="border rounded-xl p-4">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Order Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold">{dist.order?.order_number}</span>
                        {dist.mpesa_transaction_code && (
                          <Badge variant="outline" className="text-xs">
                            {dist.mpesa_transaction_code}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {dist.order?.customer_name} • {new Date(dist.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    
                    {/* Amounts */}
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Vendor</p>
                        <p className="font-bold text-blue-600">Ksh {Number(dist.vendor_amount).toLocaleString()}</p>
                        {dist.vendor && (
                          <p className="text-xs text-muted-foreground truncate max-w-20">{dist.vendor.business_name}</p>
                        )}
                      </div>
                      <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Rider</p>
                        <p className="font-bold text-orange-600">Ksh {Number(dist.rider_amount).toLocaleString()}</p>
                        {dist.rider && (
                          <p className="text-xs text-muted-foreground truncate max-w-20">{dist.rider.business_name}</p>
                        )}
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2">
                        <p className="text-xs text-muted-foreground">Platform</p>
                        <p className="font-bold text-green-600">Ksh {Number(dist.platform_amount).toLocaleString()}</p>
                      </div>
                    </div>
                    
                    {/* Actions */}
                    <div className="flex gap-2">
                      {!dist.vendor_paid ? (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => markAsPaid(dist.id, 'vendor')}
                          className="text-blue-600 border-blue-600"
                        >
                          <Users className="w-4 h-4 mr-1" />
                          Pay Vendor
                        </Button>
                      ) : (
                        <Badge variant="default" className="bg-blue-600">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Vendor Paid
                        </Badge>
                      )}
                      
                      {!dist.rider_paid ? (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => markAsPaid(dist.id, 'rider')}
                          className="text-orange-600 border-orange-600"
                        >
                          <Bike className="w-4 h-4 mr-1" />
                          Pay Rider
                        </Button>
                      ) : (
                        <Badge variant="default" className="bg-orange-600">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Rider Paid
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentDistribution;