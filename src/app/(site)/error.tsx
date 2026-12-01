"use client";
import Link from "next/link";
import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <main className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <h1 className="h-display text-4xl sm:text-5xl">Maaf, ada masalah teknikal</h1>
      <p className="mt-3 max-w-md text-ink/60">Sila cuba sebentar lagi, atau hubungi kami di WhatsApp untuk membuat tempahan.</p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-dark">Cuba lagi</button>
        <a href="https://wa.me/60164140566" className="btn-ghost">WhatsApp 016-414 0566</a>
        <Link href="/" className="btn-ghost">Utama</Link>
      </div>
      {error.digest && <p className="mt-6 font-mono text-xs text-ink/40">Rujukan: {error.digest}</p>}
    </main>
  );
}
