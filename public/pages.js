/* Profil, portfolio, barre du haut et activité récente (chargé avant app.js) */
const STATUS = { online: "En ligne", idle: "Absent", dnd: "Ne pas déranger", invisible: "Hors ligne" };
const TITLES = { accueil: "Accueil", boite: "Boîte", classement: "Classement", reglages: "Réglages", moi: "Mon profil", membre: "Profil", perso: "Ma story", dons: "Dons", aide: "Aide", confidentialite: "Confidentialité", credits: "Crédits", telecharger: "Installer" };
let mine = null;
const avatar = (p, cls = "") => h("span", { className: "pav " + cls }, p?.avatar ? h("img", { src: p.avatar, alt: "" }) : (p?.name || p?.pseudo || "?")[0].toUpperCase(), h("i", { className: "st " + (p?.status || "online") }));
const resize = (file, max, q) => new Promise((ok, ko) => {
  const img = new Image();
  img.onload = () => {
    const side = Math.min(img.naturalWidth, img.naturalHeight), size = Math.min(max, side), c = document.createElement("canvas");
    c.width = c.height = size;
    c.getContext("2d").drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", q));
  };
  img.onerror = () => ko(new Error("Image illisible")); img.src = URL.createObjectURL(file);
});
const profileHead = p => (p = { ...p, name: p.name || "", activity: p.activity || "", bio: p.bio || "", avatar: p.avatar || "", status: STATUS[p.status] ? p.status : "online" }, h("section", { className: "card phero" }, avatar(p, "xl"), h("h2", {}, p.name || "@" + p.pseudo), h("small", {}, "@" + p.pseudo + " · " + STATUS[p.status]), p.activity ? h("span", { className: "chip" }, p.activity) : null, p.bio ? h("p", {}, p.bio) : null));

