import Link from "next/link";
import Image from "next/image";
import { QuickSearch } from "@/components/QuickSearch";
import { GalleryGrid } from "@/components/Gallery";
import { getRoomTypes, getSettings } from "@/lib/booking";
import { rm } from "@/lib/format";
import { SITE, waLink } from "@/lib/site";
import {
  IconBed, IconCar, IconChevron, IconFlame, IconInstagram, IconKey, IconNav, IconPin, IconPool,
  IconTikTok, IconUsers, IconWave, IconWhatsApp, IconWifi,
} from "@/components/Icons";

export const dynamic = "force-dynamic";

const FACILITIES = [
  { icon: IconWave, t: "Akses terus ke pantai", d: "Melangkah keluar terus ke pasir Pantai Senok." },
  { icon: IconPool, t: "Kolam renang 100 kaki", d: "Kolam dikongsi menghadap laut." },
  { icon: IconFlame, t: "Kawasan BBQ", d: "BBQ pit untuk malam santai bersama keluarga." },
  { icon: IconUsers, t: "Ruang berkumpul", d: "Kawasan santai luar yang luas untuk keluarga." },
  { icon: IconKey, t: "Self check-in", d: "Daftar masuk sendiri, tanpa perlu menunggu." },
  { icon: IconCar, t: "Parking & Wi-Fi percuma", d: "Kedai makan & runcit berdekatan." },
];

