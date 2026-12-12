const $ = s => document.querySelector(s), app = $("#app");
let cfg, installEvent;
function h(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; }
function toast(t) { $("#toast")?.remove(); const e = h("div", { id: "toast", role: "alert" }, t); document.body.append(e); setTimeout(() => e.remove(), 5000); }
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
const title = (a, b) => h("h1", { className: "full" }, a + " ", h("span", { className: "blue" }, b));
const mascot = () => h("img", { src: "/logo.png", className: "mascot", alt: "Logo MistDrop", width: 96, height: 96 });
function form(label, fields, submit) {
  return h("form", { className: "card", onsubmit: act(e => submit(Object.fromEntries(new FormData(e.target)), e.target)) }, ...fields, h("button", { className: "primary" }, label));
}
const go = async path => { history.pushState(null, "", path); await start(); };
const share = async url => { try { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast("Lien copié"); } } catch (e) { if (e.name !== "AbortError") throw e; } };

const logoImg = Object.assign(new Image(), { src: "/logo.png" });
function image(prompt, text) {
  const c = h("canvas", { width: 1080, height: 1920 }), x = c.getContext("2d"), g = x.createLinearGradient(0, 0, 1080, 1920);
  g.addColorStop(0, "#b25fc8"); g.addColorStop(1, "#160b28"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "40px system-ui"; x.fillText(prompt, 540, 560, 960);
  x.font = "bold 60px system-ui";
  let line = "", y = 750;
  for (const ch of text) { if (x.measureText(line + ch).width > 900) { x.fillText(line, 540, y); y += 80; line = ""; } line += ch; }
  x.fillText(line, 540, y); x.font = "bold 44px system-ui"; x.fillText("MistDrop", 540, 1780);
  if (logoImg.complete) { x.save(); x.beginPath(); x.roundRect(480, 1580, 120, 120, 32); x.clip(); x.drawImage(logoImg, 480, 1580, 120, 120); x.restore(); }
  h("a", { href: c.toDataURL(), download: "mistdrop.png" }).click();
}

const views = {
  home() {
    const q = cfg.user ? ["Ouvrir ma boîte", "/boite"] : ["Créer mon lien", "/inscription"];
    return [h("section", { className: "hero" },
      h("div", { className: "hero-text" }, mascot(), title("Dis-le sans", "dire qui tu es."),
        h("p", { className: "muted lead" }, "Partage ton lien, reçois des messages anonymes de tes amis. Réseau 100 % français."),
        h("div", { className: "row" }, link(q[0], q[1], "btn primary big"),
          btn("Installer l’application", async () => {
            if (installEvent) return installEvent.prompt();
            toast("iPhone : Partager puis « Sur l’écran d’accueil ». Ailleurs : menu du navigateur puis « Installer ».");
          }, "big"))),
      h("div", { className: "mock", "aria-hidden": "true" },
        h("div", { className: "mock-q" }, "Envoie-moi un message anonyme"),
        h("div", { className: "mock-m" }, "Ta présentation d’hier était géniale"),
        h("div", { className: "mock-m b" }, "T’as un style de dingue."),
        h("div", { className: "mock-btn" }, "Envoyer en anonyme")))];
  },
  auth(register) {
    const age = register && h("label", {}, h("input", { type: "checkbox", name: "age", required: true }), "J’ai 15 ans ou plus et j’accepte les règles");
    return [mascot(), title(register ? "Crée ton" : "Content de", register ? "lien." : "te revoir."),
      form(register ? "Créer mon compte" : "Me connecter", [field("pseudo", "Pseudo"), field("password", "Mot de passe (10 caractères minimum)", "password"), age], async d => {
        await api(register ? "register" : "login", "POST", { ...d, age: d.age === "on" }); await go("/boite");
      }), link(register ? "J’ai déjà un compte" : "Créer un compte", register ? "/connexion" : "/inscription")];
  },
  async inbox() {
    const u = cfg.user, url = location.origin + "/@" + u.pseudo, list = await api("inbox");
    const msg = m => h("div", { className: "card msg" }, h("p", {}, m.text), h("small", { className: "muted" }, new Date(m.at * 1000).toLocaleString("fr-FR")),
      h("div", { className: "row" }, btn("Créer une image", () => image(u.prompt, m.text), "primary"),
        btn("Supprimer", async () => { await api("msg/" + m.id, "DELETE"); await start(); }),
        btn("Signaler et bloquer", async () => { await api("msg/" + m.id + "/report", "POST"); toast("Signalé et bloqué"); await start(); })));
    return [title("Salut " + u.pseudo + ",", "tes drops."),
      h("aside", { className: "side" }, card(h("b", {}, "Ton lien"), h("span", { className: "muted" }, url),
        h("div", { className: "row" }, btn("Partager mon lien", () => share(url), "primary"), btn("Actualiser", start)),
        h("small", { className: "muted" }, list.length + " message" + (list.length > 1 ? "s" : "")))),
      h("section", { className: "list" }, ...(list.length ? list.map(msg) : [card("Aucun message pour l’instant. Partage ton lien pour en recevoir.")]))];
  },
  settings() {
    const u = cfg.user, open = h("input", { type: "checkbox", name: "open", checked: u.open });
    const prompt = field("prompt", "Ta question"), words = field("words", "Mots à bloquer, séparés par des virgules");
    prompt.value = u.prompt; words.value = u.words; words.required = false;
    return [title("Tes", "réglages."),
      h("div", { className: "col" },
        form("Enregistrer", [prompt, words, h("label", {}, open, "Recevoir des messages")], async d => { await api("settings", "POST", { ...d, open: !!d.open }); toast("Enregistré"); cfg = await api("config"); }),
        form("Changer le mot de passe", [field("old", "Ancien mot de passe", "password"), field("password", "Nouveau mot de passe", "password")], async d => { await api("password", "POST", d); await go("/connexion"); })),
      h("div", { className: "col" },
        card(btn("Exporter mes données", async () => { const b = new Blob([JSON.stringify(await api("export"), null, 2)]); h("a", { href: URL.createObjectURL(b), download: "mes-donnees.json" }).click(); }),
          btn("Me déconnecter", async () => { await api("logout", "POST"); await go("/"); })),
        form("Supprimer définitivement mon compte", [field("password", "Mot de passe", "password")], async d => { await api("account", "DELETE", d); await go("/"); }))];
  },
  async profile(pseudo) {
    const p = await api("user/" + encodeURIComponent(pseudo));
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message anonyme", ariaLabel: "Message" });
    return [mascot(), title("@" + p.pseudo, p.prompt), p.open ? form("Envoyer en anonyme", [text], async (d, f) => { await api("drop/" + p.pseudo, "POST", d); f.reset(); toast("Message envoyé"); }) : card("Cette boîte est fermée."), link("Créer mon propre lien", "/inscription")];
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
      sitekey: cfg.siteKey, theme: "dark",
      callback: async token => {
        try {
          msg.textContent = "Vérification…";
          await api("gate", "POST", { token });
          cfg = await api("config");
          if (!cfg.human) throw new Error("Cookies bloqués : autorise-les pour ce site puis recharge.");
          await start();
        } catch (x) { msg.textContent = x.message; turnstile.reset(id); }
      },
      "error-callback": () => { msg.textContent = "Erreur du CAPTCHA. Recharge la page."; },
      "timeout-callback": () => turnstile.reset(id)
    });
  };
  wait();
}

