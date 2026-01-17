import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Bell, Package, Store, Bike, X, Check, ChevronDown, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  order_id: string | null;
  vendor_id: string | null;
  rider_id: string | null;
  is_read: boolean;
  priority: string;
  created_at: string;
}

interface Vendor {
  id: string;
  business_name: string;
  is_rider: boolean;
  phone: string;
}

export const AdminNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [riders, setRiders] = useState<Vendor[]>([]);
  
  // Forward notification dialog
  const [forwardDialog, setForwardDialog] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  const [forwardTo, setForwardTo] = useState<'vendor' | 'rider' | 'customer'>('vendor');
  const [selectedRecipient, setSelectedRecipient] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadNotifications();
    loadVendorsAndRiders();

    // Subscribe to realtime notifications
    const channel = supabase
      .channel('admin-notifications')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'admin_notifications' },
        (payload) => {
          console.log('New notification:', payload);
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev]);
          setUnreadCount(prev => prev + 1);
          
          // Show toast for new notifications
          toast.info(newNotification.title, {
            description: newNotification.message,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const loadNotifications = async () => {
    const { data, error } = await supabase
      .from('admin_notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50) as { data: Notification[] | null; error: any };

    if (error) {
      console.error('Error loading notifications:', error);
    } else {
      setNotifications(data || []);
      setUnreadCount(data?.filter(n => !n.is_read).length || 0);
    }
  };

  const loadVendorsAndRiders = async () => {
    const { data, error } = await supabase
      .from('vendors')
      .select('id, business_name, is_rider, phone')
      .eq('approval_status', 'approved')
      .eq('is_active', true);

    if (!error && data) {
      setVendors(data.filter(v => !v.is_rider));
      setRiders(data.filter(v => v.is_rider));
    }
  };

  const markAsRead = async (id: string) => {
    const { error } = await supabase
      .from('admin_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() } as any)
      .eq('id', id);

    if (!error) {
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, is_read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const markAllAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id);
    if (unreadIds.length === 0) return;

    const { error } = await supabase
      .from('admin_notifications')
      .update({ is_read: true, read_at: new Date().toISOString() } as any)
      .in('id', unreadIds);

    if (!error) {
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    }
  };

  const openForwardDialog = (notification: Notification) => {
    setSelectedNotification(notification);
    setCustomMessage(notification.message);
    setForwardDialog(true);
  };

  const handleForward = async () => {
    if (!selectedNotification) return;
    
    setSending(true);
    
    try {
      let recipientPhone = '';
      let recipientName = '';
      
      if (forwardTo === 'vendor') {
        const vendor = vendors.find(v => v.id === selectedRecipient);
        if (vendor) {
          recipientPhone = vendor.phone;
          recipientName = vendor.business_name;
        }
      } else if (forwardTo === 'rider') {
        const rider = riders.find(r => r.id === selectedRecipient);
        if (rider) {
          recipientPhone = rider.phone;
          recipientName = rider.business_name;
        }
        
        // Also create rider notification using RPC or direct insert
        const riderNotification = {
          rider_id: selectedRecipient,
          type: selectedNotification.type === 'order' ? 'assignment' : 'message',
          title: selectedNotification.title,
          message: customMessage,
          order_id: selectedNotification.order_id,
        };
        
        // Insert rider notification using raw RPC approach
        const { error: notifError } = await (supabase as any)
          .from('rider_notifications')
          .insert(riderNotification);
      } else if (forwardTo === 'customer' && selectedNotification.order_id) {
        // Get customer phone from order
        const { data: order } = await supabase
          .from('orders')
          .select('phone, customer_name')
          .eq('id', selectedNotification.order_id)
          .single();
        
        if (order) {
          recipientPhone = order.phone;
          recipientName = order.customer_name;
        }
      }
      
      if (!recipientPhone) {
        toast.error('Could not find recipient contact');
        setSending(false);
        return;
      }
      
      // Send SMS
      await supabase.functions.invoke('send-sms', {
        body: {
          to: recipientPhone,
          message: `BLAZENTRA: ${customMessage}`,
          type: 'admin_forward',
        },
      });
      
      // Create message record for communication trail
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        await supabase.from('messages').insert({
          sender_id: session.user.id,
          receiver_id: forwardTo === 'rider' ? selectedRecipient : null,
          message: customMessage,
          message_type: 'admin_broadcast',
          related_order_id: selectedNotification.order_id,
        });
      }
      
      toast.success(`Message sent to ${recipientName}`);
      setForwardDialog(false);
      setSelectedRecipient('');
      setCustomMessage('');
      
      // Mark notification as read
      await markAsRead(selectedNotification.id);
      
    } catch (error) {
      console.error('Error forwarding:', error);
      toast.error('Failed to send message');
    }
    
    setSending(false);
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <Package className="w-4 h-4" />;
      case 'vendor': return <Store className="w-4 h-4" />;
      case 'rider': return <Bike className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-500';
      case 'high': return 'text-orange-500';
      default: return 'text-muted-foreground';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <>
      <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="relative">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <Badge 
                className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500"
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-96 max-h-[500px] overflow-y-auto" align="end">
          <div className="flex items-center justify-between p-3 border-b">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                <Check className="w-4 h-4 mr-1" />
                Mark all read
              </Button>
            )}
          </div>
          
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div 
                  key={notification.id}
                  className={`p-3 hover:bg-muted/50 cursor-pointer transition-colors ${
                    !notification.is_read ? 'bg-accent/10' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-1 ${getPriorityColor(notification.priority)}`}>
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-sm truncate">{notification.title}</p>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatTime(notification.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        {!notification.is_read && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            className="h-7 text-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(notification.id);
                            }}
                          >
                            Mark read
                          </Button>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="h-7 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            openForwardDialog(notification);
                          }}
                        >
                          <Send className="w-3 h-3 mr-1" />
                          Forward
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Forward Dialog */}
      <Dialog open={forwardDialog} onOpenChange={setForwardDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Forward Notification</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Send to</label>
              <Select value={forwardTo} onValueChange={(v: 'vendor' | 'rider' | 'customer') => {
                setForwardTo(v);
                setSelectedRecipient('');
              }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vendor">Vendor</SelectItem>
                  <SelectItem value="rider">Rider</SelectItem>
                  {selectedNotification?.order_id && (
                    <SelectItem value="customer">Customer</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            
            {forwardTo === 'vendor' && (
              <div>
                <label className="text-sm font-medium mb-2 block">Select Vendor</label>
                <Select value={selectedRecipient} onValueChange={setSelectedRecipient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose vendor..." />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map(vendor => (
                      <SelectItem key={vendor.id} value={vendor.id}>
                        {vendor.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {forwardTo === 'rider' && (
              <div>
                <label className="text-sm font-medium mb-2 block">Select Rider</label>
                <Select value={selectedRecipient} onValueChange={setSelectedRecipient}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose rider..." />
                  </SelectTrigger>
                  <SelectContent>
                    {riders.map(rider => (
                      <SelectItem key={rider.id} value={rider.id}>
                        {rider.business_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <div>
              <label className="text-sm font-medium mb-2 block">Message</label>
              <Textarea 
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Enter message to send..."
                rows={4}
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setForwardDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleForward} 
              disabled={sending || (!selectedRecipient && forwardTo !== 'customer')}
            >
              {sending ? 'Sending...' : 'Send Message'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
