import { sql } from "@/lib/db";
import { getRoomTypes, getSettings } from "@/lib/booking";
import { fmtDate, todayMY } from "@/lib/dates";
import { rm } from "@/lib/format";
import { ActionForm } from "@/components/AdminForms";
import { addDateTag, changePassword, deleteDateTag, saveRoomType, saveSettings, saveUnit } from "../../actions";

const HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];

export default async function SettingsPage() {
  const [types, settings] = await Promise.all([getRoomTypes(true), getSettings()]);
  const units = await sql<{ id: number; name: string; note: string | null; active: boolean; room_type_id: number }[]>`
    select * from units order by sort_order`;
  // kumpulkan tarikh berturutan dengan jenis & label sama menjadi satu julat
  const tags = await sql<{ kind: string; label: string | null; start: string; end: string; nights: number }[]>`
    select kind, label, min(date)::text start, max(date)::text "end", count(*)::int nights from (
      select *, date - (row_number() over (partition by kind, label order by date))::int grp
      from date_tags where date >= ${todayMY()}
    ) t group by kind, label, grp order by min(date)`;

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-4xl font-semibold">Tetapan</h1>

      <section className="space-y-3">
        <h2 className="font-semibold">Jenis bilik & harga</h2>
        <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
          {types.map((t) => (
            <ActionForm key={t.id} action={saveRoomType} className="card space-y-3 p-5" submit="Simpan">
              <input type="hidden" name="id" value={t.id} />
              <label className="block"><span className="label">Nama</span><input name="name" defaultValue={t.name} className="input" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label><span className="label">Harga biasa</span><input name="weekday_price" type="number" step="1" defaultValue={t.weekday_price} className="input" /></label>
                <label><span className="label">Weekend / cuti umum</span><input name="weekend_price" type="number" step="1" defaultValue={t.weekend_price} className="input" /></label>
                <label><span className="label">Musim puncak</span><input name="peak_price" type="number" step="1" defaultValue={t.peak_price} className="input" /></label>
                <label><span className="label">Maks. tetamu</span><input name="max_guests" type="number" defaultValue={t.max_guests} className="input" /></label>
                <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" name="active" defaultChecked={t.active} className="accent-bronze" /> Aktif di laman</label>
              </div>
              <label className="block"><span className="label">Nota kapasiti</span><input name="capacity_note" defaultValue={t.capacity_note ?? ""} className="input" /></label>
              <label className="block"><span className="label">Katil</span><input name="beds" defaultValue={t.beds ?? ""} className="input" /></label>
              <label className="block"><span className="label">Penerangan</span><textarea name="description" rows={3} defaultValue={t.description ?? ""} className="input" /></label>
            </ActionForm>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold">Cuti umum & musim puncak</h2>
        <p className="mt-1 text-xs text-ink/60">
          Tanda <b>malam</b> yang dikenakan harga khas. Cuti umum guna harga weekend; musim puncak guna harga puncak.
          Tip: untuk cuti umum pada hari Isnin, tanda malam Ahad (malam sebelum cuti).
        </p>
        <ActionForm action={addDateTag} className="mt-4 space-y-3" submit="Tambah">
          <div className="flex flex-wrap gap-3">
            <label><span className="label">Jenis</span>
              <select name="kind" className="input"><option value="holiday">Cuti umum</option><option value="peak">Musim puncak</option></select>
            </label>
            <label><span className="label">Malam dari</span><input type="date" name="start" required className="input" /></label>
            <label><span className="label">Hingga (termasuk)</span><input type="date" name="end" className="input" /></label>
            <label className="flex-1"><span className="label">Label</span><input name="label" placeholder="cth. Cuti sekolah / Hari Raya" className="input" /></label>
          </div>
        </ActionForm>
        <div className="mt-4 divide-y divide-sand-200 text-sm">
          {tags.length === 0 && <p className="py-2 text-ink/50">Belum ada tarikh ditanda.</p>}
          {tags.map((t) => (
            <div key={t.kind + t.start} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                <span className={`badge mr-2 ${t.kind === "peak" ? "bg-bronze text-white" : "bg-sky-100 text-sky-800"}`}>{t.kind === "peak" ? "Musim puncak" : "Cuti umum"}</span>
                <b>{t.label ?? "—"}</b> · {fmtDate(t.start)}{t.end !== t.start && ` → ${fmtDate(t.end)}`} <span className="text-ink/50">({t.nights} malam)</span>
              </span>
              <form action={deleteDateTag}>
                <input type="hidden" name="kind" value={t.kind} /><input type="hidden" name="label" value={t.label ?? ""} />
                <input type="hidden" name="start" value={t.start} /><input type="hidden" name="end" value={t.end} />
                <button className="text-xs text-red-700 hover:underline">Padam</button>
              </form>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-semibold">Unit</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {units.map((u) => (
            <form key={u.id} action={saveUnit} className="flex flex-wrap items-center gap-2 rounded-lg border border-sand-200 p-2">
              <input type="hidden" name="id" value={u.id} />
              <span className="w-24 text-[11px] text-ink/50">{types.find((t) => t.id === u.room_type_id)?.short_name}</span>
              <input name="name" defaultValue={u.name} className="input w-28 py-1" />
              <input name="note" defaultValue={u.note ?? ""} placeholder="nota (cth. Seaview)" className="input w-32 flex-1 py-1" />
              <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="active" defaultChecked={u.active} className="accent-bronze" /> Aktif</label>
              <button className="btn-ghost btn-sm">Simpan</button>
            </form>
          ))}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <ActionForm action={saveSettings} className="card space-y-4 p-5" submit="Simpan tetapan">
          <h2 className="font-semibold">Umum</h2>
          <div>
            <span className="label">Malam dikira harga weekend</span>
            <div className="flex flex-wrap gap-2">
              {HARI.map((h, i) => (
                <label key={h} className="flex items-center gap-1.5 rounded-md border border-sand-300 bg-white px-2 py-1 text-xs">
                  <input type="checkbox" name="weekend_nights" value={i} defaultChecked={settings.weekend_nights.includes(i)} className="accent-bronze" /> Malam {h}
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <label><span className="label">Waktu daftar masuk</span><input name="check_in_time" defaultValue={settings.check_in_time} className="input" /></label>
            <label><span className="label">Waktu daftar keluar</span><input name="check_out_time" defaultValue={settings.check_out_time} className="input" /></label>
            <label><span className="label">Tahan bilik semasa bayar (minit)</span><input name="hold_minutes" type="number" min={10} max={120} defaultValue={settings.hold_minutes} className="input" /></label>
          </div>
          <label className="block"><span className="label">Peraturan (satu baris satu peraturan)</span>
            <textarea name="policies" rows={5} defaultValue={settings.policies.join("\n")} className="input" />
          </label>
        </ActionForm>

        <ActionForm action={changePassword} className="card space-y-3 p-5" submit="Tukar kata laluan">
          <h2 className="font-semibold">Kata laluan</h2>
          <label className="block"><span className="label">Semasa</span><input type="password" name="current" required className="input" /></label>
          <label className="block"><span className="label">Baru (min 8)</span><input type="password" name="next" required minLength={8} className="input" /></label>
        </ActionForm>
      </section>
      <p className="text-xs text-ink/40">Harga semasa: {types.map((t) => `${t.short_name} ${rm(t.weekday_price)}/${rm(t.weekend_price)}/${rm(t.peak_price)}`).join(" · ")}</p>
    </div>
  );
}
