// Maths question that keeps children out of the teacher area:
// one plus or minus problem, either up to 20 or up to 100 without crossing a ten.

const pick = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));

function upTo20(rand, plus) {
  if (plus) {
    const a = pick(rand, 2, 18);
    return [a, pick(rand, 2, 20 - a)];
  }
  const a = pick(rand, 11, 20);
  return [a, pick(rand, 2, a - 1)];
}

// Tens and ones are chosen separately so the ones never carry or borrow.
function upTo100(rand, plus) {
  if (plus) {
    const ta = pick(rand, 1, 8), tb = pick(rand, 1, 9 - ta);
    const oa = pick(rand, 0, 9), ob = pick(rand, 0, 9 - oa);
    return [ta * 10 + oa, tb * 10 + ob];
  }
  const ta = pick(rand, 2, 9), tb = pick(rand, 1, ta - 1);
  const oa = pick(rand, 0, 9), ob = pick(rand, 0, oa);
  return [ta * 10 + oa, tb * 10 + ob];
}

export function makeChallenge(rand = Math.random) {
  const plus = rand() < 0.5;
  const [a, b] = (rand() < 0.5 ? upTo20 : upTo100)(rand, plus);
  return plus
    ? { question: `${a} + ${b} = ?`, answer: a + b }
    : { question: `${a} − ${b} = ?`, answer: a - b };
}