async function start() {
  try {
    cfg = await api("config");
    if (!cfg.human) return gate();
    const p = location.pathname, priv = p === "/boite" || p === "/reglages";
    if (priv && !cfg.user) return go("/connexion");
    $("#nav").replaceChildren(...(cfg.user ? [link("Boîte", "/boite"), link("Réglages", "/reglages")] : [link("Connexion", "/connexion")]));
    $("#nav").querySelectorAll("a").forEach(a => a.pathname === p && a.setAttribute("aria-current", "page"));
    const view = p.startsWith("/@") ? await views.profile(decodeURIComponent(p.slice(2))) : p === "/boite" ? await views.inbox() : p === "/reglages" ? views.settings() : p === "/connexion" ? views.auth(false) : p === "/inscription" ? views.auth(true) : p === "/confidentialite" ? views.privacy() : views.home();
    app.className = p === "/boite" ? "wide" : p === "/reglages" ? "cols" : !p.startsWith("/@") && !["/connexion", "/inscription", "/confidentialite"].includes(p) ? "home" : "";
    app.replaceChildren(...view);
    scrollTo(0, 0);
  } catch (e) { app.className = ""; app.replaceChildren(card(e.message, btn("Réessayer", start, "primary"))); }
}
onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = start;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvent = e; });
navigator.serviceWorker?.register("/sw.js");
start();
