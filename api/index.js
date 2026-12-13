import { neon } from "@neondatabase/serverless";
import * as webpush from "web-push";
import { waitUntil } from "@vercel/functions";

const PROMPT = "Écris-moi de façon anonyme";
const BANNED = ["suicide-toi", "tue-toi", "crève", "pute", "salope", "connard", "pédé", "nègre"];
const DAY = 86400, SESSION_TTL = 90 * DAY, GATE_TTL = 12 * 3600;
const RANGES = { week: 7 * DAY, month: 30 * DAY, all: 0 };
const ITER = 600000;
const RESERVED = new Set(["admin", "administrator", "root", "support", "moderateur", "moderator", "mistdrop", "officiel", "official", "system", "api", "null", "undefined",
  "accueil", "boite", "classement", "reglages", "perso", "telecharger", "dons", "aide", "confidentialite", "credits", "connexion", "inscription", "recuperation", "age", "plateforme", "pseudo", "motdepasse", "moi"]);

let sql;
const query = (text, ...params) => ({
  text, params,
  all: () => sql.query(text, params),
  one: async () => (await sql.query(text, params))[0] || null,
  run: async () => { await sql.query(text, params); },
});
const batch = list => sql.transaction(list.map(x => sql.query(x.text, x.params)));

const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);
const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
const rand = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const hmac = async (s, key) => hex(await crypto.subtle.sign("HMAC", await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), enc.encode(s)));
const pbkdf = async (pw, salt, iterations = ITER) => hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations }, await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]), 256));
const cookie = (k, v, age) => `${k}=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
const json = (data, status = 200, setCookie) => new Response(JSON.stringify(data), {
  status,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...(setCookie && { "Set-Cookie": setCookie }) },
});
const parseCookies = header => Object.fromEntries(header.split(";").map(c => c.trim()).filter(Boolean).map(c => { const i = c.indexOf("="); return [c.slice(0, i), c.slice(i + 1)]; }));

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => ALPHA[x % 32]).join("").match(/.{4}/g).join("-");
const normCode = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

const same = (a, b) => {
  a = enc.encode(String(a)); b = enc.encode(String(b));
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return d === 0;
};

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

async function captcha(token, env, clientIp, host) {
  await limit("cap" + await hmac(clientIp, env.APP_SECRET), 40, 600);
  if (typeof token !== "string" || token.length < 10 || token.length > 2048) throw new Fail("Valide le CAPTCHA.", 403);
  const form = new FormData();
  form.set("secret", env.TURNSTILE_SECRET); form.set("response", token);
  if (clientIp !== "local") form.set("remoteip", clientIp);
  let res;
  try { res = await (await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form, signal: AbortSignal.timeout(6000) })).json(); }
  catch { throw new Fail("Vérification CAPTCHA indisponible. Réessaie dans un instant.", 503); }
  if (!res.success) throw new Fail("CAPTCHA refusé. Réessaie.", 403);
  if (typeof res.hostname === "string" && host && res.hostname !== host.split(":")[0]) throw new Fail("CAPTCHA invalide pour ce site.", 403);
}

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

const ranking = range => query(
  `WITH d AS (
     SELECT uid, at / 86400 AS day, COUNT(*) AS n, COUNT(DISTINCT sender) AS senders
     FROM rcv WHERE at >= $1 GROUP BY uid, at / 86400)
   SELECT u.id, u.pseudo, SUM(d.n)::int AS msgs, COUNT(*)::int AS days, SUM(d.senders * 10 + 15)::int AS score
   FROM d JOIN users u ON u.id = d.uid WHERE u.ranked = 1
   GROUP BY u.id, u.pseudo ORDER BY score DESC, msgs DESC, u.id LIMIT 200`,
  RANGES[range] ? now() - RANGES[range] : 0).all();

const PUSH_HOSTS = ["fcm.googleapis.com", "push.services.mozilla.com", "push.apple.com", "notify.windows.com"];
const PUSH_TTL = 2 * DAY;
const pushUrl = v => {
  if (typeof v !== "string" || v.length > 1000) return false;
  try { const u = new URL(v); return u.protocol === "https:" && !u.username && !u.password && PUSH_HOSTS.some(h => u.hostname === h || u.hostname.endsWith("." + h)); }
  catch { return false; }
};
async function notify(uid, env, host) {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return;
  const subs = await query("SELECT endpoint,p256dh,auth FROM push WHERE uid=$1", uid).all();
  if (!subs.length) return;
  const unread = await query("SELECT COUNT(*) n FROM msgs WHERE uid=$1 AND seen=0 AND arch=0", uid).one();
  const payload = JSON.stringify({ n: +unread.n || 1, url: "/boite" });
  const vapidDetails = { subject: env.VAPID_SUBJECT || "https://" + host, publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY };
  const dead = [];
  await Promise.allSettled(subs.map(async s => {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: PUSH_TTL, urgency: "high", topic: "msg", timeout: 8000, vapidDetails }); }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) dead.push(s.endpoint); else console.error("push", e.statusCode || e.message); }
  }));
  for (const endpoint of dead) await query("DELETE FROM push WHERE endpoint=$1", endpoint).run();
}

let schema;
// Crée les tables et colonnes manquantes au démarrage (ne supprime jamais de données)
async function ensureSchema() {
  for (const q of [
    "CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY, pseudo TEXT, hash TEXT, salt TEXT, rec TEXT, created BIGINT, received INTEGER DEFAULT 0, ranked INTEGER DEFAULT 0, open INTEGER DEFAULT 1, words TEXT DEFAULT '', prompt TEXT DEFAULT '')",
    "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid INTEGER REFERENCES users(id) ON DELETE CASCADE, exp BIGINT)",
    "CREATE TABLE IF NOT EXISTS rate(k TEXT PRIMARY KEY, n INTEGER, reset BIGINT)",
    "CREATE TABLE IF NOT EXISTS msgs(id SERIAL PRIMARY KEY, uid INTEGER REFERENCES users(id) ON DELETE CASCADE, text TEXT, sender TEXT, at BIGINT, seen INTEGER DEFAULT 0, fav INTEGER DEFAULT 0, arch INTEGER DEFAULT 0)",
    "CREATE TABLE IF NOT EXISTS rcv(uid INTEGER REFERENCES users(id) ON DELETE CASCADE, sender TEXT, at BIGINT)",
    "CREATE TABLE IF NOT EXISTS blocks(uid INTEGER REFERENCES users(id) ON DELETE CASCADE, sender TEXT)",
    "CREATE TABLE IF NOT EXISTS reports(id SERIAL PRIMARY KEY, uid INTEGER REFERENCES users(id) ON DELETE SET NULL, text TEXT, sender TEXT, at BIGINT)",
    "CREATE TABLE IF NOT EXISTS styles(uid INTEGER REFERENCES users(id) ON DELETE CASCADE, name TEXT, data TEXT, at BIGINT)",
    "CREATE TABLE IF NOT EXISTS push(endpoint TEXT PRIMARY KEY, uid INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, p256dh TEXT NOT NULL, auth TEXT NOT NULL, at BIGINT NOT NULL)",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS pseudo TEXT",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS hash TEXT",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS salt TEXT",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS rec TEXT",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS created BIGINT",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS received INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS ranked INTEGER DEFAULT 0",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS open INTEGER DEFAULT 1",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS words TEXT DEFAULT ''",
    "ALTER TABLE users ADD COLUMN IF NOT EXISTS prompt TEXT DEFAULT ''",
    "ALTER TABLE sessions ADD COLUMN IF NOT EXISTS uid INTEGER REFERENCES users(id) ON DELETE CASCADE",
    "ALTER TABLE sessions ADD COLUMN IF NOT EXISTS exp BIGINT",
    "ALTER TABLE rate ADD COLUMN IF NOT EXISTS n INTEGER",
    "ALTER TABLE rate ADD COLUMN IF NOT EXISTS reset BIGINT",
    "ALTER TABLE msgs ADD COLUMN IF NOT EXISTS uid INTEGER REFERENCES users(id) ON DELETE CASCADE",
    "ALTER TABLE msgs ADD COLUMN IF NOT EXISTS text TEXT",
    "ALTER TABLE msgs ADD COLUMN IF NOT EXISTS sender TEXT",
    "ALTER TABLE msgs ADD COLUMN IF NOT EXISTS at BIGINT",
    "ALTER TABLE msgs ADD COLUMN IF NOT EXISTS seen INTEGER DEFAULT 0",
    "ALTER TABLE msgs ADD COLUMN IF NOT EXISTS fav INTEGER DEFAULT 0",
    "ALTER TABLE msgs ADD COLUMN IF NOT EXISTS arch INTEGER DEFAULT 0",
    "ALTER TABLE rcv ADD COLUMN IF NOT EXISTS uid INTEGER REFERENCES users(id) ON DELETE CASCADE",
    "ALTER TABLE rcv ADD COLUMN IF NOT EXISTS sender TEXT",
    "ALTER TABLE rcv ADD COLUMN IF NOT EXISTS at BIGINT",
    "ALTER TABLE blocks ADD COLUMN IF NOT EXISTS uid INTEGER REFERENCES users(id) ON DELETE CASCADE",
    "ALTER TABLE blocks ADD COLUMN IF NOT EXISTS sender TEXT",
    "ALTER TABLE reports ADD COLUMN IF NOT EXISTS uid INTEGER REFERENCES users(id) ON DELETE SET NULL",
    "ALTER TABLE reports ADD COLUMN IF NOT EXISTS text TEXT",
    "ALTER TABLE reports ADD COLUMN IF NOT EXISTS sender TEXT",
    "ALTER TABLE reports ADD COLUMN IF NOT EXISTS at BIGINT",
    "ALTER TABLE styles ADD COLUMN IF NOT EXISTS uid INTEGER REFERENCES users(id) ON DELETE CASCADE",
    "ALTER TABLE styles ADD COLUMN IF NOT EXISTS name TEXT",
    "ALTER TABLE styles ADD COLUMN IF NOT EXISTS data TEXT",
    "ALTER TABLE styles ADD COLUMN IF NOT EXISTS at BIGINT",
    "CREATE TABLE IF NOT EXISTS profiles(uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, name TEXT, status TEXT, activity TEXT, bio TEXT, avatar TEXT)",
    "CREATE TABLE IF NOT EXISTS portfolio(id SERIAL PRIMARY KEY, uid INTEGER REFERENCES users(id) ON DELETE CASCADE, title TEXT, text TEXT, link TEXT, image TEXT, at BIGINT)",
    "CREATE UNIQUE INDEX IF NOT EXISTS users_u ON users(pseudo)",
    "CREATE UNIQUE INDEX IF NOT EXISTS rate_u ON rate(k)",
    "CREATE UNIQUE INDEX IF NOT EXISTS blocks_u ON blocks(uid,sender)",
    "CREATE UNIQUE INDEX IF NOT EXISTS styles_u ON styles(uid,name)",
    "CREATE INDEX IF NOT EXISTS msgs_uid ON msgs(uid)",
    "CREATE INDEX IF NOT EXISTS push_uid ON push(uid)",
    `DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT table_name t, column_name c FROM information_schema.columns
    WHERE table_schema = current_schema() AND is_nullable = 'NO' AND column_default IS NULL AND ((table_name = 'users' AND column_name NOT IN ('id','pseudo','hash','salt','rec','created','received','ranked','open','words','prompt')) OR (table_name = 'sessions' AND column_name NOT IN ('token','uid','exp')) OR (table_name = 'rate' AND column_name NOT IN ('k','n','reset')) OR (table_name = 'msgs' AND column_name NOT IN ('id','uid','text','sender','at','seen','fav','arch')) OR (table_name = 'rcv' AND column_name NOT IN ('uid','sender','at')) OR (table_name = 'blocks' AND column_name NOT IN ('uid','sender')) OR (table_name = 'reports' AND column_name NOT IN ('id','uid','text','sender','at')) OR (table_name = 'styles' AND column_name NOT IN ('uid','name','data','at')) OR (table_name = 'push' AND column_name NOT IN ('endpoint','uid','p256dh','auth','at')))
  LOOP BEGIN EXECUTE format('ALTER TABLE %I ALTER COLUMN %I DROP NOT NULL', r.t, r.c); EXCEPTION WHEN others THEN NULL; END; END LOOP;
