/* Chiffrement AES-256-GCM des messages dans la base. La clé (MSG_KEY) n'est jamais dans la base. */
const te = new TextEncoder(), td = new TextDecoder();
let key;
const getKey = async () => {
  if (!process.env.MSG_KEY || process.env.MSG_KEY.length < 32) throw new Error("MSG_KEY manquante ou trop courte");
  return key ||= await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", te.encode(process.env.MSG_KEY)), "AES-GCM", false, ["encrypt", "decrypt"]);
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
