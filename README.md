# Villa Inara Seaview — Booking & Pengurusan

Laman tempahan + panel admin untuk Villa Inara Seaview (Pantai Senok, Bachok).
**Stack:** Next.js 15 · Supabase (Postgres) · Billplz (FPX/kad) · Vercel.

## Ciri
**Laman awam:** homepage, halaman bilik, tempahan online (pilih tarikh & berbilang bilik, semak kekosongan masa nyata,
harga weekday/weekend/harga khas), bayaran penuh melalui Billplz, resit boleh cetak, butang WhatsApp.

**Admin (`/admin`):** dashboard jualan (julat tarikh, KPI, carta, IN/OUT hari ini, baki tertunggak, Export CSV),
senarai & carian tempahan, detail tempahan (rekod bayaran tunai/transfer, tukar unit, check-in/out, batal, nota),
kalendar unit bulanan, tempahan manual (walk-in/WhatsApp, boleh bayar separa), tutup tarikh,
tetapan harga 3-tier (biasa / weekend & cuti umum / musim puncak), tarikh cuti umum & musim puncak, unit / malam weekend / peraturan / kata laluan.

**Keselamatan tempahan:** bilik ditahan N minit semasa bayar; kunci advisory + kekangan `EXCLUDE` Postgres
menghalang tempahan bertindih; callback Billplz disahkan dengan X-Signature **dan** disemak semula melalui API Billplz.

## Setup
1. **Supabase:** cipta projek → SQL Editor → jalankan `supabase/schema.sql` kemudian `supabase/seed.sql`
   (atau `npm run db:setup` dengan `DATABASE_URL` ditetapkan).
2. `cp .env.example .env.local` dan isi nilai. `DATABASE_URL` guna *Transaction pooler* (port 6543).
3. `npm install`
4. Cipta admin: `npm run admin:create -- villainara666@gmail.com "Admin" katalaluanKuat`
5. `npm run dev` → http://localhost:3000 dan http://localhost:3000/admin

## Billplz
1. Daftar di billplz.com (sandbox: billplz-sandbox.com), cipta *Collection*.
2. Settings → Keys: salin **API Secret Key** & **X Signature Key**, aktifkan X Signature.
3. Isi `BILLPLZ_API_KEY`, `BILLPLZ_COLLECTION_ID`, `BILLPLZ_X_SIGNATURE_KEY`; `BILLPLZ_SANDBOX=false` untuk live.
4. Set `NEXT_PUBLIC_SITE_URL` kepada domain sebenar (callback: `/api/billplz/callback`, redirect: `/api/billplz/return`).
5. Production: pastikan `PAYMENT_MOCK` tidak `true`.

Tanpa kunci Billplz dan `PAYMENT_MOCK=true`, bayaran disimulasi (untuk demo sahaja).

## Deploy ke Vercel (langkah demi langkah)

### 1. Supabase (database)
1. https://supabase.com → **New project** → region terdekat (cth. Singapore atau Mumbai) — pastikan `regions` dalam vercel.json sepadan (sin1 / bom1). Simpan kata laluan DB.
2. **SQL Editor** → New query → tampal `supabase/schema.sql` → **Run**. Ulang untuk `supabase/seed.sql`.
3. **Project Settings → Database → Connection string → Transaction pooler** (port **6543**). Salin URL & gantikan `[YOUR-PASSWORD]`.

### 2. Vercel
1. https://vercel.com → **Add New → Project** → import `villainaraseaview`. Framework: Next.js (auto).
2. **Environment Variables** (Production):

| Nama | Nilai |
|---|---|
| `DATABASE_URL` | URL transaction pooler Supabase (port 6543) |
| `AUTH_SECRET` | rentetan rawak panjang — `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | `https://<projek>.vercel.app` (tukar kepada domain sebenar nanti) |
| `BILLPLZ_API_KEY` | API Secret Key Billplz |
| `BILLPLZ_COLLECTION_ID` | ID Collection Billplz |
| `BILLPLZ_X_SIGNATURE_KEY` | X Signature Key Billplz |
| `BILLPLZ_SANDBOX` | `true` semasa ujian, `false` untuk live |
| `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFY_EMAIL` | pilihan — emel resit & notifikasi |

   Jangan set `PAYMENT_MOCK` di production.
3. **Deploy.** Region fungsi ditetapkan dalam `vercel.json` (bom1 = Mumbai) supaya sama dengan region Supabase.
4. Selepas URL diketahui, kemas kini `NEXT_PUBLIC_SITE_URL` → **Redeploy**.

### 3. Akaun admin
Dari komputer anda (sekali sahaja):
```bash
DATABASE_URL="<url supabase>" npm run admin:create -- villainara666@gmail.com "Admin" "<katalaluan-kuat>"
```
Log masuk di `https://<domain>/admin`.

### 4. Uji sebelum live
1. `BILLPLZ_SANDBOX=true` + kunci sandbox → buat tempahan ujian → bayar dengan bank ujian sandbox.
2. Semak tempahan muncul di admin sebagai **Disahkan**.
3. Tukar kepada kunci live + `BILLPLZ_SANDBOX=false` → Redeploy.

### 5. Domain (pilihan)
Vercel → Project → **Settings → Domains** → tambah domain → ikut arahan DNS. Kemas kini `NEXT_PUBLIC_SITE_URL`.

## Emel (pilihan)
Isi `RESEND_API_KEY` + `EMAIL_FROM` (domain disahkan di Resend) untuk resit tetamu & notifikasi admin.
