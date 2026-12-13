const $ = s => document.querySelector(s), app = $("#app");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const touch = matchMedia("(pointer: coarse)").matches;
const native = window.MistDropApp;            // présent seulement dans l'app Android

/* ───────── thème (système / clair / sombre) ───────── */
const themeMQ = matchMedia("(prefers-color-scheme: light)");
function applyTheme() {
  let pref = "system"; try { pref = localStorage.getItem("theme") || "system"; } catch { /* stockage bloqué */ }
  const t = pref === "system" ? (themeMQ.matches ? "light" : "dark") : pref;
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", t);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t === "light" ? "#f3f3f7" : "#0c0c0f");
}
themeMQ.addEventListener?.("change", applyTheme); applyTheme();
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
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>'
};

/* ───────── questions du moment (le truc unique de MistDrop) ───────── */
const PROMPTS = ["Écris-moi de façon anonyme", "Dis-moi un secret 🤫", "Ce que tu n’as jamais osé me dire…", "Ton avis sincère sur moi ?", "Pose-moi une question gênante 😈",
  "Un compliment anonyme ?", "Ta première impression de moi ?", "Une confession pour moi ?", "Qui est mon crush selon toi ? 👀", "Un défi à me lancer ?", "Mon pire défaut selon toi ?", "Notre meilleur souvenir ?"];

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
const qText = () => cfg?.user?.prompt || PROMPTS[0], qSuffix = () => "", qPrompt = fallback => fallback;
const LEVELS = [[0, "Brume"], [1, "Petit fantôme"], [5, "Esprit"], [15, "Spectre"], [40, "Fantôme d’élite"], [100, "Légende"], [200, "Mythe"]];
function touchStreak() {
  const d = new Date().toDateString(), last = store.get("sd");
  if (last === d) return +store.get("sn") || 1;
  const n = last === new Date(Date.now() - 864e5).toDateString() ? (+store.get("sn") || 0) + 1 : 1;
  store.set("sd", d); store.set("sn", n);
  try { const hs = JSON.parse(store.get("hist") || "[]"); hs.push(d); store.set("hist", JSON.stringify(hs.slice(-30))); } catch { /* historique illisible */ }
  if ([3, 7, 14, 30, 100].includes(n)) setTimeout(() => toast("🔥 " + n + " jours d’affilée, bravo !"), 800);
  return n;
}
/* Alerte en direct : son, bulle, notification système, pastille sur l'icône */
let lastUnread = null, liveT;
function noteUnread(c) {
  const n = c.user ? c.user.unread : 0;
  if (c.user && lastUnread !== null && n > lastUnread) {
    sfx.notif(); toast("👻 Nouveau message anonyme !");
    if (!native && localStorage.getItem("alerts") !== "0" && "Notification" in window && Notification.permission === "granted" && document.hidden)
      navigator.serviceWorker?.ready.then(r => r.showNotification("MistDrop", { body: n > 1 ? n + " messages non lus" : "Tu as un nouveau message anonyme 👻", icon: "/icon-192.png", badge: "/icon-192.png", tag: "msg", renotify: true, data: "/boite" }));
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
  const e = h("div", { id: "toast", role: "alert" }, text);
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
function countUp(el, to) {
  if (reduced || to < 2) return void (el.textContent = to);
  const t0 = performance.now(), d = 700;
  const step = t => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ───────── carte de story ───────── */
const logoReady = new Promise(r => { const i = Object.assign(new Image(), { src: "/logo.png", onload: () => r(i), onerror: () => r(null) }); });

/* Carte : { head, body, color, url } → PNG 1080×1920 prêt pour une story */
async function storyBlob({ head, body, color, url }) {
  const [logo] = await Promise.all([logoReady, document.fonts.load('700 80px Inter'), document.fonts.load('500 40px Inter')]);
  const c = h("canvas", { width: 1080, height: 1920 }), x = c.getContext("2d");
  const SERIF = 'Inter, system-ui, sans-serif', SANS = 'Inter, system-ui, sans-serif';
  const X = 80, Y = 520, W = 920, H = 760, BAND = 210;

  x.fillStyle = "#0d0c12"; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#fbfaff"; x.beginPath(); x.roundRect(X, Y, W, H, 56); x.fill();
  x.save(); x.beginPath(); x.roundRect(X, Y, W, BAND, [56, 56, 0, 0]); x.clip(); x.fillStyle = color; x.fillRect(X, Y, W, BAND); x.restore();

  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#1a1626";
  x.font = "500 44px " + SANS; x.fillText(head, 540, Y + BAND / 2, 800);

  const size = body.length > 90 ? 52 : body.length > 45 ? 64 : 80;
  x.font = `700 ${size}px ${SERIF}`;
  const lines = []; let line = "";
  for (const w of body.split(/\s+/)) {
    const n = line ? line + " " + w : w;
    if (x.measureText(n).width > 780 && line) { lines.push(line); line = w; } else line = n;
  }
  lines.push(line);
  const shown = lines.slice(0, 6), lh = size * 1.12, mid = Y + BAND + (H - BAND) / 2;
  shown.forEach((l, i) => x.fillText(l, 540, mid + (i - (shown.length - 1) / 2) * lh, 800));

  x.fillStyle = "#1c1a25"; x.beginPath(); x.roundRect(540 - 400, 1400, 800, 112, 56); x.fill();
  x.fillStyle = "#f1eff7"; x.font = "500 40px " + SANS; x.fillText(url, 540, 1457, 740);

  if (logo) { x.save(); x.beginPath(); x.roundRect(480, 1640, 120, 120, 32); x.clip(); x.drawImage(logo, 480, 1640, 120, 120); x.restore(); }
  x.fillStyle = "#8b8898"; x.font = "500 38px " + SANS; x.fillText("MistDrop", 540, 1820);
  return new Promise(r => c.toBlob(r, "image/png"));
}
const toB64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(",")[1]); f.readAsDataURL(blob); });
const download = (blob, name = "mistdrop-story.png") => {
  if (native) return blob.type === "image/png" ? toB64(blob).then(b => native.shareImage(b, "")) : blob.text().then(t => native.shareText(name, t));
  const a = h("a", { href: URL.createObjectURL(blob), download: name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
const ownCard = net => ({ head: HEAD, body: qText(), color: NET[net].color });

/* Génère l'image, ouvre le partage natif (Instagram, Snapchat, WhatsApp, X… en story),
   sinon enregistre l'image, copie le lien et ouvre l'appli du réseau choisi. */
async function shareStory(net, card) {
  const n = NET[net], url = myUrl() + qSuffix();
  navigator.clipboard?.writeText(url).catch(() => { });
  const blob = await storyBlob({ ...card, url: url.replace(/^https?:\/\//, "") });
  if (card.head === HEAD && store.get("sh") !== new Date().toDateString()) { store.set("sh", new Date().toDateString()); toast("✅ Objectif du jour validé !"); }
  if (native) return void native.shareImage(await toB64(blob), n.pkg || "");   // app Android : ouvre directement le réseau choisi avec l'image
  const file = new File([blob], "mistdrop-story.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; }
    catch (e) { if (e.name === "AbortError") return; }
  }
  download(blob);
  let pasted = false;
  try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); pasted = true; } catch { /* non supporté */ }
  toast(pasted ? `Image copiée et enregistrée. Colle-la dans ta story ${n.name}.` : `Image enregistrée, lien copié. Ajoute-la à ta story ${n.name}.`);
  if (touch && n.app) setTimeout(() => { location.href = n.app; }, 1000);
  else if (n.web) setTimeout(() => open(n.web(url), "_blank", "noopener"), 1000);
}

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
const NAV = [["jouer", "/jouer", ICONS.home, "Accueil"], ["boite", "/boite", ICONS.inbox, "Boîte"], ["share", null, ICONS.share, "Partager"], ["fav", "/boite", ICONS.star, "Favoris"], ["set", "/reglages", ICONS.set, "Réglages"]];
const navKey = () => { const s = location.pathname.split("/")[1]; return s === "jouer" ? "jouer" : s === "boite" ? (tab === "fav" ? "fav" : "boite") : s === "reglages" ? "set" : ""; };
const nav = () => {
  const cur = navKey(), unread = cfg.user?.unread || 0;
  const badge = () => unread ? h("i", { className: "nb" }, unread > 9 ? "9+" : String(unread)) : null;
  return h("div", { className: "topbar", id: "dock-nav", role: "banner" },
    h("a", { href: "/jouer", className: "brand" }, h("img", { src: "/logo.png", alt: "", width: 34, height: 34 }), "MistDrop"),
    h("nav", { className: "menu", ariaLabel: "Navigation principale" }, ...NAV.map(([k, href, ic, label]) => {
      const props = { className: "ni" + (k === cur ? " on" : "") + (k === "share" ? " ctr" : ""), ariaLabel: label, title: label };
      const kids = [ico(ic), h("span", { className: "nl" }, label), k === "boite" ? badge() : null];
      if (!href) return h("button", { type: "button", ...props, onclick: act(() => shareStory(pf(), ownCard(pf()))) }, ...kids);
      return h("a", { href, ...props, onclick: () => { if (k === "fav") tab = "fav"; if (k === "boite") tab = "all"; } }, ...kids);
    })),
    h("div", { className: "tr" }, h("a", { href: "/dons", className: "bell heart", ariaLabel: "Soutenir MistDrop", title: "Dons" }, ico(ICONS.heart)),
      h("a", { href: "/boite", className: "bell", ariaLabel: "Messages", onclick: () => { tab = "all"; } }, ico(ICONS.bell), badge())));
};
const refreshNav = () => $("#dock-nav")?.replaceWith(nav());

/* ───────── téléchargement mis en avant ───────── */
const dlCard = () => h("a", { href: "/telecharger", className: "card dlcard" },
  h("span", { className: "dl-ico" }, ico(ICONS.down)),
  h("div", { className: "dl-t" }, h("b", {}, "Télécharge l’app Android"), h("p", {}, "Notifications, pastille sur l’icône et partage direct en story")),
  h("span", { className: "dl-go" }, "Télécharger"));
let apkP; const apkOnce = () => apkP ||= apkInfo();
async function dlBanner() {
  $("#dlb")?.remove();
  if (native || store.get("dlb") || !/android/i.test(navigator.userAgent) || location.pathname === "/telecharger" || matchMedia("(display-mode: standalone)").matches) return;
  if (!await apkOnce()) return;                                           // pas d'APK publié : pas de bannière
  if ($("#dlb")) return;
  const b = h("div", { id: "dlb", className: "dlb" }, h("img", { src: "/logo.png", alt: "", width: 40, height: 40 }),
    h("div", {}, h("b", {}, "MistDrop pour Android"), h("span", {}, "Notifications + partage direct en story")),
    link("Télécharger", "/telecharger", "pillbtn pri"),
    h("button", { type: "button", className: "dlb-x", ariaLabel: "Fermer", onclick: () => { store.set("dlb", "1"); b.remove(); } }, "×"));
  document.body.append(b);
}

/* ───────── vues ───────── */
const views = {
  splash() {
    const art = h("div", { className: "hero3" }, mascot("big"), sticker(HEAD, QUESTION));
    const text = h("div", { className: "sp-copy" },
      h("h1", { className: "word" }, "MistDrop"),
      h("p", { className: "tag" }, "Un lien à mettre en story, et tes amis t’écrivent sans se montrer."),
      h("div", { className: "bot" },
        h("button", { className: "white", onclick: () => go("/age") }, "Commencer"),
        link("J’ai déjà un compte", "/connexion", "ghost"),
        !native && link("📲 Télécharger l’app Android", "/telecharger", "dlbtn"),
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
    return screen("dark", back(), h("h1", { className: "sh" }, "Quelle est ta date de naissance ?"), wheels, h("div", { className: "bot" }, note, next));
  },

  plat() {
    const box = h("div", { className: "opts" });
    const draw = () => box.replaceChildren(...Object.entries(NET).map(([k, v]) =>
      h("button", { type: "button", className: "opt" + (ob.plat === k ? " on" : ""), onclick: () => { ob.plat = k; draw(); } }, ico(v.icon, "pi i-" + k), v.name, h("i", { className: "rdot" }))));
    draw();
    const next = h("button", { className: "white", onclick: () => { store.set("pf", ob.plat); go("/pseudo"); } }, "Continuer");
    return screen("dark", back(), h("h1", { className: "sh" }, "Où vas-tu partager ton lien ?"), box, h("div", { className: "bot" }, next));
  },

  pseudo() {
    const [lab, inp] = pillInput("pseudo", "pseudo", "text", "@"), b = nextBtn("Continuer"), ok = () => /^[a-z0-9_]{3,20}$/.test(inp.value);
    inp.value = ob.pseudo; b.disabled = !ok();
    inp.oninput = () => { inp.value = inp.value.toLowerCase().replace(/\s/g, ""); b.disabled = !ok(); };
    const f = h("form", { className: "fs", onsubmit: act(() => { if (!ok()) throw new Error("3 à 20 caractères : lettres, chiffres et _."); ob.pseudo = inp.value; return go("/motdepasse"); }) },
      lab, b, h("p", { className: "hint" }, "3 à 20 caractères : lettres, chiffres et _."));
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), h("h1", { className: "sh" }, "Choisis ton pseudo"), f);
  },

  pw() {
    const [lab, inp] = pillInput("password", "mot de passe", "password"), b = nextBtn("Créer mon compte");
    inp.autocomplete = "new-password"; inp.oninput = () => { b.disabled = inp.value.length < 10; };
    const f = h("form", { className: "fs", onsubmit: act(async () => {
      if (inp.value.length < 10) throw new Error("10 caractères minimum.");
      try { await api("register", "POST", { pseudo: ob.pseudo, password: inp.value, age: true }); }
      catch (e) { if (/pseudo/i.test(e.message)) { toast(e.message); return go("/pseudo"); } throw e; }
      ob.pseudo = ""; await go("/jouer");
    }) }, lab, b, h("p", { className: "hint" }, "10 caractères minimum."));
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), h("h1", { className: "sh" }, "Crée un mot de passe"), f);
  },

  login() {
    const [l1, i1] = pillInput("pseudo", "pseudo", "text", "@"), [l2, i2] = pillInput("password", "mot de passe", "password"), b = nextBtn("Me connecter");
    const chk = () => { b.disabled = !(i1.value && i2.value); }; i1.oninput = chk; i2.oninput = chk;
    const f = h("form", { className: "fs", onsubmit: act(async () => { await api("login", "POST", { pseudo: i1.value.trim(), password: i2.value }); await go("/jouer"); }) }, l1, l2, b, link("Créer un compte", "/age", "ghost"));
    setTimeout(() => i1.focus(), 50);
    return screen("dark", back(), h("h1", { className: "sh" }, "Content de te revoir"), f);
  },

  async play() {
    const u = cfg.user, list = await api("inbox"), week = list.filter(m => dayIdx(m.at) < 7).length;
    const total = h("div", { className: "big" }, "0"); countUp(total, list.length);
    const actions = h("div", { className: "actions" }, ...Object.entries(NET).map(([k, v]) =>
      h("button", { type: "button", className: "action", onclick: act(() => { store.set("pf", k); return shareStory(k, ownCard(k)); }) },
        h("span", { className: "action-i b-" + k }, ico(v.icon)), h("span", {}, v.name))));
    const stat = (n, label, icon, color, href) => {
      const num = h("div", { className: "stat-n" }, "0"); countUp(num, n);
      return h("a", { href, className: "card stat" }, h("span", { className: "stat-i", style: "background:" + color }, ico(icon)), num, h("span", { className: "muted" }, label));
    };
    const streak = touchStreak();
    const hero = () => $(".hero")?.replaceChildren(sticker(HEAD, qText(), NET[pf()].color));
    let presets = [...(u.presets || [])];
    const input = h("input", { maxLength: 80, placeholder: "Écris ta propre question…", ariaLabel: "Ta question", value: u.prompt || "" });
    const chips = h("div", { className: "chips" }), mine = h("div", { className: "chips" }), mineLbl = h("span", { className: "lbl" }, "Mes presets");
    const persist = async prompt => { await api("prompt", "POST", { prompt, presets }); u.prompt = prompt; u.presets = presets; hero(); drawChips(); sfx.ok(); };
    const drawChips = () => {
      const cur = qText();
      chips.replaceChildren(...PROMPTS.map(q => h("button", { type: "button", className: "chip" + (cur === q ? " on" : ""), onclick: act(() => { input.value = q; return persist(q === PROMPTS[0] ? "" : q); }) }, q)));
      mine.replaceChildren(...presets.map((q, i) => h("span", { className: "chip pre" + (cur === q ? " on" : "") },
        h("button", { type: "button", className: "pre-t", onclick: act(() => { input.value = q; return persist(q); }) }, q),
        h("button", { type: "button", className: "pre-x", ariaLabel: "Supprimer ce preset", onclick: act(() => { presets.splice(i, 1); return persist(u.prompt || ""); }) }, "×"))));
      mine.hidden = mineLbl.hidden = !presets.length;
    };
    drawChips();
    const picker = h("section", { className: "card qpick" },
      h("h2", { className: "sec" }, "Ta question", h("small", {}, "Tes amis la voient sur ton lien")), input,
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
      pbtn("Au hasard 🎲", () => { const q = PROMPTS[Math.floor(Math.random() * PROMPTS.length)]; input.value = q; return persist(q === PROMPTS[0] ? "" : q); }, "soft"));
    const hist = (() => { try { return JSON.parse(store.get("hist") || "[]"); } catch { return []; } })();
    const done = store.get("sh") === new Date().toDateString();
    const dots = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 864e5), on = hist.includes(d.toDateString());
      return h("span", { className: "hd" + (on ? " on" : "") + (i === 6 ? " now" : "") }, h("i", {}, on ? ico(ICONS.check) : null), h("small", {}, d.toLocaleDateString("fr-FR", { weekday: "narrow" })));
    });
    const lv = LEVELS.reduce((a, [m], k) => list.length >= m ? k : a, 0), nextAt = LEVELS[lv + 1]?.[0], prevAt = LEVELS[lv][0];
    if (+store.get("lv") < lv) setTimeout(() => { toast("🎉 Niveau " + lv + " : " + LEVELS[lv][1]); sfx.send(); }, 900);
    store.set("lv", lv);
    const canAlert = !native && "Notification" in window && Notification.permission === "default";
    const habit = h("section", { className: "card habit" },
      h("div", { className: "hh" }, h("span", { className: "flame" }, "🔥"),
        h("div", {}, h("b", {}, streak + (streak > 1 ? " jours d’affilée" : " jour")), h("small", {}, "Reviens demain pour atteindre " + (streak + 1) + " jours"))),
      h("div", { className: "hdots" }, ...dots),
      h("div", { className: "mission" + (done ? " ok" : "") }, h("span", { className: "mk" }, done ? ico(ICONS.check) : null),
        h("span", {}, "Objectif du jour : partage ton lien en story"),
        done ? null : btn("Partager", () => shareStory(pf(), ownCard(pf())), "pri")),
      h("div", {}, h("div", { className: "lvl-h" }, h("b", {}, "Niveau " + lv + " · " + LEVELS[lv][1]), h("span", { className: "muted" }, nextAt ? list.length + " / " + nextAt : "Max 👑")),
        h("div", { className: "lv-bar", style: "margin-top:10px" }, h("i", { style: "width:" + (nextAt ? Math.round((list.length - prevAt) / (nextAt - prevAt) * 100) : 100) + "%" }))),
      canAlert ? pbtn("Être prévenu quand quelqu’un m’écrit", async () => {
        store.set("alerts", "1");
        if (await Notification.requestPermission() !== "granted") throw new Error("Autorise les notifications dans ton navigateur.");
        toast("Alertes activées"); await start();
      }, "soft", ICONS.bell) : null);
    return [
      nav(),
      !u.open && h("p", { className: "warn" }, "Ta boîte est fermée : rouvre-la dans les réglages pour recevoir des messages."),
      !native && dlCard(),
      h("div", { className: "cols" },
        h("div", { className: "num" }, h("p", { className: "hello" }, "Salut, ", h("b", {}, "@" + u.pseudo)), total, h("p", { className: "muted" }, "messages reçus")),
        h("div", { className: "actions-wrap" }, actions, h("p", { className: "hint left" }, "Touche un réseau : l’image de ta carte est créée et prête pour ta story.")),
        habit,
        h("section", { className: "cardbox" }, h("h2", { className: "sec" }, "Ta carte"),
          h("div", { className: "hero" }, sticker(HEAD, qText(), NET[pf()].color)),
          h("div", { className: "urlrow" }, h("span", { className: "urltxt" }, myUrl().replace(/^https?:\/\//, "")),
            h("button", { type: "button", className: "ib", ariaLabel: "Copier le lien", onclick: act(() => copy(myUrl())) }, ico(ICONS.copy)))),
        picker,
        h("div", { className: "stats" }, stat(u.unread, "non lus", ICONS.mail, "#ff7a3d", "/boite"), stat(week, "cette semaine", ICONS.send, "#8b5cf6", "/boite")),
        h("div", { className: "actw" }, activity(list)),
        h("a", { href: "/dons", className: "card getapp" }, h("span", { className: "stat-i", style: "background:#ff6b8b" }, ico(ICONS.heart)), h("div", {}, h("b", {}, "Soutenir MistDrop"), h("p", {}, "100 % gratuit, sans pub : un don nous aide")), ico(ICONS.right, "chev")),
        null)];
  },

  async inbox() {
    const list = await api("inbox"), unread = list.filter(m => !m.seen && !m.arch).length;
    const count = { all: list.filter(m => !m.arch).length, fav: list.filter(m => m.fav && !m.arch).length, arch: list.filter(m => m.arch).length };
    const box = h("section", { className: "inbox-list" }), tabs = h("div", { className: "tabs", role: "tablist" });
    const dayLabel = t => { const d = dayIdx(t); return d === 0 ? "Aujourd’hui" : d === 1 ? "Hier" : new Date(t * 1000).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); };
    const row = (m, i) => {
      const a = h("a", { href: "/boite/" + m.id, className: "irow" + (m.seen ? " read" : "") },
        h("span", { className: "ic" }, ico(ICONS.mail)),
        h("div", { className: "it" }, h("b", {}, m.seen ? m.text : "Nouveau message"), h("small", {}, ago(m.at) + (m.fav ? " · favori" : ""))),
        m.seen ? ico(ICONS.right, "chev") : h("i", { className: "udot" }));
      a.style.setProperty("--i", Math.min(i, 8)); return a;
    };
    const draw = () => {
      tabs.replaceChildren(...[["all", "Tous"], ["fav", "Favoris"], ["arch", "Archivés"]].map(([k, l]) =>
        h("button", { type: "button", role: "tab", ariaSelected: String(tab === k), className: tab === k ? "on" : "", onclick: () => { tab = k; draw(); refreshNav(); } }, `${l} (${count[k]})`)));
      const items = list.filter(m => tab === "arch" ? m.arch : tab === "fav" ? m.fav && !m.arch : !m.arch), groups = [];
      items.forEach(m => { const l = dayLabel(m.at), g = groups.at(-1); if (g && g[0] === l) g[1].push(m); else groups.push([l, [m]]); });
      let n = 0;
      box.replaceChildren(...(groups.length
        ? groups.flatMap(([l, ms]) => [h("h3", { className: "grp" }, l), h("div", { className: "ilist" }, ...ms.map(m => row(m, n++)))])
        : [h("div", { className: "empty" }, mascot(), h("b", {}, tab === "all" ? "Aucun message pour l’instant" : "Rien ici pour le moment"), h("span", {}, "Partage ton lien pour recevoir des messages anonymes."),
            tab === "all" ? pbtn("Partager mon lien", () => shareStory(pf(), ownCard(pf())), "pri") : null)]));
    };
    draw();
    return [nav(), h("div", { className: "stack w760" },
      h("header", { className: "top" }, h("div", {}, h("h1", { className: "pgt" }, "Boîte"), h("p", { className: "cap" }, unread ? unread + (unread > 1 ? " messages non lus" : " message non lu") : "Tout est lu"))),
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
    const cardData = () => ({ head: "Message anonyme", body: m.text, color });
    const arow = (icon, text, fn, cls = "") => { const l = h("span", {}, text), b = h("button", { type: "button", className: "arow " + cls, onclick: act(() => fn(l, b)) }, ico(icon), l); return b; };
    const fav = arow(ICONS.star, m.fav ? "Retirer des favoris" : "Ajouter aux favoris", async l => { await api(`msg/${id}/fav`, "POST"); m.fav = 1 - m.fav; fav.classList.toggle("on", !!m.fav); l.textContent = m.fav ? "Retirer des favoris" : "Ajouter aux favoris"; }, m.fav ? "on" : "");
    const arch = arow(ICONS.archive, m.arch ? "Désarchiver" : "Archiver", async l => { await api(`msg/${id}/arch`, "POST"); m.arch = 1 - m.arch; l.textContent = m.arch ? "Désarchiver" : "Archiver"; });
    const save_ = arow(ICONS.down, "Enregistrer l’image", async () => download(await storyBlob({ ...cardData(), url: myUrl().replace(/^https?:\/\//, "") })));
    const del = arow(ICONS.trash, "Supprimer", async () => { await api("msg/" + id, "DELETE"); await go("/boite"); });
    const rpt = arow(ICONS.shield, "Signaler et bloquer l’expéditeur", async () => { await api("msg/" + id + "/report", "POST"); toast("Signalé et bloqué"); await go("/boite"); }, "danger");
    const reply = pbtn("", () => shareStory(net, cardData()), "pri");
    const label = () => reply.replaceChildren(ico(NET[net].icon), "Répondre en story " + NET[net].name);
    label();
    const panel = h("section", { className: "card dpanel" },
      h("span", { className: "lbl" }, "Couleur de la carte"), h("div", { className: "sws" }, ...swatches),
      h("span", { className: "lbl" }, "Répondre sur"), pills(net, k => { net = k; label(); }), reply,
      h("div", { className: "arows" }, fav, arch, save_, del, rpt));
    return [nav(), h("header", { className: "top" }, backLink(), h("p", { className: "cap" }, "Message reçu"), h("span")),
      h("div", { className: "dgrid" }, h("div", {}, stk, h("p", { className: "when" }, ago(m.at))), panel)];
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
      const cur = store.get("theme") || "system";
      themeBox.replaceChildren(...THEMES.map(([k, l]) => h("button", { type: "button", role: "radio", ariaChecked: String(cur === k), className: "th" + (cur === k ? " on" : ""), onclick: () => { store.set("theme", k); applyTheme(); drawTheme(); } },
        h("span", { className: "tp tp-" + k }, cur === k ? h("i", { className: "tk" }, ico(ICONS.check)) : null), l)));
    };
    drawTheme();

    /* ma boîte */
    const words = field("words", "Mots à bloquer, séparés par des virgules", "text"); words.value = u.words;
    const nWords = u.words.split(",").filter(x => x.trim()).length;
    const wordsPanel = mini([words], "Enregistrer", async d => { await save({ words: d.words }); toast("Enregistré"); });

    /* partage */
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
        row(ICONS.link, "Copier mon lien", sv(myUrl().replace(/^https?:\/\//, "")), () => copy(myUrl()))),
      ...group("Compte",
        open(ICONS.lock, "Mot de passe", null, pwPanel),
        row(ICONS.down, "Exporter mes données", null, async () => download(new Blob([JSON.stringify(await api("export"), null, 2)]), "mes-donnees.json")),
        row(ICONS.left, "Me déconnecter", null, async () => { await api("logout", "POST"); await go("/"); })),
      ...group("À propos",
        !native && rowLink(ICONS.down, "Télécharger l’app", "/telecharger"),
        rowLink(ICONS.heart, "Soutenir MistDrop", "/dons"),
        rowLink(ICONS.mail, "Aide", "/aide"),
        rowLink(ICONS.shield, "Confidentialité et règles", "/confidentialite")),
      ...group("Zone sensible", open(ICONS.trash, "Supprimer mon compte", null, delPanel)),
      h("p", { className: "hint ver" }, "MistDrop · Réseau 100 % français"))];
  },

  async profile(pseudo) {
    const p = await api("user/" + encodeURIComponent(pseudo));
    const t0 = Date.now(), hp = h("input", { name: "website", tabIndex: -1, autocomplete: "off", className: "hp", ariaHidden: "true" });
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message…", ariaLabel: "Message" }), count = h("small", { className: "cnt" }, "0/300");
    text.oninput = () => { count.textContent = text.value.length + "/300"; };
    const box = h("div", { className: "send" });
    const sent = () => box.replaceChildren(h("div", { className: "done" }, h("div", { className: "tick" }, ico(ICONS.check)), h("b", {}, "Message envoyé"), h("p", { className: "muted" }, "@" + p.pseudo + " ne saura pas que c’est toi."), btn("Envoyer un autre message", () => go(location.pathname), "pillbtn soft")));
    const send = h("button", { className: "pillbtn pri" }, ico(ICONS.send), "Envoyer");
    const f = h("form", { className: "sf", onsubmit: act(async e => { await api("drop/" + p.pseudo, "POST", { ...Object.fromEntries(new FormData(e.target)), t: Date.now() - t0 }); sfx.send(); sent(); }) },
      sticker(HEAD, qPrompt(p.prompt)), text, hp, count, send, h("p", { className: "note" }, ico(ICONS.lock), "Anonyme, sans inscription"));
    box.append(h("div", { className: "phead" }, mascot("sm"), h("div", {}, h("b", {}, "@" + p.pseudo), h("span", {}, "Reçoit tes messages anonymes"))), p.open ? f : h("p", { className: "pad muted" }, "Cette boîte est fermée."));
    return [box, card(h("h3", {}, "Toi aussi, reçois des messages"), h("p", {}, "Crée ton lien en 30 secondes."), link("Créer mon lien", "/age", "pillbtn pri"))];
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
    const ok = t => h("li", {}, ico(ICONS.check), h("span", {}, t));
    const step = (n, t) => h("li", {}, h("i", {}, String(n)), h("span", {}, t));
    return [
      h("section", { className: "dlhero" }, mascot("big"), h("h1", { className: "ttl" }, "MistDrop pour Android"),
        h("p", { className: "muted" }, "Plus rapide, avec notifications et partage direct en story."), dl,
        apk && h("p", { className: "hint" }, "Gratuit · sans pub · aucun traceur")),
      card(h("h3", {}, "Pourquoi l’app ?"), h("ul", { className: "checks" },
        ok("🔔 Une notification dès que quelqu’un t’écrit"), ok("🔴 Une pastille rouge sur l’icône avec le nombre de messages non lus"),
        ok("📲 Partage en story sur Snapchat, Instagram, TikTok… en un geste"), ok("⚡ S’ouvre instantanément, en plein écran, sans navigateur"))),
      card(h("h3", {}, "Installer en 3 étapes"), h("ol", { className: "steps" },
        step(1, "Touche « Télécharger l’APK » ci-dessus."),
        step(2, "Ouvre le fichier téléchargé et autorise « Installer des applis inconnues » si Android le demande."),
        step(3, "Ouvre MistDrop et connecte-toi : c’est prêt."))),
      apk?.sha ? card(h("h3", {}, "Vérifier le fichier"), h("div", { className: "sha" }, h("span", { className: "lbl" }, "Somme SHA-256"), h("code", {}, apk.sha))) : null,
      card(h("h3", {}, "iPhone / iPad"), h("p", {}, "Il n’y a pas d’application iOS : Apple demande 99 $ par an aux développeurs, et MistDrop reste 100 % gratuit, sans pub. Tu peux l’installer quand même, sans rien payer : Safari, bouton Partager, puis « Sur l’écran d’accueil ».")),
      card(h("h3", {}, "Sans fichier"), h("p", {}, "Ajoute MistDrop à l’écran d’accueil : même rendu plein écran, rien à télécharger."), install),
      card(h("h3", {}, "Ce que fait l’app"), h("ul", { className: "checks" },
        ok("Aucune pub, aucun traceur, aucun outil d’analyse n’est ajouté."),
        ok("Elle demande seulement internet et l’envoi de notifications."),
        ok("Elle ouvre uniquement " + host + " en plein écran, rien d’autre."),
        ok("Elle ne lit ni tes contacts, ni tes photos, ni ta position, ni ton micro."),
        ok("Les données du service sont celles de la page Confidentialité.")),
        link("Confidentialité et règles", "/confidentialite", "u"))];
  },

  donate() {
    const PP = "https://www.paypal.me/Nuxiroff", ext = a => Object.assign(a, { target: "_blank", rel: "noopener" });
    return [ttl("Soutenir MistDrop"),
      card(h("div", { className: "heartbig" }, ico(ICONS.heart)), h("h3", {}, "MistDrop est 100 % gratuit"),
        h("p", {}, "Pas de pub, pas d’abonnement, aucun bot. Si tu aimes l’app, un petit don nous aide à payer l’hébergement et à continuer."),
        h("div", { className: "chips wrap" }, ...[2, 5, 10].map(n => ext(link(n + " €", PP + "/" + n, "chip")))),
        ext(link("Faire un don sur PayPal", PP, "pillbtn pri"))),
      card(h("h3", {}, "Merci 💜"), h("p", {}, "Chaque don compte, même petit. Ils sont facultatifs : tout reste gratuit pour tout le monde."))];
  },

  help() {
    const q = (a, b) => h("details", { className: "card" }, h("summary", {}, a), h("p", { className: "muted" }, b));
    return [ttl("Besoin d’aide ?"),
      q("Comment recevoir des messages ?", "Va dans « Jouer », choisis ton réseau et touche « Partager en story » : l’image de ta carte avec ton lien est créée pour toi."),
      q("Mes amis voient-ils qui je suis ?", "Non : l’expéditeur reste anonyme envers toi."),
      q("Comment bloquer quelqu’un ?", "Ouvre le message dans ta boîte puis « Signaler et bloquer »."),
      q("Comment supprimer mon compte ?", "Réglages, tout en bas : « Supprimer mon compte »."),
      card("Danger ou harcèlement : appelle le 17 ou le 112. Harcèlement en ligne : 3018.")];
  },

  privacy() {
    return [ttl("Règles et confidentialité"),
      card("Interdit : harcèlement, menaces, haine, contenu sexuel. En cas de danger, appelle le 17 ou le 112. Contre le harcèlement en ligne : 3018."),
      card("Données conservées : pseudo, mot de passe haché, réglages, messages (1 an maximum) et une empreinte chiffrée de l’adresse IP des expéditeurs, pour le blocage. L’anonymat vaut envers le destinataire ; la loi peut imposer une coopération avec les autorités. Hébergement : Vercel, base de données Neon, CAPTCHA Cloudflare. Export et suppression dans les réglages.")];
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
      "error-callback": () => { msg.textContent = "Erreur du CAPTCHA. Recharge la page."; },
      "timeout-callback": () => turnstile.reset(id),
    });
  };
  wait();
}

/* ───────── routage ───────── */
const swap = fn => (document.startViewTransition && !reduced ? document.startViewTransition(fn) : fn());
const go = async path => { history.pushState(null, "", path); await start(); };

async function start() {
  try {
    if (!cfg) cfg = await api("config");                    // plus d'aller-retour réseau à chaque page
    if (!cfg.human) return swap(gate);
    noteUnread(cfg); if (cfg.user) { liveInit(); api("inbox").catch(() => { }); }
    if (location.pathname === "/" && cfg.user) history.replaceState(null, "", "/jouer");
    const p = location.pathname, seg = p.split("/").filter(Boolean), s0 = seg[0] || "";
    const authed = ["jouer", "boite", "reglages"].includes(s0), steps = ["age", "plateforme", "pseudo", "motdepasse", "connexion", "inscription"].includes(s0);
    if (authed && !cfg.user) return go("/connexion");
    if (cfg.user && steps) return go("/jouer");
    if (s0 === "inscription") return go("/age");
    if ((s0 === "plateforme" || s0 === "pseudo") && !ob.ageOk) return go("/age");
    if (s0 === "motdepasse" && !/^[a-z0-9_]{3,20}$/.test(ob.pseudo)) return go("/pseudo");

    const V = p.startsWith("/@") ? () => views.profile(decodeURIComponent(p.slice(2)))
      : { "": views.splash, age: views.age, plateforme: views.plat, pseudo: views.pseudo, motdepasse: views.pw, connexion: views.login, jouer: views.play, boite: () => seg[1] ? views.detail(seg[1]) : views.inbox(), reglages: views.settings, telecharger: views.getapp, dons: views.donate, aide: views.help, confidentialite: views.privacy }[s0] || views.splash;
    const view = await V(), list = (Array.isArray(view) ? view : [view]).filter(Boolean);
    swap(() => {
      document.body.classList.toggle("app", authed);
      $("#nav").replaceChildren(...(cfg.user ? [] : [link("Connexion", "/connexion", "btn")]));
      app.className = authed ? "appmain" : p.startsWith("/@") ? "narrow" : "page";
      app.replaceChildren(...list); scrollTo(0, 0); dlBanner();
    });
  } catch (e) {
    cfg = null;
    swap(() => { app.className = "page"; document.body.classList.remove("app"); app.replaceChildren(card(e.message, btn("Réessayer", start, "pillbtn pri"))); });
  }
}

onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = start;
navigator.serviceWorker?.register("/sw.js");
start();