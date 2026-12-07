-- ============================================================================
-- SINGGAH Johor — initial database schema
--
-- Aligned with the current prototype:
--   lib/data.ts       -> places, place_availability
--   lib/booking.ts    -> bookings, check_ins
--   lib/features.ts   -> reviews, offers, perks, busy status
--   lib/store.ts      -> owner/team/agency support tables
--   lib/planner.ts    -> plans, plan_stops, plan_exclusions
--
-- Apply with the Supabase CLI (`supabase db push`) or paste into the
-- Supabase SQL Editor. RLS policies live in the next migration.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum (
  'business_owner',
  'tourism_officer',
  'team',
  'admin'
);

create type public.place_kind as enum ('business', 'attraction');

create type public.place_category as enum ('craft', 'food', 'farm', 'class', 'sight');

create type public.place_status as enum ('draft', 'published', 'hidden', 'archived');

create type public.shade_type as enum ('shaded', 'partly_shaded', 'open_sun');

create type public.availability_kind as enum ('session', 'drop_in');

create type public.busy_status as enum ('busy', 'quiet');

create type public.booking_status as enum (
  'pending',
  'accepted',
  'declined',
  'checked_in',
  'cancelled',
  'no_show'
);

create type public.group_status as enum ('pending', 'accepted', 'declined');

create type public.review_status as enum ('waiting', 'published', 'hidden');

create type public.report_kind as enum (
  'wrong_hours',
  'closed_or_moved',
  'wrong_price',
  'contact_broken',
  'safety_or_access',
  'payment_name',
  'something_else'
);

create type public.report_status as enum ('open', 'resolved');

create type public.change_request_status as enum ('pending', 'approved', 'rejected');

create type public.plan_status as enum ('draft', 'planned', 'booked', 'expired');

create type public.exclusion_reason as enum (
  'unconfirmed',
  'missed_start',
  'closed',
  'late_return',
  'weather',
  'family',
  'budget',
  'diet',
  'prayer',
  'fully_booked',
  'no_slot'
);

create type public.visit_source as enum ('booking', 'walk_in');

create type public.check_in_method as enum ('qr', 'manual');

create type public.notification_channel as enum ('whatsapp', 'email');

create type public.notification_status as enum ('queued', 'sent', 'failed');

create type public.guide_role as enum ('user', 'assistant', 'system');

