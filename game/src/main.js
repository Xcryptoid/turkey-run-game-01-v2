// Gobble's Great Getaway — a turkey escape game.
//
// The turkey runs right across the farmyard, the cornfield and the kitchen,
// chased by the farmer and dodging fences, gravy puddles, carving knives
// and oven jets. Reach the back door at the end of the course and the
// turkey escapes; lose all three hearts, or let the farmer catch up, and
// it is caught. One run, one score, and a reason to run again.
//
// This file is the wiring: it owns the loop, the screens (title, play,
// caught, escaped), the turkey's movement, and the score. The rules live in
// config.js, the chase in farmer.js, the dangers in hazards.js, the course
// in world.js, the drawing in render.js, and the proof that escape is
// possible in autopilot.js.

import { GAME, FEEL, SCORE } from './config.js';
import { makeRandom } from './random.js';
import { makeInput } from './input.js';
import { makeSound } from './sound.js';
import { makeFarmer } from './farmer.js';
import { makeHazards } from './hazards.js';
import { makeWorld } from './world.js';
import { makeRenderer } from './render.js';
import { makeAutopilot } from './autopilot.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const seedParam = params.get('seed');
const seed = seedParam ? Number(seedParam) >>> 0 : (Date.now() % 2147483647);
const rng = makeRandom(seed);
const autopilotOn = params.get('autopilot') === '1';
const timeScale = Math.max(1, Number(params.get('speed') || (autopilotOn ? 6 : 1)));
const shotParam = params.get('shot');

const canvas = document.getElementById('game');
const input = makeInput(canvas);
const sound = makeSound();
const world = makeWorld(rng);
const hazards = makeHazards(rng);
const farmer = makeFarmer();
const renderer = makeRenderer(canvas);
const autopilot = makeAutopilot();

const turkey = {
  lane: 1,
  jumpY: 0,
  vy: 0,
  onGround: true,
  hidden: false,
  invulnerable: 0,
  laneCooldown: 0,
};

const state = {
  screen: 'title',
  paused: false,
  world,
  hazards,
  farmer,
  turkey,
  lives: GAME.lives,
  score: 0,
  runPhase: 0,
  seed,
  best: 0,
  result: null,
};

function startRun() {
  world.reset();
  hazards.reset();
  farmer.reset();
  turkey.lane = 1;
  turkey.jumpY = 0;
  turkey.vy = 0;
  turkey.onGround = true;
  turkey.hidden = false;
  turkey.invulnerable = 0;
  turkey.laneCooldown = 0;
  state.lives = GAME.lives;
  state.screen = 'play';
  state.paused = false;
  state.result = null;
  sound.unlock();
  sound.gobble();
}

function endRun(kind) {
  state.screen = kind;
  if (kind === 'escaped') {
    world.score += SCORE.escapeBonus;
    state.best = Math.max(state.best, world.score);
    sound.escape();
  } else {
    state.best = Math.max(state.best, world.score);
    sound.caught();
  }
  state.result = kind;
  // The autopilot proof writes its verdict where a headless driver can
  // read it without guessing: the title and a plain DOM node. Lives left
  // says how close the run was: 3 means untouched, 0 means caught.
  document.title = `AUTOPILOT:${kind.toUpperCase()}`;
  const node = document.getElementById('result');
  if (node) node.textContent = `AUTOPILOT:${kind.toUpperCase()}:score=${Math.floor(world.score)}:lives=${state.lives}:gap=${Math.floor(farmer.gap)}`;
  window.__autopilotResult = kind;
}

function updatePlay(dt) {
  state.runPhase += dt;

  if (autopilotOn) autopilot.decide(state, input);

  // Lane switching: Up climbs a lane, Down drops one — unless the turkey
  // is standing in a haystack with the farmer close, when holding Down
  // hides it instead. A lane change costs a beat of running: the turkey
  // cannot switch again until the cooldown clears.
  const hay = world.haystackUnder(turkey);
  const wantHide = input.down && hay && farmer.gap < 130;
  turkey.hidden = !!wantHide;
  if (turkey.laneCooldown > 0) turkey.laneCooldown -= dt;
  if (!turkey.hidden && turkey.laneCooldown <= 0) {
    if (input.pressedUp && turkey.lane < 2) {
      turkey.lane += 1;
      turkey.laneCooldown = FEEL.laneChangeCooldown;
    }
    if (input.pressedDown && turkey.lane > 0) {
      turkey.lane -= 1;
      turkey.laneCooldown = FEEL.laneChangeCooldown;
    }
  }

  // Jumping: only from the ground, with real gravity on the way down.
  if (input.pressedJump && turkey.onGround && !turkey.hidden) {
    turkey.vy = FEEL.jumpVelocity;
    turkey.onGround = false;
    sound.jump();
  }
  if (!turkey.onGround) {
    turkey.vy += FEEL.gravity * dt;
    turkey.jumpY -= turkey.vy * dt;
    if (turkey.jumpY <= 0) {
      turkey.jumpY = 0;
      turkey.vy = 0;
      turkey.onGround = true;
    }
  }

  if (turkey.invulnerable > 0) turkey.invulnerable -= dt;

  world.update(dt, 190);
  const gotCorn = world.collectCorn(turkey);
  if (gotCorn > 0) sound.corn();

  hazards.update(
    dt,
    world.distance,
    turkey,
    (kind) => {
      if (turkey.invulnerable > 0 || turkey.hidden) return;
      state.lives -= 1;
      turkey.invulnerable = FEEL.invulnerableSeconds;
      farmer.stumble();
      sound.hit();
      if (state.lives <= 0) endRun('caught');
    },
    () => {
      if (turkey.hidden) return;
      farmer.slip();
    },
  );

  const found = farmer.update(dt, turkey.hidden);
  if (found === 'found') {
    // Flushed out of the haystack: the farmer lunges and the turkey is
    // exposed again, but not hit — hiding too long costs ground, not a heart.
    turkey.hidden = false;
  }
  farmer.checkSpotted(sound);

  if (state.screen !== 'play') return; // a hit may have ended the run.
  if (farmer.isCaught()) {
    endRun('caught');
    return;
  }
  if (world.escaped()) {
    endRun('escaped');
  }
}

let last = performance.now();
function frame(now) {
  const rawDt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused) {
    const dt = rawDt * timeScale;
    if (state.screen === 'title') {
      state.runPhase += dt;
      if (input.pressedConfirm || input.clicked) {
        sound.unlock();
        startRun();
      }
    } else if (state.screen === 'play') {
      updatePlay(dt);
    } else if (input.pressedConfirm || input.clicked) {
      // Caught or escaped: one key or click runs again.
      startRun();
    }
  }
  state.score = world.score;
  renderer.render(state);
  input.endFrame();
  requestAnimationFrame(frame);
}

// A staged screenshot freezes a real game state for the camera; the
// autopilot mode starts a run by itself and plays it to the end.
if (shotParam) {
  stageShot(shotParam, state);
} else if (autopilotOn) {
  startRun();
}
window.__game = state;
requestAnimationFrame(frame);
