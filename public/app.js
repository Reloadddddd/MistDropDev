const $ = s => document.querySelector(s), app = $("#app");
let cfg, installEvent;
function h(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; }
function toast(t) { $("#toast")?.remove(); const e = h("div", { id: "toast", role: "status" }, t); document.body.append(e); setTimeout(() => e.remove(), 3500); }
async function api(path, method = "GET", body) {
  const r = await fetch("/api/" + path, { method, body: body && JSON.stringify(body) }), d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d;
}
const act = fn => async e => { e?.preventDefault(); try { await fn(e); } catch (x) { toast(x.message); } };
const btn = (label, fn, cls = "") => h("button", { type: "button", className: cls, onclick: act(fn) }, label);
const link = (label, href, cls = "btn") => h("a", { href, className: cls }, label);
const field = (name, ph, type = "text") => h("input", { name, placeholder: ph, type, required: true, ariaLabel: ph });
const card = (...k) => h("div", { className: "card" }, ...k);
const title = (a, b) => h("h1", { className: "full" }, a + " ", h("span", { className: "blue" }, b));
function form(label, fields, submit) {
  return h("form", { className: "card", onsubmit: act(e => submit(Object.fromEntries(new FormData(e.target)), e.target)) }, ...fields, h("button", { className: "primary" }, label));
}
const go = async path => { history.pushState(null, "", path); await start(); };
const share = async url => { if (navigator.share) await navigator.share({ url }); else { await navigator.clipboard.writeText(url); toast("Lien copié"); } };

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
    return [h("img", { src: "/logo.png", className: "hero", alt: "Logo MistDrop", width: 120, height: 120 }), title("Dis-le sans", "dire qui tu es."), h("p", { className: "muted" }, "Partage ton lien, reçois des messages anonymes de tes amis. Réseau 100 % français."),
      card(h("h2", {}, "Télécharger MistDrop"), btn("Installer l’application", async () => {
        if (installEvent) return installEvent.prompt();
        toast("iPhone : Partager puis « Sur l’écran d’accueil ». Ailleurs : menu du navigateur puis « Installer ».");
      }, "primary"), link(cfg.user ? "Ouvrir ma boîte" : "Créer mon lien", cfg.user ? "/boite" : "/inscription"))];
  },
  auth(register) {
    const age = register && h("label", {}, h("input", { type: "checkbox", name: "age", required: true }), "J’ai 15 ans ou plus et j’accepte les règles");
    return [title(register ? "Crée ton" : "Content de", register ? "lien." : "te revoir."),
      form(register ? "Créer mon compte" : "Me connecter", [field("pseudo", "Pseudo"), field("password", "Mot de passe (10 caractères minimum)", "password"), age], async d => {
        await api(register ? "register" : "login", "POST", { ...d, age: d.age === "on" }); await go("/boite");
      }), link(register ? "J’ai déjà un compte" : "Créer un compte", register ? "/connexion" : "/inscription")];
  },
  async inbox() {
    const u = cfg.user, url = location.origin + "/@" + u.pseudo, list = await api("inbox");
    return [title("Salut " + u.pseudo + ",", "tes drops."),
      card(h("b", {}, "Ton lien"), h("span", { className: "muted" }, url), h("div", { className: "row" }, btn("Partager mon lien", () => share(url), "primary"), btn("Actualiser", start))),
      ...(list.length ? list.map(m => h("div", { className: "card msg" }, h("p", {}, m.text), h("small", { className: "muted" }, new Date(m.at * 1000).toLocaleString("fr-FR")),
        h("div", { className: "row" }, btn("Créer une image", () => image(u.prompt, m.text), "primary"),
          btn("Supprimer", async () => { await api("msg/" + m.id, "DELETE"); await start(); }),
          btn("Signaler et bloquer", async () => { await api("msg/" + m.id + "/report", "POST"); toast("Signalé et bloqué"); await start(); })))) : [card("Aucun message pour l’instant. Partage ton lien pour en recevoir.")])];
  },
  settings() {
    const u = cfg.user, open = h("input", { type: "checkbox", name: "open", checked: u.open });
    const prompt = field("prompt", "Ta question"), words = field("words", "Mots à bloquer, séparés par des virgules");
    prompt.value = u.prompt; words.value = u.words; words.required = false;
    return [title("Tes", "réglages."),
      form("Enregistrer", [prompt, words, h("label", {}, open, "Recevoir des messages")], async d => { await api("settings", "POST", { ...d, open: !!d.open }); toast("Enregistré"); cfg = await api("config"); }),
      form("Changer le mot de passe", [field("old", "Ancien mot de passe", "password"), field("password", "Nouveau mot de passe", "password")], async d => { await api("password", "POST", d); await go("/connexion"); }),
      card(btn("Exporter mes données", async () => { const b = new Blob([JSON.stringify(await api("export"), null, 2)]); h("a", { href: URL.createObjectURL(b), download: "mes-donnees.json" }).click(); }),
        btn("Me déconnecter", async () => { await api("logout", "POST"); await go("/"); })),
      form("Supprimer définitivement mon compte", [field("password", "Mot de passe", "password")], async d => { await api("account", "DELETE", d); await go("/"); })];
  },
  async profile(pseudo) {
    const p = await api("user/" + encodeURIComponent(pseudo));
    const text = h("textarea", { name: "text", maxLength: 300, required: true, placeholder: "Écris ton message anonyme", ariaLabel: "Message" });
    return [title("@" + p.pseudo, p.prompt), p.open ? form("Envoyer en anonyme", [text], async (d, f) => { await api("drop/" + p.pseudo, "POST", d); f.reset(); toast("Message envoyé"); }) : card("Cette boîte est fermée."), link("Créer mon propre lien", "/inscription")];
  },
  privacy() {
    return [title("Règles et", "confidentialité."), card("Interdit : harcèlement, menaces, haine, contenu sexuel. En cas de danger, appelle le 17 ou le 112. Contre le harcèlement en ligne : 3018."),
      card("Données conservées : pseudo, mot de passe haché, réglages, messages (1 an maximum) et une empreinte chiffrée de l’adresse IP des expéditeurs, pour le blocage. L’anonymat vaut envers le destinataire ; la loi peut imposer une coopération avec les autorités. Hébergement : Vercel, base de données Neon, CAPTCHA Cloudflare. Export et suppression dans les réglages.")];
  }
};

