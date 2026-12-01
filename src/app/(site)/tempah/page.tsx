import { SiteHeader } from "@/components/SiteChrome";
import { BookingForm } from "@/components/BookingForm";
import { getSettings } from "@/lib/booking";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tempah" };

export default async function BookPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const settings = await getSettings();
  return (
    <main>
      <SiteHeader />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="eyebrow">Tempahan online</p>
        <h1 className="mt-2 font-serif text-5xl font-semibold">Tempah penginapan anda</h1>
        <p className="mt-2 text-ink/60">Pilih tarikh dan bilik, kemudian bayar penuh secara online untuk mengesahkan tempahan.</p>
        <div className="mt-8">
          <BookingForm initialIn={sp.in} initialOut={sp.out} preferType={sp.type} policies={settings.policies} holdMinutes={settings.hold_minutes} />
        </div>
      </div>
    </main>
  );
}
