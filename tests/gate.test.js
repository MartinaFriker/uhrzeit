import { test } from "node:test";
import assert from "node:assert/strict";
import { makeChallenge } from "../js/gate.js";
import { seeded } from "./helpers.js";

const parse = (question) => {
  const m = question.match(/^(\d+) ([+−]) (\d+) = \?$/);
  assert.ok(m, question);
  return { a: Number(m[1]), op: m[2], b: Number(m[3]) };
};

test("challenge is a single plus or minus problem with the right answer", () => {
  const rand = seeded(3);
  const ops = new Set();
  for (let i = 0; i < 200; i++) {
    const { question, answer } = makeChallenge(rand);
    const { a, op, b } = parse(question);
    ops.add(op);
    assert.equal(answer, op === "+" ? a + b : a - b, question);
    assert.ok(answer >= 0 && answer <= 100, question);
  }
  assert.deepEqual([...ops].sort(), ["+", "−"]);
});

test("problems above 20 stay below 100 and never cross a ten", () => {
  const rand = seeded(7);
  let big = 0;
  for (let i = 0; i < 300; i++) {
    const { question } = makeChallenge(rand);
    const { a, op, b } = parse(question);
    if (Math.max(a, b, op === "+" ? a + b : a) <= 20) continue;
    big++;
    if (op === "+") {
      assert.ok((a % 10) + (b % 10) <= 9 && a + b < 100, question);
    } else {
      assert.ok(a % 10 >= b % 10 && b < a, question);
    }
  }
  assert.ok(big > 50, "both ranges are used");
});

test("problems up to 20 stay within 20", () => {
  const rand = seeded(11);
  let small = 0;
  for (let i = 0; i < 300; i++) {
    const { question } = makeChallenge(rand);
    const { a, op, b } = parse(question);
    if (a <= 20 && b <= 20 && (op === "−" || a + b <= 20)) small++;
  }
  assert.ok(small > 50, "the range up to 20 is used");
});
