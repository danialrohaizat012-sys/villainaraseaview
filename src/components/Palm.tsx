import { palmFrondPaths } from "@/lib/palm";

/** Daun palma line-art — hiasan jenama (dari poster Pakej 2027). */
export function PalmFrond({ className = "", strokeWidth = 1.4, leaves, length, bend }: {
  className?: string; strokeWidth?: number; leaves?: number; length?: number; bend?: number;
}) {
  const p = palmFrondPaths({ leaves, length, bend });
  return (
    <svg viewBox={p.viewBox} fill="none" stroke="currentColor" strokeLinecap="round" className={className} aria-hidden>
      <path d={p.stem} strokeWidth={strokeWidth * 1.6} />
      <path d={p.leaves} strokeWidth={strokeWidth} />
    </svg>
  );
}

/** Garis ombak pemisah bahagian. */
export function WaveDivider({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className={`block h-10 w-full sm:h-16 ${flip ? "rotate-180" : ""} ${className}`} aria-hidden>
      <path d="M0 40 C 180 80 360 0 540 30 S 900 80 1080 40 S 1320 0 1440 30 V80 H0 Z" fill="currentColor" />
    </svg>
  );
}

/** ✦ pemisah gaya poster */
export function Sparkle({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 0c.6 6.6 5.4 11.4 12 12-6.6.6-11.4 5.4-12 12-.6-6.6-5.4-11.4-12-12C6.6 11.4 11.4 6.6 12 0z" />
    </svg>
  );
}
