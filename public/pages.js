/* Profil, portfolio, barre du haut et activité récente (chargé avant app.js) */
const STATUS = { online: "En ligne", idle: "Absent", dnd: "Ne pas déranger", invisible: "Hors ligne" };
const TITLES = { accueil: "Accueil", boite: "Boîte", classement: "Classement", reglages: "Réglages", moi: "Mon profil", membre: "Profil", perso: "Ma story", dons: "Dons", aide: "Aide", confidentialite: "Confidentialité", credits: "Crédits", telecharger: "Installer" };
let mine = null;
const avatar = (p, cls = "") => h("span", { className: "pav " + cls }, p?.avatar ? h("img", { src: p.avatar, alt: "" }) : (p?.name || p?.pseudo || "?")[0].toUpperCase(), h("i", { className: "st " + (p?.status || "online") }));
const resize = (file, max, q) => new Promise((ok, ko) => {
  const img = new Image();
  img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", q)); };
  img.onerror = () => ko(new Error("Image illisible")); img.src = URL.createObjectURL(file);
});
const folio = (items, del) => h("div", { className: "folio" }, ...items.map(i => h("article", { className: "card" }, i.image ? h("img", { src: i.image, alt: "" }) : null, h("b", {}, i.title), i.text ? h("p", {}, i.text) : null,
  i.link ? h("a", { href: i.link, target: "_blank", rel: "noopener nofollow", download: "", className: "u" }, "Voir le lien") : null, del ? btn("Retirer", () => del(i.id), "pillbtn soft") : null)));
const profileHead = p => h("section", { className: "card phero" }, avatar(p, "xl"), h("h2", {}, p.name || "@" + p.pseudo), h("small", {}, "@" + p.pseudo + " · " + STATUS[p.status]), p.activity ? h("span", { className: "chip" }, p.activity) : null, p.bio ? h("p", {}, p.bio) : null);

const PAGES = {
  top(shell, page) {
    const logo = document.querySelector("header .logo .lt");
    logo.replaceChildren("Mist", h("b", {}, "Drop"));
    if (!shell || !cfg.user) return;
    const box = h("a", { href: "/moi", ariaLabel: "Mon profil" }, avatar(mine || cfg.user));
    const n = cfg.user.unread || 0;
    document.querySelector("#nav").replaceChildren(themeBtn(), h("a", { href: "/boite", className: "ib bell", ariaLabel: "Notifications" }, ico(ICONS.bell), n ? h("i", {}, n > 9 ? "9+" : String(n)) : null), box);
    if (mine?.pseudo !== cfg.user.pseudo) api("u/" + cfg.user.pseudo).then(p => { mine = p; box.replaceChildren(avatar(p)); }).catch(() => { });
  },
  recent(list) {
    let sent = []; try { sent = JSON.parse(store.get("sent:" + cfg.user.pseudo) || "[]"); } catch { }
    const box = h("div", { className: "rows" }), tabs = h("div", { className: "rtabs" });
    const row = (who, text, at, href) => h("a", { href, className: "rrow" }, h("span", { className: "pav" }, who[0].toUpperCase()), h("span", {}, h("b", {}, who), h("small", {}, text)), h("time", {}, new Date(at * 1000).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })));
    const show = out => {
      tabs.replaceChildren(...["Reçus", "Envoyés"].map((l, i) => h("button", { type: "button", className: !!i === out ? "on" : "", onclick: () => show(!!i) }, l)));
      const rows = out ? sent.slice(0, 4).map(m => row("@" + m.to, m.text, m.at, "/@" + m.to)) : list.filter(m => !m.arch).slice(0, 4).map(m => row("Anonyme", m.text, m.at, "/boite/" + m.id));
      box.replaceChildren(...(rows.length ? rows : [h("p", { className: "muted pad" }, out ? "Les messages envoyés depuis cet appareil apparaîtront ici." : "Aucun message pour l’instant.")]));
    };
    show(false);
    return h("section", { className: "recent" }, h("div", { className: "rhead" }, h("h2", {}, "Messages"), link("Voir tout", "/boite", "vall"), tabs), box);
  },
  logSent(to, text) {
    if (!cfg.user) return;
    const k = "sent:" + cfg.user.pseudo; let l = []; try { l = JSON.parse(store.get(k) || "[]"); } catch { }
    store.set(k, JSON.stringify([{ to, text, at: Date.now() / 1000 }, ...l].slice(0, 20)));
  },
  async moi() {
    const p = mine = await api("u/" + cfg.user.pseudo); let pic = p.avatar, shot = "";
    const input = (ph, value, max, tag = "input") => h(tag, { className: "fi", placeholder: ph, value: value || "", maxLength: max, ariaLabel: ph });
    const file = (label, max, q, done) => h("label", { className: "pillbtn soft" }, label, h("input", { type: "file", accept: "image/*", hidden: true, onchange: act(async e => { if (e.target.files[0]) done(await resize(e.target.files[0], max, q)); }) }));
    const name = input("Nom affiché", p.name, 30), activity = input("Statut personnalisé", p.activity, 60), bio = input("À propos de toi", p.bio, 190, "textarea");
    const status = h("select", { className: "fi", ariaLabel: "Présence" }, ...Object.entries(STATUS).map(([value, t]) => h("option", { value, selected: value === p.status }, t)));
    const title = input("Titre du projet", "", 50), text = input("Description", "", 200, "textarea"), link = input("Lien https://", "", 200);
    return [profileHead(p),
      blk("Personnaliser", card(file("Changer la photo", 192, .8, v => { pic = v; toast("Photo prête, enregistre"); }), name, status, activity, bio,
        pbtn("Enregistrer", async () => { await api("profile", "POST", { name: name.value, status: status.value, activity: activity.value, bio: bio.value, avatar: pic }); mine = null; toast("Profil enregistré"); await start(); }, "pri"))),
      blk("Mon portfolio", p.items.length ? folio(p.items, async id => { await api("portfolio", "DELETE", { id }); await start(); }) : h("p", { className: "muted" }, "Ajoute ton premier projet."),
        card(title, text, link, file("Ajouter une image", 640, .7, v => { shot = v; toast("Image prête"); }),
          pbtn("Publier", async () => { await api("portfolio", "POST", { title: title.value, text: text.value, link: link.value.trim(), image: shot }); await start(); }, "pri"))),
      blk("Voir un profil", lst(lrow(ICONS.link, "Mon profil public", "Ce que les autres voient", "/@" + p.pseudo + "/profil"), lrow(ICONS.right, "Chercher un pseudo", null, "#", null, e => { e.preventDefault(); e.stopPropagation(); const q = h("input", { className: "fi", placeholder: "pseudo puis Entrée", onkeydown: k => { if (k.key === "Enter" && q.value) go("/@" + q.value.trim().replace(/^@/, "").toLowerCase() + "/profil"); } }); e.currentTarget.replaceWith(q); q.focus(); })))];
  },
  async membre(pseudo) {
    const p = await api("u/" + encodeURIComponent(pseudo));
    return [profileHead(p), p.items.length ? blk("Portfolio", folio(p.items)) : null,
      link("Envoyer un message anonyme", "/@" + p.pseudo, "pillbtn pri"),
      btn("Signaler ce profil", async () => { await api("u/" + p.pseudo, "POST", {}); toast("Profil signalé"); }, "pillbtn soft")];
  },
};
