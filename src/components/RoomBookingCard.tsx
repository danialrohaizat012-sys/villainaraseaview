"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { IconShield } from "./Icons";

type Night = { date: string; price: number; tier: "weekday" | "weekend" | "holiday" | "peak"; label?: string | null };
const TIER: Record<Night["tier"], string> = { weekday: "Hari biasa", weekend: "Weekend", holiday: "Cuti umum", peak: "Musim puncak" };
const rm = (n: number) => "RM" + n.toLocaleString("en-MY", { maximumFractionDigits: 2 });
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDay = (s: string, n = 1) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fmt = (s: string) => new Date(s + "T00:00:00Z").toLocaleDateString("ms-MY", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export function RoomBookingCard({ slug, prices, checkInTime, checkOutTime }: {
  slug: string; prices: { weekday: number; weekend: number; peak: number }; checkInTime: string; checkOutTime: string;
}) {
  const today = iso(new Date());
  const [checkIn, setIn] = useState(today);
  const [checkOut, setOut] = useState(addDay(today));
  const [res, setRes] = useState<{ available: number; total: number; nightly: Night[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (checkOut <= checkIn) return;
    const ctl = new AbortController();
    setLoading(true);
    setErr(null);
    fetch(`/api/availability?in=${checkIn}&out=${checkOut}`, { signal: ctl.signal })
      .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; })
      .then((j) => { const room = j.rooms.find((x: { slug: string }) => x.slug === slug); setRes(room ?? null); })
      .catch((e) => { if (e.name !== "AbortError") { setErr(e.message); setRes(null); } })
      .finally(() => setLoading(false));
    return () => ctl.abort();
  }, [checkIn, checkOut, slug]);

  const groups = res ? Object.entries(res.nightly.reduce<Record<string, { n: number; sum: number }>>((a, n) => {
    a[n.tier] = { n: (a[n.tier]?.n ?? 0) + 1, sum: (a[n.tier]?.sum ?? 0) + n.price }; return a;
  }, {})) : [];
  const href = `/tempah?in=${checkIn}&out=${checkOut}&type=${slug}`;

  return (
    <>
      <div id="tempah-kad" className="card scroll-mt-24 p-6 shadow-lift">
        <p className="font-serif text-4xl font-semibold leading-none">{rm(prices.weekday)}<span className="font-sans text-sm font-normal text-ink/50"> / malam</span></p>
        <p className="mt-1.5 text-xs text-ink/55">Weekend & cuti umum {rm(prices.weekend)} · Musim puncak {rm(prices.peak)}</p>

        <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-sand-300">
          <label className="border-r border-sand-300 px-3.5 py-2.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink/55">Masuk</span>
            <input type="date" className="w-full bg-transparent text-sm outline-none" min={today} value={checkIn}
              onChange={(e) => { setIn(e.target.value); if (e.target.value >= checkOut) setOut(addDay(e.target.value)); }} />
          </label>
          <label className="px-3.5 py-2.5">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink/55">Keluar</span>
            <input type="date" className="w-full bg-transparent text-sm outline-none" min={addDay(checkIn)} value={checkOut} onChange={(e) => setOut(e.target.value)} />
          </label>
        </div>

        <div className="mt-4 min-h-[84px] text-sm" aria-live="polite">
          {loading && <div className="space-y-2"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-4 w-1/2" /></div>}
          {!loading && err && <p className="text-red-700">{err}</p>}
          {!loading && res && (
            <>
              {groups.map(([tier, g]) => (
                <div key={tier} className="flex justify-between py-0.5 text-ink/70">
                  <span>{TIER[tier as Night["tier"]]} × {g.n} malam</span><span>{rm(g.sum)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-sand-200 pt-2 font-semibold">
                <span>Jumlah · {fmt(checkIn)} → {fmt(checkOut)}</span><span>{rm(res.total)}</span>
              </div>
              <p className={`mt-2 text-xs font-medium ${res.available === 0 ? "text-red-700" : res.available <= 2 ? "text-amber-700" : "text-emerald-700"}`}>
                {res.available === 0 ? "Penuh pada tarikh ini — cuba tarikh lain" : `● ${res.available} unit kosong`}
              </p>
            </>
          )}
        </div>

        <Link href={href} aria-disabled={res?.available === 0}
          className={`btn-dark mt-4 w-full py-3.5 text-[15px] ${res?.available === 0 ? "pointer-events-none opacity-40" : ""}`}>Teruskan tempahan</Link>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink/50"><IconShield className="h-3.5 w-3.5" /> Bayaran selamat FPX / kad melalui Billplz</p>
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-sand-200 pt-4 text-center text-xs text-ink/60">
          <div><span className="block text-ink/45">Daftar masuk</span><b className="font-medium text-ink">{checkInTime}</b></div>
          <div><span className="block text-ink/45">Daftar keluar</span><b className="font-medium text-ink">{checkOutTime}</b></div>
        </div>
      </div>

      {/* Bar melekat mudah alih */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-sand-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="text-[11px] text-ink/55">{res ? `${fmt(checkIn)} → ${fmt(checkOut)}` : "Bermula"}</p>
          <p className="font-semibold">{res ? rm(res.total) : `${rm(prices.weekday)} / malam`}</p>
        </div>
        <Link href={href} className="btn-dark px-6 py-3">Tempah</Link>
      </div>
    </>
  );
}
