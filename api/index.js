import { neon } from "@neondatabase/serverless";
import { social } from "../lib/social.js";
import { groups } from "../lib/groups.js";
import { seal, open, openRows, sealOld } from "../lib/crypt.js";

/* ───────── constantes ───────── */
const PROMPT = "Écris-moi de façon anonyme";
const BANNED = ["suicide-toi", "tue-toi", "crève", "pute", "salope", "connard", "pédé", "nègre"];
const DAY = 86400, SESSION_TTL = 7 * DAY, GATE_TTL = 12 * 3600;

/* ───────── base de données ───────── */
let sql;
const query = (text, ...params) => ({
  text, params,
  all: () => sql.query(text, params),
  one: async () => (await sql.query(text, params))[0] || null,
  run: async () => { await sql.query(text, params); },
});
const batch = list => sql.transaction(list.map(x => sql.query(x.text, x.params)));

/* ───────── outils ───────── */
const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
const rand = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const hmac = async (s, key) => hex(await crypto.subtle.sign("HMAC", await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), enc.encode(s)));
const pbkdf = async (pw, salt) => hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]), 256));
const cookie = (k, v, age) => `${k}=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
const json = (data, status = 200, setCookie) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...(setCookie && { "Set-Cookie": setCookie }) },
});
const parseCookies = header => Object.fromEntries(header.split(";").map(c => c.trim()).filter(Boolean).map(c => { const i = c.indexOf("="); return [c.slice(0, i), c.slice(i + 1)]; }));

const presetsOf = v => { try { const a = JSON.parse(v || "[]"); return Array.isArray(a) ? a.filter(x => typeof x === "string").slice(0, 12) : []; } catch { return []; } };

class Fail extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

async function limit(key, max, seconds) {
  const t = now();
  const row = await query(
    `INSERT INTO rate VALUES($1,1,$2) ON CONFLICT(k) DO UPDATE SET
       n = CASE WHEN rate.reset < $3 THEN 1 ELSE rate.n + 1 END,
       reset = CASE WHEN rate.reset < $3 THEN $2 ELSE rate.reset END
     RETURNING n`, key, t + seconds, t).one();
  if (row.n > max) throw new Fail("Trop de tentatives. Réessaie plus tard.", 429);
}

/* styles de story : seules les clés connues, au bon format, sont gardées */
const cleanStyle = d => {
  const out = {}, o = d && typeof d === "object" ? d : {};
  for (const k of ["bg1", "bg2", "card", "band", "headInk", "ink", "foot", "decoColor"]) if (/^#[0-9a-f]{6}$/i.test(o[k])) out[k] = o[k];
  for (const [k, min, max] of [["angle", 0, 360], ["size", 60, 150], ["radius", 0, 100], ["alpha", 30, 100], ["y", -300, 80]]) if (Number.isFinite(o[k])) out[k] = Math.min(max, Math.max(min, Math.round(o[k])));
  for (const k of ["pattern", "font", "deco"]) if (typeof o[k] === "string" && /^[a-z]{0,10}$/.test(o[k])) out[k] = o[k];
  if (typeof o.title === "string") out.title = o.title.slice(0, 40);
  if (typeof o.logo === "boolean") out.logo = o.logo;
  return out;
};
const stylesOf = async uid => (await query("SELECT name,data,at FROM styles WHERE uid=$1 ORDER BY at DESC", uid).all()).map(r => ({ name: r.name, at: r.at, data: JSON.parse(r.data) }));

/* ───────── routeur ───────── */
async function api(req, env, path) {
  const method = req.method, jar = parseCookies(req.headers.get("Cookie") || "");
  const clientIp = req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const ip = await hmac(clientIp, env.APP_SECRET);

  if (method !== "GET") {
    let origin; try { origin = new URL(req.headers.get("Origin") || "").host; } catch { /* absent */ }
    if (origin !== req.headers.get("host")) throw new Fail("Origine refusée", 403);
  }

  const [gateExp, gateSig] = (jar.g || "").split(".");
  const human = +gateExp > now() && gateSig === await hmac("gate" + gateExp + ip, env.APP_SECRET);
  const user = jar.s ? await query("SELECT u.* FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=$1 AND s.exp>$2", await sha(jar.s), now()).one() : null;

  let body = {};
  if (method !== "GET") {
    const raw = await req.text();
    if (raw.length > (/^(profile|groups|group\/\d+\/(edit|add))$/.test(path) ? 60000 : 4000)) throw new Fail("Requête trop grande", 413);
    try { body = JSON.parse(raw || "{}"); } catch { throw new Fail("Format invalide"); }
  }
  const str = (v, min, max) => {
    v = typeof v === "string" ? v.trim() : "";
    if (v.length < min || v.length > max) throw new Fail(`Il faut entre ${min} et ${max} caractères.`);
    return v;
  };

  /* config + CAPTCHA */
  if (path === "config") {
    const stat = user ? await query("SELECT COUNT(*) FILTER (WHERE seen=0 AND arch=0) unread, COUNT(*) kept FROM msgs WHERE uid=$1", user.id).one() : null;
    const unread = stat ? +stat.unread : 0, total = stat ? Math.max(+user.received || 0, +stat.kept) : 0;
    return json({
      siteKey: env.TURNSTILE_SITE_KEY, human,
      user: user && { pseudo: user.pseudo, name: user.name || "", bio: user.bio || "", avatar: user.avatar || "", open: !!user.open, words: user.words, unread, total, prompt: user.prompt || "", presets: presetsOf(user.presets), ranked: !!user.ranked, dm: !!user.dm, dmUnread: (await query("SELECT ((SELECT COUNT(*) FROM dms WHERE b=$1 AND seen=0) + (SELECT COUNT(*) FROM friends WHERE b=$1 AND ok=0) + (SELECT COUNT(*) FROM gm m JOIN gmsgs x ON x.gid=m.gid AND x.id>m.seen AND x.uid<>$1 AND x.at>=m.joined WHERE m.uid=$1))::int n", user.id).one()).n },
    });
  }
  if (path === "gate" && method === "POST") {
    await limit("gate" + ip, 20, 600);
    const form = new FormData();
    form.set("secret", env.TURNSTILE_SECRET); form.set("response", String(body.token));
    const res = await (await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form })).json();
    if (!res.success) throw new Fail("Vérification échouée", 403);
    const exp = now() + GATE_TTL;
    return json({ ok: 1 }, 200, cookie("g", `${exp}.${await hmac("gate" + exp + ip, env.APP_SECRET)}`, GATE_TTL));
  }
  if (!human) throw new Fail("Vérification CAPTCHA requise. Recharge la page.", 403);
  await limit("api" + ip, 120, 60);

  /* inscription / connexion */
  if ((path === "register" || path === "login") && method === "POST") {
    await limit("auth" + ip, 10, 900);
    const pseudo = str(body.pseudo, 3, 20).toLowerCase(), password = str(body.password, 10, 128);
    if (!/^[a-z0-9_]+$/.test(pseudo)) throw new Fail("Pseudo : lettres, chiffres et _ uniquement.");
    let u = await query("SELECT * FROM users WHERE pseudo=$1", pseudo).one();
    if (path === "register") {
      if (body.age !== true) throw new Fail("Tu dois avoir 15 ans ou plus.");
      if (u || await query("SELECT 1 FROM old_pseudos WHERE pseudo=$1", pseudo).one()) throw new Fail("Ce pseudo est déjà pris.");
      const salt = rand();
      u = await query("INSERT INTO users(pseudo,hash,salt,created) VALUES($1,$2,$3,$4) RETURNING *", pseudo, await pbkdf(password, salt), salt, now()).one();
    } else {
      await limit("login" + pseudo + ip, 5, 900);
      const h = await pbkdf(password, u?.salt || "x");
      if (!u || h !== u.hash) throw new Fail("Pseudo ou mot de passe incorrect.", 401);
    }
    const token = rand();
    await query("INSERT INTO sessions VALUES($1,$2,$3)", await sha(token), u.id, now() + SESSION_TTL).run();
    return json({ ok: 1 }, 200, cookie("s", token, SESSION_TTL));
  }

  /* profil public + envoi d'un message anonyme */
  const [kind, arg, action] = path.split("/");
  if (kind === "user" || kind === "drop") {
    const target = await query("SELECT * FROM users WHERE pseudo=$1", (arg || "").toLowerCase()).one();
    if (!target) throw new Fail("Ce profil n’existe pas.", 404);
    if (kind === "user") return json({ pseudo: target.pseudo, name: target.name, bio: target.bio, avatar: target.avatar, prompt: target.prompt || PROMPT, open: !!target.open });
    if (method !== "POST") throw new Fail("Introuvable", 404);

    await limit("drop" + ip + target.id, 5, 300);
    const text = str(body.text, 1, 300), low = text.toLowerCase();
    if (body.website || !(body.t >= 1500)) return json({ ok: 1 });   // robot : on fait semblant que ça a marché
    if (!target.open) throw new Fail("Cette boîte est fermée.", 403);
    const words = [...BANNED, ...target.words.split(",").map(w => w.trim().toLowerCase()).filter(Boolean)];
    if (words.some(w => low.includes(w))) throw new Fail("Ce message contient un mot interdit.");
    // un expéditeur bloqué reçoit la même réponse de succès : il ne sait pas qu'il est bloqué
    if (!await query("SELECT 1 FROM blocks WHERE uid=$1 AND sender=$2", target.id, ip).one())
      await batch([
        query("INSERT INTO msgs(uid,text,sender,at) VALUES($1,$2,$3,$4)", target.id, await seal(text, "msg:" + target.id), ip, now()),
        query("UPDATE users SET received=COALESCE(received,0)+1 WHERE id=$1", target.id),
        query("INSERT INTO rcv VALUES($1,$2,$3)", target.id, ip, now()),
      ]);
    return json({ ok: 1 });
  }

  /* espace connecté */
  if (!user) throw new Fail("Connecte-toi.", 401);
  const logout = () => json({ ok: 1 }, 200, cookie("s", "", 0));

  if (path === "logout" && method === "POST") { await query("DELETE FROM sessions WHERE token=$1", await sha(jar.s)).run(); return logout(); }
  const extra = await social({ path, method, body, user, query, limit, json, Fail, now, BANNED, pbkdf });
  if (extra) return extra;
  const social2 = await groups({ path, method, body, user, query, limit, json, Fail, now, BANNED });
  if (social2) return social2;
  if (path === "inbox") return json(await openRows(await query("SELECT id,text,at,fav,arch,seen FROM msgs WHERE uid=$1 ORDER BY id DESC LIMIT 200", user.id).all(), () => "msg:" + user.id));

  if (kind === "msg") {
    const msg = await query("SELECT * FROM msgs WHERE id=$1 AND uid=$2", Math.min(parseInt(arg, 10) || 0, 2147483647), user.id).one();
    if (!msg) throw new Fail("Message introuvable", 404);
    if (method === "DELETE") await query("DELETE FROM msgs WHERE id=$1", msg.id).run();
    else if (method === "POST" && action === "report") {
      await batch([
        query("INSERT INTO reports(uid,text,sender,at) VALUES($1,$2,$3,$4)", user.id, await seal(await open(msg.text, "msg:" + user.id), "rep:" + user.id), msg.sender, now()),
        query("INSERT INTO blocks VALUES($1,$2) ON CONFLICT DO NOTHING", user.id, msg.sender),
        query("DELETE FROM msgs WHERE id=$1", msg.id),
      ]);
    } else if (method === "POST" && action === "seen") await query("UPDATE msgs SET seen=1 WHERE id=$1", msg.id).run();
    else if (method === "POST" && action === "fav") await query("UPDATE msgs SET fav=1-COALESCE(fav,0) WHERE id=$1", msg.id).run();
    else if (method === "POST" && action === "arch") await query("UPDATE msgs SET arch=1-COALESCE(arch,0) WHERE id=$1", msg.id).run();
    return json({ ok: 1 });
  }

  if (path === "prompt" && method === "POST") {
    const clean = v => str(v, 0, 80).replace(/[\u0000-\u001f]/g, " ");
    const prompt = clean(body.prompt), list = (Array.isArray(body.presets) ? body.presets : []).slice(0, 12).map(clean).filter(Boolean);
    if ([prompt, ...list].some(t => BANNED.some(w => t.toLowerCase().includes(w)))) throw new Fail("Ce texte contient un mot interdit.");
    await query("UPDATE users SET prompt=$1, presets=$2 WHERE id=$3", prompt, JSON.stringify(list), user.id).run();
    return json({ ok: 1 });
  }
  if (path === "settings" && method === "POST") {
    await query("UPDATE users SET open=$1, words=$2 WHERE id=$3", body.open ? 1 : 0, str(body.words, 0, 300), user.id).run();
    return json({ ok: 1 });
  }
  if (path === "password" && method === "POST") {
    await limit("pw" + user.id, 5, 900);
    if (await pbkdf(str(body.old, 10, 128), user.salt) !== user.hash) throw new Fail("Ancien mot de passe incorrect.");
    const salt = rand();
    await batch([
      query("UPDATE users SET hash=$1, salt=$2 WHERE id=$3", await pbkdf(str(body.password, 10, 128), salt), salt, user.id),
      query("DELETE FROM sessions WHERE uid=$1", user.id),
    ]);
    return logout();
  }
  if (path === "styles") {
    if (method === "GET") return json(await stylesOf(user.id));
    const name = str(body.name, 0, 30);                              // nom vide = style en cours
    if (method === "DELETE") await query("DELETE FROM styles WHERE uid=$1 AND name=$2", user.id, name).run();
    else {
      const n = await query("SELECT COUNT(*) n FROM styles WHERE uid=$1 AND name<>'' AND name<>$2", user.id, name).one();
      if (name && +n.n >= 12) throw new Fail("12 presets maximum.");
      await query("INSERT INTO styles(uid,name,data,at) VALUES($1,$2,$3,$4) ON CONFLICT(uid,name) DO UPDATE SET data=$3, at=$4", user.id, name, JSON.stringify(cleanStyle(body.data)), now()).run();
    }
    return json({ ok: 1 });
  }
  if (path === "export") return json({ groupes: (await openRows(await query("SELECT gid,uid,text,at FROM gmsgs WHERE uid=$1", user.id).all(), r => `g:${r.gid}:${r.uid}`)).map(({ gid, text, at }) => ({ gid, text, at })), sent: (await openRows(await query("SELECT a,b,text,at FROM dms WHERE a=$1", user.id).all(), r => `dm:${r.a}:${r.b}`)).map(({ text, at }) => ({ text, at })), styles: await stylesOf(user.id), pseudo: user.pseudo, name: user.name, bio: user.bio, avatar: user.avatar, messages: await openRows(await query("SELECT text,at FROM msgs WHERE uid=$1", user.id).all(), () => "msg:" + user.id) });
  if (path === "account" && method === "DELETE") {
    await limit("del" + user.id, 5, 900);
    if (await pbkdf(str(body.password, 10, 128), user.salt) !== user.hash) throw new Fail("Mot de passe incorrect.");
    await query("UPDATE grps SET owner=(SELECT uid FROM gm WHERE gid=grps.id AND uid<>$1 ORDER BY admin DESC, joined LIMIT 1) WHERE owner=$1", user.id).run();
    await query("DELETE FROM grps WHERE owner IS NULL").run();
    await batch([...["msgs", "blocks", "reports", "sessions", "styles", "rcv", "old_pseudos"].map(t => query(`DELETE FROM ${t} WHERE uid=$1`, user.id)), query("DELETE FROM dms WHERE a=$1 OR b=$1", user.id), query("DELETE FROM dm_blocks WHERE uid=$1 OR peer=$1", user.id), query("DELETE FROM users WHERE id=$1", user.id)]);
    return logout();
  }
  throw new Fail("Introuvable", 404);
}

/* ───────── point d'entrée ───────── */
async function handle(req) {
  const env = process.env, path = new URL(req.url, "http://x").searchParams.get("p") || "";
  try {
    if (!env.APP_SECRET || !env.DATABASE_URL || !env.TURNSTILE_SECRET) throw new Error("Variables d’environnement manquantes");
    sql ||= neon(env.DATABASE_URL);

    if (path === "cron") {
      if (!env.CRON_SECRET || req.headers.get("authorization") !== "Bearer " + env.CRON_SECRET) return json({ error: "Refusé" }, 401);
      const t = now();
      await batch([
        query("DELETE FROM sessions WHERE exp<$1", t),
        query("DELETE FROM rate WHERE reset<$1", t),
        query("DELETE FROM msgs WHERE at<$1", t - 365 * DAY),
        query("DELETE FROM dms WHERE at<$1", t - 365 * DAY),
        query("DELETE FROM gmsgs WHERE at<$1", t - 365 * DAY),
      ]);
      return json({ ok: 1, chiffres: await sealOld(sql) });
    }
    return await api(req, env, path);
  } catch (e) {
    if (!e.status) console.error(e);
    return json({ error: e.status ? e.message : "Erreur serveur" }, e.status || 500);
  }
}
export const GET = handle, POST = handle, DELETE = handle;