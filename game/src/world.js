// The world: distance, zones, corn to collect and haystacks to hide in.
//
// The course is a fixed length of track. The turkey's distance grows with
// the run speed; the zone follows the distance, so the farmyard gives way
// to the cornfield and then the kitchen, and the back door at the end is
// the escape. Corn is worth score; a haystack is a hiding place, and only
// a hiding place: the turkey must hold Down inside one to vanish from the
// farmer's sight.

import { GAME, ZONES, SCORE, speedFor } from './config.js';
import { between } from './random.js';

export function makeWorld(rng) {
  const world = {
    distance: 0,
    score: 0,
    corn: [],
    haystacks: [],
    nextCornAt: 260,
    nextHayAt: 700,

    reset() {
      world.distance = 0;
      world.score = 0;
      world.corn.length = 0;
      world.haystacks.length = 0;
      world.nextCornAt = 260;
      world.nextHayAt = 700;
    },

    progress() {
      return Math.min(1, world.distance / GAME.courseLength);
    },

    zone() {
      const p = world.progress();
      for (const z of ZONES) {
        if (p >= z.from && p < z.to) return z;
      }
      return ZONES[ZONES.length - 1];
    },

    update(dt, turkeyX) {
      const speed = speedFor(world.progress());
      world.distance += speed * dt;
      world.score += (speed * dt * SCORE.distancePerMeter) / 100;

      while (world.distance >= world.nextCornAt) {
        world.corn.push({
          lane: Math.floor(rng() * 3),
          x: GAME.width + 40,
        });
        world.nextCornAt = world.distance + between(rng, 200, 420);
      }
      while (world.distance >= world.nextHayAt) {
        world.haystacks.push({
          lane: Math.floor(rng() * 3),
          x: GAME.width + 80,
        });
        world.nextHayAt = world.distance + between(rng, 650, 1100);
      }

      const scroll = speedFor(world.progress()) * dt;
      for (const c of world.corn) c.x -= scroll;
      for (const h of world.haystacks) h.x -= scroll;
      world.corn = world.corn.filter((c) => c.x > -60);
      world.haystacks = world.haystacks.filter((h) => h.x > -120);
    },

    collectCorn(turkey) {
      let got = 0;
      for (const c of world.corn) {
        if (c.lane === turkey.lane && Math.abs(c.x - 190) < 36 && turkey.onGround) {
          c.taken = true;
          got += 1;
        }
      }
      if (got > 0) {
        world.corn = world.corn.filter((c) => !c.taken);
        world.score += got * SCORE.corn;
      }
      return got;
    },

    haystackUnder(turkey) {
      for (const h of world.haystacks) {
        if (h.lane === turkey.lane && Math.abs(h.x - 190) < 44) return h;
      }
      return null;
    },

    escaped() {
      return world.distance >= GAME.courseLength;
    },
  };
  return world;
}
