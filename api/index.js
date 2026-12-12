import { neon } from "@neondatabase/serverless";

let sql, ready;
const SCHEMA = [
 "CREATE TABLE IF NOT EXISTS users(id SERIAL PRIMARY KEY, pseudo TEXT UNIQUE NOT NULL, hash TEXT NOT NULL, salt TEXT NOT NULL, prompt TEXT DEFAULT 'Envoie-moi un message anonyme', open INTEGER DEFAULT 1, words TEXT DEFAULT '')",
 "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid INTEGER NOT NULL, exp INTEGER NOT NULL)",
 "CREATE TABLE IF NOT EXISTS msgs(id SERIAL PRIMARY KEY, uid INTEGER NOT NULL, text TEXT NOT NULL, sender TEXT NOT NULL, at INTEGER NOT NULL)",
 "CREATE TABLE IF NOT EXISTS blocks(uid INTEGER, sender TEXT, PRIMARY KEY(uid,sender))",
 "CREATE TABLE IF NOT EXISTS reports(id SERIAL PRIMARY KEY, uid INTEGER, text TEXT, sender TEXT, at INTEGER)",
 "CREATE TABLE IF NOT EXISTS rate(k TEXT PRIMARY KEY, n INTEGER, reset INTEGER)"
];
const initDb = async () => { for (const q of [...SCHEMA, ...["fav", "arch", "seen"].map(c => `ALTER TABLE msgs ADD COLUMN IF NOT EXISTS ${c} INTEGER DEFAULT 0`)]) await sql.query(q); };
const toPg = s => { let i = 0; return s.replace(/\?(\d*)/g, (_, n) => "$" + (n || ++i)); };
const DB = {
  prepare: s => ({ bind: (...a) => {
    const text = toPg(s);
    const all = async () => ({ results: await sql.query(text, a) });
    return { text, a, all, run: all, first: async () => (await sql.query(text, a))[0] || null };
  } }),
  batch: list => sql.transaction(list.map(x => sql.query(x.text, x.a)))
};
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const rand = () => hex(crypto.getRandomValues(new Uint8Array(32)));
const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const hmac = async (s, key) => hex(await crypto.subtle.sign("HMAC", await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]), enc.encode(s)));
const pbkdf = async (pw, salt) => hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 100000 }, await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveBits"]), 256));
const now = () => Math.floor(Date.now() / 1000);
const cookie = (k, v, age) => `${k}=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}`;
const json = (d, status = 200, c) => new Response(JSON.stringify(d), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...(c && { "Set-Cookie": c }) } });
class Fail extends Error { constructor(m, s = 400) { super(m); this.s = s; } }
const BANNED = ["suicide-toi", "tue-toi", "crève", "pute", "salope", "connard", "pédé", "nègre"];

async function limit(env, key, max, sec) {
  const t = now();
  const r = await env.DB.prepare("INSERT INTO rate VALUES(?1,1,?2) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN rate.reset<?3 THEN 1 ELSE rate.n+1 END, reset=CASE WHEN rate.reset<?3 THEN ?2 ELSE rate.reset END RETURNING n").bind(key, t + sec, t).first();
  if (r.n > max) throw new Fail("Trop de tentatives. Réessaie plus tard.", 429);
}

