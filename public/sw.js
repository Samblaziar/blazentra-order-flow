// BLAZENTRA service worker - Web Push receiver
self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (_) { data = { title: 'BLAZENTRA', body: event.data?.text() || '' }; }
  const title = data.title || 'BLAZENTRA';
  const options = {
    body: data.body || '',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: data.notification_id || 'blazentra',
    requireInteraction: data.priority === 'urgent',
    data: { deep_link: data.deep_link || '/', notification_id: data.notification_id },
    vibrate: data.priority === 'urgent' ? [300, 100, 300] : [200],
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.deep_link) || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) { c.navigate(url); return c.focus(); }
      }
      return self.clients.openWindow(url);
    })
  );
});
