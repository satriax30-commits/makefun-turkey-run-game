// random.js — deterministic seeded randomness for Gobble Run.
// Every random choice in the game comes from a mulberry32 PRNG seeded from
// the URL (?seed=) so the same seed always builds the same run, the same
// hazards and the same screenshots. No Math.random anywhere in the game.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    range(min, max) {
      return min + next() * (max - min);
    },
    int(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    chance(p) {
      return next() < p;
    },
  };
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = Number.parseInt(params.get('seed') || '1', 10);
  return Number.isFinite(raw) ? raw : 1;
}
