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
const profileHead = p => (p = { ...p, name: p.name || "", activity: p.activity || "", bio: p.bio || "", avatar: p.avatar || "", status: STATUS[p.status] ? p.status : "online" }, h("section", { className: "card phero" }, avatar(p, "xl"), h("h2", {}, p.name || "@" + p.pseudo), h("small", {}, "@" + p.pseudo + " · " + STATUS[p.status]), p.activity ? h("span", { className: "chip" }, p.activity) : null, p.bio ? h("p", {}, p.bio) : null));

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
    const p = mine = await api("u/" + cfg.user.pseudo);
    let pic = p.avatar || "", st = p.status || "online";
    const CAM = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>';
    const field = (label, ph, value, max, tag = "input") => {
      const el = h(tag, { className: "fi", placeholder: ph, value: value || "", maxLength: max, id: "f-" + label, ariaLabel: label });
      const n = h("small", { className: "fcount" }, (value || "").length + "/" + max);
      el.addEventListener("input", () => { n.textContent = el.value.length + "/" + max; paint(); });
      return { el, box: h("div", { className: "fld" }, h("label", { htmlFor: el.id }, label, n), el) };
    };
    const name = field("Nom affiché", "Ex. Camille", p.name, 30), activity = field("Statut personnalisé", "Ex. En vacances", p.activity, 60), bio = field("À propos de toi", "Quelques mots sur toi", p.bio, 190, "textarea");

    // aperçu en direct
    const prev = h("section", { className: "card phero pprev" });
    const paint = () => prev.replaceChildren(...[
      avatar({ avatar: pic, name: name.el.value.trim(), pseudo: p.pseudo, status: st }, "xl"),
      h("h2", {}, name.el.value.trim() || "@" + p.pseudo), h("small", {}, "@" + p.pseudo + " · " + STATUS[st]),
      activity.el.value.trim() ? h("span", { className: "chip" }, activity.el.value.trim()) : null,
      bio.el.value.trim() ? h("p", {}, bio.el.value.trim()) : null].filter(Boolean));

    // photo
    const fileIn = h("input", { type: "file", accept: "image/*", className: "visually-hidden", id: "f-photo", onchange: act(async e => {
      const f = e.target.files[0]; if (!f) return;
      pic = await resize(f, 192, .82); e.target.value = ""; paint(); photoRow(); toast("Photo prête, pense à enregistrer");
    }) });
    const photoRow = () => photo.replaceChildren(...[
      h("label", { className: "pillbtn tonal", htmlFor: "f-photo" }, ico(CAM), pic ? "Changer la photo" : "Ajouter une photo"),
      pic ? btn("Retirer", () => { pic = ""; paint(); photoRow(); }, "pillbtn ghostred") : null].filter(Boolean));
    const photo = h("div", { className: "photorow" });
    photoRow();

    // présence
    const dots = { online: "online", idle: "idle", dnd: "dnd", invisible: "invisible" };
    const seg = h("div", { className: "stseg", role: "radiogroup", ariaLabel: "Présence" });
    const drawSeg = () => seg.replaceChildren(...Object.entries(STATUS).map(([k, t]) =>
      h("button", { type: "button", role: "radio", ariaChecked: String(k === st), className: k === st ? "on" : "", onclick: () => { st = k; drawSeg(); paint(); } }, h("i", { className: "dot " + dots[k] }), t)));
    drawSeg(); paint();

    const save = pbtn("Enregistrer le profil", async () => {
      await api("profile", "POST", { name: name.el.value, status: st, activity: activity.el.value, bio: bio.el.value, avatar: pic });
      mine = null; toast("Profil enregistré"); await start();
    }, "pri");

    // chercher un profil
    const q = h("input", { className: "fi", placeholder: "pseudo", ariaLabel: "Pseudo à chercher", autocapitalize: "none", onkeydown: k => { if (k.key === "Enter") look(); } });
    const look = () => { const v = q.value.trim().replace(/^@/, "").toLowerCase(); if (v) go("/@" + encodeURIComponent(v) + "/profil"); };

    return [prev,
      blk("Photo", card(photo, fileIn, h("p", { className: "hint left" }, "Une image carrée rend mieux. Elle est réduite automatiquement."))),
      blk("Informations", card(name.box, activity.box, bio.box)),
      blk("Présence", card(seg)),
      save,
      blk("Voir un profil", lst(lrow(ICONS.link, "Mon profil public", "Ce que les autres voient", "/@" + p.pseudo + "/profil")),
        card(h("div", { className: "searchrow" }, q, pbtn("Voir", look, "tonal")))),
    ];
  },
  async membre(pseudo) {
    const p = await api("u/" + encodeURIComponent(pseudo));
    return [profileHead(p),
      link("Envoyer un message anonyme", "/@" + p.pseudo, "pillbtn pri"),
      btn("Signaler ce profil", async () => { await api("u/" + p.pseudo, "POST", {}); toast("Profil signalé"); }, "pillbtn ghostred")];
  },
};
