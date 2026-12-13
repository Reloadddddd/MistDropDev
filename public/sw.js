const C = "md-v13";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === "GET" && u.origin === location.origin && /\.(js|css|png|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.open(C).then(async c => {                       // affiche tout de suite, met à jour en arrière-plan
      const old = await c.match(r);
      const net = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }).catch(() => old);
      return old || net;
    }));
    return;
  }
  if (r.mode === "navigate") e.respondWith(fetch(r).catch(() => new Response("MistDrop est hors ligne.", { headers: { "Content-Type": "text/plain;charset=utf-8" } })));
});
self.addEventListener("notificationclick", e => {
  e.notification.close(); const u = e.notification.data || "/boite";
  e.waitUntil(clients.matchAll({ type: "window" }).then(l => l[0] ? l[0].focus().then(w => w.navigate(u)) : clients.openWindow(u)));
});