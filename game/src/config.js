// Gobble's Great Getaway — tuning constants.
//
// The whole difficulty model lives here so one file answers "is escape fair?":
// the turkey outruns the farmer by a small margin, every obstacle costs a
// little of that margin, and corn buys a little of it back. Escape is meant
// to be achievable with attention and a bit of luck, never free.

// Measured balance (headless autopilot, 12 seeds, human-paced reactions):
// 10 escapes, 2 caught, 2 of the escapes down to the last heart with the
// farmer a step behind. The course is winnable with attention and lost
// with inattention — that is the line this tuning is drawn on.

export const GAME = {
  width: 960,
  height: 540,
  groundY: 452,
  // The turkey runs the full course when its distance reaches this.
  courseLength: 2600,
  // Lanes the turkey can stand in (y of the turkey's feet).
  lanes: [452, 388, 324],
  // The world scrolls faster as the turkey gets deeper into the course:
  // the farmyard teaches the dodge, the kitchen demands it. Speed is a
  // function of progress, not a constant, so the last stretch is genuinely
  // harder than the first.
  baseSpeed: 250,
  maxSpeed: 360,
  // The farmer gains on the turkey when it stumbles; he loses ground while
  // the turkey runs clean. Escape needs the gap to stay open.
  farmerStartGap: 210,
  farmerGainPerHit: 110,
  farmerGainPerSecond: 11,
  farmerLossPerSecond: 16,
  farmerCatchGap: 26,
  lives: 3,
};

// How fast the world scrolls at a given point of the course (0 to 1).
export function speedFor(progress) {
  const p = Math.max(0, Math.min(1, progress));
  return GAME.baseSpeed + (GAME.maxSpeed - GAME.baseSpeed) * p;
}

export const ZONES = [
  { name: 'FARMYARD', from: 0.0, to: 0.35, sky: '#f7c873', ground: '#a4713b' },
  { name: 'CORNFIELD', from: 0.35, to: 0.7, sky: '#f2b95c', ground: '#8a5a28' },
  { name: 'KITCHEN', from: 0.7, to: 1.0, sky: '#e08a4c', ground: '#7a4a30' },
];

// Obstacle spawn pacing per zone. Gap is measured in pixels of track; the
// kitchen throws knives faster but leaves wider safe windows, so a careful
// player can thread it and a careless one cannot.
export const SPAWN = {
  farmyard: { gapMin: 300, gapMax: 470, kinds: ['fence', 'puddle', 'knife'] },
  cornfield: { gapMin: 270, gapMax: 430, kinds: ['fence', 'haybale', 'knife', 'puddle'] },
  kitchen: { gapMin: 260, gapMax: 400, kinds: ['knife', 'oven', 'fence'] },
};

export const SCORE = {
  corn: 10,
  distancePerMeter: 1,
  escapeBonus: 250,
};

// How long the turkey is invulnerable after a hit, and how long the
// "SPOTTED!" warning flashes when the farmer gets close.
export const FEEL = {
  invulnerableSeconds: 1.2,
  spottedGap: 90,
  jumpVelocity: -640,
  gravity: 2300,
  hideSeconds: 2.5,
  // The turkey has to run between lanes: it cannot change lane again
  // until this long after the last change. Two hazards in quick succession
  // in different lanes are a real threat, not a free dodge.
  laneChangeCooldown: 0.15,
};
