import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteChrome";
import { Gallery } from "@/components/Gallery";
import { getRoomType, getSettings } from "@/lib/booking";
import { rm } from "@/lib/format";
import { SITE, waLink } from "@/lib/site";
import { IconBed, IconCheck, IconUsers, IconWhatsApp } from "@/components/Icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const rt = await getRoomType((await params).slug);
  return { title: rt?.name ?? "Bilik" };
}

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const rt = await getRoomType((await params).slug);
  if (!rt) notFound();
  const settings = await getSettings();
  const weekendDays = settings.weekend_nights.map((d) => ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"][d]).join(" & ");

  return (
    <main>
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link href="/#bilik" className="text-sm text-ink/60 hover:text-ink">← Semua bilik</Link>
        <div className="mt-4 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <Gallery images={rt.images} alt={rt.name} />
            <h1 className="mt-8 font-serif text-5xl font-semibold">{rt.name}</h1>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/70">
              <span className="flex items-center gap-2"><IconUsers /> {rt.capacity_note}</span>
              <span className="flex items-center gap-2"><IconBed /> {rt.beds}</span>
              <span>{rt.unit_count} unit tersedia</span>
            </div>
            <p className="mt-6 leading-relaxed text-ink/80">{rt.description}</p>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {rt.amenities.map((g) => (
                <div key={g.group}>
                  <h3 className="font-serif text-xl font-semibold">{g.group}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-ink/80">
                    {g.items.map((it) => (
                      <li key={it} className="flex gap-2"><IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="card p-6 shadow-sm">
              <p className="eyebrow">Harga semalam</p>
              <div className="mt-3 divide-y divide-sand-200 rounded-lg bg-sand-100 px-4">
                {([["Hari biasa", rt.weekday_price], ["Weekend / cuti umum", rt.weekend_price], ["Musim puncak", rt.peak_price]] as const).map(([l, v]) => (
                  <div key={l} className="flex items-baseline justify-between py-2.5">
                    <span className="text-sm text-ink/70">{l}</span>
                    <span className="font-serif text-2xl font-semibold">{rm(v)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink/50">Weekend = malam {weekendDays}. Tarikh cuti umum & musim puncak ditetapkan oleh pengurusan — harga tepat dipaparkan semasa tempahan.</p>
              <Link href={`/tempah?type=${rt.slug}`} className="btn-dark mt-5 w-full py-3">Semak tarikh & tempah</Link>
              <a href={waLink(SITE.whatsapp, `Salam, saya ingin bertanya tentang ${rt.name}.`)} target="_blank" rel="noreferrer" className="btn-ghost mt-2 w-full">
                <IconWhatsApp /> Tanya di WhatsApp
              </a>
              <div className="mt-5 border-t border-sand-200 pt-4 text-xs text-ink/60">
                Daftar masuk {settings.check_in_time} · Daftar keluar {settings.check_out_time}
                <br />Bayaran penuh secara online (FPX / kad) melalui Billplz.
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
