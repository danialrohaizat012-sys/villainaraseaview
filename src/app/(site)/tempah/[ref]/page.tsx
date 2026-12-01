import Link from "next/link";
import { notFound } from "next/navigation";
import { expireStaleHolds, getBookingByRef, getBookingItems, getSettings } from "@/lib/booking";
import { fmtDateLong } from "@/lib/dates";
import { rm } from "@/lib/format";
import { SITE, waLink } from "@/lib/site";
import { IconAlert, IconCheck, IconClock, IconNav, IconWhatsApp } from "@/components/Icons";
import { LogoMark } from "@/components/Logo";
import { PrintButton } from "@/components/PrintButton";
import { RetryPay } from "@/components/RetryPay";
import { AutoRefresh } from "@/components/AutoRefresh";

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
    confirmed: { icon: IconCheck, ring: "bg-emerald-600 text-white", title: "Tempahan disahkan!", msg: `Terima kasih, ${b.guest_name.split(" ")[0]}. ${process.env.RESEND_API_KEY && b.guest_email ? "Resit telah dihantar ke emel anda." : "Simpan halaman ini sebagai resit anda."} Kami nantikan kedatangan anda.` },
    pending: { icon: IconClock, ring: "bg-amber-500 text-white", title: "Menunggu pembayaran", msg: "Pembayaran belum diterima. Jika anda sudah membayar, halaman ini akan dikemas kini secara automatik." },
    expired: { icon: IconAlert, ring: "bg-red-600 text-white", title: "Tempahan tamat tempoh", msg: "Pembayaran tidak diterima dalam masa yang ditetapkan, jadi bilik telah dilepaskan. Sila buat tempahan baru." },
    cancelled: { icon: IconAlert, ring: "bg-red-600 text-white", title: "Tempahan dibatalkan", msg: "Tempahan ini telah dibatalkan. Hubungi kami jika ada sebarang pertanyaan." },
  }[b.status];
  const Icon = state.icon;

  return (
    <main className="container-x max-w-3xl py-10 sm:py-14">
      {b.status === "pending" && <AutoRefresh seconds={6} />}
      <div className="text-center print:hidden">
        <span className={`mx-auto flex h-16 w-16 animate-fade-up items-center justify-center rounded-full ${state.ring}`}><Icon className="h-8 w-8" /></span>
        <h1 className="h-display mt-5 text-4xl sm:text-5xl">{state.title}</h1>
        <p className="mx-auto mt-3 max-w-md text-ink/65">{state.msg}</p>
        {b.status === "pending" && <div className="mt-5 flex justify-center"><RetryPay refCode={b.ref} /></div>}
      </div>

      <div className="card mt-10 overflow-hidden shadow-soft print:mt-0 print:shadow-none">
        <div className="flex items-start justify-between gap-4 border-b border-dashed border-sand-300 bg-sand-100/60 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <LogoMark className="h-10 w-8 text-bronze" />
            <div>
              <p className="font-semibold">{SITE.name}</p>
              <p className="text-xs text-ink/55">{SITE.location} · {SITE.whatsappDisplay}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] uppercase tracking-wider text-ink/50">No. tempahan</p>
            <p className="font-mono text-lg font-semibold">{b.ref}</p>
          </div>
        </div>

        <div className="grid gap-px bg-sand-200 sm:grid-cols-2">
          <div className="bg-white px-6 py-5 sm:px-8">
            <p className="label">Daftar masuk</p>
            <p className="font-serif text-2xl font-semibold">{fmtDateLong(b.check_in)}</p>
            <p className="text-sm text-ink/55">dari {settings.check_in_time}</p>
          </div>
          <div className="bg-white px-6 py-5 sm:px-8">
            <p className="label">Daftar keluar</p>
            <p className="font-serif text-2xl font-semibold">{fmtDateLong(b.check_out)}</p>
            <p className="text-sm text-ink/55">sebelum {settings.check_out_time}</p>
          </div>
        </div>

        <div className="px-6 py-6 sm:px-8">
          <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div><dt className="label">Tetamu</dt><dd>{b.guest_name}</dd></div>
            <div><dt className="label">Telefon</dt><dd>{b.guest_phone}</dd></div>
            <div><dt className="label">Bilangan</dt><dd>{b.adults} dewasa{b.children ? `, ${b.children} kanak-kanak` : ""} · {b.nights} malam</dd></div>
          </dl>
          <table className="mt-6 w-full text-sm">
            <tbody>
              {items.map((it) => (
                <tr key={it.id} className="border-t border-sand-200">
                  <td className="py-3">{it.room_type}<span className="block text-xs text-ink/50">{it.unit_name}</span></td>
                  <td className="py-3 text-right">{rm(it.subtotal, true)}</td>
                </tr>
              ))}
              <tr className="border-t border-sand-300"><td className="pt-4 font-medium">Jumlah</td><td className="pt-4 text-right font-serif text-2xl font-semibold">{rm(b.total, true)}</td></tr>
              <tr><td className="text-ink/55">Dibayar</td><td className="text-right text-ink/55">{rm(b.paid, true)}</td></tr>
              {balance > 0 && <tr><td className="font-medium text-red-700">Baki</td><td className="text-right font-semibold text-red-700">{rm(balance, true)}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        {b.status === "confirmed" && <PrintButton />}
        {b.status === "confirmed" && (
          <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapsQuery)}`}><IconNav className="h-4 w-4" /> Arah ke lokasi</a>
        )}
        <a className="btn-ghost" target="_blank" rel="noreferrer" href={waLink(SITE.whatsapp, `Salam, saya ingin bertanya tentang tempahan ${b.ref}.`)}><IconWhatsApp /> WhatsApp kami</a>
        {(b.status === "expired" || b.status === "cancelled") && <Link href="/tempah" className="btn-dark">Buat tempahan baru</Link>}
      </div>
    </main>
  );
}
