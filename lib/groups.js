/* Amis et groupes */
import { seal, openRows } from "./crypt.js";
const MAX = 200;

export async function groups({ path, method, body, user, query, limit, json, Fail, now, BANNED }) {
  const [kind, id, action] = path.split("/"), me = user.id;
  const clean = v => String(v || "").trim();
  const forbidden = t => BANNED.some(w => t.toLowerCase().includes(w));
  const byPseudo = async p => await query("SELECT id,pseudo FROM users WHERE pseudo=$1", clean(p).toLowerCase()).one();

  if (kind === "friends") {
    if (method === "GET") {
      const rows = await query("SELECT u.pseudo,u.name,u.avatar,f.ok,(f.a=$1) sent FROM friends f JOIN users u ON u.id = CASE WHEN f.a=$1 THEN f.b ELSE f.a END WHERE f.a=$1 OR f.b=$1 ORDER BY u.pseudo", me).all();
      return json({ friends: rows.filter(r => r.ok), incoming: rows.filter(r => !r.ok && !r.sent), outgoing: rows.filter(r => !r.ok && r.sent) });
    }
    await limit("friend" + me, 40, 600);
    const p = await byPseudo(id);
    if (!p || p.id === me) throw new Fail("Utilisateur introuvable.", 404);
    if (action === "remove") await query("DELETE FROM friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)", me, p.id).run();
    else if (action === "accept") await query("UPDATE friends SET ok=1 WHERE a=$1 AND b=$2", p.id, me).run();
    else if (!await query("SELECT 1 FROM dm_blocks WHERE (uid=$1 AND peer=$2) OR (uid=$2 AND peer=$1)", me, p.id).one()) {
      if (await query("SELECT 1 FROM friends WHERE a=$1 AND b=$2", p.id, me).one()) await query("UPDATE friends SET ok=1 WHERE a=$1 AND b=$2", p.id, me).run();
      else await query("INSERT INTO friends(a,b) VALUES($1,$2) ON CONFLICT DO NOTHING", me, p.id).run();
    }
    return json({ ok: 1 });
  }

  const info = () => {
    const name = clean(body.name), logo = clean(body.logo);
    if (name.length < 2 || name.length > 40 || forbidden(name)) throw new Fail("Nom de groupe : 2 à 40 caractères, sans mot interdit.");
    if (logo && (logo.length > 40000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(logo))) throw new Fail("Image refusée.");
    return [name, logo];
  };
  // on ne peut ajouter que ses amis
  const add = async (gid, list) => {
    for (const pseudo of (Array.isArray(list) ? list : []).slice(0, MAX)) {
      const p = await byPseudo(pseudo);
      if (!p || !await query("SELECT 1 FROM friends WHERE ok=1 AND ((a=$1 AND b=$2) OR (a=$2 AND b=$1))", me, p.id).one()) continue;
      if ((await query("SELECT COUNT(*)::int n FROM gm WHERE gid=$1", gid).one()).n >= MAX) throw new Fail(`${MAX} membres maximum.`);
      await query("INSERT INTO gm(gid,uid,joined) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", gid, p.id, now()).run();
    }
  };

  if (kind === "groups") {
    if (method === "GET") return json(await query(`SELECT g.id,g.name,g.logo,(SELECT COUNT(*)::int FROM gm x WHERE x.gid=g.id) members,
      (SELECT COUNT(*)::int FROM gmsgs x WHERE x.gid=g.id AND x.id>m.seen AND x.uid<>$1 AND x.at>=m.joined) unread
      FROM gm m JOIN grps g ON g.id=m.gid WHERE m.uid=$1 ORDER BY (SELECT MAX(id) FROM gmsgs x WHERE x.gid=g.id) DESC NULLS LAST, g.id DESC`, me).all());
    await limit("newgroup" + me, 5, 3600);
    const [name, logo] = info();
    const g = await query("INSERT INTO grps(name,logo,owner,at) VALUES($1,$2,$3,$4) RETURNING id", name, logo, me, now()).one();
    await query("INSERT INTO gm(gid,uid,admin,joined) VALUES($1,$2,1,$3)", g.id, me, now()).run();
    await add(g.id, body.members);
    return json({ id: g.id });
  }
  if (kind !== "group") return;

  const gid = Math.min(parseInt(id, 10) || 0, 2147483647);
  const g = await query("SELECT g.*, m.admin, m.joined FROM grps g JOIN gm m ON m.gid=g.id AND m.uid=$2 WHERE g.id=$1", gid, me).one();
  if (!g) throw new Fail("Groupe introuvable.", 404);       // non-membre : rien n'est révélé
  const chief = g.owner === me, staff = chief || !!g.admin;
  const need = c => { if (!c) throw new Fail("Réservé au chef ou aux admins.", 403); };

  if (method === "GET" && action === "members")
    return json(await query("SELECT u.pseudo,u.name,u.avatar,m.admin,(u.id=$2) chief FROM gm m JOIN users u ON u.id=m.uid WHERE m.gid=$1 ORDER BY chief DESC, m.admin DESC, u.pseudo", gid, g.owner).all());
  if (method === "GET") {
    const rows = await query("SELECT x.id,x.uid,x.text,x.at,(x.uid=$2) mine,u.pseudo FROM gmsgs x JOIN users u ON u.id=x.uid WHERE x.gid=$1 AND x.at>=$3 ORDER BY x.id DESC LIMIT 100", gid, me, g.joined).all();
    if (rows[0]) await query("UPDATE gm SET seen=$1 WHERE gid=$2 AND uid=$3", rows[0].id, gid, me).run();
    return json({ name: g.name, logo: g.logo, chief, staff, rows: (await openRows(rows.reverse(), r => `g:${gid}:${r.uid}`)).map(({ uid, ...r }) => r) });
  }
  if (!action) {
    await limit("gmsg" + me, 30, 60);
    const text = clean(body.text);
    if (!text || text.length > 500 || forbidden(text)) throw new Fail("Message vide, trop long ou interdit.");
    await query("INSERT INTO gmsgs(gid,uid,text,at) VALUES($1,$2,$3,$4)", gid, me, await seal(text, `g:${gid}:${me}`), now()).run();
  } else if (action === "edit") {
    need(staff); const [name, logo] = info();
    await query("UPDATE grps SET name=$1, logo=$2 WHERE id=$3", name, logo, gid).run();
  } else if (action === "add") { need(staff); await add(gid, body.members); }
  else if (action === "kick" || action === "admin") {
    const p = await byPseudo(body.pseudo);
    need(action === "admin" ? chief : staff);
    if (!p || p.id === g.owner || p.id === me) throw new Fail("Action impossible sur ce membre.");
    if (action === "admin") await query("UPDATE gm SET admin=1-admin WHERE gid=$1 AND uid=$2", gid, p.id).run();
    else await query("DELETE FROM gm WHERE gid=$1 AND uid=$2 AND (admin=0 OR $3)", gid, p.id, chief).run();
  } else if (action === "leave") {
    await query("DELETE FROM gm WHERE gid=$1 AND uid=$2", gid, me).run();
    if (chief) await query("UPDATE grps SET owner=(SELECT uid FROM gm WHERE gid=$1 ORDER BY admin DESC, joined LIMIT 1) WHERE id=$1", gid).run();
    await query("DELETE FROM grps WHERE id=$1 AND owner IS NULL", gid).run();
  } else if (action === "delete") { need(chief); await query("DELETE FROM grps WHERE id=$1", gid).run(); }
  else if (action === "report") {
    await limit("report" + me, 5, 900);
    const last = await query("SELECT uid,text FROM gmsgs WHERE gid=$1 AND at>=$2 ORDER BY id DESC LIMIT 20", gid, g.joined).all();
    const copy = (await openRows(last, r => `g:${gid}:${r.uid}`)).map(r => r.uid + ": " + r.text).join("\n");
    await query("INSERT INTO reports(uid,text,sender,at) VALUES($1,$2,$3,$4)", me, await seal(`Groupe ${gid} ${g.name}\n${copy}`, "rep:" + me), "user:groupe:" + gid, now()).run();
  } else throw new Fail("Introuvable", 404);
  return json({ ok: 1 });
}
