self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { try { d = { body: event.data.text() }; } catch (_) {} }
  const title = d.title || 'Vyra';
  const opts = {
    body: d.body || '',
    tag: d.tag || undefined,
    data: { route: d.route || null },
    icon: 'icon-192.png', badge: 'icon-192.png',
  };
  event.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const route = (event.notification.data && event.notification.data.route) || null;
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if ('focus' in w) {
        await w.focus();
        if (route) w.postMessage({ type: 'vyra-open', route });
        return;
      }
    }
    const url = './' + (route ? '#vyra-r=' + encodeURIComponent(JSON.stringify(route)) : '');
    if (self.clients.openWindow) await self.clients.openWindow(url);
  })());
});
