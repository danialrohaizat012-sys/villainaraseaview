import Link from "next/link";
import { Logo } from "./Logo";
import { SITE, waLink } from "@/lib/site";
import { IconInstagram, IconMail, IconPin, IconTikTok, IconWhatsApp } from "./Icons";

export function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  return (
    <header className={`${overlay ? "absolute inset-x-0 top-0 z-30 text-white" : "border-b border-sand-200 bg-sand-50/90 backdrop-blur"}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" aria-label="Laman utama"><Logo light={overlay} /></Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-5">
          <Link href="/#bilik" className="hidden px-2 py-1 opacity-90 hover:opacity-100 sm:inline">Bilik</Link>
          <Link href="/#kemudahan" className="hidden px-2 py-1 opacity-90 hover:opacity-100 sm:inline">Kemudahan</Link>
          <Link href="/#lokasi" className="hidden px-2 py-1 opacity-90 hover:opacity-100 sm:inline">Lokasi</Link>
          <Link href="/tempah" className={overlay ? "btn bg-white text-ink hover:bg-sand-100" : "btn-dark"}>Tempah Sekarang</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-sand-200">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <Logo light size="lg" />
          <p className="mt-4 max-w-xs text-sm text-sand-300/80">
            Dari roomstay yang selesa ke villa keluarga yang elegan — setiap penginapan ialah jemputan untuk berehat
            dan menikmati keindahan pantai.
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow text-bronze-light">Hubungi Kami</p>
          <a className="flex items-center gap-2 hover:text-white" href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer">
            <IconWhatsApp /> {SITE.whatsappDisplay}
          </a>
          <a className="flex items-center gap-2 hover:text-white" href={`mailto:${SITE.email}`}><IconMail /> {SITE.email}</a>
          <p className="flex items-center gap-2"><IconPin /> {SITE.location}</p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow text-bronze-light">Ikuti Kami</p>
          <a className="flex items-center gap-2 hover:text-white" href={SITE.instagram} target="_blank" rel="noreferrer"><IconInstagram /> {SITE.instagramHandle}</a>
          <a className="flex items-center gap-2 hover:text-white" href={SITE.tiktok} target="_blank" rel="noreferrer"><IconTikTok /> {SITE.instagramHandle}</a>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-sand-300/60">
        © {new Date().getFullYear()} {SITE.name}. Hak cipta terpelihara.
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  return (
    <a
      href={waLink(SITE.whatsapp, "Salam, saya ingin bertanya tentang tempahan di Villa Inara Seaview.")}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
    >
      <IconWhatsApp className="h-7 w-7" />
    </a>
  );
}
