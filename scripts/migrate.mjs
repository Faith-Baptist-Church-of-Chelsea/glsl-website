// Creates the tracker tables. Run once per database:
//   node --env-file=.env.local scripts/migrate.mjs
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Run `vercel env pull` first.");
  process.exit(1);
}
const sql = neon(url);
const statements = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8")
  .replace(/--.*$/gm, "")
  .split(";")
  .map((s) => s.trim())
  .filter(Boolean);
for (const s of statements) await sql.query(s);
const [cfg] = await sql.query("select year, goal from tracker_config");
const [{ n }] = await sql.query("select count(*)::int as n from tracker_events");
console.log(`ok: ${statements.length} statements. config=${JSON.stringify(cfg)} events=${n}`);
