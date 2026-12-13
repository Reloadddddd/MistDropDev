const $ = s => document.querySelector(s), app = $("#app");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches;
const native = window.MistDropApp;            // présent seulement dans l'app Android

/* ───────── thème (système / clair / sombre) ───────── */
const themeMQ = matchMedia("(prefers-color-scheme: light)");
function applyTheme() {
  let pref = "dark"; try { pref = localStorage.getItem("theme") || "dark"; } catch { /* stockage bloqué */ }
  const t = pref === "system" ? (themeMQ.matches ? "light" : "dark") : pref;
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f3f3f7" : "#0c0c0f");
}
themeMQ.addEventListener?.("change", applyTheme); applyTheme();
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const inApp = !!native || standalone || /MistDropApp/i.test(navigator.userAgent);   // app Android ou PWA : jamais de « Télécharger »
if (inApp) document.documentElement.classList.add("native");
let installEvt;                                // invite d'installation du navigateur (PWA)
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });

/* ───────── contenu ───────── */
const HEAD = "Question anonyme", QUESTION = "Écris-moi de façon anonyme";
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const COLORS = ["#d8c9ff", "#ffc4d9", "#bfe3ff", "#c0f0d8", "#ffe2a8", "#dcdce4"];
const NET = {
  snapchat: { name: "Snapchat", pkg: "com.snapchat.android", color: "#fffc00", app: "snapchat://", icon: '<path d="M12 3c3 0 4.5 2.2 4.5 5v2.5l2 .8c-.4 1-1.3 1.4-2.2 1.5.4 1 1.2 1.7 2.2 2-1 1-2.3 1-3.5 1.2-.6 1.1-1.6 1.2-3 3-1.4-1.8-2.4-1.9-3-3-1.2-.2-2.5-.2-3.5-1.2 1-.3 1.8-1 2.2-2-.9-.1-1.8-.5-2.2-1.5l2-.8V8c0-2.8 1.5-5 4.5-5z"/>' },
  instagram: { name: "Instagram", pkg: "com.instagram.android", color: "#ff5c93", app: "instagram://story-camera", icon: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>' },
  whatsapp: { name: "WhatsApp", pkg: "com.whatsapp", color: "#25d366", app: "whatsapp://", web: u => "https://wa.me/?text=" + encodeURIComponent(u), icon: '<path d="M4 20l1.3-4.2A8 8 0 1 1 8.3 18.8z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-.8-.3-1.8-1.3-2.1-2.1l.8-1-1-2z" fill="currentColor" stroke="none"/>' },
  x: { name: "X", pkg: "com.twitter.android", color: "#ffffff", web: u => "https://x.com/intent/post?text=" + encodeURIComponent(u), icon: '<path d="M5 4l14 16M19 4L5 20"/>' },
  tiktok: { name: "TikTok", pkg: "com.zhiliaoapp.musically", color: "#25f4ee", app: "tiktok://", icon: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.4 2.3 1.9 3.8 4.5 4"/>' },
  telegram: { name: "Telegram", pkg: "org.telegram.messenger", color: "#2aabee", app: "tg://", web: u => "https://t.me/share/url?url=" + encodeURIComponent(u), icon: '<path d="M21 4L3 11l6 2.5L11 20l3.2-4 4.8 3.5z"/><path d="M9 13.5L21 4"/>' },
};
const ICONS = {
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  down: '<path d="M12 4v11m-5-4l5 5 5-5M5 20h14"/>',
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  inbox: '<path d="M4 13l2-7a2 2 0 0 1 2-1.5h8a2 2 0 0 1 2 1.5l2 7v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4l1 2h6l1-2h4"/>',
  share: '<path d="M12 15V4m-4 4l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  more: '<circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="19" cy="12" r="1.3" fill="currentColor"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  messenger: '<path d="M12 3a9 9 0 0 0-9 9c0 2.5 1 4.7 2.7 6.2V21l2.7-1.5A9 9 0 1 0 12 3z"/><path d="M8 13l3-3.2 2 2L16 9"/>',
  facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5z"/>',
  text: '<path d="M5 6h14M5 12h14M5 18h9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 1.5-2s0-2.5 1.5-2.5h3a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="16" cy="9" r="1"/>',
  flame: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 3-5 0 2 1 3 2 3 1-3 0-6 1-9z"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
};

Object.assign(ICONS, {
  home: '<path d="M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z"/>',
  inbox: '<path d="M21 11.5a8.4 8.4 0 0 1-12 7.6L3 21l1.9-6A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 12h.01M12.5 12h.01M16.5 12h.01"/>',
  share: '<path d="M21 3 10.5 13.5M21 3l-6.5 18-4-7.5L3 9.500z"/>',
  credits: '<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="10" r="3.200"/><path d="M6 19c1.200-2.500 3.400-3.700 6-3.700s4.800 1.200 6 3.700"/>',
  heart: '<path d="M19.500 12.600 12 20l-7.500-7.400a5 5 0 1 1 7.500-6.600 5 5 0 1 1 7.500 6.600z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.300 21a1.940 1.940 0 0 0 3.400 0"/>',
});

/* ───────── questions du moment (le truc unique de MistDrop) ───────── */
const PROMPTS = ["Écris-moi de façon anonyme", "Dis-moi un secret", "Ce que tu n’as jamais osé me dire…", "Ton avis sincère sur moi ?", "Pose-moi une question gênante",
  "Un compliment anonyme ?", "Ta première impression de moi ?", "Une confession pour moi ?", "Qui est mon crush selon toi ?", "Un défi à me lancer ?", "Mon pire défaut selon toi ?", "Notre meilleur souvenir ?"];

/* ───────── sons ───────── */
const sfx = (() => {
  let ac;
  const tone = (f, d, t = 0, v = .05, type = "sine") => {
    if (localStorage.getItem("snd") === "0") return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t;
      o.type = type; o.frequency.setValueAtTime(f, s); g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.0001, s + d);
      o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .03);
    } catch { /* audio bloqué */ }
  };
  return { tap: () => tone(640, .07, 0, .03), ok: () => tone(760, .1, 0, .05), send: () => { tone(523, .12, 0, .06); tone(784, .2, .09, .06); }, notif: () => { tone(880, .14, 0, .07); tone(1175, .26, .13, .07); } };
})();
addEventListener("pointerdown", e => { if (e.target.closest?.("button, a.ni, a.bell, a.action, a.pillbtn, a.card, .opt, .chip, summary")) sfx.tap(); }, { passive: true });

addEventListener("pointerdown", e => {                              // précharge la boîte dès que le doigt touche le menu
  if (cfg?.user && e.target.closest?.("a[href='/boite'], a[href='/jouer']")) api("inbox").catch(() => { });
  if (e.target.closest?.("button, a.ni, a.bell, .chip") && store.get("hap") !== "0") navigator.vibrate?.(6);
}, { passive: true });

/* ───────── état ───────── */
let cfg, tab = "all", range = 7, ob = { m: 7, y: new Date().getFullYear() - 18, ageOk: false, plat: "instagram", pseudo: "" };
const store = {
  get: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* stockage bloqué */ } },
};

/* ───────── reprise de session : tout est gardé en local, on repart d'où on s'était arrêté ───────── */
try { Object.assign(ob, JSON.parse(store.get("ob") || "{}")); } catch { /* brouillon illisible */ }
const RESUME = /^\/(jouer|boite|reglages|perso)(\/|$)/;
let restoreY = null, launched = false;
const saveState = () => {
  try { if (cfg?.user && RESUME.test(location.pathname)) store.set("st", JSON.stringify({ p: location.pathname, y: Math.round(scrollY), t: tab, r: range, at: Date.now() })); } catch { /* stockage bloqué */ }
};
window.mdSave = saveState;
addEventListener("pagehide", saveState);
document.addEventListener("visibilitychange", () => { if (document.hidden) saveState(); });
let scrollT; addEventListener("scroll", () => { clearTimeout(scrollT); scrollT = setTimeout(saveState, 400); }, { passive: true });

/* ───────── mises à jour de l'app ───────── */
let upd = null;
const plural = (n, a, b) => n + " " + (n > 1 ? b : a);
async function checkUpdate() {
  try {
    const r = await fetch("/version.json?_=" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
    const d = await r.json(), rel = Array.isArray(d.releases) ? d.releases : [], cur = store.get("ver");
    if (!d.v) return;
    if (!cur) { store.set("ver", d.v); return; }                       // première ouverture : on note la version
    if (cur === d.v) { upd = null; $("#upd")?.remove(); if (sheetEl?.id === "sheet-upd") closeSheet(); return; }
    const i = rel.findIndex(x => x.v === cur), fresh = i === -1 ? rel.slice(0, 1) : rel.slice(0, i);
    const notes = fresh.flatMap(x => x.notes || []), same = upd?.v === d.v;
    upd = { v: d.v, n: notes.length || 1, notes, force: !!d.force, dismissed: same && upd.dismissed, shown: same && upd.shown };
    if (!same || !$("#upd") || (upd.force && !sheetEl)) showUpdate();
  } catch { /* hors ligne */ }
}
function showUpdate() {
  $("#upd")?.remove();
  if (!upd || (upd.dismissed && !upd.force)) return;
  const b = h("div", { id: "upd", className: "upd", role: "status" },
    h("button", { type: "button", className: "upd-main", onclick: () => openUpdate() },
      h("span", { className: "si" }, ico(ICONS.refresh)),
      h("span", { className: "upd-t" }, h("b", {}, "Mise à jour disponible"), h("span", { className: "sub" }, plural(upd.n, "nouveauté", "nouveautés") + " · touche pour voir"))),
    btn("Mettre à jour", applyUpdate, "pillbtn pri"),
    upd.force ? null : h("button", { type: "button", className: "dlb-x", ariaLabel: "Plus tard", onclick: () => { upd.dismissed = true; b.remove(); } }, "×"));
  document.body.append(b);
  if (!sheetEl && (!upd.shown || upd.force)) { upd.shown = true; openUpdate(); }        // la fenêtre s'ouvre toute seule dès qu'une version est détectée
}
function openUpdate() {
  if (!upd) return;
  sheet("upd", "Mise à jour", [
    h("div", { className: "updhero" },
      h("span", { className: "updico" }, ico(ICONS.refresh)),
      h("b", {}, "Nouvelle version disponible"),
      h("span", { className: "updchip" }, plural(upd.n, "nouveauté", "nouveautés")),
      h("p", { className: "muted" }, "L’app se relance et tu reprends exactement là où tu en étais.")),
    upd.notes.length ? lst(...upd.notes.map(t => h("div", { className: "srow info tip done" }, h("span", { className: "tipk" }, ico(ICONS.check)), h("span", { className: "sl" }, t)))) : null
  ], { closable: !upd.force, foot: [
    pbtn("Mettre à jour et relancer", applyUpdate, "pri", ICONS.refresh),
    upd.force ? null : pbtn("Plus tard", () => { upd.dismissed = false; closeSheet(); }, "soft")] });
}
async function applyUpdate() {
  saveState();                                                         // on garde la page, le défilement et les brouillons
  toast("Mise à jour…");
  document.querySelectorAll("#upd button, .sheet button").forEach(b => { b.disabled = true; });
  document.body.classList.add("updating");
  try { for (const k of await caches.keys()) await caches.delete(k); } catch { /* pas de cache */ }
  try { await Promise.all(["/app.js", "/style.css", "/boot.js", "/index.html"].map(u => fetch(u, { cache: "reload" }).catch(() => { }))); } catch { /* hors ligne */ }
  try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch { /* sans service worker */ }
  if (upd) store.set("ver", upd.v);
  try { if (typeof native?.restart === "function") { native.restart(); return; } } catch { /* ancien pont */ }
  try { native?.clearCache?.(); } catch { /* ancien pont */ }
  location.replace(RESUME.test(location.pathname) ? "/" : location.href);   // relance : l'état sauvegardé est restauré
}
checkUpdate();
setInterval(() => { if (!document.hidden) checkUpdate(); }, 60000);   // une petite requête par minute, pas plus
addEventListener("online", checkUpdate); addEventListener("focus", checkUpdate);
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkUpdate(); });
const qText = () => cfg?.user?.prompt || PROMPTS[0], qSuffix = () => "", qPrompt = fallback => fallback;
const LEVELS = [[0, "Brume"], [1, "Petit fantôme"], [5, "Esprit"], [15, "Spectre"], [40, "Fantôme d’élite"], [100, "Légende"], [200, "Mythe"]];
function touchStreak() {
  const d = new Date().toDateString(), last = store.get("sd");
  if (last === d) return +store.get("sn") || 1;
  const n = last === new Date(Date.now() - 864e5).toDateString() ? (+store.get("sn") || 0) + 1 : 1;
  store.set("sd", d); store.set("sn", n);
  try { const hs = JSON.parse(store.get("hist") || "[]"); hs.push(d); store.set("hist", JSON.stringify(hs.slice(-30))); } catch { /* historique illisible */ }
  if ([3, 7, 14, 30, 100].includes(n)) setTimeout(() => toast(" " + n + " jours d’affilée, bravo !"), 800);
  return n;
}
/* Alerte en direct : son, bulle, notification système, pastille sur l'icône */
let lastUnread = null, liveT;
function noteUnread(c) {
  const n = c.user ? c.user.unread : 0;
  if (c.user && lastUnread !== null && n > lastUnread) {
    sfx.notif(); toast(" Nouveau message anonyme !");
    if (!native && localStorage.getItem("alerts") !== "0" && "Notification" in window && Notification.permission === "granted" && document.hidden)
      navigator.serviceWorker?.ready.then(r => r.showNotification("MistDrop", { body: n > 1 ? n + " messages non lus" : "Tu as un nouveau message anonyme", icon: "/icon-192.png", badge: "/icon-192.png", tag: "msg", renotify: true, data: "/boite" }));
  }
  const grew = lastUnread !== null && n > lastUnread; lastUnread = c.user ? n : null;
  if (n) navigator.setAppBadge?.(n); else navigator.clearAppBadge?.();
  document.title = (n ? "(" + n + ") " : "") + "MistDrop, les messages anonymes";
  return grew;
}
function liveInit() {
  if (liveT) return;
  const poll = async () => {
    if (!cfg?.user) return;
    try {
      const c = await api("config"); if (!c.user) return;
      cfg = c; const grew = noteUnread(c); refreshNav();
      if (grew) cache.delete("inbox");
      if (grew && ["/boite", "/jouer"].includes(location.pathname)) start();
    } catch { /* hors ligne */ }
  };
  liveT = setInterval(() => { if (!document.hidden) poll(); }, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });
}
const pf = () => NET[store.get("pf")] ? store.get("pf") : "instagram";

