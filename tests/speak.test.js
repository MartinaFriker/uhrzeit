import { test } from "node:test";
import assert from "node:assert/strict";

let voices = [];
const spoken = [];
globalThis.speechSynthesis = { getVoices: () => voices, cancel() {}, speak: (u) => spoken.push(u) };
globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
const { speak } = await import("../js/speak.js");

test("without a German voice speak() reports false and says nothing", () => {
  voices = [{ lang: "en-US" }];
  assert.equal(speak("halb elf"), false);
  assert.equal(spoken.length, 0);
});

test("with a German voice it speaks, preferring de-CH", () => {
  voices = [{ lang: "de-DE" }, { lang: "de-CH" }];
  assert.equal(speak("halb elf"), true);
  assert.equal(spoken.at(-1).voice.lang, "de-CH");
});
