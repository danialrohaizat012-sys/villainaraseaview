import Link from "next/link";
import { sql } from "@/lib/db";
import { bookingSelect, expireStaleHolds, type BookingRow } from "@/lib/booking";
import { fmtDate, todayMY } from "@/lib/dates";
import { rm } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

const FILTERS = [
  ["upcoming", "Akan datang"],
  ["inhouse", "Sedang menginap"],
  ["past", "Lepas"],
  ["unpaid", "Ada baki"],
  ["pending", "Menunggu bayaran"],
  ["cancelled", "Batal / tamat"],
  ["all", "Semua"],
] as const;

export default async function Bookings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const f = sp.f ?? "upcoming";
  const q = (sp.q ?? "").trim();
  const today = todayMY();
  await expireStaleHolds();

  const where = {
    upcoming: sql`b.status = 'confirmed' and b.check_in >= ${today}`,
    inhouse: sql`b.status = 'confirmed' and b.check_in <= ${today} and b.check_out > ${today}`,
    past: sql`b.status = 'confirmed' and b.check_out <= ${today}`,
    unpaid: sql`b.status = 'confirmed' and b.total - b.paid > 0.005`,
    pending: sql`b.status = 'pending'`,
    cancelled: sql`b.status in ('cancelled','expired')`,
    all: sql`true`,
  }[f] ?? sql`true`;
  const order = f === "past" || f === "cancelled" || f === "all" ? sql`b.check_in desc` : sql`b.check_in asc`;
  const like = `%${q}%`;

  const rows = await sql<BookingRow[]>`
    select ${bookingSelect()} from bookings b
    where ${where}
      and (${q} = '' or b.guest_name ilike ${like} or b.guest_phone ilike ${like} or b.ref ilike ${like} or b.guest_email ilike ${like})
    order by ${order}, b.created_at desc limit 300`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Tempahan</h1>
        <Link href="/admin/tambah" className="btn-dark">+ <span className="hidden sm:inline">Tempahan</span> manual</Link>
      </div>
      <div className="card flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex w-full gap-1 overflow-x-auto rounded-xl bg-sand-100 p-1 lg:w-auto">
          {FILTERS.map(([k, label]) => (
            <Link key={k} href={`/admin/tempahan?f=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${f === k ? "bg-white shadow-sm" : "text-ink/70 hover:text-ink"}`}>{label}</Link>
          ))}
        </div>
        <form className="flex w-full gap-2 lg:w-auto">
          <input type="hidden" name="f" value={f} />
          <input name="q" defaultValue={q} placeholder="Cari nama / telefon / no. tempahan" className="input min-w-0 flex-1 py-1.5 lg:w-64" />
          <button className="btn-dark btn-sm">Cari</button>
        </form>
      </div>
      <div className="card divide-y divide-sand-200 overflow-hidden md:hidden">
        {rows.length === 0 && <p className="px-5 py-10 text-center text-sm text-ink/50">Tiada tempahan.</p>}
        {rows.map((b) => {
          const bal = b.total - b.paid;
          return (
            <Link key={b.id} href={`/admin/tempahan/${b.id}`} className="block px-4 py-3.5 active:bg-sand-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.guest_name}{!b.seen_at && b.status === "confirmed" && <span className="badge ml-2 bg-red-500 text-white">Baru</span>}</p>
                  <p className="text-xs text-ink/60">{fmtDate(b.check_in)} → {fmtDate(b.check_out)} · {b.nights} malam</p>
                  <p className="truncate text-xs text-ink/50">{b.rooms}</p>
                </div>
                <div className="shrink-0 text-right">
                  <StatusBadge b={b} today={today} />
                  <p className="mt-1 text-sm font-semibold">{rm(b.total)}</p>
                  {bal > 0.005 && b.status === "confirmed" && <p className="text-[11px] font-semibold text-red-700">Baki {rm(bal)}</p>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="card hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] text-sm">
          <thead className="bg-sand-100 text-left text-[11px] uppercase tracking-wider text-ink/60">
            <tr>
              <th className="px-5 py-2.5">Tempahan</th><th className="px-3">Tetamu</th><th className="px-3">Tarikh</th>
              <th className="px-3">Bilik</th><th className="px-3 text-right">Jumlah</th><th className="px-3 text-right">Baki</th><th className="px-5">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} className="px-5 py-10 text-center text-ink/50">Tiada tempahan.</td></tr>}
            {rows.map((b) => {
              const bal = b.total - b.paid;
              return (
                <tr key={b.id} className="border-t border-sand-200 hover:bg-sand-50">
                  <td className="px-5 py-3">
                    <Link href={`/admin/tempahan/${b.id}`} className="font-mono text-xs font-semibold hover:underline">{b.ref}</Link>
                    {!b.seen_at && b.status === "confirmed" && <span className="badge ml-2 bg-red-500 text-white">Baru</span>}
                    <span className="block text-[11px] capitalize text-ink/50">{b.source}</span>
                  </td>
                  <td className="px-3 py-3"><Link href={`/admin/tempahan/${b.id}`} className="font-medium hover:underline">{b.guest_name}</Link><span className="block text-[11px] text-ink/50">{b.guest_phone}</span></td>
                  <td className="px-3 py-3 whitespace-nowrap">{fmtDate(b.check_in)} → {fmtDate(b.check_out)}<span className="block text-[11px] text-ink/50">{b.nights} malam</span></td>
                  <td className="px-3 py-3 text-ink/70">{b.rooms}</td>
                  <td className="px-3 py-3 text-right">{rm(b.total)}</td>
                  <td className={`px-3 py-3 text-right ${bal > 0.005 && b.status === "confirmed" ? "font-semibold text-red-700" : "text-ink/40"}`}>{bal > 0.005 ? rm(bal) : "—"}</td>
                  <td className="px-5 py-3"><StatusBadge b={b} today={today} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
