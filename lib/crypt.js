/* Chiffrement AES-256-GCM des messages dans la base. La clé n'est jamais dans la base.
   Elle vient de MSG_KEY si elle existe, sinon de APP_SECRET. */
/* */
const te = new TextEncoder(), td = new TextDecoder();
let key;
const getKey = async () => {
  const secret = process.env.MSG_KEY || (process.env.APP_SECRET && "msg|" + process.env.APP_SECRET);
  if (!secret) throw new Error("APP_SECRET manquante");
  return key ||= await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", te.encode(secret)), "AES-GCM", false, ["encrypt", "decrypt"]);
};
export async function seal(text, ctx) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: te.encode(ctx) }, await getKey(), te.encode(text));
  return "enc1:" + Buffer.concat([iv, new Uint8Array(ct)]).toString("base64");
}
export async function open(value, ctx) {
  if (!value.startsWith("enc1:")) return value;           // ancien message pas encore chiffré
  const b = Buffer.from(value.slice(5), "base64"), k = await getKey();
  try { return td.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.subarray(0, 12), additionalData: te.encode(ctx) }, k, b.subarray(12))); }
  catch { return "[message illisible]"; }
}
export const openRows = (rows, ctx) => Promise.all(rows.map(async r => ({ ...r, text: await open(r.text, ctx(r)) })));

/* Chiffre les anciens messages encore en clair (appelé par le cron, 500 par table et par passage) */
export async function sealOld(sql) {
  let total = 0;
  for (const [table, cols, ctx] of [["msgs", "uid", r => "msg:" + r.uid], ["reports", "uid", r => "rep:" + r.uid], ["dms", "a,b", r => `dm:${r.a}:${r.b}`]]) {
    const rows = await sql.query(`SELECT id,text,${cols} FROM ${table} WHERE text NOT LIKE 'enc1:%' LIMIT 500`);
    for (const r of rows) await sql.query(`UPDATE ${table} SET text=$1 WHERE id=$2`, [await seal(r.text, ctx(r)), r.id]);
    total += rows.length;
  }
  return total;
}
