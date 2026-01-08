import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Truck, MapPin, Phone, User, Package, Clock, 
  CheckCircle, Navigation, AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';

interface DeliveryOrder {
  id: string;
  order_id: string;
  status: string;
  customer_phone: string;
  delivery_location: string;
  pickup_location: string;
  notes: string | null;
  assigned_at: string;
  order?: {
    order_number: string;
    customer_name: string;
    phone: string;
    location: string;
    items: { name: string; quantity: number; price: number }[];
    total_amount: number;
    category: string;
    vendor?: {
      business_name: string;
      location: string;
      phone: string;
    };
  };
}

const RiderDashboard = () => {
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  const checkAuthAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.user) {
      navigate('/auth');
      return;
    }

    // Check if user is a rider (vendor with is_rider = true) or admin
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id);

    const isAdmin = roles?.some(r => r.role === 'admin');
    
    // Check if user is a rider
    const { data: vendorData } = await supabase
      .from('vendors')
      .select('is_rider, approval_status')
      .eq('user_id', session.user.id)
      .maybeSingle();

    const isRider = vendorData?.is_rider === true && vendorData?.approval_status === 'approved';

    if (!isAdmin && !isRider) {
      toast.error('Access denied. Riders only.');
      navigate('/');
      return;
    }

    setIsAuthorized(true);
    loadAssignments();
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('rider-assignments')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'delivery_assignments' },
        () => loadAssignments()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const loadAssignments = async () => {
    const { data, error } = await supabase
      .from('delivery_assignments')
      .select(`
        *,
        order:orders(
          order_number, customer_name, phone, location, items, total_amount, category,
          vendor:vendors(business_name, location, phone)
        )
      `)
      .order('assigned_at', { ascending: false });

    if (error) {
      console.error('Error loading assignments:', error);
    } else {
      setAssignments((data || []) as unknown as DeliveryOrder[]);
    }
    setLoading(false);
  };

  const updateDeliveryStatus = async (assignmentId: string, newStatus: string) => {
    const updates: any = { status: newStatus };
    
    if (newStatus === 'picked_up') {
      updates.picked_up_at = new Date().toISOString();
    } else if (newStatus === 'delivered') {
      updates.delivered_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('delivery_assignments')
      .update(updates)
      .eq('id', assignmentId);

    if (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    } else {
      toast.success(`Status updated to ${newStatus}`);
      loadAssignments();
    }
  };

  const callCustomer = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const openMaps = (location: string) => {
    const encodedLocation = encodeURIComponent(location);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedLocation}`, '_blank');
  };

  const activeAssignments = assignments.filter(a => 
    ['assigned', 'picked_up', 'in_transit'].includes(a.status)
  );
  const completedAssignments = assignments.filter(a => a.status === 'delivered');

  const displayedAssignments = activeTab === 'active' ? activeAssignments : completedAssignments;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Truck className="w-12 h-12 text-accent mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading deliveries...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 bg-secondary/30">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 gradient-accent rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Truck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Rider Dashboard</h1>
          <p className="text-muted-foreground">Manage your deliveries</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-card rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-accent">{activeAssignments.length}</div>
            <div className="text-sm text-muted-foreground">Active Deliveries</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-green-600">{completedAssignments.length}</div>
            <div className="text-sm text-muted-foreground">Completed Today</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === 'active' ? 'default' : 'outline'}
            onClick={() => setActiveTab('active')}
            className="flex-1"
          >
            <Package className="w-4 h-4 mr-2" />
            Active ({activeAssignments.length})
          </Button>
          <Button
            variant={activeTab === 'completed' ? 'default' : 'outline'}
            onClick={() => setActiveTab('completed')}
            className="flex-1"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Completed ({completedAssignments.length})
          </Button>
        </div>

        {/* Assignments List */}
        {displayedAssignments.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl">
            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Deliveries</h3>
            <p className="text-muted-foreground">
              {activeTab === 'active' 
                ? 'No active deliveries assigned to you' 
                : 'No completed deliveries yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedAssignments.map((assignment) => (
              <div key={assignment.id} className="bg-card rounded-2xl p-5 shadow-elevated">
                {/* Order Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="font-bold text-lg">{assignment.order?.order_number}</span>
                    <Badge className="ml-2" variant={
                      assignment.status === 'assigned' ? 'default' :
                      assignment.status === 'picked_up' ? 'secondary' :
                      'outline'
                    }>
                      {assignment.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <span className="text-lg font-bold text-accent">
                    Ksh {assignment.order?.total_amount?.toLocaleString()}
                  </span>
                </div>

                {/* Customer Info */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                    <User className="w-5 h-5 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="font-medium">{assignment.order?.customer_name}</div>
                      <div className="text-sm text-muted-foreground">{assignment.order?.phone}</div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => callCustomer(assignment.order?.phone || '')}>
                      <Phone className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Pickup Location */}
                  {assignment.order?.vendor && (
                    <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <Package className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-xs text-blue-600 font-medium">PICKUP FROM</div>
                        <div className="font-medium">{assignment.order.vendor.business_name}</div>
                        <div className="text-sm text-muted-foreground">{assignment.order.vendor.location}</div>
                      </div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => openMaps(assignment.order?.vendor?.location || '')}
                      >
                        <Navigation className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {/* Delivery Location */}
                  <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <MapPin className="w-5 h-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <div className="text-xs text-green-600 font-medium">DELIVER TO</div>
                      <div className="font-medium">{assignment.order?.location}</div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => openMaps(assignment.order?.location || '')}
                    >
                      <Navigation className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Order Items */}
                <div className="border-t pt-3 mb-4">
                  <div className="text-sm font-medium mb-2">Order Items:</div>
                  <div className="space-y-1">
                    {assignment.order?.items?.map((item: any, i: number) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.name}</span>
                        <span className="text-muted-foreground">Ksh {item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                {assignment.notes && (
                  <div className="bg-amber-50 dark:bg-amber-900/20 rounded-lg p-3 mb-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
                      <div className="text-sm">{assignment.notes}</div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                {activeTab === 'active' && (
                  <div className="flex gap-2">
                    {assignment.status === 'assigned' && (
                      <Button 
                        className="flex-1" 
                        onClick={() => updateDeliveryStatus(assignment.id, 'picked_up')}
                      >
                        <Package className="w-4 h-4 mr-2" />
                        Mark as Picked Up
                      </Button>
                    )}
                    {assignment.status === 'picked_up' && (
                      <Button 
                        className="flex-1"
                        variant="accent"
                        onClick={() => updateDeliveryStatus(assignment.id, 'delivered')}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark as Delivered
                      </Button>
                    )}
                  </div>
                )}

                {/* Timestamp */}
                <div className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Assigned: {new Date(assignment.assigned_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RiderDashboard;