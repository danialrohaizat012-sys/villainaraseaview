-- Data awal Villa Inara Seaview. Jalankan SEKALI selepas schema.sql.

insert into room_types (slug, name, short_name, tagline, description, max_guests, capacity_note, beds,
                        weekday_price, weekend_price, amenities, images, sort_order)
values
('family-villa', 'Family Villa', 'Family Villa', 'Sesuai untuk 9 orang',
 'Nikmati penginapan yang selesa bersama keluarga di Villa Inara Seaview. Villa ini dilengkapi dengan pelbagai kemudahan untuk memastikan pengalaman percutian anda lebih mudah, selesa dan menyeronokkan.',
 9, 'Maksimum 9 orang', '3 bilik tidur, katil Queen setiap bilik',
 850, 900,
 '[{"group":"Bilik Tidur (3 bilik)","items":["3 bilik tidur yang selesa","Katil bersaiz Queen setiap bilik","Tandas & bilik mandi persendirian setiap bilik","Penghawa dingin setiap bilik","Sejadah","Seterika & papan seterika"]},
   {"group":"Bilik Air","items":["Sabun mandian","Syampu","Pemanas air (water heater)"]},
   {"group":"Dapur & Ruang Makan","items":["Peti sejuk","Microwave","Dapur induksi","Periuk nasi","Peralatan memasak","Pinggan, mangkuk & cawan","Sudu & garpu","Penapis air Coway","Cerek elektrik","Kemudahan BBQ pit"]},
   {"group":"Ruang Tamu & Hiburan","items":["Smart TV 75 inci","Set karaoke","Wi-Fi percuma","Netflix","Kolam renang dikongsi"]}]',
 '["/images/villa-living.jpg","/images/villa-kitchen.jpg","/images/villa-bedroom.jpg","/images/villa-bathroom.jpg","/images/villa-appliances.jpg","/images/villa-banner.jpg"]',
 1),
('roomstay-a', 'Roomstay Type A', 'Roomstay A', 'Sesuai untuk 3–4 orang',
 'Sesuai untuk penginapan selesa secara berkumpulan kecil atau keluarga. Menghadap pantai & kolam renang.',
 4, '3 dewasa ATAU 2 dewasa + 2 kanak-kanak', '1 katil Queen & 1 katil Super Single',
 250, 300,
 '[{"group":"Kemudahan Bilik","items":["1 katil Queen & 1 katil Super Single","Penghawa dingin","Bilik air dengan water heater","Sabun & syampu","Televisyen & Wi-Fi","Cerek elektrik + set kopi & teh","Kolam renang dikongsi","Pemandangan pantai & kolam"]},
   {"group":"Nota","items":["Seterika & papan seterika dikongsi secara bergilir, disediakan di ruang makan villa (atas microwave)"]}]',
 '["/images/roomstay-bedroom.jpg","/images/roomstay-desk.jpg","/images/roomstay-bathroom.jpg","/images/roomstay-wardrobe.jpg","/images/roomstay-banner.jpg"]',
 2),
('roomstay-b', 'Roomstay Type B', 'Roomstay B', 'Sesuai untuk 4–5 orang',
 'Bilik lebih luas dengan dua katil Queen — sesuai untuk keluarga kecil. Bilik 1 & 10 menghadap laut.',
 5, '4 dewasa ATAU 2 dewasa + 3 kanak-kanak', '2 katil Queen',
 280, 330,
 '[{"group":"Kemudahan Bilik","items":["2 katil Queen","Penghawa dingin","Bilik air dengan water heater","Sabun & syampu","Televisyen & Wi-Fi","Cerek elektrik + set kopi & teh","Kolam renang dikongsi","Bilik 1 & 10 ada seaview"]},
   {"group":"Nota","items":["Seterika & papan seterika dikongsi secara bergilir, disediakan di ruang makan villa (atas microwave)"]}]',
 '["/images/roomstay-b-bedroom.jpg","/images/roomstay-b-desk.jpg","/images/roomstay-b-bathroom.jpg","/images/roomstay-b-banner.jpg"]',
 3)
on conflict (slug) do nothing;

-- Unit (nama boleh diubah di Admin > Tetapan)
insert into units (room_type_id, name, note, sort_order)
select rt.id, u.name, u.note, u.sort_order
from (values
  ('family-villa', 'Villa 1', null, 1),
  ('family-villa', 'Villa 2', null, 2),
  ('roomstay-b',   'Bilik 1', 'Seaview', 10),
  ('roomstay-a',   'Bilik 2', null, 11),
  ('roomstay-a',   'Bilik 3', null, 12),
  ('roomstay-a',   'Bilik 4', null, 13),
  ('roomstay-a',   'Bilik 5', null, 14),
  ('roomstay-a',   'Bilik 6', null, 15),
  ('roomstay-a',   'Bilik 7', null, 16),
  ('roomstay-b',   'Bilik 8', null, 17),
  ('roomstay-b',   'Bilik 9', null, 18),
  ('roomstay-b',   'Bilik 10', 'Seaview', 19)
) as u(type_slug, name, note, sort_order)
join room_types rt on rt.slug = u.type_slug
where not exists (select 1 from units);

insert into settings (key, value) values
  ('weekend_nights', '[5,6]'),        -- 0=Ahad..6=Sabtu; malam Jumaat & Sabtu dikira weekend
  ('check_in_time', '"3:00 PM"'),
  ('check_out_time', '"12:00 PM"'),
  ('hold_minutes', '30'),
  ('policies', '["Daftar masuk 3:00 PTG, daftar keluar 12:00 TGH.","Tiada extra bed & toto disediakan — sila bawa sendiri jika perlu.","Dilarang merokok di dalam bilik.","Pembatalan & pertukaran tarikh tertakluk kepada budi bicara pengurusan — sila hubungi kami melalui WhatsApp."]')
on conflict (key) do nothing;
