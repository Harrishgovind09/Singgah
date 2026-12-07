import { test } from "node:test";
import assert from "node:assert/strict";
import { type Search } from "./data.ts";
import { readRequest } from "./jom.ts";

const base: Search = { arrive: 600, backBy: 900, buffer: 30, interests: ["farm"] };

test("reads interests and return time", () => {
  const { query } = readRequest("I like craft, food and a walk. Back by 1.30pm", base);
  assert.deepEqual(query.interests, ["craft", "food", "sight"]);
  assert.equal(query.backBy, 810);
  assert.equal(query.arrive, 600);
});

test("says when it does not understand, and keeps the old request", () => {
  const out = readRequest("hello", base);
  assert.equal(out.understood, false);
  assert.deepEqual(out.query, base);
});
