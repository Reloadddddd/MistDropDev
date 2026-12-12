const $ = s => document.querySelector(s), app = $("#app");
let cfg, tab = "all", ob = { m: 7, y: new Date().getFullYear() - 18, ageOk: false, plat: "instagram", pseudo: "" };
const store = { get: k => { try { return localStorage.getItem(k); } catch { } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
const pf = () => store.get("pf") || "instagram";
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const THEMES = [["#f4c8ff", "#bfe3ff"], ["#ec1e8c", "#fb7b25"], ["#0ea5e9", "#6366f1"], ["#10b981", "#06b6d4"], ["#f59e0b", "#ef4444"], ["#18181b", "#52525b"]];
const QUESTIONS = ["Célibataire ?", "Dis-moi un secret sur moi", "Décris-moi en trois mots", "Ta première impression de moi ?", "Embrasse, épouse ou bloque : qui ?", "Un truc que t’as jamais osé me dire ?", "Si tu pouvais changer un truc chez moi ?"];
const HEAD = "envoie-moi des messages anonymes !";
const PLAT = {
  instagram: ["Instagram", '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/>'],
  snapchat: ["Snapchat", '<path d="M12 3c3 0 4.5 2.2 4.5 5v2.5l2 .8c-.4 1-1.300 1.400-2.200 1.500.400 1 1.200 1.700 2.200 2-1 1-2.300 1-3.500 1.200-.600 1.100-1.600 1.200-3 3-1.400-1.800-2.400-1.900-3-3-1.200-.2-2.500-.2-3.500-1.200 1-.3 1.800-1 2.200-2-.9-.1-1.800-.5-2.200-1.500l2-.8V8c0-2.800 1.500-5 4.500-5z"/>'],
  whatsapp: ["WhatsApp", '<path d="M4 20l1.300-4.200A8 8 0 1 1 8.300 18.800z"/><path d="M9 9c0 3 3 6 6 6l1-1.500-2-1-1 .8c-.8-.3-1.800-1.300-2.100-2.100l.8-1-1-2z" fill="currentColor" stroke="none"/>'],
  x: ["X", '<path d="M5 4l14 16M19 4L5 20"/>']
};
const ICONS = {
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1.100-1.500 1.700 1.700 0 0 0-1.800.3l-.1.1a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1.100 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.700 1.700 0 0 0 1.800.3H9a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.1a1.700 1.700 0 0 0-.3 1.800V9a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1z"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  star: '<path d="M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z"/>', down: '<path d="M12 4v11m-5-4l5 5 5-5M5 20h14"/>'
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
const ttl = (a, b) => h("h1", { className: "ttl" }, a + " ", h("span", { className: "acc" }, b));
const mascot = (c = "") => h("img", { src: "/logo.png", className: "mascot " + c, alt: "Logo MistDrop", width: 88, height: 88 });
const go = async path => { history.pushState(null, "", path); await start(); };
const myUrl = () => location.origin + "/@" + cfg.user.pseudo;
const copy = async url => { await navigator.clipboard.writeText(url); toast("Lien copié"); };
const ago = t => { const s = Math.max(1, Math.floor(Date.now() / 1000 - t)), f = (n, u) => "il y a " + n + " " + u + (n > 1 && u !== "mois" ? "s" : ""); return s < 60 ? f(s, "seconde") : s < 3600 ? f(Math.floor(s / 60), "minute") : s < 86400 ? f(Math.floor(s / 3600), "heure") : s < 604800 ? f(Math.floor(s / 86400), "jour") : new Date(t * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
const save = async o => { const u = cfg.user; await api("settings", "POST", { prompt: u.prompt, words: u.words, open: u.open, ...o }); cfg = await api("config"); };
const screen = (cls, ...k) => h("div", { className: "screen " + cls }, h("div", { className: "inner" }, ...k));
const back = () => h("button", { type: "button", className: "bk", ariaLabel: "Retour", onclick: () => history.back() }, ico(ICONS.left));
const sticker = (t, head, body) => h("div", { className: "stk" }, h("div", { className: "stk-top b" + t }, h("span", { className: "stk-h" }, head)), h("div", { className: "stk-bot" }, body));
const pills = (cur, pick) => { const box = h("div", { className: "pf" }); const draw = c => box.replaceChildren(...Object.entries(PLAT).map(([k, v]) => h("button", { type: "button", className: "p-" + k + (k === c ? " on" : ""), ariaLabel: v[0], onclick: () => { pick(k); draw(k); } }, ico(v[1])))); draw(cur); return box; };
const pickPf = k => { store.set("pf", k); };
const dock = (...k) => h("div", { className: "dock" }, ...k);
const pbtn = (label, fn, cls, icon) => { const b = btn("", fn, "pillbtn " + cls); if (icon) b.append(ico(icon)); b.append(label); return b; };
const appHead = a => h("div", { className: "apphead" },
  h("button", { type: "button", className: "ib", ariaLabel: "Copier mon lien", onclick: act(() => copy(myUrl())) }, ico(ICONS.link)),
  h("div", { className: "tabs" }, h("a", { href: "/jouer", className: a === "jouer" ? "on" : "" }, "jouer"), h("a", { href: "/boite", className: a === "boite" ? "on" : "" }, "boîte", cfg.user.unread ? h("i", { className: "dot" }) : null)),
  h("a", { href: "/reglages", className: "ib", ariaLabel: "Réglages" }, ico(ICONS.set)));

const logoImg = Object.assign(new Image(), { src: "/logo.png" });
function image(prompt, text, t = 0) {
  const c = h("canvas", { width: 1080, height: 1920 }), x = c.getContext("2d"), [a, b] = THEMES[t];
  const g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, "#ec1e8c"); g.addColorStop(1, "#fb7b25"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#fff"; x.beginPath(); x.roundRect(80, 560, 920, 700, 64); x.fill();
  const gg = x.createLinearGradient(80, 560, 1000, 760); gg.addColorStop(0, a); gg.addColorStop(1, b);
  x.save(); x.beginPath(); x.roundRect(80, 560, 920, 230, [64, 64, 0, 0]); x.clip(); x.fillStyle = gg; x.fillRect(80, 560, 920, 230); x.restore();
  x.textAlign = "center"; x.fillStyle = t ? "#fff" : "#e91e8c"; x.font = "italic 900 54px system-ui"; x.fillText(HEAD, 540, 690, 820);
  x.fillStyle = "#111"; x.font = "800 52px system-ui";
  let line = "", y = 920; const lines = [];
  for (const w of text.split(/\s+/)) { const n = line ? line + " " + w : w; if (x.measureText(n).width > 820 && line) { lines.push(line); line = w; } else line = n; }
  lines.push(line); y = 1025 - (lines.length - 1) * 33; lines.slice(0, 6).forEach(l => { x.fillText(l, 540, y, 820); y += 66; });
  x.fillStyle = "#fff"; x.font = "900 48px system-ui"; x.fillText("MistDrop", 540, 1780);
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

const views = {
  splash() {
    return screen("sun", h("div", { className: "mid" }, mascot("big"), h("div", { className: "word" }, "MistDrop")),
      h("div", { className: "bot" }, h("button", { className: "white", onclick: () => go("/age") }, "Commencer !"), link("J’ai déjà un compte", "/connexion", "ghost"),
        h("p", { className: "legal" }, "En continuant, tu acceptes nos ", link("Conditions d’utilisation", "/confidentialite", "u"), " et notre ", link("Politique de confidentialité", "/confidentialite", "u"), ".")));
  },
  age() {
    const yr = new Date().getFullYear(), years = Array.from({ length: 90 }, (_, i) => yr - 10 - i), note = h("p", { className: "agetxt" }), go2 = nextBtn("Continuer");
    const calc = () => { const n = new Date(); return n.getFullYear() - ob.y - (n.getMonth() < ob.m ? 1 : 0); };
    const upd = () => { const a = calc(); note.textContent = a >= 15 ? a + " ans" : "Tu dois avoir 15 ans ou plus."; note.classList.toggle("bad", a < 15); go2.disabled = a < 15; };
    go2.onclick = () => { ob.ageOk = true; go("/plateforme"); };
    const w = h("div", { className: "wheels" }, wheel(MONTHS, ob.m, i => { ob.m = i; upd(); }, "wm"), wheel(years.map(String), years.indexOf(ob.y), i => { ob.y = years[i]; upd(); }, "wy"));
    upd();
    return screen("dark", back(), h("h1", { className: "sh" }, "Confirme ton âge"), w, h("div", { className: "bot" }, note, go2));
  },
  plat() {
    const go2 = h("button", { className: "white", onclick: () => { store.set("pf", ob.plat); go("/pseudo"); } }, "Continuer"), box = h("div", { className: "opts" });
    const draw = () => box.replaceChildren(...Object.entries(PLAT).map(([k, v]) => h("button", { type: "button", className: "opt" + (ob.plat === k ? " on" : ""), onclick: () => { ob.plat = k; draw(); } }, ico(v[1], "pi i-" + k), v[0], h("i", { className: "rdot" }))));
    draw();
    return screen("dark", back(), h("h1", { className: "sh" }, "Où veux-tu utiliser MistDrop ?"), box, h("div", { className: "bot" }, go2));
  },
  pseudo() {
    const [lab, inp] = pillInput("pseudo", "pseudo", "text", "@"), b = nextBtn("Continuer"), ok = () => /^[a-z0-9_]{3,20}$/.test(inp.value);
    inp.value = ob.pseudo; b.disabled = !ok();
    inp.oninput = () => { inp.value = inp.value.toLowerCase().replace(/\s/g, ""); b.disabled = !ok(); };
    const f = h("form", { className: "fs", onsubmit: act(() => { if (!ok()) throw new Error("3 à 20 caractères : lettres, chiffres et _."); ob.pseudo = inp.value; return go("/motdepasse"); }) }, lab, b, h("p", { className: "hint" }, "3 à 20 caractères : lettres, chiffres et _."));
    setTimeout(() => inp.focus(), 50);
    return screen("dark", back(), h("h1", { className: "sh" }, "Choisis un pseudo"), f);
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
  play() {
    const u = cfg.user, dots = [];
    const car = h("div", { className: "car", role: "list" }, ...QUESTIONS.map((q, i) => h("button", { type: "button", role: "listitem", className: "qcard" + (q === u.prompt ? " on" : ""), onclick: act(async e => { await save({ prompt: q }); car.querySelectorAll(".qcard").forEach(c => c.classList.toggle("on", c === e.currentTarget)); toast("Question choisie"); }) }, sticker(i % 6 === 0 ? 0 : i % 6, HEAD, q))));
    const dotBox = h("div", { className: "dots" }, ...QUESTIONS.map((_, i) => { const d = h("i", { className: i ? "" : "on" }); dots.push(d); return d; }));
    car.onscroll = () => { const i = Math.round(car.scrollLeft / (car.children[0].offsetWidth + 14)); dots.forEach((d, j) => d.classList.toggle("on", i === j)); };
    let p = pf();
    return [appHead("jouer"), pills(p, k => { p = k; pickPf(k); shareBtn.replaceChildren(ico(PLAT[k][1]), "Partager sur " + PLAT[k][0]); }), car, dotBox,
      dock(h("p", { className: "url" }, myUrl().replace(/^https?:\/\//, "")), !u.open && h("p", { className: "hint2" }, "Ta boîte est fermée : rouvre-la dans les réglages."), pbtn("Copier mon lien", () => copy(myUrl()), "red"), shareBtn = pbtn("Partager sur " + PLAT[p][0], () => shareTo(p, myUrl()), "blk", PLAT[p][1]))];
    var shareBtn;
  },
  async inbox() {
    const list = await api("inbox"), url = myUrl();
    const count = { all: list.filter(m => !m.arch).length, fav: list.filter(m => m.fav && !m.arch).length, arch: list.filter(m => m.arch).length };
    const box = h("section", { className: "ilist" }), chips = h("div", { className: "chips" });
    const draw = () => {
      chips.replaceChildren(...[["all", "tous"], ["fav", "favoris"], ["arch", "archivés"]].map(([k, l]) => h("button", { type: "button", className: "chip" + (tab === k ? " on" : ""), onclick: () => { tab = k; draw(); } }, l + " " + count[k])));
      const items = list.filter(m => tab === "arch" ? m.arch : tab === "fav" ? m.fav && !m.arch : !m.arch);
      box.replaceChildren(...(items.length ? items.map((m, i) => { const a = h("a", { href: "/boite/" + m.id, className: "irow" + (m.seen ? " read" : "") }, h("span", { className: "hrt", innerHTML: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="4" fill="#fff"/><path d="M12 15.500l-3.200-3.100a1.800 1.800 0 0 1 2.600-2.500l.6.600.6-.600a1.800 1.800 0 0 1 2.600 2.500z" fill="#ee3b5a"/></svg>' }), h("div", { className: "it" }, h("b", {}, m.seen ? m.text.slice(0, 48) : "Nouveau message"), h("small", {}, ago(m.at))), ico(ICONS.right, "chev")); a.style.setProperty("--i", Math.min(i, 8)); return a; })
        : [h("div", { className: "empty" }, mascot(), h("b", {}, tab === "all" ? "Aucun message pour l’instant" : "Rien ici pour le moment"), h("span", {}, "Partage ton lien pour recevoir des messages anonymes.")) ]));
    };
    draw();
    return [appHead("boite"), chips, box, dock(pbtn("Partager mon lien", () => shareTo(pf(), url), "red"))];
  },
  async detail(id) {
    const u = cfg.user, m = (await api("inbox")).find(x => x.id == id);
    if (!m) return [h("div", { className: "dtop" }, h("span")), card("Message introuvable."), link("Retour à la boîte", "/boite", "btn")];
    if (!m.seen) { await api("msg/" + id + "/seen", "POST"); cfg = await api("config"); }
    let t = 0, p = pf(); const stk = sticker(0, HEAD, m.text);
    const sw = THEMES.map((_, i) => h("button", { type: "button", className: "sw b" + i + (i ? "" : " on"), ariaLabel: "Thème " + (i + 1), onclick: () => { t = i; stk.firstChild.className = "stk-top b" + i; sw.forEach((s, j) => s.classList.toggle("on", j === i)); } }));
    const star = h("button", { type: "button", className: "ib" + (m.fav ? " fav" : ""), ariaLabel: "Favori", onclick: act(async () => { await api(`msg/${id}/fav`, "POST"); m.fav = 1 - m.fav; star.classList.toggle("fav", !!m.fav); }) }, ico(ICONS.star));
    const arch = btn(m.arch ? "Désarchiver" : "Archiver", async () => { await api(`msg/${id}/arch`, "POST"); m.arch = 1 - m.arch; arch.textContent = m.arch ? "Désarchiver" : "Archiver"; }, "txt");
    let rep; const close = () => { const c = link("", "/boite", "ib"); c.append(ico(ICONS.x)); return c; };
    return [h("div", { className: "dtop" }, star, pills(p, k => { p = k; pickPf(k); rep.replaceChildren(ico(PLAT[k][1]), "répondre"); }), close()), stk, h("div", { className: "under" }, h("button", { type: "button", className: "ib", ariaLabel: "Enregistrer l’image", onclick: act(() => image(u.prompt, m.text, t)) }, ico(ICONS.down))), h("div", { className: "sws" }, ...sw),
      h("div", { className: "acts" }, arch, btn("Supprimer", async () => { await api("msg/" + id, "DELETE"); await go("/boite"); }, "txt")),
      dock(pbtn("Signaler et bloquer", async () => { await api("msg/" + id + "/report", "POST"); toast("Signalé et bloqué"); await go("/boite"); }, "red"), rep = pbtn("répondre", () => { image(u.prompt, m.text, t); shareTo(p, myUrl()); }, "blk", PLAT[p][1]))];
  },
  settings() {
    const u = cfg.user, open = h("input", { type: "checkbox", name: "open", checked: u.open });
    const mk = (name, ph, type = "text") => h("input", { name, placeholder: ph, type, required: type === "password", ariaLabel: ph });
    const f = (label, fields, submit) => h("form", { className: "card", onsubmit: act(e => submit(Object.fromEntries(new FormData(e.target)))) }, ...fields, h("button", { className: "pillbtn red" }, label));
    const prompt = mk("prompt", "Ta question"), words = mk("words", "Mots à bloquer, séparés par des virgules"); prompt.value = u.prompt; words.value = u.words;
    return [h("div", { className: "dtop" }, back(), h("h2", { className: "pg" }, "réglages"), h("span")),
      f("Enregistrer", [h("b", {}, "Ma boîte"), prompt, words, h("label", { className: "chk" }, open, "Recevoir des messages")], async d => { await save({ ...d, open: !!d.open }); toast("Enregistré"); }),
      f("Changer le mot de passe", [h("b", {}, "Sécurité"), mk("old", "Ancien mot de passe", "password"), mk("password", "Nouveau mot de passe", "password")], async d => { await api("password", "POST", d); await go("/connexion"); }),
      card(h("b", {}, "Mon compte"), btn("Exporter mes données", async () => { const b = new Blob([JSON.stringify(await api("export"), null, 2)]); h("a", { href: URL.createObjectURL(b), download: "mes-donnees.json" }).click(); }, "pillbtn soft"),
        btn("Me déconnecter", async () => { await api("logout", "POST"); await go("/"); }, "pillbtn soft"), h("div", { className: "links" }, link("Aide", "/aide", "u"), link("Confidentialité et règles", "/confidentialite", "u"))),
      f("Supprimer mon compte", [h("b", {}, "Zone dangereuse"), mk("password", "Mot de passe", "password")], async d => { await api("account", "DELETE", d); await go("/"); })];
  },
  async profile(pseudo) {
    const p = await api("user/" + encodeURIComponent(pseudo));
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message anonyme…", ariaLabel: "Message" }), n = h("small", { className: "muted" }, "0/300");
    text.oninput = () => n.textContent = text.value.length + "/300";
    const box = h("div", { className: "stk send" });
    const sent = () => box.replaceChildren(h("div", { className: "done" }, h("div", { className: "tick" }, ico('<path d="M5 12l5 5 9-10"/>')), h("b", {}, "Envoyé en anonyme !"), btn("Envoyer un autre message", () => go(location.pathname), "pillbtn soft")));
    const f = h("form", { className: "sf", onsubmit: act(async e => { await api("drop/" + p.pseudo, "POST", Object.fromEntries(new FormData(e.target))); sent(); }) }, h("b", { className: "q" }, p.prompt), text, n, h("button", { className: "pillbtn red" }, "Envoyer !"), h("small", { className: "muted" }, "Anonyme · sans inscription"));
    box.append(h("div", { className: "stk-top b1 tall" }, mascot("sm"), h("span", { className: "stk-h" }, "@" + p.pseudo)), p.open ? f : h("p", { className: "pad" }, "Cette boîte est fermée."));
    return [box, card(h("b", {}, "Et toi, tu veux des messages ?"), link("Créer mon propre lien", "/age", "pillbtn red"))];
  },
  help() {
    const q = (a, b) => h("details", { className: "card" }, h("summary", {}, a), h("p", { className: "muted" }, b));
    return [ttl("Besoin d’", "aide ?"), q("Comment recevoir des messages ?", "Va dans « jouer », copie ton lien et partage-le sur ta story ou dans ta bio."), q("Mes amis voient-ils qui je suis ?", "Non : l’expéditeur reste anonyme envers toi."), q("Comment bloquer quelqu’un ?", "Ouvre le message dans ta boîte puis « Signaler et bloquer »."), q("Comment supprimer mon compte ?", "Réglages, tout en bas : « Supprimer mon compte »."), card("Danger ou harcèlement : appelle le 17 ou le 112. Harcèlement en ligne : 3018.")];
  },
  privacy() {
    return [ttl("Règles et", "confidentialité."), card("Interdit : harcèlement, menaces, haine, contenu sexuel. En cas de danger, appelle le 17 ou le 112. Contre le harcèlement en ligne : 3018."),
      card("Données conservées : pseudo, mot de passe haché, réglages, messages (1 an maximum) et une empreinte chiffrée de l’adresse IP des expéditeurs, pour le blocage. L’anonymat vaut envers le destinataire ; la loi peut imposer une coopération avec les autorités. Hébergement : Vercel, base de données Neon, CAPTCHA Cloudflare. Export et suppression dans les réglages.")];
  }
};

function gate() {
  const box = h("div", { className: "cf" }), msg = h("p", { className: "hint", role: "alert" });
  app.className = ""; document.body.classList.remove("app"); app.replaceChildren(screen("dark", h("div", { className: "mid" }, mascot(), h("h1", { className: "sh" }, "Une seconde, es-tu humain ?"), box, msg)));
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
    $("#nav").replaceChildren(...(cfg.user ? [] : [link("Connexion", "/connexion")]));
    app.className = authed ? "appmain" : p.startsWith("/@") ? "narrow" : "page";
    app.replaceChildren(...v); scrollTo(0, 0);
  } catch (e) { app.className = "page"; document.body.classList.remove("app"); app.replaceChildren(card(e.message, btn("Réessayer", start, "pillbtn red"))); }
}
onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = start;
navigator.serviceWorker?.register("/sw.js");
start();
