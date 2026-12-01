import { sql } from "./db";
import { dow, eachNight, diffDays } from "./dates";

export type AmenityGroup = { group: string; items: string[] };
export type RoomType = {
  id: number;
  slug: string;
  name: string;
  short_name: string;
  tagline: string | null;
  description: string | null;
  max_guests: number;
  capacity_note: string | null;
  beds: string | null;
  weekday_price: number;
  weekend_price: number;
  peak_price: number;
  amenities: AmenityGroup[];
  images: string[];
  sort_order: number;
  active: boolean;
  unit_count?: number;
};

export type Settings = {
  weekend_nights: number[];
  check_in_time: string;
  check_out_time: string;
  hold_minutes: number;
  policies: string[];
};

const DEFAULT_SETTINGS: Settings = {
  weekend_nights: [5, 6],
  check_in_time: "3:00 PM",
  check_out_time: "12:00 PM",
  hold_minutes: 30,
  policies: [],
};

export async function getSettings(): Promise<Settings> {
  const rows = await sql<{ key: string; value: unknown }[]>`select key, value from settings`;
  const s: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const r of rows) s[r.key] = r.value;
  return s as Settings;
}

export async function getRoomTypes(includeInactive = false): Promise<RoomType[]> {
  return sql<RoomType[]>`
    select rt.*, (select count(*)::int from units u where u.room_type_id = rt.id and u.active) as unit_count
    from room_types rt
    where ${includeInactive} or rt.active
    order by rt.sort_order, rt.id`;
}

export async function getRoomType(slug: string) {
  const [rt] = await sql<RoomType[]>`
    select rt.*, (select count(*)::int from units u where u.room_type_id = rt.id and u.active) as unit_count
    from room_types rt where slug = ${slug} and active`;
  return rt ?? null;
}

/** Batalkan tempahan 'pending' yang tamat tempoh tahan (tidak dibayar). */
export async function expireStaleHolds() {
  await sql.begin(async (tx) => {
    const expired = await tx<{ id: string }[]>`
      update bookings set status = 'expired', updated_at = now()
      where status = 'pending' and hold_expires_at < now()
      returning id`;
    if (expired.length) {
      await tx`update booking_items set active = false where booking_id in ${tx(expired.map((e) => e.id))}`;
    }
  });
}

export type Tier = "weekday" | "weekend" | "holiday" | "peak";
export type NightPrice = { date: string; price: number; tier: Tier; label?: string | null };
export const TIER_LABEL: Record<Tier, string> = {
  weekday: "Hari biasa",
  weekend: "Weekend",
  holiday: "Cuti umum",
  peak: "Musim puncak",
};

export async function getDateTags(from: string, toExclusive: string) {
  const rows = await sql<{ date: string; kind: "holiday" | "peak"; label: string | null }[]>`
    select date, kind, label from date_tags where date >= ${from} and date < ${toExclusive}`;
  return new Map(rows.map((r) => [r.date, r]));
}

/** Tier harga satu malam: musim puncak > cuti umum > weekend > hari biasa. */
export function nightTier(date: string, settings: Settings, tag?: { kind: "holiday" | "peak" }): Tier {
  if (tag?.kind === "peak") return "peak";
  if (tag?.kind === "holiday") return "holiday";
  return settings.weekend_nights.includes(dow(date)) ? "weekend" : "weekday";
}

export function tierPrice(rt: RoomType, tier: Tier) {
  return tier === "peak" ? rt.peak_price : tier === "weekday" ? rt.weekday_price : rt.weekend_price;
}

/** Harga setiap malam untuk satu jenis bilik. */
export async function priceStay(rt: RoomType, checkIn: string, checkOut: string, settings?: Settings) {
  const s = settings ?? (await getSettings());
  const tags = await getDateTags(checkIn, checkOut);
  const nightly: NightPrice[] = eachNight(checkIn, checkOut).map((d) => {
    const tag = tags.get(d);
    const tier = nightTier(d, s, tag);
    return { date: d, tier, price: tierPrice(rt, tier), label: tag?.label ?? null };
  });
  const total = nightly.reduce((a, n) => a + n.price, 0);
  return { nightly, total };
}

/** Senarai unit yang kosong (tiada tempahan aktif atau tutup tarikh) bagi julat tarikh. */
export async function freeUnits(
  checkIn: string,
  checkOut: string,
  roomTypeId?: number,
  db: typeof sql = sql,
  excludeBookingId?: string,
) {
  return db<{ id: number; name: string; room_type_id: number; note: string | null }[]>`
    select u.id, u.name, u.room_type_id, u.note from units u
    where u.active
      and (${roomTypeId ?? null}::int is null or u.room_type_id = ${roomTypeId ?? null})
      and not exists (
        select 1 from booking_items bi
        where bi.unit_id = u.id and bi.active
          and (${excludeBookingId ?? null}::uuid is null or bi.booking_id <> ${excludeBookingId ?? null})
          and bi.check_in < ${checkOut} and bi.check_out > ${checkIn})
      and not exists (
        select 1 from blocks b
        where b.unit_id = u.id and b.start_date < ${checkOut} and b.end_date > ${checkIn})
    order by u.sort_order, u.id`;
}

