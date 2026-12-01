import { NextResponse } from "next/server";
import { verifyXSignature } from "@/lib/billplz";
import { settleBill } from "@/lib/payment";

// Billplz POST (form-urlencoded) ke sini selepas bayaran — server-to-server.
export async function POST(req: Request) {
  const form = await req.formData();
  const params: Record<string, string> = {};
  form.forEach((v, k) => (params[k] = String(v)));
  if (!verifyXSignature(params, params.x_signature)) {
    console.warn("[billplz callback] X-Signature tidak sah", params.id);
    return new NextResponse("invalid signature", { status: 401 });
  }
  try {
    await settleBill(params.id);
  } catch (e) {
    console.error("[billplz callback]", e);
    return new NextResponse("error", { status: 500 }); // Billplz akan cuba semula
  }
  return new NextResponse("OK");
}
