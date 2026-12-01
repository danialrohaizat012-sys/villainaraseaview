"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Muat semula data server secara berkala (cth. menunggu callback Billplz). */
export function AutoRefresh({ seconds = 6, max = 20 }: { seconds?: number; max?: number }) {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const t = setInterval(() => { if (++n > max) clearInterval(t); else router.refresh(); }, seconds * 1000);
    return () => clearInterval(t);
  }, [router, seconds, max]);
  return null;
}
