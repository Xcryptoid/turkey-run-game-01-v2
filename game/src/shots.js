// Staged screenshot states, from the ?shot= URL parameter.
//
// A screenshot must show the game's own code at its best, so each stage
// builds a real game state — the same objects the live game updates — and
// then freezes it for the camera. Nothing here draws anything itself; the
// renderer draws these states exactly as it draws a live run.
//
// - shot=title: the title screen.
// - shot=farm: mid-run in the farmyard, farmer closing in, corn ahead.
// - shot=kitchen: late run in the kitchen, an oven jetting and knives flying.
// - shot=escaped: not staged here — the screenshot run plays the autopilot
//   for real and photographs the genuine ESCAPED end screen instead.

import { GAME } from './config.js';

export function stageShot(shot, state) {
  const { world, hazards, farmer, turkey } = state;
  if (shot === 'title') {
    state.screen = 'title';
    state.paused = true;
    return true;
  }
  if (shot === 'farm' || shot === 'kitchen') {
    const inKitchen = shot === 'kitchen';
    world.reset();
    hazards.reset();
    farmer.reset();
    world.distance = inKitchen ? GAME.courseLength * 0.82 : GAME.courseLength * 0.18;
    world.score = inKitchen ? 940 : 210;
    turkey.lane = 1;
    turkey.jumpY = 0;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.hidden = false;
    turkey.invulnerable = 0;
    state.lives = inKitchen ? 2 : 3;
    farmer.gap = inKitchen ? 74 : 150;
    farmer.mode = 'chase';
    farmer.spotted = inKitchen;

    if (!inKitchen) {
      // A fence ahead in the turkey's lane, a knife crossing above, corn
      // waiting in the lane below, and a haystack to hide in behind.
      hazards.list.push(
        { kind: 'fence', lane: 1, x: 430, passed: false, hit: false },
        { kind: 'knife', lane: 2, x: 560, passed: false, hit: false, speed: 150 },
        { kind: 'puddle', lane: 0, x: 700, passed: false, hit: false },
      );
      world.corn.push({ lane: 0, x: 330 }, { lane: 0, x: 380 });
      world.haystacks.push({ lane: 1, x: 90 });
    } else {
      // The kitchen at its hottest: an oven jetting in the top lane, a
      // knife flying through the middle, a fence low down.
      hazards.list.push(
        {
          kind: 'oven', lane: 2, x: 420, passed: false, hit: false,
          state: 'jetting', timer: 0.7, jetUp: true,
        },
        { kind: 'knife', lane: 1, x: 540, passed: false, hit: false, speed: 180 },
        { kind: 'fence', lane: 0, x: 660, passed: false, hit: false },
        { kind: 'oven', lane: 1, x: 800, passed: false, hit: false, state: 'glowing', timer: 0.6, jetUp: false },
      );
      world.corn.push({ lane: 0, x: 300 });
      world.haystacks.push({ lane: 2, x: 120 });
    }
    state.screen = 'play';
    state.paused = true;
    return true;
  }
  return false;
}