async function start() {
  try {
    cfg = await api("config");
    if (!cfg.human) {
      const box = h("div");
      app.className = ""; app.replaceChildren(title("Une seconde,", "es-tu humain ?"), box);
      const wait = () => window.turnstile ? turnstile.render(box, { sitekey: cfg.siteKey, theme: "dark", callback: act(async token => { await api("gate", "POST", { token }); await start(); }) }) : setTimeout(wait, 100);
      return wait();
    }
    const p = location.pathname, priv = p === "/boite" || p === "/reglages";
    if (priv && !cfg.user) return go("/connexion");
    $("#nav").replaceChildren(...(cfg.user ? [link("Boîte", "/boite"), link("Réglages", "/reglages")] : [link("Connexion", "/connexion")]));
    const view = p.startsWith("/@") ? await views.profile(decodeURIComponent(p.slice(2))) : p === "/boite" ? await views.inbox() : p === "/reglages" ? views.settings() : p === "/connexion" ? views.auth(false) : p === "/inscription" ? views.auth(true) : p === "/confidentialite" ? views.privacy() : views.home();
    app.className = p === "/boite" || p === "/reglages" ? "wide" : "";
    app.replaceChildren(...view);
  } catch (e) { app.replaceChildren(card(e.message)); }
}
onclick = e => { const a = e.target.closest("a"); if (a && a.origin === location.origin && !a.download && a.protocol.startsWith("http")) { e.preventDefault(); go(a.pathname); } };
onpopstate = start;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvent = e; });
navigator.serviceWorker?.register("/sw.js");
start();
