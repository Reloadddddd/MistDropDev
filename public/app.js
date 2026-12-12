const $ = s => document.querySelector(s), app = $("#app");
let cfg, tab = "all", range = 7, ob = { m: 7, y: new Date().getFullYear() - 18, ageOk: false, plat: "instagram", pseudo: "" };
const store = { get: k => { try { return localStorage.getItem(k); } catch { } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
const pf = () => store.get("pf") || "instagram";
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const THEMES = [["#d8c9ff", "#bda8ff"], ["#ffcadb", "#ffb0c8"], ["#c3e6ff", "#a4d4ff"], ["#c4f3dd", "#a4e8c8"], ["#ffe6b3", "#ffd48a"], ["#dcdce4", "#c3c3d0"]];
const QUESTIONS = ["Célibataire ?", "Dis-moi un secret sur moi", "Décris-moi en trois mots", "Ta première impression de moi ?", "Embrasse, épouse ou bloque : qui ?", "Un truc que t’as jamais osé me dire ?", "Si tu pouvais changer un truc chez moi ?"];
const HEAD = "envoie-moi des messages anonymes !";
const PLAT = {
  instagram: ["Instagram", '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>'],
  snapchat: ["Snapchat", '<path d="M12 3c3 0 4.5 2.2 4.5 5v2.5l2 .8c-.4 1-1.3 1.4-2.2 1.5.4 1 1.2 1.7 2.2 2-1 1-2.3 1-3.5 1.2-.6 1.1-1.6 1.2-3 3-1.4-1.8-2.4-1.9-3-3-1.2-.2-2.5-.2-3.5-1.2 1-.3 1.8-1 2.2-2-.9-.1-1.8-.5-2.2-1.5l2-.8V8c0-2.8 1.5-5 4.5-5z"/>'],
  whatsapp: ["WhatsApp", '<path d="M4 20l1.3-4.2A8 8 0 1 1 8.3 18.8z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-.8-.3-1.8-1.3-2.1-2.1l.8-1-1-2z" fill="currentColor" stroke="none"/>'],
  x: ["X", '<path d="M5 4l14 16M19 4L5 20"/>']
};
const ICONS = {
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.100a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>',
  down: '<path d="M12 4v11m-5-4l5 5 5-5M5 20h14"/>',
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  inbox: '<path d="M4 13l2-7a2 2 0 0 1 2-1.500h8a2 2 0 0 1 2 1.500l2 7v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4l1 2h6l1-2h4"/>',
  share: '<path d="M12 15V4m-4 4l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.500 2h-15z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.500"/><path d="M5 9v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  send: '<path d="M4 12l16-8-6 16-3-7z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>'
};
function h(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; }
function toast(t) { $("#toast")?.remove(); const e = h("div", { id: "toast", role: "alert" }, t); document.body.append(e); setTimeout(() => e.remove(), 4500); }
async function api(path, method = "GET", body) {
  let r, d;
  try { r = await fetch("/api/" + path, { method, body: body && JSON.stringify(body) }); } catch { throw new Error("Connexion impossible. Vérifie ton réseau."); }
  try { d = await r.json(); } catch { throw new Error("Le serveur ne répond pas correctement (" + r.status + ")."); }
  if (!r.ok) throw new Error(d.error || "Erreur " + r.status);
  return d;
}
const act = fn => async e => { e?.preventDefault?.(); try { await fn(e); } catch (x) { toast(x.message); } };
const btn = (label, fn, cls = "") => h("button", { type: "button", className: cls, onclick: act(fn) }, label);
const link = (label, href, cls = "btn") => h("a", { href, className: cls }, label);
const ico = (d, cls = "") => h("span", { className: "ico " + cls, innerHTML: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>` });
const card = (...k) => h("div", { className: "card" }, ...k);
const ttl = t => h("h1", { className: "ttl" }, t);
const mascot = (c = "") => h("img", { src: "/logo.png", className: "mascot " + c, alt: "Logo MistDrop", width: 88, height: 88 });
const go = async path => { history.pushState(null, "", path); await start(); };
const myUrl = () => location.origin + "/@" + cfg.user.pseudo;
const copy = async url => { await navigator.clipboard.writeText(url); toast("Lien copié"); };
const ago = t => { const s = Math.max(1, Math.floor(Date.now() / 1000 - t)), f = (n, u) => "il y a " + n + " " + u + (n > 1 && u !== "mois" ? "s" : ""); return s < 60 ? f(s, "seconde") : s < 3600 ? f(Math.floor(s / 60), "minute") : s < 86400 ? f(Math.floor(s / 3600), "heure") : s < 604800 ? f(Math.floor(s / 86400), "jour") : new Date(t * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
const save = async o => { const u = cfg.user; await api("settings", "POST", { prompt: u.prompt, words: u.words, open: u.open, ...o }); cfg = await api("config"); };
const screen = (cls, ...k) => h("div", { className: "screen " + cls }, h("div", { className: "inner" }, ...k));
const back = () => h("button", { type: "button", className: "bk", ariaLabel: "Retour", onclick: () => history.back() }, ico(ICONS.left));
const sticker = (t, head, body) => h("div", { className: "stk" }, h("div", { className: "stk-top b" + t }, head), h("div", { className: "stk-bot" }, body));
const pills = (cur, pick) => { const box = h("div", { className: "pf" }); const draw = c => box.replaceChildren(...Object.entries(PLAT).map(([k, v]) => h("button", { type: "button", className: "p-" + k + (k === c ? " on" : ""), onclick: () => { pick(k); draw(k); } }, ico(v[1]), v[0]))); draw(cur); return box; };
const pickPf = k => { store.set("pf", k); };
const pbtn = (label, fn, cls, icon) => { const b = btn("", fn, "pillbtn " + cls); if (icon) b.append(ico(icon)); b.append(label); return b; };
const sec = (a, b) => h("h2", { className: "sec" }, a, b && h("small", {}, b));
const backLink = () => { const a = link("", "/boite", "ib"); a.setAttribute("aria-label", "Retour à la boîte"); a.append(ico(ICONS.left)); return a; };
const dayIdx = t => Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t * 1000).setHours(0, 0, 0, 0)) / 864e5);

/* navigation : barre en bas sur mobile, barre latérale sur PC */
const NAV = [["jouer", "/jouer", ICONS.home, "Jouer"], ["boite", "/boite", ICONS.inbox, "Boîte"], ["fav", "/boite", ICONS.star, "Favoris"], ["share", null, ICONS.share, "Partager"], ["set", "/reglages", ICONS.set, "Réglages"]];
const navKey = () => { const s = location.pathname.split("/")[1]; return s === "jouer" ? "jouer" : s === "boite" ? (tab === "fav" ? "fav" : "boite") : s === "reglages" ? "set" : ""; };
const nav = () => {
  const cur = navKey(), unread = cfg.user?.unread || 0;
  return h("aside", { className: "side", id: "dock-nav" },
    h("a", { href: "/jouer", className: "brand" }, h("img", { src: "/logo.png", alt: "", width: 32, height: 32 }), "MistDrop"),
    h("nav", { className: "menu", ariaLabel: "Navigation principale" }, ...NAV.map(([k, href, ic, label]) => {
      const cls = "ni" + (k === cur ? " on" : ""), kids = [ico(ic), label, k === "boite" && unread ? h("i", { className: "nb" }, String(unread)) : null];
      if (!href) return h("button", { type: "button", className: cls, onclick: act(() => shareTo(pf(), myUrl())) }, ...kids);
      return h("a", { href, className: cls, onclick: () => { if (k === "fav") tab = "fav"; if (k === "boite") tab = "all"; } }, ...kids);
    })),
    h("div", { className: "side-foot" }, h("span", {}, "@" + cfg.user.pseudo), h("button", { type: "button", className: "ib", ariaLabel: "Copier mon lien", onclick: act(() => copy(myUrl())) }, ico(ICONS.copy))));
};
const refreshNav = () => $("#dock-nav")?.replaceWith(nav());

const logoImg = Object.assign(new Image(), { src: "/logo.png" });
function image(prompt, text, t = 0) {
  const c = h("canvas", { width: 1080, height: 1920 }), x = c.getContext("2d"), [a, b] = THEMES[t], S = '"Instrument Serif", Georgia, serif', F = 'Manrope, system-ui, sans-serif';
  const g = x.createRadialGradient(240, 200, 40, 540, 960, 1400); g.addColorStop(0, "#3d2d78"); g.addColorStop(1, "#0d0c12"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#fbfaff"; x.beginPath(); x.roundRect(80, 560, 920, 720, 56); x.fill();
  const gg = x.createLinearGradient(80, 560, 1000, 780); gg.addColorStop(0, a); gg.addColorStop(1, b);
  x.save(); x.beginPath(); x.roundRect(80, 560, 920, 200, [56, 56, 0, 0]); x.clip(); x.fillStyle = gg; x.fillRect(80, 560, 920, 200); x.restore();
  x.textAlign = "center"; x.fillStyle = "#1a1626"; x.font = "500 40px " + F; x.fillText(HEAD, 540, 676, 820);
  x.font = "400 78px " + S;
  let line = "", y = 0; const lines = [];
  for (const w of text.split(/\s+/)) { const n = line ? line + " " + w : w; if (x.measureText(n).width > 800 && line) { lines.push(line); line = w; } else line = n; }
  lines.push(line); const ls = lines.slice(0, 5); y = 1020 - (ls.length - 1) * 44 + 26; ls.forEach(l => { x.fillText(l, 540, y, 800); y += 88; });
  x.fillStyle = "#f1eff7"; x.font = "500 44px " + F; x.fillText("MistDrop", 540, 1780);
  if (logoImg.complete) { x.save(); x.beginPath(); x.roundRect(480, 1590, 120, 120, 32); x.clip(); x.drawImage(logoImg, 480, 1590, 120, 120); x.restore(); }
  h("a", { href: c.toDataURL(), download: "mistdrop.png" }).click();
}
function shareTo(p, url) {
  if (p === "whatsapp") open("https://wa.me/?text=" + encodeURIComponent(url), "_blank", "noopener");
  else if (p === "x") open("https://x.com/intent/post?text=" + encodeURIComponent(url), "_blank", "noopener");
  else if (navigator.share) navigator.share({ url }).catch(() => { });
  else copy(url);
}
function wheel(items, idx, onchange, cls) {
  const c = h("div", { className: "wheel " + cls, tabIndex: 0 }, h("div", { className: "wpad" }), ...items.map((t, i) => h("div", { className: "wi" + (i === idx ? " sel" : "") }, t)), h("div", { className: "wpad" })); let tm;
  c.onscroll = () => { const i = Math.max(0, Math.min(items.length - 1, Math.round(c.scrollTop / 44))); c.querySelectorAll(".wi").forEach((e, j) => e.classList.toggle("sel", j === i)); clearTimeout(tm); tm = setTimeout(() => onchange(i), 50); };
  setTimeout(() => { c.scrollTop = idx * 44; }, 0); return c;
}
const pillInput = (name, ph, type = "text", prefix) => { const i = h("input", { name, placeholder: ph, type, ariaLabel: ph, autocomplete: type === "password" ? "current-password" : "off", autocapitalize: "none", spellcheck: false }); return [h("label", { className: "pill" }, prefix && h("span", {}, prefix), i), i]; };
const nextBtn = label => h("button", { className: "white", disabled: true }, label);
const ab = (icon, label, fn, cls = "") => { const l = h("span", { className: "lbl" }, label), b = h("button", { type: "button", className: "ab " + cls, onclick: act(() => fn(l, b)) }, h("span", { className: "ab-i" }, ico(icon)), l); return b; };

/* graphique d'activité (messages reçus par jour) */
function activity(list) {
  const box = h("section", { className: "card act" }), idx = dayIdx;
  const draw = () => {
    const n = range, b = Array(n).fill(0); let prev = 0;
    for (const m of list) { const d = idx(m.at); if (d >= 0 && d < n) b[n - 1 - d]++; else if (d >= n && d < 2 * n) prev++; }
    const cur = b.reduce((s, v) => s + v, 0), mx = Math.max(...b), top = mx ? b.indexOf(mx) : -1;
    const dl = prev ? Math.round((cur - prev) / prev * 100) : null;
    const seg = h("div", { className: "seg" }, ...[7, 15, 30].map(r => h("button", { type: "button", className: r === range ? "on" : "", onclick: () => { range = r; draw(); } }, r + " j")));
    const bars = h("div", { className: "bars" }), labs = h("div", { className: "blabs" });
    bars.style.setProperty("--n", n); labs.style.setProperty("--n", n);
    b.forEach((v, i) => {
      const bar = h("i", { className: "bar" + (i === top ? " top" : "") }, i === top ? h("span", { className: "bv" }, String(v)) : null);
      bar.style.setProperty("--h", Math.max(4, Math.round(v / (mx || 1) * 100)) + "%");
      bars.append(h("div", { className: "bc" }, bar));
      const d = new Date(); d.setDate(d.getDate() - (n - 1 - i));
      labs.append(h("small", { className: i === n - 1 ? "today" : "" }, n === 7 ? d.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "") : i % (n > 15 ? 6 : 3) === 0 ? String(d.getDate()) : ""));
    });
    box.replaceChildren(...[
      h("div", { className: "act-h" }, "Activité", seg),
      h("div", { className: "act-n" }, String(cur)),
      h("p", { className: "cap" }, cur === 1 ? "message sur " + n + " jours" : "messages sur " + n + " jours"),
      dl !== null && h("span", { className: "delta" + (dl < 0 ? " dn" : "") }, (dl < 0 ? "↓ " : "↑ ") + Math.abs(dl) + " % vs période précédente"),
      bars, labs].filter(Boolean));
  };
  draw(); return box;
}

const views = {
  splash() {
    const art = h("div", { className: "hero3" }, mascot("big"), sticker(1, HEAD, QUESTIONS[0]));
    const text = h("div", { className: "sp-copy" }, h("h1", { className: "word" }, "MistDrop"), h("p", { className: "tag" }, "Un lien à mettre en story, et tes amis t’écrivent sans se montrer."),
      h("div", { className: "bot" }, h("button", { className: "white", onclick: () => go("/age") }, "Commencer"), link("J’ai déjà un compte", "/connexion", "ghost"),
        h("p", { className: "legal" }, "En continuant, tu acceptes nos ", link("conditions d’utilisation", "/confidentialite", "u"), " et notre ", link("politique de confidentialité", "/confidentialite", "u"), ".")));
    return screen("sun splash", art, text);
  },
  age() {
    const yr = new Date().getFullYear(), years = Array.from({ length: 90 }, (_, i) => yr - 10 - i), note = h("p", { className: "agetxt" }), go2 = nextBtn("Continuer");
    const calc = () => { const n = new Date(); return n.getFullYear() - ob.y - (n.getMonth() < ob.m ? 1 : 0); };
    const upd = () => { const a = calc(); note.textContent = a >= 15 ? a + " ans" : "Tu dois avoir 15 ans ou plus."; note.classList.toggle("bad", a < 15); go2.disabled = a < 15; };
    go2.onclick = () => { ob.ageOk = true; go("/plateforme"); };
    const w = h("div", { className: "wheels" }, wheel(MONTHS, ob.m, i => { ob.m = i; upd(); }, "wm"), wheel(years.map(String), years.indexOf(ob.y), i => { ob.y = years[i]; upd(); }, "wy"));
    upd();
    return screen("dark", back(), h("h1", { className: "sh" }, "Quelle est ta date de naissance ?"), w, h("div", { className: "bot" }, note, go2));
  },
  plat() {
    const go2 = h("button", { className: "white", onclick: () => { store.set("pf", ob.plat); go("/pseudo"); } }, "Continuer"), box = h("div", { className: "opts" });
    const draw = () => box.replaceChildren(...Object.entries(PLAT).map(([k, v]) => h("button", { type: "button", className: "opt" + (ob.plat === k ? " on" : ""), onclick: () => { ob.plat = k; draw(); } }, ico(v[1], "pi i-" + k), v[0], h("i", { className: "rdot" }))));
    draw();
    return screen("dark", back(), h("h1", { className: "sh" }, "Où vas-tu partager ton lien ?"), box, h("div", { className: "bot" }, go2));
  },
  pseudo() {
    const [lab, inp] = pillInput("pseudo", "pseudo", "text", "@"), b = nextBtn("Continuer"), ok = () => /^[a-z0-9_]{3,20}$/.test(inp.value);
    inp.value = ob.pseudo; b.disabled = !ok();
    inp.oninput = () => { inp.value = inp.value.toLowerCase().replace(/\s/g, ""); b.disabled = !ok(); };
    const f = h("form", { className: "fs", onsubmit: act(() => { if (!ok()) throw new Error("3 à 20 caractères : lettres, chiffres et _."); ob.pseudo = inp.value; return go("/motdepasse"); }) }, lab, b, h("p", { className: "hint" }, "3 à 20 caractères : lettres, chiffres et _."));
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), h("h1", { className: "sh" }, "Choisis ton pseudo"), f);
  },
  pw() {
    const [lab, inp] = pillInput("password", "mot de passe", "password"), b = nextBtn("Créer mon compte");
    inp.autocomplete = "new-password"; inp.oninput = () => b.disabled = inp.value.length < 10;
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
    const chk = () => b.disabled = !(i1.value && i2.value); i1.oninput = chk; i2.oninput = chk;
    const f = h("form", { className: "fs", onsubmit: act(async () => { await api("login", "POST", { pseudo: i1.value.trim(), password: i2.value }); await go("/jouer"); }) }, l1, l2, b, link("Créer un compte", "/age", "ghost"));
    setTimeout(() => i1.focus(), 50);
    return screen("dark", back(), h("h1", { className: "sh" }, "Content de te revoir"), f);
  },
  async play() {
    const u = cfg.user, list = await api("inbox"), dots = [], week = list.filter(m => dayIdx(m.at) < 7).length;
    const car = h("div", { className: "car", role: "list" }, ...QUESTIONS.map((q, i) => {
      const c = h("div", { role: "listitem", tabIndex: 0, className: "qcard" + (q === u.prompt ? " on" : ""),
        onclick: act(async () => { await save({ prompt: q }); car.querySelectorAll(".qcard").forEach(x => x.classList.toggle("on", x === c)); toast("Question choisie"); }),
        onkeydown: e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.click(); } } }, sticker(i % 6, HEAD, q));
      return c;
    }));
    const dotBox = h("div", { className: "dots" }, ...QUESTIONS.map((_, i) => { const d = h("i", { className: i ? "" : "on" }); dots.push(d); return d; }));
    car.onscroll = () => { const i = Math.round(car.scrollLeft / (car.children[0].offsetWidth + 14)); dots.forEach((d, j) => d.classList.toggle("on", i === j)); };
    let p = pf(), shareBtn;
    shareBtn = pbtn("Partager sur " + PLAT[p][0], () => shareTo(p, myUrl()), "pri", PLAT[p][1]);
    const linkCard = h("section", { className: "card linkcard" }, h("span", { className: "lbl" }, "Ton lien"),
      h("div", { className: "urlrow" }, h("span", { className: "urltxt" }, myUrl().replace(/^https?:\/\//, "")), h("button", { type: "button", className: "ib", ariaLabel: "Copier le lien", onclick: act(() => copy(myUrl())) }, ico(ICONS.copy))),
      h("span", { className: "lbl" }, "Partager sur"), pills(p, k => { p = k; pickPf(k); shareBtn.replaceChildren(ico(PLAT[k][1]), "Partager sur " + PLAT[k][0]); }), shareBtn);
    const tile = (n, l, href, hot) => h(href ? "a" : "div", { className: "tile" + (hot ? " hot" : ""), ...(href && { href }) }, h("span", { className: "tile-n" }, String(n)), h("span", { className: "tile-l" }, l));
    return [
      h("header", { className: "top" }, h("div", {}, h("p", { className: "cap" }, "Bonjour"), h("h1", { className: "pgt" }, "@" + u.pseudo))),
      !u.open && h("p", { className: "warn" }, "Ta boîte est fermée : rouvre-la dans les réglages pour recevoir des messages."),
      h("div", { className: "cols" },
        h("div", { className: "col" }, linkCard, sec("Ta question", "Touche une carte pour la choisir"), car, dotBox),
        h("div", { className: "col" }, h("div", { className: "tiles" }, tile(list.length, "reçus", "/boite"), tile(u.unread, "non lus", "/boite", u.unread > 0), tile(week, "cette semaine")), activity(list))),
      nav()];
  },
  async inbox() {
    const list = await api("inbox"), unread = list.filter(m => !m.seen && !m.arch).length;
    const count = { all: list.filter(m => !m.arch).length, fav: list.filter(m => m.fav && !m.arch).length, arch: list.filter(m => m.arch).length };
    const box = h("section", { className: "inbox-list" }), tabs = h("div", { className: "tabs", role: "tablist" });
    const dayLabel = t => { const d = dayIdx(t); return d === 0 ? "Aujourd’hui" : d === 1 ? "Hier" : new Date(t * 1000).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); };
    const row = (m, i) => { const a = h("a", { href: "/boite/" + m.id, className: "irow" + (m.seen ? " read" : "") }, h("span", { className: "ic" }, ico(ICONS.mail)), h("div", { className: "it" }, h("b", {}, m.seen ? m.text : "Nouveau message"), h("small", {}, ago(m.at) + (m.fav ? " · favori" : ""))), m.seen ? ico(ICONS.right, "chev") : h("i", { className: "udot" })); a.style.setProperty("--i", Math.min(i, 8)); return a; };
    const draw = () => {
      tabs.replaceChildren(...[["all", "Tous"], ["fav", "Favoris"], ["arch", "Archivés"]].map(([k, l]) => h("button", { type: "button", role: "tab", className: tab === k ? "on" : "", onclick: () => { tab = k; draw(); refreshNav(); } }, l + " (" + count[k] + ")")));
      const items = list.filter(m => tab === "arch" ? m.arch : tab === "fav" ? m.fav && !m.arch : !m.arch), groups = [];
      items.forEach(m => { const l = dayLabel(m.at), g = groups.at(-1); if (g && g[0] === l) g[1].push(m); else groups.push([l, [m]]); });
      let n = 0;
      box.replaceChildren(...(groups.length ? groups.flatMap(([l, ms]) => [h("h3", { className: "grp" }, l), h("div", { className: "ilist" }, ...ms.map(m => row(m, n++)))])
        : [h("div", { className: "empty" }, mascot(), h("b", {}, tab === "all" ? "Aucun message pour l’instant" : "Rien ici pour le moment"), h("span", {}, "Partage ton lien pour recevoir des messages anonymes."), tab === "all" ? pbtn("Partager mon lien", () => shareTo(pf(), myUrl()), "pri") : null)]));
    };
    draw();
    return [h("div", { className: "stack w760" }, h("header", { className: "top" }, h("div", {}, h("h1", { className: "pgt" }, "Boîte"), h("p", { className: "cap" }, unread ? unread + (unread > 1 ? " messages non lus" : " message non lu") : "Tout est lu"))), tabs, box), nav()];
  },
  async detail(id) {
    const u = cfg.user, m = (await api("inbox")).find(x => x.id == id);
    if (!m) return [h("div", { className: "stack" }, h("header", { className: "top" }, backLink()), card("Message introuvable.")), nav()];
    if (!m.seen) { await api("msg/" + id + "/seen", "POST"); cfg = await api("config"); }
    let t = 0, p = pf(), rep; const stk = sticker(0, HEAD, m.text);
    const sw = THEMES.map((_, i) => h("button", { type: "button", className: "sw b" + i + (i ? "" : " on"), ariaLabel: "Couleur " + (i + 1), onclick: () => { t = i; stk.firstChild.className = "stk-top b" + i; sw.forEach((s, j) => s.classList.toggle("on", j === i)); } }));
    const arow = (icon, label, fn, cls = "") => { const l = h("span", {}, label), b = h("button", { type: "button", className: "arow " + cls, onclick: act(() => fn(l, b)) }, ico(icon), l); return b; };
    const fav = arow(ICONS.star, "Ajouter aux favoris", async l => { await api(`msg/${id}/fav`, "POST"); m.fav = 1 - m.fav; fav.classList.toggle("on", !!m.fav); l.textContent = m.fav ? "Retirer des favoris" : "Ajouter aux favoris"; }, m.fav ? "on" : "");
    if (m.fav) fav.lastChild.textContent = "Retirer des favoris";
    const arch = arow(ICONS.archive, m.arch ? "Désarchiver" : "Archiver", async l => { await api(`msg/${id}/arch`, "POST"); m.arch = 1 - m.arch; l.textContent = m.arch ? "Désarchiver" : "Archiver"; });
    const down = arow(ICONS.down, "Enregistrer l’image", () => image(u.prompt, m.text, t));
    const del = arow(ICONS.trash, "Supprimer", async () => { await api("msg/" + id, "DELETE"); await go("/boite"); });
    const rpt = arow(ICONS.shield, "Signaler et bloquer l’expéditeur", async () => { await api("msg/" + id + "/report", "POST"); toast("Signalé et bloqué"); await go("/boite"); }, "danger");
    rep = pbtn("Répondre sur " + PLAT[p][0], () => { image(u.prompt, m.text, t); shareTo(p, myUrl()); }, "pri", PLAT[p][1]);
    const panel = h("section", { className: "card dpanel" }, h("span", { className: "lbl" }, "Couleur de la carte"), h("div", { className: "sws" }, ...sw),
      h("span", { className: "lbl" }, "Répondre sur"), pills(p, k => { p = k; pickPf(k); rep.replaceChildren(ico(PLAT[k][1]), "Répondre sur " + PLAT[k][0]); }), rep,
      h("div", { className: "arows" }, fav, arch, down, del, rpt));
    return [h("header", { className: "top" }, backLink(), h("p", { className: "cap" }, "Message reçu"), h("span")),
      h("div", { className: "dgrid" }, h("div", {}, stk, h("p", { className: "when" }, ago(m.at))), panel), nav()];
  },
  settings() {
    const u = cfg.user, open = h("input", { type: "checkbox", name: "open", checked: u.open });
    const mk = (name, ph, type = "text") => h("input", { name, placeholder: ph, type, required: type === "password", ariaLabel: ph, autocomplete: "off" });
    const f = (title, fields, label, submit, cls = "pri") => h("form", { className: "card", onsubmit: act(e => submit(Object.fromEntries(new FormData(e.target)))) }, h("h3", {}, title), ...fields, h("button", { className: "pillbtn " + cls }, label));
    const prompt = mk("prompt", "Ta question"), words = mk("words", "Mots à bloquer, séparés par des virgules"); prompt.value = u.prompt; words.value = u.words;
    return [h("header", { className: "top" }, h("h1", { className: "pgt" }, "Réglages")),
      h("div", { className: "grid2" },
        h("div", { className: "card me full" }, mascot("sm"), h("div", {}, h("b", {}, "@" + u.pseudo), h("small", {}, myUrl().replace(/^https?:\/\//, "")))),
        f("Ma boîte", [prompt, words, h("label", { className: "row switch" }, h("span", {}, "Recevoir des messages", h("small", { className: "muted" }, "Désactive pour fermer ta boîte")), open, h("i", { className: "trk" }))], "Enregistrer", async d => { await save({ ...d, open: !!d.open }); toast("Enregistré"); }),
        f("Sécurité", [mk("old", "Ancien mot de passe", "password"), mk("password", "Nouveau mot de passe", "password")], "Changer le mot de passe", async d => { await api("password", "POST", d); await go("/connexion"); }, "soft"),
        card(h("h3", {}, "Mon compte"), btn("Exporter mes données", async () => { const b = new Blob([JSON.stringify(await api("export"), null, 2)]); h("a", { href: URL.createObjectURL(b), download: "mes-donnees.json" }).click(); }, "pillbtn soft"),
          btn("Me déconnecter", async () => { await api("logout", "POST"); await go("/"); }, "pillbtn soft"), h("div", { className: "links" }, link("Aide", "/aide", "u"), link("Confidentialité et règles", "/confidentialite", "u"))),
        f("Supprimer mon compte", [h("p", {}, "Tous tes messages seront supprimés définitivement."), mk("password", "Mot de passe", "password")], "Supprimer mon compte", async d => { await api("account", "DELETE", d); await go("/"); }, "soft danger")),
      nav()];
  },
  async profile(pseudo) {
    const p = await api("user/" + encodeURIComponent(pseudo));
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message anonyme…", ariaLabel: "Message" }), n = h("small", { className: "cnt" }, "0/300");
    text.oninput = () => n.textContent = text.value.length + "/300";
    const box = h("div", { className: "send" });
    const sent = () => box.replaceChildren(h("div", { className: "done" }, h("div", { className: "tick" }, ico(ICONS.check)), h("b", {}, "Message envoyé"), h("p", { className: "muted" }, "@" + p.pseudo + " ne saura pas que c’est toi."), btn("Envoyer un autre message", () => go(location.pathname), "pillbtn soft")));
    const sb = h("button", { className: "pillbtn pri" }); sb.append(ico(ICONS.send), "Envoyer");
    const f = h("form", { className: "sf", onsubmit: act(async e => { await api("drop/" + p.pseudo, "POST", Object.fromEntries(new FormData(e.target))); sent(); }) }, h("h1", { className: "q" }, p.prompt), text, n, sb, h("p", { className: "note" }, ico(ICONS.lock), "Anonyme, sans inscription"));
    box.append(h("div", { className: "phead" }, mascot("sm"), h("div", {}, h("b", {}, "@" + p.pseudo), h("span", {}, HEAD))), p.open ? f : h("p", { className: "pad muted" }, "Cette boîte est fermée."));
    return [box, card(h("h3", {}, "Toi aussi, reçois des messages"), h("p", {}, "Crée ton lien en 30 secondes."), link("Créer mon lien", "/age", "pillbtn pri"))];
  },
  help() {
    const q = (a, b) => h("details", { className: "card" }, h("summary", {}, a), h("p", { className: "muted" }, b));
    return [ttl("Besoin d’aide ?"), q("Comment recevoir des messages ?", "Va dans « Jouer », copie ton lien et partage-le sur ta story ou dans ta bio."), q("Mes amis voient-ils qui je suis ?", "Non : l’expéditeur reste anonyme envers toi."), q("Comment bloquer quelqu’un ?", "Ouvre le message dans ta boîte puis « Signaler et bloquer »."), q("Comment supprimer mon compte ?", "Réglages, tout en bas : « Supprimer mon compte »."), card("Danger ou harcèlement : appelle le 17 ou le 112. Harcèlement en ligne : 3018.")];
  },
  privacy() {
    return [ttl("Règles et confidentialité"), card("Interdit : harcèlement, menaces, haine, contenu sexuel. En cas de danger, appelle le 17 ou le 112. Contre le harcèlement en ligne : 3018."),
      card("Données conservées : pseudo, mot de passe haché, réglages, messages (1 an maximum) et une empreinte chiffrée de l’adresse IP des expéditeurs, pour le blocage. L’anonymat vaut envers le destinataire ; la loi peut imposer une coopération avec les autorités. Hébergement : Vercel, base de données Neon, CAPTCHA Cloudflare. Export et suppression dans les réglages.")];
  }
};

function gate() {
  const box = h("div", { className: "cf" }), msg = h("p", { className: "hint", role: "alert" });
  app.className = ""; document.body.classList.remove("app"); app.replaceChildren(screen("dark", h("div", { className: "mid" }, mascot("big"), h("h1", { className: "sh" }, "Une seconde, es-tu humain ?"), box, msg)));
  let tries = 0, id;
  const wait = () => {
    if (!window.turnstile) return ++tries > 100 ? (msg.textContent = "Le CAPTCHA n’a pas pu se charger (bloqueur de pub ?). Recharge la page.") : setTimeout(wait, 100);
    id = turnstile.render(box, {
      sitekey: cfg.siteKey, theme: "dark",
      callback: async token => { try { msg.textContent = "Vérification…"; await api("gate", "POST", { token }); cfg = await api("config"); if (!cfg.human) throw new Error("Cookies bloqués : autorise-les pour ce site puis recharge."); await start(); } catch (x) { msg.textContent = x.message; turnstile.reset(id); } },
      "error-callback": () => { msg.textContent = "Erreur du CAPTCHA. Recharge la page."; }, "timeout-callback": () => turnstile.reset(id)
    });
  };
  wait();
}

async function start() {
  try {
    cfg = await api("config");
    if (!cfg.human) return gate();
    if (location.pathname === "/" && cfg.user) history.replaceState(null, "", "/jouer");
    const p = location.pathname, seg = p.split("/").filter(Boolean), s0 = seg[0] || "";
    const authed = ["jouer", "boite", "reglages"].includes(s0), steps = ["age", "plateforme", "pseudo", "motdepasse", "connexion", "inscription"].includes(s0);
    if (authed && !cfg.user) return go("/connexion");
    if (cfg.user && steps) return go("/jouer");
    if (s0 === "inscription") return go("/age");
    if (s0 === "plateforme" && !ob.ageOk) return go("/age");
    if (s0 === "pseudo" && !ob.ageOk) return go("/age");
    if (s0 === "motdepasse" && !/^[a-z0-9_]{3,20}$/.test(ob.pseudo)) return go("/pseudo");
    const V = p.startsWith("/@") ? () => views.profile(decodeURIComponent(p.slice(2))) : { "": views.splash, age: views.age, plateforme: views.plat, pseudo: views.pseudo, motdepasse: views.pw, connexion: views.login, jouer: views.play, boite: () => seg[1] ? views.detail(seg[1]) : views.inbox(), reglages: views.settings, aide: views.help, confidentialite: views.privacy }[s0] || views.splash;
    const view = await V(), v = Array.isArray(view) ? view : [view];
    document.body.classList.toggle("app", authed);
    $("#nav").replaceChildren(...(cfg.user ? [] : [link("Connexion", "/connexion", "btn")]));
    app.className = authed ? "appmain" : p.startsWith("/@") ? "narrow" : "page";
    app.replaceChildren(...v.filter(Boolean)); scrollTo(0, 0);
  } catch (e) { app.className = "page"; document.body.classList.remove("app"); app.replaceChildren(card(e.message, btn("Réessayer", start, "pillbtn pri"))); }
}
onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = start;
navigator.serviceWorker?.register("/sw.js");
start();
