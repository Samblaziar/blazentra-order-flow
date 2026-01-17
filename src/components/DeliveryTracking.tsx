import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { MapPin, Truck, Clock, User, Phone } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface DeliveryTrackingProps {
  orderId: string;
}

interface TrackingData {
  id: string;
  status: string;
  driver_name: string | null;
  driver_phone: string | null;
  estimated_arrival: string | null;
  notes: string | null;
  updated_at: string;
}

export const DeliveryTracking = ({ orderId }: DeliveryTrackingProps) => {
  const [tracking, setTracking] = useState<TrackingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTracking();

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`tracking-${orderId}`)
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'delivery_tracking',
          filter: `order_id=eq.${orderId}`
        },
        () => loadTracking()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId]);

  const loadTracking = async () => {
    const { data } = await supabase
      .from('delivery_tracking')
      .select('*')
      .eq('order_id', orderId)
      .maybeSingle();

    setTracking(data);
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="animate-pulse bg-secondary rounded-xl p-4">
        <div className="h-4 bg-muted rounded w-1/2 mb-2" />
        <div className="h-3 bg-muted rounded w-3/4" />
      </div>
    );
  }

  if (!tracking) {
    return null;
  }

  const statusColors: Record<string, string> = {
    assigned: 'bg-blue-500',
    picked_up: 'bg-yellow-500',
    in_transit: 'bg-accent',
    nearby: 'bg-green-500',
    delivered: 'bg-green-600',
  };

  const statusLabels: Record<string, string> = {
    assigned: 'Driver Assigned',
    picked_up: 'Order Picked Up',
    in_transit: 'On the Way',
    nearby: 'Driver Nearby',
    delivered: 'Delivered',
  };

  return (
    <div className="bg-card rounded-2xl p-5 shadow-elevated">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center">
          <Truck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-bold">Live Tracking</h3>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${statusColors[tracking.status] || 'bg-muted'} animate-pulse`} />
            <span className="text-sm text-muted-foreground">
              {statusLabels[tracking.status] || tracking.status}
            </span>
          </div>
        </div>
      </div>

      {tracking.driver_name && (
        <div className="flex items-center gap-4 p-3 bg-secondary/50 rounded-xl mb-3">
          <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-accent" />
          </div>
          <div className="flex-1">
            <div className="font-medium">{tracking.driver_name}</div>
            {tracking.driver_phone && (
              <a 
                href={`tel:${tracking.driver_phone}`}
                className="text-sm text-accent flex items-center gap-1"
              >
                <Phone className="w-3 h-3" />
                {tracking.driver_phone}
              </a>
            )}
          </div>
        </div>
      )}

      {tracking.estimated_arrival && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <Clock className="w-4 h-4" />
          <span>
            Estimated arrival: {formatDistanceToNow(new Date(tracking.estimated_arrival), { addSuffix: true })}
          </span>
        </div>
      )}

      {tracking.notes && (
        <div className="text-sm text-muted-foreground bg-secondary/30 rounded-lg p-3">
          <MapPin className="w-4 h-4 inline-block mr-1" />
          {tracking.notes}
        </div>
      )}

      <div className="text-xs text-muted-foreground mt-3">
        Last updated {formatDistanceToNow(new Date(tracking.updated_at), { addSuffix: true })}
      </div>
    </div>
  );
};