/* ───────── helpers DOM ───────── */
function h(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; }
const ico = (d, cls = "") => h("span", { className: "ico " + cls, innerHTML: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>` });
const card = (...k) => h("div", { className: "card" }, ...k);
const ttl = t => h("h1", { className: "ttl" }, t);
const mascot = (c = "") => h("img", { src: "/logo.png", className: "mascot " + c, alt: "Logo MistDrop", width: 88, height: 88 });
const link = (label, href, cls = "btn") => h("a", { href, className: cls }, label);
const sec = (a, b) => h("h2", { className: "sec" }, a, b && h("small", {}, b));
const screen = (cls, ...k) => h("div", { className: "screen " + cls }, h("div", { className: "inner" }, ...k));
const back = () => h("button", { type: "button", className: "bk", ariaLabel: "Retour", onclick: () => history.back() }, ico(ICONS.left));
const backLink = () => { const a = link("", "/boite", "ib"); a.ariaLabel = "Retour à la boîte"; a.append(ico(ICONS.left)); return a; };

function toast(text) {
  $("#toast")?.remove();
  const e = h("div", { id: "toast", role: "alert" }, ico(ICONS.bell), text);
  document.body.append(e);
  setTimeout(() => { e.classList.add("out"); setTimeout(() => e.remove(), 300); }, 4200);
}
const act = fn => async e => { e?.preventDefault?.(); try { await fn(e); } catch (x) { toast(x.message); } };
const btn = (label, fn, cls = "") => h("button", { type: "button", className: cls, onclick: act(fn) }, label);
const pbtn = (label, fn, cls, icon) => { const b = btn("", fn, "pillbtn " + cls); if (icon) b.append(ico(icon)); b.append(label); return b; };

async function rawApi(path, method = "GET", body) {
  let res, data;
  try { res = await fetch("/api/" + path, { method, body: body && JSON.stringify(body) }); }
  catch { throw new Error("Connexion impossible. Vérifie ton réseau."); }
  try { data = await res.json(); } catch { throw new Error("Le serveur ne répond pas correctement (" + res.status + ")."); }
  if (!res.ok) throw new Error(data.error || "Erreur " + res.status);
  return data;
}
const cache = new Map();
async function api(path, method = "GET", body) {
  if (method === "GET" && path === "inbox") {                       // boîte : réutilisée 10 s, jamais chargée deux fois en même temps
    const c = cache.get(path);
    if (c && Date.now() - c.t < 10000) return c.p;
    if (c && Date.now() - c.t < 60000) {
      c.t = Date.now();
      rawApi(path).then(d => { if (cache.get(path) === c) c.p = Promise.resolve(d); }).catch(() => { });
      return c.p;
    }
    const p = rawApi(path); cache.set(path, { t: Date.now(), p }); p.catch(() => cache.delete(path)); return p;
  }
  const d = await rawApi(path, method, body);
  if (method !== "GET") {
    cache.clear();
    if (/^(register|login|logout|password|account)$/.test(path)) cfg = null;                 // l'état de connexion change
    else if (path.startsWith("msg/")) rawApi("config").then(c => { cfg = c; noteUnread(c); refreshNav(); }).catch(() => { });
  }
  return d;
}
const save = async o => { await api("settings", "POST", { words: cfg.user.words, open: cfg.user.open, ...o }); cfg = await api("config"); };

/* ───────── utilitaires ───────── */
const myUrl = () => location.origin + "/@" + cfg.user.pseudo;
const copy = async url => { await navigator.clipboard.writeText(url); toast("Lien copié"); };
const dayIdx = t => Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t * 1000).setHours(0, 0, 0, 0)) / 864e5);
const ago = t => {
  const s = Math.max(1, Math.floor(Date.now() / 1000 - t)), f = (n, u) => `il y a ${n} ${u}${n > 1 && u !== "mois" ? "s" : ""}`;
  return s < 60 ? f(s, "seconde") : s < 3600 ? f(Math.floor(s / 60), "minute") : s < 86400 ? f(Math.floor(s / 3600), "heure") : s < 604800 ? f(Math.floor(s / 86400), "jour")
    : new Date(t * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
};
const fmtN = n => Number(n).toLocaleString("fr-FR");
function countUp(el, to) {
  if (reduced || to < 2) return void (el.textContent = fmtN(to));
  const t0 = performance.now(), d = 900;
  const step = t => { const k = Math.min(1, (t - t0) / d); el.textContent = fmtN(Math.round(to * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ───────── carte de story ───────── */
const logoReady = new Promise(r => { const i = Object.assign(new Image(), { src: "/logo.png", onload: () => r(i), onerror: () => r(null) }); });

/* options de partage, gardées en local */
const enc = encodeURIComponent;
const SHARE_DEF = { fmt: "story", sty: "night", link: "1", mlink: "1", mode: "img" };
const shareOpt = k => store.get("s_" + k) ?? SHARE_DEF[k];
const setOpt = (k, v) => store.set("s_" + k, v);
const MESSAGES = ["Écris-moi anonymement", "Dis-moi ce que tu penses vraiment", "Pose-moi une question, je ne saurai pas qui c’est", "Un secret ? Une confession ? Je t’écoute"];
const shareMsg = () => store.get("s_msg") || MESSAGES[0];
const msgText = (withLink = true, m = shareMsg()) => m + (withLink ? "\n" + myUrl() : "");
const IMG_FORMATS = { story: { name: "Story 9:16", w: 1080, h: 1920 }, square: { name: "Carré 1:1", w: 1080, h: 1080 } };
const IMG_THEMES = {
  custom: { name: "Perso", bg: ["#000"], pill: "rgba(0,0,0,.3)", ink: "#fff", foot: "#fff" },
  night: { name: "Sombre", bg: ["#0d0c12"], pill: "#1c1a25", ink: "#f1eff7", foot: "#8b8898" },
  light: { name: "Clair", bg: ["#f3f3f7"], pill: "#ffffff", ink: "#15151b", foot: "#6c6a78" },
  aurora: { name: "Aurore", bg: ["#2a1752", "#7c3aed", "#ff7a3d"], pill: "rgba(255,255,255,.2)", ink: "#ffffff", foot: "rgba(255,255,255,.85)" },
  net: { name: "Couleur", bg: null, pill: "rgba(0,0,0,.3)", ink: "#ffffff", foot: "rgba(255,255,255,.9)" },
};

/* autres canaux : message + lien */
const MSG_WEB = {
  whatsapp: t => "https://wa.me/?text=" + enc(t),
  telegram: (t, u) => "https://t.me/share/url?url=" + enc(u) + "&text=" + enc(t.replace(u, "").trim()),
  x: (t, u) => "https://x.com/intent/post?text=" + enc(t.replace(u, "").trim()) + "&url=" + enc(u),
  messenger: (t, u) => "fb-messenger://share?link=" + enc(u),
  facebook: (t, u) => "https://www.facebook.com/sharer/sharer.php?u=" + enc(u),
  sms: t => "sms:?&body=" + enc(t),
  mail: t => "mailto:?subject=" + enc("MistDrop") + "&body=" + enc(t),
};
const EXTRA = {
  messenger: { name: "Messenger", pkg: "com.facebook.orca", icon: ICONS.messenger },
  sms: { name: "SMS", pkg: "", icon: ICONS.chat },
  mail: { name: "E-mail", pkg: "", icon: ICONS.mail },
  facebook: { name: "Facebook", pkg: "com.facebook.katana", icon: ICONS.facebook },
};
const chan = k => NET[k] || EXTRA[k];
const HINT = {
  snapchat: "Lien copié. Dans ton snap : touche le trombone, puis colle le lien.",
  instagram: "Lien copié. Dans ta story : sticker « Lien », puis colle-le.",
  tiktok: "Lien copié. Colle-le dans ta bio TikTok.",
};

function paintBg(x, W, H, T, color) {
  if (T.bg && T.bg.length === 1) { x.fillStyle = T.bg[0]; x.fillRect(0, 0, W, H); return; }
  if (T.bg) {
    const g = x.createLinearGradient(0, 0, W * .6, H); T.bg.forEach((c, i) => g.addColorStop(i / (T.bg.length - 1), c));
    x.fillStyle = g; x.fillRect(0, 0, W, H); return;
  }
  x.fillStyle = color; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.6)");
  x.fillStyle = g; x.fillRect(0, 0, W, H);
}

/* Carte : { head, body, color, url, fmt, sty, link } → PNG (story 1080×1920 ou carré 1080×1080) */
const storyBlob = async o => { const c = await storyCanvas(o); return new Promise(r => c.toBlob(r, "image/png")); };
async function storyCanvas({ scale = 1, head, body, color, url, fmt = shareOpt("fmt"), sty = shareOpt("sty"), link = shareOpt("link") === "1" }) {
  const [logo] = await Promise.all([logoReady, document.fonts.load('700 80px Inter'), document.fonts.load('500 40px Inter')]);
  const F = IMG_FORMATS[fmt] || IMG_FORMATS.story, T = IMG_THEMES[sty] || IMG_THEMES.night, sq = F === IMG_FORMATS.square, W = F.w, HH = F.h;
  const L = sq ? { x: 110, y: 100, w: 860, h: 600, band: 160, pill: 770, logo: 930, name: 1038, k: .85, ls: 72 }
    : { x: 80, y: 520, w: 920, h: 760, band: 210, pill: 1400, logo: 1640, name: 1820, k: 1, ls: 120 };
  const SANS = 'Inter, system-ui, sans-serif';
  const P = sty === "custom" ? custom() : null, mine = P && head === HEAD, rad = P ? P.radius : 56;
  const FONT = P ? (FONTS[P.font] || FONTS.sans)[1] : SANS;
  if (P && !sq) L.y += P.y;
  if (mine) { color = P.band; head = P.title.trim() || head; }
  const c = h("canvas", { width: W * scale, height: HH * scale }), x = c.getContext("2d");
  x.scale(scale, scale);
  if (P) await paintCustom(x, W, HH, P); else paintBg(x, W, HH, T, color);

  x.save(); x.shadowColor = "rgba(0,0,0,.28)"; x.shadowBlur = 70 * scale; x.shadowOffsetY = 24 * scale;
  x.globalAlpha = P ? P.alpha / 100 : 1; x.fillStyle = P ? P.card : "#fbfaff"; x.beginPath(); x.roundRect(L.x, L.y, L.w, L.h, rad); x.fill(); x.restore();
  x.save(); x.beginPath(); x.roundRect(L.x, L.y, L.w, L.h, rad); x.clip(); x.fillStyle = color; x.fillRect(L.x, L.y, L.w, L.band); x.restore();

  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = P ? P.headInk : "#1a1626";
  x.font = "500 " + Math.round(44 * L.k) + "px " + SANS; x.fillText(head, W / 2, L.y + L.band / 2, L.w - 120);
  x.fillStyle = P ? P.ink : "#1a1626";

  const size = Math.round((body.length > 90 ? 52 : body.length > 45 ? 64 : 80) * L.k * (P ? P.size / 100 : 1));
  x.font = `700 ${size}px ${FONT}`;
  const lines = []; let line = "";
  for (const w of body.split(/\s+/)) {
    const n = line ? line + " " + w : w;
    if (x.measureText(n).width > L.w - 140 && line) { lines.push(line); line = w; } else line = n;
  }
  lines.push(line);
  const shown = lines.slice(0, 6), lh = size * 1.12, mid = L.y + L.band + (L.h - L.band) / 2;
  if (lines.length > 6) shown[5] += "…";
  shown.forEach((l, i) => x.fillText(l, W / 2, mid + (i - (shown.length - 1) / 2) * lh, L.w - 120));

  if (link) {
    x.fillStyle = T.pill; x.beginPath(); x.roundRect((W - 800) / 2, L.pill, 800, 112, 56); x.fill();
    if (sty === "light") { x.strokeStyle = "rgba(0,0,0,.1)"; x.lineWidth = 2; x.stroke(); }
    x.fillStyle = P ? P.foot : T.ink; x.font = "500 40px " + SANS; x.fillText(url, W / 2, L.pill + 57, 740);
  }
  if (logo && (!P || P.logo)) { x.save(); x.beginPath(); x.roundRect((W - L.ls) / 2, L.logo, L.ls, L.ls, L.ls * .27); x.clip(); x.drawImage(logo, (W - L.ls) / 2, L.logo, L.ls, L.ls); x.restore(); }
  x.fillStyle = P ? P.foot : T.foot; x.font = "500 " + (sq ? 34 : 38) + "px " + SANS; x.fillText("MistDrop", W / 2, L.name);
  return c;
}

/* ───────── Personnalisé : studio de story ───────── */
const CUSTOM_DEF = { bg1: "#2a1752", bg2: "#ff7a3d", angle: 160, pattern: "none", card: "#fbfaff", band: "#d8c9ff", headInk: "#1a1626", ink: "#1a1626", foot: "#ffffff", title: "", font: "sans", size: 100, radius: 56, alpha: 100, y: 0, logo: true, deco: "", decoColor: "#ffffff" };
const FONTS = { sans: ["Moderne", "Inter, system-ui, sans-serif"], serif: ["Élégante", "Georgia, serif"], fun: ["Fun", "'Comic Sans MS', 'Chalkboard SE', cursive"], mono: ["Machine", "'Courier New', monospace"], bold: ["Impact", "Impact, 'Arial Black', sans-serif"] };
const custom = () => { try { return { ...CUSTOM_DEF, ...JSON.parse(store.get("custom") || "{}") }; } catch { return { ...CUSTOM_DEF }; } };
const imgs = new Map();                                              // chaque image n'est décodée qu'une fois
const loadImg = src => {
  if (!imgs.has(src)) {
    if (imgs.size > 30) imgs.clear();
    imgs.set(src, new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }));
  }
  return imgs.get(src);
};
let photo = store.get("photo") || "";

async function paintCustom(x, W, H, P) {
  const a = P.angle * Math.PI / 180, dx = Math.sin(a) * W / 2, dy = -Math.cos(a) * H / 2;
  const g = x.createLinearGradient(W / 2 - dx, H / 2 - dy, W / 2 + dx, H / 2 + dy); g.addColorStop(0, P.bg1); g.addColorStop(1, P.bg2);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const img = photo && await loadImg(photo);
  if (img) { const k = Math.max(W / img.width, H / img.height); x.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k); }
  x.fillStyle = x.strokeStyle = "rgba(255,255,255,.16)"; x.lineWidth = 18;
  if (P.pattern === "dots") { x.beginPath(); for (let i = 40; i < W; i += 90) for (let j = 40; j < H; j += 90) { x.moveTo(i + 9, j); x.arc(i, j, 9, 0, 7); } x.fill(); }
  if (P.pattern === "lines") for (let i = -H; i < W; i += 90) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); }
  if (P.pattern === "rings") for (let r = 120; r < H; r += 140) { x.beginPath(); x.arc(W / 2, H / 2, r, 0, 7); x.stroke(); }
  if (ICONS[P.deco]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 24 24" fill="none" stroke="${P.decoColor}" color="${P.decoColor}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONS[P.deco]}</svg>`;
    const i = await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
    if (i) [[.13, .09, 150, -.3], [.84, .16, 110, .25], [.5, .06, 80, 0], [.1, .77, 100, .3], [.89, .83, 160, -.2]].forEach(([px, py, s, r]) => { x.save(); x.translate(W * px, H * py); x.rotate(r); x.drawImage(i, -s / 2, -s / 2, s, s); x.restore(); });
  }
}

const shrink = async file => {
  const url = URL.createObjectURL(file), i = await loadImg(url); URL.revokeObjectURL(url);
  if (!i) throw new Error("Image illisible.");
  const k = Math.min(1, 1600 / Math.max(i.width, i.height)), c = h("canvas", { width: i.width * k, height: i.height * k });
  c.getContext("2d").drawImage(i, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .82);
};

const PRESETS = [["Aurore", "#2a1752", "#ff7a3d", "#d8c9ff"], ["Violet", "#12051f", "#a21caf", "#f0abfc"], ["Océan", "#03254c", "#2ec4e6", "#bfe3ff"], ["Bonbon", "#ff5c93", "#ffc4d9", "#ffe2a8"], ["Forêt", "#0b3d2e", "#7bd88f", "#c0f0d8"], ["Nuit", "#050507", "#2b2742", "#8b5cf6"], ["Feu", "#7a0c0c", "#ffb000", "#ffe2a8"], ["Mono", "#000000", "#555560", "#ffffff"]];

