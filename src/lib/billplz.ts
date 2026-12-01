import { createHmac, timingSafeEqual } from "node:crypto";

const base = () =>
  process.env.BILLPLZ_SANDBOX === "true" ? "https://www.billplz-sandbox.com/api" : "https://www.billplz.com/api";

export const billplzConfigured = () => !!(process.env.BILLPLZ_API_KEY && process.env.BILLPLZ_COLLECTION_ID);
export const mockPayments = () => !billplzConfigured() && process.env.PAYMENT_MOCK === "true";

function authHeader() {
  return "Basic " + Buffer.from(`${process.env.BILLPLZ_API_KEY}:`).toString("base64");
}

export type Bill = {
  id: string;
  url: string;
  paid: boolean;
  state: string;
  amount: number; // sen
  paid_amount: number;
  paid_at: string | null;
  reference_1: string | null;
};

export async function createBill(p: {
  name: string;
  email?: string | null;
  mobile: string;
  amountRM: number;
  description: string;
  callbackUrl: string;
  redirectUrl: string;
  reference: string;
}): Promise<Bill> {
  const body = new URLSearchParams({
    collection_id: process.env.BILLPLZ_COLLECTION_ID!,
    name: p.name.slice(0, 255),
    mobile: p.mobile.replace(/[^\d]/g, ""),
    amount: String(Math.round(p.amountRM * 100)),
    callback_url: p.callbackUrl,
    redirect_url: p.redirectUrl,
    description: p.description.slice(0, 200),
    reference_1_label: "No. Tempahan",
    reference_1: p.reference,
    deliver: "false",
  });
  // Billplz perlukan sekurang-kurangnya email ATAU mobile
  if (p.email) body.set("email", p.email);
  const res = await fetch(`${base()}/v3/bills`, {
    method: "POST",
    headers: { Authorization: authHeader(), "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error("Billplz: " + JSON.stringify(json?.error ?? json));
  return json as Bill;
}

export async function getBill(id: string): Promise<Bill> {
  const res = await fetch(`${base()}/v3/bills/${encodeURIComponent(id)}`, {
    headers: { Authorization: authHeader() },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Billplz getBill ${res.status}`);
  return res.json();
}

/**
 * Sahkan X-Signature Billplz.
 * Sumber: setiap pasangan "key"+"value" (kecuali x_signature), disusun menaik
 * (tidak peka huruf), dicantum dengan "|", kemudian HMAC-SHA256 dengan kunci X-Signature.
 * Untuk redirect, kunci seperti billplz[id] menjadi "billplzid".
 */
export function verifyXSignature(params: Record<string, string>, signature: string | undefined | null) {
  const key = process.env.BILLPLZ_X_SIGNATURE_KEY;
  if (!key || !signature) return false;
  const src = Object.entries(params)
    .filter(([k]) => k !== "x_signature" && k !== "billplzx_signature")
    .map(([k, v]) => k + v)
    .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
    .join("|");
  const expected = createHmac("sha256", key).update(src).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}
