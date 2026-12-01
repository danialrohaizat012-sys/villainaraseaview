"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";

type Night = { date: string; price: number; tier: "weekday" | "weekend" | "holiday" | "peak"; label?: string | null };
const TIER: Record<Night["tier"], string> = { weekday: "biasa", weekend: "weekend", holiday: "cuti umum", peak: "musim puncak" };
type Room = {
  id: number;
  slug: string;
  name: string;
  image: string;
  capacityNote: string | null;
  beds: string | null;
  maxGuests: number;
  available: number;
  nightly: Night[];
  total: number;
};

const rm = (n: number) => "RM" + n.toLocaleString("en-MY", { maximumFractionDigits: 2 });
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDay = (s: string, n = 1) => {
  const d = new Date(s + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const fmt = (s: string) =>
  new Date(s + "T00:00:00Z").toLocaleDateString("ms-MY", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export function BookingForm(props: { initialIn?: string; initialOut?: string; preferType?: string; policies: string[]; holdMinutes: number }) {
  const today = iso(new Date());
  const [checkIn, setIn] = useState(props.initialIn && props.initialIn >= today ? props.initialIn : today);
  const [checkOut, setOut] = useState(
    props.initialOut && props.initialOut > (props.initialIn ?? today) ? props.initialOut : addDay(props.initialIn && props.initialIn >= today ? props.initialIn : today),
  );
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [nights, setNights] = useState(0);
  const [qty, setQty] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [guest, setGuest] = useState({ name: "", phone: "", email: "", adults: 2, children: 0, notes: "" });
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);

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

  useEffect(() => {
    if (checkOut > checkIn) load();
  }, [checkIn, checkOut, load]);

  const selected = useMemo(() => (rooms ?? []).filter((r) => (qty[r.id] ?? 0) > 0), [rooms, qty]);
  const total = selected.reduce((a, r) => a + r.total * qty[r.id], 0);
  const capacity = selected.reduce((a, r) => a + r.maxGuests * qty[r.id], 0);
  const guests = guest.adults + guest.children;
  const overCapacity = selected.length > 0 && guests > capacity;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const r = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkIn,
          checkOut,
          items: selected.map((s) => ({ roomTypeId: s.id, qty: qty[s.id] })),
          guestName: guest.name,
          guestPhone: guest.phone,
          guestEmail: guest.email,
          adults: guest.adults,
          children: guest.children,
          notes: guest.notes || null,
          agree,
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

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-8">
        {/* 1. Tarikh */}
        <section className="card p-5 sm:p-6">
          <h2 className="font-serif text-2xl font-semibold">1. Pilih tarikh</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label>
              <span className="label">Daftar masuk</span>
              <input type="date" className="input" min={today} value={checkIn} required
                onChange={(e) => { const v = e.target.value; setIn(v); if (v >= checkOut) setOut(addDay(v)); }} />
            </label>
            <label>
              <span className="label">Daftar keluar</span>
              <input type="date" className="input" min={addDay(checkIn)} value={checkOut} required onChange={(e) => setOut(e.target.value)} />
            </label>
          </div>
          {nights > 0 && <p className="mt-3 text-sm text-ink/60">{nights} malam · {fmt(checkIn)} → {fmt(checkOut)}</p>}
        </section>

        {/* 2. Bilik */}
        <section className="card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold">2. Pilih bilik</h2>
            {loading && <span className="text-xs text-ink/50">Menyemak…</span>}
          </div>
          <div className="mt-4 space-y-3">
            {(rooms ?? []).map((r) => {
              const q = qty[r.id] ?? 0;
              const counts = (Object.keys(TIER) as Night["tier"][])
                .map((t) => [t, r.nightly.filter((n) => n.tier === t).length] as const)
                .filter(([, c]) => c > 0);
              return (
                <div key={r.id} className={`flex gap-4 rounded-xl border p-3 transition ${q > 0 ? "border-bronze bg-bronze/5" : "border-sand-200"} ${r.available === 0 ? "opacity-60" : ""}`}>
                  <div className="relative hidden h-24 w-28 shrink-0 overflow-hidden rounded-lg sm:block">
                    <Image src={r.image} alt={r.name} fill sizes="112px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="font-semibold">{r.name}</h3>
                      <p className="text-sm"><b>{rm(r.total)}</b> <span className="text-ink/50">/ {nights} malam</span></p>
                    </div>
                    <p className="mt-0.5 text-xs text-ink/60">{r.capacityNote} · {r.beds}</p>
                    <p className="mt-0.5 text-xs text-ink/50">
                      {counts.map(([t, c]) => `${c} malam ${TIER[t]}`).join(" + ")}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={`text-xs font-medium ${r.available === 0 ? "text-red-700" : r.available <= 2 ? "text-amber-700" : "text-emerald-700"}`}>
                        {r.available === 0 ? "Penuh" : `${r.available} unit kosong`}
                      </span>
                      <div className="flex items-center gap-2">
                        <button type="button" className="btn-ghost btn-sm h-8 w-8 p-0" disabled={q === 0}
                          onClick={() => setQty({ ...qty, [r.id]: q - 1 })} aria-label="Kurang">−</button>
                        <span className="w-6 text-center text-sm font-semibold">{q}</span>
                        <button type="button" className="btn-ghost btn-sm h-8 w-8 p-0" disabled={q >= r.available}
                          onClick={() => setQty({ ...qty, [r.id]: q + 1 })} aria-label="Tambah">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            {!rooms && !loading && !error && <p className="text-sm text-ink/60">Pilih tarikh untuk melihat kekosongan.</p>}
          </div>
        </section>

        {/* 3. Maklumat tetamu */}
        <section className="card p-5 sm:p-6">
          <h2 className="font-serif text-2xl font-semibold">3. Maklumat tetamu</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="sm:col-span-2">
              <span className="label">Nama penuh</span>
              <input className="input" required minLength={2} value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} />
            </label>
            <label>
              <span className="label">No. telefon (WhatsApp)</span>
              <input className="input" required inputMode="tel" placeholder="012-345 6789" value={guest.phone} onChange={(e) => setGuest({ ...guest, phone: e.target.value })} />
            </label>
            <label>
              <span className="label">Emel (untuk resit)</span>
              <input className="input" required type="email" value={guest.email} onChange={(e) => setGuest({ ...guest, email: e.target.value })} />
            </label>
            <label>
              <span className="label">Dewasa</span>
              <input className="input" type="number" min={1} max={60} value={guest.adults} onChange={(e) => setGuest({ ...guest, adults: Math.max(1, +e.target.value) })} />
            </label>
            <label>
              <span className="label">Kanak-kanak</span>
              <input className="input" type="number" min={0} max={60} value={guest.children} onChange={(e) => setGuest({ ...guest, children: Math.max(0, +e.target.value) })} />
            </label>
            <label className="sm:col-span-2">
              <span className="label">Catatan (pilihan)</span>
              <textarea className="input" rows={2} placeholder="Cth: anggaran waktu tiba" value={guest.notes} onChange={(e) => setGuest({ ...guest, notes: e.target.value })} />
            </label>
          </div>
        </section>
      </div>

      {/* Ringkasan */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="card p-5 shadow-sm sm:p-6">
          <h2 className="font-serif text-2xl font-semibold">Ringkasan</h2>
          <p className="mt-1 text-sm text-ink/60">{fmt(checkIn)} → {fmt(checkOut)} · {nights} malam</p>
          <div className="mt-4 space-y-2 border-t border-sand-200 pt-4 text-sm">
            {selected.length === 0 && <p className="text-ink/50">Belum ada bilik dipilih.</p>}
            {selected.map((r) => (
              <div key={r.id} className="flex justify-between gap-3">
                <span>{qty[r.id]} × {r.name}</span>
                <span className="font-medium">{rm(r.total * qty[r.id])}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-sand-200 pt-4">
            <span className="font-medium">Jumlah</span>
            <span className="font-serif text-3xl font-semibold">{rm(total)}</span>
          </div>
          {overCapacity && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              {guests} tetamu melebihi kapasiti bilik dipilih ({capacity} orang). Sila tambah bilik.
            </p>
          )}
          <label className="mt-4 flex gap-2 text-xs text-ink/70">
            <input type="checkbox" className="mt-0.5 accent-bronze" checked={agree} onChange={(e) => setAgree(e.target.checked)} required />
            <span>Saya bersetuju dengan peraturan penginapan{props.policies.length ? ":" : "."}
              {props.policies.length > 0 && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4">{props.policies.map((p) => <li key={p}>{p}</li>)}</ul>
              )}
            </span>
          </label>
          {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button className="btn-dark mt-4 w-full py-3" disabled={submitting || selected.length === 0 || overCapacity || !agree}>
            {submitting ? "Menyediakan bayaran…" : `Bayar ${rm(total)}`}
          </button>
          <p className="mt-3 text-center text-[11px] text-ink/50">
            Bayaran selamat melalui Billplz — FPX online banking & kad. Bilik ditahan selama {props.holdMinutes} minit semasa pembayaran.
          </p>
        </div>
      </aside>
    </form>
  );
}
