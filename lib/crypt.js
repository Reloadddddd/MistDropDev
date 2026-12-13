/*
 * Chiffrement des messages dans la base (AES-256-GCM).
 * - La clé vient de la variable d'environnement MSG_KEY (n'importe quelle longue phrase secrète).
 * - Chaque texte a son propre IV aléatoire, et il est lié à son propriétaire (aad) :
 *   un message copié dans le compte d'un autre ne se déchiffre pas.
 * - Format stocké : "enc2:" + base64(IV + texte chiffré).
 */
const enc = new TextEncoder(), dec = new TextDecoder();
const PREFIX = "enc2:";

const toB64 = bytes => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const fromB64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));

let keyP;
const load = async () => {
  const secret = process.env.MSG_KEY;
  if (!secret || secret.length < 16) throw Object.assign(new Error("Configuration manquante sur Vercel : MSG_KEY (16 caractères minimum)"), { expose: true });
  const raw = await crypto.subtle.digest("SHA-256", enc.encode("mistdrop:messages:" + secret));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
};
const getKey = () => keyP ||= load().catch(e => { keyP = null; throw e; });   // en cas d'échec, on réessaie au prochain appel

/* texte en clair -> texte chiffré */
export async function seal(text, aad) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(aad) }, await getKey(), enc.encode(text)));
  const out = new Uint8Array(iv.length + ct.length); out.set(iv); out.set(ct, iv.length);
  return PREFIX + toB64(out);
}

/* texte chiffré -> texte en clair (un texte jamais chiffré est rendu tel quel) */
export async function open(value, aad) {
  if (typeof value !== "string") return "";
  if (value.startsWith("enc1:")) return legacy(value, aad);
  if (!value.startsWith(PREFIX)) return value;
  try {
    const raw = fromB64(value.slice(PREFIX.length));
    return dec.decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12), additionalData: enc.encode(aad) }, await getKey(), raw.slice(12)));
  } catch (e) {
    if (e.expose) throw e;
    return "Message illisible";
  }
}

/* ancien format « enc1: » : lisible seulement si l'ancien fichier est gardé sous le nom lib/crypt-old.js */
async function legacy(value, aad) {
  try { return await (await import("./crypt-old.js")).open(value, aad); } catch { return "Message illisible"; }
}

export const openRows = (rows, aadOf) => Promise.all(rows.map(async r => ({ ...r, text: await open(r.text, aadOf(r)) })));