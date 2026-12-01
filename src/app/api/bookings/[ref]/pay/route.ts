import { NextResponse } from "next/server";
import { expireStaleHolds, getBookingByRef } from "@/lib/booking";
import { startPayment } from "@/lib/payment";

export async function POST(_req: Request, { params }: { params: Promise<{ ref: string }> }) {
  await expireStaleHolds();
  const b = await getBookingByRef((await params).ref);
  if (!b) return NextResponse.json({ error: "Tempahan tidak dijumpai." }, { status: 404 });
  if (b.status !== "pending") return NextResponse.json({ error: "Tempahan ini tidak lagi menunggu bayaran." }, { status: 409 });
  try {
    return NextResponse.json({ paymentUrl: await startPayment(b) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Gagal memulakan pembayaran." }, { status: 500 });
  }
}
