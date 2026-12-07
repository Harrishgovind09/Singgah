import { test } from "node:test";
import assert from "node:assert/strict";
import { AREAS, PLACES, type Search } from "./data.ts";
import { gapReport, replyBadge } from "./features.ts";
import { buildPlan, check } from "./planner.ts";

const place = (id: string) => PLACES.find((p) => p.id === id)!;
const q: Search = { arrive: 600, backBy: 840, buffer: 30, interests: ["craft", "food", "sight", "farm"] };
const reason = (id: string, s: Search) => {
  const v = check(place(id), "station", s.arrive, s);
  return v.ok ? "fits" : v.reason;
};

test("rain plan keeps outdoor places out", () => {
  assert.equal(reason("mural", { ...q, rain: true }), "weather");
  assert.ok(buildPlan(PLACES, { ...q, rain: true }).stops.every((s) => s.place.indoor));
});

test("family mode and budget are respected across the whole day", () => {
  assert.equal(reason("tanahliat", { ...q, family: true }), "family");
  const total = buildPlan(PLACES, { ...q, budget: 40 }).stops.reduce((n, s) => n + s.place.price, 0);
  assert.ok(total <= 40);
});

test("halal filter needs a checked certificate", () => {
  assert.equal(reason("makteh", { ...q, halal: true }), "diet");
  const certified = { ...place("makteh"), halalCert: "DEMO-1" };
  assert.equal(check(certified, "station", 600, { ...q, halal: true }).ok, true);
});

test("prayer break moves a drop-in and rejects a clashing session", () => {
  const late = { ...q, arrive: 760, backBy: 960, prayer: true };
  const v = check(place("makteh"), "station", late.arrive, late);
  assert.equal(v.ok && v.stop.start, 800); // 1:20 PM, after the break
  assert.equal(reason("ladang", { ...q, backBy: 960, prayer: true }), "prayer");
});

test("last train adds 15 minutes of buffer", () => {
  // anyaman is ready at 12:42 normally
  assert.equal(reason("anyaman", { ...q, backBy: 765 }), "fits");
  assert.equal(reason("anyaman", { ...q, backBy: 765, lastTrain: true }), "late-return");
});

test("reply badge appears only after a reply", () => {
  const b = { id: "1", placeId: "x", people: 1, status: "accepted" as const };
  assert.equal(replyBadge([b], "x"), undefined);
  assert.equal(replyBadge([{ ...b, askedAt: 0, repliedAt: 5 * 60_000 }], "x"), "Usually replies within 15 minutes");
});

test("gap report finds areas without food or toilets", () => {
  assert.deepEqual(gapReport(PLACES, AREAS), [
    { area: "Station area", missing: ["food"] },
    { area: "Pottery lane", missing: ["food", "toilet"] },
    { area: "Farm belt", missing: ["food", "toilet"] },
  ]);
});
