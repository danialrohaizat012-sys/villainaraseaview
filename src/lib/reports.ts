import { sql } from "./db";
import { bookingSelect, type BookingRow } from "./booking";
import { addDays, diffDays, endOfMonth, startOfMonth, todayMY } from "./dates";

export const PRESETS = [
  ["today", "Hari Ini"],
  ["7d", "7 Hari"],
  ["30d", "30 Hari"],
  ["month", "Bulan Ini"],
  ["lastmonth", "Bulan Lepas"],
  ["year", "Tahun Ini"],
  ["all", "Semua"],
] as const;

export type Range = { from: string; to: string; preset: string | null }; // inklusif

export async function resolveRange(sp: Record<string, string | undefined>): Promise<Range> {
  const today = todayMY();
  if (sp.from && sp.to && /^\d{4}-\d{2}-\d{2}$/.test(sp.from) && /^\d{4}-\d{2}-\d{2}$/.test(sp.to) && sp.to >= sp.from) {
    return { from: sp.from, to: sp.to, preset: null };
  }
  const p = sp.p ?? "month";
  switch (p) {
    case "today": return { from: today, to: today, preset: p };
    case "7d": return { from: addDays(today, -6), to: today, preset: p };
    case "30d": return { from: addDays(today, -29), to: today, preset: p };
    case "lastmonth": {
      const s = startOfMonth(addDays(startOfMonth(today), -1));
      return { from: s, to: endOfMonth(s), preset: p };
    }
    case "year": return { from: today.slice(0, 4) + "-01-01", to: today.slice(0, 4) + "-12-31", preset: p };
    case "all": {
      const [r] = await sql<{ min: string | null; max: string | null }[]>`
        select min(check_in)::text min, max(check_in)::text max from bookings where status = 'confirmed'`;
      return { from: r.min ?? today, to: r.max && r.max > today ? r.max : today, preset: p };
    }
    default: return { from: startOfMonth(today), to: endOfMonth(today), preset: "month" };
  }
}

async function periodStats(from: string, to: string) {
  const toEx = addDays(to, 1);
  const [sales] = await sql<{ total: number; n: number }[]>`
    select coalesce(sum(total),0)::float total, count(*)::int n
    from bookings where status = 'confirmed' and check_in between ${from} and ${to}`;
  const [cash] = await sql<{ total: number }[]>`
    select coalesce(sum(amount),0)::float total from payments p join bookings b on b.id = p.booking_id
    where (p.paid_at at time zone 'Asia/Kuala_Lumpur')::date between ${from} and ${to}`;
  const [occ] = await sql<{ booked: number; units: number }[]>`
    select
      coalesce(sum(greatest(0, least(bi.check_out, ${toEx}::date) - greatest(bi.check_in, ${from}::date))),0)::int booked,
      (select count(*)::int from units where active) units
    from booking_items bi join bookings b on b.id = bi.booking_id
    where bi.active and b.status = 'confirmed' and bi.check_in < ${toEx} and bi.check_out > ${from}`;
  const days = diffDays(from, toEx);
  return {
    sales: sales.total,
    salesCount: sales.n,
    cash: cash.total,
    bookedNights: occ.booked,
    capacityNights: occ.units * days,
    occupancy: occ.units * days ? occ.booked / (occ.units * days) : 0,
  };
}

export async function getDashboard(range: Range) {
  const len = diffDays(range.from, range.to) + 1;
  const prevTo = addDays(range.from, -1);
  const prevFrom = addDays(prevTo, -(len - 1));
  const today = todayMY();

  const [cur, prev] = await Promise.all([periodStats(range.from, range.to), periodStats(prevFrom, prevTo)]);

  const monthly = len > 62;
  const series = await sql<{ k: string; total: number }[]>`
    select ${monthly ? sql`to_char(check_in, 'YYYY-MM')` : sql`check_in::text`} k, sum(total)::float total
    from bookings where status = 'confirmed' and check_in between ${range.from} and ${range.to}
    group by 1 order by 1`;

  const unpaid = await sql<BookingRow[]>`
    select ${bookingSelect()} from bookings b
    where b.status = 'confirmed' and b.total - b.paid > 0.005
    order by b.check_in`;

  const arrivals = await sql<BookingRow[]>`
    select ${bookingSelect()} from bookings b where b.status = 'confirmed' and b.check_in = ${today} order by b.created_at`;
  const departures = await sql<BookingRow[]>`
    select ${bookingSelect()} from bookings b where b.status = 'confirmed' and b.check_out = ${today} order by b.created_at`;

  return { cur, prev, series, monthly, unpaid, arrivals, departures, today };
}

export async function exportCsv(from: string, to: string) {
  const rows = await sql<(BookingRow & { methods: string | null })[]>`
    select ${bookingSelect()},
      (select string_agg(distinct method, '/') from payments p where p.booking_id = b.id) methods
    from bookings b where b.check_in between ${from} and ${to} and b.status in ('confirmed','cancelled')
    order by b.check_in, b.created_at`;
  const head = ["No. Tempahan", "Status", "Sumber", "Daftar Masuk", "Daftar Keluar", "Malam", "Bilik", "Nama", "Telefon", "Emel",
    "Dewasa", "Kanak-kanak", "Jumlah (RM)", "Dibayar (RM)", "Baki (RM)", "Kaedah Bayaran", "Dicipta"];
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map((r) =>
    [r.ref, r.status, r.source, r.check_in, r.check_out, r.nights, r.rooms, r.guest_name, r.guest_phone, r.guest_email,
      r.adults, r.children, r.total.toFixed(2), r.paid.toFixed(2), (r.total - r.paid).toFixed(2), r.methods,
      new Date(r.created_at).toISOString()].map(esc).join(","),
  );
  return "﻿" + [head.join(","), ...lines].join("\n");
}
