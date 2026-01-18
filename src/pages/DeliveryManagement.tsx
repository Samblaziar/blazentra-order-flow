import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Truck, Archive, RefreshCw, MapPin, User, Phone, 
  Clock, CheckCircle, Package, Eye, EyeOff, Trash2, 
  UserPlus 
} from 'lucide-react';
import { toast } from 'sonner';

interface DeliveryRecord {
  id: string;
  order_id: string;
  status: string;
  driver_name: string | null;
  driver_phone: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
  order?: {
    order_number: string;
    customer_name: string;
    phone: string;
    location: string;
    total_amount: number;
    status: string;
  };
}

interface Rider {
  id: string;
  business_name: string;
  phone: string;
}

const DeliveryManagement = () => {
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [assigningOrder, setAssigningOrder] = useState<string | null>(null);

  useEffect(() => {
    loadDeliveries();
    loadRiders();
  }, [showArchived]);

  const loadDeliveries = async () => {
    let query = supabase
      .from('delivery_tracking')
      .select(`
        *,
        order:orders(order_number, customer_name, phone, location, total_amount, status)
      `)
      .order('created_at', { ascending: false });

    if (!showArchived) {
      query = query.eq('is_archived', false);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error loading deliveries:', error);
    } else {
      setDeliveries((data || []) as unknown as DeliveryRecord[]);
    }
    setLoading(false);
  };

  const loadRiders = async () => {
    const { data } = await supabase
      .from('vendors')
      .select('id, business_name, phone')
      .eq('is_rider', true)
      .eq('is_active', true);

    if (data) {
      setRiders(data);
    }
  };

  const archiveDelivery = async (deliveryId: string) => {
    const { error } = await supabase
      .from('delivery_tracking')
      .update({ 
        is_archived: true, 
        archived_at: new Date().toISOString() 
      })
      .eq('id', deliveryId);

    if (error) {
      toast.error('Failed to archive delivery');
    } else {
      toast.success('Delivery archived');
      loadDeliveries();
    }
  };

  const restoreDelivery = async (deliveryId: string) => {
    const { error } = await supabase
      .from('delivery_tracking')
      .update({ 
        is_archived: false, 
        archived_at: null 
      })
      .eq('id', deliveryId);

    if (error) {
      toast.error('Failed to restore delivery');
    } else {
      toast.success('Delivery restored');
      loadDeliveries();
    }
  };

  const assignRider = async (deliveryId: string, orderId: string, rider: Rider) => {
    // Update delivery tracking with rider info
    const { error: trackingError } = await supabase
      .from('delivery_tracking')
      .update({ 
        driver_name: rider.business_name,
        driver_phone: rider.phone,
        status: 'assigned'
      })
      .eq('id', deliveryId);

    if (trackingError) {
      toast.error('Failed to assign rider');
      return;
    }

    // Get order details for the assignment
    const delivery = deliveries.find(d => d.id === deliveryId);
    
    // Create delivery assignment
    const { error: assignError } = await supabase
      .from('delivery_assignments')
      .insert({
        order_id: orderId,
        rider_id: rider.id,
        status: 'assigned',
        customer_phone: delivery?.order?.phone,
        delivery_location: delivery?.order?.location,
      });

    if (assignError) {
      console.error('Assignment error:', assignError);
    }

    // Send notification to rider
    await supabase
      .from('rider_notifications')
      .insert({
        rider_id: rider.id,
        title: 'New Delivery Assignment',
        message: `You have been assigned order ${delivery?.order?.order_number || ''} to ${delivery?.order?.location || 'deliver'}. Customer: ${delivery?.order?.customer_name || 'Unknown'}`,
        type: 'assignment',
        order_id: orderId,
      });

    toast.success(`Rider ${rider.business_name} assigned`);
    setAssigningOrder(null);
    loadDeliveries();
  };

  const updateDeliveryStatus = async (deliveryId: string, newStatus: string) => {
    const { error } = await supabase
      .from('delivery_tracking')
      .update({ status: newStatus })
      .eq('id', deliveryId);

    if (error) {
      toast.error('Failed to update status');
    } else {
      toast.success(`Status updated to ${newStatus}`);
      loadDeliveries();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'assigned': return 'bg-blue-100 text-blue-800';
      case 'picked_up': return 'bg-purple-100 text-purple-800';
      case 'in_transit': return 'bg-orange-100 text-orange-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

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
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold">Delivery Management</h1>
            <p className="text-muted-foreground">Manage and track all deliveries</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={showArchived ? "default" : "outline"}
              onClick={() => setShowArchived(!showArchived)}
            >
              {showArchived ? <Eye className="w-4 h-4 mr-2" /> : <EyeOff className="w-4 h-4 mr-2" />}
              {showArchived ? 'Showing Archived' : 'Show Archived'}
            </Button>
            <Button variant="outline" onClick={loadDeliveries}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-card rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-yellow-600">
              {deliveries.filter(d => d.status === 'pending').length}
            </div>
            <div className="text-sm text-muted-foreground">Pending</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-blue-600">
              {deliveries.filter(d => d.status === 'assigned').length}
            </div>
            <div className="text-sm text-muted-foreground">Assigned</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-orange-600">
              {deliveries.filter(d => d.status === 'in_transit').length}
            </div>
            <div className="text-sm text-muted-foreground">In Transit</div>
          </div>
          <div className="bg-card rounded-xl p-4 text-center shadow-sm">
            <div className="text-3xl font-bold text-green-600">
              {deliveries.filter(d => d.status === 'delivered').length}
            </div>
            <div className="text-sm text-muted-foreground">Delivered</div>
          </div>
        </div>

        {/* Deliveries List */}
        {deliveries.length === 0 ? (
          <div className="text-center py-16 bg-card rounded-2xl">
            <Truck className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No Deliveries</h3>
            <p className="text-muted-foreground">
              {showArchived ? 'No archived deliveries' : 'No active deliveries'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {deliveries.map((delivery) => (
              <div key={delivery.id} className={`bg-card rounded-xl p-5 shadow-elevated ${delivery.is_archived ? 'opacity-70' : ''}`}>
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold">{delivery.order?.order_number}</span>
                  <Badge className={getStatusColor(delivery.status)}>
                    {delivery.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>

                {/* Customer Info */}
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span>{delivery.order?.customer_name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{delivery.order?.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="truncate">{delivery.order?.location}</span>
                  </div>
                </div>

                {/* Rider Info */}
                {delivery.driver_name ? (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-4">
                    <div className="text-xs text-blue-600 font-medium mb-1">ASSIGNED RIDER</div>
                    <div className="font-medium">{delivery.driver_name}</div>
                    <div className="text-sm text-muted-foreground">{delivery.driver_phone}</div>
                  </div>
                ) : (
                  <div className="mb-4">
                    {assigningOrder === delivery.id ? (
                      <div className="space-y-2">
                        <div className="text-sm font-medium">Select a rider:</div>
                        {riders.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No riders available</p>
                        ) : (
                          riders.map((rider) => (
                            <button
                              key={rider.id}
                              onClick={() => assignRider(delivery.id, delivery.order_id, rider)}
                              className="w-full text-left p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"
                            >
                              <div className="font-medium">{rider.business_name}</div>
                              <div className="text-xs text-muted-foreground">{rider.phone}</div>
                            </button>
                          ))
                        )}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full"
                          onClick={() => setAssigningOrder(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => setAssigningOrder(delivery.id)}
                      >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Assign Rider
                      </Button>
                    )}
                  </div>
                )}

                {/* Amount */}
                <div className="flex items-center justify-between py-2 border-t">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-bold text-accent">
                    Ksh {delivery.order?.total_amount?.toLocaleString()}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4">
                  {!delivery.is_archived ? (
                    <>
                      {delivery.status !== 'delivered' && (
                        <select
                          className="flex-1 text-sm border rounded-lg px-3 py-2 bg-background"
                          value={delivery.status}
                          onChange={(e) => updateDeliveryStatus(delivery.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="assigned">Assigned</option>
                          <option value="picked_up">Picked Up</option>
                          <option value="in_transit">In Transit</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      )}
                      {delivery.status === 'delivered' && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => archiveDelivery(delivery.id)}
                        >
                          <Archive className="w-4 h-4 mr-2" />
                          Archive
                        </Button>
                      )}
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => restoreDelivery(delivery.id)}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Restore
                    </Button>
                  )}
                </div>

                {/* Timestamp */}
                <div className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(delivery.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryManagement;