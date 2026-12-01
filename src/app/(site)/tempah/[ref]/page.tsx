import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteChrome";
import { expireStaleHolds, getBookingByRef, getBookingItems, getSettings } from "@/lib/booking";
import { fmtDateLong } from "@/lib/dates";
import { rm } from "@/lib/format";
import { SITE, waLink } from "@/lib/site";
import { IconWhatsApp } from "@/components/Icons";
import { PrintButton } from "@/components/PrintButton";
import { RetryPay } from "@/components/RetryPay";

export const dynamic = "force-dynamic";
export const metadata = { title: "Status Tempahan", robots: { index: false } };

export default async function BookingStatus({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  await expireStaleHolds();
  const b = await getBookingByRef(ref);
  if (!b) notFound();
  const [items, settings] = await Promise.all([getBookingItems(b.id), getSettings()]);
  const balance = Math.max(0, b.total - b.paid);

  const state = {
    confirmed: { title: "Tempahan disahkan!", tone: "bg-emerald-50 text-emerald-800 border-emerald-200", msg: "Terima kasih. Resit telah dihantar ke emel anda. Jumpa di Villa Inara Seaview!" },
    pending: { title: "Menunggu pembayaran", tone: "bg-amber-50 text-amber-800 border-amber-200", msg: "Pembayaran belum diterima. Jika anda sudah membayar, halaman ini akan dikemas kini dalam beberapa saat — sila muat semula." },
    expired: { title: "Tempahan tamat tempoh", tone: "bg-red-50 text-red-800 border-red-200", msg: "Pembayaran tidak diterima dalam masa yang ditetapkan, jadi bilik telah dilepaskan. Sila buat tempahan baru." },
    cancelled: { title: "Tempahan dibatalkan", tone: "bg-red-50 text-red-800 border-red-200", msg: "Tempahan ini telah dibatalkan. Hubungi kami jika ada sebarang pertanyaan." },
  }[b.status];

  return (
    <main>
      <div className="print:hidden"><SiteHeader /></div>
      <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className={`rounded-xl border p-5 print:hidden ${state.tone}`}>
          <h1 className="font-serif text-3xl font-semibold">{state.title}</h1>
          <p className="mt-1 text-sm">{state.msg}</p>
          {b.status === "pending" && <RetryPay refCode={b.ref} />}
        </div>

        <div className="card mt-6 p-6 sm:p-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="eyebrow">Resit tempahan</p>
              <p className="mt-1 font-mono text-2xl font-semibold">{b.ref}</p>
            </div>
            <div className="text-right text-xs text-ink/60">
              <p className="font-semibold text-ink">{SITE.name}</p>
              <p>{SITE.location}</p>
              <p>{SITE.whatsappDisplay}</p>
            </div>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-sand-200 pt-6 text-sm">
            <div><dt className="label">Tetamu</dt><dd>{b.guest_name}</dd></div>
            <div><dt className="label">Telefon</dt><dd>{b.guest_phone}</dd></div>
            <div><dt className="label">Daftar masuk</dt><dd>{fmtDateLong(b.check_in)}<br /><span className="text-ink/60">dari {settings.check_in_time}</span></dd></div>
            <div><dt className="label">Daftar keluar</dt><dd>{fmtDateLong(b.check_out)}<br /><span className="text-ink/60">sebelum {settings.check_out_time}</span></dd></div>
            <div><dt className="label">Tetamu</dt><dd>{b.adults} dewasa{b.children ? `, ${b.children} kanak-kanak` : ""}</dd></div>
            <div><dt className="label">Tempoh</dt><dd>{b.nights} malam</dd></div>
          </dl>

          <table className="mt-6 w-full border-t border-sand-200 text-sm">
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-b border-sand-100">
                  <td className="py-3">{it.room_type}<span className="block text-xs text-ink/50">{it.unit_name}</span></td>
                  <td className="py-3 text-right">{rm(it.subtotal, true)}</td>
                </tr>
              ))}
              <tr><td className="pt-4 font-medium">Jumlah</td><td className="pt-4 text-right font-semibold">{rm(b.total, true)}</td></tr>
              <tr><td className="text-ink/60">Dibayar</td><td className="text-right text-ink/60">{rm(b.paid, true)}</td></tr>
              {balance > 0 && <tr><td className="font-medium text-red-700">Baki</td><td className="text-right font-semibold text-red-700">{rm(balance, true)}</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          {b.status === "confirmed" && <PrintButton />}
          <a className="btn-ghost" target="_blank" rel="noreferrer" href={waLink(SITE.whatsapp, `Salam, saya ingin bertanya tentang tempahan ${b.ref}.`)}>
            <IconWhatsApp /> WhatsApp kami
          </a>
          {(b.status === "expired" || b.status === "cancelled") && <Link href="/tempah" className="btn-dark">Buat tempahan baru</Link>}
        </div>
      </div>
    </main>
  );
}
