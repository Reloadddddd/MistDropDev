/*
 * Chiffre tous les messages et signalements de la base qui ne le sont pas encore (format enc2).
 * Les anciens messages « enc1: » sont d'abord déchiffrés avec ton ancien fichier,
 * à garder sous le nom lib/crypt-old.js le temps de la migration.
 *
 *   npm run encrypt             simulation : montre ce qui sera changé
 *   npm run encrypt -- --apply  applique
 */
import { neon } from "@neondatabase/serverless";
import { seal, open } from "../lib/crypt.js";

if (!process.env.DATABASE_URL) throw new Error("Ajoute DATABASE_URL dans le fichier .env");
const sql = neon(process.env.DATABASE_URL), apply = process.argv.includes("--apply");

async function migrate(table, aad) {
  let last = 0, done = 0, skip = 0, lost = 0;
  for (;;) {
    const rows = await sql.query(`SELECT id, uid, text FROM ${table} WHERE id > $1 ORDER BY id LIMIT 200`, [last]);
    if (!rows.length) break;
    for (const r of rows) {
      last = r.id;
      if (r.text.startsWith("enc2:")) { skip++; continue; }
      const plain = await open(r.text, aad + r.uid);
      if (plain === "Message illisible") { lost++; continue; }
      done++;
      if (apply) await sql.query(`UPDATE ${table} SET text = $1 WHERE id = $2`, [await seal(plain, aad + r.uid), r.id]);
    }
  }
  console.log(`${table} : ${done} ${apply ? "chiffrés" : "à chiffrer"}, ${skip} déjà chiffrés, ${lost} illisibles (ancienne clé introuvable).`);
}

await migrate("msgs", "msg:");
await migrate("reports", "rep:");
console.log(apply ? "Terminé." : "Simulation terminée : relance avec  npm run encrypt -- --apply");