-- ---------------------------------------------------------------------------
-- People and places
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role public.user_role not null default 'business_owner',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.areas (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  has_toilet boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.places (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind public.place_kind not null default 'business',
  owner_id uuid references auth.users (id) on delete set null,
  name text not null,
  category public.place_category not null,
  blurb text not null default '',
  description text not null default '',
  address text,
  area_id uuid references public.areas (id) on delete set null,
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  from_station_minutes integer not null default 0 check (from_station_minutes >= 0),
  needs_ride boolean not null default false,
  easy_access boolean not null default false,
  price_myr numeric(10, 2) not null default 0 check (price_myr >= 0),
  whatsapp text,
  payee_name text,
  payee_verified_at timestamptz,
  hours_confirmed boolean not null default false,
  checked_on date,
  verified boolean not null default false,
  verified_at timestamptz,
  verified_by uuid references auth.users (id) on delete set null,
  indoor boolean not null default false,
  family boolean not null default false,
  shade public.shade_type not null default 'partly_shaded',
  vegetarian boolean not null default false,
  halal_cert text,
  halal_checked_at timestamptz,
  halal_checked_by uuid references auth.users (id) on delete set null,
  photo_url text,
  owner_consent_at timestamptz,
  status public.place_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint places_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create table public.place_availability (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  kind public.availability_kind not null,
  days_of_week smallint[] not null default '{0,1,2,3,4,5,6}',
  starts_at time not null,
  ends_at time not null,
  stay_minutes integer check (stay_minutes is null or stay_minutes > 0),
  capacity integer check (capacity is null or capacity >= 0),
  valid_from date,
  valid_to date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint place_availability_time_check check (ends_at > starts_at),
  constraint place_availability_days_check check (
    cardinality(days_of_week) between 1 and 7
    and days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
  ),
  constraint place_availability_stay_check check (kind <> 'drop_in' or stay_minutes is not null),
  constraint place_availability_session_capacity_check check (kind <> 'session' or capacity is not null),
  constraint place_availability_valid_check check (
    valid_to is null or valid_from is null or valid_to >= valid_from
  )
);

-- Held listing / payment-name changes until the SINGGAH team re-checks them.
create table public.place_change_requests (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  requested_by uuid references auth.users (id) on delete set null,
  changes jsonb not null,
  status public.change_request_status not null default 'pending',
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Train reference data (visitor-entered times until this is verified)
-- ---------------------------------------------------------------------------
create table public.stations (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  timezone text not null default 'Asia/Kuala_Lumpur',
  latitude double precision check (latitude is null or latitude between -90 and 90),
  longitude double precision check (longitude is null or longitude between -180 and 180),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.train_services (
  id uuid primary key default gen_random_uuid(),
  station_id uuid not null references public.stations (id) on delete cascade,
  service_code text not null,
  direction text,
  departure_time time not null,
  arrival_time time,
  days_of_week smallint[] not null default '{0,1,2,3,4,5,6}',
  verified boolean not null default false,
  source_url text,
  effective_from date,
  effective_to date,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (station_id, service_code, departure_time),
  constraint train_services_days_check check (
    cardinality(days_of_week) between 1 and 7
    and days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
  ),
  constraint train_services_valid_check check (
    effective_to is null or effective_from is null or effective_to >= effective_from
  )
);

-- ---------------------------------------------------------------------------
-- Planner: a plan is a saved calculation, not a live view
-- ---------------------------------------------------------------------------
create table public.planner_config (
  id text primary key default 'default',
  walking_speed_m_per_min integer not null default 75 check (walking_speed_m_per_min > 0),
  delay_buffer_minutes integer not null default 30 check (delay_buffer_minutes >= 0),
  last_train_extra_minutes integer not null default 15 check (last_train_extra_minutes >= 0),
  station_buffer_minutes integer not null default 0 check (station_buffer_minutes >= 0),
  max_walk_minutes integer not null default 30 check (max_walk_minutes >= 0),
  updated_at timestamptz not null default now()
);

insert into public.planner_config (id) values ('default')
on conflict (id) do nothing;

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  public_token uuid not null unique default gen_random_uuid(),
  visitor_id uuid references auth.users (id) on delete set null,
  station_id uuid references public.stations (id) on delete set null,
  arrival_at timestamptz,
  return_by timestamptz not null,
  train_service_id uuid references public.train_services (id) on delete set null,
  party_size integer not null default 1 check (party_size > 0),
  preferences jsonb not null default '{}'::jsonb,
  walking_speed_m_per_min integer not null default 75 check (walking_speed_m_per_min > 0),
  delay_buffer_minutes integer not null default 30 check (delay_buffer_minutes >= 0),
  planner_version text not null default 'v1',
  total_walk_minutes integer not null default 0 check (total_walk_minutes >= 0),
  total_wait_minutes integer not null default 0 check (total_wait_minutes >= 0),
  total_activity_minutes integer not null default 0 check (total_activity_minutes >= 0),
  total_buffer_minutes integer not null default 0 check (total_buffer_minutes >= 0),
  slack_minutes integer not null default 0 check (slack_minutes >= 0),
  status public.plan_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint plans_window_check check (arrival_at is null or return_by > arrival_at)
);

create table public.plan_stops (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete restrict,
  position integer not null check (position >= 0),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  travel_from_previous_minutes integer not null default 0 check (travel_from_previous_minutes >= 0),
  wait_minutes integer not null default 0 check (wait_minutes >= 0),
  activity_minutes integer not null check (activity_minutes >= 0),
  travel_to_next_minutes integer not null default 0 check (travel_to_next_minutes >= 0),
  buffer_minutes integer not null default 0 check (buffer_minutes >= 0),
  created_at timestamptz not null default now(),
  unique (plan_id, position),
  unique (plan_id, place_id),
  constraint plan_stops_time_check check (ends_at > starts_at)
);

create table public.plan_exclusions (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  suggested_place_id uuid references public.places (id) on delete set null,
  reason public.exclusion_reason not null,
  shortfall_minutes integer check (shortfall_minutes is null or shortfall_minutes >= 0),
  detail text not null default '',
  created_at timestamptz not null default now(),
  unique (plan_id, place_id)
);

-- ---------------------------------------------------------------------------
-- Booking requests, group requests and check-ins
-- ---------------------------------------------------------------------------
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique
    default ('SG' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5))),
  place_id uuid not null references public.places (id) on delete restrict,
  availability_id uuid references public.place_availability (id) on delete set null,
  plan_id uuid references public.plans (id) on delete set null,
  visitor_id uuid references auth.users (id) on delete set null,
  visitor_name text not null default 'Guest',
  visitor_phone text,
  party_size integer not null check (party_size > 0),
  visit_date date not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  note text,
  status public.booking_status not null default 'pending',
  qr_token uuid not null unique default gen_random_uuid(),
  asked_at timestamptz not null default now(),
  replied_at timestamptz,
  approved_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_reference_check check (reference ~ '^SG[A-Z0-9]{4,10}$'),
  constraint bookings_time_check check (ends_at > starts_at),
  constraint bookings_reply_check check (
    status not in ('accepted', 'checked_in', 'no_show') or replied_at is not null
  )
);

