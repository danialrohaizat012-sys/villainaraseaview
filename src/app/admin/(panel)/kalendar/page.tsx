import Link from "next/link";
import { sql } from "@/lib/db";
import { getDateTags, getSettings } from "@/lib/booking";
import { addDays, dayShort, diffDays, endOfMonth, monthName, startOfMonth, todayMY } from "@/lib/dates";

type Bar = { kind: "booking" | "block"; id: string; unit_id: number; s: string; e: string; label: string; sub: string; status: string; unpaid: boolean };

export default async function Calendar({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const sp = await searchParams;
  const today = todayMY();
  const month = sp.m && /^\d{4}-\d{2}$/.test(sp.m) ? sp.m : today.slice(0, 7);
  const from = month + "-01";
  const to = endOfMonth(from);
  const toEx = addDays(to, 1);
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const prev = startOfMonth(addDays(from, -1)).slice(0, 7);
  const next = toEx.slice(0, 7);

  const units = await sql<{ id: number; name: string; type: string; note: string | null }[]>`
    select u.id, u.name, rt.short_name type, u.note from units u join room_types rt on rt.id = u.room_type_id
    where u.active order by rt.sort_order, u.sort_order`;
  const bookings = await sql<Bar[]>`
    select 'booking' kind, b.id::text id, bi.unit_id, bi.check_in::text s, bi.check_out::text e, b.guest_name label,
           b.ref sub, b.status, (b.total - b.paid > 0.005) unpaid
    from booking_items bi join bookings b on b.id = bi.booking_id
    where bi.active and b.status in ('confirmed','pending') and bi.check_in < ${toEx} and bi.check_out > ${from}`;
  const blocks = await sql<Bar[]>`
    select 'block' kind, id::text id, unit_id, start_date::text s, end_date::text e, coalesce(reason,'Ditutup') label, '' sub, 'block' status, false unpaid
    from blocks where start_date < ${toEx} and end_date > ${from}`;
  const bars = [...bookings, ...blocks];
  const [tags, settings] = await Promise.all([getDateTags(from, toEx), getSettings()]);

  const [y, m] = month.split("-").map(Number);
  const COL = 44;
  let lastType = "";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-4xl font-semibold">Kalendar</h1>
        <div className="flex items-center gap-2">
          <Link href={`/admin/kalendar?m=${prev}`} className="btn-ghost btn-sm">←</Link>
          <span className="w-40 text-center font-semibold">{monthName(m)} {y}</span>
          <Link href={`/admin/kalendar?m=${next}`} className="btn-ghost btn-sm">→</Link>
          <Link href="/admin/kalendar" className="btn-ghost btn-sm">Hari ini</Link>
        </div>
      </div>
      <div className="flex flex-wrap gap-4 text-xs text-ink/60">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-bronze" /> Disahkan</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-red-500" /> Ada baki</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded border border-dashed border-amber-600 bg-amber-100" /> Menunggu bayaran</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-ink/30" /> Ditutup</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sand-200" /> Malam weekend</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sky-100" /> Cuti umum</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-bronze/25" /> Musim puncak</span>
      </div>

      <div className="card overflow-x-auto">
        <div style={{ width: 150 + days.length * COL }}>
          <div className="sticky top-0 z-10 flex border-b border-sand-200 bg-white">
            <div className="sticky left-0 z-10 w-[150px] shrink-0 bg-white" />
            {days.map((d) => {
              const wd = new Date(d + "T00:00:00Z").getUTCDay();
              const tag = tags.get(d);
              const tone = d === today ? "bg-bronze/10 font-bold text-bronze-dark"
                : tag?.kind === "peak" ? "bg-bronze/25 text-bronze-dark"
                : tag?.kind === "holiday" ? "bg-sky-100 text-sky-800"
                : settings.weekend_nights.includes(wd) ? "bg-sand-100 text-ink/60" : "text-ink/50";
              return (
                <div key={d} title={tag?.label ?? undefined} style={{ width: COL }} className={`shrink-0 py-2 text-center text-[10px] ${tone}`}>
                  {dayShort(d)}<span className="block text-sm font-semibold text-ink">{Number(d.slice(8))}</span>
                </div>
              );
            })}
          </div>
          {units.map((u) => {
            const header = u.type !== lastType;
            lastType = u.type;
            return (
              <div key={u.id}>
                {header && <div className="sticky left-0 bg-sand-50 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink/50">{u.type}</div>}
                <div className="relative flex h-11 border-b border-sand-100">
                  <div className="sticky left-0 z-[5] flex w-[150px] shrink-0 flex-col justify-center border-r border-sand-200 bg-white px-3">
                    <span className="text-sm font-medium">{u.name}</span>
                    {u.note && <span className="text-[10px] text-ink/50">{u.note}</span>}
                  </div>
                  {days.map((d) => (
                    <Link key={d} href={`/admin/tambah?unit=${u.id}&in=${d}&out=${addDays(d, 1)}`} title="Tambah tempahan"
                      style={{ width: COL }} className={`shrink-0 border-r border-sand-100 hover:bg-bronze/5 ${d === today ? "bg-bronze/5" : ""}`} />
                  ))}
                  {bars.filter((b) => b.unit_id === u.id).map((b) => {
                    const s = b.s < from ? from : b.s;
                    const e = b.e > toEx ? toEx : b.e;
                    // bar bermula di tengah hari masuk & tamat di tengah hari keluar (gaya hotel)
                    const left = 150 + diffDays(from, s) * COL + (b.s >= from ? COL / 2 : 0);
                    const right = 150 + diffDays(from, e) * COL + (b.e <= toEx ? COL / 2 : 0);
                    const cls = b.kind === "block" ? "bg-ink/30 text-white"
                      : b.status === "pending" ? "border border-dashed border-amber-600 bg-amber-100 text-amber-900"
                      : b.unpaid ? "bg-red-500 text-white" : "bg-bronze text-white";
                    const inner = <span className="truncate px-2 text-[11px] font-medium">{b.label}</span>;
                    return b.kind === "booking" ? (
                      <Link key={b.kind + b.id} href={`/admin/tempahan/${b.id}`} title={`${b.label} · ${b.sub}`}
                        className={`absolute top-1.5 flex h-8 items-center rounded-md shadow-sm hover:brightness-110 ${cls}`} style={{ left, width: Math.max(right - left - 2, 16) }}>{inner}</Link>
                    ) : (
                      <span key={b.kind + b.id} title={b.label} className={`absolute top-1.5 flex h-8 items-center rounded-md ${cls}`} style={{ left, width: Math.max(right - left - 2, 16) }}>{inner}</span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <p className="text-xs text-ink/50">Klik petak kosong untuk tambah tempahan manual pada unit & tarikh itu. Jumlah unit: {units.length}.</p>
    </div>
  );
}
