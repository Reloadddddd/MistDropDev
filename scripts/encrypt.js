/* Chiffre les anciens messages. Peut être relancé sans risque. */
import { neon } from "@neondatabase/serverless";
import { seal } from "../lib/crypt.js";
const sql = neon(process.env.DATABASE_URL);
for (const [table, cols, ctx] of [["msgs", "uid", r => "msg:" + r.uid], ["reports", "uid", r => "rep:" + r.uid], ["dms", "a,b", r => `dm:${r.a}:${r.b}`]]) {
  const rows = await sql.query(`SELECT id,text,${cols} FROM ${table} WHERE text NOT LIKE 'enc1:%'`);
  for (const r of rows) await sql.query(`UPDATE ${table} SET text=$1 WHERE id=$2`, [await seal(r.text, ctx(r)), r.id]);
  console.log(table, rows.length, "chiffrés");
}
