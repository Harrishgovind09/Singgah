import { test } from "node:test";
import assert from "node:assert/strict";
import { liveBooking, move, paymentName, type Booking } from "./booking.ts";

const one = (status: Booking["status"]): Booking[] => [{ id: "A", placeId: "x", people: 1, status }];
const after = (from: Booking["status"], to: Booking["status"]) => move(one(from), "A", to)[0].status;

test("only an accepted pass can check in", () => {
  assert.equal(after("pending", "checked-in"), "pending");
  assert.equal(after("declined", "checked-in"), "declined");
  assert.equal(after("accepted", "checked-in"), "checked-in");
});

test("an owner reply cannot be changed afterwards", () => {
  assert.equal(after("pending", "accepted"), "accepted");
  assert.equal(after("declined", "accepted"), "declined");
  assert.equal(after("checked-in", "declined"), "checked-in");
});

test("a declined or used booking does not block a new request", () => {
  assert.equal(liveBooking(one("pending"), "x")?.id, "A");
  assert.equal(liveBooking(one("declined"), "x"), undefined);
  assert.equal(liveBooking(one("checked-in"), "x"), undefined);
});

test("a changed payment name is held, not shown as checked", () => {
  assert.deepEqual(paymentName("OLD NAME", "new name"), { shown: "OLD NAME", held: "NEW NAME" });
  assert.deepEqual(paymentName("OLD NAME", "old name "), { shown: "OLD NAME", held: undefined });
});
