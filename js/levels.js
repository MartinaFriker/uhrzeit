// The 15 practice levels and how task times are drawn for them.

// Minutes belonging to each kind of time phrase.
export const KINDS = {
  full: [0],
  half: [30],
  qto: [45],
  qpast: [15],
  to: [40, 50, 55],
  past: [5, 10, 20],
  tohalf: [25],
  pasthalf: [35],
};

const BASIC = ["full", "half", "qto", "qpast"];
const FIVES = ["to", "past"];
const HALVES = ["tohalf", "pasthalf"];

export const LEVELS = [
  { id: 1, title: "ganze Stunden", kinds: ["full"] },
  { id: 2, title: "halbe Stunden", kinds: ["half"] },
  { id: 3, title: "ganze und halbe Stunden", kinds: ["full", "half"] },
  { id: 4, title: "Viertel vor", kinds: ["qto"] },
  { id: 5, title: "Viertel ab", kinds: ["qpast"] },
  { id: 6, title: "Viertel vor und ab", kinds: ["qto", "qpast"] },
  { id: 7, title: "gemischt: ganz, halb, Viertel", kinds: BASIC },
  { id: 8, title: "5 / 10 / 20 vor", kinds: ["to"] },
  { id: 9, title: "5 / 10 / 20 ab", kinds: ["past"] },
  { id: 10, title: "5 / 10 / 20 vor und ab", kinds: FIVES },
  { id: 11, title: "gemischt: alles bis hier", kinds: [...BASIC, ...FIVES] },
  { id: 12, title: "fünf vor halb", kinds: ["tohalf"] },
  { id: 13, title: "fünf ab halb", kinds: ["pasthalf"] },
  { id: 14, title: "fünf vor und ab halb", kinds: HALVES },
  { id: 15, title: "gemischt: alle Zeiten", kinds: [...BASIC, ...FIVES, ...HALVES] },
];

export const levelById = (id) => LEVELS.find((l) => l.id === id);
export const isMixed = (id) => levelById(id).kinds.length > 1;

const pick = (rand, list) => list[Math.floor(rand() * list.length)];

// Draw `count` task times: kind first (so mixed levels stay balanced), then minute, then hour.
export function pickTimes(levelId, count, rand = Math.random) {
  const { kinds } = levelById(levelId);
  const out = [];
  while (out.length < count) {
    const minute = pick(rand, KINDS[pick(rand, kinds)]);
    const hour = 1 + Math.floor(rand() * 12);
    const value = (hour % 12) * 60 + minute;
    if (out.length && value === out[out.length - 1]) continue;
    out.push(value);
  }
  return out;
}

// One example per kind at three o'clock ("drei Uhr", "halb vier", "Viertel vor vier").
export function exampleTimes(levelId) {
  return levelById(levelId).kinds.map((k) => 3 * 60 + KINDS[k][Math.floor(KINDS[k].length / 2)]);
}
