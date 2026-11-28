// The autopilot: a scripted player that proves the escape is real.
//
// It reads the same game state a human sees and writes the same input
// fields a human's keyboard writes — the game cannot tell them apart.
// Its rules are one per hazard, matching hazards.js exactly:
// - fence or knife in my lane, close ahead, and I am on the ground: jump.
// - oven jetting (or about to) in my lane: change to a lane with no hazard
//   near it instead — jumping does not beat a flame jet.
// - farmer closing in and a haystack under me: hold Down and hide.
// - otherwise, drift toward a lane that has corn and no hazard ahead.
//
// One deliberate human limit: the autopilot decides from where the hazards
// were about 70 pixels of travel ago — roughly a quarter-second of
// reaction time, the way a human sees the farm a beat late. A perfect,
// instant autopilot would escape every seed, which proves nothing about
// whether the game is fair; a human-paced one escaping most seeds, and
// scraping through some of them, is the honest proof. The autopilot is not
// clever; if it escapes, a careful human can too.

const TURKEY_X = 190;
const LOOKAHEAD = 240;
const REACTION_DISTANCE = 70;

export function makeAutopilot() {
  const history = [];

  function snapshot(state) {
    // A cheap copy of what the autopilot is allowed to see.
    return {
      distance: state.world.distance,
      lane: state.turkey.lane,
      hazards: state.hazards.list.map((h) => ({
        kind: h.kind, lane: h.lane, x: h.x, passed: h.passed, hit: h.hit,
        jetUp: !!h.jetUp, state: h.state,
      })),
      corn: state.world.corn.map((c) => ({ lane: c.lane, x: c.x, taken: !!c.taken })),
    };
  }

  return {
    decide(state, input) {
      const { turkey, world, farmer } = state;
      if (state.screen !== 'play') return;

      // Remember the present, decide from the recent past.
      history.push(snapshot(state));
      if (history.length > 60) history.shift();
      const seenAt = world.distance - REACTION_DISTANCE;
      let seen = history[history.length - 1];
      for (let i = history.length - 1; i >= 0; i--) {
        if (history[i].distance <= seenAt) { seen = history[i]; break; }
      }
      const hazards = seen.hazards;

      // Hiding beats running when the farmer is breathing down our neck
      // and there is hay to vanish into.
      const hay = world.haystackUnder(turkey);
      if (hay && farmer.gap < 120) {
        input.down = true;
        return;
      }

      // The nearest hazard in my lane that I have not passed yet.
      let nearest = null;
      for (const h of hazards) {
        if (h.passed || h.hit) continue;
        if (h.lane !== turkey.lane) continue;
        if (h.x < TURKEY_X - 40 || h.x > TURKEY_X + LOOKAHEAD) continue;
        if (!nearest || h.x < nearest.x) nearest = h;
      }

      if (nearest) {
        const close = nearest.x - TURKEY_X < 200;
        if (nearest.kind === 'oven') {
          // A jet cannot be jumped. Move to the clearest other lane.
          const safe = [0, 1, 2].find((lane) => lane !== turkey.lane && laneIsClear(lane));
          if (safe !== undefined) moveTowardLane(turkey, safe, input);
          return;
        }
        if (close && turkey.onGround) {
          input.pressedJump = true;
          input.jump = true;
          return;
        }
        if (!turkey.onGround) {
          // Already airborne: if another hazard waits in this lane, bail
          // to a clear lane instead of landing on it.
          const next = hazards.find(
            (h) => !h.passed && !h.hit && h.lane === turkey.lane && h.x > TURKEY_X + 60 && h.x < TURKEY_X + LOOKAHEAD,
          );
          if (next) {
            const safe = [0, 1, 2].find((lane) => lane !== turkey.lane && laneIsClear(lane));
            if (safe !== undefined) moveTowardLane(turkey, safe, input);
          }
          return;
        }
      }

      // No danger ahead: drift toward corn in a safe lane.
      const corn = seen.corn.find(
        (c) => !c.taken && c.x > TURKEY_X && c.x < TURKEY_X + LOOKAHEAD && laneIsClear(c.lane),
      );
      if (corn && corn.lane !== turkey.lane) {
        moveTowardLane(turkey, corn.lane, input);
      }

      function laneIsClear(lane) {
        for (const h of hazards) {
          if (h.passed || h.hit) continue;
          if (h.lane !== lane) continue;
          if (h.x < TURKEY_X - 40 || h.x > TURKEY_X + LOOKAHEAD) continue;
          if (h.kind === 'oven' && !h.jetUp && h.state !== 'glowing') continue;
          return false;
        }
        return true;
      }

      function moveTowardLane(t, lane, inp) {
        if (lane > t.lane) {
          inp.pressedUp = true;
          inp.up = true;
        } else if (lane < t.lane) {
          inp.pressedDown = true;
          inp.down = true;
        }
      }
    },
  };
}
