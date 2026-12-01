"use server";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sql } from "@/lib/db";
import { SESSION_COOKIE, createSessionToken, requireAdmin } from "@/lib/auth";
import { BookingError, cancelBooking, createBooking, freeUnits, recordPayment } from "@/lib/booking";
import { isISODate } from "@/lib/dates";

export type ActionState = { error?: string; ok?: string } | undefined;

// ---------- Auth ----------
export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const [a] = await sql<{ id: number; email: string; name: string; password_hash: string }[]>`
    select * from admins where email = ${email}`;
  if (!a || !(await bcrypt.compare(password, a.password_hash))) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: "Emel atau kata laluan salah." };
  }
  const token = await createSessionToken({ id: a.id, email: a.email, name: a.name });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

function refresh() {
  revalidatePath("/admin", "layout");
}

// ---------- Tempahan ----------
export async function receivePayment(_: ActionState, form: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const id = String(form.get("bookingId"));
  const amount = Number(form.get("amount"));
  const method = String(form.get("method") || "cash") as "cash" | "transfer" | "other";
  if (!(amount > 0)) return { error: "Jumlah tidak sah." };
  await recordPayment({ bookingId: id, amount, method, note: String(form.get("note") || "") || null, receivedBy: s.name });
  refresh();
  return { ok: "Bayaran direkod." };
}

/** Butang cepat "Terima Baki" — rekod baki penuh sebagai tunai. */
export async function receiveBalance(form: FormData) {
  const s = await requireAdmin();
  const id = String(form.get("bookingId"));
  const [b] = await sql<{ total: number; paid: number }[]>`select total, paid from bookings where id = ${id}`;
  if (b && b.total - b.paid > 0) {
    await recordPayment({ bookingId: id, amount: b.total - b.paid, method: (String(form.get("method") || "cash") as "cash"), receivedBy: s.name });
  }
  refresh();
}

export async function setCheckIn(form: FormData) {
  await requireAdmin();
  const id = String(form.get("bookingId"));
  const undo = form.get("undo") === "1";
  await sql`update bookings set checked_in_at = ${undo ? null : new Date()}, updated_at = now() where id = ${id}`;
  refresh();
}

export async function setCheckOut(form: FormData) {
  await requireAdmin();
  const id = String(form.get("bookingId"));
  const undo = form.get("undo") === "1";
  await sql`update bookings set checked_out_at = ${undo ? null : new Date()}, updated_at = now() where id = ${id}`;
  refresh();
}

export async function cancelBookingAction(form: FormData) {
  await requireAdmin();
  await cancelBooking(String(form.get("bookingId")), String(form.get("reason") || "") || undefined);
  refresh();
}

export async function saveAdminNotes(form: FormData) {
  await requireAdmin();
  await sql`update bookings set admin_notes = ${String(form.get("admin_notes") || "") || null}, updated_at = now()
            where id = ${String(form.get("bookingId"))}`;
  refresh();
}

export async function moveUnit(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const itemId = Number(form.get("itemId"));
  const unitId = Number(form.get("unitId"));
  try {
    await sql`update booking_items set unit_id = ${unitId} where id = ${itemId}`;
  } catch (e) {
    if (String((e as { code?: string }).code) === "23P01") return { error: "Unit itu sudah ditempah pada tarikh yang sama." };
    throw e;
  }
  refresh();
  return { ok: "Unit dikemas kini." };
}

// ---------- Tempahan manual ----------
const Manual = z.object({
  checkIn: z.string().refine(isISODate, "Tarikh masuk"),
  checkOut: z.string().refine(isISODate, "Tarikh keluar"),
  guestName: z.string().trim().min(2, "Nama"),
  guestPhone: z.string().trim().min(8, "Telefon"),
  guestEmail: z.string().trim().email().optional().or(z.literal("")),
  adults: z.coerce.number().int().min(1),
  children: z.coerce.number().int().min(0),
  source: z.enum(["walkin", "whatsapp", "other"]),
  unitIds: z.array(z.coerce.number().int()).min(1, "Pilih sekurang-kurangnya satu unit"),
  total: z.string().optional(),
  paid: z.coerce.number().min(0),
  method: z.enum(["cash", "transfer", "other"]),
  notes: z.string().optional(),
});

export async function createManualBooking(_: ActionState, form: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const parsed = Manual.safeParse({ ...Object.fromEntries(form), unitIds: form.getAll("unitIds") });
  if (!parsed.success) return { error: "Sila semak: " + parsed.error.issues.map((i) => i.message).join(", ") };
  const d = parsed.data;

  const units = await sql<{ id: number; room_type_id: number }[]>`select id, room_type_id from units where id in ${sql(d.unitIds)}`;
  const byType = new Map<number, number[]>();
  for (const u of units) byType.set(u.room_type_id, [...(byType.get(u.room_type_id) ?? []), u.id]);

  let created: { id: string; ref: string; total: number };
  try {
    created = await createBooking({
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      items: [...byType].map(([roomTypeId, unitIds]) => ({ roomTypeId, qty: unitIds.length, unitIds })),
      guestName: d.guestName,
      guestPhone: d.guestPhone,
      guestEmail: d.guestEmail || null,
      adults: d.adults,
      children: d.children,
      notes: d.notes || null,
      source: d.source,
      status: "confirmed",
      totalOverride: d.total ? Number(d.total) : null,
    });
  } catch (e) {
    if (e instanceof BookingError) return { error: e.message };
    if (String((e as { code?: string }).code) === "23P01") return { error: "Unit sudah ditempah pada tarikh itu." };
    throw e;
  }
  if (d.paid > 0) {
    await recordPayment({ bookingId: created.id, amount: Math.min(d.paid, created.total), method: d.method, receivedBy: s.name });
  }
  refresh();
  redirect(`/admin/tempahan/${created.id}`);
}

