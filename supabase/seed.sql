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