export default async function Home() {
  const [types, settings] = await Promise.all([getRoomTypes(), getSettings()]);
  const from = types.length ? Math.min(...types.map((t) => t.weekday_price)) : 0;
  const units = types.reduce((a, t) => a + (t.unit_count ?? 0), 0);

  const FAQ = [
    ["Bila waktu daftar masuk & keluar?", `Daftar masuk sendiri (self check-in) dari ${settings.check_in_time}, dan daftar keluar sebelum ${settings.check_out_time}.`],
    ["Bagaimana cara bayaran?", "Bayaran penuh secara online melalui Billplz — FPX (online banking) atau kad debit/kredit. Tempahan disahkan serta-merta selepas bayaran berjaya dan resit dihantar ke emel anda."],
    ["Apa beza harga hari biasa, weekend dan musim puncak?", `Harga weekend dikenakan untuk malam ${settings.weekend_nights.map((d) => ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"][d]).join(" & ")} serta cuti umum. Harga musim puncak dikenakan pada tarikh tertentu seperti cuti sekolah. Harga tepat setiap malam dipaparkan sebelum anda membayar.`],
    ["Adakah extra bed atau toto disediakan?", "Tidak. Sila bawa sendiri jika perlu. Pastikan bilangan tetamu tidak melebihi kapasiti bilik."],
    ["Boleh tempah seluruh resort untuk majlis?", "Boleh — Villa Inara Seaview memuatkan sehingga 60 tetamu. Hubungi kami di WhatsApp untuk pakej rombongan."],
    ["Bagaimana jika saya perlu batal atau tukar tarikh?", "Sila hubungi kami melalui WhatsApp. Pembatalan & pertukaran tarikh tertakluk kepada budi bicara pengurusan."],
  ];

  return (
    <main>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-bronze/10 blur-3xl" />
        <div className="container-x relative grid items-center gap-10 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-16">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 bg-white/70 px-3 py-1 text-xs text-ink/70">
              <IconPin className="h-3.5 w-3.5 text-bronze" /> {SITE.location}
            </span>
            <h1 className="h-display mt-5 text-[44px] sm:text-6xl lg:text-[76px]">
              Rumah percutian anda di tepi <em className="font-serif italic text-bronze">Pantai Senok</em>.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink/70 sm:text-lg">
              Villa keluarga & bilik penginapan dengan akses terus ke pantai, kolam renang 100 kaki dan BBQ —
              tempah dan bayar online dalam beberapa minit.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-ink/70">
              <span className="flex items-center gap-2"><IconWave className="h-4 w-4 text-bronze" /> Akses terus ke pantai</span>
              <span className="flex items-center gap-2"><IconPool className="h-4 w-4 text-bronze" /> Kolam 100 kaki</span>
              <span className="flex items-center gap-2"><IconKey className="h-4 w-4 text-bronze" /> Self check-in</span>
            </div>
          </div>

          <div className="relative h-[380px] animate-fade-up sm:h-[480px] lg:h-[560px]" style={{ animationDelay: ".12s" }}>
            <div className="absolute right-0 top-0 h-full w-[68%] overflow-hidden rounded-arch shadow-lift">
              <Image src="/images/villa-kitchen.jpg" alt="Ruang makan Villa 1 dengan gerbang" fill priority sizes="(min-width:1024px) 34vw, 68vw" className="object-cover" />
            </div>
            <div className="absolute bottom-0 left-0 h-[58%] w-[46%] overflow-hidden rounded-arch border-[6px] border-sand-50 shadow-lift">
              <Image src="/images/beach-pool.jpg" alt="Kolam renang menghadap pantai" fill sizes="(min-width:1024px) 22vw, 46vw" className="object-cover" />
            </div>
            <div className="absolute left-[4%] top-[12%] rounded-2xl bg-white/95 px-4 py-3 shadow-lift backdrop-blur">
              <p className="text-[11px] font-medium uppercase tracking-wider text-ink/50">Bermula</p>
              <p className="font-serif text-3xl font-semibold leading-none">{rm(from)}<span className="font-sans text-xs font-normal text-ink/50"> /malam</span></p>
            </div>
          </div>
        </div>
        <div className="container-x relative z-10 pb-6">
          <QuickSearch />
        </div>
      </section>

      {/* ---------- Angka ---------- */}
      <section className="container-x py-12">
        <dl className="grid grid-cols-2 gap-y-8 border-y border-sand-200 py-8 md:grid-cols-4">
          {[[String(units), "unit penginapan"], ["100 kaki", "kolam renang"], ["60", "tetamu maksimum"], [settings.check_in_time.replace(" PM", " ptg"), "self check-in"]].map(([v, l]) => (
            <div key={l} className="text-center md:border-r md:border-sand-200 md:last:border-0">
              <dt className="h-display text-4xl sm:text-5xl">{v}</dt>
              <dd className="mt-1 text-xs uppercase tracking-[0.18em] text-ink/55">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------- Bilik ---------- */}
      <section id="bilik" className="container-x scroll-mt-20 pb-20 pt-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Penginapan</p>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">Bilik & villa</h2>
            <p className="mt-2 max-w-md text-ink/60">Dari bilik selesa untuk pasangan hingga villa tiga bilik untuk seluruh keluarga.</p>
          </div>
          <Link href="/tempah" className="group inline-flex items-center gap-1 text-sm font-medium text-bronze">
            Semak semua kekosongan <IconChevron className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {types.map((t) => (
            <Link key={t.id} href={`/bilik/${t.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-arch bg-sand-200">
                <Image src={t.images[0]} alt={t.name} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <span className="badge absolute bottom-3 left-3 bg-white/90 text-ink backdrop-blur">{t.unit_count} unit</span>
              </div>
              <div className="mt-4 px-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-[28px] font-semibold leading-none">{t.name}</h3>
                  <p className="whitespace-nowrap text-sm text-ink/60">dari <b className="font-semibold text-ink">{rm(t.weekday_price)}</b></p>
                </div>
                <p className="mt-2 flex items-start gap-2 text-sm text-ink/65"><IconUsers className="mt-0.5 h-4 w-4 shrink-0" /> {t.capacity_note}</p>
                <p className="mt-1 flex items-start gap-2 text-sm text-ink/65"><IconBed className="mt-0.5 h-4 w-4 shrink-0" /> {t.beds}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-ink underline decoration-sand-300 underline-offset-4 transition group-hover:decoration-bronze">
                  Lihat butiran <IconChevron className="h-3.5 w-3.5" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Kemudahan ---------- */}
      <section id="kemudahan" className="scroll-mt-20 bg-ink text-sand-100">
        <div className="container-x grid gap-12 py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:py-28">
          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] overflow-hidden rounded-arch">
              <Image src="/images/beach-pool.jpg" alt="Kolam renang & pantai" fill sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-2 w-40 overflow-hidden rounded-arch border-[6px] border-ink sm:-right-8 sm:w-48">
              <div className="relative aspect-[3/4]"><Image src="/images/villa2-exterior.jpg" alt="Villa 2 tepi kolam" fill sizes="200px" className="object-cover" /></div>
            </div>
          </div>
          <div>
            <p className="eyebrow text-bronze-light">Kemudahan bersama</p>
            <h2 className="h-display mt-2 text-4xl text-white sm:text-5xl">Pantai di depan pintu, kolam di sebelah bilik.</h2>
            <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {FACILITIES.map(({ icon: Icon, t, d }) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-bronze-light"><Icon className="h-5 w-5" /></span>
                  <span><span className="block font-medium text-white">{t}</span><span className="text-sm leading-relaxed text-sand-300/70">{d}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- Rombongan ---------- */}
      <section className="container-x py-16">
        <div className="relative overflow-hidden rounded-3xl bg-bronze px-6 py-10 text-white sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[40px] border-white/10" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">Majlis & rombongan</p>
              <h2 className="h-display mt-2 text-3xl sm:text-4xl">Tempah seluruh resort — sehingga 60 tetamu.</h2>
              <p className="mt-2 max-w-xl text-white/80">2 villa & 10 bilik, kolam, kawasan BBQ dan ruang berkumpul untuk reunion, hari keluarga atau majlis.</p>
            </div>
            <a href={waLink(SITE.whatsapp, "Salam, saya ingin bertanya tentang tempahan seluruh Villa Inara Seaview untuk rombongan.")}
              target="_blank" rel="noreferrer" className="btn shrink-0 bg-white px-6 py-3 text-ink hover:bg-sand-100"><IconWhatsApp /> Tanya pakej rombongan</a>
          </div>
        </div>
      </section>

      {/* ---------- Galeri ---------- */}
      <section id="galeri" className="container-x scroll-mt-20 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Galeri</p>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">Sekilas pandang</h2>
          </div>
          <div className="flex gap-2">
            <a href={SITE.instagram} target="_blank" rel="noreferrer" className="btn-ghost btn-sm"><IconInstagram className="h-3.5 w-3.5" /> Instagram</a>
            <a href={SITE.tiktok} target="_blank" rel="noreferrer" className="btn-ghost btn-sm"><IconTikTok className="h-3.5 w-3.5" /> TikTok</a>
          </div>
        </div>
        <div className="mt-8">
          <GalleryGrid images={["/images/villa-living.jpg", "/images/roomstay-b-bedroom.jpg", "/images/villa1-bedroom2.jpg", "/images/roomstay-b-desk.jpg", "/images/villa-bathroom.jpg"]} />
        </div>
      </section>

      {/* ---------- Soalan lazim ---------- */}
      <section id="soalan" className="scroll-mt-20 border-t border-sand-200 bg-sand-100">
        <div className="container-x grid gap-10 py-20 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="eyebrow">Soalan lazim</p>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">Sebelum anda datang</h2>
            <p className="mt-3 text-ink/60">Tiada jawapan yang anda cari?</p>
            <a href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer" className="btn-ghost mt-4"><IconWhatsApp /> Tanya kami di WhatsApp</a>
          </div>
          <div className="divide-y divide-sand-300 border-y border-sand-300">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[17px] font-medium">
                  {q}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sand-300 transition group-open:rotate-45"><span className="text-lg leading-none">+</span></span>
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-ink/70">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Lokasi ---------- */}
      <section id="lokasi" className="container-x scroll-mt-20 py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
          <div>
            <p className="eyebrow">Lokasi</p>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">Pantai Senok, Bachok</h2>
            <p className="mt-3 flex items-center gap-2 text-ink/70"><IconPin /> {SITE.location}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="card p-4"><p className="label">Daftar masuk</p><p className="font-serif text-2xl font-semibold">{settings.check_in_time}</p></div>
              <div className="card p-4"><p className="label">Daftar keluar</p><p className="font-serif text-2xl font-semibold">{settings.check_out_time}</p></div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn-dark" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapsQuery)}`}><IconNav className="h-4 w-4" /> Google Maps</a>
              <a className="btn-ghost" target="_blank" rel="noreferrer" href={`https://waze.com/ul?q=${encodeURIComponent(SITE.mapsQuery)}`}>Waze</a>
            </div>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200 bg-sand-100 shadow-soft">
            <iframe title="Peta lokasi Villa Inara Seaview" className="h-full w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapsQuery)}&output=embed`} />
          </div>
        </div>
      </section>

      {/* ---------- CTA akhir ---------- */}
      <section className="container-x pb-20">
        <div className="card flex flex-col items-center gap-5 px-6 py-12 text-center shadow-soft">
          <h2 className="h-display text-4xl sm:text-5xl">Sedia untuk bercuti?</h2>
          <p className="max-w-md text-ink/60">Semak kekosongan masa nyata dan sahkan tempahan anda dengan bayaran online yang selamat.</p>
          <Link href="/tempah" className="btn-dark px-7 py-3.5 text-base">Tempah sekarang</Link>
        </div>
      </section>
    </main>
  );
}