// ---------- Tutup tarikh ----------
export async function createBlock(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const start = String(form.get("start"));
  const end = String(form.get("end"));
  const unitIds = form.getAll("unitIds").map(Number).filter(Boolean);
  const reason = String(form.get("reason") || "") || null;
  if (!isISODate(start) || !isISODate(end) || end <= start) return { error: "Julat tarikh tidak sah (tarikh akhir eksklusif)." };
  if (!unitIds.length) return { error: "Pilih sekurang-kurangnya satu unit." };
  const free = await freeUnits(start, end);
  const busy = unitIds.filter((id) => !free.some((f) => f.id === id));
  if (busy.length) return { error: "Sesetengah unit sudah ada tempahan / tutup pada tarikh itu. Batal atau pindahkan dahulu." };
  for (const id of unitIds) await sql`insert into blocks (unit_id, start_date, end_date, reason) values (${id}, ${start}, ${end}, ${reason})`;
  refresh();
  return { ok: `${unitIds.length} unit ditutup.` };
}

export async function deleteBlock(form: FormData) {
  await requireAdmin();
  await sql`delete from blocks where id = ${Number(form.get("blockId"))}`;
  refresh();
}

// ---------- Tetapan ----------
export async function saveRoomType(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = Number(form.get("id"));
  const weekday = Number(form.get("weekday_price"));
  const weekend = Number(form.get("weekend_price"));
  if (!(weekday > 0 && weekend > 0)) return { error: "Harga tidak sah." };
  await sql`update room_types set
      name = ${String(form.get("name"))}, weekday_price = ${weekday}, weekend_price = ${weekend},
      max_guests = ${Number(form.get("max_guests"))}, capacity_note = ${String(form.get("capacity_note"))},
      beds = ${String(form.get("beds"))}, description = ${String(form.get("description"))},
      active = ${form.get("active") === "on"}
    where id = ${id}`;
  revalidatePath("/", "layout");
  return { ok: "Disimpan." };
}

export async function saveUnit(form: FormData) {
  await requireAdmin();
  await sql`update units set name = ${String(form.get("name"))}, note = ${String(form.get("note") || "") || null},
            active = ${form.get("active") === "on"} where id = ${Number(form.get("id"))}`;
  revalidatePath("/", "layout");
}

export async function addSpecialRate(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const start = String(form.get("start"));
  const end = String(form.get("end") || start);
  const label = String(form.get("label") || "") || null;
  if (!isISODate(start) || !isISODate(end) || end < start) return { error: "Tarikh tidak sah." };
  const entries = [...form.entries()].filter(([k, v]) => k.startsWith("price_") && String(v).trim() !== "");
  if (!entries.length) return { error: "Masukkan sekurang-kurangnya satu harga." };
  for (const [k, v] of entries) {
    const rtId = Number(k.slice(6));
    await sql`
      insert into special_rates (room_type_id, date, price, label)
      select ${rtId}, d::date, ${Number(v)}, ${label} from generate_series(${start}::date, ${end}::date, '1 day') d
      on conflict (room_type_id, date) do update set price = excluded.price, label = excluded.label`;
  }
  revalidatePath("/", "layout");
  return { ok: "Harga khas disimpan." };
}

export async function deleteSpecialRate(form: FormData) {
  await requireAdmin();
  await sql`delete from special_rates where label is not distinct from ${String(form.get("label") || "") || null}
            and date between ${String(form.get("start"))} and ${String(form.get("end"))}`;
  revalidatePath("/", "layout");
}

export async function saveSettings(_: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();
  const weekend = form.getAll("weekend_nights").map(Number);
  const policies = String(form.get("policies") || "").split("\n").map((s) => s.trim()).filter(Boolean);
  const rows: [string, unknown][] = [
    ["weekend_nights", weekend],
    ["check_in_time", String(form.get("check_in_time"))],
    ["check_out_time", String(form.get("check_out_time"))],
    ["hold_minutes", Math.max(10, Math.min(120, Number(form.get("hold_minutes")) || 30))],
    ["policies", policies],
  ];
  for (const [k, v] of rows) {
    await sql`insert into settings (key, value) values (${k}, ${sql.json(v as never)})
              on conflict (key) do update set value = excluded.value`;
  }
  revalidatePath("/", "layout");
  return { ok: "Tetapan disimpan." };
}

export async function changePassword(_: ActionState, form: FormData): Promise<ActionState> {
  const s = await requireAdmin();
  const cur = String(form.get("current"));
  const next = String(form.get("next"));
  if (next.length < 8) return { error: "Kata laluan baru minimum 8 aksara." };
  const [a] = await sql<{ password_hash: string }[]>`select password_hash from admins where id = ${s.id}`;
  if (!a || !(await bcrypt.compare(cur, a.password_hash))) return { error: "Kata laluan semasa salah." };
  await sql`update admins set password_hash = ${await bcrypt.hash(next, 10)} where id = ${s.id}`;
  return { ok: "Kata laluan ditukar." };
}
