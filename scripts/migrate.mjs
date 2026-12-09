import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
const sql = neon(process.env.DATABASE_URL);
const stmts = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8").split(/;\s*\n/).map(s => s.trim()).filter(Boolean);
for (const s of stmts) { await sql.query(s); }
const t = await sql.query("select table_name from information_schema.tables where table_schema='public' order by 1");
console.log(t.map(r => r.table_name).join(", "));