END $$`,
  ]) {
    try { await sql.query(q); }
    catch (e) { schema = null; console.error("schema", e.code || "", e.message); }
  }
}

const IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
async function ensureProfiles() {
  await sql.query("CREATE TABLE IF NOT EXISTS profiles(uid INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, name TEXT, status TEXT, activity TEXT, bio TEXT, avatar TEXT)");
}
async function profiles(path, method, body, user, ip) {
  const txt = (v, max) => typeof v === "string" ? v.trim().slice(0, max) : "";
  const img = v => typeof v === "string" && v.length < 190000 && IMG.test(v) ? v : "";
  if (path.startsWith("u/")) {
    const u = await query("SELECT id,pseudo FROM users WHERE pseudo=$1", path.slice(2).toLowerCase()).one();
    if (!u) throw new Fail("Profil introuvable.", 404);
    if (method === "POST") {
      await limit("urep" + ip, 5, 3600);
      await query("INSERT INTO reports(uid,text,sender,at) VALUES($1,$2,$3,$4)", u.id, "[profil] @" + u.pseudo, ip, now()).run();
      return json({ ok: 1 });
    }
    let p = null;
    try { p = await query("SELECT name,status,activity,bio,avatar FROM profiles WHERE uid=$1", u.id).one(); }
    catch { await ensureProfiles(); }
    const ST = ["online", "idle", "dnd", "invisible"];
    return json({ pseudo: u.pseudo, name: p?.name || "", activity: p?.activity || "", bio: p?.bio || "", avatar: p?.avatar || "", status: ST.includes(p?.status) ? p.status : "online", items: [] });
  }
  if (!user) throw new Fail("Connecte-toi.", 401);
  if (path === "profile" && method === "POST") {
    const status = ["online", "idle", "dnd", "invisible"].includes(body.status) ? body.status : "online";
    if (typeof body.avatar === "string" && body.avatar && !img(body.avatar)) throw new Fail("Photo trop lourde ou format non pris en charge.");
    const save = () => query("INSERT INTO profiles(uid,name,status,activity,bio,avatar) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(uid) DO UPDATE SET name=$2, status=$3, activity=$4, bio=$5, avatar=$6", user.id, txt(body.name, 30), status, txt(body.activity, 60), txt(body.bio, 190), img(body.avatar)).run();
    try { await save(); } catch { await ensureProfiles(); await save(); }
  } else if (path === "portfolio" && method === "POST") {
    const title = txt(body.title, 50), link = txt(body.link, 200);
    if (!title) throw new Fail("Ajoute un titre.");
    if (link && !/^https:\/\/[^\s]+$/.test(link)) throw new Fail("Le lien doit commencer par https://");
    if (+(await query("SELECT COUNT(*) n FROM portfolio WHERE uid=$1", user.id).one()).n >= 8) throw new Fail("8 projets maximum.");
    await query("INSERT INTO portfolio(uid,title,text,link,image,at) VALUES($1,$2,$3,$4,$5,$6)", user.id, title, txt(body.text, 200), link, img(body.image), now()).run();
  } else if (path === "portfolio" && method === "DELETE") {
    await query("DELETE FROM portfolio WHERE id=$1 AND uid=$2", parseInt(body.id, 10) || 0, user.id).run();
  } else throw new Fail("Introuvable", 404);
  return json({ ok: 1 });
}

async function api(req, env, path) {
  const method = req.method, jar = parseCookies(req.headers.get("Cookie") || "");
  const clientIp = req.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
  const ip = await hmac(clientIp, env.APP_SECRET);

  if (method !== "GET") {
    let origin; try { origin = new URL(req.headers.get("Origin") || "").host; } catch {  }
    if (origin !== req.headers.get("host") && req.headers.get("sec-fetch-site") !== "same-origin") throw new Fail("Origine refusée", 403);
  }

  const [gateExp, gateSig] = (jar.g || "").split(".");
  const human = +gateExp > now() && !!gateSig && same(gateSig, await hmac("gate" + gateExp + ip, env.APP_SECRET));
  const user = jar.s ? await query("SELECT u.* FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=$1 AND s.exp>$2", await sha(jar.s), now()).one() : null;

  let body = {};
  if (method !== "GET") {
    if (+req.headers.get("content-length") > (path === "profile" || path === "portfolio" ? 200000 : 4000)) throw new Fail("Requête trop grande", 413);
    const raw = await req.text();
    if (raw.length > (path === "profile" || path === "portfolio" ? 200000 : 4000)) throw new Fail("Requête trop grande", 413);
    try { body = JSON.parse(raw || "{}"); } catch { throw new Fail("Format invalide"); }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Fail("Format invalide");
  }
  const str = (v, min, max) => {
    v = typeof v === "string" ? v.trim() : "";
    if (v.length < min || v.length > max) throw new Fail(`Il faut entre ${min} et ${max} caractères.`);
    return v;
  };

  if (path === "config") {
    const stat = user ? await query("SELECT COUNT(*) FILTER (WHERE seen=0 AND arch=0) unread, COUNT(*) kept FROM msgs WHERE uid=$1", user.id).one() : null;
    const unread = stat ? +stat.unread : 0, total = stat ? Math.max(+user.received || 0, +stat.kept) : 0;
    return json({
      siteKey: env.TURNSTILE_SITE_KEY, human: true, vapid: env.VAPID_PUBLIC_KEY || null,
      user: user && { pseudo: user.pseudo, open: !!user.open, words: user.words || "", unread, total, prompt: user.prompt || "", ranked: !!user.ranked },
    });
  }
  if (path === "gate" && method === "POST") {
    await limit("gate" + ip, 20, 600);
    await captcha(body.token, env, clientIp, req.headers.get("host"));
    const exp = now() + GATE_TTL;
    return json({ ok: 1 }, 200, cookie("g", `${exp}.${await hmac("gate" + exp + ip, env.APP_SECRET)}`, GATE_TTL));
  }
  await limit("api" + ip, 120, 60);
  if (path === "profile" || path === "portfolio" || path.startsWith("u/")) return profiles(path, method, body, user, ip);

  if ((path === "register" || path === "login") && method === "POST") {
    await limit("auth" + ip, 10, 900);
    if (path === "register") await captcha(body.captcha, env, clientIp, req.headers.get("host"));
    const pseudo = str(body.pseudo, 3, 20).toLowerCase(), password = str(body.password, 10, 128);
    if (!/^[a-z0-9_]+$/.test(pseudo)) throw new Fail("Pseudo : lettres, chiffres et _ uniquement.");
    let u = await query("SELECT * FROM users WHERE pseudo=$1", pseudo).one(), recovery;
    if (path === "register") {
      await limit("reg" + ip, 5, 3600);
      if (body.age !== true) throw new Fail("Tu dois avoir 15 ans ou plus.");
      if (RESERVED.has(pseudo)) throw new Fail("Ce pseudo est réservé.");
      if (password.toLowerCase() === pseudo) throw new Fail("Le mot de passe ne doit pas être ton pseudo.");
      if (u) throw new Fail("Ce pseudo est déjà pris.");
      const salt = rand();
      recovery = newCode();
      try { u = await query("INSERT INTO users(pseudo,hash,salt,rec,created) VALUES($1,$2,$3,$4,$5) RETURNING *", pseudo, await pbkdf(password, salt), salt, await hmac("rec:" + normCode(recovery), env.APP_SECRET), now()).one(); }
      catch (e) { if (e.code === "23505") throw new Fail("Ce pseudo est déjà pris."); throw e; }
    } else {
      await limit("login" + pseudo + ip, 5, 900);
      await limit("loginu" + pseudo, 30, 900);
      if (!u || !same(await pbkdf(password, u?.salt || "x"), u.hash)) throw new Fail("Pseudo ou mot de passe incorrect.", 401);
    }
    const token = rand();
    await batch([
      query("DELETE FROM sessions WHERE uid=$1 AND (exp<$2 OR token NOT IN (SELECT token FROM sessions WHERE uid=$1 AND exp>=$2 ORDER BY exp DESC LIMIT 9))", u.id, now()),
      query("INSERT INTO sessions VALUES($1,$2,$3)", await sha(token), u.id, now() + SESSION_TTL),
    ]);
    return json({ ok: 1, recovery }, 200, cookie("s", token, SESSION_TTL));
  }

  if (path === "recover" && method === "POST") {
    await limit("rec" + ip, 8, 900);
    const pseudo = str(body.pseudo, 3, 20).toLowerCase(), next = str(body.password, 10, 128), code = normCode(str(body.code, 8, 40));
    await limit("recu" + pseudo, 10, 3600);
    const u = await query("SELECT * FROM users WHERE pseudo=$1", pseudo).one();
    const good = same(await hmac("rec:" + code, env.APP_SECRET), u?.rec || "none");
    if (!u || !u.rec || !good) throw new Fail("Pseudo ou code de récupération incorrect.", 401);
    if (next.toLowerCase() === pseudo) throw new Fail("Le mot de passe ne doit pas être ton pseudo.");
    const salt = rand(), recovery = newCode(), token = rand();
    await batch([
      query("UPDATE users SET hash=$1, salt=$2, rec=$3 WHERE id=$4", await pbkdf(next, salt), salt, await hmac("rec:" + normCode(recovery), env.APP_SECRET), u.id),
      query("DELETE FROM sessions WHERE uid=$1", u.id),
      query("DELETE FROM push WHERE uid=$1", u.id),
      query("INSERT INTO sessions VALUES($1,$2,$3)", await sha(token), u.id, now() + SESSION_TTL),
    ]);
    return json({ ok: 1, recovery }, 200, cookie("s", token, SESSION_TTL));
  }

  const [kind, arg, action] = path.split("/");
  if (kind === "user" || kind === "drop") {
    const target = await query("SELECT * FROM users WHERE pseudo=$1", (arg || "").toLowerCase()).one();
    if (!target) throw new Fail("Ce profil n’existe pas.", 404);
    if (kind === "user") return json({ pseudo: target.pseudo, prompt: target.prompt || PROMPT, open: !!target.open });
    if (method !== "POST") throw new Fail("Introuvable", 404);

    await limit("drop" + ip + target.id, 5, 300);
    await limit("dropall" + ip, 30, 3600);
    const text = str(body.text, 1, 300), low = text.toLowerCase();
    if (body.website || !(body.t >= 1500)) return json({ ok: 1 });
    if (!target.open) throw new Fail("Cette boîte est fermée.", 403);
    const words = [...BANNED, ...(target.words || "").split(",").map(w => w.trim().toLowerCase()).filter(Boolean)];
    if (words.some(w => low.includes(w))) throw new Fail("Ce message contient un mot interdit.");
    if (!await query("SELECT 1 FROM blocks WHERE uid=$1 AND sender=$2", target.id, ip).one()) {
      await batch([
        query("INSERT INTO msgs(uid,text,sender,at) VALUES($1,$2,$3,$4)", target.id, text, ip, now()),
        query("UPDATE users SET received=COALESCE(received,0)+1 WHERE id=$1", target.id),
        query("INSERT INTO rcv VALUES($1,$2,$3)", target.id, ip, now()),
      ]);
      waitUntil(notify(target.id, env, req.headers.get("host")).catch(e => console.error("push", e)));
    }
    return json({ ok: 1 });
  }

  if (!user) throw new Fail("Connecte-toi.", 401);
  const logout = () => json({ ok: 1 }, 200, cookie("s", "", 0));

  if (path === "logout" && method === "POST") {
    await query("DELETE FROM sessions WHERE token=$1", await sha(jar.s)).run();
    if (typeof body.endpoint === "string") await query("DELETE FROM push WHERE endpoint=$1 AND uid=$2", body.endpoint, user.id).run();
    return logout();
  }

  if (kind === "push" && method === "POST") {
    if (arg === "subscribe") {
      if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) throw new Fail("Notifications non configurées sur le serveur.", 503);
      await limit("push" + user.id, 60, 3600);
      if (!pushUrl(body.endpoint) || !/^[A-Za-z0-9_-]{60,120}$/.test(body.p256dh) || !/^[A-Za-z0-9_-]{16,40}$/.test(body.auth)) throw new Fail("Abonnement invalide.");
      await batch([
        query("INSERT INTO push(endpoint,uid,p256dh,auth,at) VALUES($1,$2,$3,$4,$5) ON CONFLICT(endpoint) DO UPDATE SET uid=$2, p256dh=$3, auth=$4, at=$5", body.endpoint, user.id, body.p256dh, body.auth, now()),
        query("DELETE FROM push WHERE uid=$1 AND endpoint NOT IN (SELECT endpoint FROM push WHERE uid=$1 ORDER BY at DESC LIMIT 10)", user.id),
      ]);
      return json({ ok: 1 });
    }
    if (arg === "unsubscribe") {
      if (typeof body.endpoint === "string") await query("DELETE FROM push WHERE endpoint=$1 AND uid=$2", body.endpoint, user.id).run();
      return json({ ok: 1 });
    }
    throw new Fail("Introuvable", 404);
  }

  if (path === "inbox") return json(await query("SELECT id,text,at,fav,arch,seen FROM msgs WHERE uid=$1 ORDER BY id DESC LIMIT 200", user.id).all());

  if (kind === "msg") {
    const msg = await query("SELECT * FROM msgs WHERE id=$1 AND uid=$2", Math.min(parseInt(arg, 10) || 0, 2147483647), user.id).one();
    if (!msg) throw new Fail("Message introuvable", 404);
    if (method === "DELETE") await query("DELETE FROM msgs WHERE id=$1", msg.id).run();
    else if (method === "POST" && action === "report") {
      await batch([
        query("INSERT INTO reports(uid,text,sender,at) VALUES($1,$2,$3,$4)", user.id, msg.text, msg.sender, now()),
        query("INSERT INTO blocks VALUES($1,$2) ON CONFLICT DO NOTHING", user.id, msg.sender),
        query("DELETE FROM msgs WHERE id=$1", msg.id),
      ]);
    } else if (method === "POST" && action === "seen") await query("UPDATE msgs SET seen=1 WHERE id=$1", msg.id).run();
    else if (method === "POST" && action === "fav") await query("UPDATE msgs SET fav=1-COALESCE(fav,0) WHERE id=$1", msg.id).run();
    else if (method === "POST" && action === "arch") await query("UPDATE msgs SET arch=1-COALESCE(arch,0) WHERE id=$1", msg.id).run();
    return json({ ok: 1 });
  }

  if (kind === "ranking" && method === "GET") {
    if (!Object.hasOwn(RANGES, arg)) throw new Fail("Introuvable", 404);
    const rows = await ranking(arg);
    return json({ rows: rows.slice(0, 50).map((r, i) => ({ pos: i + 1, pseudo: r.pseudo, msgs: r.msgs, days: r.days, score: r.score, me: r.id === user.id })) });
  }
  if (path === "me") {
    const [rows, favs] = await Promise.all([ranking("all"), query("SELECT COUNT(*) n FROM msgs WHERE uid=$1 AND fav=1", user.id).one()]);
    const i = rows.findIndex(r => r.id === user.id);
    return json({ pos: i < 0 ? null : i + 1, score: i < 0 ? 0 : rows[i].score, favs: +favs.n });
  }
  if (path === "ranked" && method === "POST") {
    await query("UPDATE users SET ranked=$1 WHERE id=$2", body.ranked ? 1 : 0, user.id).run();
    return json({ ok: 1 });
  }

  if (path === "prompt" && method === "POST") {
    const prompt = str(body.prompt, 0, 80).replace(/[\u0000-\u001f]/g, " ");
    if (BANNED.some(w => prompt.toLowerCase().includes(w))) throw new Fail("Ce texte contient un mot interdit.");
    await query("UPDATE users SET prompt=$1 WHERE id=$2", prompt, user.id).run();
    return json({ ok: 1 });
  }
  if (path === "settings" && method === "POST") {
    await query("UPDATE users SET open=$1, words=$2 WHERE id=$3", body.open ? 1 : 0, str(body.words, 0, 300), user.id).run();
    return json({ ok: 1 });
  }
  if (path === "recovery" && method === "POST") {
    await limit("recgen" + user.id, 5, 900);
    if (!same(await pbkdf(str(body.password, 10, 128), user.salt), user.hash)) throw new Fail("Mot de passe incorrect.");
    const recovery = newCode();
    await query("UPDATE users SET rec=$1 WHERE id=$2", await hmac("rec:" + normCode(recovery), env.APP_SECRET), user.id).run();
    return json({ ok: 1, recovery });
  }
  if (path === "password" && method === "POST") {
    await limit("pw" + user.id, 5, 900);
    if (!same(await pbkdf(str(body.old, 10, 128), user.salt), user.hash)) throw new Fail("Ancien mot de passe incorrect.");
    const next = str(body.password, 10, 128);
    if (next.toLowerCase() === user.pseudo) throw new Fail("Le mot de passe ne doit pas être ton pseudo.");
    const salt = rand();
    await batch([
      query("UPDATE users SET hash=$1, salt=$2 WHERE id=$3", await pbkdf(next, salt), salt, user.id),
      query("DELETE FROM sessions WHERE uid=$1", user.id),
      query("DELETE FROM push WHERE uid=$1", user.id),
    ]);
    return logout();
  }

  if (path === "styles") {
    if (method === "GET") return json(await stylesOf(user.id));
    const name = str(body.name, 0, 30);
    if (method === "DELETE") await query("DELETE FROM styles WHERE uid=$1 AND name=$2", user.id, name).run();
    else {
      const n = await query("SELECT COUNT(*) n FROM styles WHERE uid=$1 AND name<>'' AND name<>$2", user.id, name).one();
      if (name && +n.n >= 12) throw new Fail("12 presets maximum.");
      await query("INSERT INTO styles(uid,name,data,at) VALUES($1,$2,$3,$4) ON CONFLICT(uid,name) DO UPDATE SET data=$3, at=$4", user.id, name, JSON.stringify(cleanStyle(body.data)), now()).run();
    }
    return json({ ok: 1 });
  }

  if (path === "export") return json({ pseudo: user.pseudo, styles: await stylesOf(user.id), messages: await query("SELECT text,at FROM msgs WHERE uid=$1 ORDER BY id", user.id).all() });
  if (path === "account" && method === "DELETE") {
    await limit("del" + user.id, 5, 900);
    if (!same(await pbkdf(str(body.password, 10, 128), user.salt), user.hash)) throw new Fail("Mot de passe incorrect.");
    await query("DELETE FROM users WHERE id=$1", user.id).run();
    return logout();
  }
  throw new Fail("Introuvable", 404);
}

async function handle(req) {
  const env = process.env, path = new URL(req.url, "http://x").searchParams.get("p") || "";
  try {
    const missing = ["APP_SECRET", "DATABASE_URL", "TURNSTILE_SECRET"].filter(k => !env[k]);
    if (missing.length) throw new Fail("Configuration manquante sur Vercel : " + missing.join(", "), 500);
    sql ||= neon(env.DATABASE_URL);
    schema ||= ensureSchema();
    await schema;

    if (path === "cron") {
      if (!env.CRON_SECRET || !same(req.headers.get("authorization") || "", "Bearer " + env.CRON_SECRET)) return json({ error: "Refusé" }, 401);
      const t = now();
      await batch([
        query("DELETE FROM sessions WHERE exp<$1", t),
        query("DELETE FROM rate WHERE reset<$1", t),
        query("DELETE FROM msgs WHERE at<$1", t - 365 * DAY),
        query("DELETE FROM reports WHERE at<$1", t - 180 * DAY),
      ]);
      return json({ ok: 1 });
    }
    return await api(req, env, path);
  } catch (e) {
    if (!e.status) console.error(e);
    return json({ error: e.status ? e.message : "Erreur serveur" + (e.code ? " (code " + e.code + ")" : "") }, e.status || 500);
  }
}
export const GET = handle, POST = handle, DELETE = handle;