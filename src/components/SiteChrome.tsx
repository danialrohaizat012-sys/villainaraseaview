import Link from "next/link";
import { Logo } from "./Logo";
import { SiteHeader as Header } from "./SiteHeader";
import { SITE, waLink } from "@/lib/site";
import { IconInstagram, IconMail, IconPin, IconTikTok, IconWhatsApp } from "./Icons";

export function SiteHeader() {
  return <Header waHref={waLink(SITE.whatsapp, "Salam, saya ingin bertanya tentang Villa Inara Seaview.")} />;
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-sand-200">
      <div className="container-x grid gap-10 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo light size="md" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-sand-300/75">
            Villa keluarga & bilik penginapan dengan akses terus ke Pantai Senok — berehat, berenang dan berkumpul bersama orang tersayang.
          </p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow text-bronze-light">Terokai</p>
          <Link className="block text-sand-300/80 hover:text-white" href="/#bilik">Bilik & Villa</Link>
          <Link className="block text-sand-300/80 hover:text-white" href="/#kemudahan">Kemudahan</Link>
          <Link className="block text-sand-300/80 hover:text-white" href="/#soalan">Soalan Lazim</Link>
          <Link className="block text-sand-300/80 hover:text-white" href="/tempah">Tempah sekarang</Link>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow text-bronze-light">Hubungi</p>
          <a className="flex items-center gap-2 text-sand-300/80 hover:text-white" href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer"><IconWhatsApp /> {SITE.whatsappDisplay}</a>
          <a className="flex items-center gap-2 break-all text-sand-300/80 hover:text-white" href={`mailto:${SITE.email}`}><IconMail /> {SITE.email}</a>
          <p className="flex items-start gap-2 text-sand-300/80"><IconPin className="mt-0.5 h-4 w-4 shrink-0" /> {SITE.location}</p>
        </div>
        <div className="space-y-3 text-sm">
          <p className="eyebrow text-bronze-light">Ikuti</p>
          <a className="flex items-center gap-2 text-sand-300/80 hover:text-white" href={SITE.instagram} target="_blank" rel="noreferrer"><IconInstagram /> Instagram</a>
          <a className="flex items-center gap-2 text-sand-300/80 hover:text-white" href={SITE.tiktok} target="_blank" rel="noreferrer"><IconTikTok /> TikTok</a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-6 text-xs text-sand-300/50 sm:flex-row">
          <span>© {new Date().getFullYear()} {SITE.name}. Hak cipta terpelihara.</span>
          <span>Bayaran selamat melalui Billplz · FPX & kad</span>
        </div>
      </div>
    </footer>
  );
}

export { WhatsAppFloat } from "./WhatsAppFloat";
