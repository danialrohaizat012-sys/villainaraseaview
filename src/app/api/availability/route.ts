import { NextResponse } from "next/server";
import { getAvailability } from "@/lib/booking";
import { diffDays, isISODate, todayMY } from "@/lib/dates";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const checkIn = url.searchParams.get("in");
  const checkOut = url.searchParams.get("out");
  if (!isISODate(checkIn) || !isISODate(checkOut)) return NextResponse.json({ error: "Tarikh tidak sah." }, { status: 400 });
  if (checkIn < todayMY()) return NextResponse.json({ error: "Tarikh daftar masuk sudah lepas." }, { status: 400 });
  const n = diffDays(checkIn, checkOut);
  if (n < 1 || n > 30) return NextResponse.json({ error: "Tempoh penginapan mesti 1–30 malam." }, { status: 400 });

  const rows = await getAvailability(checkIn, checkOut);
  return NextResponse.json({
    nights: n,
    rooms: rows.map((r) => ({
      id: r.roomType.id,
      slug: r.roomType.slug,
      name: r.roomType.name,
      image: r.roomType.images[1] ?? r.roomType.images[0],
      capacityNote: r.roomType.capacity_note,
      beds: r.roomType.beds,
      maxGuests: r.roomType.max_guests,
      available: r.available,
      nightly: r.nightly,
      total: r.total,
    })),
  });
}
