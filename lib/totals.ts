// Counts shared by the agency dashboard and the monthly report. Totals only.
import { AREAS, CATEGORIES, SAMPLE_SEARCHES, SAMPLE_VISITS, type Place } from "./data.ts";
import { gapReport } from "./features.ts";
import { ALERT_MINIMUM, check, type Reason } from "./planner.ts";
import type { State } from "./store.ts";

export const small = (n: number) => (n > 0 && n < ALERT_MINIMUM ? `under ${ALERT_MINIMUM}` : n);

export const REASONS: Record<Reason, string> = {
  unconfirmed: "Hours not confirmed",
  "late-return": "Ends too late to get back",
  "missed-start": "Starts before visitors arrive",
  closed: "Closed at that time",
  weather: "Outdoors on a rainy day",
  family: "Not suited to families",
  budget: "Above the visitor's budget",
  diet: "Diet need not met",
  prayer: "Clashes with prayer time",
};

export function totals(places: Place[], state: State) {
  const { bookings, plansMade, walkIns, confirmed, starts, listings, replied, reviews } = state;
  const sum = (record: Record<string, number>) => Object.values(record).reduce((a, b) => a + b, 0);
  const businesses = places.filter((p) => p.kind === "business");
  const checkIns = bookings.filter((b) => b.status === "checked-in").length + sum(walkIns);

  // made-up month of visits plus the check-ins made in this demo
  const visits: Record<string, number> = { ...SAMPLE_VISITS };
  for (const b of bookings) if (b.status === "checked-in") visits[b.placeId] = (visits[b.placeId] ?? 0) + b.people;
  for (const [id, n] of Object.entries(walkIns)) visits[id] = (visits[id] ?? 0) + n;

  // every time a search wanted a place that could not be offered
  const missed = SAMPLE_SEARCHES.flatMap((q) =>
    places.filter((p) => q.interests.includes(p.category)).flatMap((p) => {
      const v = check(p, "station", q.arrive, q);
      return v.ok ? [] : [v.reason];
    }));
  const reasons = (Object.keys(REASONS) as Reason[])
    .map((r) => ({ r, n: missed.filter((m) => m === r).length }))
    .filter((x) => x.n > 0);

  const demand = CATEGORIES.map((c) => {
    const searches = SAMPLE_SEARCHES.filter((q) => q.interests.includes(c.id));
    const unmet = searches.filter((q) => !places.some((p) => p.category === c.id && check(p, "station", q.arrive, q).ok));
    return { ...c, searches: searches.length, unmet: unmet.length };
  });

  return {
    businesses: businesses.length,
    ready: businesses.filter((p) => p.verified && p.hoursConfirmed).length,
    plans: plansMade,
    checkIns,
    visits,
    visitTotal: sum(visits),
    // information corrected by owners
    fixes: new Set([...confirmed, ...Object.keys(starts), ...Object.keys(listings)]).size,
    bookings: bookings.length,
    weekly: new Set(replied).size,
    reviews: reviews.filter((r) => r.status === "published").length,
    reasons,
    demand,
    priority: [...demand].sort((a, b) => b.unmet - a.unmet)[0],
    gaps: gapReport(places, AREAS),
  };
}
