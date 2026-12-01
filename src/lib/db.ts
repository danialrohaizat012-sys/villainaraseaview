import postgres from "postgres";

declare global {
  // eslint-disable-next-line no-var
  var __sql: ReturnType<typeof postgres> | undefined;
}

function make() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL tidak ditetapkan");
  return postgres(url, {
    prepare: false, // perlu untuk Supabase transaction pooler
    max: 5,
    idle_timeout: 20,
    types: {
      // pulangkan 'date' & 'numeric' sebagai string/number, bukan objek Date
      date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x },
      numeric: { to: 1700, from: [1700], serialize: (x: number) => String(x), parse: (x: string) => Number(x) },
    },
  });
}

export const sql = globalThis.__sql ?? (globalThis.__sql = make());