create table public.group_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique
    default ('GR' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5))),
  place_id uuid not null references public.places (id) on delete cascade,
  visitor_id uuid references auth.users (id) on delete set null,
  visitor_name text not null default 'Guest',
  visitor_phone text,
  party_size integer not null check (party_size between 5 and 60),
  note text,
  requested_date date,
  status public.group_status not null default 'pending',
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  responded_by uuid references auth.users (id) on delete set null,
  constraint group_requests_reference_check check (reference ~ '^GR[A-Z0-9]{4,10}$')
);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete restrict,
  booking_id uuid unique references public.bookings (id) on delete restrict,
  visitor_id uuid references auth.users (id) on delete set null,
  party_size integer not null default 1 check (party_size > 0),
  source public.visit_source not null,
  method public.check_in_method,
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid references auth.users (id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  constraint check_ins_source_check check (
    (source = 'booking' and booking_id is not null and method is not null)
    or (source = 'walk_in' and booking_id is null)
  )
);

-- ---------------------------------------------------------------------------
-- Feedback, offers and owner/team signals
-- ---------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings (id) on delete cascade,
  place_id uuid not null references public.places (id) on delete cascade,
  visitor_id uuid references auth.users (id) on delete set null,
  stars smallint not null check (stars between 1 and 5),
  text text not null default '',
  status public.review_status not null default 'waiting',
  created_at timestamptz not null default now(),
  moderated_by uuid references auth.users (id) on delete set null,
  moderated_at timestamptz
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  reporter_id uuid references auth.users (id) on delete set null,
  kind public.report_kind not null,
  note text,
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid references auth.users (id) on delete set null
);

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  text text not null,
  starts_at time not null,
  ends_at time not null,
  days_of_week smallint[] not null default '{0,1,2,3,4,5,6}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint offers_time_check check (ends_at > starts_at),
  constraint offers_days_check check (
    cardinality(days_of_week) between 1 and 7
    and days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
  )
);

