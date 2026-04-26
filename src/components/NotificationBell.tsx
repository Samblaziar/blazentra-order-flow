import { useEffect, useState } from 'react';
import { Bell, BellOff, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { supabase } from '@/integrations/supabase/client';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface Notif {
  id: string; title: string; body: string; priority: string;
  is_read: boolean; created_at: string; deep_link: string | null;
}

export const NotificationBell = () => {
  const [items, setItems] = useState<Notif[]>([]);
  const [unread, setUnread] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const { supported, subscribed, subscribe, unsubscribe, loading } = usePushNotifications();
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id || null));
  }, []);

  useEffect(() => {
    if (!userId) return;
    const load = async () => {
      const { data } = await supabase.from('notifications')
        .select('id,title,body,priority,is_read,created_at,deep_link')
        .eq('recipient_user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30);
      setItems((data as Notif[]) || []);
      setUnread((data || []).filter((n: any) => !n.is_read).length);
    };
    load();

    const ch = supabase.channel('notif-' + userId)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_user_id=eq.${userId}` },
        (payload) => {
          const n = payload.new as Notif;
          setItems(prev => [n, ...prev].slice(0, 30));
          setUnread(c => c + 1);
          toast(n.title, { description: n.body });
        }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [userId]);

  const markAllRead = async () => {
    if (!userId) return;
    await supabase.from('notifications')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq('recipient_user_id', userId).eq('is_read', false);
    setItems(prev => prev.map(n => ({ ...n, is_read: true })));
    setUnread(0);
  };

  const open = (n: Notif) => {
    supabase.from('notifications').update({ is_read: true, read_at: new Date().toISOString() }).eq('id', n.id);
    setItems(prev => prev.map(x => x.id === n.id ? { ...x, is_read: true } : x));
    setUnread(c => Math.max(0, c - 1));
    if (n.deep_link) navigate(n.deep_link);
  };

  const fmt = (s: string) => {
    const d = new Date(s); const m = Math.floor((Date.now() - d.getTime()) / 60000);
    if (m < 1) return 'just now'; if (m < 60) return `${m}m`; if (m < 1440) return `${Math.floor(m/60)}h`;
    return d.toLocaleDateString();
  };

  if (!userId) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="w-5 h-5" />
          {unread > 0 && (
            <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
              {unread > 9 ? '9+' : unread}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 max-h-[500px] overflow-y-auto">
        <div className="flex items-center justify-between p-3 border-b gap-2">
          <h3 className="font-semibold text-sm">Notifications</h3>
          <div className="flex gap-1">
            {supported && (
              <Button variant="ghost" size="sm" disabled={loading}
                onClick={subscribed ? unsubscribe : subscribe}
                title={subscribed ? 'Disable push' : 'Enable push'}>
                {subscribed ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
              </Button>
            )}
            {unread > 0 && (
              <Button variant="ghost" size="sm" onClick={markAllRead}>
                <Check className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        {items.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            <Bell className="w-6 h-6 mx-auto mb-2 opacity-50" />
            No notifications
          </div>
        ) : (
          <div className="divide-y">
            {items.map(n => (
              <button key={n.id} onClick={() => open(n)}
                className={`w-full text-left p-3 hover:bg-muted/50 transition ${!n.is_read ? 'bg-accent/10' : ''}`}>
                <div className="flex justify-between gap-2">
                  <p className="font-medium text-sm">{n.title}</p>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">{fmt(n.created_at)}</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{n.body}</p>
                {n.priority === 'urgent' && (
                  <Badge variant="destructive" className="mt-1 text-xs h-4">Urgent</Badge>
                )}
              </button>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
