import { sql } from "@/lib/db";
import { freeUnits, getRoomTypes, getSettings, priceStay } from "@/lib/booking";
import { addDays, diffDays, fmtDate, isISODate, todayMY } from "@/lib/dates";
import { rm } from "@/lib/format";
import { ActionForm } from "@/components/AdminForms";
import { createBlock, createManualBooking, deleteBlock } from "../../actions";

export default async function AddPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const today = todayMY();
  const checkIn = isISODate(sp.in) ? sp.in : today;
  const checkOut = isISODate(sp.out) && sp.out > checkIn ? sp.out : addDays(checkIn, 1);
  const pre = sp.unit ? Number(sp.unit) : null;
  const nights = diffDays(checkIn, checkOut);

  const [types, settings, free, allUnits] = await Promise.all([
    getRoomTypes(true), getSettings(), freeUnits(checkIn, checkOut),
    sql<{ id: number; name: string; room_type_id: number }[]>`select id, name, room_type_id from units where active order by sort_order`,
  ]);
  const prices = new Map(await Promise.all(types.map(async (t) => [t.id, (await priceStay(t, checkIn, checkOut, settings)).total] as const)));
  const blocks = await sql<{ id: number; unit: string; start_date: string; end_date: string; reason: string | null }[]>`
    select b.id, u.name unit, b.start_date, b.end_date, b.reason from blocks b join units u on u.id = b.unit_id
    where b.end_date > ${today} order by b.start_date, u.sort_order`;

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-semibold">Tambah / Tutup</h1>

      <div className="card p-5">
        <h2 className="font-semibold">Tempahan manual <span className="font-normal text-ink/50">(walk-in / WhatsApp)</span></h2>
        <form className="mt-4 flex flex-wrap items-end gap-3 border-b border-sand-200 pb-4">
          <label><span className="label">Daftar masuk</span><input type="date" name="in" defaultValue={checkIn} className="input" /></label>
          <label><span className="label">Daftar keluar</span><input type="date" name="out" defaultValue={checkOut} className="input" /></label>
          <button className="btn-ghost">Semak unit kosong</button>
          <span className="pb-2 text-sm text-ink/60">{nights} malam</span>
        </form>

        <ActionForm action={createManualBooking} className="mt-4 space-y-4" submit="Simpan tempahan">
          <input type="hidden" name="checkIn" value={checkIn} />
          <input type="hidden" name="checkOut" value={checkOut} />
          <div>
            <span className="label">Unit kosong {fmtDate(checkIn)} → {fmtDate(checkOut)}</span>
            <div className="mt-2 grid gap-3 md:grid-cols-3">
              {types.map((t) => {
                const us = allUnits.filter((u) => u.room_type_id === t.id);
                return (
                  <div key={t.id} className="rounded-lg border border-sand-200 p-3">
                    <p className="text-sm font-semibold">{t.name} <span className="font-normal text-ink/50">· {rm(prices.get(t.id) ?? 0)}</span></p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {us.map((u) => {
                        const ok = free.some((f) => f.id === u.id);
                        return (
                          <label key={u.id} className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs ${ok ? "border-sand-300 bg-white" : "border-transparent bg-sand-100 text-ink/30 line-through"}`}>
                            <input type="checkbox" name="unitIds" value={u.id} disabled={!ok} defaultChecked={ok && u.id === pre} className="accent-bronze" />
                            {u.name}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="lg:col-span-2"><span className="label">Nama tetamu</span><input name="guestName" required className="input" /></label>
            <label><span className="label">Telefon</span><input name="guestPhone" required className="input" /></label>
            <label><span className="label">Emel (pilihan)</span><input name="guestEmail" type="email" className="input" /></label>
            <label><span className="label">Dewasa</span><input name="adults" type="number" min={1} defaultValue={2} className="input" /></label>
            <label><span className="label">Kanak-kanak</span><input name="children" type="number" min={0} defaultValue={0} className="input" /></label>
            <label><span className="label">Sumber</span>
              <select name="source" className="input"><option value="whatsapp">WhatsApp</option><option value="walkin">Walk-in</option><option value="other">Lain-lain</option></select>
            </label>
            <label><span className="label">Jumlah (kosong = ikut harga)</span><input name="total" type="number" step="0.01" min={0} className="input" placeholder="auto" /></label>
            <label><span className="label">Sudah dibayar (RM)</span><input name="paid" type="number" step="0.01" min={0} defaultValue={0} className="input" /></label>
            <label><span className="label">Kaedah bayaran</span>
              <select name="method" className="input"><option value="transfer">Pindahan bank</option><option value="cash">Tunai</option><option value="other">Lain-lain</option></select>
            </label>
            <label className="sm:col-span-2"><span className="label">Catatan</span><input name="notes" className="input" /></label>
          </div>
        </ActionForm>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold">Tutup tarikh <span className="font-normal text-ink/50">(maintenance / guna sendiri)</span></h2>
        <ActionForm action={createBlock} className="mt-4 space-y-4" submit="Tutup unit">
          <div className="flex flex-wrap gap-3">
            <label><span className="label">Dari</span><input type="date" name="start" defaultValue={checkIn} className="input" /></label>
            <label><span className="label">Hingga (tidak termasuk)</span><input type="date" name="end" defaultValue={checkOut} className="input" /></label>
            <label className="flex-1"><span className="label">Sebab</span><input name="reason" className="input" placeholder="cth. Penyelenggaraan aircond" /></label>
          </div>
          <div className="flex flex-wrap gap-2">
            {allUnits.map((u) => (
              <label key={u.id} className="flex items-center gap-1.5 rounded-md border border-sand-300 bg-white px-2 py-1 text-xs">
                <input type="checkbox" name="unitIds" value={u.id} className="accent-bronze" /> {u.name}
              </label>
            ))}
          </div>
        </ActionForm>

        <h3 className="mt-6 text-sm font-semibold">Tarikh ditutup (akan datang)</h3>
        <div className="mt-2 divide-y divide-sand-200 text-sm">
          {blocks.length === 0 && <p className="py-3 text-ink/50">Tiada.</p>}
          {blocks.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-2">
              <span><b>{b.unit}</b> · {fmtDate(b.start_date)} → {fmtDate(b.end_date)} <span className="text-ink/50">{b.reason}</span></span>
              <form action={deleteBlock}><input type="hidden" name="blockId" value={b.id} /><button className="text-xs text-red-700 hover:underline">Buka semula</button></form>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
