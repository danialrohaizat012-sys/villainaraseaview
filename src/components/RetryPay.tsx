"use client";
import { useState } from "react";

export function RetryPay({ refCode }: { refCode: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="mt-3">
      <button className="btn-dark btn-sm" disabled={busy}
        onClick={async () => {
          setBusy(true);
          const r = await fetch(`/api/bookings/${refCode}/pay`, { method: "POST" });
          const j = await r.json();
          if (r.ok) window.location.href = j.paymentUrl;
          else { setErr(j.error); setBusy(false); }
        }}>
        {busy ? "Sebentar…" : "Teruskan pembayaran"}
      </button>
      {err && <p className="mt-2 text-xs">{err}</p>}
    </div>
  );
}
