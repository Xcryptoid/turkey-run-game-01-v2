// A tiny seeded random number generator (mulberry32). The game takes its
// seed from the URL (?seed=) so a screenshot run and an autopilot run can
// replay the exact same farm, and a human run gets a fresh seed each time.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function between(rng, low, high) {
  return low + rng() * (high - low);
}
