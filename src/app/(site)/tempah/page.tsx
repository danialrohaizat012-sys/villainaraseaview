import { BookingForm } from "@/components/BookingForm";
import { getSettings } from "@/lib/booking";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tempah", description: "Semak kekosongan masa nyata dan tempah Villa Inara Seaview secara online." };

export default async function BookPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const settings = await getSettings();
  return (
    <main className="container-x py-8 sm:py-12">
      <p className="eyebrow">Tempahan online</p>
      <h1 className="h-display mt-2 text-4xl sm:text-6xl">Tempah penginapan anda</h1>
      <p className="mt-3 max-w-xl text-ink/60">Kekosongan dikemas kini masa nyata. Tempahan disahkan serta-merta selepas bayaran.</p>
      <div className="mt-8">
        <BookingForm initialIn={sp.in} initialOut={sp.out} preferType={sp.type}
          adults={sp.ad ? Number(sp.ad) || undefined : undefined} children={sp.ch ? Number(sp.ch) || undefined : undefined}
          policies={settings.policies} holdMinutes={settings.hold_minutes} />
      </div>
    </main>
  );
}
