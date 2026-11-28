import { test } from "node:test";
import assert from "node:assert/strict";
import { analogText, digitalText, digitalDigits } from "../js/timewords.js";
import { t } from "./helpers.js";

test("analog phrases for every kind of time", () => {
  const cases = [
    [10, 0, "zehn Uhr"], [1, 0, "ein Uhr"], [12, 0, "zwölf Uhr"],
    [10, 30, "halb elf"], [12, 30, "halb eins"],
    [10, 15, "Viertel ab zehn"], [1, 15, "Viertel ab eins"],
    [10, 45, "Viertel vor elf"], [11, 45, "Viertel vor zwölf"], [12, 45, "Viertel vor eins"],
    [10, 5, "fünf ab zehn"], [10, 10, "zehn ab zehn"], [10, 20, "zwanzig ab zehn"],
    [10, 40, "zwanzig vor elf"], [10, 50, "zehn vor elf"], [10, 55, "fünf vor elf"],
    [10, 25, "fünf vor halb elf"], [10, 35, "fünf ab halb elf"], [12, 35, "fünf ab halb eins"],
  ];
  for (const [h, m, text] of cases) assert.equal(analogText(t(h, m)), text, `${h}:${m}`);
});

test("digital spoken phrases", () => {
  assert.equal(digitalText(t(10, 30)), "zehn Uhr dreissig");
  assert.equal(digitalText(t(10, 35)), "zehn Uhr fünfunddreissig");
  assert.equal(digitalText(t(10, 45)), "zehn Uhr fünfundvierzig");
  assert.equal(digitalText(t(10, 15)), "zehn Uhr fünfzehn");
  assert.equal(digitalText(t(10, 25)), "zehn Uhr fünfundzwanzig");
  assert.equal(digitalText(t(1, 5)), "ein Uhr fünf");
  assert.equal(digitalText(t(10, 0)), "zehn Uhr");
  assert.equal(digitalText(t(12, 50)), "zwölf Uhr fünfzig");
});

test("digital digits use hours 1-12 with padded minutes", () => {
  assert.equal(digitalDigits(t(10, 5)), "10:05");
  assert.equal(digitalDigits(t(12, 0)), "12:00");
  assert.equal(digitalDigits(t(3, 30)), "3:30");
});
