-- Demo seed data for the SINGGAH prototype.
-- All names, numbers, prices and certificates are made up.
-- Safe to re-run: it replaces only the demo slugs listed below.

delete from public.place_availability
where place_id in (
  select id from public.places where slug in (
    'anyaman', 'tanahliat', 'makteh', 'ladang', 'kopilorong', 'mural',
    'ahhock-kopi', 'sate-pak-din', 'laksa-mak-nor', 'rumah-batik',
    'bengkel-kayu', 'jejak-warisan', 'gunung-lambak', 'ladang-kopi',
    'kebun-sayur', 'kelas-masak'
  )
);

delete from public.places
where slug in (
  'anyaman', 'tanahliat', 'makteh', 'ladang', 'kopilorong', 'mural',
  'ahhock-kopi', 'sate-pak-din', 'laksa-mak-nor', 'rumah-batik',
  'bengkel-kayu', 'jejak-warisan', 'gunung-lambak', 'ladang-kopi',
  'kebun-sayur', 'kelas-masak'
);

insert into public.areas (name, has_toilet, notes)
values
  ('Market quarter', true, 'Around the wet market and shophouses'),
  ('Pottery lane', false, 'Pottery studios and the mural lane'),
  ('Station area', true, 'Within sight of Kluang station'),
  ('Farm belt', false, 'Edge of town, ride needed'),
  ('Heritage row', true, 'Old shophouses and clan halls'),
  ('Riverside', false, 'Stalls near the river')
on conflict (name) do update
set has_toilet = excluded.has_toilet, notes = excluded.notes;

insert into public.places (
  slug, kind, name, category, blurb, description, address, area_id,
  latitude, longitude, from_station_minutes, needs_ride, easy_access,
  price_myr, whatsapp, payee_name, payee_verified_at,
  hours_confirmed, checked_on, verified, verified_at,
  indoor, family, shade, vegetarian, halal_cert, halal_checked_at,
  owner_consent_at, status
)
select
  v.slug,
  v.kind::public.place_kind,
  v.name,
  v.category::public.place_category,
  v.blurb,
  v.description,
  v.address,
  a.id,
  v.latitude,
  v.longitude,
  v.from_station_minutes,
  v.needs_ride,
  v.easy_access,
  v.price_myr,
  v.whatsapp,
  v.payee_name,
  case when v.verified then now() else null end,
  v.hours_confirmed,
  v.checked_on::date,
  v.verified,
  case when v.verified then now() else null end,
  v.indoor,
  v.family,
  v.shade::public.shade_type,
  v.vegetarian,
  v.halal_cert::text,
  case when v.halal_cert is not null then now() else null end,
  now(),
  'published'
