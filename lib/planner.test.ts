import { test } from "node:test";
import assert from "node:assert/strict";
import { PLACES, SAMPLE_SEARCHES, type Search } from "./data.ts";
import { buildPlan, check, excluded, fmt, missedAlerts } from "./planner.ts";

const place = (id: string) => PLACES.find((p) => p.id === id)!;
const demo: Search = { arrive: 600, backBy: 810, buffer: 30, interests: ["craft", "food", "sight"] };

test("proposal day: three stops, back 1:10, buffer ends 1:40 for a 2 PM return", () => {
  const q: Search = { ...demo, backBy: 840, interests: ["craft", "food", "sight", "farm"] };
  const plan = buildPlan(PLACES, q);
  assert.deepEqual(plan.stops.map((s) => s.place.id), ["anyaman", "makteh", "mural"]);
  assert.deepEqual([fmt(plan.backAt), fmt(plan.readyAt)], ["1:10 PM", "1:40 PM"]);
  const farm = excluded(PLACES, q).find((e) => e.place.id === "ladang")!;
  assert.match(farm.explain, /20 min after 2:00 PM/);
});

test("1:30 PM return: pottery is rejected for a late return and a craft alternative offered", () => {
  const out = excluded(PLACES, demo).find((e) => e.place.id === "tanahliat")!;
  assert.equal(out.reason, "late-return");
  assert.match(out.explain, /15 min after 1:30 PM/);
  assert.equal(out.alternative?.id, "anyaman");
});

test("finishing exactly on time fits; one minute less does not", () => {
  // 12:00 end + 12 back + 30 buffer = 12:42
  assert.equal(check(place("anyaman"), "station", 600, { ...demo, backBy: 762 }).ok, true);
  assert.equal(check(place("anyaman"), "station", 600, { ...demo, backBy: 761 }).ok, false);
});

test("a session that has started is not offered", () => {
  const v = check(place("anyaman"), "station", 620, demo);
  assert.equal(!v.ok && v.reason, "missed-start");
});

test("alert: unconfirmed hours are counted", () => {
  const [a] = missedAlerts(place("kopilorong"), SAMPLE_SEARCHES);
  assert.deepEqual([a.reason, a.count, a.recovered], ["unconfirmed", 6, 6]);
});

test("alert: starting 15 minutes earlier brings back late-return searches", () => {
  const [a] = missedAlerts(place("anyaman"), SAMPLE_SEARCHES);
  assert.deepEqual([a.count, a.recovered, fmt(a.newStart!)], [3, 3, "10:15 AM"]);
});

test("alert is hidden below three searches", () => {
  assert.deepEqual(missedAlerts(place("anyaman"), SAMPLE_SEARCHES.slice(0, 2)), []);
});
