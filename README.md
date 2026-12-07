# SINGGAH

Phone web app and website for SINGGAH Johor: Next.js App Router, TypeScript, Tailwind CSS and Bun.
All data is made up. There is no backend, database or real authentication yet.

## Prerequisites

- Bun 1.3.14 (pinned in `.bun-version` and `package.json`; also used by CI).
- Node.js 24 LTS recommended. Next.js CLI scripts use Node.js; the supported
  minimum for this project's tooling is Node.js 20.19.

## Commands

Run from the project root. No environment variables or external services are required.

| Task | Command |
| --- | --- |
| Install dependencies | `bun install --frozen-lockfile` |
| Development server | `bun run dev` |
| Tests | `bun run test` |
| Lint | `bun run lint` |
| Type-check | `bun run type-check` |
| Production build | `bun run build` |
| Production server (after build) | `bun run start` |

Open http://localhost:3000 after starting either server. Stop it with Ctrl+C.
Type-check generates Next.js route types before running TypeScript, so it also
works before the first build. Commit `bun.lock` when intentionally updating dependencies.

GitHub Actions runs the frozen install, lint, type-check, tests, and production build
on pushes to `main` and on pull requests.

## The app

`/` is the public website. `/app` is the way into the system.

### Demo sign-ins (prototype only, not real security)

| Role | Page | How |
|---|---|---|
| Visitor | `/login/visit` | Any name, or continue as guest |
| Business owner | `/login/owner` | Pick a demo number, code `246810` |
| Tourism agency | `/login/agency` | `officer@demo.my` / `demo1234` |
| SINGGAH team | `/login/team` | `helper@demo.my` / `demo1234` |

### Screens

Visitor: `/visit` (Jom, planner, travel options), `/visit/plan` (share, offline, walking distance and shade),
`/visit/map`, `/visit/place/[id]` (verified mark, group request, report a problem), `/visit/pass`,
`/visit/checkin`, `/visit/me` (stamps, perks, 999), `/visit/translate`, `/visit/later`, `/shop/[id]` (QR target).

Owner: `/owner` (score, weekly check, busy status, photo checklist, season reminder), `/owner/join`,
`/owner/listing/[id]`, `/owner/requests` (bookings and groups), `/owner/offers`, `/owner/alerts`,
`/owner/summary`, `/owner/qr/[id]`, `/owner/booking/[ref]`.

Agency: `/dashboard` (totals, heat map, gap report, event pins), `/dashboard/report` (monthly page).
Team: `/team` (verify shops, payment names, reports, halal certificates, reviews).

### What is only simulated

- AI (Jom, listing draft, translations), WhatsApp booking messages, photo upload, train data, verification.
- The prayer break is one example time (`PRAYER` in `lib/data.ts`). Real times change daily: use JAKIM e-Solat.
- Heat map visits, area toilets, shade and distances are made up or estimated.
- The language switch covers the main planner screens only. Malay and Chinese are drafts for a native speaker to check.
- Offline works in the built app (`npm run build`, `npm start`), not in `npm run dev`. Map tiles need a signal.
- Bookings made on one device are not visible on another.

Record the competition video in English.

### For backend and full-stack

- `lib/data.ts`: made-up operators, areas and searches. Replace with Supabase queries.
- `lib/store.ts`: bookings and owner changes in `localStorage`. Replace with the database.
- `lib/planner.ts`: the back-in-time rule, travel options and alert counts, with tests.
- `lib/booking.ts`, `lib/features.ts`, `lib/totals.ts`: booking, badge and dashboard rules.
- `lib/jom.ts`, `draftDescription` in `lib/listing.ts`: stand-ins for the language model.
- `TIMING-CHECKS.md`: 20 timing examples for the QA tester to check by hand.

Design follows `SINGGAH_Johor_Front_End_Design_Proposal.pptx`. Pictures are original drawings in `components/art.tsx`.
