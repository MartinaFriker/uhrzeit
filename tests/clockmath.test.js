import { test } from "node:test";
import assert from "node:assert/strict";
import { handAngles, angleFromPoint, dragMinute, dragHour, snap, isCorrect, startValue } from "../js/clockmath.js";

test("hand angles follow a real clock", () => {
  assert.deepEqual(handAngles(630), { minute: 180, hour: 315 }); // 10:30
  assert.deepEqual(handAngles(0), { minute: 0, hour: 0 });
  assert.deepEqual(handAngles(195), { minute: 90, hour: 97.5 }); // 3:15
});

test("minute hand crossing 12 changes the hour in both directions", () => {
  assert.equal(snap(dragMinute(0, 0, 330)), 715); // 12:00 back across 12 -> 11:55
  assert.equal(snap(dragMinute(715, 330, 30)), 5); // 11:55 forward across 12 -> 12:05
  assert.equal(snap(dragMinute(0, 0, 90)), 15);
  assert.equal(snap(dragMinute(600, 350, 10)), 605); // 10:00 forward by 20 degrees
});

test("hour hand drag moves the minute hand along", () => {
  assert.equal(snap(dragHour(0, 0, 30)), 60);
  assert.equal(snap(dragHour(0, 0, 45)), 90);
  assert.equal(snap(dragHour(60, 30, 0)), 0);
});

test("snap rounds to 5 minutes and wraps into 0-715", () => {
  assert.equal(snap(2.4), 0);
  assert.equal(snap(2.6), 5);
  assert.equal(snap(-2.6), 715);
  assert.equal(snap(720 + 33), 35);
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
