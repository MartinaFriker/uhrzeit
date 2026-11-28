// Maths question that keeps children out of the teacher area.

const pick = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));

export function makeChallenge(rand = Math.random) {
  const a = pick(rand, 6, 9);
  const b = pick(rand, 6, 9);
  const c = pick(rand, 11, 19);
  return { question: `${a} × ${b} + ${c} = ?`, answer: a * b + c };
}
