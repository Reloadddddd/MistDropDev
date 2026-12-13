/*
 * Migration unique : remet en clair les anciens messages et signalements chiffrés.
 *
 * 1. Garde temporairement ton ancien dossier lib/ (le fichier lib/crypt.js) à la racine du projet.
 * 2. Vérifie d'abord ce qui sera changé :  npm run decrypt-old
 * 3. Applique la migration :               npm run decrypt-old -- --apply
 * 4. Supprime ensuite le dossier lib/ et ce fichier, puis la clé de chiffrement de ton .env et de Vercel.
 */
import { neon } from "@neondatabase/serverless";
import { open } from "../lib/crypt.js";

if (!process.env.DATABASE_URL) throw new Error("Ajoute DATABASE_URL dans le fichier .env");
const sql = neon(process.env.DATABASE_URL), apply = process.argv.includes("--apply");

async function migrate(table, prefix) {
  let last = 0, changed = 0, kept = 0;
  for (;;) {
    const rows = await sql.query(`SELECT id, uid, text FROM ${table} WHERE id > $1 ORDER BY id LIMIT 200`, [last]);
    if (!rows.length) break;
    for (const r of rows) {
      last = r.id;
      let plain = null;
      try { plain = await open(r.text, prefix + r.uid); } catch { /* déjà en clair ou illisible */ }
      if (typeof plain === "string" && plain !== r.text) {
        changed++;
        if (apply) await sql.query(`UPDATE ${table} SET text = $1 WHERE id = $2`, [plain, r.id]);
      } else kept++;
    }
  }
  console.log(`${table} : ${changed} ${apply ? "remis en clair" : "à remettre en clair"}, ${kept} laissés tels quels.`);
}

await migrate("msgs", "msg:");
await migrate("reports", "rep:");
console.log(apply ? "Migration terminée." : "Simulation terminée : relance avec  npm run decrypt-old -- --apply");
