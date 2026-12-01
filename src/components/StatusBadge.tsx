import type { BookingRow } from "@/lib/booking";

export function StatusBadge({ b, today }: { b: Pick<BookingRow, "status" | "check_in" | "check_out" | "checked_in_at" | "checked_out_at">; today: string }) {
  if (b.status === "pending") return <span className="badge bg-amber-100 text-amber-800">Menunggu bayaran</span>;
  if (b.status === "cancelled") return <span className="badge bg-red-100 text-red-700">Batal</span>;
  if (b.status === "expired") return <span className="badge bg-sand-200 text-ink/60">Tamat tempoh</span>;
  if (b.checked_out_at || b.check_out < today) return <span className="badge bg-sand-200 text-ink/70">Selesai</span>;
  if (b.checked_in_at || (b.check_in <= today && b.check_out > today)) return <span className="badge bg-sky-100 text-sky-800">Menginap</span>;
  return <span className="badge bg-emerald-100 text-emerald-800">Disahkan</span>;
}