create table public.perks (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null unique references public.places (id) on delete cascade,
  text text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.place_busy_status (
  place_id uuid primary key references public.places (id) on delete cascade,
  status public.busy_status not null,
  reported_by uuid references auth.users (id) on delete set null,
  reported_at timestamptz not null default now()
);

create table public.place_confirmations (
  id uuid primary key default gen_random_uuid(),
  place_id uuid not null references public.places (id) on delete cascade,
  week_start date not null,
  confirmed_by uuid references auth.users (id) on delete set null,
  hours_confirmed boolean not null default true,
  price_confirmed boolean not null default true,
  note text,
  created_at timestamptz not null default now(),
  unique (place_id, week_start)
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  event_date date not null,
  area_id uuid references public.areas (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- WhatsApp outbox (the prototype only shows examples)
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings (id) on delete cascade,
  group_request_id uuid references public.group_requests (id) on delete cascade,
  channel public.notification_channel not null default 'whatsapp',
  recipient_phone text not null,
  template text not null,
  payload jsonb not null default '{}'::jsonb,
  status public.notification_status not null default 'queued',
  provider_message_id text,
  error text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Optional AI guide history (the planner remains the source of truth)
-- ---------------------------------------------------------------------------
create table public.guide_conversations (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid references public.plans (id) on delete cascade,
  visitor_id uuid references auth.users (id) on delete set null,
  locale text not null default 'en' check (locale in ('en', 'ms', 'zh')),
  created_at timestamptz not null default now()
);

create table public.guide_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.guide_conversations (id) on delete cascade,
  role public.guide_role not null,
  content text not null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes for the queries the app actually makes
-- ---------------------------------------------------------------------------
create index places_owner_id_idx on public.places (owner_id);
create index places_status_category_idx on public.places (status, category);
create index places_area_id_idx on public.places (area_id);

create index place_availability_place_id_idx on public.place_availability (place_id, kind);
create index place_change_requests_place_status_idx on public.place_change_requests (place_id, status);

create index plans_visitor_id_idx on public.plans (visitor_id);
create index plans_return_by_idx on public.plans (return_by);
create index plan_stops_plan_id_idx on public.plan_stops (plan_id);
create index plan_exclusions_place_created_idx on public.plan_exclusions (place_id, created_at desc);

create index bookings_place_date_status_idx on public.bookings (place_id, visit_date, status);
create index bookings_availability_date_status_idx on public.bookings (availability_id, visit_date, status);
create index bookings_visitor_id_idx on public.bookings (visitor_id);
create index bookings_status_idx on public.bookings (status);

create index group_requests_place_status_idx on public.group_requests (place_id, status);
create index group_requests_visitor_id_idx on public.group_requests (visitor_id);

create index check_ins_place_checked_idx on public.check_ins (place_id, checked_in_at desc);
create index check_ins_visitor_id_idx on public.check_ins (visitor_id);

create index reviews_place_status_idx on public.reviews (place_id, status);
create index reports_place_status_idx on public.reports (place_id, status);
create index offers_place_id_idx on public.offers (place_id);
create index events_event_date_idx on public.events (event_date);
create index notifications_status_idx on public.notifications (status);
create index train_services_station_departure_idx on public.train_services (station_id, departure_time);
create index guide_messages_conversation_idx on public.guide_messages (conversation_id, created_at);

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger areas_set_updated_at
before update on public.areas
for each row execute function public.set_updated_at();

create trigger places_set_updated_at
before update on public.places
for each row execute function public.set_updated_at();

create trigger place_availability_set_updated_at
before update on public.place_availability
for each row execute function public.set_updated_at();

create trigger place_change_requests_set_updated_at
before update on public.place_change_requests
for each row execute function public.set_updated_at();

create trigger stations_set_updated_at
before update on public.stations
for each row execute function public.set_updated_at();

create trigger train_services_set_updated_at
before update on public.train_services
for each row execute function public.set_updated_at();

create trigger plans_set_updated_at
before update on public.plans
for each row execute function public.set_updated_at();

create trigger bookings_set_updated_at
before update on public.bookings
for each row execute function public.set_updated_at();

create trigger offers_set_updated_at
before update on public.offers
for each row execute function public.set_updated_at();

create trigger perks_set_updated_at
before update on public.perks
for each row execute function public.set_updated_at();

create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

create trigger notifications_set_updated_at
before update on public.notifications
for each row execute function public.set_updated_at();

-- planner_config has no updated_at trigger guard beyond this row
create trigger planner_config_set_updated_at
before update on public.planner_config
for each row execute function public.set_updated_at();

-- A weekly owner confirmation updates the public "hours confirmed" flag.
create or replace function public.apply_place_confirmation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.places
  set hours_confirmed = new.hours_confirmed,
      checked_on = current_date
  where id = new.place_id;

  return new;
end;
$$;

create trigger place_confirmations_apply
after insert or update on public.place_confirmations
for each row execute function public.apply_place_confirmation();

-- ---------------------------------------------------------------------------
-- RLS is enabled here. Policies are in the next migration.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.areas enable row level security;
alter table public.places enable row level security;
alter table public.place_availability enable row level security;
alter table public.place_change_requests enable row level security;
alter table public.stations enable row level security;
alter table public.train_services enable row level security;
alter table public.planner_config enable row level security;
alter table public.plans enable row level security;
alter table public.plan_stops enable row level security;
alter table public.plan_exclusions enable row level security;
alter table public.bookings enable row level security;
alter table public.group_requests enable row level security;
alter table public.check_ins enable row level security;
alter table public.reviews enable row level security;
alter table public.reports enable row level security;
alter table public.offers enable row level security;
alter table public.perks enable row level security;
alter table public.place_busy_status enable row level security;
alter table public.place_confirmations enable row level security;
alter table public.events enable row level security;
alter table public.notifications enable row level security;
alter table public.guide_conversations enable row level security;
alter table public.guide_messages enable row level security;
