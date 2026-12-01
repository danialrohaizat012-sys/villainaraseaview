import postgres from "postgres";

type Sql = ReturnType<typeof postgres>;

declare global {
  // eslint-disable-next-line no-var
  var __sql: Sql | undefined;
}

function real(): Sql {
  if (globalThis.__sql) return globalThis.__sql;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL tidak ditetapkan");
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  globalThis.__sql = postgres(url, {
    ssl: local ? false : "require", // Supabase: sambungan disulitkan
    prepare: false, // wajib untuk Supabase transaction pooler (port 6543)
    max: process.env.VERCEL ? 3 : 5,
    idle_timeout: 20,
    connect_timeout: 15,
    types: {
      // pulangkan 'date' & 'numeric' sebagai string/number, bukan objek Date
      date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x },
      numeric: { to: 1700, from: [1700], serialize: (x: number) => String(x), parse: (x: string) => Number(x) },
    },
  });
  return globalThis.__sql;
}

/** Klien Postgres yang disambung secara lazy — import tidak memerlukan DATABASE_URL (build Vercel). */
export const sql = new Proxy(function () {} as unknown as Sql, {
  apply: (_t, _this, args) => (real() as unknown as (...a: unknown[]) => unknown)(...args),
  get: (_t, prop) => {
    const s = real() as unknown as Record<string | symbol, unknown>;
    const v = s[prop];
    return typeof v === "function" ? (v as (...a: unknown[]) => unknown).bind(s) : v;
  },
}) as Sql;
