// Jalankan schema.sql + seed.sql pada DATABASE_URL.  Guna: npm run db:setup
import postgres from "postgres";
import { readFileSync } from "node:fs";
import { loadEnv } from "./env.mjs";

loadEnv();
const sql = postgres(process.env.DATABASE_URL, { prepare: false, onnotice: () => {} });
for (const f of ["supabase/schema.sql", "supabase/seed.sql"]) {
  await sql.unsafe(readFileSync(f, "utf8"));
  console.log("✓", f);
}
await sql.end();
