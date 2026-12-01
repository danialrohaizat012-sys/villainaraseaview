import Link from "next/link";
import { sql } from "@/lib/db";
import { BOOKING_SELECT, expireStaleHolds, type BookingRow } from "@/lib/booking";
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
    select ${BOOKING_SELECT} from bookings b
    where ${where}
      and (${q} = '' or b.guest_name ilike ${like} or b.guest_phone ilike ${like} or b.ref ilike ${like} or b.guest_email ilike ${like})
    order by ${order}, b.created_at desc limit 300`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-serif text-4xl font-semibold">Tempahan</h1>
        <Link href="/admin/tambah" className="btn-dark">+ Tempahan manual</Link>
      </div>
      <div className="card flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap gap-1 rounded-lg bg-sand-100 p-1">
          {FILTERS.map(([k, label]) => (
            <Link key={k} href={`/admin/tempahan?f=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${f === k ? "bg-white shadow-sm" : "text-ink/70 hover:text-ink"}`}>{label}</Link>
          ))}
        </div>
        <form className="flex gap-2">
          <input type="hidden" name="f" value={f} />
          <input name="q" defaultValue={q} placeholder="Cari nama / telefon / no. tempahan" className="input w-64 py-1.5" />
          <button className="btn-dark btn-sm">Cari</button>
        </form>
      </div>
      <div className="card overflow-x-auto">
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
