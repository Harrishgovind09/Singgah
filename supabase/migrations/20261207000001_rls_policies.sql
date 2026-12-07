-- ============================================================================
-- SINGGAH Johor — Row Level Security
--
-- Roles:
--   anon          public visitor with no session (public reads only)
--   authenticated signed-in visitor (including Supabase anonymous auth),
--                 business owner, tourism officer, or SINGGAH team member
--   service_role  server-only worker; bypasses RLS
--
-- Visitors should use Supabase anonymous auth if the app talks to the
-- database directly. That gives them an auth.uid() without a sign-up screen.
-- Otherwise create bookings through a server route using the secret key.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = ''
as $$
  select role
  from public.profiles
  where id = (select auth.uid());
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_user_role() in ('team', 'admin'), false);
$$;

create or replace function public.is_officer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_user_role() in ('tourism_officer', 'team', 'admin'), false);
$$;

create or replace function public.owns_place(p_place_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.places
    where id = p_place_id
      and owner_id = (select auth.uid())
  );
$$;

-- ---------------------------------------------------------------------------
-- Profiles: users see themselves; team/admin see everyone. No self role edits.
-- ---------------------------------------------------------------------------
create policy "profiles self read"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()));

create policy "profiles staff read"
on public.profiles
for select
to authenticated
using (public.is_staff());

-- ---------------------------------------------------------------------------
-- Areas: public read, team/admin manage.
-- ---------------------------------------------------------------------------
create policy "areas public read"
on public.areas
for select
to anon, authenticated
using (true);

create policy "areas staff write"
on public.areas
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Places: published listings are public. Owners can register a draft.
-- Only the SINGGAH team can verify/publish or change held details.
-- ---------------------------------------------------------------------------
create policy "places public read"
on public.places
for select
to anon, authenticated
using (status = 'published');

create policy "places owner read"
on public.places
for select
to authenticated
using (owner_id = (select auth.uid()));

create policy "places staff read"
on public.places
for select
to authenticated
using (public.is_staff());

create policy "places owner insert draft"
on public.places
for insert
to authenticated
with check (
  owner_id = (select auth.uid())
  and verified = false
  and status = 'draft'
  and payee_verified_at is null
  and halal_cert is null
);

create policy "places staff insert"
on public.places
for insert
to authenticated
with check (public.is_staff());

create policy "places staff update"
on public.places
for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

-- No delete policy: archive with status instead.

-- ---------------------------------------------------------------------------
-- Availability: public can read open times for published places.
-- Owners manage their own rows; team/admin manage all.
-- ---------------------------------------------------------------------------
create policy "availability public read"
on public.place_availability
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.places p
    where p.id = place_id
      and p.status = 'published'
  )
);

create policy "availability owner write"
on public.place_availability
for all
to authenticated
using (public.owns_place(place_id) or public.is_staff())
with check (public.owns_place(place_id) or public.is_staff());

-- ---------------------------------------------------------------------------
-- Listing change requests: owner submits, team reviews.
-- ---------------------------------------------------------------------------
create policy "change requests owner read"
on public.place_change_requests
for select
to authenticated
using (public.owns_place(place_id) or public.is_staff());

create policy "change requests owner insert"
on public.place_change_requests
for insert
to authenticated
with check (
  requested_by = (select auth.uid())
  and public.owns_place(place_id)
);

create policy "change requests staff update"
on public.place_change_requests
for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Stations and train services: public read; team/admin manage.
-- ---------------------------------------------------------------------------
create policy "stations public read"
on public.stations
for select
to anon, authenticated
using (true);

create policy "stations staff write"
on public.stations
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

create policy "train services public verified read"
on public.train_services
for select
to anon, authenticated
using (verified = true);

create policy "train services staff write"
on public.train_services
for all
to authenticated
using (public.is_staff())
with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Plans: a visitor owns their plan and its stops/exclusions.
-- Business owners may read only the exclusions for their own place.
-- ---------------------------------------------------------------------------
create policy "plans visitor read"
on public.plans
for select
to authenticated
using (visitor_id = (select auth.uid()));

create policy "plans visitor insert"
on public.plans
for insert
to authenticated
with check (
  visitor_id = (select auth.uid())
  and status = 'draft'
);

create policy "plans visitor update"
on public.plans
for update
to authenticated
using (visitor_id = (select auth.uid()))
with check (visitor_id = (select auth.uid()));

