import { SiteFooter, SiteHeader, WhatsAppFloat } from "@/components/SiteChrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#kandungan" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Langkau ke kandungan</a>
      <div className="print:hidden"><SiteHeader /></div>
      <div id="kandungan">{children}</div>
      <div className="print:hidden"><SiteFooter /></div>
      <WhatsAppFloat />
    </>
  );
}
