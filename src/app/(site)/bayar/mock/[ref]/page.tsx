import { notFound } from "next/navigation";
import { mockPayments } from "@/lib/billplz";
import { getBookingByRef } from "@/lib/booking";
import { rm } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function MockPay({ params }: { params: Promise<{ ref: string }> }) {
  if (!mockPayments()) notFound();
  const b = await getBookingByRef((await params).ref);
  if (!b) notFound();
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="card w-full max-w-md p-8 text-center">
        <span className="badge bg-amber-100 text-amber-800">MOD DEMO — tiada wang sebenar</span>
        <h1 className="mt-4 font-serif text-3xl font-semibold">Simulasi Billplz</h1>
        <p className="mt-2 text-sm text-ink/60">{b.ref} · {b.guest_name}</p>
        <p className="mt-6 font-serif text-5xl font-semibold">{rm(b.total - b.paid, true)}</p>
        <form action="/api/mock-pay" method="post" className="mt-8 grid gap-2">
          <input type="hidden" name="ref" value={b.ref} />
          <button name="action" value="pay" className="btn-dark py-3">Bayar (berjaya)</button>
          <button name="action" value="cancel" className="btn-ghost">Batal bayaran</button>
        </form>
      </div>
    </main>
  );
}
