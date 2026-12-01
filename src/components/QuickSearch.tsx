"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconCalendar, IconMinus, IconPlus, IconUsers } from "./Icons";

const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const addDay = (s: string, n = 1) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export function Stepper({ value, onChange, min = 0, max = 60, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; label: string }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Kurangkan ${label}`}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 bg-white text-ink transition hover:border-ink/40 disabled:opacity-30"><IconMinus className="h-3.5 w-3.5" /></button>
      <span className="w-6 text-center text-sm font-semibold tabular-nums" aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Tambah ${label}`}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-sand-300 bg-white text-ink transition hover:border-ink/40 disabled:opacity-30"><IconPlus className="h-3.5 w-3.5" /></button>
    </div>
  );
}

export function QuickSearch({ type }: { type?: string }) {
  const router = useRouter();
  const today = iso(new Date());
  const [checkIn, setIn] = useState(today);
  const [checkOut, setOut] = useState(addDay(today));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [guestsOpen, setGuestsOpen] = useState(false);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/tempah?in=${checkIn}&out=${checkOut}&ad=${adults}&ch=${children}${type ? `&type=${type}` : ""}`);
      }}
      className="relative grid gap-px overflow-visible rounded-3xl border border-sand-200 bg-sand-200 shadow-lift sm:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <label className="flex flex-col gap-0.5 rounded-t-3xl bg-white px-5 py-3 sm:rounded-l-3xl sm:rounded-tr-none">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/55"><IconCalendar className="h-3.5 w-3.5" /> Daftar masuk</span>
        <input type="date" className="bg-transparent text-sm font-medium outline-none" min={today} value={checkIn} required
          onChange={(e) => { setIn(e.target.value); if (e.target.value >= checkOut) setOut(addDay(e.target.value)); }} />
      </label>
      <label className="flex flex-col gap-0.5 bg-white px-5 py-3">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/55"><IconCalendar className="h-3.5 w-3.5" /> Daftar keluar</span>
        <input type="date" className="bg-transparent text-sm font-medium outline-none" min={addDay(checkIn)} value={checkOut} required onChange={(e) => setOut(e.target.value)} />
      </label>
      <div className="relative bg-white">
        <button type="button" onClick={() => setGuestsOpen(!guestsOpen)} aria-expanded={guestsOpen} className="flex h-full w-full flex-col gap-0.5 px-5 py-3 text-left">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink/55"><IconUsers className="h-3.5 w-3.5" /> Tetamu</span>
          <span className="text-sm font-medium">{adults} dewasa{children ? `, ${children} kanak-kanak` : ""}</span>
        </button>
        {guestsOpen && (
          <div className="absolute left-0 right-0 top-full z-20 mt-2 space-y-4 rounded-2xl border border-sand-200 bg-white p-4 shadow-lift sm:left-auto sm:w-72">
            <div className="flex items-center justify-between"><span className="text-sm"><b className="font-medium">Dewasa</b><span className="block text-xs text-ink/50">13 tahun ke atas</span></span><Stepper label="dewasa" value={adults} onChange={setAdults} min={1} /></div>
            <div className="flex items-center justify-between"><span className="text-sm"><b className="font-medium">Kanak-kanak</b><span className="block text-xs text-ink/50">Bawah 12 tahun</span></span><Stepper label="kanak-kanak" value={children} onChange={setChildren} /></div>
            <button type="button" onClick={() => setGuestsOpen(false)} className="btn-ghost btn-sm w-full">Selesai</button>
          </div>
        )}
      </div>
      <div className="rounded-b-3xl bg-white p-2 sm:rounded-r-3xl sm:rounded-bl-none">
        <button className="btn-dark h-full w-full px-6 py-3.5 text-[15px]">Semak kekosongan</button>
      </div>
    </form>
  );
}
