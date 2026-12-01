import Link from "next/link";
import Image from "next/image";
import { QuickSearch } from "@/components/QuickSearch";
import { GalleryGrid } from "@/components/Gallery";
import { PalmFrond, Sparkle, WaveDivider } from "@/components/Palm";
import { getRoomTypes, getSettings } from "@/lib/booking";
import { rm } from "@/lib/format";
import { SITE, siteUrl, waLink } from "@/lib/site";
import {
  IconBed, IconCalendar, IconCar, IconChevron, IconFlame, IconInstagram, IconKey, IconNav, IconPin, IconPool,
  IconSparkle, IconTikTok, IconUsers, IconWave, IconWhatsApp,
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
const MARQUEE = ["Akses terus ke pantai", "Kolam renang 100 kaki", "Kawasan BBQ", "Self check-in", "Wi-Fi percuma", "Sehingga 60 tetamu", "Parking luas"];

export default async function Home() {
  const [types, settings] = await Promise.all([getRoomTypes(), getSettings()]);
  const from = types.length ? Math.min(...types.map((t) => t.weekday_price)) : 0;
  const units = types.reduce((a, t) => a + (t.unit_count ?? 0), 0);
  const weekendNames = settings.weekend_nights.map((d) => ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"][d]).join(" & ");

  const FAQ = [
    ["Bila waktu daftar masuk & keluar?", `Daftar masuk sendiri (self check-in) dari ${settings.check_in_time}, dan daftar keluar sebelum ${settings.check_out_time}.`],
    ["Bagaimana cara bayaran?", "Bayaran penuh secara online melalui Billplz — FPX (online banking) atau kad debit/kredit. Tempahan disahkan serta-merta selepas bayaran berjaya."],
    ["Apa beza harga hari biasa, weekend dan musim puncak?", `Harga weekend dikenakan untuk malam ${weekendNames} serta cuti umum. Harga musim puncak dikenakan pada tarikh tertentu seperti cuti sekolah. Harga tepat setiap malam dipaparkan sebelum anda membayar.`],
    ["Adakah extra bed atau toto disediakan?", "Tidak. Sila bawa sendiri jika perlu. Pastikan bilangan tetamu tidak melebihi kapasiti bilik."],
    ["Boleh tempah seluruh resort untuk majlis?", "Boleh — Villa Inara Seaview memuatkan sehingga 60 tetamu. Hubungi kami di WhatsApp untuk pakej rombongan."],
    ["Bagaimana jika saya perlu batal atau tukar tarikh?", "Sila hubungi kami melalui WhatsApp. Pembatalan & pertukaran tarikh tertakluk kepada budi bicara pengurusan."],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: SITE.name,
    url: siteUrl(),
    image: `${siteUrl()}/og.jpg`,
    telephone: "+" + SITE.whatsapp,
    email: SITE.email,
    address: { "@type": "PostalAddress", addressLocality: "Bachok", addressRegion: "Kelantan", addressCountry: "MY", streetAddress: "Pantai Senok" },
    priceRange: `RM${from}+`,
    checkinTime: settings.check_in_time,
    checkoutTime: settings.check_out_time,
    amenityFeature: FACILITIES.map((f) => ({ "@type": "LocationFeatureSpecification", name: f.t, value: true })),
    sameAs: [SITE.instagram, SITE.tiktok],
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* ---------- Hero ---------- */}
      <section className="grain relative overflow-hidden">
        <PalmFrond className="sway pointer-events-none absolute -left-24 -top-16 hidden w-[380px] text-bronze/25 lg:block" strokeWidth={1.1} />
        <div className="container-x relative grid items-center gap-8 pb-10 pt-4 sm:pt-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-14">
          {/* imej — di atas pada mobile */}
          <div className="relative order-first mx-auto h-[400px] w-full max-w-[440px] animate-fade-up sm:h-[480px] lg:order-last lg:mx-0 lg:h-[580px] lg:max-w-none" style={{ animationDelay: ".1s" }}>
            <PalmFrond className="sway pointer-events-none absolute -top-6 left-[2%] w-[230px] text-bronze/60 [--r:-35deg] sm:w-[300px]" strokeWidth={1.2} />
            <div className="absolute right-0 top-0 h-full w-[74%] overflow-hidden rounded-arch shadow-lift lg:w-[70%]">
              <Image src="/images/beach-pool.jpg" alt="Kolam renang 100 kaki menghadap Pantai Senok" fill priority quality={85} sizes="(min-width:1024px) 36vw, 74vw" className="object-cover" />
            </div>
            <div className="absolute bottom-0 left-0 h-[52%] w-[44%] overflow-hidden rounded-arch border-[6px] border-sand-50 shadow-lift">
              <Image src="/images/villa-kitchen.jpg" alt="Ruang makan Villa 1" fill quality={85} sizes="(min-width:1024px) 20vw, 44vw" className="object-cover" />
            </div>
            <div className="absolute left-0 top-[10%] rounded-2xl bg-white/95 px-4 py-3 shadow-lift backdrop-blur sm:left-[2%]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/50">Bermula</p>
              <p className="font-serif text-3xl font-semibold leading-none">{rm(from)}<span className="font-sans text-xs font-normal text-ink/50"> /malam</span></p>
            </div>
          </div>

          <div className="animate-fade-up text-center lg:text-left">
            <p className="flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.35em] text-bronze lg:justify-start">
              <Sparkle className="h-2.5 w-2.5" /> Stay · Relax · Enjoy <Sparkle className="h-2.5 w-2.5" />
            </p>
            <h1 className="h-display mt-5 text-[46px] sm:text-[64px] lg:text-[80px]">
              Bangun dengan bunyi <span className="inline-block font-script text-[1.12em] font-normal leading-[0.7] text-bronze">ombak</span>,<br className="hidden sm:block" /> tidur dengan tenang.
            </h1>
            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-ink/70 sm:text-lg lg:mx-0">
              Villa keluarga & bilik penginapan dengan akses terus ke Pantai Senok, kolam renang 100 kaki dan BBQ — tempah dan bayar online dalam beberapa minit.
            </p>
            <p className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-sand-300 bg-white/70 px-3.5 py-1.5 text-xs text-ink/70">
              <IconPin className="h-3.5 w-3.5 text-bronze" /> {SITE.location}
            </p>
          </div>
        </div>
        <div className="container-x relative z-20 pb-10">
          <QuickSearch />
        </div>
      </section>

      {/* ---------- Marquee ---------- */}
      <div className="overflow-hidden border-y border-ink bg-ink py-3.5 text-sand-100" aria-hidden>
        <div className="marquee flex w-max">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {MARQUEE.map((m) => (
                <span key={m + k} className="flex items-center gap-6 px-6 font-serif text-xl italic sm:text-2xl">
                  {m} <Sparkle className="h-3 w-3 text-bronze-light" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Bilik ---------- */}
      <section id="bilik" className="container-x scroll-mt-20 py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Penginapan · {units} unit</p>
            <h2 className="h-display mt-2 text-4xl sm:text-6xl">Pilih ruang <span className="font-script font-normal text-bronze">anda</span></h2>
          </div>
          <Link href="/tempah" className="group inline-flex items-center gap-1 text-sm font-medium text-bronze">
            Semak semua kekosongan <IconChevron className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {types.map((t, i) => (
            <Link key={t.id} href={`/bilik/${t.slug}`} className={`group block ${i % 2 === 1 ? "lg:mt-12" : ""}`}>
              <div className="relative aspect-[4/5] overflow-hidden rounded-arch bg-sand-200 shadow-soft">
                <Image src={t.images[0]} alt={t.name} fill quality={85} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/55 to-transparent" />
                <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold shadow">
                  {rm(t.weekday_price)} <span className="font-normal text-ink/55">/ malam</span>
                </span>
                <span className="absolute bottom-4 right-4 text-xs font-medium text-white/90">{t.unit_count} unit</span>
              </div>
              <div className="mt-5 px-1">
                <p className="font-serif text-sm italic text-bronze">0{i + 1}</p>
                <h3 className="font-serif text-[32px] font-semibold leading-none">{t.name}</h3>
                <p className="mt-3 flex items-start gap-2 text-sm text-ink/65"><IconUsers className="mt-0.5 h-4 w-4 shrink-0" /> {t.capacity_note}</p>
                <p className="mt-1 flex items-start gap-2 text-sm text-ink/65"><IconBed className="mt-0.5 h-4 w-4 shrink-0" /> {t.beds}</p>
                <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium underline decoration-sand-300 underline-offset-4 transition group-hover:decoration-bronze">
                  Lihat & tempah <IconChevron className="h-3.5 w-3.5" />
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Pakej harga (gaya poster) ---------- */}
      <section className="grain relative overflow-hidden bg-sand-100">
        <WaveDivider className="text-sand-50" flip />
        <PalmFrond className="pointer-events-none absolute -right-28 top-24 hidden w-[420px] rotate-[200deg] text-bronze/20 md:block" strokeWidth={1.1} />
        <div className="container-x relative py-16 sm:py-20">
          <div className="text-center">
            <p className="flex items-center justify-center gap-3 text-[11px] font-semibold uppercase tracking-[0.35em] text-bronze"><Sparkle className="h-2.5 w-2.5" /> Harga terkini <Sparkle className="h-2.5 w-2.5" /></p>
            <h2 className="h-display mt-3 text-4xl sm:text-6xl">Pakej <span className="font-script font-normal text-bronze">penginapan</span></h2>
            <p className="mx-auto mt-3 max-w-lg text-ink/60">Harga semalam seunit. Weekend = malam {weekendNames}.</p>
          </div>
          <div className="mx-auto mt-10 max-w-4xl space-y-4">
            {types.map((t) => (
              <Link key={t.id} href={`/bilik/${t.slug}`} className="group grid items-center gap-4 rounded-3xl border border-sand-300/70 bg-white/80 p-3 shadow-soft backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lift sm:grid-cols-[180px_1fr] sm:p-4">
                <div className="relative hidden h-32 overflow-hidden rounded-2xl bg-sand-200 sm:block">
                  <Image src={t.images[0]} alt="" fill sizes="180px" className="object-cover transition duration-700 group-hover:scale-105" />
                </div>
                <div>
                  <div className="flex items-baseline justify-between gap-3 px-1">
                    <h3 className="font-serif text-3xl font-semibold">{t.name}</h3>
                    <span className="truncate text-xs text-ink/50">{t.tagline}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {([["Hari biasa", "Biasa", t.weekday_price, IconCalendar], ["Weekend / cuti", "Weekend", t.weekend_price, IconCalendar], ["Musim puncak", "Puncak", t.peak_price, IconSparkle]] as const).map(([l, short, v, I]) => (
                      <div key={l} className="rounded-2xl bg-sand-100 px-3 py-2.5 text-center">
                        <p className="flex items-center justify-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-ink/50"><I className="hidden h-3 w-3 sm:block" /> <span className="sm:hidden">{short}</span><span className="hidden sm:inline">{l}</span></p>
                        <p className="mt-0.5 font-serif text-2xl font-semibold sm:text-3xl">{rm(v)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <WaveDivider className="text-ink" />
      </section>

      {/* ---------- Kemudahan ---------- */}
      <section id="kemudahan" className="relative scroll-mt-20 overflow-hidden bg-ink text-sand-100">
        <PalmFrond className="pointer-events-none absolute -left-24 bottom-0 w-[420px] rotate-[-30deg] text-white/[.06]" strokeWidth={1.2} />
        <div className="container-x relative grid gap-14 py-20 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:py-24">
          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] overflow-hidden rounded-arch">
              <Image src="/images/villa2-exterior.jpg" alt="Villa 2 di tepi kolam" fill quality={85} sizes="(min-width:1024px) 40vw, 90vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-6 -right-2 w-40 overflow-hidden rounded-arch border-[6px] border-ink sm:-right-8 sm:w-48">
              <div className="relative aspect-[3/4]"><Image src="/images/beach-pool.jpg" alt="Pantai & kolam" fill sizes="200px" className="object-cover" /></div>
            </div>
            <p className="absolute -left-2 top-6 rotate-[-8deg] font-script text-5xl text-bronze-light sm:-left-10">Stay with us</p>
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
      <section className="container-x py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-bronze px-6 py-10 text-white sm:px-12 sm:py-14">
          <PalmFrond className="pointer-events-none absolute -right-10 -top-10 w-[320px] rotate-[160deg] text-white/15" strokeWidth={1.3} />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">Majlis & rombongan</p>
              <h2 className="h-display mt-2 text-3xl sm:text-5xl">Seluruh resort, <span className="font-script font-normal">untuk anda.</span></h2>
              <p className="mt-3 max-w-xl text-white/85">2 villa & 10 bilik — sehingga 60 tetamu. Kolam, BBQ dan ruang berkumpul untuk reunion, hari keluarga atau majlis.</p>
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
            <h2 className="h-display mt-2 text-4xl sm:text-6xl">Sekilas <span className="font-script font-normal text-bronze">pandang</span></h2>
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
      <section id="soalan" className="grain scroll-mt-20 border-t border-sand-200 bg-sand-100">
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
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sand-300 transition group-open:rotate-45 group-open:border-ink group-open:bg-ink group-open:text-white"><span className="text-lg leading-none">+</span></span>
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
          <div className="aspect-[4/3] overflow-hidden rounded-[2rem] border border-sand-200 bg-sand-100 shadow-soft">
            <iframe title="Peta lokasi Villa Inara Seaview" className="h-full w-full" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapsQuery)}&output=embed`} />
          </div>
        </div>
      </section>

      {/* ---------- CTA akhir ---------- */}
      <section className="container-x pb-20">
        <div className="grain relative flex flex-col items-center gap-5 overflow-hidden rounded-[2rem] border border-sand-200 bg-sand-100 px-6 py-14 text-center">
          <PalmFrond className="pointer-events-none absolute -left-16 -top-10 w-[260px] rotate-[20deg] text-bronze/25" />
          <PalmFrond className="pointer-events-none absolute -bottom-12 -right-16 w-[260px] rotate-[200deg] text-bronze/25" />
          <p className="font-script text-4xl text-bronze">Stay with us</p>
          <h2 className="h-display text-4xl sm:text-5xl">Sedia untuk bercuti?</h2>
          <p className="max-w-md text-ink/60">Semak kekosongan masa nyata dan sahkan tempahan anda dengan bayaran online yang selamat.</p>
          <Link href="/tempah" className="btn-dark px-7 py-3.5 text-base">Tempah sekarang</Link>
        </div>
      </section>
    </main>
  );
}
