import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("Ajoute DATABASE_URL dans le fichier .env");
const sql = neon(process.env.DATABASE_URL);

const rows = await sql.query(
  "SELECT r.id, u.pseudo AS destinataire, r.text, r.at FROM reports r LEFT JOIN users u ON u.id = r.uid ORDER BY r.id DESC LIMIT 50");
if (!rows.length) console.log("Aucun signalement.");
for (const r of rows) console.log(`#${r.id} · @${r.destinataire ?? "?"} · ${new Date(r.at * 1000).toLocaleString("fr-FR")}\n  ${r.text}\n`);
