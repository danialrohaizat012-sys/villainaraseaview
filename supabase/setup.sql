-- Villa Inara Seaview — SETUP PENUH (schema + data awal). Tampal semua ke Supabase SQL Editor > Run.
-- Selamat dijalankan lebih dari sekali.

-- Villa Inara Seaview — skema pangkalan data
-- Jalankan di Supabase: SQL Editor > New query > tampal fail ini > Run.
-- Selamat dijalankan berulang kali (idempotent).

create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ---------- Jenis bilik / unit ----------
create table if not exists room_types (
  id            serial primary key,
  slug          text unique not null,
  name          text not null,
  short_name    text not null,
  tagline       text,
  description   text,
  max_guests    int  not null,
  capacity_note text,
  beds          text,
  weekday_price numeric(10,2) not null,
  weekend_price numeric(10,2) not null,   -- weekend & cuti umum
  peak_price    numeric(10,2) not null,   -- musim puncak
  amenities     jsonb not null default '[]',
  images        jsonb not null default '[]',
  sort_order    int not null default 0,
  active        boolean not null default true
);

create table if not exists units (
  id           serial primary key,
  room_type_id int not null references room_types(id),
  name         text not null,
  note         text,
  sort_order   int not null default 0,
  active       boolean not null default true
);

-- Kalendar harga: malam yang ditanda 'holiday' guna harga weekend, 'peak' guna harga musim puncak
create table if not exists date_tags (
  date  date primary key,
  kind  text not null check (kind in ('holiday','peak')),
  label text
);

-- ---------- Tempahan ----------
create table if not exists bookings (
  id             uuid primary key default gen_random_uuid(),
  ref            text unique not null,
  status         text not null default 'pending'
                 check (status in ('pending','confirmed','cancelled','expired')),
  source         text not null default 'online'
                 check (source in ('online','walkin','whatsapp','other')),
  guest_name     text not null,
  guest_phone    text not null,
  guest_email    text,
  adults         int not null default 1,
  children       int not null default 0,
  check_in       date not null,
  check_out      date not null,
  nights         int not null,
  total          numeric(10,2) not null,
  paid           numeric(10,2) not null default 0,
  notes          text,
  admin_notes    text,
  hold_expires_at timestamptz,
  checked_in_at  timestamptz,
  checked_out_at timestamptz,
  seen_at        timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (check_out > check_in)
);
create index if not exists bookings_check_in_idx on bookings (check_in);
create index if not exists bookings_status_idx on bookings (status);

create table if not exists booking_items (
  id           serial primary key,
  booking_id   uuid not null references bookings(id) on delete cascade,
  unit_id      int  not null references units(id),
  room_type_id int  not null references room_types(id),
  check_in     date not null,
  check_out    date not null,
  nightly      jsonb not null default '[]',   -- [{date, price}]
  subtotal     numeric(10,2) not null,
  active       boolean not null default true
);

-- Jaminan peringkat DB: satu unit tidak boleh ditempah dua kali untuk malam yang sama
do $$ begin
  alter table booking_items add constraint booking_items_no_overlap
    exclude using gist (unit_id with =, daterange(check_in, check_out) with &&) where (active);
exception when duplicate_object or duplicate_table then null; end $$;

create table if not exists payments (
  id          serial primary key,
  booking_id  uuid not null references bookings(id) on delete cascade,
  amount      numeric(10,2) not null,
  method      text not null check (method in ('billplz','cash','transfer','other')),
  reference   text,
  note        text,
  received_by text,
  paid_at     timestamptz not null default now()
);
create unique index if not exists payments_billplz_ref_uq on payments (reference) where method = 'billplz';

create table if not exists payment_bills (
  id          text primary key,          -- Billplz bill id
  booking_id  uuid not null references bookings(id) on delete cascade,
  amount      numeric(10,2) not null,
  url         text not null,
  state       text not null default 'due',
  created_at  timestamptz not null default now()
);

-- Tutup tarikh (maintenance / guna sendiri)
create table if not exists blocks (
  id         serial primary key,
  unit_id    int not null references units(id) on delete cascade,
  start_date date not null,
  end_date   date not null,              -- eksklusif (seperti check_out)
  reason     text,
  created_at timestamptz not null default now(),
  check (end_date > start_date)
);

