import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore, normalizeSettings, newProfile, exportState, parseImport, DEFAULT_SETTINGS, setLevelOpen } from "../js/store.js";

const fakeStorage = (init = {}) => {
  const data = { ...init };
  return { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, data };
};

test("empty or corrupt storage loads as no profiles", () => {
  assert.deepEqual(createStore(fakeStorage()).load(), { profiles: [] });
  assert.deepEqual(createStore(fakeStorage({ "uhrzeit.v1": "{oops" })).load(), { profiles: [] });
  assert.deepEqual(createStore(fakeStorage({ "uhrzeit.v1": '{"profiles":5}' })).load(), { profiles: [] });
});

test("save and load round trip under key uhrzeit.v1", () => {
  const s = fakeStorage();
  const store = createStore(s);
  const state = { profiles: [newProfile("Lia", "a3")] };
  store.save(state);
  assert.ok(s.data["uhrzeit.v1"]);
  assert.deepEqual(store.load(), state);
});

test("loaded profiles get their settings normalized", () => {
  const raw = JSON.stringify({ profiles: [{ id: "x", name: "Ben", avatar: "a1", settings: { sound: false, text: false } }] });
  const p = createStore(fakeStorage({ "uhrzeit.v1": raw })).load().profiles[0];
  assert.equal(p.settings.text, true);
  assert.deepEqual(p.stats, {});
  assert.deepEqual(p.settings.open, [1]);
});

test("normalizeSettings fills defaults and clamps values", () => {
  assert.deepEqual(normalizeSettings({}), DEFAULT_SETTINGS);
  assert.equal(normalizeSettings({ sound: false, text: false }).text, true);
  const s = normalizeSettings({ counts: { 1: 0, 2: 99, 3: "7" }, open: [3, 3, 0, 16, 2.5] });
  assert.equal(s.counts[1], 1);
  assert.equal(s.counts[2], 20);
  assert.equal(s.counts[3], 7);
  assert.equal(s.counts[15], 5);
  assert.deepEqual(s.open, [1, 3]);
  assert.equal(normalizeSettings({ speech: "x", numbers: "x", unlockMedal: "x" }).speech, "analog");
  assert.equal(normalizeSettings({ numbers: "x" }).numbers, "all");
  assert.equal(normalizeSettings({ unlockMedal: "gold" }).unlockMedal, "gold");
});

test("newProfile has id, name, avatar, default settings", () => {
  const p = newProfile("  Mia ", "a2");
  assert.equal(p.name, "Mia");
  assert.ok(p.id);
  assert.deepEqual(p.settings, DEFAULT_SETTINGS);
  assert.notEqual(newProfile("a", "a").id, newProfile("a", "a").id);
});

test("backup export and import", () => {
  const state = { profiles: [newProfile("Lia", "a3")] };
  assert.deepEqual(parseImport(exportState(state)), state);
  assert.throws(() => parseImport("[]"), /Keine gültige Sicherungsdatei/);
  assert.throws(() => parseImport("nonsense"), /Keine gültige Sicherungsdatei/);
  assert.throws(() => parseImport('{"app":"other","profiles":[]}'), /Keine gültige Sicherungsdatei/);
});

test("a malformed profile is dropped without losing the others", () => {
  const raw = JSON.stringify({ profiles: [{ id: "a", settings: null, stats: null }, { id: "b", name: "B" }] });
  const { profiles } = createStore(fakeStorage({ "uhrzeit.v1": raw })).load();
  assert.deepEqual(profiles.map((p) => p.id), ["a", "b"]);
  assert.deepEqual(profiles[0].settings, DEFAULT_SETTINGS);
  assert.deepEqual(normalizeSettings(null), DEFAULT_SETTINGS);
});

test("import with broken settings gives the German error or loads cleanly", () => {
  const state = parseImport(JSON.stringify({ app: "uhrzeit", profiles: [{ id: "a", name: "A", settings: null }] }));
  assert.equal(state.profiles.length, 1);
});

test("teacher-locked levels are kept, sorted and never include level 1", () => {
  assert.deepEqual(normalizeSettings({ locked: [8, 8, 1, 3, 99] }).locked, [3, 8]);
  assert.deepEqual(normalizeSettings({ open: [1, 3], locked: [3] }).open, [1]);
});

test("opening a level also opens every level below it", () => {
  const s = normalizeSettings({ open: [1, 2], locked: [3, 7] });
  const next = normalizeSettings({ ...s, ...setLevelOpen(s, 5, true) });
  assert.deepEqual([...next.open].sort((a, b) => a - b), [1, 2, 3, 4, 5]);
  assert.deepEqual(next.locked, [7]);
});

test("closing a level closes only that level", () => {
  const s = normalizeSettings({ open: [1, 2, 3, 4, 5] });
  const next = normalizeSettings({ ...s, ...setLevelOpen(s, 3, false) });
  assert.deepEqual([...next.open].sort((a, b) => a - b), [1, 2, 4, 5]);
  assert.deepEqual(next.locked, [3]);
});
