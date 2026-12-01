"use client";
import { usePathname } from "next/navigation";
import { SITE, waLink } from "@/lib/site";
import { IconWhatsApp } from "./Icons";

export function WhatsAppFloat() {
  const path = usePathname();
  // halaman dengan bar bawah melekat di mobile: naikkan butang
  const raised = path.startsWith("/bilik/") || path === "/tempah";
  return (
    <a
      href={waLink(SITE.whatsapp, "Salam, saya ingin bertanya tentang tempahan di Villa Inara Seaview.")}
      target="_blank"
      rel="noreferrer"
      aria-label="WhatsApp kami"
      className={`fixed right-4 z-30 flex items-center justify-center rounded-full bg-[#25D366] p-3.5 text-white shadow-lift transition hover:scale-105 print:hidden sm:bottom-6 sm:right-6 ${raised ? "bottom-5 hidden sm:flex" : "bottom-5"}`}
    >
      <IconWhatsApp className="h-6 w-6" />
    </a>
  );
}
