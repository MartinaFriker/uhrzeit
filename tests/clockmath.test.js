import { test } from "node:test";
import assert from "node:assert/strict";
import { handAngles, angleFromPoint, dragMinute, snap, isCorrect, startValue } from "../js/clockmath.js";

test("hand angles follow a real clock", () => {
  assert.deepEqual(handAngles(630), { minute: 180, hour: 315 }); // 10:30
  assert.deepEqual(handAngles(0), { minute: 0, hour: 0 });
  assert.deepEqual(handAngles(195), { minute: 90, hour: 97.5 }); // 3:15
});

test("minute hand moves in single minutes and crossing 12 changes the hour", () => {
  assert.equal(snap(dragMinute(0, 0, 354)), 719); // 12:00 back by one minute -> 11:59
  assert.equal(snap(dragMinute(719, 354, 6)), 1); // 11:59 forward across 12 -> 12:01
  assert.equal(snap(dragMinute(0, 0, 18)), 3);
  assert.equal(snap(dragMinute(600, 350, 10)), 603); // 10:00 forward by 20 degrees
  assert.equal(snap(dragMinute(0, 0, 90)), 15);
});

test("snap rounds to whole minutes and wraps into 0-719", () => {
  assert.equal(snap(2.4), 2);
  assert.equal(snap(2.6), 3);
  assert.equal(snap(-0.6), 719);
  assert.equal(snap(720 + 33), 33);
});

test("hour hand stands between the hours for odd minutes", () => {
  assert.deepEqual(handAngles(37), { minute: 222, hour: 18.5 });
});

test("correctness, start value and pointer angle", () => {
  assert.ok(isCorrect(720 + 30, 30));
  assert.ok(!isCorrect(35, 30));
  assert.equal(startValue(0), 360);
  assert.equal(startValue(630), 0);
  assert.equal(Math.round(angleFromPoint(0, 0, 1, 0)), 90);
  assert.equal(Math.round(angleFromPoint(0, 0, 0, -1)), 0);
  assert.equal(Math.round(angleFromPoint(0, 0, -1, 0)), 270);
});