export type AvailabilityRow = {
  roomType: RoomType;
  available: number;
  nightly: NightPrice[];
  total: number;
};

export async function getAvailability(checkIn: string, checkOut: string): Promise<AvailabilityRow[]> {
  await expireStaleHolds();
  const [types, settings, free] = await Promise.all([getRoomTypes(), getSettings(), freeUnits(checkIn, checkOut)]);
  return Promise.all(
    types.map(async (rt) => {
      const { nightly, total } = await priceStay(rt, checkIn, checkOut, settings);
      return { roomType: rt, available: free.filter((u) => u.room_type_id === rt.id).length, nightly, total };
    }),
  );
}

export function genRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) s += chars[b % chars.length];
  return "VIS-" + s;
}

export class BookingError extends Error {}

export type NewBooking = {
  checkIn: string;
  checkOut: string;
  items: { roomTypeId: number; qty: number; unitIds?: number[] }[];
  guestName: string;
  guestPhone: string;
  guestEmail?: string | null;
  adults: number;
  children: number;
  notes?: string | null;
  source: "online" | "walkin" | "whatsapp" | "other";
  status: "pending" | "confirmed";
  /** Override jumlah (admin sahaja), cth. diskaun */
  totalOverride?: number | null;
};

/**
 * Cipta tempahan secara atomik. Kunci advisory memastikan dua tetamu tidak
 * merebut unit yang sama; kekangan EXCLUDE di DB menjadi jaminan terakhir.
 */
