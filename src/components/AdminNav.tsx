"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { IconCalendar, IconExternal, IconGrid, IconList, IconLogout, IconMenu, IconPlusCircle, IconSettings, IconX } from "./Icons";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: IconGrid, exact: true },
  { href: "/admin/tempahan", label: "Tempahan", icon: IconList, badge: true },
  { href: "/admin/kalendar", label: "Kalendar", icon: IconCalendar },
  { href: "/admin/tambah", label: "Tambah / Tutup", icon: IconPlusCircle },
  { href: "/admin/tetapan", label: "Tetapan", icon: IconSettings },
];

export function AdminNav({ newCount, userName, logout }: { newCount: number; userName: string; logout: () => Promise<void> }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const content = (
    <>
      <div className="flex items-center justify-center border-b border-white/10 py-6"><Logo light /></div>
      <p className="px-6 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">Menu</p>
      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((n) => {
          const active = n.exact ? path === n.href : path.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${active ? "bg-bronze text-white" : "text-white/75 hover:bg-white/5 hover:text-white"}`}>
              <n.icon />
              <span className="flex-1">{n.label}</span>
              {n.badge && newCount > 0 && <span className="rounded-full bg-red-500 px-1.5 text-[10px] font-semibold text-white">{newCount}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-white/10 px-3 py-4 text-sm text-white/70">
        <a href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 hover:text-white"><IconExternal /> Lihat Laman</a>
        <form action={logout}>
          <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:text-white"><IconLogout /> Log Keluar</button>
        </form>
        <p className="px-3 pt-2 text-[11px] text-white/40">{userName}</p>
      </div>
    </>
  );
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-ink px-4 py-3 lg:hidden">
        <Logo light size="sm" />
        <button onClick={() => setOpen(true)} className="text-white" aria-label="Menu"><IconMenu className="h-6 w-6" /></button>
      </div>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-ink lg:flex">{content}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-ink">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 text-white/70" aria-label="Tutup"><IconX className="h-5 w-5" /></button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
