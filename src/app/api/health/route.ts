import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Diagnostik deploy — tidak mendedahkan nilai rahsia. */
export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  let parsed: { host?: string; port?: string; user?: string; placeholderPassword?: boolean } = {};
  try {
    const u = new URL(url);
    parsed = { host: u.hostname, port: u.port, user: u.username, placeholderPassword: /YOUR-PASSWORD|\[|\]/i.test(decodeURIComponent(u.password)) };
  } catch {}

  const hints: string[] = [];
  const env = {
    DATABASE_URL: !!url,
    AUTH_SECRET: !!process.env.AUTH_SECRET,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? null,
    BILLPLZ_API_KEY: !!process.env.BILLPLZ_API_KEY,
    BILLPLZ_COLLECTION_ID: !!process.env.BILLPLZ_COLLECTION_ID,
    BILLPLZ_X_SIGNATURE_KEY: !!process.env.BILLPLZ_X_SIGNATURE_KEY,
    BILLPLZ_SANDBOX: process.env.BILLPLZ_SANDBOX ?? null,
    PAYMENT_MOCK: process.env.PAYMENT_MOCK ?? null,
  };
  if (!url) hints.push("DATABASE_URL tidak ditetapkan di Vercel (Settings > Environment Variables), kemudian Redeploy.");
  if (parsed.host?.startsWith("db.") && parsed.host.endsWith(".supabase.co"))
    hints.push("Anda guna Direct connection (db.xxx.supabase.co) — tidak boleh dicapai dari Vercel. Guna 'Transaction pooler' (…pooler.supabase.com:6543).");
  if (parsed.placeholderPassword) hints.push("Gantikan [YOUR-PASSWORD] dalam DATABASE_URL dengan kata laluan sebenar (tanpa kurungan).");
  if (!env.AUTH_SECRET) hints.push("AUTH_SECRET belum ditetapkan — admin tidak akan berfungsi.");

  let db: { ok: boolean; error?: string; code?: string; roomTypes?: number; admins?: number } = { ok: false };
  if (url) {
    try {
      const [r] = await sql<{ rt: number; ad: number }[]>`
        select (select count(*)::int from room_types) rt, (select count(*)::int from admins) ad`;
      db = { ok: true, roomTypes: r.rt, admins: r.ad };
      if (r.rt === 0) hints.push("Jadual wujud tetapi kosong — jalankan supabase/seed.sql.");
      if (r.ad === 0) hints.push("Belum ada akaun admin — jalankan npm run admin:create.");
    } catch (e) {
      const err = e as { code?: string; message?: string };
      db = { ok: false, code: err.code, error: (err.message ?? String(e)).replace(/postgres(ql)?:\/\/[^\s]+/g, "<url>") };
      if (err.code === "42P01") hints.push("Jadual tiada — jalankan supabase/schema.sql kemudian seed.sql dalam Supabase SQL Editor.");
      if (err.code === "28P01") hints.push("Kata laluan database salah. Jika ada aksara khas (@ # / ?), encode atau reset kata laluan DB di Supabase.");
      if (err.code === "ENOTFOUND" || err.code === "ETIMEDOUT" || err.code === "ECONNREFUSED") hints.push("Host database tidak dapat dicapai — semak URL (guna Transaction pooler, port 6543).");
      if (/Tenant or user not found/i.test(err.message ?? "")) hints.push("Username pooler salah — mesti dalam format postgres.<project-ref>.");
    }
  }
  return NextResponse.json({ ok: db.ok && env.AUTH_SECRET, env, database: { ...db, host: parsed.host, port: parsed.port, user: parsed.user }, hints },
    { status: db.ok ? 200 : 500, headers: { "Cache-Control": "no-store" } });
}
