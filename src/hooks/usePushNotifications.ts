import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

export const usePushNotifications = () => {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const ok = 'serviceWorker' in navigator && 'PushManager' in window;
    setSupported(ok);
    if (ok) setPermission(Notification.permission);
  }, []);

  const subscribe = useCallback(async () => {
    if (!supported) {
      toast.error('Push notifications not supported on this device');
      return false;
    }
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { toast.error('Sign in to enable notifications'); return false; }

      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== 'granted') { toast.error('Permission denied'); return false; }

      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      const { data: keyData, error: keyErr } = await supabase.functions.invoke('push-vapid-key');
      if (keyErr || !keyData?.publicKey) { toast.error('Server key unavailable'); return false; }

      const key = urlBase64ToUint8Array(keyData.publicKey);
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: key.buffer.slice(key.byteOffset, key.byteOffset + key.byteLength) as ArrayBuffer,
      });

      const json = sub.toJSON() as any;
      const { error } = await supabase.from('push_subscriptions').upsert({
        user_id: user.id,
        endpoint: sub.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        user_agent: navigator.userAgent,
        is_active: true,
      }, { onConflict: 'endpoint' });
      if (error) throw error;

      setSubscribed(true);
      toast.success('Push notifications enabled');
      return true;
    } catch (e: any) {
      console.error(e);
      toast.error(e.message || 'Failed to enable push');
      return false;
    } finally {
      setLoading(false);
    }
  }, [supported]);

  const unsubscribe = useCallback(async () => {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await supabase.from('push_subscriptions')
          .update({ is_active: false }).eq('endpoint', sub.endpoint);
        await sub.unsubscribe();
      }
      setSubscribed(false);
      toast.success('Push notifications disabled');
    } catch (e: any) {
      toast.error(e.message);
    }
  }, []);

  return { supported, permission, subscribed, loading, subscribe, unsubscribe };
};
