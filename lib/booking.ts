// Booking and check-in rules. The backend should enforce the same ones.
export type Status = "pending" | "accepted" | "declined" | "checked-in";

export type Booking = { id: string; placeId: string; people: number; status: Status; askedAt?: number; repliedAt?: number };

const NEXT: Record<Status, Status[]> = {
  pending: ["accepted", "declined"],
  accepted: ["checked-in"], // check-in needs an accepted pass
  declined: [],
  "checked-in": [],
};

export function move(bookings: Booking[], id: string, to: Status): Booking[] {
  return bookings.map((b) => (b.id === id && NEXT[b.status].includes(to) ? { ...b, status: to } : b));
}

/** A visitor holds one live request per place; asking again returns the existing one. */
export const liveBooking = (bookings: Booking[], placeId: string) =>
  bookings.find((b) => b.placeId === placeId && (b.status === "pending" || b.status === "accepted"));

/** TrustFlow: only the checked payment name is shown. A new one is held until re-checked. */
export function paymentName(checked: string | undefined, typed: string | undefined) {
  const wanted = typed?.trim().toUpperCase();
  return { shown: checked, held: wanted && wanted !== checked ? wanted : undefined };
}