export async function createBooking(b: NewBooking) {
  const nights = diffDays(b.checkIn, b.checkOut);
  if (nights < 1) throw new BookingError("Tarikh daftar keluar mesti selepas daftar masuk.");
  if (nights > 30) throw new BookingError("Maksimum 30 malam bagi setiap tempahan.");
  const items = b.items.filter((i) => i.qty > 0);
  if (!items.length) throw new BookingError("Sila pilih sekurang-kurangnya satu bilik.");

  await expireStaleHolds();
  const settings = await getSettings();
  const types = await getRoomTypes(true);

  const capacity = items.reduce((a, i) => a + (types.find((t) => t.id === i.roomTypeId)?.max_guests ?? 0) * i.qty, 0);
  if (b.source === "online" && b.adults + b.children > capacity) {
    throw new BookingError(`Bilangan tetamu melebihi kapasiti bilik dipilih (maks ${capacity} orang).`);
  }

  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(424242)`;
    const lines: { rt: RoomType; unitId: number; nightly: NightPrice[]; subtotal: number }[] = [];

    for (const it of items) {
      const rt = types.find((t) => t.id === it.roomTypeId);
      if (!rt) throw new BookingError("Jenis bilik tidak sah.");
      const free = await freeUnits(b.checkIn, b.checkOut, rt.id, tx as unknown as typeof sql);
      let chosen: number[];
      if (it.unitIds?.length) {
        const bad = it.unitIds.filter((id) => !free.some((f) => f.id === id));
        if (bad.length) throw new BookingError(`Unit dipilih untuk ${rt.name} tidak kosong pada tarikh tersebut.`);
        chosen = it.unitIds;
      } else {
        if (free.length < it.qty)
          throw new BookingError(`Maaf, hanya ${free.length} unit ${rt.name} yang kosong pada tarikh tersebut.`);
        chosen = free.slice(0, it.qty).map((f) => f.id);
      }
      const { nightly, total } = await priceStay(rt, b.checkIn, b.checkOut, settings);
      for (const unitId of chosen) lines.push({ rt, unitId, nightly, subtotal: total });
    }

    const computed = lines.reduce((a, l) => a + l.subtotal, 0);
    const total = b.totalOverride != null ? b.totalOverride : computed;
    const ref = genRef();
    const hold = b.status === "pending" ? new Date(Date.now() + settings.hold_minutes * 60000) : null;

    const [booking] = await tx<{ id: string; ref: string }[]>`
      insert into bookings (ref, status, source, guest_name, guest_phone, guest_email, adults, children,
                            check_in, check_out, nights, total, notes, hold_expires_at, seen_at)
      values (${ref}, ${b.status}, ${b.source}, ${b.guestName}, ${b.guestPhone}, ${b.guestEmail ?? null},
              ${b.adults}, ${b.children}, ${b.checkIn}, ${b.checkOut}, ${nights}, ${total}, ${b.notes ?? null},
              ${hold}, ${b.source === "online" ? null : new Date()})
      returning id, ref`;

    for (const l of lines) {
      await tx`
        insert into booking_items (booking_id, unit_id, room_type_id, check_in, check_out, nightly, subtotal)
        values (${booking.id}, ${l.unitId}, ${l.rt.id}, ${b.checkIn}, ${b.checkOut}, ${tx.json(l.nightly)}, ${l.subtotal})`;
    }
    return { id: booking.id, ref: booking.ref, total };
  });
}

export type BookingRow = {
  id: string;
  ref: string;
  status: "pending" | "confirmed" | "cancelled" | "expired";
  source: string;
  guest_name: string;
  guest_phone: string;
  guest_email: string | null;
  adults: number;
  children: number;
  check_in: string;
  check_out: string;
  nights: number;
  total: number;
  paid: number;
  notes: string | null;
  admin_notes: string | null;
  hold_expires_at: Date | null;
  checked_in_at: Date | null;
  checked_out_at: Date | null;
  seen_at: Date | null;
  created_at: Date;
  rooms: string; // ringkasan, cth "Roomstay B (Bilik 8)"
};

export const bookingSelect = () => sql`
  b.*,
  coalesce((
    select string_agg(rt.short_name || ' (' || u.name || ')', ', ' order by u.sort_order)
    from booking_items bi join units u on u.id = bi.unit_id join room_types rt on rt.id = bi.room_type_id
    where bi.booking_id = b.id
  ), '') as rooms`;

export async function getBookingByRef(ref: string) {
  const [b] = await sql<BookingRow[]>`select ${bookingSelect()} from bookings b where b.ref = ${ref}`;
  return b ?? null;
}

export async function getBookingItems(bookingId: string) {
  return sql<{
    id: number; unit_id: number; unit_name: string; room_type: string; nightly: NightPrice[]; subtotal: number;
  }[]>`
    select bi.id, bi.unit_id, u.name as unit_name, rt.name as room_type, bi.nightly, bi.subtotal
    from booking_items bi join units u on u.id = bi.unit_id join room_types rt on rt.id = bi.room_type_id
    where bi.booking_id = ${bookingId} order by u.sort_order`;
}

/** Rekod bayaran & kemas kini status. Idempotent bagi rujukan Billplz yang sama. */
export async function recordPayment(p: {
  bookingId: string;
  amount: number;
  method: "billplz" | "cash" | "transfer" | "other";
  reference?: string | null;
  note?: string | null;
  receivedBy?: string | null;
}) {
  return sql.begin(async (tx) => {
    const [booking] = await tx<{ id: string; status: string; total: number }[]>`
      select id, status, total from bookings where id = ${p.bookingId} for update`;
    if (!booking) throw new BookingError("Tempahan tidak dijumpai.");

    const inserted = await tx`
      insert into payments (booking_id, amount, method, reference, note, received_by)
      values (${p.bookingId}, ${p.amount}, ${p.method}, ${p.reference ?? null}, ${p.note ?? null}, ${p.receivedBy ?? null})
      on conflict do nothing returning id`;
    if (!inserted.length) return { duplicate: true };

    // Tempahan yang tamat tempoh tetapi dibayar lewat: cuba aktifkan semula jika unit masih kosong
    if (booking.status === "expired" || booking.status === "cancelled") {
      try {
        await tx.savepoint((sp) => sp`update booking_items set active = true where booking_id = ${p.bookingId}`);
      } catch (e) {
        if (String((e as { code?: string })?.code) !== "23P01") throw e;
        // unit telah diambil orang lain — rekod bayaran, admin perlu refund / susun semula
        await tx`update bookings set paid = paid + ${p.amount}, updated_at = now(),
                 admin_notes = coalesce(admin_notes || E'\n', '') ||
                   ${"⚠ Bayaran diterima selepas tempoh tahan tamat tetapi unit sudah ditempah. Perlu refund / susun semula."}
                 where id = ${p.bookingId}`;
        return { duplicate: false, conflict: true };
      }
    }
    await tx`
      update bookings set paid = paid + ${p.amount}, status = 'confirmed', hold_expires_at = null, updated_at = now()
      where id = ${p.bookingId}`;
    return { duplicate: false, conflict: false };
  });
}

export async function cancelBooking(id: string, reason?: string) {
  await sql.begin(async (tx) => {
    await tx`update bookings set status = 'cancelled', updated_at = now(),
             admin_notes = case when ${reason ?? null}::text is null then admin_notes
                           else coalesce(admin_notes || E'\n', '') || 'Batal: ' || ${reason ?? null} end
             where id = ${id}`;
    await tx`update booking_items set active = false where booking_id = ${id}`;
  });
}
