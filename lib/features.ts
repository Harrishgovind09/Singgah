// Fixed rules for the other functions. The backend should enforce the same ones.
import { type Booking } from "./booking.ts";

export const DEFAULT_SEATS = 6;

export function seatsLeft(bookings: Booking[], placeId: string, limit = DEFAULT_SEATS) {
  const taken = bookings
    .filter((b) => b.placeId === placeId && b.status !== "declined")
    .reduce((n, b) => n + b.people, 0);
  return Math.max(0, limit - taken);
}

export type Busy = { status: "busy" | "quiet"; at: number };

/** "Busy or quiet now" expires after one hour. */
export const busyNow = (busy: Busy | undefined, now: number) =>
  busy && now - busy.at < 60 * 60 * 1000 ? busy.status : undefined;

export type Review = { bookingId: string; placeId: string; stars: number; text: string; status: "waiting" | "published" | "hidden" };

/** One review per visit, and only after the visit is confirmed. */
export const canReview = (booking: Booking, reviews: Review[]) =>
  booking.status === "checked-in" && !reviews.some((r) => r.bookingId === booking.id);

/** Reply-time badge: the middle reply time of answered requests. */
export function replyBadge(bookings: Booking[], placeId: string) {
  const times = bookings
    .filter((b) => b.placeId === placeId && b.askedAt !== undefined && b.repliedAt !== undefined)
    .map((b) => (b.repliedAt! - b.askedAt!) / 60_000)
    .sort((a, b) => a - b);
  if (!times.length) return undefined;
  const mid = times[Math.floor(times.length / 2)];
  return mid <= 15 ? "Usually replies within 15 minutes" : mid <= 60 ? "Usually replies within an hour" : mid <= 1440 ? "Usually replies within a day" : "Slow to reply";
}

type Spot = { area: string; category: string };

/** Areas that have something to see or do but no food or no toilet. */
export function gapReport(places: Spot[], areas: { name: string; toilet: boolean }[]) {
  return areas.flatMap((a) => {
    const here = places.filter((p) => p.area === a.name);
    if (!here.some((p) => p.category !== "food")) return [];
    const missing = [!here.some((p) => p.category === "food") && "food", !a.toilet && "toilet"].filter(Boolean) as string[];
    return missing.length ? [{ area: a.name, missing }] : [];
  });
}

export const toCsv = (rows: (string | number)[][]) =>
  rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(",")).join("\n");