-- ---------- Admin & tetapan ----------
create table if not exists admins (
  id            serial primary key,
  email         text unique not null,
  name          text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

create table if not exists settings (
  key   text primary key,
  value jsonb not null
);

-- Supabase: tutup akses awam melalui API REST (app guna sambungan DB terus)
alter table room_types    enable row level security;
alter table units         enable row level security;
alter table date_tags     enable row level security;
alter table bookings      enable row level security;
alter table booking_items enable row level security;
alter table payments      enable row level security;
alter table payment_bills enable row level security;
alter table blocks        enable row level security;
alter table admins        enable row level security;
alter table settings      enable row level security;

-- Data awal Villa Inara Seaview (Pakej 2027). Jalankan SEKALI selepas schema.sql.

insert into room_types (slug, name, short_name, tagline, description, max_guests, capacity_note, beds,
                        weekday_price, weekend_price, peak_price, amenities, images, sort_order)
values
('room-a', 'Room A', 'Room A', 'Sesuai untuk 3–4 orang',
 'Bilik selesa untuk pasangan atau keluarga kecil, dengan pemandangan kolam & pantai.',
 4, '3 dewasa ATAU 2 dewasa + 2 kanak-kanak', '1 katil Queen & 1 katil Super Single',
 250, 300, 360,
 '[{"group":"Kemudahan Bilik","items":["Katil Queen & Super Single","Penghawa dingin","Pemanas air (water heater)","LED TV & Wi-Fi","Kopi & teh percuma","Cerek elektrik","Sabun mandian & syampu","Sejadah","Seterika & papan seterika","Pemandangan kolam & pantai","BBQ pit"]}]',
 '["/images/roomstay-bedroom.jpg","/images/roomstay-desk.jpg","/images/roomstay-bathroom.jpg","/images/roomstay-wardrobe.jpg","/images/roomstay-banner.jpg"]',
 1),
('room-b', 'Room B', 'Room B', 'Sesuai untuk 4–5 orang',
 'Bilik lebih luas dengan dua katil Queen — sesuai untuk keluarga. Pemandangan kolam & pantai.',
 5, '4 dewasa ATAU 3 dewasa + 2 kanak-kanak', '2 katil Queen',
 280, 330, 380,
 '[{"group":"Kemudahan Bilik","items":["2 katil Queen","Penghawa dingin","Pemanas air (water heater)","LED TV & Wi-Fi","Kopi & teh percuma","Cerek elektrik","Sabun mandian & syampu","Sejadah","Seterika & papan seterika","Pemandangan kolam & pantai","BBQ pit"]}]',
 '["/images/roomstay-b-bedroom.jpg","/images/roomstay-b-desk.jpg","/images/roomstay-b-bathroom.jpg","/images/roomstay-b-banner.jpg"]',
 2),
('villa-1', 'Villa 1', 'Villa 1', '3 bilik tidur + dapur · maks 10 orang',
 'Villa keluarga dengan 3 bilik tidur, dapur & ruang makan, ruang tamu dengan karaoke dan Smart TV 75 inci.',
 10, '6 dewasa ATAU 5 dewasa + 4 kanak-kanak (maks 10 orang)', '3 bilik tidur, katil Queen setiap bilik',
 850, 900, 1000,
 '[{"group":"Bilik Tidur","items":["3 bilik tidur dengan katil Queen","Tandas dalam setiap bilik","Penghawa dingin","Sejadah","Seterika & papan seterika"]},
   {"group":"Dapur & Ruang Makan","items":["Dapur & ruang makan","Penapis air Coway & microwave","Dapur induksi","Periuk nasi & peralatan memasak","BBQ pit"]},
   {"group":"Ruang Tamu & Hiburan","items":["Smart TV 75 inci & Netflix","Set karaoke & Wi-Fi","Ruang tamu & permainan"]}]',
 '["/images/villa-kitchen.jpg","/images/villa1-bedroom2.jpg","/images/villa-living.jpg","/images/villa-bedroom.jpg","/images/villa-bathroom.jpg","/images/villa-appliances.jpg","/images/villa-banner.jpg"]',
 3),
('villa-2', 'Villa 2', 'Villa 2', '3 bilik tidur · tepi kolam',
 'Villa 3 bilik tidur betul-betul di tepi kolam renang 100 kaki.',
 10, '6 dewasa ATAU 5 dewasa + 4 kanak-kanak (maks 10 orang)', '3 bilik tidur, katil Queen setiap bilik',
 800, 850, 950,
 '[{"group":"Bilik Tidur","items":["3 bilik tidur dengan katil Queen","Tandas dalam setiap bilik","Penghawa dingin","Sejadah","Seterika & papan seterika"]},
   {"group":"Lain-lain","items":["Akses terus ke kolam renang","BBQ pit","Wi-Fi"]}]',
 '["/images/villa2-exterior.jpg","/images/beach-pool.jpg"]',
 4)
on conflict (slug) do nothing;

-- Unit (nama boleh diubah di Admin > Tetapan)
insert into units (room_type_id, name, note, sort_order)
select rt.id, u.name, u.note, u.sort_order
from (values
  ('villa-1', 'Villa 1', null, 1),
  ('villa-2', 'Villa 2', null, 2),
  ('room-b',  'Bilik 1', 'Seaview', 10),
  ('room-a',  'Bilik 2', null, 11),
  ('room-a',  'Bilik 3', null, 12),
  ('room-a',  'Bilik 4', null, 13),
  ('room-a',  'Bilik 5', null, 14),
  ('room-a',  'Bilik 6', null, 15),
  ('room-a',  'Bilik 7', null, 16),
  ('room-b',  'Bilik 8', null, 17),
  ('room-b',  'Bilik 9', null, 18),
  ('room-b',  'Bilik 10', 'Seaview', 19)
) as u(type_slug, name, note, sort_order)
join room_types rt on rt.slug = u.type_slug
where not exists (select 1 from units);

insert into settings (key, value) values
  ('weekend_nights', '[5,6]'),        -- 0=Ahad..6=Sabtu; malam Jumaat & Sabtu dikira weekend
  ('check_in_time', '"3:00 PM"'),
  ('check_out_time', '"12:00 PM"'),
  ('hold_minutes', '30'),
  ('policies', '["Daftar masuk sendiri (self check-in) dari 3:00 PTG, daftar keluar sebelum 12:00 TGH.","Tiada extra bed & toto disediakan — sila bawa sendiri jika perlu.","Dilarang merokok di dalam bilik.","Pembatalan & pertukaran tarikh tertakluk kepada budi bicara pengurusan — sila hubungi kami melalui WhatsApp."]')
on conflict (key) do nothing;
