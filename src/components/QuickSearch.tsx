"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

function iso(d: Date) {
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function QuickSearch({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const today = iso(new Date());
  const [checkIn, setIn] = useState(today);
  const [checkOut, setOut] = useState(iso(new Date(Date.now() + 86400000)));
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/tempah?in=${checkIn}&out=${checkOut}`);
      }}
      className={`grid gap-3 rounded-2xl bg-white p-3 text-ink shadow-xl sm:grid-cols-[1fr_1fr_auto] ${compact ? "" : "sm:p-4"}`}
    >
      <label className="block">
        <span className="label">Daftar masuk</span>
        <input type="date" className="input" min={today} value={checkIn} required
          onChange={(e) => { setIn(e.target.value); if (e.target.value >= checkOut) setOut(iso(new Date(Date.parse(e.target.value) + 86400000))); }} />
      </label>
      <label className="block">
        <span className="label">Daftar keluar</span>
        <input type="date" className="input" min={checkIn} value={checkOut} required onChange={(e) => setOut(e.target.value)} />
      </label>
      <button className="btn-dark self-end py-2.5">Semak Kekosongan</button>
    </form>
  );
}
