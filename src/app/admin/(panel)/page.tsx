import Link from "next/link";
import { getDashboard, PRESETS, resolveRange } from "@/lib/reports";
import { addDays, diffDays, fmtDate, fmtDateLong, monthName } from "@/lib/dates";
import { rm } from "@/lib/format";
import { waLink } from "@/lib/site";
import { receiveBalance } from "../actions";
import { IconAlert, IconDownload, IconHome, IconTrend, IconWallet, IconWhatsApp } from "@/components/Icons";

function Delta({ cur, prev }: { cur: number; prev: number }) {
  if (cur === 0 && prev === 0) return <span className="badge bg-sand-100 text-ink/50">—</span>;
  if (prev === 0) return <span className="badge bg-emerald-50 text-emerald-700">▲ baru</span>;
  const pct = ((cur - prev) / prev) * 100;
  const up = pct >= 0;
  const txt = Math.abs(pct) > 500 ? ">500%" : `${Math.abs(pct).toFixed(0)}%`;
  return <span className={`badge ${up ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{up ? "▲" : "▼"} {txt}</span>;
}

function Kpi({ icon: Icon, label, value, sub, delta, tone }: {
  icon: React.FC<{ className?: string }>; label: string; value: string; sub: React.ReactNode; delta?: React.ReactNode; tone?: "red";
}) {
  return (
    <div className={`card min-w-0 p-4 sm:p-5 ${tone === "red" ? "border-red-200 bg-gradient-to-br from-white to-red-50/60" : ""}`}>
      <div className="flex items-center gap-2">
        <span className={`flex h-7 w-7 items-center justify-center rounded-md ${tone === "red" ? "bg-red-50 text-red-600" : "bg-sand-100 text-bronze"}`}><Icon className="h-3.5 w-3.5" /></span>
        <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-ink/60 sm:text-[11px]">{label}</span>
      </div>
      <p className={`mt-3 text-2xl font-semibold tracking-tight sm:text-3xl ${tone === "red" ? "text-red-700" : ""}`}>{value}</p>
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink/60">{delta}{sub}</p>
    </div>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const range = await resolveRange(sp);
  const d = await getDashboard(range);
  const days = diffDays(range.from, range.to) + 1;

  // Siri carta: isi hari/bulan kosong
  const map = new Map(d.series.map((s) => [s.k, s.total]));
  const buckets: { k: string; label: string; v: number }[] = [];
  if (d.monthly) {
    let k = range.from.slice(0, 7);
    while (k <= range.to.slice(0, 7)) {
      const [y, m] = k.split("-").map(Number);
      buckets.push({ k, label: monthName(m).slice(0, 3) + (range.from.slice(0, 4) !== range.to.slice(0, 4) ? ` ${String(y).slice(2)}` : ""), v: map.get(k) ?? 0 });
      k = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
    }
  } else {
    for (let k = range.from; k <= range.to; k = addDays(k, 1)) buckets.push({ k, label: String(Number(k.slice(8))), v: map.get(k) ?? 0 });
  }
  const max = Math.max(1, ...buckets.map((b) => b.v));
  const mag = 10 ** Math.floor(Math.log10(max));
  const top = (max / mag <= 1 ? 1 : max / mag <= 2 ? 2 : max / mag <= 5 ? 5 : 10) * mag;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * top);
  const labelEvery = Math.ceil(buckets.length / 16);

  const unpaidTotal = d.unpaid.reduce((a, b) => a + (b.total - b.paid), 0);
  const unpaidOut = d.unpaid.filter((b) => b.check_out <= d.today).length;
  const qs = range.preset ? `p=${range.preset}` : `from=${range.from}&to=${range.to}`;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Dashboard Jualan</h1>
          <p className="text-sm text-ink/60">{fmtDate(range.from)} – {fmtDate(range.to)} · {days} hari</p>
        </div>
        <a href={`/admin/export?${qs}`} className="btn-ghost shrink-0 px-3 sm:px-5" aria-label="Export CSV"><IconDownload /> <span className="hidden sm:inline">Export CSV</span></a>
      </div>

      {/* Julat */}
      <div className="card flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="-mx-1 flex w-full gap-1 overflow-x-auto rounded-xl bg-sand-100 p-1 lg:mx-0 lg:w-auto">
          {PRESETS.map(([k, label]) => (
            <Link key={k} href={`/admin?p=${k}`}
              className={`shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${range.preset === k ? "bg-white shadow-sm" : "text-ink/70 hover:text-ink"}`}>{label}</Link>
          ))}
        </div>
        <form className="grid w-full grid-cols-[1fr_auto_1fr_auto] items-center gap-2 text-xs text-ink/60 lg:flex lg:w-auto">
          <input type="date" name="from" defaultValue={range.from} className="input min-w-0 px-2 py-1.5 lg:w-auto" />
          hingga
          <input type="date" name="to" defaultValue={range.to} className="input min-w-0 px-2 py-1.5 lg:w-auto" />
          <button className="btn-dark btn-sm">Guna</button>
        </form>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi icon={IconTrend} label="Jualan" value={rm(d.cur.sales)} delta={<Delta cur={d.cur.sales} prev={d.prev.sales} />} sub={`${d.cur.salesCount} tempahan`} />
        <Kpi icon={IconWallet} label="Tunai Diterima" value={rm(d.cur.cash)} delta={<Delta cur={d.cur.cash} prev={d.prev.cash} />} sub="ikut tarikh bayaran" />
        <Kpi icon={IconHome} label="Penghunian" value={`${Math.round(d.cur.occupancy * 100)}%`} delta={<Delta cur={d.cur.occupancy} prev={d.prev.occupancy} />} sub={`${d.cur.bookedNights} / ${d.cur.capacityNights} unit-malam`} />
        <Kpi icon={IconAlert} tone="red" label="Baki Belum Dibayar" value={rm(unpaidTotal)}
          sub={<>{d.unpaid.length} tempahan{unpaidOut > 0 && <> · <b className="text-red-700">{unpaidOut} lepas daftar keluar</b></>}</>} />
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[1.75fr_1fr]">
        {/* Carta */}
        <div className="card min-w-0 p-4 sm:p-5">
          <h2 className="font-semibold">Jualan</h2>
          <p className="text-xs text-ink/50">Tempahan disahkan ikut tarikh daftar masuk, {d.monthly ? "bulanan" : "harian"}</p>
          <div className="mt-6 flex h-56 gap-2 sm:h-64">
            <div className="flex flex-col-reverse justify-between pb-6 text-right text-[10px] text-ink/50">
              {ticks.map((t) => <span key={t} className="-translate-y-1/2 leading-none">{rm(t)}</span>)}
            </div>
            <div className="relative min-w-0 flex-1">
              <div className="absolute inset-x-0 bottom-6 top-0 flex flex-col-reverse justify-between">
                {ticks.map((t) => <div key={t} className="border-t border-sand-200" />)}
              </div>
              <div className="absolute inset-x-0 bottom-0 top-0 flex items-end gap-px sm:gap-[2px]">
                {buckets.map((b, i) => (
                  <div key={b.k} className="group relative flex h-full flex-1 flex-col justify-end">
                    <div className="relative mb-6 flex flex-1 items-end">
                      {b.v > 0 && (
                        <div className="relative w-full rounded-t bg-bronze transition group-hover:bg-bronze-dark" style={{ height: `${(b.v / top) * 100}%` }}>
                          {buckets.length <= 31 && <span className="absolute -top-5 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold md:block">{rm(b.v)}</span>}
                        </div>
                      )}
                    </div>
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[9px] text-ink/50 sm:text-[10px]">{i % (labelEvery * (buckets.length > 12 ? 2 : 1)) === 0 ? b.label : ""}</span>
                    <span className="pointer-events-none absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[10px] text-white group-hover:block">
                      {d.monthly ? b.k : fmtDate(b.k)}: {rm(b.v)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Hari ini */}
        <div className="card p-5">
          <h2 className="font-semibold">Hari Ini</h2>
          <p className="text-xs text-ink/50">{fmtDateLong(d.today)}</p>
          <div className="mt-4 space-y-2">
            {d.arrivals.length + d.departures.length === 0 && <p className="py-8 text-center text-sm text-ink/50">Tiada daftar masuk / keluar hari ini.</p>}
            {[...d.arrivals.map((b) => ["IN", b] as const), ...d.departures.map((b) => ["OUT", b] as const)].map(([kind, b]) => {
              const bal = b.total - b.paid;
              return (
                <div key={kind + b.id} className="flex items-center gap-3 rounded-lg border border-sand-200 p-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${kind === "IN" ? "bg-emerald-50 text-emerald-700" : "bg-sand-100 text-bronze-dark"}`}>{kind}</span>
                  <Link href={`/admin/tempahan/${b.id}`} className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{b.guest_name}</p>
                    <p className="truncate text-[11px] text-ink/50">{b.rooms} · {fmtDate(b.check_in)} → {fmtDate(b.check_out)}</p>
                  </Link>
                  {bal > 0.005 ? (
                    <form action={receiveBalance}>
                      <input type="hidden" name="bookingId" value={b.id} />
                      <button className="btn-dark btn-sm whitespace-nowrap">Baki {rm(bal)}</button>
                    </form>
                  ) : kind === "IN" && b.checked_in_at ? <span className="badge bg-emerald-50 text-emerald-700">Sudah masuk</span>
                    : kind === "OUT" && b.checked_out_at ? <span className="badge bg-sand-100 text-ink/60">Sudah keluar</span>
                    : <span className="badge bg-emerald-50 text-emerald-700">Lunas</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Baki belum dibayar */}
      <div className="card overflow-hidden">
        <div className="p-5">
          <h2 className="font-semibold">Baki Belum Dibayar</h2>
          <p className="text-xs text-ink/50">Tempahan disahkan yang belum dibayar penuh (semua tarikh). Baris merah: tetamu sudah daftar keluar.</p>
        </div>
        <div className="divide-y divide-sand-200 border-t border-sand-200 md:hidden">
          {d.unpaid.length === 0 && <p className="px-5 py-8 text-center text-sm text-ink/50">Tiada baki tertunggak. 🎉</p>}
          {d.unpaid.map((b) => (
            <div key={b.id} className={`flex items-center gap-3 px-4 py-3 ${b.check_out <= d.today ? "bg-red-50/70" : ""}`}>
              <Link href={`/admin/tempahan/${b.id}`} className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{b.guest_name}</p>
                <p className="truncate text-[11px] text-ink/55">{fmtDate(b.check_in)} · {b.rooms}</p>
                <p className="text-[11px] text-ink/55">Dibayar {rm(b.paid)} / {rm(b.total)}</p>
              </Link>
              <form action={receiveBalance}>
                <input type="hidden" name="bookingId" value={b.id} />
                <button className="btn-dark btn-sm whitespace-nowrap">Terima {rm(b.total - b.paid)}</button>
              </form>
            </div>
          ))}
        </div>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-sand-100 text-left text-[11px] uppercase tracking-wider text-ink/60">
              <tr>
                <th className="px-5 py-2.5 font-semibold">Daftar Masuk</th><th className="px-3 font-semibold">Tetamu</th>
                <th className="px-3 font-semibold">Bilik</th><th className="px-3 text-right font-semibold">Jumlah</th>
                <th className="px-3 text-right font-semibold">Dibayar</th><th className="px-3 text-right font-semibold">Baki</th><th className="px-5" />
              </tr>
            </thead>
            <tbody>
              {d.unpaid.length === 0 && <tr><td colSpan={7} className="px-5 py-8 text-center text-ink/50">Tiada baki tertunggak. 🎉</td></tr>}
              {d.unpaid.map((b) => (
                <tr key={b.id} className={`border-t border-sand-200 ${b.check_out <= d.today ? "bg-red-50/70" : ""}`}>
                  <td className="px-5 py-3">{fmtDate(b.check_in)}<span className="block text-[11px] text-ink/50">{b.nights} malam</span></td>
                  <td className="px-3 py-3">
                    <Link href={`/admin/tempahan/${b.id}`} className="font-medium hover:underline">{b.guest_name}</Link>
                    <a href={waLink(b.guest_phone)} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[11px] text-emerald-700"><IconWhatsApp className="h-3 w-3" /> {b.guest_phone}</a>
                  </td>
                  <td className="px-3 py-3 text-ink/70">{b.rooms}</td>
                  <td className="px-3 py-3 text-right">{rm(b.total)}</td>
                  <td className="px-3 py-3 text-right">{rm(b.paid)}</td>
                  <td className="px-3 py-3 text-right font-semibold">{rm(b.total - b.paid)}</td>
                  <td className="px-5 py-3 text-right">
                    <form action={receiveBalance}>
                      <input type="hidden" name="bookingId" value={b.id} />
                      <button className="btn-dark btn-sm">Terima Baki</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
