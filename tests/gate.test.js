import { test } from "node:test";
import assert from "node:assert/strict";
import { makeChallenge } from "../js/gate.js";
import { seeded } from "./helpers.js";

test("challenge is a × b + c with a,b in 6-9 and c in 11-19", () => {
  const rand = seeded(3);
  for (let i = 0; i < 100; i++) {
    const { question, answer } = makeChallenge(rand);
    const m = question.match(/^(\d+) × (\d+) \+ (\d+) = \?$/);
    assert.ok(m, question);
    const [a, b, c] = m.slice(1).map(Number);
    assert.ok(a >= 6 && a <= 9 && b >= 6 && b <= 9 && c >= 11 && c <= 19, question);
    assert.equal(answer, a * b + c);
  }
});
