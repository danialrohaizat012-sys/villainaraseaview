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
  weekend_price numeric(10,2) not null,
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

-- Harga khas (cuti umum / musim puncak) — menggantikan harga biasa pada tarikh itu
create table if not exists special_rates (
  id           serial primary key,
  room_type_id int not null references room_types(id) on delete cascade,
  date         date not null,
  price        numeric(10,2) not null,
  label        text,
  unique (room_type_id, date)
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
alter table special_rates enable row level security;
alter table bookings      enable row level security;
alter table booking_items enable row level security;
alter table payments      enable row level security;
alter table payment_bills enable row level security;
alter table blocks        enable row level security;
alter table admins        enable row level security;
alter table settings      enable row level security;
