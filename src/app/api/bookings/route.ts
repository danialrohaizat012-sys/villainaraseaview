import { NextResponse } from "next/server";
import { z } from "zod";
import { BookingError, createBooking, getBookingByRef } from "@/lib/booking";
import { isISODate, todayMY } from "@/lib/dates";
import { startPayment } from "@/lib/payment";
import { billplzConfigured, mockPayments } from "@/lib/billplz";

const Body = z.object({
  checkIn: z.string().refine(isISODate),
  checkOut: z.string().refine(isISODate),
  items: z.array(z.object({ roomTypeId: z.number().int(), qty: z.number().int().min(0).max(12) })).min(1),
  guestName: z.string().trim().min(2).max(120),
  guestPhone: z.string().trim().regex(/^[+\d][\d\s-]{8,16}$/, "No. telefon tidak sah"),
  guestEmail: z.string().trim().email().max(200),
  adults: z.number().int().min(1).max(60),
  children: z.number().int().min(0).max(60),
  notes: z.string().max(1000).optional().nullable(),
  agree: z.literal(true),
});

export async function POST(req: Request) {
  if (!billplzConfigured() && !mockPayments()) {
    return NextResponse.json({ error: "Sistem bayaran belum dikonfigurasi. Sila hubungi kami melalui WhatsApp." }, { status: 503 });
  }
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Sila semak maklumat: " + parsed.error.issues.map((i) => i.path.join(".") || i.message).join(", ") }, { status: 400 });
  }
  const d = parsed.data;
  if (d.checkIn < todayMY()) return NextResponse.json({ error: "Tarikh daftar masuk sudah lepas." }, { status: 400 });

  try {
    const created = await createBooking({
      checkIn: d.checkIn,
      checkOut: d.checkOut,
      items: d.items,
      guestName: d.guestName,
      guestPhone: d.guestPhone,
      guestEmail: d.guestEmail,
      adults: d.adults,
      children: d.children,
      notes: d.notes,
      source: "online",
      status: "pending",
    });
    const booking = (await getBookingByRef(created.ref))!;
    const paymentUrl = await startPayment(booking);
    return NextResponse.json({ ref: created.ref, paymentUrl });
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: 409 });
    if (String((e as { code?: string })?.code) === "23P01")
      return NextResponse.json({ error: "Maaf, bilik baru sahaja ditempah orang lain. Sila cuba lagi." }, { status: 409 });
    console.error("[bookings] ", e);
    return NextResponse.json({ error: "Ralat sistem. Sila cuba lagi atau hubungi kami melalui WhatsApp." }, { status: 500 });
  }
}