from (values
  ('anyaman', 'business', 'Anyaman Rimba Workshop', 'craft',
   'Weave a small pandan coaster with a local maker. All materials included.',
   'A 90-minute beginner-friendly weaving session in a shophouse workshop. Materials and tea included.',
   '12 Jalan Pasar, Kluang', 'Market quarter',
   2.0362, 103.3231, 12, false, true, 35,
   '+60 00-000 0001', 'ANYAMAN RIMBA ENTERPRISE',
   true, '2026-12-01', true, true, true, 'partly_shaded', false, null),

  ('tanahliat', 'business', 'Tanah Liat Pottery Studio', 'craft',
   'Shape and decorate your own clay cup on the wheel.',
   'A 90-minute pottery session; apron and clay provided.',
   '8 Jalan Tembikar, Kluang', 'Pottery lane',
   2.0268, 103.3141, 15, false, false, 45,
   '+60 00-000 0002', 'TANAH LIAT STUDIO',
   true, '2026-11-30', true, true, false, 'open_sun', false, null),

  ('makteh', 'business', 'Gerai Mak Teh', 'food',
   'Kuih, nasi lemak and iced drinks at a family street stall.',
   'A small breakfast and lunch stall; vegetarian options available.',
   '3 Jalan Pasar, Kluang', 'Market quarter',
   2.0343, 103.3215, 8, false, true, 8,
   '+60 00-000 0003', 'MAK TEH FOOD STALL',
   true, '2026-12-02', true, true, true, 'shaded', true, null),

  ('ladang', 'business', 'Ladang Hijau Herb Farm', 'farm',
   'Guided walk through herb beds, with a tea tasting at the end.',
   'A 60-minute farm walk; closed shoes recommended.',
   'Lot 45, Jalan Ladang, Kluang', 'Farm belt',
   2.0521, 103.3402, 20, true, false, 20,
   '+60 00-000 0004', 'LADANG HIJAU AGRO',
   true, '2026-11-29', true, false, true, 'open_sun', false, null),

  ('kopilorong', 'business', 'Kopi Lorong Brew Class', 'class',
   'Learn to pull a traditional sock-filter coffee.',
   'A 45-minute coffee brewing class above a kopitiam.',
   '5 Lorong Kopi, Kluang', 'Station area',
   2.0296, 103.3216, 6, false, true, 35,
   '+60 00-000 0005', null,
   false, null, false, true, false, 'shaded', false, null),

  ('mural', 'attraction', 'Station Lane Mural Walk', 'sight',
   'A short, free walk past painted shophouse walls.',
   'A self-guided 20-minute walk; best in the morning.',
   'Jalan Station, Kluang', 'Pottery lane',
   2.0291, 103.3169, 10, false, true, 0,
   null, null,
   false, '2026-12-01', true, false, true, 'partly_shaded', false, null),

  ('ahhock-kopi', 'business', 'Kedai Kopi Ah Hock', 'food',
   'Charcoal-toasted kaya toast, soft-boiled eggs and strong kopi.',
   'An old-school kopitiam near the market; vegetarian toast available.',
   '21 Jalan Pasar, Kluang', 'Market quarter',
   2.0351, 103.3224, 7, false, true, 12,
   '+60 00-000 0107', 'AH HOCK KOPITIAM',
   true, '2026-12-03', true, true, true, 'shaded', true, null),

  ('sate-pak-din', 'business', 'Sate Kluang Pak Din', 'food',
   'Charcoal sate with peanut sauce and ketupat, grilled to order.',
   'An evening stall by the river; chicken and beef sate.',
   '2 Jalan Sungai, Kluang', 'Riverside',
   2.0282, 103.3252, 14, false, false, 15,
   '+60 00-000 0108', 'SATE PAK DIN',
   true, '2026-12-04', true, false, true, 'partly_shaded', false, null),

  ('laksa-mak-nor', 'business', 'Laksa Mak Cik Nor', 'food',
   'Johor laksa with thick gravy, fresh herbs and a spoon of sambal.',
   'A heritage-row stall; dine in or take away.',
   '17 Jalan Warisan, Kluang', 'Heritage row',
   2.0332, 103.3198, 9, false, true, 10,
   '+60 00-000 0109', 'LAKSA MAK CIK NOR',
   true, '2026-12-05', true, true, true, 'shaded', false, 'DEMO-2026-001'),

  ('rumah-batik', 'business', 'Rumah Batik Kluang', 'craft',
   'Paint a cotton bandana with hot wax and dye.',
   'A 90-minute batik taster session; aprons provided.',
   '9 Jalan Warisan, Kluang', 'Heritage row',
   2.0326, 103.3205, 11, false, true, 25,
   '+60 00-000 0110', 'RUMAH BATIK KLUANG',
   true, '2026-12-02', true, true, true, 'partly_shaded', false, null),

  ('bengkel-kayu', 'business', 'Bengkel Kayu Warisan', 'craft',
   'Make a small teak tray with hand tools and a guide.',
   'A 90-minute woodworking workshop; no experience needed.',
   '31 Jalan Perabot, Kluang', 'Heritage row',
   2.0375, 103.3290, 18, true, false, 40,
   '+60 00-000 0111', 'BENGKEL KAYU WARISAN',
   true, '2026-12-01', true, true, false, 'open_sun', false, null),

  ('jejak-warisan', 'attraction', 'Jejak Warisan Kluang', 'sight',
   'A guided walk past clan halls, coffee shops and the old market.',
   'A 30-minute self-guided heritage loop; start at the station.',
   '1 Jalan Station, Kluang', 'Station area',
   2.0308, 103.3182, 5, false, true, 0,
   null, null,
   true, '2026-12-03', true, false, true, 'shaded', false, null),

  ('gunung-lambak', 'attraction', 'Gunung Lambak Trailhead', 'sight',
   'A shady forest walk to a small waterfall, with a longer summit option.',
   'Bring water and proper shoes; the trailhead is a short ride from town.',
   'Jalan Gunung Lambak, Kluang', 'Farm belt',
   2.0221, 103.3556, 22, true, false, 0,
   null, null,
   true, '2026-11-28', true, false, false, 'open_sun', false, null),

  ('ladang-kopi', 'business', 'Ladang Kopi Bukit', 'farm',
   'See coffee trees and roast a small batch to take home.',
   'A 60-minute farm tour and roasting demo; includes a drink.',
   'Lot 12, Jalan Bukit, Kluang', 'Farm belt',
   2.0498, 103.3321, 19, true, false, 30,
   '+60 00-000 0114', 'LADANG KOPI BUKIT',
   true, '2026-12-02', true, false, true, 'open_sun', true, null),

  ('kebun-sayur', 'business', 'Kebun Sayur Organik', 'farm',
   'Pick seasonal greens and learn how the farm composts.',
   'A 45-minute drop-in farm visit; closed on rainy afternoons.',
   'Lot 8, Jalan Ladang, Kluang', 'Farm belt',
   2.0472, 103.3375, 16, true, false, 18,
   '+60 00-000 0115', 'KEBUN SAYUR ORGANIK',
   true, '2026-12-04', true, false, true, 'partly_shaded', true, null),

  ('kelas-masak', 'business', 'Kelas Masak Warisan', 'class',
   'Cook a Johor laksa and a kuih in a home kitchen.',
   'A 90-minute hands-on class; lunch included.',
   '24 Jalan Warisan, Kluang', 'Heritage row',
   2.0338, 103.3201, 13, false, false, 50,
   '+60 00-000 0116', 'KELAS MASAK WARISAN',
   true, '2026-12-05', true, true, false, 'shaded', false, null)
) as v(
  slug, kind, name, category, blurb, description, address, area_name,
  latitude, longitude, from_station_minutes, needs_ride, easy_access,
  price_myr, whatsapp, payee_name, verified, checked_on,
  hours_confirmed, indoor, family, shade, vegetarian, halal_cert
)
join public.areas a on a.name = v.area_name;

