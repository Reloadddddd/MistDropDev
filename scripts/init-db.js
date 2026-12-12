import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) throw new Error("Ajoute DATABASE_URL dans le fichier .env");
const sql = neon(process.env.DATABASE_URL);

for (const query of readFileSync("schema.sql", "utf8").split(";")) {
  if (query.trim()) await sql.query(query);
}
console.log("Base MistDrop prête.");
