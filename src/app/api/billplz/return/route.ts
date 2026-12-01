import { NextResponse } from "next/server";
import { verifyXSignature } from "@/lib/billplz";
import { settleBill } from "@/lib/payment";
import { sql } from "@/lib/db";
import { siteUrl } from "@/lib/site";

// Pelayar tetamu kembali ke sini: ?billplz[id]=..&billplz[paid]=..&billplz[paid_at]=..&billplz[x_signature]=..
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const params: Record<string, string> = {};
  sp.forEach((v, k) => {
    const m = k.match(/^billplz\[(.+)\]$/);
    if (m) params["billplz" + m[1]] = v;
  });
  const billId = params.billplzid;
  if (!billId) return NextResponse.redirect(siteUrl() + "/");

  const [pb] = await sql<{ ref: string }[]>`
    select b.ref from payment_bills pb join bookings b on b.id = pb.booking_id where pb.id = ${billId}`;
  if (!pb) return NextResponse.redirect(siteUrl() + "/");

  // Tandatangan sah → selesaikan segera (callback mungkin lambat). settleBill tetap sahkan dengan API Billplz.
  if (verifyXSignature(params, params.billplzx_signature)) {
    try { await settleBill(billId); } catch (e) { console.error("[billplz return]", e); }
  }
  return NextResponse.redirect(`${siteUrl()}/tempah/${pb.ref}`);
}
