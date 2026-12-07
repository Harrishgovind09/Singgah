// The back-in-time rule. Fixed arithmetic only, no AI:
// travel + waiting + visit + travel back + safety buffer must end by the time you have to be back.
import { LAST_TRAIN_EXTRA, PRAYER, travel, type Place, type Search } from "./data.ts";

export type Stop = {
  place: Place;
  leave: number; // leave the previous point
  walk: number;
  start: number;
  end: number;
};

export type Plan = { stops: Stop[]; backAt: number; readyAt: number };

export type Reason = "unconfirmed" | "missed-start" | "closed" | "late-return" | "weather" | "family" | "budget" | "diet" | "prayer";

export type Verdict =
  | { ok: true; stop: Stop; readyAt: number }
  | { ok: false; reason: Reason; lateBy: number; explain: string };

export function fmt(min: number): string {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const toInput = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export const bufferFor = (q: Search) => q.buffer + (q.lastTrain ? LAST_TRAIN_EXTRA : 0);

const clashesPrayer = (start: number, end: number) => start < PRAYER.end && end > PRAYER.start;

/** Try to add one place after leaving `from` at time `now`. */
export function check(place: Place, from: Place | "station", now: number, q: Search): Verdict {
  const fail = (reason: Reason, explain: string, lateBy = 0): Verdict => ({ ok: false, reason, explain, lateBy });
  if (!place.hoursConfirmed) return fail("unconfirmed", "Its hours have not been confirmed by the owner.");
  if (q.rain && !place.indoor) return fail("weather", "It is outdoors, and your rain plan keeps you under cover.");
  if (q.family && !place.family) return fail("family", "It is not marked as suitable for families.");
  if (q.budget !== undefined && place.price > q.budget) return fail("budget", `It costs RM${place.price}, above your RM${q.budget} budget.`);
  if (place.category === "food" && q.halal && !place.halalCert) return fail("diet", "No checked JAKIM certificate, so we cannot call it halal.");
  if (place.category === "food" && q.vegetarian && !place.vegetarian) return fail("diet", "The owner has not listed vegetarian food.");

  const walk = travel(from, place);
  const arrive = now + walk;
  let start: number;
  let end: number;
  if (place.session) {
    ({ start, end } = place.session);
    if (q.prayer && clashesPrayer(start, end)) return fail("prayer", `It runs during your ${PRAYER.name} break at ${fmt(PRAYER.start)}.`);
    if (arrive > start)
      return fail("missed-start", `It starts at ${fmt(start)}, but you would only get there at ${fmt(arrive)}.`, arrive - start);
  } else if (place.open) {
    start = Math.max(arrive, place.open.from);
    end = start + place.open.stay;
    if (q.prayer && clashesPrayer(start, end)) {
      start = PRAYER.end;
      end = start + place.open.stay;
    }
    if (end > place.open.to) return fail("closed", `It closes at ${fmt(place.open.to)}.`, end - place.open.to);
  } else {
    return fail("unconfirmed", "It has no confirmed hours.");
  }

  const back = travel(place, "station");
  const buffer = bufferFor(q);
  const readyAt = end + back + buffer;
  if (readyAt > q.backBy)
    return fail(
      "late-return",
      `It ends at ${fmt(end)}. With ${back} min back and your ${buffer} min buffer you reach ${fmt(readyAt)}, ` +
        `${readyAt - q.backBy} min after ${fmt(q.backBy)}.`,
      readyAt - q.backBy,
    );
  return { ok: true, stop: { place, leave: now, walk, start, end }, readyAt };
}

const MAX_STOPS = 3;

/** Try every order of up to three matching places and keep the best one. */
export function buildPlan(places: Place[], q: Search): Plan {
  const wanted = places.filter((p) => q.interests.includes(p.category));
  let best: { plan: Plan; score: number[] } = {
    plan: { stops: [], backAt: q.arrive, readyAt: q.arrive + bufferFor(q) },
    score: [0, 0, 0, 0],
  };

  const walkOn = (stops: Stop[], from: Place | "station", now: number) => {
    if (stops.length === MAX_STOPS) return;
    for (const place of wanted) {
      // one stop per category keeps the day varied
      if (stops.some((s) => s.place.category === place.category)) continue;
      const spent = stops.reduce((sum, s) => sum + s.place.price, 0);
      if (q.budget !== undefined && spent + place.price > q.budget) continue;
      const v = check(place, from, now, q);
      if (!v.ok) continue;
      const next = [...stops, v.stop];
      const waiting = next.reduce((sum, s) => sum + (s.start - s.leave - s.walk), 0);
      const sessions = next.filter((s) => s.place.session).length;
      const backAt = v.stop.end + travel(place, "station");
      const score = [next.length, sessions, -backAt, -waiting];
      const firstDiff = score.findIndex((n, i) => n !== best.score[i]);
      if (firstDiff >= 0 && score[firstDiff] > best.score[firstDiff])
        best = { plan: { stops: next, backAt, readyAt: v.readyAt }, score };
      walkOn(next, place, v.stop.end);
    }
  };

  walkOn([], "station", q.arrive);
  return best.plan;
}

export type Excluded = { place: Place; reason: Reason; explain: string; alternative?: Place };

/** Matching places that cannot work at all, with why and what to do instead. */
export function excluded(places: Place[], q: Search): Excluded[] {
  const wanted = places.filter((p) => q.interests.includes(p.category));
  const works = places.filter((p) => check(p, "station", q.arrive, q).ok);
  return wanted.flatMap((place) => {
    const v = check(place, "station", q.arrive, q);
    if (v.ok) return [];
    // same kind of activity first, otherwise the shortest one that works
    const minutes = (p: Place) => (p.session ? p.session.end - p.session.start : (p.open?.stay ?? 0));
    const shortest = [...works].sort((a, b) => minutes(a) - minutes(b));
    const alternative =
      shortest.find((p) => p.category === place.category) ??
      shortest.find((p) => q.interests.includes(p.category)) ??
      shortest[0];
    return [{ place, reason: v.reason, explain: v.explain, alternative }];
  });
}

export type Alert = {
  reason: Reason;
  count: number;
  newStart?: number; // suggested session start
  recovered: number; // searches the fix would bring back
};

export const ALERT_MINIMUM = 3;

/** Missed Visitor Alert: totals only, shown from three searches. */
export function missedAlerts(place: Place, searches: Search[]): Alert[] {
  const matching = searches.filter((q) => q.interests.includes(place.category));
  const missed = matching.flatMap((q) => {
    const v = check(place, "station", q.arrive, q);
    return v.ok ? [] : [{ q, reason: v.reason }];
  });
  const reasons = [...new Set(missed.map((m) => m.reason))];

  return reasons.flatMap((reason): Alert[] => {
    const group = missed.filter((m) => m.reason === reason);
    if (group.length < ALERT_MINIMUM) return [];
    const fits = (p: Place) => group.filter((m) => check(p, "station", m.q.arrive, m.q).ok).length;

    if (reason === "unconfirmed")
      return [{ reason, count: group.length, recovered: fits({ ...place, hoursConfirmed: true }) }];

    if (reason === "late-return" && place.session) {
      const { start, end } = place.session;
      // try starting earlier in 15 minute steps; keep the smallest change that helps most
      let alert: Alert = { reason, count: group.length, recovered: 0 };
      for (const shift of [15, 30, 45]) {
        const n = fits({ ...place, session: { start: start - shift, end: end - shift } });
        if (n > alert.recovered) alert = { ...alert, recovered: n, newStart: start - shift };
      }
      return [alert];
    }
    return [{ reason, count: group.length, recovered: 0 }];
  });
}
