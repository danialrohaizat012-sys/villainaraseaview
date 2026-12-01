import Link from "next/link";
import { notFound } from "next/navigation";
import { sql } from "@/lib/db";
import { bookingSelect, freeUnits, getBookingItems, type BookingRow } from "@/lib/booking";
import { fmtDate, fmtDateLong, todayMY } from "@/lib/dates";
import { rm } from "@/lib/format";
import { waLink } from "@/lib/site";
import { StatusBadge } from "@/components/StatusBadge";
import { ActionForm, ConfirmButton } from "@/components/AdminForms";
import { IconWhatsApp } from "@/components/Icons";
import { cancelBookingAction, moveUnit, receivePayment, saveAdminNotes, setCheckIn, setCheckOut } from "../../../actions";

const METHOD: Record<string, string> = { billplz: "Billplz (online)", cash: "Tunai", transfer: "Pindahan bank", other: "Lain-lain" };

export default async function BookingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const [b] = await sql<BookingRow[]>`select ${bookingSelect()} from bookings b where b.id = ${id}`;
  if (!b) notFound();
  if (!b.seen_at) await sql`update bookings set seen_at = now() where id = ${id}`;

  const [items, payments] = await Promise.all([
    getBookingItems(id),
    sql<{ id: number; amount: number; method: string; reference: string | null; note: string | null; received_by: string | null; paid_at: Date }[]>`
      select * from payments where booking_id = ${id} order by paid_at`,
  ]);
  const active = b.status === "confirmed" || b.status === "pending";
  const free = active ? await freeUnits(b.check_in, b.check_out, undefined, sql, b.id) : [];
  const allUnits = await sql<{ id: number; name: string; room_type_id: number }[]>`select id, name, room_type_id from units order by sort_order`;
  const balance = Math.max(0, b.total - b.paid);
  const today = todayMY();

  const waMsg = `Salam ${b.guest_name}, ini Villa Inara Seaview berkenaan tempahan ${b.ref} (${fmtDate(b.check_in)} – ${fmtDate(b.check_out)}).`;

  return (
    <div className="space-y-5">
      <Link href="/admin/tempahan" className="text-sm text-ink/60 hover:text-ink">← Semua tempahan</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-4xl font-semibold">{b.guest_name}</h1>
            <StatusBadge b={b} today={today} />
          </div>
          <p className="mt-1 font-mono text-sm text-ink/60">{b.ref} · {b.source} · dicipta {new Date(b.created_at).toLocaleString("ms-MY", { timeZone: "Asia/Kuala_Lumpur" })}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={waLink(b.guest_phone, waMsg)} target="_blank" rel="noreferrer" className="btn bg-[#25D366] text-white hover:brightness-95"><IconWhatsApp /> WhatsApp</a>
          <a href={`/tempah/${b.ref}`} target="_blank" className="btn-ghost">Resit</a>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <div className="card p-5">
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div><dt className="label">Daftar masuk</dt><dd>{fmtDateLong(b.check_in)}</dd></div>
              <div><dt className="label">Daftar keluar</dt><dd>{fmtDateLong(b.check_out)}</dd></div>
              <div><dt className="label">Malam</dt><dd>{b.nights}</dd></div>
              <div><dt className="label">Telefon</dt><dd>{b.guest_phone}</dd></div>
              <div><dt className="label">Emel</dt><dd className="break-all">{b.guest_email ?? "—"}</dd></div>
              <div><dt className="label">Tetamu</dt><dd>{b.adults} dewasa, {b.children} kanak-kanak</dd></div>
            </dl>
            {b.notes && <p className="mt-4 rounded-lg bg-sand-100 p-3 text-sm"><b>Catatan tetamu:</b> {b.notes}</p>}
          </div>

          <div className="card p-5">
            <h2 className="font-semibold">Bilik</h2>
            <div className="mt-3 space-y-3">
              {items.map((it) => {
                const options = allUnits.filter((u) => u.room_type_id === allUnits.find((x) => x.id === it.unit_id)?.room_type_id && (u.id === it.unit_id || free.some((f) => f.id === u.id)));
                return (
                  <div key={it.id} className="rounded-lg border border-sand-200 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">{it.room_type} — {it.unit_name}</p>
                        <p className="text-xs text-ink/50">{it.nightly.map((n) => `${fmtDate(n.date)} ${rm(n.price)}`).join(" · ")}</p>
                      </div>
                      <p className="font-semibold">{rm(it.subtotal)}</p>
                    </div>
                    {active && options.length > 1 && (
                      <ActionForm action={moveUnit} className="mt-2 flex flex-wrap items-center gap-2" submit="Tukar unit" submitClass="btn-ghost btn-sm">
                        <input type="hidden" name="itemId" value={it.id} />
                        <select name="unitId" defaultValue={it.unit_id} className="input w-auto py-1 text-xs">
                          {options.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                        </select>
                      </ActionForm>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold">Bayaran</h2>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {payments.length === 0 && <tr><td className="py-2 text-ink/50">Belum ada bayaran.</td></tr>}
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-sand-100">
                    <td className="py-2">{new Date(p.paid_at).toLocaleString("ms-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" })}</td>
                    <td className="py-2">{METHOD[p.method] ?? p.method}<span className="block text-[11px] text-ink/50">{[p.reference, p.note, p.received_by && `oleh ${p.received_by}`].filter(Boolean).join(" · ")}</span></td>
                    <td className="py-2 text-right font-medium">{rm(p.amount, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between"><span>Jumlah</span><b>{rm(b.total, true)}</b></div>
              <div className="flex justify-between text-ink/60"><span>Dibayar</span><span>{rm(b.paid, true)}</span></div>
              <div className={`flex justify-between ${balance > 0 ? "text-red-700" : "text-emerald-700"}`}><span>Baki</span><b>{rm(balance, true)}</b></div>
            </div>
            {b.status === "confirmed" && balance > 0 && (
              <ActionForm action={receivePayment} className="mt-4 grid gap-2 rounded-lg bg-sand-100 p-3 sm:grid-cols-[1fr_1fr_2fr_auto] sm:items-end" submit="Rekod" submitClass="btn-dark">
                <input type="hidden" name="bookingId" value={b.id} />
                <label><span className="label">Jumlah</span><input name="amount" type="number" step="0.01" min="0.01" defaultValue={balance} className="input" /></label>
                <label><span className="label">Kaedah</span>
                  <select name="method" className="input"><option value="cash">Tunai</option><option value="transfer">Pindahan bank</option><option value="other">Lain-lain</option></select>
                </label>
                <label><span className="label">Nota</span><input name="note" className="input" placeholder="cth. no. rujukan" /></label>
              </ActionForm>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {b.status === "confirmed" && (
            <div className="card space-y-2 p-5">
              <h2 className="font-semibold">Tindakan</h2>
              <form action={setCheckIn}>
                <input type="hidden" name="bookingId" value={b.id} />
                {b.checked_in_at
                  ? <><p className="text-sm text-emerald-700">✓ Daftar masuk {new Date(b.checked_in_at).toLocaleString("ms-MY", { timeZone: "Asia/Kuala_Lumpur" })}</p><input type="hidden" name="undo" value="1" /><button className="text-xs text-ink/50 underline">batal daftar masuk</button></>
                  : <button className="btn-dark w-full">Tanda daftar masuk</button>}
              </form>
              <form action={setCheckOut}>
                <input type="hidden" name="bookingId" value={b.id} />
                {b.checked_out_at
                  ? <><p className="text-sm text-ink/70">✓ Daftar keluar {new Date(b.checked_out_at).toLocaleString("ms-MY", { timeZone: "Asia/Kuala_Lumpur" })}</p><input type="hidden" name="undo" value="1" /><button className="text-xs text-ink/50 underline">batal daftar keluar</button></>
                  : <button className="btn-ghost w-full">Tanda daftar keluar</button>}
              </form>
            </div>
          )}

          <div className="card p-5">
            <h2 className="font-semibold">Nota dalaman</h2>
            <form action={saveAdminNotes} className="mt-3 space-y-2">
              <input type="hidden" name="bookingId" value={b.id} />
              <textarea name="admin_notes" rows={4} defaultValue={b.admin_notes ?? ""} className="input" placeholder="Hanya dilihat oleh admin" />
              <button className="btn-ghost btn-sm">Simpan nota</button>
            </form>
          </div>

          {active && (
            <div className="card border-red-200 p-5">
              <h2 className="font-semibold text-red-700">Batalkan tempahan</h2>
              <p className="mt-1 text-xs text-ink/60">Unit akan dilepaskan. Refund (jika ada) perlu dibuat secara manual melalui Billplz / bank.</p>
              <form action={cancelBookingAction} className="mt-3 space-y-2">
                <input type="hidden" name="bookingId" value={b.id} />
                <input name="reason" className="input" placeholder="Sebab (pilihan)" />
                <ConfirmButton message="Batalkan tempahan ini?" className="btn w-full border border-red-300 bg-white text-red-700 hover:bg-red-50">Batalkan</ConfirmButton>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
