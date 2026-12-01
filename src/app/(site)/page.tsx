import Link from "next/link";
import Image from "next/image";
import { SiteHeader } from "@/components/SiteChrome";
import { QuickSearch } from "@/components/QuickSearch";
import { getRoomTypes, getSettings } from "@/lib/booking";
import { rm } from "@/lib/format";
import { SITE, waLink } from "@/lib/site";
import { IconBed, IconCheck, IconPin, IconUsers, IconWhatsApp } from "@/components/Icons";

export const dynamic = "force-dynamic";

const HIGHLIGHTS = [
  ["Akses terus ke pantai", "Berhadapan Pantai Senok, Bachok"],
  ["Kolam renang 100 kaki", "Kolam dikongsi dengan pemandangan pantai"],
  ["Kawasan BBQ", "Malam santai bersama keluarga"],
  ["Ruang berkumpul keluarga", "Kawasan santai luar yang luas"],
  ["Parking & self check-in", "Masuk bila-bila selepas 3 petang"],
  ["Wi-Fi percuma", "Kedai makan & runcit berdekatan"],
];

export default async function Home() {
  const [types, settings] = await Promise.all([getRoomTypes(), getSettings()]);
  return (
    <main>
      {/* Hero */}
      <section className="relative isolate min-h-[88vh] overflow-hidden">
        <Image src="/images/villa-kitchen.jpg" alt="Villa Inara Seaview" fill priority className="-z-10 object-cover" sizes="100vw" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/70 via-ink/40 to-ink/80" />
        <SiteHeader overlay />
        <div className="mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-end px-4 pb-14 pt-32 text-white sm:px-6">
          <p className="eyebrow text-bronze-light">{SITE.location}</p>
          <h1 className="mt-3 max-w-3xl font-serif text-5xl font-semibold leading-[1.05] sm:text-7xl">
            Percutian tenang di tepi pantai.
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/85 sm:text-lg">
            Family Villa & roomstay moden dengan kolam renang, karaoke dan BBQ — tempah dan bayar terus secara online.
          </p>
          <div className="mt-8 max-w-3xl"><QuickSearch /></div>
        </div>
      </section>

      {/* Bilik */}
      <section id="bilik" className="mx-auto max-w-6xl scroll-mt-10 px-4 py-20 sm:px-6">
        <p className="eyebrow">Penginapan</p>
        <h2 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Pilih ruang anda</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {types.map((t) => (
            <Link key={t.id} href={`/bilik/${t.slug}`} className="group card overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
              <div className="relative aspect-[4/3] overflow-hidden bg-sand-200">
                <Image src={t.images[0]} alt={t.name} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-500 group-hover:scale-105" />
                <span className="badge absolute left-3 top-3 bg-white/90 text-ink">{t.unit_count} unit</span>
              </div>
              <div className="p-5">
                <h3 className="font-serif text-2xl font-semibold">{t.name}</h3>
                <div className="mt-2 space-y-1 text-sm text-ink/70">
                  <p className="flex items-center gap-2"><IconUsers /> {t.capacity_note}</p>
                  <p className="flex items-center gap-2"><IconBed /> {t.beds}</p>
                </div>
                <div className="mt-4 flex items-end justify-between gap-2 border-t border-sand-200 pt-4">
                  <div>
                    <p className="text-xs text-ink/50">Bermula</p>
                    <p className="font-serif text-3xl font-semibold">{rm(t.weekday_price)}<span className="font-sans text-sm font-normal text-ink/50"> /malam</span></p>
                    <p className="text-xs text-ink/50">Weekend {rm(t.weekend_price)} · Puncak {rm(t.peak_price)}</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-sm font-medium text-bronze group-hover:underline">Lihat →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Kemudahan */}
      <section id="kemudahan" className="scroll-mt-10 bg-sand-100">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:items-center">
          <div className="grid grid-cols-2 gap-3">
            <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-xl">
              <Image src="/images/beach-pool.jpg" alt="Kolam renang & pantai" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-xl">
              <Image src="/images/villa2-exterior.jpg" alt="Villa tepi kolam" fill sizes="25vw" className="object-cover" />
            </div>
            <div className="relative aspect-square overflow-hidden rounded-xl">
              <Image src="/images/roomstay-bedroom.jpg" alt="Roomstay" fill sizes="25vw" className="object-cover" />
            </div>
          </div>
          <div>
            <p className="eyebrow">Kemudahan</p>
            <h2 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Semua yang keluarga perlukan</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2">
              {HIGHLIGHTS.map(([t, d]) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bronze/15 text-bronze"><IconCheck className="h-3.5 w-3.5" /></span>
                  <span><span className="block font-medium">{t}</span><span className="text-sm text-ink/60">{d}</span></span>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-xl border border-bronze/30 bg-white p-5">
              <p className="font-serif text-2xl font-semibold">Majlis keluarga atau rombongan?</p>
              <p className="mt-1 text-sm text-ink/70">Seluruh Villa Inara Seaview memuatkan sehingga <b>60 tetamu</b> — 2 villa & 10 bilik.</p>
              <a href={waLink(SITE.whatsapp, "Salam, saya ingin bertanya tentang tempahan seluruh Villa Inara Seaview untuk rombongan.")}
                target="_blank" rel="noreferrer" className="btn-bronze mt-4"><IconWhatsApp /> Tanya pakej rombongan</a>
            </div>
          </div>
        </div>
      </section>

      {/* Galeri */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <p className="eyebrow">Galeri</p>
        <h2 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">Sekilas pandang</h2>
        <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4">
          {["villa-kitchen", "villa-bathroom", "roomstay-desk", "villa-appliances", "roomstay-bathroom", "roomstay-wardrobe", "villa1-bedroom2", "roomstay-b-bedroom"].map((n) => (
            <div key={n} className="relative aspect-square overflow-hidden rounded-xl bg-sand-200">
              <Image src={`/images/${n}.jpg`} alt="" fill sizes="(min-width:768px) 25vw, 50vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* Lokasi & polisi */}
      <section id="lokasi" className="scroll-mt-10 bg-sand-100">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2">
          <div>
            <p className="eyebrow">Lokasi</p>
            <h2 className="mt-2 font-serif text-4xl font-semibold">Pantai Senok, Bachok</h2>
            <p className="mt-3 flex items-center gap-2 text-ink/70"><IconPin /> {SITE.location}</p>
            <div className="mt-6 aspect-[4/3] overflow-hidden rounded-xl border border-sand-200">
              <iframe
                title="Peta lokasi"
                className="h-full w-full"
                loading="lazy"
                src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapsQuery)}&output=embed`}
              />
            </div>
          </div>
          <div>
            <p className="eyebrow">Maklumat penting</p>
            <h2 className="mt-2 font-serif text-4xl font-semibold">Sebelum anda datang</h2>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="card p-4"><p className="label">Daftar masuk</p><p className="font-serif text-2xl font-semibold">{settings.check_in_time}</p></div>
              <div className="card p-4"><p className="label">Daftar keluar</p><p className="font-serif text-2xl font-semibold">{settings.check_out_time}</p></div>
            </div>
            <ul className="mt-6 space-y-3 text-sm text-ink/80">
              {settings.policies.map((p) => (
                <li key={p} className="flex gap-2"><IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-bronze" /> {p}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tempah" className="btn-dark">Tempah Sekarang</Link>
              <a href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer" className="btn-ghost"><IconWhatsApp /> Tanya di WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
