import { AdminNav } from "@/components/AdminNav";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const s = await requireAdmin();
  const [{ n }] = await sql<{ n: number }[]>`select count(*)::int n from bookings where status = 'confirmed' and seen_at is null`;
  return (
    <div className="min-h-screen bg-sand-100">
      <AdminNav newCount={n} userName={s.name} logout={logout} />
      <div className="lg:pl-60">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
      </div>
    </div>
  );
}
