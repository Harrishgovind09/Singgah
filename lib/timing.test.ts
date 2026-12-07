// 20 timing examples, each worked out by hand. See TIMING-CHECKS.md for the sums.
import { test } from "node:test";
import assert from "node:assert/strict";
import { PLACES } from "./data.ts";
import { check, toMinutes } from "./planner.ts";
import { CASES } from "./timing-cases.ts";

for (const [i, c] of CASES.entries()) {
  test(`timing ${i + 1}: ${c.place}, arrive ${c.arrive}, back by ${c.backBy}`, () => {
    const place = PLACES.find((p) => p.id === c.place)!;
    const v = check(place, "station", toMinutes(c.arrive), {
      arrive: toMinutes(c.arrive), backBy: toMinutes(c.backBy), buffer: c.buffer, interests: [place.category],
    });
    assert.equal(v.ok ? "fits" : v.reason, c.expect);
  });
}
