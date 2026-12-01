import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/Gallery";
import { PalmFrond, Sparkle } from "@/components/Palm";
import { RoomBookingCard } from "@/components/RoomBookingCard";
import { getRoomType, getRoomTypes, getSettings } from "@/lib/booking";
import { rm } from "@/lib/format";
import { SITE, waLink } from "@/lib/site";
import { IconBed, IconCheck, IconFlame, IconHome, IconKey, IconPool, IconUsers, IconWave, IconWhatsApp } from "@/components/Icons";

export const dynamic = "force-dynamic";

const OG: Record<string, string> = { "room-a": "/og-room-a.jpg", "room-b": "/og-room-b.jpg", "villa-1": "/og-villa-1.jpg", "villa-2": "/og-villa-2.jpg" };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const rt = await getRoomType((await params).slug);
  if (!rt) return { title: "Bilik" };
  return {
    title: rt.name,
    description: `${rt.name} di Villa Inara Seaview — ${rt.capacity_note}. Dari ${rm(rt.weekday_price)} semalam.`,
    openGraph: {
      title: `${rt.name} · Villa Inara Seaview`,
      description: `${rt.capacity_note}. Dari ${rm(rt.weekday_price)} semalam — tempah online.`,
      images: [{ url: OG[rt.slug] ?? "/og.jpg", width: 1200, height: 630, alt: rt.name }],
    },
    twitter: { card: "summary_large_image" as const, images: [OG[rt.slug] ?? "/og.jpg"] },
    alternates: { canonical: `/bilik/${rt.slug}` },
  };
}

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const rt = await getRoomType((await params).slug);
  if (!rt) notFound();
  const [settings, all] = await Promise.all([getSettings(), getRoomTypes()]);
  const others = all.filter((t) => t.id !== rt.id);

  return (
    <main className="grain relative overflow-hidden pb-24 lg:pb-0">
      <PalmFrond className="pointer-events-none absolute -right-24 top-0 hidden w-[360px] rotate-[190deg] text-bronze/15 lg:block" />
      <div className="container-x relative pt-6">
        <nav className="text-sm text-ink/55" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-ink">Utama</Link> <span className="mx-1.5">/</span>
          <Link href="/#bilik" className="hover:text-ink">Bilik & villa</Link> <span className="mx-1.5">/</span>
          <span className="text-ink">{rt.name}</span>
        </nav>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.3em] text-bronze"><Sparkle className="h-2.5 w-2.5" /> Villa Inara Seaview</p>
            <h1 className="h-display mt-2 text-5xl sm:text-7xl">{rt.name}</h1>
            <p className="mt-2 text-ink/60">{rt.tagline} · {SITE.location}</p>
          </div>
          <a href={waLink(SITE.whatsapp, `Salam, saya ingin bertanya tentang ${rt.name}.`)} target="_blank" rel="noreferrer" className="btn-ghost btn-sm"><IconWhatsApp className="h-3.5 w-3.5" /> Tanya</a>
        </div>
        <div className="mt-6"><Gallery images={rt.images} alt={rt.name} /></div>
      </div>

      <div className="container-x mt-10 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              [IconUsers, "Kapasiti", rt.capacity_note],
              [IconBed, "Katil", rt.beds],
              [IconHome, "Unit", `${rt.unit_count} unit tersedia`],
            ].map(([Icon, l, v]) => {
              const I = Icon as typeof IconUsers;
              return (
                <div key={l as string} className="rounded-2xl border border-sand-200 bg-white p-4 last:col-span-2 sm:last:col-span-1">
                  <I className="h-5 w-5 text-bronze" />
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-ink/50">{l as string}</p>
                  <p className="mt-0.5 text-sm">{v as string}</p>
                </div>
              );
            })}
          </div>

          <p className="mt-8 text-lg leading-relaxed text-ink/80">{rt.description}</p>

          <div className="mt-10 border-t border-sand-200 pt-10">
            <h2 className="h-display text-3xl">Kemudahan</h2>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              {rt.amenities.map((g) => (
                <div key={g.group}>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-ink/55">{g.group}</h3>
                  <ul className="mt-3 space-y-2.5">
                    {g.items.map((it) => (
                      <li key={it} className="flex gap-2.5 text-[15px] text-ink/85"><IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 border-t border-sand-200 pt-10">
            <h2 className="h-display text-3xl">Kemudahan bersama</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {([[IconWave, "Akses pantai"], [IconPool, "Kolam 100 kaki"], [IconFlame, "Kawasan BBQ"], [IconKey, "Self check-in"]] as const).map(([I, l]) => (
                <div key={l} className="flex flex-col items-center gap-2 rounded-2xl bg-sand-100 px-3 py-5 text-center text-sm"><I className="h-6 w-6 text-bronze" />{l}</div>
              ))}
            </div>
          </div>

          {settings.policies.length > 0 && (
            <div className="mt-10 border-t border-sand-200 pt-10">
              <h2 className="h-display text-3xl">Peraturan penginapan</h2>
              <ul className="mt-5 space-y-3">
                {settings.policies.map((p) => <li key={p} className="flex gap-2.5 text-[15px] text-ink/80"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-bronze" />{p}</li>)}
              </ul>
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <RoomBookingCard slug={rt.slug} prices={{ weekday: rt.weekday_price, weekend: rt.weekend_price, peak: rt.peak_price }}
            checkInTime={settings.check_in_time} checkOutTime={settings.check_out_time} />
        </aside>
      </div>

      {others.length > 0 && (
        <section className="container-x mt-20 border-t border-sand-200 py-16">
          <h2 className="h-display text-3xl sm:text-4xl">Pilihan lain</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {others.map((t) => (
              <Link key={t.id} href={`/bilik/${t.slug}`} className="group flex items-center gap-4 rounded-2xl border border-sand-200 bg-white p-3 transition hover:shadow-soft">
                <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-arch bg-sand-200">
                  <Image src={t.images[0]} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <div>
                  <p className="font-serif text-2xl font-semibold leading-none">{t.name}</p>
                  <p className="mt-1 text-sm text-ink/60">dari {rm(t.weekday_price)} / malam</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
