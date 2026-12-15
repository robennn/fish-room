const MINUTE = 60000, HOUR = 60 * MINUTE;
const score = n => Math.max(0, Math.min(100, Math.round(n)));

// Beijing minutes and target values. Interpolate directly, even after months offline.
// Recovery windows correspond to meals, naps, washing and creative time in room-routine.
const curves = {
  fullness: [[0, 57], [420, 32], [440, 95], [690, 46], [720, 98], [1080, 35], [1110, 96], [1440, 57]],
  energy: [[0, 24], [420, 98], [780, 56], [840, 88], [1440, 24]],
  hygiene: [[0, 91], [600, 74], [630, 86], [1260, 48], [1280, 100], [1440, 91]],
  inspiration: [[0, 57], [420, 46], [600, 72], [690, 83], [840, 58], [1020, 86], [1200, 70], [1260, 91], [1440, 57]],
};
function valueAt(points, minute) {
  const i = points.findIndex(([end]) => end > minute);
  const [start, a] = points[i - 1], [end, b] = points[i];
  return score(a + (b - a) * (minute - start) / (end - start));
}

export function careValues({ bond, pat, chat }, at) {
  const minute = ((at / MINUTE + 480) % 1440 + 1440) % 1440;
  const age = stamp => stamp && stamp <= at ? (at - stamp) / HOUR : Infinity;
  const apart = Math.min(age(pat), age(chat));
  const values = Object.fromEntries(Object.entries(curves).map(([key, points]) => [key, valueAt(points, minute)]));
  const mood = score(42 + values.energy * .2 + values.fullness * .15 +
    Math.max(0, 12 - age(pat) * 6) + Math.max(0, 8 - age(chat) * 4));
  const longing = apart === Infinity ? 20 : score(Math.min(85, apart * 4));
  const level = Math.floor(Math.sqrt(bond / 10)) + 1;
  return { ...values, bond, level, nextBond: level * level * 10, mood, longing,
    recentPat: age(pat) < 1 / 6 };
}
