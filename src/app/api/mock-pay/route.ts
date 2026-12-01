import { NextResponse } from "next/server";
import { mockPayments } from "@/lib/billplz";
import { getBookingByRef, recordPayment } from "@/lib/booking";
import { notifyConfirmed } from "@/lib/payment";
import { siteUrl } from "@/lib/site";

// HANYA untuk demo/ujian tanpa akaun Billplz (PAYMENT_MOCK=true).
export async function POST(req: Request) {
  if (!mockPayments()) return new NextResponse("disabled", { status: 404 });
  const form = await req.formData();
  const ref = String(form.get("ref"));
  const b = await getBookingByRef(ref);
  if (!b) return new NextResponse("not found", { status: 404 });
  if (form.get("action") === "pay") {
    const r = await recordPayment({ bookingId: b.id, amount: b.total - b.paid, method: "billplz", reference: `MOCK-${b.ref}-${Date.now()}` });
    if (!r.duplicate) await notifyConfirmed(b.id);
  }
  return NextResponse.redirect(`${siteUrl()}/tempah/${ref}`, 303);
}