create policy "plan stops visitor all"
on public.plan_stops
for all
to authenticated
using (
  exists (
    select 1
    from public.plans p
    where p.id = plan_id
      and p.visitor_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.plans p
    where p.id = plan_id
      and p.visitor_id = (select auth.uid())
  )
);

create policy "plan exclusions visitor or owner read"
on public.plan_exclusions
for select
to authenticated
using (
  exists (
    select 1
    from public.plans p
    where p.id = plan_id
      and p.visitor_id = (select auth.uid())
  )
  or public.owns_place(place_id)
  or public.is_staff()
);

create policy "plan exclusions visitor write"
on public.plan_exclusions
for insert
to authenticated
with check (
  exists (
    select 1
    from public.plans p
    where p.id = plan_id
      and p.visitor_id = (select auth.uid())
  )
);

create policy "plan exclusions visitor update"
on public.plan_exclusions
for update
to authenticated
using (
  exists (
    select 1
    from public.plans p
    where p.id = plan_id
      and p.visitor_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.plans p
    where p.id = plan_id
      and p.visitor_id = (select auth.uid())
  )
);

-- ---------------------------------------------------------------------------
-- Bookings
-- ---------------------------------------------------------------------------
create policy "bookings visitor read"
on public.bookings
for select
to authenticated
using (visitor_id = (select auth.uid()));

create policy "bookings owner read"
on public.bookings
for select
to authenticated
using (public.owns_place(place_id) or public.is_staff());

create policy "bookings visitor insert pending"
on public.bookings
for insert
to authenticated
with check (
  visitor_id = (select auth.uid())
  and status = 'pending'
  and replied_at is null
  and approved_by is null
  and exists (
    select 1
    from public.places p
    where p.id = place_id
      and p.status = 'published'
  )
  and (
    availability_id is null
    or exists (
      select 1
      from public.place_availability a
      where a.id = availability_id
        and a.place_id = place_id
        and (a.capacity is null or party_size <= a.capacity)
    )
  )
);

create policy "bookings owner update"
on public.bookings
for update
to authenticated
using (public.owns_place(place_id) or public.is_staff())
with check (public.owns_place(place_id) or public.is_staff());

-- Visitors cancel through a server action / security-definer function.
-- Keeping direct UPDATE off prevents them changing approval fields.

-- ---------------------------------------------------------------------------
-- Group requests
-- ---------------------------------------------------------------------------
create policy "group requests visitor read"
on public.group_requests
for select
to authenticated
using (visitor_id = (select auth.uid()));

create policy "group requests owner read"
on public.group_requests
for select
to authenticated
using (public.owns_place(place_id) or public.is_staff());

create policy "group requests visitor insert"
on public.group_requests
for insert
to authenticated
with check (
  visitor_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.places p
    where p.id = place_id
      and p.status = 'published'
  )
);

create policy "group requests owner update"
on public.group_requests
for update
to authenticated
using (public.owns_place(place_id) or public.is_staff())
with check (public.owns_place(place_id) or public.is_staff());

-- ---------------------------------------------------------------------------
-- Check-ins
-- ---------------------------------------------------------------------------
create policy "check ins visitor read"
on public.check_ins
for select
to authenticated
using (
  visitor_id = (select auth.uid())
  or exists (
    select 1
    from public.bookings b
    where b.id = booking_id
      and b.visitor_id = (select auth.uid())
  )
);

create policy "check ins owner read"
on public.check_ins
for select
to authenticated
using (public.owns_place(place_id) or public.is_staff());

create policy "check ins owner insert"
on public.check_ins
for insert
to authenticated
with check (
  (public.owns_place(place_id) or public.is_staff())
  and (
    booking_id is null
    or exists (
      select 1
      from public.bookings b
      where b.id = booking_id
        and b.place_id = check_ins.place_id
    )
  )
);

-- ---------------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------------
create policy "reviews public published read"
on public.reviews
for select
to anon, authenticated
using (status = 'published');

create policy "reviews visitor read own"
on public.reviews
for select
to authenticated
using (visitor_id = (select auth.uid()));

create policy "reviews owner read"
on public.reviews
for select
to authenticated
using (public.owns_place(place_id) or public.is_staff());

create policy "reviews visitor insert after visit"
on public.reviews
for insert
to authenticated
with check (
  visitor_id = (select auth.uid())
  and exists (
    select 1
    from public.bookings b
    where b.id = booking_id
      and b.place_id = reviews.place_id
      and b.visitor_id = (select auth.uid())
      and b.status = 'checked_in'
  )
);

