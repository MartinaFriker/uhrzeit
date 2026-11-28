import { test } from "node:test";
import assert from "node:assert/strict";
import { LEVELS, KINDS, pickTimes, exampleTimes } from "../js/levels.js";
import { analogText } from "../js/timewords.js";
import { seeded } from "./helpers.js";

const allowed = (l) => l.kinds.flatMap((k) => KINDS[k]);

test("there are 15 levels following the pattern", () => {
  assert.equal(LEVELS.length, 15);
  assert.deepEqual(LEVELS.map((l) => l.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
  assert.deepEqual(LEVELS.map((l) => l.kinds.length), [1, 1, 2, 1, 1, 2, 4, 1, 1, 2, 6, 1, 1, 2, 8]);
  assert.equal(LEVELS[3].title, "Viertel vor");
  assert.deepEqual(KINDS.to, [40, 50, 55]);
});

test("picked times belong to the level, honour the count, never repeat directly", () => {
  for (const l of LEVELS) {
    const v = pickTimes(l.id, 20, seeded(l.id));
    assert.equal(v.length, 20);
    v.forEach((x, i) => {
      assert.ok(x >= 0 && x < 720);
      assert.ok(allowed(l).includes(x % 60), `level ${l.id} minute ${x % 60}`);
      if (i) assert.notEqual(x, v[i - 1]);
    });
  }
});

test("mixed levels use every kind roughly evenly", () => {
  const v = pickTimes(15, 160, seeded(7));
  for (const k of LEVELS[14].kinds) {
    const n = v.filter((x) => KINDS[k].includes(x % 60)).length;
    assert.ok(n >= 10, `${k}: ${n}`);
  }
});

test("examples show one time per kind around three/four o'clock", () => {
  assert.deepEqual(exampleTimes(4).map(analogText), ["Viertel vor vier"]);
  assert.deepEqual(exampleTimes(3).map(analogText), ["drei Uhr", "halb vier"]);
  assert.equal(exampleTimes(15).length, 8);
});
