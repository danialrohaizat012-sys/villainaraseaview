// Cipta / kemas kini akaun admin.  Guna: npm run admin:create -- email@x.com "Nama" katalaluan
import postgres from "postgres";
import bcrypt from "bcryptjs";
import { loadEnv } from "./env.mjs";

loadEnv();
const [email, name, password] = process.argv.slice(2);
if (!email || !name || !password || password.length < 8) {
  console.error('Guna: npm run admin:create -- <email> "<nama>" <katalaluan min 8 aksara>');
  process.exit(1);
}
const sql = postgres(process.env.DATABASE_URL, { prepare: false });
const hash = await bcrypt.hash(password, 10);
await sql`insert into admins (email, name, password_hash) values (${email.toLowerCase()}, ${name}, ${hash})
          on conflict (email) do update set name = excluded.name, password_hash = excluded.password_hash`;
console.log("✓ Admin disimpan:", email);
await sql.end();
