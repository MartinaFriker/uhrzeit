// Geometry of a clock with coupled hands. The whole clock is one value:
// minutes since 12:00 (0-715). Angles are degrees, 0 = 12 o'clock, clockwise.

const wrap720 = (v) => ((v % 720) + 720) % 720;

export function handAngles(value) {
  const v = wrap720(value);
  return { minute: (v % 60) * 6, hour: v / 2 };
}

// Angle of a pointer position around the centre (screen y grows downwards).
export function angleFromPoint(cx, cy, x, y) {
  const deg = (Math.atan2(x - cx, cy - y) * 180) / Math.PI;
  return (deg + 360) % 360;
}

// Shortest signed difference between two angles, in (-180, 180].
function angleDelta(from, to) {
  let d = (to - from) % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

// Raw values stay continuous while dragging; snap() gives the shown value.
export const dragMinute = (raw, prevAngle, newAngle) => raw + angleDelta(prevAngle, newAngle) / 6;
export const dragHour = (raw, prevAngle, newAngle) => raw + angleDelta(prevAngle, newAngle) * 2;

export const snap = (raw) => wrap720(Math.round(raw / 5) * 5);

export const isCorrect = (value, target) => wrap720(value) === wrap720(target);

// Every task starts at 12:00, except when 12:00 is the answer.
export const startValue = (target) => (wrap720(target) === 0 ? 360 : 0);
