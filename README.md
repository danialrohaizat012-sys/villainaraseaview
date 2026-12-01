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

## Deploy (Vercel)
Import repo → tambah semua env var → Deploy. Sambungkan domain dan kemas kini `NEXT_PUBLIC_SITE_URL`.

## Emel (pilihan)
Isi `RESEND_API_KEY` + `EMAIL_FROM` (domain disahkan di Resend) untuk resit tetamu & notifikasi admin.
