import assert from "node:assert/strict";
import { test } from "node:test";
import { DOUBLE_TAP_MS, SWIPE_MIN_PX, classify } from "../app/lib/gestures.js";

const at = (x, y, t, team = "nos") => ({ x, y, t, team });

test("a short vertical drag down is a swipe-down", () => {
  const result = classify(at(100, 100, 0), at(104, 100 + SWIPE_MIN_PX + 5, 250), null);
  assert.equal(result.kind, "swipe-down");
  assert.equal(result.team, "nos");
});

test("a drag up, a sideways drag or a too-short drag is not a swipe", () => {
  assert.equal(classify(at(100, 200, 0), at(100, 100, 200), null).kind, "none");
  assert.equal(classify(at(100, 100, 0), at(200, 160, 200), null).kind, "none");
  assert.equal(classify(at(100, 100, 0), at(100, 100 + SWIPE_MIN_PX / 2, 200), null).kind, "none");
});

test("a slow drag down is not a swipe", () => {
  assert.equal(classify(at(100, 100, 0), at(100, 300, 2000), null).kind, "none");
});

test("one tap is remembered, a second quick tap on the same team is a double-tap", () => {
  const first = classify(at(50, 50, 0), at(51, 50, 80), null);
  assert.equal(first.kind, "tap");
  const second = classify(at(52, 52, 200), at(52, 52, 260), first.tap);
  assert.equal(second.kind, "double-tap");
  assert.equal(second.team, "nos");
});

test("taps too far apart in time, space or team are two single taps", () => {
  const first = classify(at(50, 50, 0), at(50, 50, 50), null).tap;
  assert.equal(classify(at(50, 50, DOUBLE_TAP_MS + 100), at(50, 50, DOUBLE_TAP_MS + 150), first).kind, "tap");
  assert.equal(classify(at(200, 50, 150), at(200, 50, 200), first).kind, "tap");
  assert.equal(classify(at(52, 50, 150, "ellos"), at(52, 50, 200, "ellos"), first).kind, "tap");
});

test("a pointer that wanders a bit but not enough to swipe is neither tap nor swipe", () => {
  assert.equal(classify(at(50, 50, 0), at(70, 60, 100), null).kind, "none");
});