function studio() {
  let P = custom(), tab = "presets", mine = [], busy = false, dirty = false, saveT;
  const view = h("canvas", { className: "s2-view", ariaLabel: "Aperçu de ta story" }), panel = h("div", { className: "s2-panel card" }), tabs = h("div", { className: "s2-tabs", role: "tablist" });
  const data = () => ({ head: HEAD, body: qText(), color: P.band });
  const opts = () => ({ ...data(), url: myUrl().replace(/^https?:\/\//, ""), sty: "custom" });
  // aperçu dessiné directement à petite taille : pas d'encodage PNG à chaque réglage
  const paint = async () => {
    if (busy) { dirty = true; return; }
    busy = true;
    try {
      do { dirty = false; const c = await storyCanvas({ ...opts(), scale: .4 }); view.width = c.width; view.height = c.height; view.getContext("2d").drawImage(c, 0, 0); } while (dirty);
    } finally { busy = false; }
  };
  const keep = () => { store.set("custom", JSON.stringify(P)); setOpt("sty", "custom"); };
  const set = o => {
    Object.assign(P, o); keep(); store.set("customAt", String(Date.now())); requestAnimationFrame(paint);
    clearTimeout(saveT); saveT = setTimeout(() => rawApi("styles", "POST", { name: "", data: P }).catch(() => { }), 1200);
  };
  const color = (k, label) => h("label", { className: "s2-color" }, h("input", { type: "color", value: P[k], oninput: e => set({ [k]: e.target.value }) }), label);
  const range = (k, label, min, max) => h("label", { className: "s2-range" }, label, h("input", { type: "range", min, max, value: P[k], oninput: e => set({ [k]: +e.target.value }) }));
  const chip = (label, on, fn, icon) => h("button", { type: "button", className: "chip" + (on ? " on" : ""), onclick: act(fn) }, icon ? ico(ICONS[icon]) : null, label);
  const chips = (k, list) => h("div", { className: "chips wrap" }, ...list.map(([v, l, icon]) => chip(l, P[k] === v, () => { set({ [k]: v }); draw(); }, icon)));
  const swatch = (name, o, del) => {
    const dot = h("i"); dot.style.background = `linear-gradient(160deg, ${o.bg1}, ${o.bg2})`;
    const band = h("b"); band.style.background = o.band; dot.append(band);
    return h("div", { className: "s2-pre" }, h("button", { type: "button", onclick: () => { set({ ...o }); draw(); } }, dot, h("span", {}, name)),
      del ? h("button", { type: "button", className: "s2-del", ariaLabel: "Supprimer " + name, onclick: act(del) }, ico(ICONS.x)) : null);
  };
  const reload = async () => { mine = (await rawApi("styles")).filter(s => s.name); draw(); };
  const PANES = {
    presets: () => {
      const name = h("input", { maxLength: 30, placeholder: "Nom de ton preset", ariaLabel: "Nom du preset" });
      return [h("h3", {}, "Mes presets"), mine.length ? h("div", { className: "s2-grid" }, ...mine.map(s => swatch(s.name, s.data, async () => { await api("styles", "DELETE", { name: s.name }); await reload(); }))) : h("p", { className: "muted" }, "Règle ta story, donne-lui un nom et enregistre-la."),
        h("div", { className: "s2-save" }, name, pbtn("Enregistrer", async () => { const n = name.value.trim(); if (!n) throw new Error("Donne un nom au preset."); await api("styles", "POST", { name: n, data: P }); toast("Preset enregistré"); await reload(); }, "pri", ICONS.check)),
        h("h3", {}, "Modèles"), h("div", { className: "s2-grid" }, ...PRESETS.map(([n, bg1, bg2, band]) => swatch(n, { ...CUSTOM_DEF, bg1, bg2, band })))];
    },
    colors: () => [h("div", { className: "s2-colors" }, color("bg1", "Fond 1"), color("bg2", "Fond 2"), color("band", "Bandeau"), color("headInk", "Titre"), color("card", "Carte"), color("ink", "Question"), color("foot", "Bas"), color("decoColor", "Icônes"))],
    bg: () => {
      const file = h("input", { type: "file", accept: "image/*", hidden: true, onchange: act(async e => { if (!e.target.files[0]) return; photo = await shrink(e.target.files[0]); store.set("photo", photo); set({}); draw(); }) });
      return [range("angle", "Angle du dégradé", 0, 360), chips("pattern", [["none", "Uni"], ["dots", "Points"], ["lines", "Rayures"], ["rings", "Cercles"]]), file,
        pbtn("Mettre ma photo", () => file.click(), "soft", ICONS.image),
        photo ? pbtn("Retirer la photo", () => { photo = ""; store.set("photo", ""); set({}); draw(); }, "soft", ICONS.trash) : null,
        h("p", { className: "muted" }, "La photo reste sur cet appareil.")];
    },
    text: () => [h("input", { maxLength: 40, value: P.title, placeholder: "Titre : " + HEAD, ariaLabel: "Titre du bandeau", oninput: e => set({ title: e.target.value }) }), chips("font", Object.entries(FONTS).map(([k, v]) => [k, v[0]])), range("size", "Taille de la question", 60, 150)],
    shape: () => [range("radius", "Arrondi", 0, 100), range("alpha", "Opacité de la carte", 30, 100), range("y", "Hauteur de la carte (Story)", -300, 80), chips("logo", [[true, "Avec logo"], [false, "Sans logo"]]),
      h("div", { className: "chips wrap" }, ...Object.entries(IMG_FORMATS).map(([k, v]) => chip(v.name, shareOpt("fmt") === k, () => { setOpt("fmt", k); set({}); draw(); })))],
    icons: () => [chips("deco", [["", "Aucune"], ["heart", "Cœurs", "heart"], ["star", "Étoiles", "star"], ["flame", "Flammes", "flame"], ["chat", "Bulles", "chat"], ["mail", "Lettres", "mail"], ["lock", "Secrets", "lock"]])],
  };
  const TABS = [["presets", "Presets", "star"], ["colors", "Couleurs", "palette"], ["bg", "Fond", "image"], ["text", "Texte", "text"], ["shape", "Carte", "set"], ["icons", "Icônes", "heart"]];
  function draw() {
    tabs.replaceChildren(...TABS.map(([k, l, i]) => h("button", { type: "button", role: "tab", ariaSelected: String(tab === k), className: tab === k ? "on" : "", onclick: () => { tab = k; draw(); } }, ico(ICONS[i]), l)));
    panel.replaceChildren(...PANES[tab]().filter(Boolean));
  }
  keep(); draw(); requestAnimationFrame(paint);
  // synchro : le style le plus récent gagne (compte ↔ appareil)
  rawApi("styles").then(list => {
    mine = list.filter(s => s.name);
    const cur = list.find(s => !s.name);
    if (cur && cur.at * 1000 > +(store.get("customAt") || 0)) { P = { ...CUSTOM_DEF, ...cur.data }; keep(); paint(); }
    draw();
  }).catch(() => { });
  const side = h("div", { className: "s2-side" }, view, h("div", { className: "s2-actions" },
    pbtn("Partager", () => openShare(pf(), data()), "pri", ICONS.share),
    pbtn("Enregistrer l’image", async () => download(await storyBlob(opts())), "soft", ICONS.down)));
  return h("div", { className: "s2" }, side, h("div", { className: "s2-ctl" }, tabs, panel));
}

/* petit autocollant : juste le lien, à ajouter en sticker photo */
async function linkStickerBlob(url) {
  const [logo] = await Promise.all([logoReady, document.fonts.load('600 48px Inter')]);
  const c = h("canvas", { width: 960, height: 220 }), x = c.getContext("2d");
  x.save(); x.shadowColor = "rgba(0,0,0,.25)"; x.shadowBlur = 24; x.shadowOffsetY = 8;
  x.fillStyle = "#ffffff"; x.beginPath(); x.roundRect(30, 20, 900, 160, 80); x.fill(); x.restore();
  if (logo) { x.save(); x.beginPath(); x.roundRect(62, 52, 96, 96, 28); x.clip(); x.drawImage(logo, 62, 52, 96, 96); x.restore(); }
  x.fillStyle = "#15151b"; x.textAlign = "left"; x.textBaseline = "middle"; x.font = "600 48px Inter, system-ui, sans-serif"; x.fillText(url, 186, 102, 720);
  return new Promise(r => c.toBlob(r, "image/png"));
}
const toB64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(",")[1]); f.readAsDataURL(blob); });
const download = (blob, name = "mistdrop-story.png") => {
  if (native) return blob.type === "image/png" ? toB64(blob).then(b => native.shareImage(b, "")) : blob.text().then(t => native.shareText(name, t));
  const a = h("a", { href: URL.createObjectURL(blob), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
const ownCard = net => ({ head: HEAD, body: qText(), color: NET[net].color });
const markGoal = card => {
  if (card?.head === HEAD && store.get("sh") !== new Date().toDateString()) { store.set("sh", new Date().toDateString()); return true; }
  return false;
};

/* Image + lien : partage natif (le lien part dans le texte et dans le presse-papiers), sinon enregistre l'image et ouvre le réseau */
async function sendImage(net, card, o = {}) {
  const url = myUrl(), text = o.text ?? msgText(true, card.msg);
  const blob = await storyBlob({ ...card, url: url.replace(/^https?:\/\//, "") });
  navigator.clipboard?.writeText(url).catch(() => { });
  const tip = (markGoal(card) ? " Objectif du jour validé ! " : "") + (HINT[net] || "Lien copié");
  if (native) {
    const b64 = await toB64(blob), pkg = o.any ? "" : (chan(net)?.pkg || "");
    toast(tip);
    try { native.shareImage(b64, pkg, text); } catch { native.shareImage(b64, pkg); }   // l'ancien pont n'a pas le texte
    return;
  }
  const file = new File([blob], "mistdrop-story.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], text, title: "MistDrop" }); toast(tip); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  download(blob);
  let pasted = false;
  try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); pasted = true; } catch { /* non supporté */ }
  const n = chan(net) || NET.instagram;
  toast(pasted ? `Image copiée et enregistrée. Colle-la dans ta story ${n.name}.` : `Image enregistrée, lien copié. Ajoute-la à ta story ${n.name}.`);
  if (o.any) return;
  if (touch && n.app) setTimeout(() => { location.href = n.app; }, 1000);
  else if (n.web) setTimeout(() => open(n.web(url), "_blank", "noopener"), 1000);
}

/* Message + lien, sans image */
async function sendMessage(k, o = {}) {
  const url = myUrl(), text = o.text ?? msgText(true), c = chan(k);
  const pre = markGoal(o.card) ? " Objectif du jour validé ! " : "";
  if (native) {
    toast(pre + "Lien inclus dans le message");
    try { if (k !== "more" && typeof native.shareTextTo === "function") return void native.shareTextTo(text, c?.pkg || ""); } catch { /* ancien pont */ }
    return void native.shareText("MistDrop", text);
  }
  if (k === "more") {
    if (navigator.share) { try { await navigator.share({ text }); } catch (e) { if (e.name !== "AbortError") throw e; } return; }
    await navigator.clipboard.writeText(text); return void toast(pre + "Message copié");
  }
  const web = MSG_WEB[k];
  if (web) {
    navigator.clipboard?.writeText(url).catch(() => { });
    const u = web(text, url);
    if (/^https?:/.test(u)) open(u, "_blank", "noopener"); else location.href = u;
    return;
  }
  await navigator.clipboard.writeText(text);
  toast(pre + `Message copié. Colle-le dans ${c.name}.`);
  if (touch && c.app) setTimeout(() => { location.href = c.app; }, 1000);
}

/* ───────── fenêtre (feuille du bas) ───────── */
let sheetEl = null, sheetGuard = false;
function closeSheet(viaPop) {
  if (!sheetEl) return false;
  sheetEl.remove(); sheetEl = null; document.body.classList.remove("lock");
  if (!viaPop && history.state?.sheet) { sheetGuard = true; history.back(); }
  if (upd && !upd.shown) setTimeout(showUpdate, 400);                   // une mise à jour attendait pendant qu'une autre fenêtre était ouverte
  return true;
}
function sheet(id, title, kids, { closable = true, foot } = {}) {
  const fresh = !sheetEl; sheetEl?.remove();
  const back = h("div", { id: "sheet-" + id, className: "sheet-back", onclick: e => { if (e.target === back && closable) closeSheet(); } },
    h("div", { className: "sheet", role: "dialog", ariaModal: "true", ariaLabel: title },
      h("div", { className: "sh-head" }, h("b", {}, title), closable ? h("button", { type: "button", className: "ib", ariaLabel: "Fermer", onclick: () => closeSheet() }, ico(ICONS.x)) : null),
      h("div", { className: "sh-body" }, ...kids.flat().filter(Boolean)),
      foot ? h("div", { className: "sh-foot" }, ...foot.filter(Boolean)) : null));
  back._closable = closable; sheetEl = back;
  document.body.append(back); document.body.classList.add("lock");
  if (fresh) history.pushState({ sheet: 1 }, "", location.href);
  return back.querySelector(".sh-body");
}
window.mdBack = () => sheetEl ? (sheetEl._closable !== false && closeSheet(), true) : false;
addEventListener("keydown", e => { if (e.key === "Escape" && sheetEl && sheetEl._closable !== false) closeSheet(); });

const toggleRow = (icon, label, sub, on, fn) => {
  const i = h("input", { type: "checkbox", checked: on }); i.onchange = act(() => fn(i.checked));
  return h("label", { className: "srow switch" }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)), i, h("i", { className: "trk" }));
};
const srowBtn = (icon, label, sub, fn) => h("button", { type: "button", className: "srow", onclick: act(fn) }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)));

/* Fenêtre « Partager » : logos des réseaux, puis options en dessous */
const SHARE_IMG = ["snapchat", "instagram", "whatsapp", "telegram", "x", "tiktok", "messenger", "facebook"];
const SHARE_MSG = ["whatsapp", "snapchat", "instagram", "telegram", "x", "tiktok", "messenger", "sms", "mail", "facebook"];
function openShare(net0, card) {
  net0 ||= pf(); card ||= ownCard(net0);
  let net = net0, mode = shareOpt("mode"), msg = card.msg || shareMsg(), tk = 0, objUrl = "", adv = false;
  const img = h("img", { className: "sh-prev", alt: "Aperçu de l’image" });
  const urlTxt = () => myUrl().replace(/^https?:\/\//, "");
  const build = () => storyBlob({ ...card, url: urlTxt() });
  const refresh = async () => {
    if (!adv || mode !== "img") return;
    const k = ++tk, b = await build(); if (k !== tk || !sheetEl) return;
    const old = objUrl; objUrl = URL.createObjectURL(b); img.src = objUrl; if (old) setTimeout(() => URL.revokeObjectURL(old), 2000);
  };
  const caption = () => msgText(shareOpt("mlink") === "1", msg), full = () => msgText(true, msg);
  const area = h("textarea", { maxLength: 140, ariaLabel: "Message", placeholder: "Ton message…", value: msg }), prev = h("div", { className: "msgprev" });
  const drawPrev = () => prev.replaceChildren(h("span", {}, msg || "…"), mode === "img" && shareOpt("mlink") !== "1" ? null : h("b", {}, urlTxt()));
  const saveMsg = () => store.set("s_msg", msg.trim() === MESSAGES[0] ? "" : msg.trim());
  area.oninput = () => { msg = area.value; saveMsg(); drawPrev(); };
  const body = sheet("share", "Partager mon lien", []);

  const draw = () => {
    const img_ = mode === "img", lbl = t => h("span", { className: "lbl" }, t);
    const tabs = h("div", { className: "tabs", role: "tablist" }, ...[["img", "Image"], ["msg", "Message"]].map(([k, l]) =>
      h("button", { type: "button", role: "tab", ariaSelected: String(mode === k), className: mode === k ? "on" : "", onclick: () => { mode = k; setOpt("mode", k); draw(); } }, l)));
    const chips = (obj, key) => h("div", { className: "chips wrap" }, ...Object.entries(obj).map(([k, v]) =>
      h("button", { type: "button", className: "chip" + (shareOpt(key) === k ? " on" : ""), onclick: () => { setOpt(key, k); draw(); } }, v.name)));
    const templates = h("div", { className: "chips wrap" }, ...MESSAGES.map(t =>
      h("button", { type: "button", className: "chip" + (msg === t ? " on" : ""), onclick: () => { msg = t; area.value = t; saveMsg(); draw(); } }, t)));
    const go1 = k => { if (NET[k]) { store.set("pf", k); net = k; } return img_ ? sendImage(k, card, { text: caption() }) : sendMessage(k, { text: full(), card }); };
    const cell = (k, name, icon, fn, i) => {
      const b = h("button", { type: "button", className: "action", onclick: act(fn) }, h("span", { className: "action-i b-" + k }, ico(icon)), h("span", {}, name));
      b.style.setProperty("--i", i); return b;
    };
    const keys = img_ ? SHARE_IMG : SHARE_MSG;
    const grid = h("div", { className: "actions sgrid", role: "group", ariaLabel: "Réseaux et applications" },
      ...keys.map((k, i) => cell(k, chan(k).name, chan(k).icon, () => go1(k), i)),
      cell("more", "Plus…", ICONS.more, () => img_ ? sendImage(net, card, { text: caption(), any: true }) : sendMessage("more", { text: full(), card }), keys.length));

    const options = lst(
      img_ && toggleRow(ICONS.link, "Lien visible sur l’image", "Affiche ton lien sous la carte", shareOpt("link") === "1", v => { setOpt("link", v ? "1" : "0"); refresh(); }),
      img_ && toggleRow(ICONS.text, "Lien dans le message", "Ajoute ton lien au texte envoyé avec l’image", shareOpt("mlink") === "1", v => { setOpt("mlink", v ? "1" : "0"); drawPrev(); }),
      srowBtn(ICONS.copy, "Copier le lien", urlTxt(), () => copy(myUrl())),
      srowBtn(ICONS.chat, "Copier le message + lien", "Prêt à coller où tu veux", async () => { await navigator.clipboard.writeText(full()); toast("Message copié"); }),
      img_ && srowBtn(ICONS.image, "Copier l’image", "Pour la coller dans une discussion", async () => { await navigator.clipboard.write([new ClipboardItem({ "image/png": build() })]); toast("Image copiée"); }),
      img_ && srowBtn(ICONS.down, "Enregistrer l’image", IMG_FORMATS[shareOpt("fmt")]?.name, async () => download(await build())),
      srowBtn(ICONS.tag, "Enregistrer l’autocollant lien", "Petite image avec ton lien, à ajouter en sticker", async () => download(await linkStickerBlob(urlTxt()), "mistdrop-lien.png")));

    const custom = h("details", { className: "faq sh-adv", open: adv },
      h("summary", {}, SI(ICONS.palette), img_ ? "Personnaliser l’image et le message" : "Personnaliser le message"),
      h("div", { className: "sh-advb" },
        img_ ? h("div", { className: "sh-prevbox" }, img) : null,
        img_ ? h("div", { className: "blk" }, lbl("Format"), chips(IMG_FORMATS, "fmt")) : null,
        img_ ? h("div", { className: "blk" }, lbl("Style"), chips(IMG_THEMES, "sty")) : null,
        h("div", { className: "blk" }, lbl(img_ ? "Message avec l’image" : "Ton message"), area, templates, prev)));
    custom.ontoggle = () => { adv = custom.open; if (adv) refresh(); };
    const guide = h("details", { className: "faq" }, h("summary", {}, SI(ICONS.help), "Comment mettre le lien dans ma story ?"),
      h("p", {}, "Instagram : ajoute l’image, touche le sticker « Lien » et colle le lien copié."),
      h("p", {}, "Snapchat : touche le trombone, puis colle le lien copié."),
      h("p", {}, "TikTok : pas de sticker lien, mets-le dans ta bio."),
      h("p", {}, "WhatsApp, Telegram, X, SMS : le lien part directement avec le message."));

    body.replaceChildren(
      h("p", { className: "sh-sub" }, img_ ? "Touche une app : l’image de ta carte part avec ton lien." : "Touche une app : ton message part avec ton lien."),
      tabs, grid,
      h("div", { className: "blk" }, h("h3", { className: "sh-t" }, "Options"), options),
      lst(custom, guide));
    drawPrev(); if (img_) refresh();
  };
  draw();
}
/* partage rapide (réglages) : direct, sans la fenêtre */
const shareStory = (net, card) => store.get("quick") !== "0" ? sendImage(net, card) : void openShare(net, card);

/* ───────── composants ───────── */
const sticker = (head, body, color = COLORS[0]) => {
  const e = h("div", { className: "stk" }, h("div", { className: "stk-top" }, head), h("div", { className: "stk-bot" }, body));
  e.style.setProperty("--c", color); return e;
};
const pills = (cur, pick) => {
  const box = h("div", { className: "pf", role: "group" });
  const draw = c => box.replaceChildren(...Object.entries(NET).map(([k, v]) =>
    h("button", { type: "button", className: k === c ? "on" : "", ariaPressed: String(k === c), onclick: () => { store.set("pf", k); pick(k); draw(k); } }, ico(v.icon), v.name)));
  draw(cur); return box;
};
const wheel = (items, idx, onchange, cls) => {
  const c = h("div", { className: "wheel " + cls, tabIndex: 0 }, h("div", { className: "wpad" }), ...items.map((t, i) => h("div", { className: "wi" + (i === idx ? " sel" : "") }, t)), h("div", { className: "wpad" }));
  let tm;
  c.onscroll = () => {
    const i = Math.max(0, Math.min(items.length - 1, Math.round(c.scrollTop / 44)));
    c.querySelectorAll(".wi").forEach((e, j) => e.classList.toggle("sel", j === i));
    clearTimeout(tm); tm = setTimeout(() => onchange(i), 50);
  };
  setTimeout(() => { c.scrollTop = idx * 44; }, 0);
  return c;
};
const pillInput = (name, ph, type = "text", prefix) => {
  const i = h("input", { name, placeholder: ph, type, ariaLabel: ph, autocomplete: type === "password" ? "current-password" : "off", autocapitalize: "none", spellcheck: false });
  return [h("label", { className: "pill" }, prefix && h("span", {}, prefix), i), i];
};
const nextBtn = label => h("button", { className: "white", disabled: true }, label);

/* graphique d'activité */
function activity(list) {
  const box = h("section", { className: "card act" });
  const draw = () => {
    const n = range, bins = Array(n).fill(0); let prev = 0;
    for (const m of list) { const d = dayIdx(m.at); if (d >= 0 && d < n) bins[n - 1 - d]++; else if (d >= n && d < 2 * n) prev++; }
    const cur = bins.reduce((s, v) => s + v, 0), mx = Math.max(...bins), top = mx ? bins.indexOf(mx) : -1;
    const delta = prev ? Math.round((cur - prev) / prev * 100) : null;
    const seg = h("div", { className: "seg" }, ...[7, 15, 30].map(r => h("button", { type: "button", className: r === range ? "on" : "", onclick: () => { range = r; draw(); } }, r + " j")));
    const bars = h("div", { className: "bars" }), labs = h("div", { className: "blabs" }), num = h("div", { className: "act-n" }, "0");
    bars.style.setProperty("--n", n); labs.style.setProperty("--n", n);
    bins.forEach((v, i) => {
      const bar = h("i", { className: "bar" + (i === top ? " top" : "") }, i === top ? h("span", { className: "bv" }, String(v)) : null);
      bar.style.setProperty("--h", Math.max(4, Math.round(v / (mx || 1) * 100)) + "%"); bar.style.setProperty("--k", i);
      bars.append(h("div", { className: "bc" }, bar));
      const d = new Date(); d.setDate(d.getDate() - (n - 1 - i));
      labs.append(h("small", { className: i === n - 1 ? "today" : "" }, n === 7 ? d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "") : i % (n > 15 ? 6 : 3) === 0 ? String(d.getDate()) : ""));
    });
    box.replaceChildren(
      h("div", { className: "act-h" }, "Activité", seg), num,
      h("p", { className: "cap" }, `${cur === 1 ? "message" : "messages"} sur ${n} jours`),
      ...(delta !== null ? [h("span", { className: "delta" + (delta < 0 ? " dn" : "") }, `${delta < 0 ? "↓" : "↑"} ${Math.abs(delta)} % vs période précédente`)] : []),
      bars, labs);
    countUp(num, cur);
  };
  draw(); return box;
}

/* ───────── navigation (menu en haut) ───────── */
const NAV = [["jouer", "/jouer", ICONS.home, "Accueil"], ["boite", "/boite", ICONS.inbox, "Boîte"], ["share", null, ICONS.share, "Partager"], ["chat", "/messages", '<path d="M3 5h13v9H8l-5 4z"/><path d="M16 9h5v12l-4-3h-7v-4"/>', "Messages"], ["profil", "/profil", ICONS.user, "Profil"]];
const navKey = () => { const s = location.pathname.split("/")[1]; return ["messages", "amis", "groupes", "groupe"].includes(s) ? "chat" : ["profil", "reglages", "perso", "classement"].includes(s) ? "profil" : s; };
const nav = () => {
  const cur = navKey(), unread = cfg.user?.unread || 0;
  const badge = () => unread ? h("i", { className: "nb" }, unread > 9 ? "9+" : String(unread)) : null;
  return h("div", { className: "topbar", id: "dock-nav", role: "banner" },
    h("a", { href: "/jouer", className: "brand" }, h("img", { src: "/logo.png", alt: "", width: 34, height: 34 }), "MistDrop"),
    h("nav", { className: "menu", ariaLabel: "Navigation principale" }, ...NAV.map(([k, href, ic, label]) => {
      const props = { className: "ni" + (k === cur ? " on" : "") + (k === "share" ? " ctr" : ""), ariaLabel: label, title: label };
      const kids = [ico(ic), h("span", { className: "nl" }, label), k === "boite" ? badge() : k === "chat" && cfg.user?.dmUnread ? h("i", { className: "nb" }, String(cfg.user.dmUnread)) : null];
      if (!href) return h("button", { type: "button", ...props, onclick: act(() => openShare(pf(), ownCard(pf()))) }, ...kids);
      return h("a", { href, ...props, onclick: () => { if (k === "boite") tab = "all"; } }, ...kids);
    })),
    h("div", { className: "tr" }, h("a", { href: "/messages", className: "bell", ariaLabel: "Messagerie privée", title: "Messagerie" }, ico(ICONS.send), cfg.user?.dmUnread ? h("i", { className: "nb" }, String(cfg.user.dmUnread)) : null), h("a", { href: "/dons", className: "bell heart", ariaLabel: "Soutenir MistDrop", title: "Dons" }, ico(ICONS.heart)),
      h("a", { href: "/boite", className: "bell", ariaLabel: "Messages", onclick: () => { tab = "all"; } }, ico(ICONS.bell), badge()),
      h("a", { href: "/reglages", className: "bell" + (cur === "set" ? " on" : ""), ariaLabel: "Réglages", title: "Réglages" }, ico(ICONS.set))));
};
const refreshNav = () => $("#dock-nav")?.replaceWith(nav());

/* ───────── téléchargement mis en avant ───────── */
const dlCard = () => h("a", { href: "/telecharger", className: "card dlcard" },
  h("span", { className: "dl-ico" }, ico(ICONS.down)),
  h("div", { className: "dl-t" }, h("b", {}, "Télécharge l’app Android"), h("p", {}, "Notifications, pastille sur l’icône et partage direct en story")),
  h("span", { className: "dl-go" }, "Télécharger"));
let apkP; const apkOnce = () => apkP ||= apkInfo();

/* ───────── blocs de liste (même style que les réglages) ───────── */
const SI = icon => h("span", { className: "si" }, ico(icon));
const gt = t => h("h2", { className: "gt" }, t);
const lst = (...rows) => h("div", { className: "sgroup" }, ...rows.flat().filter(Boolean));
const blk = (title, ...kids) => h("section", { className: "blk" }, title && gt(title), ...kids.filter(Boolean));
const sval = t => h("span", { className: "sv" }, String(t));
const info = (icon, label, sub, right) => h("div", { className: "srow info" }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)), right);
const lrow = (icon, label, sub, href, right, on) => h("a", { href, className: "srow", onclick: on }, SI(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)), right, ico(ICONS.right, "chev"));
const prog = n => h("div", { className: "prog", ariaHidden: "true" }, ...[1, 2, 3, 4].map(i => h("i", { className: i <= n ? "on" : "" })));
const head = (t, sub) => h("header", { className: "top" }, h("div", {}, h("h1", { className: "pgt" }, t), sub && h("p", { className: "cap" }, sub)));

