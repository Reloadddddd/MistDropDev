const C = "md-v31";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method === "GET" && u.origin === location.origin && /\.(js|css|png|webmanifest)$/.test(u.pathname)) {
    e.respondWith(caches.open(C).then(async c => {
      const old = await c.match(r);
      const net = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }).catch(() => old);
      return old || net;
    }));
    return;
  }
  if (r.mode === "navigate") e.respondWith(fetch(r).catch(() => new Response("MistDrop est hors ligne.", { headers: { "Content-Type": "text/plain;charset=utf-8" } })));
});

self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch {  }
  const n = Math.max(1, +d.n || 1);
  e.waitUntil(Promise.all([
    clients.matchAll({ type: "window" }).then(l => l.forEach(c => c.postMessage("new"))),
    self.registration.showNotification("MistDrop", {
      body: n > 1 ? n + " messages non lus" : "Tu as un nouveau message anonyme",
      icon: "/icon-192.png", badge: "/icon-192.png", tag: "msg", renotify: true, lang: "fr", data: { url: d.url || "/boite" },
    }),
    self.navigator.setAppBadge ? self.navigator.setAppBadge(n).catch(() => { }) : null,
  ]));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const raw = typeof e.notification.data === "string" ? e.notification.data : e.notification.data?.url;
  const u = typeof raw === "string" && /^\/(?!\/)/.test(raw) ? raw : "/boite";
  e.waitUntil((async () => {
    const list = await clients.matchAll({ type: "window", includeUncontrolled: true });
    const w = list.find(c => new URL(c.url).origin === location.origin);
    if (w) { try { await w.focus(); await w.navigate(u); return; } catch {  } }
    await clients.openWindow(u);
  })());
});

self.addEventListener("pushsubscriptionchange", e => e.waitUntil((async () => {
  const key = e.oldSubscription?.options?.applicationServerKey;
  const sub = e.newSubscription || (key && await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }));
  if (!sub) return;
  const j = sub.toJSON();
  await fetch("/api/push/subscribe", { method: "POST", body: JSON.stringify({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }) });
})().catch(() => { })));
