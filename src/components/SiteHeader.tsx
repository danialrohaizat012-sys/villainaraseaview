"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { IconMenu, IconWhatsApp, IconX } from "./Icons";

const LINKS = [
  ["/#bilik", "Bilik & Villa"],
  ["/#kemudahan", "Kemudahan"],
  ["/#galeri", "Galeri"],
  ["/#soalan", "Soalan Lazim"],
  ["/#lokasi", "Lokasi"],
] as const;

export function SiteHeader({ waHref }: { waHref: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
    <header className={`sticky top-0 z-40 transition-all duration-300 ${scrolled || open ? "border-b border-sand-200/80 bg-sand-50/85 backdrop-blur-xl" : "border-b border-transparent bg-sand-50"}`}>
      <div className="container-x flex h-16 items-center justify-between sm:h-[72px]">
        <Link href="/" aria-label="Villa Inara Seaview — laman utama"><Logo size="sm" /></Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Utama">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className="rounded-full px-3.5 py-2 text-sm text-ink/70 transition hover:bg-sand-100 hover:text-ink">{label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={waHref} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="hidden h-10 w-10 items-center justify-center rounded-full border border-sand-300 text-ink/70 transition hover:border-ink/30 hover:text-ink sm:flex">
            <IconWhatsApp className="h-[18px] w-[18px]" />
          </a>
          <Link href="/tempah" className="btn-dark px-4 sm:px-5">Tempah</Link>
          <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu" className="flex h-10 w-10 items-center justify-center rounded-full text-ink lg:hidden">
            {open ? <IconX className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
      {open && (
        <div className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto animate-fade-up bg-sand-50 lg:hidden">
          <nav className="container-x flex flex-col py-6" aria-label="Mudah alih">
            {LINKS.map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className="border-b border-sand-200 py-4 font-serif text-3xl font-semibold">{label}</Link>
            ))}
            <div className="mt-8 grid gap-3">
              <Link href="/tempah" className="btn-dark py-3.5 text-base">Semak kekosongan</Link>
              <a href={waHref} target="_blank" rel="noreferrer" className="btn-ghost py-3.5 text-base"><IconWhatsApp /> WhatsApp kami</a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
