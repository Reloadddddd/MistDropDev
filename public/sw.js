/* MistDrop : l'interface reste disponible hors connexion (coque de l'app + dernières données) */
const V = "md-v38", SHELL = V + "-shell", API = "md-api-v1";
const PRE = ["/", "/index.html", "/style.css", "/app.js", "/pages.js", "/boot.js", "/manifest.webmanifest", "/logo.png", "/icon-180.png", "/icon-192.png", "/icon-512.png"];
const CACHEABLE_API = /^\/api\/(config|inbox|me|u\/|user\/|rank)/;

self.addEventListener("install", e => e.waitUntil(
  caches.open(SHELL).then(c => Promise.all(PRE.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => { })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => ![SHELL, API].includes(x)).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("message", e => { if (e.data === "clear-api") e.waitUntil(caches.delete(API)); });

const timeout = (req, ms) => {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  return fetch(req, { signal: ctl.signal }).finally(() => clearTimeout(t));
};
const tagged = (res, name) => { const h = new Headers(res.headers); h.set(name, "1"); return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h }); };
const offlineJson = () => new Response(JSON.stringify({ error: "Hors connexion" }), { status: 503, headers: { "Content-Type": "application/json", "x-mist-offline": "1", "Cache-Control": "no-store" } });

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;

  // données de l'API : réseau d'abord, dernière copie si hors connexion
  if (u.origin === location.origin && u.pathname.startsWith("/api/")) {
    if (!CACHEABLE_API.test(u.pathname)) return;
    e.respondWith((async () => {
      const c = await caches.open(API);
      try {
        const res = await timeout(r, 8000);
        if (res.ok) c.put(r.url, res.clone());
        return res;
      } catch {
        const hit = await c.match(r.url);
        return hit ? tagged(hit, "x-mist-cache") : offlineJson();
      }
    })());
    return;
  }

  // pages : réseau d'abord, sinon la coque de l'app (toute l'interface reste là)
  if (r.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(SHELL);
      try {
        const res = await timeout(r, 5000);
        if (res.ok && (res.headers.get("content-type") || "").includes("text/html")) c.put("/index.html", res.clone());
        return res;
      } catch {
        return (await c.match("/index.html")) || (await c.match("/")) || new Response("MistDrop est hors ligne. Reviens quand tu as du réseau.", { status: 503, headers: { "Content-Type": "text/plain;charset=utf-8" } });
      }
    })());
    return;
  }

  // fichiers de l'app : copie locale tout de suite, mise à jour en arrière-plan
  if (u.origin === location.origin && /\.(js|css|png|svg|ico|webmanifest|woff2?)$/.test(u.pathname)) {
    e.respondWith(caches.open(SHELL).then(async c => {
      const old = await c.match(r);
      const net = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }).catch(() => old || Response.error());
      return old || net;
    }));
    return;
  }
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