/* Choix de la photo : appareil photo (demande l'autorisation) ou galerie */
const CAMERA_ICON = '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13.2" r="3.4"/>';
const IMAGE_ICON = '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>';
const cropSquare = (src, w, h0, size, q) => { const c = document.createElement("canvas"), k = Math.min(w, h0); c.width = c.height = size; c.getContext("2d").drawImage(src, (w - k) / 2, (h0 - k) / 2, k, k, 0, 0, size, size); return c.toDataURL("image/jpeg", q); };
function fromGallery(done) {
  const input = h("input", { type: "file", accept: "image/*", hidden: true });
  input.addEventListener("change", act(async () => { const f = input.files[0]; input.remove(); if (!f) return; closeSheet(); done(await resize(f, 192, .82)); }));
  document.body.append(input); input.click();
}
async function fromCamera(done) {
  if (!navigator.mediaDevices?.getUserMedia || !isSecureContext) { toast("Caméra indisponible ici, choisis une photo dans ta galerie"); return fromGallery(done); }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false }); }
  catch (e) {
    toast(e.name === "NotAllowedError" || e.name === "SecurityError" ? "Caméra refusée. Autorise-la dans les réglages, ou choisis dans ta galerie." : "Aucune caméra trouvée. Choisis dans ta galerie.");
    return;
  }
  const stop = () => stream.getTracks().forEach(t => t.stop());
  const video = h("video", { className: "cam", autoplay: true, playsInline: true, muted: true });
  video.setAttribute("playsinline", ""); video.srcObject = stream; video.play().catch(() => { });
  sheet("cam", "Prendre une photo", [video, h("p", { className: "hint" }, "Cadre ton visage au centre.")], { foot: [
    pbtn("Prendre la photo", async () => {
      if (!video.videoWidth) throw new Error("La caméra démarre, réessaie dans un instant.");
      const v = cropSquare(video, video.videoWidth, video.videoHeight, 384, .85); stop(); closeSheet(); done(v);
    }, "pri", CAMERA_ICON),
    pbtn("Annuler", () => { stop(); closeSheet(); }, "soft")] });
  const watch = setInterval(() => { if (!video.isConnected) { clearInterval(watch); stop(); } }, 400);
}
function photoSheet(done) {
  sheet("photo", "Ajouter une photo", [
    lst(srowBtn(CAMERA_ICON, "Prendre une photo", "Autorise l’appareil photo", () => fromCamera(done)),
      srowBtn(IMAGE_ICON, "Choisir dans la galerie", "Autorise l’accès à tes photos", () => fromGallery(done)))]);
}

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
    const choose = () => photoSheet(v => { pic = v; paint(); photoRow(); persist(); });
    const photoRow = () => photo.replaceChildren(...[
      pbtn(pic ? "Changer la photo" : "Ajouter une photo", choose, "tonal", CAMERA_ICON),
      pic ? btn("Retirer", () => { pic = ""; paint(); photoRow(); persist(); }, "pillbtn ghostred") : null].filter(Boolean));
    const photo = h("div", { className: "photorow" });
    photoRow();

    // présence
    const dots = { online: "online", idle: "idle", dnd: "dnd", invisible: "invisible" };
    const seg = h("div", { className: "stseg", role: "radiogroup", ariaLabel: "Présence" });
    const drawSeg = () => seg.replaceChildren(...Object.entries(STATUS).map(([k, t]) =>
      h("button", { type: "button", role: "radio", ariaChecked: String(k === st), className: k === st ? "on" : "", onclick: () => { st = k; drawSeg(); paint(); persist(); } }, h("i", { className: "dot " + dots[k] }), t)));
    drawSeg(); paint();

    // enregistrement automatique + popup « Enregistré »
    let timer = 0, pending = false, queue = Promise.resolve();
    const persist = () => {
      clearTimeout(timer); pending = false;
      queue = queue.then(async () => {
        const data = { name: name.el.value, status: st, activity: activity.el.value, bio: bio.el.value, avatar: pic };
        await api("profile", "POST", data);
        mine = { ...(mine || {}), pseudo: p.pseudo, ...data };
        document.querySelector("#nav a[href='/moi']")?.replaceChildren(avatar(mine));
        toast("Enregistré", ICONS.check);
      }).catch(x => toast(x.message || "Enregistrement impossible, réessaie"));
    };
    const later = () => { pending = true; clearTimeout(timer); timer = setTimeout(persist, 900); };
    [name, activity, bio].forEach(f => { f.el.addEventListener("input", later); f.el.addEventListener("change", () => { if (pending) persist(); }); });

    // chercher un profil
    const q = h("input", { className: "fi", placeholder: "pseudo", ariaLabel: "Pseudo à chercher", autocapitalize: "none", onkeydown: k => { if (k.key === "Enter") look(); } });
    const look = () => { const v = q.value.trim().replace(/^@/, "").toLowerCase(); if (v) go("/@" + encodeURIComponent(v) + "/profil"); };

    return [prev,
      blk("Photo", card(photo, h("p", { className: "hint left" }, "Prends une photo ou choisis-en une. Elle est recadrée en carré et réduite automatiquement."))),
      blk("Informations", card(name.box, activity.box, bio.box)),
      blk("Présence", card(seg)),
      h("p", { className: "hint" }, "Tes modifications s’enregistrent toutes seules."),
      blk("Voir un profil", lst(lrow(ICONS.link, "Mon profil public", "Ce que les autres voient", "/@" + p.pseudo + "/profil")),
        card(h("div", { className: "searchrow" }, q, pbtn("Voir", look, "tonal")))),
    ];
  },
  async perms() {
    const query = async name => { try { return (await navigator.permissions.query({ name })).state; } catch { return null; } };
    const BELL = ICONS.bell, GALLERY = IMAGE_ICON, CAM = CAMERA_ICON;
    const box = h("div", { className: "perm stack" });

    const stateOf = {
      notif: () => !("Notification" in window) ? "unsupported" : Notification.permission === "granted" ? "granted" : Notification.permission === "denied" ? "denied" : "prompt",
      cam: async () => !navigator.mediaDevices?.getUserMedia ? "unsupported" : ((await query("camera")) || "prompt").replace("default", "prompt"),
      store: async () => !navigator.storage?.persist ? "unsupported" : (await navigator.storage.persisted()) ? "granted" : "prompt",
      clip: async () => !navigator.clipboard?.writeText ? "unsupported" : ((await query("clipboard-write")) || "granted"),
    };
    const ask = {
      notif: async () => { if (native) { native.requestNotifications?.(); store.set("alerts", "1"); return; } store.set("alerts", "1"); await pushOn(); pushFor = cfg.user.pseudo; },
      cam: async () => {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("L’appareil photo n’est pas disponible sur cet appareil.");
        try { (await navigator.mediaDevices.getUserMedia({ video: true, audio: false })).getTracks().forEach(t => t.stop()); }
        catch (e) { throw new Error(e.name === "NotAllowedError" ? "Appareil photo refusé. Autorise-le dans les réglages du navigateur ou du téléphone." : "Aucun appareil photo détecté."); }
      },
      photos: async () => new Promise(done => {
        const input = h("input", { type: "file", accept: "image/*", hidden: true });
        input.addEventListener("change", () => { input.remove(); done(); }); input.addEventListener("cancel", () => { input.remove(); done(); });
        document.body.append(input); input.click();
      }),
      store: async () => { if (!(await navigator.storage.persist())) throw new Error("Le navigateur a refusé le stockage permanent pour le moment."); },
      clip: async () => { await navigator.clipboard.writeText(myUrl()); toast("Lien copié", ICONS.check); },
    };
    const NAMES = { granted: ["Autorisé", "ok"], denied: ["Refusé", "no"], prompt: ["À autoriser", ""], unsupported: ["Indisponible", ""] };
    const row = (icon, label, sub, key, state, btnLabel) => {
      const [txt, cls] = NAMES[state] || NAMES.prompt;
      const canAsk = state === "prompt" || (key === "photos") || (key === "clip" && state !== "denied" && state !== "unsupported");
      const right = canAsk ? pbtn(btnLabel, async () => { await ask[key](); await draw(); }, "tonal")
        : h("span", { className: "pstate " + cls }, txt);
      const hint = state === "denied" ? "Bloqué : réactive-le dans les réglages du navigateur (cadenas près de l’adresse) ou du téléphone." : sub;
      return h("div", { className: "srow info" }, SI(icon), h("span", { className: "sl" }, label, h("small", {}, hint)), right);
    };
    const draw = async () => {
      const [cam, st, clip] = await Promise.all([stateOf.cam(), stateOf.store(), stateOf.clip()]), notif = stateOf.notif();
      box.replaceChildren(
        h("p", { className: "muted" }, "Autorise chaque accès séparément, quand tu veux. Tu peux aussi les retirer dans les réglages de ton navigateur ou de ton téléphone."),
        lst(
          row(BELL, "Notifications", "Être prévenu dès qu’on t’écrit, même app fermée", "notif", notif, "Autoriser"),
          row(CAM, "Appareil photo", "Prendre ta photo de profil", "cam", cam, "Autoriser"),
          row(GALLERY, "Photos et fichiers", "Choisir une image dans ta galerie ou tes fichiers", "photos", "prompt", "Choisir"),
          row(ICONS.down, "Stockage hors connexion", "Garder tes données sur l’appareil pour ouvrir l’app sans réseau", "store", st, "Autoriser"),
          row(ICONS.copy, "Presse-papiers", "Copier ton lien en un geste", "clip", clip, "Tester")),
        pbtn("Tout autoriser", async () => {
          for (const k of ["notif", "cam", "store"]) {
            const s = k === "notif" ? stateOf.notif() : await stateOf[k]();
            if (s === "prompt") { try { await ask[k](); } catch (e) { toast(e.message); } }
          }
          await draw(); toast("Autorisations mises à jour", ICONS.check);
        }, "pri", ICONS.shield));
    };
    await draw();
    return [h("header", { className: "top" }, back(), h("div", { className: "tt" }, h("h1", { className: "pgt" }, "Autorisations"), h("p", { className: "cap" }, "Choisis ce que MistDrop peut utiliser"))), box];
  },
  async membre(pseudo) {
    const p = await api("u/" + encodeURIComponent(pseudo));
    return [profileHead(p),
      link("Envoyer un message anonyme", "/@" + p.pseudo, "pillbtn pri"),
      btn("Signaler ce profil", async () => { await api("u/" + p.pseudo, "POST", {}); toast("Profil signalé"); }, "pillbtn ghostred")];
  },
};
