import { test } from "node:test";
import assert from "node:assert/strict";
import { advanceTarget, canSubmit, remainingCount, unansweredIndexes } from "../src/examLogic.js";

const qs = ["a", "b", "c", "d", "e"].map((id) => ({ id }));

test("unansweredIndexes and remainingCount", () => {
  assert.deepEqual(unansweredIndexes(qs, { a: 0, c: 2 }), [1, 3, 4]);
  assert.equal(remainingCount(qs, { a: 0, b: 1, c: 2, d: 3, e: 0 }), 0);
});

test("canSubmit gates protected mode until all answered", () => {
  assert.equal(canSubmit(qs, { a: 0 }, "protected"), false);
  assert.equal(canSubmit(qs, { a: 0, b: 1, c: 2, d: 3, e: 0 }, "protected"), true);
  assert.equal(canSubmit(qs, {}, "practice"), true);
  assert.equal(canSubmit([], {}, "protected"), false);
});

test("normal advance moves to next question", () => {
  assert.deepEqual(advanceTarget(qs, { a: 0 }, 0, false),
    { index: 1, revisiting: false, remaining: 4, stuck: false, complete: false });
});

test("at the last question, advance jumps to first skipped question", () => {
  // Answered a, c, e; skipped b and d; currently on last (e).
  const target = advanceTarget(qs, { a: 0, c: 1, e: 2 }, 4, false);
  assert.equal(target.index, 1);
  assert.equal(target.revisiting, true);
  assert.equal(target.remaining, 2);
});

test("revisit queue walks skipped questions one by one and wraps", () => {
  // On skipped b (index 1), answer it, advance -> next skipped d (index 3).
  assert.equal(advanceTarget(qs, { a: 0, b: 1, c: 1, e: 2 }, 1, true).index, 3);
  // On d, skip it again -> wraps back to b if b is still unanswered.
  assert.equal(advanceTarget(qs, { a: 0, c: 1, e: 2 }, 3, true).index, 1);
});

test("only one unanswered left and skipping it stays put (stuck)", () => {
  const target = advanceTarget(qs, { a: 0, b: 1, c: 2, e: 0 }, 3, true);
  assert.deepEqual(target, { index: 3, revisiting: true, remaining: 1, stuck: true, complete: false });
});

test("all answered at the end completes the queue", () => {
  const target = advanceTarget(qs, { a: 0, b: 1, c: 2, d: 3, e: 0 }, 4, false);
  assert.deepEqual(target, { index: 4, revisiting: false, remaining: 0, stuck: false, complete: true });
});

test("skipping the last question itself queues it after earlier skips", () => {
  // Skipped b and e (current, last). Advance -> b first.
  assert.equal(advanceTarget(qs, { a: 0, c: 1, d: 2 }, 4, false).index, 1);
  // Answer b in revisit, advance -> e.
  assert.equal(advanceTarget(qs, { a: 0, b: 0, c: 1, d: 2 }, 1, true).index, 4);
});
