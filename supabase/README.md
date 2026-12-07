# SINGGAH database

Postgres schema for the Kluang trial, aligned with the current prototype.
Published places are read straight from Supabase through the publishable key
(`lib/supabase-places.ts`); the rest of the demo state still lives in
localStorage and will move over table by table. If the project is unreachable,
the screens fall back to the static list in `lib/data.ts`.

## Apply the schema

Local (Docker running):

```bash
supabase start
supabase db reset        # runs migrations + seed.sql
```

Hosted project:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

Or paste both files in `migrations/` into the Supabase SQL Editor in order.

## Demo data

`seed.sql` inserts 16 made-up Kluang places, their areas, opening times,
the station and a few train services. Every name, price and certificate is
fictional. It is safe to re-run: it replaces only its own slugs.

```bash
# Local: db reset already runs seed.sql
supabase db reset

# Hosted: paste seed.sql into the SQL Editor, or pipe it through the CLI
supabase db push          # schema only, does not run seed.sql
psql "$DATABASE_URL" -f supabase/seed.sql
```

The seed writes with the server role, so it also works while the publishable
key is the only key in the browser. Visitors never get write access to these
tables.

## Table map

| Table | Replaces / supports |
|---|---|
| `areas` | neigbourhood grouping and toilet flag |
| `places` | `Place` in `lib/data.ts` |
| `place_availability` | session times, capacity, drop-in stay length |
| `place_change_requests` | held listing/payment-name edits (`lib/listing.ts`) |
| `stations`, `train_services` | train-time planning |
| `planner_config` | walking speed and buffer defaults |
| `plans`, `plan_stops`, `plan_exclusions` | planner output snapshot (`lib/planner.ts`) |
| `bookings` | booking status machine (`lib/booking.ts`) |
| `group_requests` | group requests from `shop-bits.tsx` |
| `check_ins` | QR and walk-in check-ins |
| `reviews` | star reviews and moderation |
| `reports` | problem reports and the verified-shop mark |
| `offers`, `perks` | owner offers and perks |
| `place_busy_status` | busy/quiet signal (ignore rows older than 1 hour) |
| `place_confirmations` | weekly owner confirmation |
| `events` | agency dashboard events |
| `notifications` | WhatsApp outbox (server-only) |
| `guide_conversations`, `guide_messages` | optional AI guide history |

## Access rules

- `anon` reads published places, availability, offers, perks, reviews, events,
  stations and verified train services. It may insert a report.
- Signed-in visitors (Supabase anonymous auth) own their plans, bookings,
  group requests and check-in history.
- Business owners act only on places where `owner_id = auth.uid()`.
- Tourism officers read aggregate data and manage events.
- `team`/`admin` verify places, moderate reviews and resolve reports.
- `notifications` and `planner_config` have no client policies, so only the
  server secret key can touch them.

## Visitors without sign-up

Turn on anonymous sign-ins in Supabase Auth. The visitor gets a real
`auth.uid()` and the RLS above works unchanged. The `public_token` on
`plans` lets a share link load a plan through a small server route later.

## Conventions

- Money in `numeric(10,2)` MYR.
- Times stored as `timestamptz`; Malaysia is UTC+8.
- `days_of_week` uses Postgres `extract(dow)`: 0 = Sunday … 6 = Saturday.
- `updated_at` is maintained by `public.set_updated_at()` triggers.
- Do not delete places. Set `status = 'archived'` so old bookings keep a target.
