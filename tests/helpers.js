// Deterministic random source for tests (simple LCG).
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
// Clock value for a given hour (1-12) and minute.
export const t = (h, m) => (h % 12) * 60 + m;
