import { test } from "node:test";
import assert from "node:assert/strict";
import { type Booking } from "./booking.ts";
import { busyNow, canReview, seatsLeft, toCsv } from "./features.ts";

const b = (id: string, status: Booking["status"], people = 2): Booking => ({ id, placeId: "x", people, status });

test("seats: declined requests do not use places, and it never goes below zero", () => {
  assert.equal(seatsLeft([b("1", "accepted"), b("2", "declined"), b("3", "pending", 1)], "x", 6), 3);
  assert.equal(seatsLeft([b("1", "accepted", 4)], "x", 2), 0);
});

test("busy status expires after one hour", () => {
  assert.equal(busyNow({ status: "busy", at: 0 }, 59 * 60_000), "busy");
  assert.equal(busyNow({ status: "busy", at: 0 }, 60 * 60_000), undefined);
});

test("a review needs a confirmed visit and is allowed once", () => {
  assert.equal(canReview(b("1", "accepted"), []), false);
  assert.equal(canReview(b("1", "checked-in"), []), true);
  assert.equal(canReview(b("1", "checked-in"), [{ bookingId: "1", placeId: "x", stars: 5, text: "", status: "waiting" }]), false);
});

test("csv quotes values", () => {
  assert.equal(toCsv([["a", 'say "hi"', 3]]), '"a","say ""hi""","3"');
});
