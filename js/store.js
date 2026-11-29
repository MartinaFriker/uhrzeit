// Child profiles and their settings, kept in localStorage; backup file export/import.

const KEY = "uhrzeit.v1";
const LEVEL_IDS = Array.from({ length: 15 }, (_, i) => i + 1);

export const DEFAULT_SETTINGS = Object.freeze({
  open: [1],
  locked: [], // levels the teacher closed by hand; automatic unlocking skips them
  counts: Object.fromEntries(LEVEL_IDS.map((id) => [id, 5])),
  speech: "analog", // analog | digital
  sound: true,
  text: true,
  numbers: "all", // all | quarters | none
  unlockMedal: "silver", // bronze | silver | gold
});

const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const levelList = (v) =>
  [...new Set(Array.isArray(v) ? v : [])].filter((n) => Number.isInteger(n) && n >= 1 && n <= 15).sort((a, b) => a - b);

export function normalizeSettings(s) {
  if (!s || typeof s !== "object") s = {};
  const counts = {};
  for (const id of LEVEL_IDS) {
    const n = Math.round(Number(s.counts?.[id]));
    counts[id] = Number.isFinite(n) ? clamp(n, 1, 20) : 5;
  }
  const locked = levelList(s.locked).filter((n) => n !== 1);
  const open = levelList([1, ...(Array.isArray(s.open) ? s.open : [])]).filter((n) => !locked.includes(n));
  const sound = s.sound !== false;
  // Sound and text may not both be off, otherwise the child gets no task.
  const text = s.text !== false || !sound;
  return {
    open,
    locked,
    counts,
    speech: oneOf(s.speech, ["analog", "digital"], "analog"),
    sound,
    text,
    numbers: oneOf(s.numbers, ["all", "quarters", "none"], "all"),
    unlockMedal: oneOf(s.unlockMedal, ["bronze", "silver", "gold"], "silver"),
  };
}

const makeId = () =>
  globalThis.crypto?.randomUUID?.() ?? `p${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

// Teacher ticks a level: it and every level below it open. Unticking closes only that level.
export function setLevelOpen(settings, id, on) {
  if (!on) {
    return { open: settings.open.filter((x) => x !== id), locked: [...settings.locked, id] };
  }
  const below = Array.from({ length: id }, (_, i) => i + 1);
  return {
    open: [...new Set([...settings.open, ...below])],
    locked: settings.locked.filter((x) => x > id),
  };
}

export function newProfile(name, avatar) {
  return { id: makeId(), name: String(name).trim(), avatar, settings: normalizeSettings({}), stats: {} };
}

// A single broken profile is repaired or dropped; it never takes the others with it.
function normalizeProfile(p) {
  if (!p || typeof p !== "object" || typeof p.id !== "string") return null;
  return {
    id: p.id,
    name: String(p.name ?? "").trim(),
    avatar: String(p.avatar ?? ""),
    settings: normalizeSettings(p.settings),
    stats: p.stats && typeof p.stats === "object" ? p.stats : {},
  };
}

function normalizeState(raw) {
  if (!raw || !Array.isArray(raw.profiles)) return null;
  return { profiles: raw.profiles.map(normalizeProfile).filter(Boolean) };
}

export function createStore(storage = globalThis.localStorage) {
  return {
    load() {
      try {
        return normalizeState(JSON.parse(storage.getItem(KEY))) ?? { profiles: [] };
      } catch {
        return { profiles: [] };
      }
    },
    save(state) {
      storage.setItem(KEY, JSON.stringify(state));
    },
  };
}

export const exportState = (state) => JSON.stringify({ app: "uhrzeit", version: 1, profiles: state.profiles }, null, 2);

export function parseImport(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    raw = null;
  }
  const state = raw?.app === "uhrzeit" ? normalizeState(raw) : null;
  if (!state) throw new Error("Keine gültige Sicherungsdatei");
  return state;
}
