const $ = s => document.querySelector(s), app = $("#app");
let cfg, installEvent, tab = "all";
const THEMES = [["#7c3aed", "#d946ef"], ["#ff3b30", "#ff6fd8"], ["#0ea5e9", "#6366f1"], ["#10b981", "#06b6d4"], ["#f59e0b", "#ef4444"], ["#18181b", "#52525b"]];
const QUESTIONS = ["Si tu pouvais changer un truc chez moi, ce serait quoi ?", "Décris-moi en trois mots", "Un secret que tu gardes sur moi ?", "Ta première impression de moi ?", "Tu préfères… dis-moi pourquoi", "Embrasse, épouse ou bloque : qui, parmi nos amis ?", "Vérité ou mensonge : je suis…"];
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
const field = (name, ph, type = "text") => h("input", { name, placeholder: ph, type, required: true, ariaLabel: ph, autocomplete: type === "password" ? "current-password" : "off" });
const card = (...k) => h("div", { className: "card" }, ...k);
const title = (a, b) => h("h1", { className: "full" }, a + " ", h("span", { className: "acc" }, b));
const mascot = () => h("img", { src: "/logo.png", className: "mascot", alt: "Logo MistDrop", width: 88, height: 88 });
const ico = d => h("span", { className: "ico", innerHTML: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>` });
const ICONS = { play: '<path d="M7 4.5v15l12-7.5z"/>', inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>', set: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>' };
const tabLink = (label, href, icon, badge) => { const a = link("", href, "tab"); a.append(ico(ICONS[icon]), h("span", {}, label)); if (badge) a.append(h("b", { className: "badge" }, String(badge))); return a; };
function form(label, fields, submit, cls = "") {
  return h("form", { className: "card " + cls, onsubmit: act(e => submit(Object.fromEntries(new FormData(e.target)), e.target)) }, ...fields, h("button", { className: "primary" }, label));
}
const go = async path => { history.pushState(null, "", path); await start(); };
const copy = async url => { await navigator.clipboard.writeText(url); toast("Lien copié"); };
const share = async url => { try { if (navigator.share) await navigator.share({ url }); else await copy(url); } catch (e) { if (e.name !== "AbortError") throw e; } };
const ago = t => { const s = Date.now() / 1000 - t; return s < 60 ? "à l’instant" : s < 3600 ? Math.floor(s / 60) + " min" : s < 86400 ? Math.floor(s / 3600) + " h" : new Date(t * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
const save = async o => { const u = cfg.user; await api("settings", "POST", { prompt: u.prompt, words: u.words, open: u.open, ...o }); cfg = await api("config"); };

const logoImg = Object.assign(new Image(), { src: "/logo.png" });
function image(prompt, text, t = 0) {
  const c = h("canvas", { width: 1080, height: 1920 }), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 1080, 1920);
  g.addColorStop(0, THEMES[t][0]); g.addColorStop(1, THEMES[t][1]); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#fff"; x.beginPath(); x.roundRect(90, 500, 900, 170, 48); x.fill();
  x.fillStyle = "#14121c"; x.textAlign = "center"; x.font = "bold 42px system-ui"; x.fillText(prompt, 540, 600, 820);
  x.fillStyle = "#fff"; x.font = "bold 64px system-ui";
  let line = "", y = 860;
  for (const w of text.split(/\s+/)) { const n = line ? line + " " + w : w; if (x.measureText(n).width > 900 && line) { x.fillText(line, 540, y, 900); y += 84; line = w; } else line = n; }
  x.fillText(line, 540, y, 900); x.font = "bold 44px system-ui"; x.fillText("MistDrop", 540, 1780);
  if (logoImg.complete) { x.save(); x.beginPath(); x.roundRect(480, 1580, 120, 120, 32); x.clip(); x.drawImage(logoImg, 480, 1580, 120, 120); x.restore(); }
  h("a", { href: c.toDataURL(), download: "mistdrop.png" }).click();
}

const views = {
  home() {
    const step = (n, a, b) => card(h("span", { className: "num" }, n), h("b", {}, a), h("span", { className: "muted" }, b));
    return [h("section", { className: "hero" },
      h("div", { className: "hero-text" }, mascot(), title("Dis-le sans", "dire qui tu es."),
        h("p", { className: "muted lead" }, "Partage ton lien, reçois des messages anonymes de tes amis. Gratuit, sans pub, 100 % français."),
        h("div", { className: "row" }, link("Créer mon lien", "/inscription", "btn primary big"), link("Me connecter", "/connexion", "btn big"))),
      h("div", { className: "mock", "aria-hidden": "true" }, h("div", { className: "mock-q" }, "Si tu pouvais changer un truc chez moi ?"), h("div", { className: "mock-m" }, "Rien, t’es trop bien comme ça"), h("div", { className: "mock-m b" }, "Ton rire en cours 😂"), h("div", { className: "mock-btn" }, "Envoyer en anonyme"))),
    h("div", { className: "steps" }, step("1", "Crée ton lien", "Un pseudo, un mot de passe, c’est tout."), step("2", "Partage-le", "Sur ta story, ta bio ou en message."), step("3", "Reçois tes drops", "Lis, mets en favori, réponds en image."))];
  },
  auth(register) {
    const age = register && h("label", { className: "chk" }, h("input", { type: "checkbox", name: "age", required: true }), "J’ai 15 ans ou plus et j’accepte les règles");
    return [mascot(), title(register ? "Crée ton" : "Content de", register ? "lien." : "te revoir."),
      form(register ? "Créer mon compte" : "Me connecter", [field("pseudo", "Pseudo"), field("password", "Mot de passe (10 caractères minimum)", "password"), age], async d => {
        await api(register ? "register" : "login", "POST", { ...d, age: d.age === "on" }); await go("/jouer");
      }), link(register ? "J’ai déjà un compte" : "Créer un compte", register ? "/connexion" : "/inscription")];
  },
  play() {
    const u = cfg.user, url = location.origin + "/@" + u.pseudo, dots = [];
    const car = h("div", { className: "car", role: "list" }, ...QUESTIONS.map((q, i) => h("button", { type: "button", role: "listitem", className: "qcard" + (q === u.prompt ? " on" : ""), onclick: act(async e => { await save({ prompt: q }); car.querySelectorAll(".qcard").forEach(c => c.classList.toggle("on", c === e.currentTarget)); toast("Question choisie"); }) },
      h("div", { className: "qtop g" + (i % 6) }, h("img", { src: "/logo.png", alt: "", width: 64, height: 64 })), h("p", {}, q), h("small", { className: "pick" }, q === u.prompt ? "Question actuelle" : "Choisir"))));
    const dotBox = h("div", { className: "dots" }, ...QUESTIONS.map((_, i) => { const d = h("i", { className: i ? "" : "on" }); dots.push(d); return d; }));
    car.onscroll = () => { const i = Math.round(car.scrollLeft / (car.children[0].offsetWidth + 14)); dots.forEach((d, j) => d.classList.toggle("on", i === j)); };
    return [title("Salut " + u.pseudo + ",", "à toi de jouer."),
      h("section", {}, h("p", { className: "muted sec" }, "Choisis la question que tes amis verront"), car, dotBox),
      h("aside", { className: "side" },
        card(h("b", {}, "Étape 1 : copie ton lien"), h("span", { className: "url" }, url.replace(/^https?:\/\//, "")), btn("Copier le lien", () => copy(url), "outline")),
        card(h("b", {}, "Étape 2 : partage-le sur ta story"), btn("Partager !", () => share(url), "primary big")),
        h("p", { className: "muted small" }, u.open ? "Ta boîte est ouverte." : "Ta boîte est fermée : rouvre-la dans les réglages."))];
  },
  async inbox() {
    const u = cfg.user, list = await api("inbox"), url = location.origin + "/@" + u.pseudo;
    const count = { all: list.filter(m => !m.arch).length, fav: list.filter(m => m.fav && !m.arch).length, arch: list.filter(m => m.arch).length };
    const box = h("section", { className: "list" }), chips = h("div", { className: "chips" });
    const draw = () => {
      chips.replaceChildren(...[["all", "Tous"], ["fav", "Favoris"], ["arch", "Archivés"]].map(([k, l]) => h("button", { type: "button", className: "chip" + (tab === k ? " on" : ""), onclick: () => { tab = k; draw(); } }, l + " " + count[k])));
      const items = list.filter(m => tab === "arch" ? m.arch : tab === "fav" ? m.fav && !m.arch : !m.arch);
      box.replaceChildren(...(items.length ? items.map((m, i) => { const a = h("a", { href: "/boite/" + m.id, className: "card mrow" + (m.seen ? "" : " new") }, h("p", {}, m.text), h("div", { className: "meta" }, h("small", { className: "muted" }, ago(m.at)), m.fav && ico(ICONS.star))); a.style.setProperty("--i", Math.min(i, 8)); return a; })
        : [card(tab === "all" ? "Aucun message pour l’instant. Partage ton lien pour en recevoir." : "Rien ici pour le moment.")]));
    };
    draw();
    return [title("Ta", "boîte."), h("aside", { className: "side" }, card(h("b", {}, count.all + " message" + (count.all > 1 ? "s" : "")), h("span", { className: "muted small" }, (u.unread || 0) + " non lu" + (u.unread > 1 ? "s" : "")), h("span", { className: "url" }, url.replace(/^https?:\/\//, "")), h("div", { className: "row" }, btn("Partager", () => share(url), "primary"), btn("Actualiser", start)))), h("div", {}, chips, box)];
  },
  async detail(id) {
    const u = cfg.user, m = (await api("inbox")).find(x => x.id == id);
    if (!m) return [card("Message introuvable."), link("Retour à la boîte", "/boite", "btn primary")];
    if (!m.seen) { await api("msg/" + id + "/seen", "POST"); cfg = await api("config"); }
    let t = 0;
    const prev = h("div", { className: "story g0" }, h("div", { className: "story-q" }, u.prompt), h("p", { className: "story-m" }, m.text));
    const sw = THEMES.map((_, i) => h("button", { type: "button", className: "sw g" + i + (i ? "" : " on"), ariaLabel: "Thème " + (i + 1), onclick: () => { t = i; prev.className = "story g" + i; sw.forEach((s, j) => s.classList.toggle("on", j === i)); } }));
    const tog = (key, on, off) => { const b = btn(m[key] ? on : off, async () => { await api(`msg/${id}/${key}`, "POST"); m[key] = 1 - m[key]; b.textContent = m[key] ? on : off; b.classList.toggle("on", !!m[key]); }); b.classList.toggle("on", !!m[key]); return b; };
    return [link("← Retour à la boîte", "/boite", "back full"), h("div", {}, prev, h("div", { className: "sws" }, ...sw)),
      h("div", { className: "col" }, card(h("small", { className: "muted" }, "Reçu " + new Date(m.at * 1000).toLocaleString("fr-FR")), btn("Créer une image", () => image(u.prompt, m.text, t), "primary big"), tog("fav", "★ Dans les favoris", "☆ Ajouter aux favoris"), tog("arch", "Désarchiver", "Archiver"),
        btn("Supprimer", async () => { await api("msg/" + id, "DELETE"); await go("/boite"); }, "danger"),
        btn("Signaler et bloquer l’expéditeur", async () => { await api("msg/" + id + "/report", "POST"); toast("Signalé et bloqué"); await go("/boite"); }, "danger")))];
  },
  settings() {
    const u = cfg.user, open = h("input", { type: "checkbox", name: "open", checked: u.open });
    const prompt = field("prompt", "Ta question"), words = field("words", "Mots à bloquer, séparés par des virgules");
    prompt.value = u.prompt; words.value = u.words; words.required = false;
    return [title("Tes", "réglages."),
      h("div", { className: "col" },
        form("Enregistrer", [h("b", {}, "Ma boîte"), prompt, words, h("label", { className: "chk" }, open, "Recevoir des messages")], async d => { await save({ ...d, open: !!d.open }); toast("Enregistré"); }),
        form("Changer le mot de passe", [h("b", {}, "Sécurité"), field("old", "Ancien mot de passe", "password"), field("password", "Nouveau mot de passe", "password")], async d => { await api("password", "POST", d); await go("/connexion"); })),
      h("div", { className: "col" },
        card(h("b", {}, "Mon compte"), btn("Exporter mes données", async () => { const b = new Blob([JSON.stringify(await api("export"), null, 2)]); h("a", { href: URL.createObjectURL(b), download: "mes-donnees.json" }).click(); }),
          btn("Me déconnecter", async () => { await api("logout", "POST"); await go("/"); })),
        form("Supprimer définitivement mon compte", [h("b", {}, "Zone dangereuse"), field("password", "Mot de passe", "password")], async d => { await api("account", "DELETE", d); await go("/"); }))];
  },
  async profile(pseudo) {
    const p = await api("user/" + encodeURIComponent(pseudo)), ok = h("div", { className: "ok" });
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message anonyme…", ariaLabel: "Message" }), n = h("small", { className: "muted" }, "0/300");
    text.oninput = () => n.textContent = text.value.length + "/300";
    const f = form("Envoyer !", [text, n], async (d, fm) => { await api("drop/" + p.pseudo, "POST", d); sent(); }, "sendbody");
    const box = h("div", { className: "send card" }, h("div", { className: "send-top g0" }, mascot(), h("b", {}, "@" + p.pseudo), h("div", { className: "story-q" }, p.prompt)), p.open ? f : h("p", { className: "pad" }, "Cette boîte est fermée."));
    const sent = () => box.replaceChildren(h("div", { className: "done" }, h("div", { className: "tick" }, "✓"), h("b", {}, "Envoyé en anonyme !"), btn("Envoyer un autre message", () => go(location.pathname), "outline")));
    return [box, card(h("b", {}, "Et toi, tu veux des messages ?"), link("Créer mon propre lien", "/inscription", "btn primary"), h("small", { className: "muted" }, "Anonyme · sans inscription · sans pub"))];
  },
  help() {
    const q = (a, b) => h("details", { className: "card" }, h("summary", {}, a), h("p", { className: "muted" }, b));
    return [title("Besoin d’", "aide ?"), q("Comment recevoir des messages ?", "Va dans Jouer, copie ton lien et partage-le sur ta story ou dans ta bio."), q("Mes amis voient-ils qui je suis ?", "Non : l’expéditeur reste anonyme envers toi, et toi envers lui."), q("Comment bloquer quelqu’un ?", "Ouvre le message dans ta Boîte puis « Signaler et bloquer l’expéditeur »."), q("Comment supprimer mon compte ?", "Réglages, tout en bas : « Supprimer définitivement mon compte »."), card("Danger ou harcèlement : appelle le 17 ou le 112. Harcèlement en ligne : 3018.")];
  },
  privacy() {
    return [title("Règles et", "confidentialité."), card("Interdit : harcèlement, menaces, haine, contenu sexuel. En cas de danger, appelle le 17 ou le 112. Contre le harcèlement en ligne : 3018."),
      card("Données conservées : pseudo, mot de passe haché, réglages, messages (1 an maximum) et une empreinte chiffrée de l’adresse IP des expéditeurs, pour le blocage. L’anonymat vaut envers le destinataire ; la loi peut imposer une coopération avec les autorités. Hébergement : Vercel, base de données Neon, CAPTCHA Cloudflare. Export et suppression dans les réglages.")];
  }
};

function gate() {
  const box = h("div"), msg = h("p", { className: "muted", role: "alert" });
  app.className = ""; app.replaceChildren(mascot(), title("Une seconde,", "es-tu humain ?"), card(box, msg));
  let tries = 0, id;
  const wait = () => {
    if (!window.turnstile) return ++tries > 100 ? (msg.textContent = "Le CAPTCHA n’a pas pu se charger (bloqueur de pub ?). Recharge la page.") : setTimeout(wait, 100);
    id = turnstile.render(box, {
      sitekey: cfg.siteKey, theme: matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light",
      callback: async token => {
        try { msg.textContent = "Vérification…"; await api("gate", "POST", { token }); cfg = await api("config"); if (!cfg.human) throw new Error("Cookies bloqués : autorise-les pour ce site puis recharge."); await start(); }
        catch (x) { msg.textContent = x.message; turnstile.reset(id); }
      },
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
    const p = location.pathname, seg = p.split("/").filter(Boolean), s0 = seg[0];
    if (["jouer", "boite", "reglages"].includes(s0) && !cfg.user) return go("/connexion");
    const view = p.startsWith("/@") ? await views.profile(decodeURIComponent(p.slice(2))) : s0 === "boite" ? await (seg[1] ? views.detail(seg[1]) : views.inbox()) : s0 === "jouer" ? views.play() : s0 === "reglages" ? views.settings() : s0 === "connexion" ? views.auth(false) : s0 === "inscription" ? views.auth(true) : s0 === "confidentialite" ? views.privacy() : s0 === "aide" ? views.help() : views.home();
    const nav = $("#nav"); nav.className = cfg.user ? "in" : "out"; document.body.classList.toggle("has-nav", !!cfg.user);
    nav.replaceChildren(...(cfg.user ? [tabLink("Jouer", "/jouer", "play"), tabLink("Boîte", "/boite", "inbox", cfg.user.unread), tabLink("Réglages", "/reglages", "set")] : [link("Connexion", "/connexion")]));
    nav.querySelectorAll("a").forEach(a => p.startsWith(a.pathname) && a.setAttribute("aria-current", "page"));
    app.className = s0 === "jouer" || (s0 === "boite" && !seg[1]) ? "wide" : s0 === "reglages" || (s0 === "boite" && seg[1]) ? "cols" : !s0 ? "home" : "";
    app.replaceChildren(...view); scrollTo(0, 0);
  } catch (e) { app.className = ""; app.replaceChildren(card(e.message, btn("Réessayer", start, "primary"))); }
}
onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = start;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvent = e; });
navigator.serviceWorker?.register("/sw.js");
start();
