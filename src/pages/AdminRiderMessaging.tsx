import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { ArrowLeft, Send, MessageCircle, User, Bike, Check, CheckCheck } from 'lucide-react';
import blazentraLogo from '@/assets/logo';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string | null;
  message: string;
  is_read: boolean;
  message_type: string;
  created_at: string;
}

interface Rider {
  id: string;
  business_name: string;
  user_id: string;
}

const AdminRiderMessaging = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [selectedRider, setSelectedRider] = useState<Rider | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [isAdmin, setIsAdmin] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  useEffect(() => {
    if (selectedRider) {
      loadMessages();
      const channel = supabase
        .channel('messages-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => {
          loadMessages();
        })
        .subscribe();

      return () => { supabase.removeChannel(channel); };
    }
  }, [selectedRider]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const checkAuthAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      navigate('/auth');
      return;
    }

    setCurrentUserId(session.user.id);

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id);

    const userIsAdmin = roles?.some(r => r.role === 'admin');
    setIsAdmin(userIsAdmin || false);

    if (userIsAdmin) {
      loadRiders();
    } else {
      // Check if user is a rider
      const { data: vendor } = await supabase
        .from('vendors')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('is_rider', true)
        .single();

      if (!vendor) {
        toast.error('Access denied');
        navigate('/');
        return;
      }
      // For riders, auto-select "Admin" as the chat partner
      setSelectedRider({ id: 'admin', business_name: 'Admin', user_id: 'admin' });
    }
    setLoading(false);
  };

  const loadRiders = async () => {
    const { data } = await supabase
      .from('vendors')
      .select('id, business_name, user_id')
      .eq('is_rider', true)
      .eq('approval_status', 'approved');

    setRiders(data || []);
  };

  const loadMessages = async () => {
    if (!selectedRider || !currentUserId) return;

    let query = supabase
      .from('messages')
      .select('*')
      .eq('message_type', 'admin_rider')
      .order('created_at', { ascending: true });

    if (isAdmin && selectedRider.id !== 'admin') {
      // Admin viewing conversation with specific rider - get messages where admin sent to this rider or rider sent to admin
      query = query.or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`)
        .or(`sender_id.eq.${selectedRider.user_id},receiver_id.eq.${selectedRider.user_id}`);
    } else if (!isAdmin) {
      // Rider viewing messages - get all admin_rider messages involving this rider
      query = query.or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`);
    }

    const { data, error } = await query;
    
    if (error) {
      console.error('Error loading messages:', error);
      return;
    }
    
    // Filter to only show relevant messages
    const relevantMessages = (data || []).filter(m => {
      if (isAdmin && selectedRider.id !== 'admin') {
        return (m.sender_id === currentUserId && m.receiver_id === selectedRider.user_id) ||
               (m.sender_id === selectedRider.user_id && (m.receiver_id === currentUserId || m.receiver_id === null));
      }
      return true;
    });
    
    setMessages(relevantMessages);

    // Mark messages as read
    const unreadIds = relevantMessages
      .filter(m => !m.is_read && m.receiver_id === currentUserId)
      .map(m => m.id);
    
    if (unreadIds.length > 0) {
      await supabase
        .from('messages')
        .update({ is_read: true })
        .in('id', unreadIds);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedRider) return;

    const receiverId = isAdmin ? selectedRider.user_id : null; // null for broadcast to admins

    const { error } = await supabase
      .from('messages')
      .insert({
        sender_id: currentUserId,
        receiver_id: receiverId,
        message: newMessage.trim(),
        message_type: 'admin_rider',
      });

    if (error) {
      toast.error('Failed to send message');
    } else {
      setNewMessage('');
      loadMessages();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <MessageCircle className="w-12 h-12 text-accent animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" onClick={() => navigate(isAdmin ? '/admin' : '/rider')}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <img src={blazentraLogo} alt="BLAZENTRA" className="h-10 w-10 rounded-lg" />
          <div>
            <h1 className="text-2xl font-bold">Messages</h1>
            <p className="text-sm text-muted-foreground">
              {isAdmin ? 'Communicate with riders' : 'Chat with Admin'}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 h-[600px]">
          {/* Riders List (Admin only) */}
          {isAdmin && (
            <div className="bg-card rounded-xl p-4 shadow-elevated overflow-y-auto">
              <h3 className="font-semibold mb-4 flex items-center gap-2">
                <Bike className="w-5 h-5 text-accent" />
                Riders
              </h3>
              {riders.length === 0 ? (
                <p className="text-sm text-muted-foreground">No riders available</p>
              ) : (
                <div className="space-y-2">
                  {riders.map((rider) => (
                    <button
                      key={rider.id}
                      onClick={() => setSelectedRider(rider)}
                      className={`w-full p-3 rounded-lg text-left transition-all ${
                        selectedRider?.id === rider.id
                          ? 'gradient-accent text-white'
                          : 'bg-secondary hover:bg-secondary/80'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                          <User className="w-5 h-5" />
                        </div>
                        <span className="font-medium">{rider.business_name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Chat Area */}
          <div className={`bg-card rounded-xl shadow-elevated flex flex-col ${isAdmin ? 'md:col-span-2' : 'md:col-span-3'}`}>
            {selectedRider ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gradient-accent flex items-center justify-center">
                    {isAdmin ? <Bike className="w-5 h-5 text-white" /> : <User className="w-5 h-5 text-white" />}
                  </div>
                  <div>
                    <h3 className="font-semibold">{selectedRider.business_name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {isAdmin ? 'Rider' : 'BLAZENTRA Admin'}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center text-muted-foreground py-8">
                      <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No messages yet. Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-2xl ${
                            msg.sender_id === currentUserId
                              ? 'gradient-accent text-white rounded-br-md'
                              : 'bg-secondary rounded-bl-md'
                          }`}
                        >
                          <p className="text-sm">{msg.message}</p>
                          <div className={`flex items-center gap-1 mt-1 text-xs ${
                            msg.sender_id === currentUserId ? 'text-white/70' : 'text-muted-foreground'
                          }`}>
                            <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            {msg.sender_id === currentUserId && (
                              msg.is_read ? <CheckCheck className="w-3 h-3" /> : <Check className="w-3 h-3" />
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <form onSubmit={sendMessage} className="p-4 border-t border-border">
                  <div className="flex gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1"
                    />
                    <Button type="submit" variant="accent" disabled={!newMessage.trim()}>
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Select a rider to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminRiderMessaging;
