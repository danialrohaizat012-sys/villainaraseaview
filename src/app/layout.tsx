import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: `${SITE.name} — Villa & Roomstay, Pantai Senok Bachok`, template: `%s · ${SITE.name}` },
  description:
    "Villa keluarga & roomstay tepi pantai di Pantai Senok, Bachok, Kelantan. Kolam renang, karaoke, BBQ. Tempah & bayar terus secara online.",
  openGraph: { images: ["/images/villa-banner.jpg"] },
};

export const viewport: Viewport = { themeColor: "#2a211b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ms">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Allura&family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