/* ───────── vues ───────── */
const views = {
  splash() {
    const art = h("div", { className: "hero3" }, mascot("big"), sticker(HEAD, QUESTION));
    const text = h("div", { className: "sp-copy" },
      h("h1", { className: "word" }, "MistDrop"),
      h("p", { className: "tag" }, "Un lien à mettre en story, et tes amis t’écrivent sans se montrer."),
      lst(info(ICONS.lock, "100 % anonyme", "L’expéditeur reste invisible pour toi"), info(ICONS.heart, "Gratuit, sans pub", "Aucun abonnement, aucun traceur"), info(ICONS.shield, "Modération intégrée", "Blocage et signalement en un geste")),
      h("div", { className: "bot" },
        h("button", { className: "white", onclick: () => go("/age") }, "Commencer"),
        link("J’ai déjà un compte", "/connexion", "ghost"),
        !inApp && link("Télécharger l’app Android", "/telecharger", "dlbtn"),
        h("p", { className: "legal" }, "En continuant, tu acceptes nos ", link("conditions d’utilisation", "/confidentialite", "u"), " et notre ", link("politique de confidentialité", "/confidentialite", "u"), ".")));
    return screen("splash", art, text);
  },

  age() {
    const yr = new Date().getFullYear(), years = Array.from({ length: 90 }, (_, i) => yr - 10 - i), note = h("p", { className: "agetxt" }), next = nextBtn("Continuer");
    const calc = () => { const n = new Date(); return n.getFullYear() - ob.y - (n.getMonth() < ob.m ? 1 : 0); };
    const upd = () => { const a = calc(); note.textContent = a >= 15 ? a + " ans" : "Tu dois avoir 15 ans ou plus."; note.classList.toggle("bad", a < 15); next.disabled = a < 15; };
    next.onclick = () => { ob.ageOk = true; go("/plateforme"); };
    const wheels = h("div", { className: "wheels" }, wheel(MONTHS, ob.m, i => { ob.m = i; upd(); }, "wm"), wheel(years.map(String), years.indexOf(ob.y), i => { ob.y = years[i]; upd(); }, "wy"));
    upd();
    return screen("dark", back(), prog(1), h("h1", { className: "sh" }, "Quelle est ta date de naissance ?"), wheels, h("div", { className: "bot" }, note, next));
  },

  plat() {
    const box = h("div", { className: "opts" });
    const draw = () => box.replaceChildren(...Object.entries(NET).map(([k, v]) =>
      h("button", { type: "button", className: "opt" + (ob.plat === k ? " on" : ""), onclick: () => { ob.plat = k; draw(); } }, ico(v.icon, "pi i-" + k), v.name, h("i", { className: "rdot" }))));
    draw();
    const next = h("button", { className: "white", onclick: () => { store.set("pf", ob.plat); go("/pseudo"); } }, "Continuer");
    return screen("dark", back(), prog(2), h("h1", { className: "sh" }, "Où vas-tu partager ton lien ?"), box, h("div", { className: "bot" }, next));
  },

  pseudo() {
    const [lab, inp] = pillInput("pseudo", "pseudo", "text", "@"), b = nextBtn("Continuer"), ok = () => /^[a-z0-9_]{3,20}$/.test(inp.value);
    inp.value = ob.pseudo; b.disabled = !ok();
    inp.oninput = () => { inp.value = inp.value.toLowerCase().replace(/\s/g, ""); b.disabled = !ok(); };
    const f = h("form", { className: "fs", onsubmit: act(() => { if (!ok()) throw new Error("3 à 20 caractères : lettres, chiffres et _."); ob.pseudo = inp.value; return go("/motdepasse"); }) },
      lab, b, h("p", { className: "hint" }, "3 à 20 caractères : lettres, chiffres et _."));
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), prog(3), h("h1", { className: "sh" }, "Choisis ton pseudo"), f);
  },

  pw() {
    const [lab, inp] = pillInput("password", "mot de passe", "password"), b = nextBtn("Créer mon compte"), hint = h("p", { className: "hint" }, "10 caractères minimum.");
    inp.autocomplete = "new-password";
    inp.oninput = () => { const n = inp.value.length; b.disabled = n < 10; hint.textContent = n < 10 ? "Encore " + (10 - n) + " caractère" + (10 - n > 1 ? "s" : "") : "Parfait"; };
    const f = h("form", { className: "fs", onsubmit: act(async () => {
      if (inp.value.length < 10) throw new Error("10 caractères minimum.");
      try { await api("register", "POST", { pseudo: ob.pseudo, password: inp.value, age: true }); }
      catch (e) { if (/pseudo/i.test(e.message)) { toast(e.message); return go("/pseudo"); } throw e; }
      ob.pseudo = ""; await go("/jouer");
    }) }, lab, b, hint);
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), prog(4), h("h1", { className: "sh" }, "Crée un mot de passe"), f);
  },

  login() {
    const [l1, i1] = pillInput("pseudo", "pseudo", "text", "@"), [l2, i2] = pillInput("password", "mot de passe", "password"), b = nextBtn("Me connecter");
    const chk = () => { b.disabled = !(i1.value && i2.value); }; i1.oninput = chk; i2.oninput = chk;
    const f = h("form", { className: "fs", onsubmit: act(async () => { await api("login", "POST", { pseudo: i1.value.trim(), password: i2.value }); await go("/jouer"); }) }, l1, l2, b, link("Créer un compte", "/age", "ghost"));
    setTimeout(() => i1.focus(), 50);
    return screen("dark", back(), h("h1", { className: "sh" }, "Content de te revoir"), f);
  },

  async play() {
    const u = cfg.user, list = await api("inbox"), week = list.filter(m => dayIdx(m.at) < 7).length, favs = list.filter(m => m.fav && !m.arch).length;
    const total = Math.max(+u.total || 0, list.length);
    const bins = Array(7).fill(0); for (const m of list) { const d = dayIdx(m.at); if (d >= 0 && d < 7) bins[6 - d]++; }
    const today = bins[6], peak = Math.max(...bins, 1);
    const streak = touchStreak();
    const hero = () => $(".hero")?.replaceChildren(sticker(HEAD, qText(), NET[pf()].color));
    let presets = [...(u.presets || [])];
    const input = h("input", { maxLength: 80, placeholder: "Écris ta propre question…", ariaLabel: "Ta question", value: store.get("qd") || u.prompt || "", oninput: e => store.set("qd", e.target.value) });
    const chips = h("div", { className: "chips" }), mine = h("div", { className: "chips" }), mineLbl = h("span", { className: "lbl" }, "Mes presets");
    const persist = async prompt => { await api("prompt", "POST", { prompt, presets }); store.set("qd", ""); u.prompt = prompt; u.presets = presets; hero(); drawChips(); sfx.ok(); };
    const drawChips = () => {
      const cur = qText();
      chips.replaceChildren(...PROMPTS.map(q => h("button", { type: "button", className: "chip" + (cur === q ? " on" : ""), onclick: act(() => { input.value = q; return persist(q === PROMPTS[0] ? "" : q); }) }, q)));
      mine.replaceChildren(...presets.map((q, i) => h("span", { className: "chip pre" + (cur === q ? " on" : "") },
        h("button", { type: "button", className: "pre-t", onclick: act(() => { input.value = q; return persist(q); }) }, q),
        h("button", { type: "button", className: "pre-x", ariaLabel: "Supprimer ce preset", onclick: act(() => { presets.splice(i, 1); return persist(u.prompt || ""); }) }, "×"))));
      mine.hidden = mineLbl.hidden = !presets.length;
    };
    drawChips();
    const picker = h("section", { className: "card qpick" }, input,
      h("div", { className: "row2" },
        pbtn("Utiliser", () => { const t = input.value.trim(); return persist(t === PROMPTS[0] ? "" : t); }, "pri"),
        pbtn("Enregistrer en preset", () => {
          const t = input.value.trim();
          if (!t) throw new Error("Écris d’abord ta question.");
          if (presets.includes(t)) throw new Error("Déjà enregistré.");
          if (presets.length >= 12) throw new Error("12 presets maximum.");
          presets.unshift(t); return persist(t === PROMPTS[0] ? "" : t);
        }, "soft")),
      mineLbl, mine, h("span", { className: "lbl" }, "Idées"), chips,
      pbtn("Au hasard", () => { const q = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]; input.value = q; return persist(q === PROMPTS[0] ? "" : q); }, "soft", ICONS.dice));
    const hist = (() => { try { return JSON.parse(store.get("hist") || "[]"); } catch { return []; } })();
    const done = store.get("sh") === new Date().toDateString();
    const dots = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 864e5), on = hist.includes(d.toDateString());
      return h("span", { className: "hd" + (on ? " on" : "") + (i === 6 ? " now" : "") }, h("i", {}, on ? ico(ICONS.check) : null), h("small", {}, d.toLocaleDateString("fr-FR", { weekday: "narrow" })));
    });
    const lv = LEVELS.reduce((a, [m], k) => list.length >= m ? k : a, 0), nextAt = LEVELS[lv + 1]?.[0], prevAt = LEVELS[lv][0];
    if (+store.get("lv") < lv) setTimeout(() => { toast(" Niveau " + lv + " : " + LEVELS[lv][1]); sfx.send(); }, 900);
    store.set("lv", lv);
    const canAlert = !native && "Notification" in window && Notification.permission === "default";
    const habit = h("section", { className: "card habit" },
      h("button", { type: "button", className: "hh", ariaLabel: "Voir ma série", onclick: showStreak }, h("span", { className: "flame" }, ico(ICONS.flame)),
        h("div", {}, h("b", {}, streak + (streak > 1 ? " jours d’affilée" : " jour")), h("small", {}, "Reviens demain pour atteindre " + (streak + 1) + " jours"))),
      h("div", { className: "hdots" }, ...dots),
      h("div", { className: "mission" + (done ? " ok" : "") }, h("span", { className: "mk" }, done ? ico(ICONS.check) : null),
        h("span", {}, "Objectif du jour : partage ton lien en story"),
        done ? null : btn("Partager", () => openShare(pf(), ownCard(pf())), "pri")),
      h("div", {}, h("div", { className: "lvl-h" }, h("b", {}, "Niveau " + lv + " · " + LEVELS[lv][1]), h("span", { className: "muted" }, nextAt ? list.length + " / " + nextAt : "Max")),
        h("div", { className: "lv-bar", style: "margin-top:10px" }, h("i", { style: "width:" + (nextAt ? Math.round((list.length - prevAt) / (nextAt - prevAt) * 100) : 100) + "%" }))),
      canAlert ? pbtn("Être prévenu quand quelqu’un m’écrit", async () => {
        store.set("alerts", "1");
        if (await Notification.requestPermission() !== "granted") throw new Error("Autorise les notifications dans ton navigateur.");
        toast("Alertes activées"); await start();
      }, "soft", ICONS.bell) : null);
    const alertsOn = !!native || (store.get("alerts") !== "0" && "Notification" in window && Notification.permission === "granted");
    const tip = (ok, t, sub) => h("div", { className: "srow info tip" + (ok ? " done" : "") }, h("span", { className: "tipk" }, ok ? ico(ICONS.check) : null), h("span", { className: "sl" }, t, sub && h("small", {}, sub)));
    const numEl = h("div", { className: "tally-n" }, "0"); countUp(numEl, total);
    const spark = h("div", { className: "tally-spark", ariaHidden: "true" }, ...bins.map((v, i) => {
      const e = h("i", { className: i === 6 ? "now" : "" });
      e.style.setProperty("--h", Math.max(10, Math.round(v / peak * 100)) + "%"); e.style.setProperty("--k", i); return e;
    }));
    const tstat = (label, n, on) => h("a", { href: "/boite", className: "tstat", onclick: on }, h("b", {}, fmtN(n)), h("span", {}, label));
    const tally = h("section", { className: "tally", ariaLabel: "Messages reçus" },
      h("div", { className: "tally-top" },
        h("span", { className: "tally-ico" }, ico(ICONS.inbox)),
        h("span", { className: "tally-lbl" }, "Messages reçus"),
        h("span", { className: "tally-live" }, h("i"), "En direct")),
      h("div", { className: "tally-row" }, numEl, spark),
      h("p", { className: "tally-sub" }, total ? (today ? "+" + fmtN(today) + " aujourd’hui" : "Rien de nouveau aujourd’hui") + " · depuis le début" : "Partage ton lien pour recevoir ton premier message anonyme."),
      h("div", { className: "tally-stats" },
        tstat("Non lus", u.unread, () => { tab = "unread"; }),
        tstat("Cette semaine", week, () => { tab = "all"; }),
        tstat("Favoris", favs, () => { tab = "fav"; })));
    const hr = new Date().getHours();
    const top = h("header", { className: "hhead" },
      av(u),
      h("div", { className: "hwho" }, h("p", { className: "hello" }, hr >= 18 || hr < 5 ? "Bonsoir" : "Bonjour"), h("h1", { className: "hname" }, "@" + u.pseudo)),
      h("a", { href: "/reglages", className: "hpill " + (u.open ? "ok" : "off") }, h("i"), u.open ? "Boîte ouverte" : "Boîte fermée"));
    return [
      nav(),
      h("div", { className: "home" },
        top,
        tally,
        link("Voir le classement", "/classement", "btn hfull"),
        !u.open && h("p", { className: "warn hfull" }, "Ta boîte est fermée : rouvre-la dans les réglages pour recevoir des messages."),
        blk("Ta carte", h("div", { className: "hero" }, sticker(HEAD, qText(), NET[pf()].color)),
          h("div", { className: "urlrow" }, h("span", { className: "urltxt" }, myUrl().replace(/^https?:\/\//, "")),
            h("button", { type: "button", className: "ib", ariaLabel: "Copier le lien", onclick: act(() => copy(myUrl())) }, ico(ICONS.copy))),
          h("p", { className: "hint left" }, "Touche « Partager » dans le menu pour l’envoyer en story, par message ou par e-mail.")),
        blk("Ta question", picker),
        blk("Progression", habit),
        blk("Activité", activity(list)),
        blk("Pour recevoir plus de messages", lst(
          tip(done, "Partage ton lien en story aujourd’hui", "Plus tes amis le voient, plus tu reçois"),
          tip(!!u.prompt, "Personnalise ta question", "Une question originale donne envie de répondre"),
          tip(alertsOn, "Active les alertes", "Pour répondre tant que le message est frais"))),
        blk("À découvrir", lst(
          !inApp && lrow(ICONS.down, "Télécharger l’app Android", "Notifications et partage direct en story", "/telecharger"),
          lrow(ICONS.heart, "Soutenir MistDrop", "100 % gratuit, sans pub", "/dons"),
          lrow(ICONS.set, "Réglages", null, "/reglages"))))];
  },

  async inbox() {
    const list = await api("inbox"), unreadList = list.filter(m => !m.seen && !m.arch), unread = unreadList.length;
    let q = "";
    const box = h("section", { className: "inbox-list" }), tabs = h("div", { className: "tabs", role: "tablist" });
    const search = h("input", { type: "search", placeholder: "Rechercher dans tes messages", ariaLabel: "Rechercher", autocomplete: "off" });
    search.oninput = () => { q = search.value.trim().toLowerCase(); draw(); };
    const dayLabel = t => { const d = dayIdx(t); return d === 0 ? "Aujourd’hui" : d === 1 ? "Hier" : new Date(t * 1000).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); };
    const row = (m, i) => {
      const a = h("a", { href: "/boite/" + m.id, className: "irow" + (m.seen ? " read" : "") },
        h("span", { className: "ic" }, ico(ICONS.mail)),
        h("div", { className: "it" }, h("b", {}, m.seen ? m.text : "Nouveau message"), h("small", {}, ago(m.at) + (m.fav ? " · favori" : ""))),
        m.seen ? ico(ICONS.right, "chev") : h("i", { className: "udot" }));
      a.style.setProperty("--i", Math.min(i, 8)); return a;
    };
    const TABS = [["all", "Tous"], ["unread", "Non lus" + (unread ? " " + unread : "")], ["fav", "Favoris"], ["arch", "Archivés"]];
    const EMPTY = { all: "Aucun message pour l’instant", unread: "Tout est lu", fav: "Aucun favori", arch: "Aucun message archivé" };
    const draw = () => {
      tabs.replaceChildren(...TABS.map(([k, l]) =>
        h("button", { type: "button", role: "tab", ariaSelected: String(tab === k), className: tab === k ? "on" : "", onclick: () => { tab = k; draw(); refreshNav(); } }, l)));
      const base = tab === "arch" ? list.filter(m => m.arch) : tab === "fav" ? list.filter(m => m.fav && !m.arch) : tab === "unread" ? unreadList : list.filter(m => !m.arch);
      const items = q ? base.filter(m => m.seen && m.text.toLowerCase().includes(q)) : base, groups = [];
      items.forEach(m => { const l = dayLabel(m.at), g = groups.at(-1); if (g && g[0] === l) g[1].push(m); else groups.push([l, [m]]); });
      let n = 0;
      box.replaceChildren(...(groups.length
        ? groups.flatMap(([l, ms]) => [h("h3", { className: "grp" }, l), lst(...ms.map(m => row(m, n++)))])
        : [h("div", { className: "empty" }, mascot(), h("b", {}, q ? "Aucun résultat" : EMPTY[tab]), h("span", {}, q ? "Essaie un autre mot." : "Partage ton lien pour recevoir des messages anonymes."),
            !q && tab === "all" ? pbtn("Partager mon lien", () => openShare(pf(), ownCard(pf())), "pri") : null)]));
    };
    draw();
    const readAll = act(async () => {
      const todo = unreadList.slice(0, 60);
      for (let i = 0; i < todo.length; i += 10) await Promise.all(todo.slice(i, i + 10).map(m => rawApi("msg/" + m.id + "/seen", "POST")));
      cache.clear(); cfg = await api("config"); noteUnread(cfg); toast("Tout est marqué comme lu"); await start();
    });
    return [nav(), h("div", { className: "stack w760" },
      h("header", { className: "top" }, h("div", {}, h("h1", { className: "pgt" }, "Boîte"), h("p", { className: "cap" }, unread ? unread + (unread > 1 ? " messages non lus" : " message non lu") : "Tout est lu")),
        unread ? h("button", { type: "button", className: "ib", ariaLabel: "Tout marquer comme lu", title: "Tout marquer comme lu", onclick: readAll }, ico(ICONS.check)) : null),
      h("label", { className: "search" }, ico(ICONS.search), search),
      tabs, box)];
  },

  async detail(id) {
    const m = (await api("inbox")).find(x => x.id == id);
    if (!m) return [nav(), h("div", { className: "stack" }, h("header", { className: "top" }, backLink()), card("Message introuvable."))];
    if (!m.seen) { await api("msg/" + id + "/seen", "POST"); cfg = await api("config"); }
    let color = COLORS[0], net = pf();
    const stk = sticker("Message anonyme", m.text, color);
    const swatches = COLORS.map((c, i) => {
      const b = h("button", { type: "button", className: "sw" + (i ? "" : " on"), ariaLabel: "Couleur " + (i + 1), onclick: () => { color = c; stk.style.setProperty("--c", c); swatches.forEach(s => s.classList.toggle("on", s === b)); } });
      b.style.background = c; return b;
    });
    const cardData = () => ({ head: "Message anonyme", body: m.text, color, msg: "Je réponds à vos messages anonymes" });
    const arow = (icon, text, fn, cls = "") => { const l = h("span", { className: "sl" }, text), b = h("button", { type: "button", className: "srow " + cls, onclick: act(() => fn(l, b)) }, SI(icon), l); return b; };
    const fav = arow(ICONS.star, m.fav ? "Retirer des favoris" : "Ajouter aux favoris", async l => { await api(`msg/${id}/fav`, "POST"); m.fav = 1 - m.fav; fav.classList.toggle("on", !!m.fav); l.textContent = m.fav ? "Retirer des favoris" : "Ajouter aux favoris"; }, m.fav ? "on" : "");
    const arch = arow(ICONS.archive, m.arch ? "Désarchiver" : "Archiver", async l => { await api(`msg/${id}/arch`, "POST"); m.arch = 1 - m.arch; l.textContent = m.arch ? "Désarchiver" : "Archiver"; });
    const copyT = arow(ICONS.copy, "Copier le texte", async () => { await navigator.clipboard.writeText(m.text); toast("Texte copié"); });
    const save_ = arow(ICONS.down, "Enregistrer l’image", async () => download(await storyBlob({ ...cardData(), url: myUrl().replace(/^https?:\/\//, "") })));
    const del = arow(ICONS.trash, "Supprimer", async () => { await api("msg/" + id, "DELETE"); await go("/boite"); }, "danger");
    const rpt = arow(ICONS.shield, "Signaler et bloquer l’expéditeur", async () => { await api("msg/" + id + "/report", "POST"); toast("Signalé et bloqué"); await go("/boite"); }, "danger");
    const reply = pbtn("", () => shareStory(net, cardData()), "pri");
    const label = () => reply.replaceChildren(ico(NET[net].icon), "Répondre en story " + NET[net].name);
    label();
    return [nav(), h("header", { className: "top" }, backLink(), h("p", { className: "cap" }, "Message reçu"), h("span")),
      h("div", { className: "dgrid" },
        h("div", {}, stk, h("p", { className: "when" }, ago(m.at))),
        blk("Répondre", h("div", { className: "card" }, h("span", { className: "lbl" }, "Réseau"), pills(net, k => { net = k; label(); }), reply)),
        blk("Personnaliser", h("div", { className: "card" }, h("span", { className: "lbl" }, "Couleur de la carte"), h("div", { className: "sws" }, ...swatches))),
        blk("Actions", lst(fav, arch, copyT, save_)),
        blk("Zone sensible", lst(del, rpt)))];
  },

  settings() {
    const u = cfg.user, sv = t => h("span", { className: "sv" }, t);
    const si = icon => h("span", { className: "si" }, ico(icon));
    const row = (icon, label, right, fn, cls = "") => h("button", { type: "button", className: "srow " + cls, onclick: act(fn) }, si(icon), h("span", { className: "sl" }, label), right, ico(ICONS.right, "chev"));
    const rowLink = (icon, label, href) => h("a", { href, className: "srow" }, si(icon), h("span", { className: "sl" }, label), ico(ICONS.right, "chev"));
    const toggle = (icon, label, sub, on, fn) => {
      const i = h("input", { type: "checkbox", checked: on }); i.onchange = act(() => fn(i.checked));
      return h("label", { className: "srow switch" }, si(icon), h("span", { className: "sl" }, label, sub && h("small", {}, sub)), i, h("i", { className: "trk" }));
    };
    const open = (icon, label, right, panel) => { panel.hidden = true; panel.classList.add("spanel"); return [row(icon, label, right, () => { panel.hidden = !panel.hidden; }), panel]; };
    const field = (name, ph, type = "password") => h("input", { name, placeholder: ph, type, ariaLabel: ph, autocomplete: "off", required: type === "password" });
    const mini = (fields, label, submit, cls = "pri") => h("form", { onsubmit: act(e => submit(Object.fromEntries(new FormData(e.target)))) }, ...fields, h("button", { className: "pillbtn " + cls }, label));
    const group = (title, ...rows) => [h("h2", { className: "gt" }, title), h("div", { className: "sgroup" }, ...rows.flat())];

    /* apparence */
    const THEMES = [["system", "Système"], ["light", "Clair"], ["dark", "Sombre"]], themeBox = h("div", { className: "themes", role: "radiogroup", ariaLabel: "Apparence" });
    const drawTheme = () => {
      const cur = store.get("theme") || "dark";
      themeBox.replaceChildren(...THEMES.map(([k, l]) => h("button", { type: "button", role: "radio", ariaChecked: String(cur === k), className: "th" + (cur === k ? " on" : ""), onclick: () => { store.set("theme", k); applyTheme(); drawTheme(); } },
        h("span", { className: "tp tp-" + k }, cur === k ? h("i", { className: "tk" }, ico(ICONS.check)) : null), l)));
    };
    drawTheme();

    /* ma boîte */
    const words = field("words", "Mots à bloquer, séparés par des virgules", "text"); words.value = u.words;
    const nWords = u.words.split(",").filter(x => x.trim()).length;
    const wordsPanel = mini([words], "Enregistrer", async d => { await save({ words: d.words }); toast("Enregistré"); });

    /* partage */
    const msgIn = field("msg", "Ton message de partage", "text"); msgIn.value = shareMsg(); msgIn.maxLength = 140;
    const msgPanel = mini([msgIn], "Enregistrer", async d => { const t = d.msg.trim(); store.set("s_msg", t === MESSAGES[0] ? "" : t); toast("Enregistré"); });
    const netVal = sv(NET[pf()].name), netPanel = h("div", {}, pills(pf(), k => { netVal.textContent = NET[k].name; }));

    /* compte */
    const pwPanel = mini([field("old", "Ancien mot de passe"), field("password", "Nouveau mot de passe (10 caractères min.)")], "Changer le mot de passe", async d => { await api("password", "POST", d); await go("/connexion"); }, "soft");
    const delPanel = mini([h("p", { className: "muted" }, "Tous tes messages seront supprimés définitivement."), field("password", "Mot de passe")], "Supprimer mon compte", async d => { await api("account", "DELETE", d); await go("/"); }, "soft danger");

    return [nav(), h("div", { className: "sset" },
      h("header", { className: "top" }, h("h1", { className: "pgt" }, "Réglages")),
      h("div", { className: "card me" }, mascot("sm"), h("div", {}, h("b", {}, "@" + u.pseudo), h("small", {}, myUrl().replace(/^https?:\/\//, "")))),
      h("h2", { className: "gt" }, "Apparence"), themeBox,
      ...group("Ma boîte",
        toggle(ICONS.mail, "Recevoir des messages", "Désactive pour fermer ta boîte", u.open, async v => { await save({ open: v }); toast(v ? "Boîte ouverte" : "Boîte fermée"); }),
        row(ICONS.send, "Ma question", sv(qText()), () => go("/jouer")),
        open(ICONS.shield, "Mots bloqués", sv(nWords ? nWords + (nWords > 1 ? " mots" : " mot") : "Aucun"), wordsPanel)),
      ...group("Notifications",
        toggle(ICONS.bell, "Alertes", "Être prévenu quand quelqu’un t’écrit", store.get("alerts") !== "0", async v => {
          store.set("alerts", v ? "1" : "0");
          if (v && "Notification" in window && Notification.permission === "default") { if (await Notification.requestPermission() !== "granted") toast("Autorise les notifications dans ton navigateur."); }
          else if (v && !native && "Notification" in window && Notification.permission === "denied") toast("Notifications bloquées dans ton navigateur.");
        }),
        toggle(ICONS.star, "Sons", "Un petit son à chaque touche", store.get("snd") !== "0", v => { store.set("snd", v ? "1" : "0"); if (v) sfx.ok(); }),
        toggle(ICONS.check, "Vibrations", "Un léger retour au toucher", store.get("hap") !== "0", v => { store.set("hap", v ? "1" : "0"); if (v) navigator.vibrate?.(10); })),
      ...group("Partage",
        open(ICONS.share, "Réseau par défaut", netVal, netPanel),
        toggle(ICONS.send, "Partage rapide", "Pour « Répondre en story » : l’image part direct, sans fenêtre", store.get("quick") !== "0", v => { store.set("quick", v ? "1" : "0"); }),
        open(ICONS.chat, "Message de partage", null, msgPanel),
        row(ICONS.link, "Copier mon lien", sv(myUrl().replace(/^https?:\/\//, "")), () => copy(myUrl()))),
      ...group("Compte",
        open(ICONS.lock, "Mot de passe", null, pwPanel),
        row(ICONS.down, "Exporter mes données", null, async () => download(new Blob([JSON.stringify(await api("export"), null, 2)]), "mes-donnees.json")),
        row(ICONS.left, "Me déconnecter", null, async () => { await api("logout", "POST"); await go("/"); })),
      ...group("Application",
        row(ICONS.refresh, upd ? "Mettre à jour" : "Mises à jour", sv(upd ? plural(upd.n, "nouveauté", "nouveautés") : "À jour"), async () => {
          if (upd) return openUpdate();
          await checkUpdate();
          toast(upd ? plural(upd.n, "nouveauté", "nouveautés") + " : touche pour mettre à jour" : "Tu as la dernière version");
        }),
        upd ? upd.notes.map(t => info(ICONS.star, t)) : null,
        info(ICONS.tag, "Version", null, sv(store.get("ver") || "—"))),
      ...group("À propos",
        !inApp && rowLink(ICONS.down, "Télécharger l’app", "/telecharger"),
        rowLink(ICONS.heart, "Soutenir MistDrop", "/dons"),
        rowLink(ICONS.mail, "Aide", "/aide"),
        rowLink(ICONS.shield, "Confidentialité et règles", "/confidentialite"),
        rowLink(ICONS.user, "Crédits Créateur", "/credits")),
      ...group("Zone sensible", open(ICONS.trash, "Supprimer mon compte", null, delPanel)),
      h("p", { className: "hint ver" }, "MistDrop · Réseau 100 % français"))];
  },

  async profile(pseudo) {
    const p = await api("user/" + encodeURIComponent(pseudo));
    const t0 = Date.now(), hp = h("input", { name: "website", tabIndex: -1, autocomplete: "off", className: "hp", ariaHidden: "true" });
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message…", ariaLabel: "Message" }), count = h("small", { className: "cnt" }, "0/300");
    const dk = "dr:" + p.pseudo; text.value = store.get(dk) || "";
    text.oninput = () => { count.textContent = text.value.length + "/300"; store.set(dk, text.value); }; text.oninput();
    const starters = ["Je trouve que tu es…", "J’ai une question : ", "Un secret : ", "Je te défie de…"];
    const ideas = h("div", { className: "chips wrap" }, ...starters.map(s => h("button", { type: "button", className: "chip", onclick: () => { text.value = s; text.oninput(); text.focus(); } }, s.trim())));
    const box = h("div", { className: "send" });
    const sent = () => box.replaceChildren(h("div", { className: "done" }, h("div", { className: "tick" }, ico(ICONS.check)), h("b", {}, "Message envoyé"), h("p", { className: "muted" }, "@" + p.pseudo + " ne saura pas que c’est toi."), btn("Envoyer un autre message", () => go(location.pathname), "pillbtn soft")));
    const send = h("button", { className: "pillbtn pri" }, ico(ICONS.send), "Envoyer");
    const f = h("form", { className: "sf", onsubmit: act(async e => { await api("drop/" + p.pseudo, "POST", { ...Object.fromEntries(new FormData(e.target)), t: Date.now() - t0 }); sfx.send(); store.set(dk, ""); sent(); }) },
      sticker(HEAD, qPrompt(p.prompt)), ideas, text, hp, count, send, h("p", { className: "note" }, ico(ICONS.lock), "Anonyme, sans inscription"));
    box.append(h("div", { className: "phead" }, av(p), h("div", {}, h("b", {}, p.name || "@" + p.pseudo), h("span", {}, p.bio || "Reçoit tes messages anonymes"))), p.open ? f : h("p", { className: "pad muted" }, "Cette boîte est fermée."));
    return [box, cfg.user && cfg.user.pseudo !== p.pseudo && btn("Ajouter en ami", async () => { await api("friends/" + p.pseudo + "/add", "POST"); toast("Demande envoyée"); }, "btn"), cfg.user && cfg.user.pseudo !== p.pseudo && link("Message privé (avec ton pseudo)", "/messages/" + p.pseudo, "btn"), blk("Toi aussi", lst(lrow(ICONS.link, "Créer mon lien", "Gratuit, en 30 secondes", "/age"), lrow(ICONS.shield, "Règles et confidentialité", null, "/confidentialite")))];
  },

  async getapp() {
    const apk = await apkOnce(), host = location.host;
    const mb = apk?.size ? (apk.size / 1048576).toFixed(1).replace(".", ",") + " Mo" : "";
    const dl = apk
      ? h("a", { href: "/mistdrop.apk", className: "pillbtn pri dlbig", download: "MistDrop.apk", onclick: () => sfx.send() }, ico(ICONS.down), "Télécharger l’APK", mb && h("small", {}, mb))
      : h("p", { className: "muted" }, "L’APK n’est pas encore publié sur ce site.");
    const install = pbtn("Installer depuis le navigateur", async () => {
      if (!installEvt) throw new Error("Android : menu ⋮ puis « Installer l’application ». iPhone : Partager puis « Sur l’écran d’accueil ».");
      installEvt.prompt(); installEvt = null;
    }, "soft", ICONS.share);
    const step = (n, t) => h("div", { className: "srow info" }, h("i", { className: "stepn" }, String(n)), h("span", { className: "sl" }, t));
    return [
      h("section", { className: "dlhero" }, mascot("big"), h("h1", { className: "pgt" }, "MistDrop pour Android"),
        h("p", { className: "muted" }, "Plus rapide, avec notifications et partage direct en story."), dl,
        apk && h("p", { className: "hint" }, "Gratuit · sans pub · aucun traceur")),
      blk("Pourquoi l’app ?", lst(
        info(ICONS.bell, "Notifications instantanées", "Dès que quelqu’un t’écrit"),
        info(ICONS.mail, "Pastille sur l’icône", "Le nombre de messages non lus"),
        info(ICONS.share, "Partage direct en story", "Snapchat, Instagram, TikTok…"),
        info(ICONS.home, "Plein écran", "S’ouvre instantanément, sans navigateur"))),
      blk("Installer en 3 étapes", lst(
        step(1, "Touche « Télécharger l’APK » ci-dessus."),
        step(2, "Ouvre le fichier téléchargé et autorise « Installer des applis inconnues » si Android le demande."),
        step(3, "Ouvre MistDrop et connecte-toi : c’est prêt."))),
      apk?.sha && blk("Vérifier le fichier", h("div", { className: "card sha" }, h("span", { className: "lbl" }, "Somme SHA-256"), h("code", {}, apk.sha))),
      blk("Sans fichier", card(h("p", {}, "Ajoute MistDrop à l’écran d’accueil : même rendu plein écran, rien à télécharger."), install)),
      blk("iPhone / iPad", card(h("p", {}, "Il n’y a pas d’application iOS : Apple demande 99 $ par an aux développeurs, et MistDrop reste 100 % gratuit, sans pub. Tu peux l’installer quand même, sans rien payer : Safari, bouton Partager, puis « Sur l’écran d’accueil »."))),
      blk("Ce que fait l’app", lst(
        info(ICONS.shield, "Aucune pub, aucun traceur", "Aucun outil d’analyse n’est ajouté"),
        info(ICONS.lock, "Permissions minimales", "Internet et notifications seulement"),
        info(ICONS.link, "Ouvre uniquement " + host, "En plein écran, rien d’autre"),
        info(ICONS.check, "Rien de plus", "Ni contacts, ni photos, ni position, ni micro"),
        lrow(ICONS.shield, "Confidentialité et règles", "Les données du service", "/confidentialite")))];
  },

  donate() {
    const PP = "https://www.paypal.me/Nuxiroff", ext = a => Object.assign(a, { target: "_blank", rel: "noopener" });
    return [head("Soutenir MistDrop", "100 % gratuit, sans pub, sans abonnement"),
      h("div", { className: "card centered" }, h("div", { className: "heartbig" }, ico(ICONS.heart)), h("h3", {}, "Un petit don, un grand coup de main"),
        h("p", {}, "Pas de pub, pas d’abonnement, aucun bot. Si tu aimes l’app, un don nous aide à payer l’hébergement et à continuer."),
        h("div", { className: "chips wrap" }, ...[2, 5, 10].map(n => ext(link(n + " €", PP + "/" + n, "chip")))),
        ext(link("Faire un don sur PayPal", PP, "pillbtn pri"))),
      blk("Ce que ça finance", lst(
        info(ICONS.home, "Hébergement", "Pour que MistDrop reste rapide"),
        info(ICONS.inbox, "Base de données", "Tes messages, stockés en sécurité"),
        info(ICONS.shield, "Protection anti-spam", "CAPTCHA et modération"))),
      h("p", { className: "hint" }, "Les dons sont facultatifs : tout reste gratuit pour tout le monde. Merci")];
  },

  perso() {
    return [nav(), h("div", { className: "stack" }, head("Personnalisé", "Crée ta story avec les couleurs que tu veux"), studio())];
  },

  credits() {
    return [cfg.user && nav(), h("div", { className: "stack w760" },
      head("Crédits Créateur", "La personne derrière MistDrop"),
      h("div", { className: "card centered" }, mascot("big"), h("h3", {}, "Yony"), h("p", {}, "Créateur de MistDrop. J’ai tout fait tout seul\u00a0!")),
      blk("Fait par Yony", lst(
        info(ICONS.star, "Idée et design", "Yony"),
        info(ICONS.phone, "Site et application", "Yony"),
        info(ICONS.shield, "Serveur, base de données et sécurité", "Yony"))))];
  },

  help() {
    const q = (a, b) => h("details", { className: "faq" }, h("summary", {}, a), h("p", {}, b));
    const tel = (n, sub) => h("a", { href: "tel:" + n, className: "srow" }, SI(ICONS.phone), h("span", { className: "sl" }, n, h("small", {}, sub)), ico(ICONS.right, "chev"));
    return [head("Aide", "Les réponses à tes questions"),
      blk("Questions fréquentes", lst(
        q("Comment recevoir des messages ?", "Touche « Partager » dans le menu, puis choisis ton réseau : l’image de ta carte avec ton lien est créée pour ta story."),
        q("Mes amis voient-ils qui je suis ?", "Oui pour ton pseudo, c’est ton lien. En revanche, l’expéditeur reste anonyme envers toi."),
        q("Comment changer ma question ?", "Accueil, section « Ta question » : écris la tienne, choisis une idée ou enregistre un preset."),
        q("Comment bloquer quelqu’un ?", "Ouvre le message dans ta boîte puis « Signaler et bloquer l’expéditeur »."),
        q("Pourquoi un ami ne peut pas m’écrire ?", "Ta boîte est peut-être fermée, le message contient un mot bloqué, ou il a envoyé trop de messages d’un coup (5 par tranche de 5 minutes)."),
        q("Combien de temps sont gardés mes messages ?", "1 an maximum. Tu peux aussi les supprimer ou exporter tes données dans les réglages."),
        q("Comment changer le thème ?", "Réglages, section « Apparence » : Système, Clair ou Sombre."),
        q("Comment supprimer mon compte ?", "Réglages, tout en bas : « Supprimer mon compte »."))),
      blk("En cas de danger", lst(tel("17", "Police secours"), tel("112", "Urgence européenne"), tel("3018", "Harcèlement en ligne"))),
      blk(null, lst(lrow(ICONS.shield, "Confidentialité et règles", null, "/confidentialite")))];
  },

  privacy() {
    return [head("Règles et confidentialité"),
      blk("Règles", lst(
        info(ICONS.shield, "Interdit", "Harcèlement, menaces, haine, contenu sexuel"),
        info(ICONS.lock, "Modération", "Mots bloqués, signalement et blocage de l’expéditeur"),
        info(ICONS.phone, "En cas de danger", "Appelle le 17 ou le 112. Harcèlement en ligne : 3018"))),
      blk("Données conservées", lst(
        info(ICONS.tag, "Compte", "Pseudo, mot de passe haché et réglages"),
        info(ICONS.mail, "Messages", "1 an maximum"),
        info(ICONS.shield, "Expéditeurs", "Une empreinte chiffrée de l’adresse IP, pour le blocage"))),
      blk("Anonymat", card(h("p", {}, "L’anonymat vaut envers le destinataire ; la loi peut imposer une coopération avec les autorités."))),
      blk("Hébergement", lst(info(ICONS.home, "Vercel", "Hébergement du site"), info(ICONS.inbox, "Neon", "Base de données"), info(ICONS.check, "Cloudflare", "CAPTCHA"))),
      blk("Tes droits", lst(lrow(ICONS.down, "Exporter mes données", "Dans les réglages", "/reglages"), lrow(ICONS.trash, "Supprimer mon compte", "Dans les réglages", "/reglages")))];
  },
};

async function apkInfo() {
  try {
    const [head, sha] = await Promise.all([fetch("/mistdrop.apk", { method: "HEAD" }), fetch("/mistdrop.apk.sha256")]);
    if (!head.ok || (head.headers.get("content-type") || "").includes("text/html")) return null;
    const txt = (await sha.text()).trim();
    return { size: +head.headers.get("content-length") || 0, sha: /^[a-f0-9]{64}$/.test(txt) ? txt : "" };
  } catch { return null; }
}

/* ───────── CAPTCHA ───────── */
function gate() {
  const box = h("div", { className: "cf" }), msg = h("p", { className: "hint", role: "alert" });
  app.className = ""; document.body.classList.remove("app");
  app.replaceChildren(screen("dark", h("div", { className: "mid" }, mascot("big"), h("h1", { className: "sh" }, "Une seconde, es-tu humain ?"), box, msg)));
  let tries = 0, id;
  const wait = () => {
    if (!window.turnstile) return ++tries > 100 ? (msg.textContent = "Le CAPTCHA n’a pas pu se charger (bloqueur de pub ?). Recharge la page.") : setTimeout(wait, 100);
    id = turnstile.render(box, {
      sitekey: cfg.siteKey, theme: "dark",
      callback: async token => {
        try {
          msg.textContent = "Vérification…";
          await api("gate", "POST", { token }); cfg = await api("config");
          if (!cfg.human) throw new Error("Cookies bloqués : autorise-les pour ce site puis recharge.");
          await start();
        } catch (x) { msg.textContent = x.message; turnstile.reset(id); }
      },
      "error-callback": code => { msg.textContent = "Erreur du CAPTCHA (code " + code + ") sur " + location.hostname + ". Recharge la page."; },
      "timeout-callback": () => turnstile.reset(id),
    });
  };
  wait();
}

/* ───────── écran de série ───────── */
const FLAME = '<svg viewBox="0 0 120 140" aria-hidden="true"><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0abfc"/><stop offset=".55" stop-color="#c026d3"/><stop offset="1" stop-color="#6d28d9"/></linearGradient></defs><path fill="url(#fg)" d="M58 4c6 26 46 46 46 84 0 28-20 48-45 48S14 117 14 90c0-18 9-32 20-42 1 13 7 20 14 22C40 44 46 22 58 4z"/><path fill="#fae8ff" opacity=".85" d="M60 68c4 16 22 24 22 44 0 13-10 21-22 21s-22-8-22-21c0-12 8-18 12-27 2 7 5 10 9 11-3-10-2-19 1-28z"/></svg>';
function showStreak() {
  const n = touchStreak(), done = (n - 1) % 7 + 1, first = n - done;
  store.set("seenStreak", new Date().toDateString());
  const close = () => { box.remove(); document.body.classList.remove("lock"); };
  const box = h("div", { className: "streak", role: "dialog", ariaModal: "true", ariaLabel: "Série de jours" },
    h("div", { className: "stk-in" },
      h("div", { className: "stk-fire", innerHTML: FLAME }, h("i"), h("i"), h("i"), h("i"), h("i")),
      h("div", { className: "stk-num" }, String(n)),
      h("h2", {}, n > 1 ? "Jours d’affilée" : "Jour d’affilée"),
      h("p", {}, "Reviens chaque jour pour garder ta flamme allumée."),
      h("div", { className: "stk-days" }, ...Array.from({ length: 7 }, (_, i) => h("span", { className: i < done ? "on" : "" }, h("i", {}, i < done ? ico(ICONS.check) : null), h("small", {}, "J" + (first + i + 1))))),
      btn("Continuer", close, "stk-go")));
  document.body.append(box); document.body.classList.add("lock");
}

/* ───────── routage ───────── */
const swap = fn => (document.startViewTransition && !reduced ? document.startViewTransition(fn) : fn());
const go = async path => { history.pushState(null, "", path); await start(); };

let shownPath = "";
async function start() {
  try {
    if (!cfg) cfg = await api("config");                    // plus d'aller-retour réseau à chaque page
    if (!cfg.human) return swap(gate);
    noteUnread(cfg); if (cfg.user) { liveInit(); api("inbox").catch(() => { }); }
    const first = !launched; launched = true;
    store.set("ob", cfg.user ? "" : JSON.stringify({ m: ob.m, y: ob.y, ageOk: ob.ageOk, plat: ob.plat, pseudo: ob.pseudo }));
    if (location.pathname === "/" && cfg.user) {
      let st = null; try { st = JSON.parse(store.get("st") || "null"); } catch { /* état illisible */ }
      if (first && st && RESUME.test(st.p) && Date.now() - st.at < 7 * 864e5) { tab = st.t || tab; range = st.r || range; restoreY = st.y || 0; history.replaceState(null, "", st.p); }
      else history.replaceState(null, "", "/jouer");
    }
    const p = location.pathname, seg = p.split("/").filter(Boolean), s0 = seg[0] || "";
    const authed = ["jouer", "boite", "reglages", "perso", "classement", "messages", "profil", "amis", "groupes", "groupe"].includes(s0), steps = ["age", "plateforme", "pseudo", "motdepasse", "connexion", "inscription"].includes(s0);
    if (authed && !cfg.user) return go("/connexion");
    if (cfg.user && steps) return go("/jouer");
    if (s0 === "inscription") return go("/age");
    if (inApp && s0 === "telecharger") return go("/jouer");
    if ((s0 === "plateforme" || s0 === "pseudo") && !ob.ageOk) return go("/age");
    if (s0 === "motdepasse" && !/^[a-z0-9_]{3,20}$/.test(ob.pseudo)) return go("/pseudo");

    const V = p.startsWith("/@") ? () => views.profile(decodeURIComponent(p.slice(2)))
      : { amis: views.friends, groupes: views.groups, groupe: () => views.group(seg[1]), profil: views.myprofile, classement: views.ranking, messages: () => seg[1] ? views.chat(seg[1]) : views.chats(), "": views.splash, age: views.age, plateforme: views.plat, pseudo: views.pseudo, motdepasse: views.pw, connexion: views.login, jouer: views.play, boite: () => seg[1] ? views.detail(seg[1]) : views.inbox(), reglages: views.settings, telecharger: views.getapp, dons: views.donate, aide: views.help, confidentialite: views.privacy, credits: views.credits, perso: views.perso }[s0] || views.splash;
    const view = await V(), list = (Array.isArray(view) ? view : [view]).filter(Boolean);
    const same = shownPath === p, y = scrollY; shownPath = p;
    (same ? fn => fn() : swap)(() => {
      const shell = authed || (!!cfg.user && ["credits", "dons", "aide", "confidentialite"].includes(s0));
      if (shell && !list.some(e => e.id === "dock-nav")) list.unshift(nav());            // Crédits garde le menu quand on est connecté
      document.body.classList.toggle("app", shell);
      $("#nav").replaceChildren(...(cfg.user ? [] : [link("Connexion", "/connexion", "btn")]));
      app.className = shell ? "appmain" : p.startsWith("/@") ? "narrow" : "page";
      app.replaceChildren(...list); scrollTo({ top: restoreY ?? (same ? y : 0), behavior: "instant" }); restoreY = null; saveState();
      if (s0 === "jouer" && !$(".streak") && store.get("seenStreak") !== new Date().toDateString()) showStreak();
    });
  } catch (e) {
    cfg = null;
    swap(() => { app.className = "page"; document.body.classList.remove("app"); app.replaceChildren(card(e.message, btn("Réessayer", start, "pillbtn pri"))); });
  }
}

onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = () => {
  if (sheetGuard) { sheetGuard = false; return; }
  if (sheetEl) { if (sheetEl._closable === false) history.pushState({ sheet: 1 }, "", location.href); else closeSheet(true); return; }
  start();
};
navigator.serviceWorker?.register("/sw.js");
start();
/* Pages Classement et Messagerie (chargé après app.js) */
const when = t => new Date(t * 1000).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const prefs = o => api("social", "POST", o).then(async () => { cfg = await api("config"); await start(); });

views.ranking = async () => {
  const list = h("div", { className: "rk" }), tabs = h("div", { className: "chips" });
  const show = async key => {
    for (const b of tabs.children) b.classList.toggle("on", b.dataset.k === key);
    const d = await api("ranking/" + key);
    list.replaceChildren(...(d.rows.length ? d.rows.map(r => h("a", { href: "/@" + r.pseudo, className: "rkrow p" + r.pos + (r.me ? " me" : "") },
      h("b", { className: "rkpos" }, String(r.pos)),
      av(r), h("span", { className: "rkwho" }, "@" + r.pseudo, h("small", {}, plural(r.msgs, "message", "messages") + ", " + plural(r.days, "jour actif", "jours actifs"))),
      h("strong", {}, fmtN(r.score) + " pts"))) : [h("p", { className: "muted" }, "Personne n’est encore classé sur cette période. Sois le premier.")]));
  };
  for (const [k, label] of [["week", "Hebdomadaire"], ["month", "Mensuel"], ["all", "Général"]]) {
    const b = h("button", { type: "button", className: "chip", onclick: act(() => show(k)) }, label); b.dataset.k = k; tabs.append(b);
  }
  await show("week");
  const on = cfg.user.ranked;
  return [nav(), ttl("Classement"),
    card(h("p", {}, on ? "Ton pseudo est visible dans le classement." : "Tu n’apparais pas dans le classement. En participant, les membres connectés verront ton pseudo et tes points."),
      btn(on ? "Me retirer" : "Participer", () => prefs({ ranked: !on }), "pillbtn " + (on ? "soft" : "pri"))),
    tabs, list, h("p", { className: "hint" }, "10 points par expéditeur différent chaque jour, plus 15 points par jour actif.")];
};

const row = c => h("a", { href: "/messages/" + c.pseudo, className: "rkrow" },
  av(c), h("span", { className: "rkwho" }, "@" + c.pseudo, h("small", {}, (c.mine ? "Toi : " : "") + c.text)),
  c.unread ? h("i", { className: "nbx" }, String(c.unread)) : h("small", {}, when(c.at)));

views.chats = async () => {
  const chats = await api("chats"), list = h("div", { className: "rk" });
  const fill = (rows, empty) => list.replaceChildren(...(rows.length ? rows.map(row) : [h("p", { className: "muted" }, empty)]));
  const all = () => fill(chats, "Aucune conversation. Écris à quelqu’un avec son pseudo.");
  all(); cfg.user.dmUnread = chats.reduce((n, c) => n + c.unread, 0);
  let timer;
  const search = h("input", { type: "search", placeholder: "Rechercher dans tes messages", ariaLabel: "Rechercher", maxLength: 60, oninput: () => {
    clearTimeout(timer);
    timer = setTimeout(act(async () => {
      const q = search.value.trim();
      if (q.length < 2) return all();
      const found = await api("chatsearch", "POST", { q });
      if (q === search.value.trim()) fill(found, "Aucun message trouvé.");
    }), 350);
  } });
  const who = h("input", { placeholder: "Pseudo", ariaLabel: "Pseudo du destinataire", maxLength: 21, required: true });
  const form = h("form", { className: "dmform", onsubmit: act(() => go("/messages/" + who.value.trim().replace(/^@/, "").toLowerCase())) }, who, h("button", { className: "pillbtn pri" }, "Écrire"));
  const open = cfg.user.dm;
  return [nav(), ttl("Messagerie"), form, search, list,
    btn(open ? "Ne plus recevoir de messages privés" : "Recevoir à nouveau des messages privés", () => prefs({ dm: !open }), "pillbtn soft")];
};

views.chat = async peer => {
  peer = peer.toLowerCase();
  const box = h("div", { className: "dmbox" }), seen = new Map();
  let d = await api("chat/" + peer);
  cfg = await api("config");
  const draw = (bottom = true) => {
    box.replaceChildren(...[...seen.values()].sort((a, b) => a.id - b.id).map(m => h("p", { className: "bub" + (m.mine ? " mine" : "") }, m.text, h("small", {}, when(m.at)))));
    if (bottom) requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
  };
  const add = rows => { const n = seen.size; rows.forEach(m => seen.set(m.id, m)); return seen.size > n; };
  add(d.rows); draw();
  const older = btn("Voir les anciens messages", async () => {
    const r = await api("chat/" + peer + "/" + Math.min(...seen.keys()));
    add(r.rows); draw(false); box.scrollTop = 0; older.hidden = r.rows.length < 50;
  }, "pillbtn soft");
  older.hidden = d.rows.length < 50;
  const refresh = async () => { if (add((await api("chat/" + peer)).rows)) draw(); };
  const text = h("textarea", { maxLength: 500, rows: 2, required: true, placeholder: "Ton message", ariaLabel: "Message" });
  const send = h("button", { className: "pillbtn pri" }, "Envoyer");
  const form = h("form", { className: "dmform", onsubmit: act(async () => {
    send.disabled = true;
    try { await api("chat/" + peer, "POST", { text: text.value }); text.value = ""; await refresh(); } finally { send.disabled = false; }
  }) }, text, send);
  const timer = setInterval(() => {
    if (!box.isConnected) return clearInterval(timer);
    if (!document.hidden) refresh().catch(() => { });
  }, 6000);
  return [nav(), ttl("@" + peer), h("p", { className: "hint" }, "Messagerie non anonyme : ton pseudo est visible."), older, box, form,
    h("div", { className: "dmform" },
      btn(d.blocked ? "Débloquer" : "Bloquer", async () => { await api("chat/" + peer + "/block", "POST"); await start(); }, "pillbtn soft"),
      btn("Signaler et bloquer", async () => { await api("chat/" + peer + "/report", "POST"); toast("Signalement envoyé"); await start(); }, "pillbtn soft"),
      link("Toutes les conversations", "/messages", "pillbtn soft"))];
};

/* Profil */
const av = (u, cls = "") => u.avatar ? h("img", { className: "av " + cls, src: u.avatar, alt: "" }) : h("span", { className: "av " + cls }, (u.pseudo || "?")[0].toUpperCase());
const toAvatar = draw => { const c = h("canvas", { width: 128, height: 128 }); draw(c.getContext("2d")); return c.toDataURL("image/jpeg", .8); };

views.myprofile = async () => {
  const u = cfg.user, me = await api("me");
  let avatar = u.avatar;
  const preview = h("div", {}, av(u, "xl"));
  const setAv = v => { avatar = v; preview.replaceChildren(av({ pseudo: u.pseudo, avatar: v }, "xl")); };
  const file = h("input", { type: "file", accept: "image/*", ariaLabel: "Choisir une photo", onchange: act(async () => {
    if (!file.files[0]) return;
    const img = await createImageBitmap(file.files[0]), s = Math.min(img.width, img.height);
    setAv(toAvatar(x => x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 128, 128)));
  }) });
  const logos = h("div", { className: "chips wrap" }, ...["👻", "🦊", "🌙", "⚡", "🎮", "🌸"].map((e, i) => h("button", { type: "button", className: "chip", onclick: () => setAv(toAvatar(x => {
    x.fillStyle = COLORS[i]; x.fillRect(0, 0, 128, 128); x.font = "72px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(e, 64, 70);
  })) }, e)), h("button", { type: "button", className: "chip", onclick: () => setAv("") }, "Retirer"));
  const field = (label, el) => h("label", { className: "fld" }, label, el);
  const pseudo = h("input", { value: u.pseudo, maxLength: 20, required: true, autocapitalize: "off" });
  const name = h("input", { value: u.name, maxLength: 30 });
  const bio = h("textarea", { value: u.bio, maxLength: 160, rows: 3 });
  const pw = h("input", { type: "password", maxLength: 128, autocomplete: "current-password" });
  const form = h("form", { className: "card", onsubmit: act(async () => {
    await api("profile", "POST", { pseudo: pseudo.value, name: name.value, bio: bio.value, avatar, password: pw.value });
    cfg = await api("config"); toast("Profil enregistré"); await start();
  }) }, h("h3", {}, "Personnaliser"), preview, picker("Choisir une photo ou un logo dans la galerie", setAv), logos,
    field("Pseudo", pseudo), field("Nom affiché", name), field("Bio", bio),
    field("Mot de passe (seulement pour changer de pseudo)", pw),
    h("p", { className: "hint left" }, "Changer de pseudo change ton lien : l’ancien ne marchera plus."),
    h("button", { className: "pillbtn pri" }, "Enregistrer"));
  const stat = (n, label) => h("div", { className: "stat" }, h("b", {}, n), h("span", {}, label));
  const info = (a, b) => h("p", { className: "info" }, h("span", {}, a), h("b", {}, b));
  return [nav(),
    h("div", { className: "phero" }, av(u, "xl"), h("h1", {}, u.name || "@" + u.pseudo), u.name && h("p", { className: "muted" }, "@" + u.pseudo), u.bio && h("p", {}, u.bio)),
    h("div", { className: "stats" }, stat(fmtN(u.total), "reçus"), stat(fmtN(me.sent), "messages privés envoyés"), stat(fmtN(me.favs), "favoris"),
      stat(fmtN(me.score), "points"), stat(me.pos ? "#" + me.pos : "—", "rang général"), stat(fmtN(me.days), "jours actifs")),
    card(h("h3", {}, "Mon compte"), info("Lien", myUrl().replace(/^https?:\/\//, "")),
      info("Membre depuis", me.created ? new Date(me.created * 1000).toLocaleDateString("fr-FR") : "avant la mise à jour"),
      info("Boîte", u.open ? "Ouverte" : "Fermée"), info("Messagerie", u.dm ? "Activée" : "Désactivée"), info("Classement", u.ranked ? "Visible" : "Masqué")),
    form,
    lst(lrow(ICONS.heart, "Voir le classement", null, "/classement"), lrow(ICONS.palette, "Personnaliser ma carte", null, "/perso"),
      lrow(ICONS.set, "Réglages et mot de passe", null, "/reglages"), lrow(ICONS.heart, "Soutenir MistDrop", null, "/dons"),
      lrow(ICONS.shield, "Règles et confidentialité", null, "/confidentialite")),
    btn("Se déconnecter", async () => { await api("logout", "POST"); await go("/"); }, "pillbtn soft")];
};

/* Amis et groupes */
const post = (path, body = {}) => api(path, "POST", body);
const tabsBar = on => h("div", { className: "seg" }, ...[["messages", "Privés"], ["groupes", "Groupes"], ["amis", "Amis"]].map(([k, l]) => h("a", { href: "/" + k, className: k === on ? "on" : "" }, l)));
const picker = (label, onPick) => {
  const input = h("input", { type: "file", accept: "image/*", onchange: act(async () => {
    const f = input.files[0]; if (!f) return;
    const img = await createImageBitmap(f).catch(() => { throw new Error("Image illisible. Essaie un JPG ou un PNG."); });
    const s = Math.min(img.width, img.height);
    onPick(toAvatar(x => x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 128, 128)));
  }) });
  return h("label", { className: "btn pick" }, label, input);
};
const person = (u, ...actions) => h("div", { className: "rkrow" }, av(u), h("a", { className: "rkwho", href: "/@" + u.pseudo }, u.name || "@" + u.pseudo, h("small", {}, "@" + u.pseudo)), ...actions);
const small = (label, fn) => btn(label, fn, "mini");
const listOf = (rows, empty) => h("div", { className: "rk" }, ...(rows.length ? rows : [h("p", { className: "muted" }, empty)]));
const checks = friends => {
  const boxes = friends.map(f => h("input", { type: "checkbox", value: f.pseudo }));
  return { el: listOf(friends.map((f, i) => h("label", { className: "rkrow" }, av(f), h("span", { className: "rkwho" }, "@" + f.pseudo), boxes[i])), "Ajoute d’abord des amis."), values: () => boxes.filter(b => b.checked).map(b => b.value) };
};
const groupForm = (g, submit, label, extra) => {
  let logo = g.logo;
  const prev = h("div", {}, av({ pseudo: g.name || "G", avatar: logo }, "xl"));
  const name = h("input", { value: g.name, placeholder: "Nom du groupe", ariaLabel: "Nom du groupe", maxLength: 40, required: true });
  return h("form", { className: "card", onsubmit: act(() => submit({ name: name.value, logo })) }, prev,
    picker("Choisir un logo dans la galerie", v => { logo = v; prev.replaceChildren(av({ pseudo: "G", avatar: v }, "xl")); }), name, extra, h("button", { className: "pillbtn pri" }, label));
};

const privateChats = views.chats;
views.chats = async () => { const v = await privateChats(); v.splice(2, 0, tabsBar("messages")); return v; };

views.friends = async () => {
  const d = await api("friends"), go2 = (p, a) => async () => { await post("friends/" + p + "/" + a); await start(); };
  const who = h("input", { placeholder: "Pseudo à ajouter", ariaLabel: "Pseudo", maxLength: 21, required: true });
  return [nav(), ttl("Amis"), tabsBar("amis"),
    h("form", { className: "dmform", onsubmit: act(async () => { await post("friends/" + encodeURIComponent(who.value.trim().replace(/^@/, "")) + "/add"); toast("Demande envoyée"); await start(); }) }, who, h("button", { className: "pillbtn pri" }, "Ajouter")),
    d.incoming.length ? h("div", { className: "rk" }, sec("Demandes reçues"), ...d.incoming.map(u => person(u, small("Accepter", go2(u.pseudo, "accept")), small("Refuser", go2(u.pseudo, "remove"))))) : null,
    listOf(d.friends.map(u => person(u, link("Écrire", "/messages/" + u.pseudo, "mini"), small("Retirer", go2(u.pseudo, "remove")))), "Pas encore d’amis. Ajoute quelqu’un avec son pseudo."),
    d.outgoing.length ? h("div", { className: "rk" }, sec("En attente"), ...d.outgoing.map(u => person(u, small("Annuler", go2(u.pseudo, "remove"))))) : null];
};

views.groups = async () => {
  const [list, d] = await Promise.all([api("groups"), api("friends")]), pick = checks(d.friends);
  const form = groupForm({ name: "", logo: "" }, async o => { const r = await post("groups", { ...o, members: pick.values() }); await go("/groupe/" + r.id); }, "Créer le groupe", pick.el);
  return [nav(), ttl("Groupes"), tabsBar("groupes"),
    listOf(list.map(g => h("a", { href: "/groupe/" + g.id, className: "rkrow" }, av({ pseudo: g.name, avatar: g.logo }), h("span", { className: "rkwho" }, g.name, h("small", {}, plural(g.members, "membre", "membres"))), g.unread ? h("i", { className: "nbx" }, String(g.unread)) : null)), "Aucun groupe pour l’instant."),
    h("details", {}, h("summary", { className: "btn" }, "Nouveau groupe"), form)];
};

views.group = async id => {
  const path = "group/" + parseInt(id, 10), box = h("div", { className: "dmbox" });
  let d = await api(path), last = -1;
  cfg = await api("config");
  const draw = () => {
    const newest = d.rows.at(-1)?.id || 0; if (newest === last) return; last = newest;
    box.replaceChildren(...d.rows.map(m => h("p", { className: "bub" + (m.mine ? " mine" : "") }, m.mine ? null : h("b", {}, "@" + m.pseudo), m.text, h("small", {}, when(m.at)))));
    requestAnimationFrame(() => { box.scrollTop = box.scrollHeight; });
  };
  draw();
  const text = h("input", { maxLength: 500, required: true, placeholder: "Ton message", ariaLabel: "Message", autocomplete: "off" });
  const form = h("form", { className: "composer", onsubmit: act(async () => { await post(path, { text: text.value }); text.value = ""; d = await api(path); draw(); }) }, text, h("button", { className: "pillbtn pri" }, "Envoyer"));
  const timer = setInterval(async () => {
    if (!box.isConnected) return clearInterval(timer);
    if (!document.hidden) try { d = await api(path); draw(); } catch { /* réessai au prochain tour */ }
  }, 5000);
  const panel = h("div", { className: "rk" });
  const manage = async () => {
    const [members, f] = await Promise.all([api(path + "/members"), api("friends")]);
    const run = (a, body) => async () => { await post(path + "/" + a, body); await manage(); };
    const inside = new Set(members.map(m => m.pseudo)), pick = checks(f.friends.filter(x => !inside.has(x.pseudo)));
    panel.replaceChildren(
      ...(d.staff ? [groupForm(d, async o => { await post(path + "/edit", o); await start(); }, "Enregistrer"), sec("Ajouter des amis"), pick.el, btn("Ajouter au groupe", () => run("add", { members: pick.values() })(), "pillbtn soft")] : []),
      sec("Membres", String(members.length)),
      ...members.map(m => person(m, h("small", {}, m.chief ? "Chef" : m.admin ? "Admin" : ""),
        d.chief && !m.chief ? small(m.admin ? "Retirer admin" : "Nommer admin", run("admin", { pseudo: m.pseudo })) : null,
        d.staff && !m.chief && m.pseudo !== cfg.user.pseudo ? small("Exclure", run("kick", { pseudo: m.pseudo })) : null)),
      btn("Signaler le groupe", async () => { await post(path + "/report"); toast("Signalement envoyé"); }, "pillbtn soft"),
      btn("Quitter le groupe", async () => { await post(path + "/leave"); await go("/groupes"); }, "pillbtn soft"),
      ...(d.chief ? [h("details", {}, h("summary", { className: "btn" }, "Supprimer le groupe"), btn("Confirmer la suppression", async () => { await post(path + "/delete"); await go("/groupes"); }, "pillbtn pri"))] : []));
  };
  const head = h("div", { className: "ghead" }, link("‹", "/groupes", "mini"), av({ pseudo: d.name, avatar: d.logo }), h("h1", {}, d.name),
    small("Infos", async () => { if (panel.childElementCount) panel.replaceChildren(); else { await manage(); panel.scrollIntoView({ behavior: "smooth" }); } }));
  return [nav(), head, box, form, panel];
};
