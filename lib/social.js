import { seal, openRows } from "./crypt.js";

/* Classement et messagerie privée. Renvoie undefined si la route ne nous concerne pas. */
export async function social({ path, method, body, user, query, limit, json, Fail, now, BANNED, pbkdf }) {
  const [kind, arg, extra] = path.split("/");

  if (kind === "ranking") {
    const unit = { week: "week", month: "month" }[arg];
    const since = unit ? +(await query(`SELECT EXTRACT(EPOCH FROM date_trunc('${unit}', now() AT TIME ZONE 'Europe/Paris') AT TIME ZONE 'Europe/Paris')::int t`).one()).t : 0;
    // 1 point par expéditeur et par jour : s'envoyer 50 messages ne sert à rien
    const rows = await query(`
      WITH s AS (SELECT uid, COUNT(*)::int msgs, COUNT(DISTINCT sender || ':' || (at/86400))::int uniq, COUNT(DISTINCT at/86400)::int days FROM rcv WHERE at>=$1 GROUP BY uid),
      r AS (SELECT u.id, u.pseudo, u.avatar, s.msgs, s.days, s.uniq*10+s.days*15 score, RANK() OVER (ORDER BY s.uniq*10+s.days*15 DESC)::int pos FROM s JOIN users u ON u.id=s.uid WHERE u.ranked=1)
      SELECT * FROM r WHERE pos<=50 OR id=$2 ORDER BY pos, pseudo LIMIT 60`, since, user.id).all();
    return json({ ranked: !!user.ranked, rows: rows.map(({ id, ...r }) => ({ ...r, me: id === user.id })) });
  }
  if (path === "social" && method === "POST") {
    await query("UPDATE users SET ranked=COALESCE($1,ranked), dm=COALESCE($2,dm) WHERE id=$3",
      typeof body.ranked === "boolean" ? +body.ranked : null, typeof body.dm === "boolean" ? +body.dm : null, user.id).run();
    return json({ ok: 1 });
  }
  if (path === "chats") {
    const list = await query(`
      SELECT * FROM (SELECT DISTINCT ON (p.id) p.id, p.pseudo, p.avatar, d.a, d.b, d.text, d.at, (d.a=$1) mine,
        (SELECT COUNT(*)::int FROM dms x WHERE x.a=p.id AND x.b=$1 AND x.seen=0) unread
        FROM dms d JOIN users p ON p.id = CASE WHEN d.a=$1 THEN d.b ELSE d.a END
        WHERE d.a=$1 OR d.b=$1 ORDER BY p.id, d.id DESC) c ORDER BY at DESC`, user.id).all();
    return json((await openRows(list, r => `dm:${r.a}:${r.b}`)).map(({ a, b, id, ...r }) => r));
  }
  if (path === "chatsearch" && method === "POST") {
    const q = String(body.q || "").trim().slice(0, 60);
    if (q.length < 2) return json([]);
    await limit("search" + user.id, 30, 60);
    // les textes sont chiffrés : on déchiffre puis on cherche (2000 derniers messages)
    const all = await query(`
      SELECT p.pseudo, d.a, d.b, d.text, d.at, (d.a=$1) mine FROM dms d JOIN users p ON p.id = CASE WHEN d.a=$1 THEN d.b ELSE d.a END
      WHERE d.a=$1 OR d.b=$1 ORDER BY d.id DESC LIMIT 2000`, user.id).all();
    return json((await openRows(all, r => `dm:${r.a}:${r.b}`)).filter(r => r.text.toLowerCase().includes(q.toLowerCase())).slice(0, 40).map(({ a, b, ...r }) => r));
  }
  if (path === "me") {
    const s = await query(`WITH s AS (SELECT uid, COUNT(DISTINCT sender || ':' || (at/86400))::int*10 + COUNT(DISTINCT at/86400)::int*15 score, COUNT(DISTINCT at/86400)::int days FROM rcv GROUP BY uid)
      SELECT COALESCE(s.score,0) score, COALESCE(s.days,0) days,
        CASE WHEN u.ranked=1 AND s.score>0 THEN 1+(SELECT COUNT(*)::int FROM s o JOIN users x ON x.id=o.uid WHERE x.ranked=1 AND o.score>s.score) END pos,
        u.created, (SELECT COUNT(*)::int FROM dms WHERE a=u.id) sent, (SELECT COUNT(*)::int FROM msgs WHERE uid=u.id AND fav=1) favs
      FROM users u LEFT JOIN s ON s.uid=u.id WHERE u.id=$1`, user.id).one();
    return json(s);
  }
  if (path === "profile" && method === "POST") {
    await limit("profile" + user.id, 15, 900);
    const pseudo = String(body.pseudo || "").trim().toLowerCase(), name = String(body.name || "").trim(), bio = String(body.bio || "").trim(), avatar = String(body.avatar || "");
    if (!/^[a-z0-9_]{3,20}$/.test(pseudo)) throw new Fail("Pseudo : 3 à 20 lettres, chiffres ou _.");
    if (name.length > 30 || bio.length > 160) throw new Fail("Nom ou bio trop long.");
    if (BANNED.some(w => `${pseudo} ${name} ${bio}`.toLowerCase().includes(w))) throw new Fail("Ce texte contient un mot interdit.");
    if (avatar && (avatar.length > 40000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(avatar))) throw new Fail("Image refusée.");
    if (pseudo !== user.pseudo) {
      await limit("rename" + user.id, 5, 900);
      if (await pbkdf(String(body.password || ""), user.salt) !== user.hash) throw new Fail("Mot de passe incorrect.");
      if (await query("SELECT 1 FROM users WHERE pseudo=$1 UNION SELECT 1 FROM old_pseudos WHERE pseudo=$1 AND uid<>$2", pseudo, user.id).one()) throw new Fail("Ce pseudo est déjà pris.");
    }
    if (pseudo !== user.pseudo) await query("INSERT INTO old_pseudos VALUES($1,$2) ON CONFLICT DO NOTHING", user.pseudo, user.id).run();
    await query("UPDATE users SET pseudo=$1, name=$2, bio=$3, avatar=$4 WHERE id=$5", pseudo, name, bio, avatar, user.id).run();
    return json({ ok: 1 });
  }
  if (kind !== "chat") return;

  const peer = await query("SELECT id,pseudo,dm,words FROM users WHERE pseudo=$1", (arg || "").toLowerCase()).one();
  if (!peer || peer.id === user.id) throw new Fail("Utilisateur introuvable.", 404);
  const mine = !!await query("SELECT 1 FROM dm_blocks WHERE uid=$1 AND peer=$2", user.id, peer.id).one();

  if (method === "POST" && extra === "block") {
    await query(mine ? "DELETE FROM dm_blocks WHERE uid=$1 AND peer=$2" : "INSERT INTO dm_blocks VALUES($1,$2) ON CONFLICT DO NOTHING", user.id, peer.id).run();
    return json({ ok: 1 });
  }
  if (method === "POST" && extra === "report") {
    await limit("report" + user.id, 5, 900);
    const last = await query("SELECT a,b,text FROM dms WHERE a=$1 AND b=$2 ORDER BY id DESC LIMIT 10", peer.id, user.id).all();
    if (!last.length) throw new Fail("Aucun message à signaler.");
    await query("INSERT INTO reports(uid,text,sender,at) VALUES($1,$2,$3,$4)", user.id, await seal((await openRows(last, r => `dm:${r.a}:${r.b}`)).map(m => m.text).join("\n"), "rep:" + user.id), `user:${peer.id}:${peer.pseudo}`, now()).run();
    await query("INSERT INTO dm_blocks VALUES($1,$2) ON CONFLICT DO NOTHING", user.id, peer.id).run();
    return json({ ok: 1 });
  }
  if (method === "POST") {
    await limit("dm" + user.id, 30, 60);
    const text = String(body.text || "").trim();
    if (!text || text.length > 500) throw new Fail("Il faut entre 1 et 500 caractères.");
    const words = [...BANNED, ...peer.words.split(",").map(w => w.trim().toLowerCase()).filter(Boolean)];
    if (words.some(w => text.toLowerCase().includes(w))) throw new Fail("Ce message contient un mot interdit.");
    if (mine) throw new Fail("Débloque cette personne pour lui écrire.", 403);
    const closed = !peer.dm || await query("SELECT 1 FROM dm_blocks WHERE uid=$1 AND peer=$2", peer.id, user.id).one();
    if (closed) throw new Fail("Cette personne n’accepte pas tes messages.", 403);
    await query("INSERT INTO dms(a,b,text,at) VALUES($1,$2,$3,$4)", user.id, peer.id, await seal(text, `dm:${user.id}:${peer.id}`), now()).run();
    return json({ ok: 1 });
  }
  await query("UPDATE dms SET seen=1 WHERE a=$1 AND b=$2 AND seen=0", peer.id, user.id).run();
  const rows = await query("SELECT id,a,b,text,at,(a=$1) mine FROM dms WHERE ((a=$1 AND b=$2) OR (a=$2 AND b=$1)) AND ($3=0 OR id<$3) ORDER BY id DESC LIMIT 50",
    user.id, peer.id, Math.min(parseInt(extra, 10) || 0, 2147483647)).all();
  return json({ blocked: mine, rows: (await openRows(rows.reverse(), r => `dm:${r.a}:${r.b}`)).map(({ a, b, ...r }) => r) });
}
