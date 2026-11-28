// Hazards: the things that can hurt the turkey.
//
// Kinds, and how each is beaten (the autopilot uses the same rules):
// - fence: a low fence across one lane; jump it, or change lane.
// - knife: a carving knife flying across one lane at chest height; change
//   lane, or jump clean over its flight line.
// - oven: a kitchen oven that glows, then vents a tall jet of flame in its
//   lane; only changing lane beats it — jumping does not.
// - puddle: spilled gravy; no heart lost, but the turkey slips and the
//   farmer gains half a stumble's ground.
//
// Spawns are scheduled by distance travelled, from the seeded RNG, so a
// given seed always builds the same farm. Never spawn two hazards in the
// same lane so close together that no lane is safe.

import { GAME, SPAWN, speedFor } from './config.js';
import { between, pick } from './random.js';

export function makeHazards(rng) {
  const hazards = {
    list: [],
    nextSpawnDistance: 420,
    ovenTimers: new Map(),

    reset() {
      hazards.list.length = 0;
      hazards.nextSpawnDistance = 420;
      hazards.ovenTimers.clear();
    },

    zoneFor(distance) {
      const p = distance / GAME.courseLength;
      if (p < 0.35) return 'farmyard';
      if (p < 0.7) return 'cornfield';
      return 'kitchen';
    },

    spawnAhead(distance) {
      const zone = hazards.zoneFor(distance);
      const plan = SPAWN[zone];
      const kind = pick(rng, plan.kinds);
      // One free lane always stays open at this spawn point.
      const blockedLane = Math.floor(rng() * 3);
      const x = GAME.width + 60;
      const base = { kind, lane: blockedLane, x, passed: false, hit: false };
      if (kind === 'oven') {
        // The oven telegraphs: it glows before the jet fires.
        base.state = 'glowing';
        base.timer = between(rng, 0.5, 0.9);
        base.jetUp = false;
      }
      if (kind === 'knife') {
        base.speed = between(rng, 150, 240);
      }
      hazards.list.push(base);
      // A third of the time, a second hazard follows close behind in a
      // different lane: the player must pick the right lane, not just jump.
      // The pair always leaves one lane open — the escape is in the choice.
      if (rng() < 0.35) {
        const otherLanes = [0, 1, 2].filter((lane) => lane !== blockedLane);
        const secondLane = otherLanes[Math.floor(rng() * otherLanes.length)];
        const secondKind = pick(rng, plan.kinds);
        const second = {
          kind: secondKind, lane: secondLane, x: GAME.width + 60 + between(rng, 120, 200), passed: false, hit: false,
        };
        if (secondKind === 'oven') {
          second.state = 'glowing';
          second.timer = between(rng, 0.5, 0.9);
          second.jetUp = false;
        }
        if (secondKind === 'knife') {
          second.speed = between(rng, 150, 240);
        }
        hazards.list.push(second);
      }
      hazards.nextSpawnDistance =
        distance + between(rng, plan.gapMin, plan.gapMax);
    },

    update(dt, distance, turkey, onHit, onSlip) {
      // Spawn while the turkey has run past the next marker.
      while (distance >= hazards.nextSpawnDistance) {
        hazards.spawnAhead(distance);
      }
      const scroll = speedFor(distance / GAME.courseLength) * dt;
      for (const h of hazards.list) {
        h.x -= scroll;
        if (h.kind === 'knife') h.x -= h.speed * dt;
        if (h.kind === 'oven') {
          h.timer -= dt;
          if (h.state === 'glowing' && h.timer <= 0) {
            h.state = 'jetting';
            h.jetUp = true;
            h.timer = 0.9;
          } else if (h.state === 'jetting' && h.timer <= 0) {
            h.state = 'cooling';
            h.jetUp = false;
            h.timer = 0.5;
          } else if (h.state === 'cooling' && h.timer <= 0) {
            h.state = 'glowing';
            h.timer = between(rng, 0.5, 0.9);
          }
        }
      }
      // Drop anything far behind the screen.
      hazards.list = hazards.list.filter((h) => h.x > -120);

      // Collisions against the turkey, whose screen x is fixed.
      const turkeyX = 190;
      for (const h of hazards.list) {
        if (h.passed || h.hit) continue;
        if (Math.abs(h.x - turkeyX) > 34) continue;
        if (h.lane !== turkey.lane) continue;
        if (h.kind === 'fence' && turkey.onGround) {
          h.hit = true;
          onHit('fence');
        } else if (h.kind === 'knife' && turkey.onGround) {
          h.hit = true;
          onHit('knife');
        } else if (h.kind === 'oven' && h.jetUp) {
          h.hit = true;
          onHit('oven');
        } else if (h.kind === 'puddle' && turkey.onGround) {
          h.hit = true;
          onSlip('puddle');
        }
        if (h.x < turkeyX - 34) h.passed = true;
      }
      for (const h of hazards.list) {
        if (h.x < turkeyX - 40) h.passed = true;
      }
    },
  };
  return hazards;
}
