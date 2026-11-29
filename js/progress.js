// Medals per round and automatic unlocking of the next level.

export const MEDAL_RANK = { bronze: 1, silver: 2, gold: 3 };
const LAST_LEVEL = 15;

export function medalFor(firstTry, total) {
  if (firstTry >= total) return "gold";
  if (firstTry / total >= 0.75) return "silver";
  return "bronze";
}

export function better(a, b) {
  return (MEDAL_RANK[a] || 0) >= (MEDAL_RANK[b] || 0) ? a || null : b;
}

// Pure: returns a new profile with updated stats and possibly one more open level.
export function recordRound(profile, levelId, firstTry, total) {
  const medal = medalFor(firstTry, total);
  const old = profile.stats[levelId] || { tasks: 0, firstTry: 0, best: null };
  const stats = {
    ...profile.stats,
    [levelId]: { tasks: old.tasks + total, firstTry: old.firstTry + firstTry, best: better(old.best, medal) },
  };
  let open = profile.settings.open;
  let unlocked = null;
  const next = levelId + 1;
  const earned = MEDAL_RANK[medal] >= MEDAL_RANK[profile.settings.unlockMedal || "silver"];
  const lockedByTeacher = (profile.settings.locked || []).includes(next);
  if (earned && !lockedByTeacher && next <= LAST_LEVEL && !open.includes(next)) {
    open = [...open, next].sort((a, b) => a - b);
    unlocked = next;
  }
  return { profile: { ...profile, stats, settings: { ...profile.settings, open } }, medal, unlocked };
}
