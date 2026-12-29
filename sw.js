self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname.endsWith('/share')) {
    e.respondWith((async () => {
      const fd = await e.request.formData();
      const data = JSON.stringify({ text: String(fd.get('text') || ''), title: String(fd.get('title') || '') });
      const cache = await caches.open('share');
      await cache.put('/last-share', new Response(data, { headers: { 'Content-Type': 'application/json' } }));
      return Response.redirect('./?shared=1', 303);
    })());
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
