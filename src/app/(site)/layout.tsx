import { SiteFooter, WhatsAppFloat } from "@/components/SiteChrome";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter />
      <WhatsAppFloat />
    </>
  );
}