insert into public.place_availability (
  place_id, kind, starts_at, ends_at, stay_minutes, capacity
)
select
  p.id,
  v.kind::public.availability_kind,
  v.starts_at::time,
  v.ends_at::time,
  v.stay_minutes::integer,
  v.capacity::integer
from (values
  ('anyaman', 'session', '10:30', '12:00', null, 12),
  ('tanahliat', 'session', '11:30', '13:00', null, 8),
  ('makteh', 'drop_in', '07:00', '15:00', 30, null),
  ('ladang', 'session', '12:30', '13:30', null, 15),
  ('kopilorong', 'session', '11:00', '11:45', null, 6),
  ('mural', 'drop_in', '08:00', '18:00', 20, null),
  ('ahhock-kopi', 'drop_in', '07:30', '16:00', 40, null),
  ('sate-pak-din', 'drop_in', '11:00', '20:00', 45, null),
  ('laksa-mak-nor', 'drop_in', '09:00', '17:00', 30, null),
  ('rumah-batik', 'session', '10:00', '11:30', null, 10),
  ('bengkel-kayu', 'session', '13:30', '15:00', null, 8),
  ('jejak-warisan', 'drop_in', '08:00', '17:00', 30, null),
  ('gunung-lambak', 'drop_in', '07:00', '18:00', 60, null),
  ('ladang-kopi', 'session', '10:30', '11:30', null, 12),
  ('kebun-sayur', 'drop_in', '08:00', '16:00', 45, null),
  ('kelas-masak', 'session', '12:00', '13:30', null, 10)
) as v(slug, kind, starts_at, ends_at, stay_minutes, capacity)
join public.places p on p.slug = v.slug;

insert into public.stations (code, name, latitude, longitude)
values ('KLU', 'Kluang station', 2.0319, 103.3187)
on conflict (code) do update
set name = excluded.name,
    latitude = excluded.latitude,
    longitude = excluded.longitude;

insert into public.train_services (
  station_id, service_code, direction, departure_time, arrival_time,
  verified, source_url, last_checked_at
)
select
  s.id, v.service_code, v.direction,
  v.departure_time::time, v.arrival_time::time,
  true, 'https://www.ktmb.com.my', now()
from (values
  ('ETS 9001', 'Southbound', '08:15', '08:20'),
  ('ETS 9002', 'Northbound', '09:40', '09:45'),
  ('ETS 9003', 'Southbound', '12:10', '12:15'),
  ('ETS 9004', 'Northbound', '16:05', '16:10')
) as v(service_code, direction, departure_time, arrival_time)
join public.stations s on s.code = 'KLU'
on conflict (station_id, service_code, departure_time) do nothing;
