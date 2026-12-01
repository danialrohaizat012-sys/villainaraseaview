import { sql } from "./db";
import { createBill, mockPayments, getBill } from "./billplz";
import { getBookingByRef, recordPayment, type BookingRow } from "./booking";
import { siteUrl } from "./site";
import { normalizePhone } from "./format";
import { notifyBookingConfirmed } from "./email";
import { fmtDate } from "./dates";

/** Cipta bil Billplz (atau URL simulasi) untuk baki tempahan. */
export async function startPayment(b: BookingRow): Promise<string> {
  const amount = Math.round((b.total - b.paid) * 100) / 100;
  if (mockPayments()) return `${siteUrl()}/bayar/mock/${b.ref}`;
  const bill = await createBill({
    name: b.guest_name,
    email: b.guest_email,
    mobile: normalizePhone(b.guest_phone),
    amountRM: amount,
    description: `Villa Inara Seaview ${b.ref}: ${b.rooms} ${fmtDate(b.check_in)} - ${fmtDate(b.check_out)}`,
    callbackUrl: `${siteUrl()}/api/billplz/callback`,
    redirectUrl: `${siteUrl()}/api/billplz/return`,
    reference: b.ref,
  });
  await sql`insert into payment_bills (id, booking_id, amount, url) values (${bill.id}, ${b.id}, ${amount}, ${bill.url})`;
  return bill.url;
}

/**
 * Sumber kebenaran: dapatkan semula bil dari API Billplz, semak status & jumlah,
 * kemudian rekod bayaran. Selamat dipanggil berkali-kali (callback + redirect).
 */
export async function settleBill(billId: string) {
  const [pb] = await sql<{ id: string; booking_id: string; amount: number }[]>`
    select id, booking_id, amount from payment_bills where id = ${billId}`;
  if (!pb) return { ok: false as const, reason: "bil tidak dikenali" };
  const bill = await getBill(billId);
  await sql`update payment_bills set state = ${bill.state} where id = ${billId}`;
  if (!bill.paid) return { ok: false as const, reason: "belum dibayar", bookingId: pb.booking_id };
  const paidRM = (bill.paid_amount ?? bill.amount) / 100;
  const r = await recordPayment({ bookingId: pb.booking_id, amount: paidRM, method: "billplz", reference: bill.id });
  if (!r.duplicate) await notifyConfirmed(pb.booking_id);
  return { ok: true as const, bookingId: pb.booking_id };
}

export async function notifyConfirmed(bookingId: string) {
  const [row] = await sql<{ ref: string }[]>`select ref from bookings where id = ${bookingId}`;
  const b = row && (await getBookingByRef(row.ref));
  if (b) await notifyBookingConfirmed(b);
}