create policy "reviews staff update"
on public.reviews
for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Reports: anyone can report a problem (no account required).
-- Team/admin resolve; owners can see reports about their own place.
-- ---------------------------------------------------------------------------
create policy "reports anyone can report"
on public.reports
for insert
to anon, authenticated
with check (reporter_id is null or reporter_id = (select auth.uid()));

create policy "reports owner read"
on public.reports
for select
to authenticated
using (public.owns_place(place_id) or public.is_staff());

create policy "reports staff update"
on public.reports
for update
to authenticated
using (public.is_staff())
with check (public.is_staff());

-- ---------------------------------------------------------------------------
-- Offers and perks
-- ---------------------------------------------------------------------------
create policy "offers public active read"
on public.offers
for select
to anon, authenticated
using (active = true);

create policy "offers owner write"
on public.offers
for all
to authenticated
using (public.owns_place(place_id) or public.is_staff())
with check (public.owns_place(place_id) or public.is_staff());

create policy "perks public active read"
on public.perks
for select
to anon, authenticated
using (active = true);

create policy "perks owner write"
on public.perks
for all
to authenticated
using (public.owns_place(place_id) or public.is_staff())
with check (public.owns_place(place_id) or public.is_staff());

-- ---------------------------------------------------------------------------
-- Busy / quiet status (the app ignores rows older than one hour)
-- ---------------------------------------------------------------------------
create policy "busy status public read"
on public.place_busy_status
for select
to anon, authenticated
using (true);

create policy "busy status owner write"
on public.place_busy_status
for all
to authenticated
using (public.owns_place(place_id) or public.is_staff())
with check (public.owns_place(place_id) or public.is_staff());

-- ---------------------------------------------------------------------------
-- Weekly owner confirmations
-- ---------------------------------------------------------------------------
create policy "confirmations owner write"
on public.place_confirmations
for all
to authenticated
using (public.owns_place(place_id) or public.is_staff())
with check (public.owns_place(place_id) or public.is_staff());

-- ---------------------------------------------------------------------------
-- Events: public read, tourism officers and team manage.
-- ---------------------------------------------------------------------------
create policy "events public read"
on public.events
for select
to anon, authenticated
using (true);

create policy "events officer write"
on public.events
for all
to authenticated
using (public.is_officer() or public.is_staff())
with check (public.is_officer() or public.is_staff());

-- ---------------------------------------------------------------------------
-- AI guide history
-- ---------------------------------------------------------------------------
create policy "guide conversations visitor read"
on public.guide_conversations
for select
to authenticated
using (visitor_id = (select auth.uid()) or public.is_staff());

create policy "guide conversations visitor insert"
on public.guide_conversations
for insert
to authenticated
with check (visitor_id = (select auth.uid()));

create policy "guide messages visitor read"
on public.guide_messages
for select
to authenticated
using (
  exists (
    select 1
    from public.guide_conversations c
    where c.id = conversation_id
      and (c.visitor_id = (select auth.uid()) or public.is_staff())
  )
);

create policy "guide messages visitor insert"
on public.guide_messages
for insert
to authenticated
with check (
  exists (
    select 1
    from public.guide_conversations c
    where c.id = conversation_id
      and c.visitor_id = (select auth.uid())
  )
);

-- notifications and planner_config have no client policies.
-- Only the service_role key can read/write them.

-- ---------------------------------------------------------------------------
-- Grants. RLS still decides which rows each role can touch.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on
  public.areas,
  public.places,
  public.place_availability,
  public.offers,
  public.perks,
  public.place_busy_status,
  public.reviews,
  public.events,
  public.stations,
  public.train_services
to anon, authenticated;

grant insert on public.reports to anon, authenticated;

grant select, insert, update, delete on
  public.profiles,
  public.places,
  public.place_availability,
  public.place_change_requests,
  public.plans,
  public.plan_stops,
  public.plan_exclusions,
  public.bookings,
  public.group_requests,
  public.check_ins,
  public.reviews,
  public.reports,
  public.offers,
  public.perks,
  public.place_busy_status,
  public.place_confirmations,
  public.areas,
  public.events,
  public.stations,
  public.train_services,
  public.guide_conversations,
  public.guide_messages
to authenticated;

-- Server-only worker: WhatsApp outbox, scheduler and cleanup jobs.
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
