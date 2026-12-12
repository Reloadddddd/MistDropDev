import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
if (!process.env.DATABASE_URL) throw new Error("Ajoute DATABASE_URL dans le fichier .env");
const sql = neon(process.env.DATABASE_URL);
for (const q of readFileSync("schema.sql", "utf8").split(";")) if (q.trim()) await sql.query(q);
console.log("Base MistDrop prête.");
