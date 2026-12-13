/* Lire les signalements (modération) */
import { neon } from "@neondatabase/serverless";
import { open } from "../lib/crypt.js";
const sql = neon(process.env.DATABASE_URL);
for (const r of await sql.query("SELECT * FROM reports ORDER BY id DESC LIMIT 100"))
  console.log(new Date(r.at * 1000).toISOString(), r.sender.startsWith("user:") ? r.sender : "anonyme", "->", await open(r.text, "rep:" + r.uid));
