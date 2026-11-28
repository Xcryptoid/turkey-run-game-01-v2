// The farmer: the chase pressure behind the turkey.
//
// He never leaves the screen; his gap to the turkey is the game's real
// timer. Clean running opens the gap, every stumble closes it, and when the
// turkey hides in a haystack he stops sprinting and starts searching — the
// gap closes slowly while he looks, and if the turkey hides too long he
// finds the haystack and lunges. Getting caught is reaching him, not a
// health bar: the hearts are for knives and ovens, the farmer is the clock.

import { GAME, FEEL } from './config.js';

export function makeFarmer() {
  return {
    gap: GAME.farmerStartGap,
    mode: 'chase', // 'chase' | 'searching' | 'lunging'
    searchTimer: 0,
    spotted: false,
    wasSpotted: false,

    stumble() {
      this.gap -= GAME.farmerGainPerHit;
    },

    slip() {
      this.gap -= GAME.farmerGainPerHit * 0.5;
    },

    update(dt, turkeyHidden) {
      if (turkeyHidden) {
        // He knows something is in the hay and walks the rows, looking.
        this.mode = 'searching';
        this.searchTimer += dt;
        this.gap -= 4 * dt;
        if (this.searchTimer > FEEL.hideSeconds) {
          // He found the haystack: a lunge that flushes the turkey out.
          this.mode = 'lunging';
          this.gap -= 60;
          this.searchTimer = 0;
          return 'found';
        }
        return null;
      }
      this.mode = 'chase';
      this.searchTimer = 0;
      // Net drift while running clean: the turkey pulls away.
      this.gap += (GAME.farmerGainPerSecond - GAME.farmerLossPerSecond) * dt;
      if (this.gap > 320) this.gap = 320;
      if (this.gap < GAME.farmerCatchGap) this.gap = GAME.farmerCatchGap;
      return null;
    },

    checkSpotted(sound) {
      this.spotted = this.gap < FEEL.spottedGap;
      if (this.spotted && !this.wasSpotted) sound.spotted();
      this.wasSpotted = this.spotted;
    },

    isCaught() {
      return this.gap <= GAME.farmerCatchGap;
    },

    reset() {
      this.gap = GAME.farmerStartGap;
      this.mode = 'chase';
      this.searchTimer = 0;
      this.spotted = false;
      this.wasSpotted = false;
    },
  };
}