async function api(req, env, path) {
  const q = (s, ...a) => env.DB.prepare(s).bind(...a);
  const m = req.method;
  const jar = Object.fromEntries((req.headers.get("Cookie") || "").split("; ").map(c => c.split("=")));
  const ip = await hmac(req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local", env.APP_SECRET);
  if (m !== "GET" && (() => { try { return new URL(req.headers.get("Origin") || "").host; } catch {} })() !== req.headers.get("host")) throw new Fail("Origine refusée", 403);
  const [exp, sig] = (jar.g || "").split(".");
  const human = +exp > now() && sig === await hmac("gate" + exp + ip, env.APP_SECRET);
  const user = jar.s ? await q("SELECT u.* FROM sessions s JOIN users u ON u.id=s.uid WHERE s.token=? AND s.exp>?", await sha(jar.s), now()).first() : null;
  let b = {};
  if (m !== "GET") {
    const raw = await req.text();
    if (raw.length > 4000) throw new Fail("Requête trop grande", 413);
    try { b = JSON.parse(raw || "{}"); } catch { throw new Fail("Format invalide"); }
  }
  const str = (v, min, max) => { v = typeof v === "string" ? v.trim() : ""; if (v.length < min || v.length > max) throw new Fail(`Il faut entre ${min} et ${max} caractères.`); return v; };

  if (path === "config") { const unread = user ? +(await q("SELECT COUNT(*) n FROM msgs WHERE uid=? AND seen=0 AND arch=0", user.id).first()).n : 0; return json({ siteKey: env.TURNSTILE_SITE_KEY, human, user: user && { pseudo: user.pseudo, prompt: user.prompt, open: !!user.open, words: user.words, unread } }); }
  if (path === "gate" && m === "POST") {
    await limit(env, "gate" + ip, 20, 600);
    const f = new FormData();
    f.set("secret", env.TURNSTILE_SECRET); f.set("response", String(b.token));
    const r = await (await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f })).json();
    if (!r.success) throw new Fail("Vérification échouée", 403);
    const e = now() + 43200;
    return json({ ok: 1 }, 200, cookie("g", `${e}.${await hmac("gate" + e + ip, env.APP_SECRET)}`, 43200));
  }
  if (!human) throw new Fail("Vérification CAPTCHA requise. Recharge la page.", 403);
  await limit(env, "api" + ip, 120, 60);

  if ((path === "register" || path === "login") && m === "POST") {
    await limit(env, "auth" + ip, 10, 900);
    const pseudo = str(b.pseudo, 3, 20).toLowerCase(), pw = str(b.password, 10, 128);
    if (!/^[a-z0-9_]+$/.test(pseudo)) throw new Fail("Pseudo : lettres, chiffres et _ uniquement.");
    let u = await q("SELECT * FROM users WHERE pseudo=?", pseudo).first();
    if (path === "register") {
      if (b.age !== true) throw new Fail("Tu dois avoir 15 ans ou plus.");
      if (u) throw new Fail("Ce pseudo est déjà pris.");
      const salt = rand();
      u = await q("INSERT INTO users(pseudo,hash,salt) VALUES(?,?,?) RETURNING *", pseudo, await pbkdf(pw, salt), salt).first();
    } else {
      await limit(env, "login" + pseudo + ip, 5, 900);
      const h = await pbkdf(pw, u?.salt || "x");
      if (!u || h !== u.hash) throw new Fail("Pseudo ou mot de passe incorrect.", 401);
    }
    const t = rand();
    await q("INSERT INTO sessions VALUES(?,?,?)", await sha(t), u.id, now() + 604800).run();
    return json({ ok: 1 }, 200, cookie("s", t, 604800));
  }

  const [kind, arg, action] = path.split("/");
  if (kind === "user" || kind === "drop") {
    const u = await q("SELECT * FROM users WHERE pseudo=?", (arg || "").toLowerCase()).first();
    if (!u) throw new Fail("Ce profil n’existe pas.", 404);
    if (kind === "user") return json({ pseudo: u.pseudo, prompt: u.prompt, open: !!u.open });
    if (m !== "POST") throw new Fail("Introuvable", 404);
    await limit(env, "drop" + ip + u.id, 5, 300);
    const text = str(b.text, 1, 300), low = text.toLowerCase();
    if (!u.open) throw new Fail("Cette boîte est fermée.", 403);
    if ([...BANNED, ...u.words.split(",").map(w => w.trim().toLowerCase()).filter(Boolean)].some(w => low.includes(w))) throw new Fail("Ce message contient un mot interdit.");
    if (!await q("SELECT 1 FROM blocks WHERE uid=? AND sender=?", u.id, ip).first())
      await q("INSERT INTO msgs(uid,text,sender,at) VALUES(?,?,?,?)", u.id, text, ip, now()).run();
    return json({ ok: 1 });
  }

  if (!user) throw new Fail("Connecte-toi.", 401);
  const out = () => json({ ok: 1 }, 200, cookie("s", "", 0));
  if (path === "logout" && m === "POST") { await q("DELETE FROM sessions WHERE token=?", await sha(jar.s)).run(); return out(); }
  if (path === "inbox") return json((await q("SELECT id,text,at,fav,arch,seen FROM msgs WHERE uid=? ORDER BY id DESC LIMIT 200", user.id).all()).results);
  if (kind === "msg") {
    const msg = await q("SELECT * FROM msgs WHERE id=? AND uid=?", arg, user.id).first();
    if (!msg) throw new Fail("Message introuvable", 404);
    if (m === "POST" && action === "report") {
      await env.DB.batch([q("INSERT INTO reports(uid,text,sender,at) VALUES(?,?,?,?)", user.id, msg.text, msg.sender, now()), q("INSERT INTO blocks VALUES(?,?) ON CONFLICT DO NOTHING", user.id, msg.sender), q("DELETE FROM msgs WHERE id=?", msg.id)]);
    } else if (m === "DELETE") await q("DELETE FROM msgs WHERE id=?", msg.id).run();
    else if (m === "POST" && ["fav", "arch", "seen"].includes(action)) await q(`UPDATE msgs SET ${action}=${action === "seen" ? 1 : "1-COALESCE(" + action + ",0)"} WHERE id=?`, msg.id).run();
    return json({ ok: 1 });
  }
  if (path === "settings" && m === "POST") {
    await q("UPDATE users SET prompt=?,open=?,words=? WHERE id=?", str(b.prompt, 1, 80), b.open ? 1 : 0, str(b.words, 0, 300), user.id).run();
    return json({ ok: 1 });
  }
  if (path === "password" && m === "POST") {
    await limit(env, "pw" + user.id, 5, 900);
    if (await pbkdf(str(b.old, 10, 128), user.salt) !== user.hash) throw new Fail("Ancien mot de passe incorrect.");
    const salt = rand();
    await env.DB.batch([q("UPDATE users SET hash=?,salt=? WHERE id=?", await pbkdf(str(b.password, 10, 128), salt), salt, user.id), q("DELETE FROM sessions WHERE uid=?", user.id)]);
    return out();
  }
  if (path === "export") return json({ pseudo: user.pseudo, prompt: user.prompt, messages: (await q("SELECT text,at FROM msgs WHERE uid=?", user.id).all()).results });
  if (path === "account" && m === "DELETE") {
    await limit(env, "del" + user.id, 5, 900);
    if (await pbkdf(str(b.password, 10, 128), user.salt) !== user.hash) throw new Fail("Mot de passe incorrect.");
    await env.DB.batch(["msgs", "blocks", "sessions"].map(t => q(`DELETE FROM ${t} WHERE uid=?`, user.id)).concat(q("DELETE FROM users WHERE id=?", user.id)));
    return out();
  }
  throw new Fail("Introuvable", 404);
}

async function handle(req) {
  const env = { ...process.env, DB };
  const path = new URL(req.url, "http://x").searchParams.get("p") || "";
  try {
    if (!env.APP_SECRET || !env.DATABASE_URL || !env.TURNSTILE_SECRET) throw new Error("Variables .env manquantes");
    sql ||= neon(env.DATABASE_URL);
    await (ready ||= initDb().catch(e => { ready = null; throw e; }));
    if (path === "cron") {
      if (!env.CRON_SECRET || req.headers.get("authorization") !== "Bearer " + env.CRON_SECRET) return json({ error: "Refusé" }, 401);
      await DB.batch([DB.prepare("DELETE FROM sessions WHERE exp<?").bind(now()), DB.prepare("DELETE FROM rate WHERE reset<?").bind(now()), DB.prepare("DELETE FROM msgs WHERE at<?").bind(now() - 31536000)]);
      return json({ ok: 1 });
    }
    return await api(req, env, path);
  } catch (e) {
    if (!e.s) console.error(e);
    return json({ error: e.s ? e.message : "Erreur serveur" }, e.s || 500);
  }
}
export const GET = handle, POST = handle, DELETE = handle;
