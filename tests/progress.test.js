import { test } from "node:test";
import assert from "node:assert/strict";
import { medalFor, better, recordRound } from "../js/progress.js";

const profile = (unlockMedal = "silver", open = [1]) => ({
  id: "p", name: "Lia", avatar: "a1", stats: {}, settings: { open, unlockMedal },
});

test("medal thresholds count first-try answers", () => {
  assert.equal(medalFor(5, 5), "gold");
  assert.equal(medalFor(4, 5), "silver");
  assert.equal(medalFor(3, 4), "silver");
  assert.equal(medalFor(2, 4), "bronze");
  assert.equal(medalFor(0, 3), "bronze");
});

test("better keeps the higher medal", () => {
  assert.equal(better("bronze", "gold"), "gold");
  assert.equal(better(null, "bronze"), "bronze");
  assert.equal(better("silver", undefined), "silver");
});

test("silver opens the next level, bronze does not", () => {
  const r = recordRound(profile(), 1, 4, 5);
  assert.equal(r.medal, "silver");
  assert.equal(r.unlocked, 2);
  assert.deepEqual(r.profile.settings.open, [1, 2]);
  assert.equal(recordRound(profile(), 1, 2, 5).unlocked, null);
});

test("unlock medal setting gold requires gold", () => {
  assert.equal(recordRound(profile("gold"), 1, 4, 5).unlocked, null);
  assert.equal(recordRound(profile("gold"), 1, 5, 5).unlocked, 2);
  assert.equal(recordRound(profile("bronze"), 1, 0, 5).unlocked, 2);
});

test("no unlock past level 15 or for an already open level", () => {
  assert.equal(recordRound(profile("silver", [1, 15]), 15, 5, 5).unlocked, null);
  assert.equal(recordRound(profile("silver", [1, 2]), 1, 5, 5).unlocked, null);
});

test("stats accumulate and keep the best medal; input profile untouched", () => {
  const p0 = profile();
  const a = recordRound(p0, 3, 5, 5).profile;
  const b = recordRound(a, 3, 2, 5).profile;
  assert.deepEqual(b.stats[3], { tasks: 10, firstTry: 7, best: "gold" });
  assert.deepEqual(p0.stats, {});
  assert.deepEqual(p0.settings.open, [1]);
});

test("a level the teacher locked is not reopened automatically", () => {
  const p = profile("silver", [1, 2, 3, 4, 5, 6, 7]);
  p.settings.locked = [8];
  const r = recordRound(p, 7, 5, 5);
  assert.equal(r.unlocked, null);
  assert.ok(!r.profile.settings.open.includes(8));
});
