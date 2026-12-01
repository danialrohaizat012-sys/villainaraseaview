"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Stepper } from "./QuickSearch";
import { IconBed, IconCalendar, IconCheck, IconShield, IconUsers } from "./Icons";

type Tier = "weekday" | "weekend" | "holiday" | "peak";
type Night = { date: string; price: number; tier: Tier; label?: string | null };
type Room = {
  id: number; slug: string; name: string; image: string; capacityNote: string | null; beds: string | null;
  maxGuests: number; available: number; nightly: Night[]; total: number;
};

const TIER: Record<Tier, string> = { weekday: "biasa", weekend: "weekend", holiday: "cuti umum", peak: "musim puncak" };
const TIER_DOT: Record<Tier, string> = { weekday: "bg-sand-300", weekend: "bg-bronze-light", holiday: "bg-sky-400", peak: "bg-bronze-dark" };
const rm = (n: number) => "RM" + n.toLocaleString("en-MY", { maximumFractionDigits: 2 });
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDay = (s: string, n = 1) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fmt = (s: string) => new Date(s + "T00:00:00Z").toLocaleDateString("ms-MY", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

function Section({ n, title, done, children }: { n: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <section className="card p-5 sm:p-7">
      <div className="flex items-center gap-3">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition ${done ? "bg-emerald-600 text-white" : "bg-ink text-white"}`}>
          {done ? <IconCheck className="h-4 w-4" /> : n}
        </span>
        <h2 className="font-serif text-[26px] font-semibold leading-none">{title}</h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function BookingForm(props: {
  initialIn?: string; initialOut?: string; preferType?: string; adults?: number; children?: number; policies: string[]; holdMinutes: number;
}) {
  const today = iso(new Date());
  const in0 = props.initialIn && props.initialIn >= today ? props.initialIn : today;
  const [checkIn, setIn] = useState(in0);
  const [checkOut, setOut] = useState(props.initialOut && props.initialOut > in0 ? props.initialOut : addDay(in0));
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [nights, setNights] = useState(0);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guest, setGuest] = useState({ name: "", phone: "", email: "", notes: "" });
  const [adults, setAdults] = useState(Math.max(1, props.adults ?? 2));
  const [children, setChildren] = useState(Math.max(0, props.children ?? 0));
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showNights, setShowNights] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(`/api/availability?in=${checkIn}&out=${checkOut}`, { cache: "no-store" });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setRooms(j.rooms);
      setNights(j.nights);
      setQty((q) => {
        const next: Record<number, number> = {};
        for (const room of j.rooms as Room[]) {
          const prev = q[room.id] ?? (props.preferType === room.slug && room.available > 0 ? 1 : 0);
          next[room.id] = Math.min(prev, room.available);
        }
        return next;
      });
    } catch (e) {
      setRooms(null);
      setError((e as Error).message || "Gagal memuatkan kekosongan.");
    } finally {
      setLoading(false);
    }
  }, [checkIn, checkOut, props.preferType]);

  useEffect(() => { if (checkOut > checkIn) load(); }, [checkIn, checkOut, load]);

  const selected = useMemo(() => (rooms ?? []).filter((r) => (qty[r.id] ?? 0) > 0), [rooms, qty]);
  const total = selected.reduce((a, r) => a + r.total * qty[r.id], 0);
  const capacity = selected.reduce((a, r) => a + r.maxGuests * qty[r.id], 0);
  const guests = adults + children;
  const overCapacity = selected.length > 0 && guests > capacity;
  const detailsDone = guest.name.trim().length > 1 && guest.phone.trim().length > 8 && /\S+@\S+\.\S+/.test(guest.email);
  const canPay = selected.length > 0 && !overCapacity && agree && detailsDone && !submitting;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canPay) return;
    setSubmitting(true);
    setError(null);
    try {
      const r = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkIn, checkOut, items: selected.map((s) => ({ roomTypeId: s.id, qty: qty[s.id] })),
          guestName: guest.name, guestPhone: guest.phone, guestEmail: guest.email, adults, children, notes: guest.notes || null, agree,
        }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      window.location.href = j.paymentUrl;
    } catch (e) {
      setError((e as Error).message);
      setSubmitting(false);
      load();
    }
  }

  const hint = selected.length === 0 ? "Pilih sekurang-kurangnya satu bilik" : overCapacity ? "Tambah bilik untuk semua tetamu"
    : !detailsDone ? "Lengkapkan maklumat tetamu" : !agree ? "Sila setuju dengan peraturan" : null;

  return (
    <form onSubmit={submit} className="grid gap-6 pb-28 lg:grid-cols-[1.6fr_1fr] lg:gap-8 lg:pb-0">
      <div className="space-y-6">
        <Section n={1} title="Tarikh & tetamu" done={nights > 0}>
          <div className="grid overflow-hidden rounded-2xl border border-sand-300 sm:grid-cols-2">
            <label className="border-b border-sand-300 px-4 py-3 sm:border-b-0 sm:border-r">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/55"><IconCalendar className="h-3.5 w-3.5" /> Daftar masuk</span>
              <input type="date" className="mt-0.5 w-full bg-transparent text-[15px] font-medium outline-none" min={today} value={checkIn} required
                onChange={(e) => { const v = e.target.value; setIn(v); if (v >= checkOut) setOut(addDay(v)); }} />
            </label>
            <label className="px-4 py-3">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/55"><IconCalendar className="h-3.5 w-3.5" /> Daftar keluar</span>
              <input type="date" className="mt-0.5 w-full bg-transparent text-[15px] font-medium outline-none" min={addDay(checkIn)} value={checkOut} required onChange={(e) => setOut(e.target.value)} />
            </label>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-2xl bg-sand-100 px-4 py-3">
              <span className="text-sm"><b className="font-medium">Dewasa</b><span className="block text-xs text-ink/50">13 tahun ke atas</span></span>
              <Stepper label="dewasa" value={adults} onChange={setAdults} min={1} />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-sand-100 px-4 py-3">
              <span className="text-sm"><b className="font-medium">Kanak-kanak</b><span className="block text-xs text-ink/50">Bawah 12 tahun</span></span>
              <Stepper label="kanak-kanak" value={children} onChange={setChildren} />
            </div>
          </div>
        </Section>

        <Section n={2} title="Pilih bilik" done={selected.length > 0 && !overCapacity}>
          <div className="space-y-3" aria-busy={loading}>
            {loading && !rooms && [0, 1, 2].map((k) => <div key={k} className="skeleton h-28" />)}
            {(rooms ?? []).map((r) => {
              const q = qty[r.id] ?? 0;
              const counts = (Object.keys(TIER) as Tier[]).map((t) => [t, r.nightly.filter((n) => n.tier === t).length] as const).filter(([, c]) => c > 0);
              const full = r.available === 0;
              return (
                <div key={r.id} className={`relative flex gap-4 rounded-2xl border p-3 transition sm:p-4 ${q > 0 ? "border-ink bg-sand-50 ring-1 ring-ink" : "border-sand-200 hover:border-sand-400"} ${full ? "opacity-55" : ""} ${loading ? "opacity-60" : ""}`}>
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-arch bg-sand-200 sm:h-28 sm:w-24">
                    <Image src={r.image} alt={r.name} fill sizes="96px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-3">
                      <h3 className="font-serif text-2xl font-semibold leading-tight">{r.name}</h3>
                      <p className="text-right"><b className="text-[15px]">{rm(r.total)}</b><span className="block text-[11px] text-ink/50">{nights} malam · seunit</span></p>
                    </div>
                    <p className="mt-1 flex items-start gap-1.5 text-xs text-ink/60"><IconUsers className="mt-px h-3.5 w-3.5 shrink-0" /> {r.capacityNote}</p>
                    <p className="mt-0.5 hidden items-start gap-1.5 text-xs text-ink/60 sm:flex"><IconBed className="mt-px h-3.5 w-3.5 shrink-0" /> {r.beds}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {counts.map(([t, c]) => <span key={t} className="badge bg-sand-100 text-ink/65"><span className={`h-1.5 w-1.5 rounded-full ${TIER_DOT[t]}`} />{c} malam {TIER[t]}</span>)}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className={`text-xs font-medium ${full ? "text-red-700" : r.available <= 2 ? "text-amber-700" : "text-emerald-700"}`}>
                        {full ? "Penuh" : r.available <= 2 ? `Tinggal ${r.available} unit!` : `${r.available} unit kosong`}
                      </span>
                      {!full && <Stepper label={r.name} value={q} onChange={(v) => setQty({ ...qty, [r.id]: v })} max={r.available} />}
                    </div>
                  </div>
                </div>
              );
            })}
            {error && !rooms && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          </div>
          {overCapacity && (
            <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              {guests} tetamu melebihi kapasiti bilik dipilih ({capacity} orang). Sila tambah bilik.
            </p>
          )}
        </Section>

        <Section n={3} title="Maklumat tetamu" done={detailsDone}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2"><span className="label">Nama penuh</span>
              <input className="input" required minLength={2} autoComplete="name" value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} />
            </label>
            <label><span className="label">No. telefon (WhatsApp)</span>
              <input className="input" required inputMode="tel" autoComplete="tel" placeholder="012-345 6789" value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} />
            </label>
            <label><span className="label">Emel (untuk resit)</span>
              <input className="input" required type="email" autoComplete="email" placeholder="nama@contoh.com" value={guest.email} onChange={(e) => setGuest({ ...guest, email: e.target.value })} />
            </label>
            <label className="sm:col-span-2"><span className="label">Catatan <span className="normal-case tracking-normal text-ink/40">(pilihan)</span></span>
              <textarea className="input" rows={2} placeholder="Cth: anggaran waktu tiba" value={guest.notes} onChange={(e) => setGuest({ ...guest, notes: e.target.value })} />
            </label>
          </div>
        </Section>
      </div>

      {/* Ringkasan */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden shadow-lift">
          <div className="bg-ink px-6 py-5 text-sand-100">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-bronze-light">Ringkasan tempahan</p>
            <p className="mt-1.5 font-serif text-2xl">{fmt(checkIn)} → {fmt(checkOut)}</p>
            <p className="text-sm text-sand-300/70">{nights} malam · {adults} dewasa{children ? `, ${children} kanak-kanak` : ""}</p>
          </div>
          <div className="p-6">
            <div className="space-y-2.5 text-sm">
              {selected.length === 0 && <p className="text-ink/50">Belum ada bilik dipilih.</p>}
              {selected.map((r) => (
                <div key={r.id} className="flex justify-between gap-3"><span>{qty[r.id]} × {r.name}</span><span className="font-medium">{rm(r.total * qty[r.id])}</span></div>
              ))}
            </div>
            {selected.length > 0 && (
              <>
                <button type="button" onClick={() => setShowNights(!showNights)} className="mt-3 text-xs font-medium text-bronze underline underline-offset-4">
                  {showNights ? "Sembunyi" : "Lihat"} pecahan harga setiap malam
                </button>
                {showNights && (
                  <div className="mt-3 space-y-3 rounded-xl bg-sand-100 p-3 text-xs">
                    {selected.map((r) => (
                      <div key={r.id}>
                        <p className="font-semibold">{r.name}</p>
                        {r.nightly.map((n) => (
                          <div key={n.date} className="flex justify-between py-0.5 text-ink/70">
                            <span className="flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${TIER_DOT[n.tier]}`} />{fmt(n.date)} · {n.label ?? TIER[n.tier]}</span>
                            <span>{rm(n.price)}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
            <div className="mt-5 flex items-baseline justify-between border-t border-sand-200 pt-5">
              <span className="font-medium">Jumlah</span>
              <span className="font-serif text-4xl font-semibold">{rm(total)}</span>
            </div>
            <label className="mt-5 flex cursor-pointer gap-3 rounded-xl border border-sand-200 p-3 text-xs text-ink/70">
              <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-ink" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>
                Saya bersetuju dengan peraturan penginapan:
                <ul className="mt-1.5 list-disc space-y-1 pl-4">{props.policies.map((p) => <li key={p}>{p}</li>)}</ul>
              </span>
            </label>
            {error && rooms && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <button className="btn-dark mt-5 hidden w-full py-4 text-[15px] lg:flex" disabled={!canPay}>
              {submitting ? "Menyediakan bayaran…" : `Bayar ${rm(total)}`}
            </button>
            {hint && <p className="mt-2 hidden text-center text-xs text-ink/50 lg:block">{hint}</p>}
            <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-[11px] leading-relaxed text-ink/50">
              <IconShield className="h-3.5 w-3.5 shrink-0" /> Bayaran selamat melalui Billplz (FPX & kad). Bilik ditahan {props.holdMinutes} minit semasa pembayaran.
            </p>
          </div>
        </div>
      </aside>

      {/* Bar bayar mudah alih */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-white/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-serif text-2xl font-semibold leading-none">{rm(total)}</p>
            <p className="truncate text-[11px] text-ink/55">{hint ?? `${nights} malam · ${selected.reduce((a, r) => a + qty[r.id], 0)} unit`}</p>
          </div>
          <button className="btn-dark shrink-0 px-6 py-3.5" disabled={!canPay}>{submitting ? "Sebentar…" : "Bayar"}</button>
        </div>
      </div>
    </form>
  );
}
