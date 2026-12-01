import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <LogoMark className="h-16 w-12 text-bronze" />
      <h1 className="h-display mt-6 text-5xl">Halaman tidak dijumpai</h1>
      <p className="mt-3 max-w-sm text-ink/60">Mungkin pautan telah berubah. Mari kembali ke pantai.</p>
      <div className="mt-8 flex gap-3"><Link href="/" className="btn-dark">Laman utama</Link><Link href="/tempah" className="btn-ghost">Tempah</Link></div>
    </main>
  );
}
