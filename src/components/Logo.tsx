/** Tanda gerbang + palma (inspirasi logo). Ganti dengan fail logo rasmi bila tersedia. */
export function LogoMark({ className = "h-9 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 42" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3.5 40V16.5a12.5 12.5 0 0 1 25 0V40" />
      <path d="M6.5 36.5c3-1.8 6.3-1.8 9.5 0s6.5 1.8 9.5 0" />
      <path d="M17 33c-.3-5.2.6-9.6 2.6-13.4" />
      <path d="M19.6 19.6c-2.4-2.6-6-3.1-8.8-1.3M19.6 19.6c.4-3.4 3.2-5.6 6.4-5.1M19.6 19.6c3-.6 5.9 1.2 6.7 4.2M19.6 19.6c-2.2.8-4 3.3-4.1 6.1" />
    </svg>
  );
}

export function Logo({ light = false, size = "md", withMark = true }: { light?: boolean; size?: "sm" | "md" | "lg"; withMark?: boolean }) {
  const s = { sm: "text-[26px]", md: "text-3xl", lg: "text-5xl" }[size];
  const m = { sm: "h-8 w-6", md: "h-9 w-7", lg: "h-14 w-11" }[size];
  return (
    <span className={`inline-flex items-center gap-2.5 ${light ? "text-white" : "text-ink"}`}>
      {withMark && <LogoMark className={`${m} ${light ? "text-white/90" : "text-bronze"}`} />}
      <span className="inline-flex flex-col items-center leading-none">
        <span className={`font-script ${s}`}>Villa Inara</span>
        <span className="-mt-0.5 text-[9px] font-medium uppercase tracking-[0.38em] opacity-75">Seaview</span>
      </span>
    </span>
  );
}
