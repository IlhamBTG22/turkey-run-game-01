// Gobble Dash — Farmer Bram: the chase. He is not an entity you collide with
// in world space; he is pressure. The gap between him and Gobbles shrinks a
// little every second, shrinks a lot on every stumble, and grows back when
// Gobbles eats corn and dashes. If the gap closes, dinner is served.

import { FARMER_CATCH_GAP, FARMER_MAX_GAP, FARMER_START_GAP } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = FARMER_START_GAP;
    this.runPhase = 0; // leg-swing animation clock
    this.shoutTimer = 0;
    this.shoutText = '';
  }

  // Seconds of clean running buy a little room; the farmer's base pace is
  // always a touch quicker than a cruising turkey, so standing still (or
  // slipping) is fatal and corn-fuelled dashes are how you stay free.
  update(dt, { dashing, slipped }) {
    let drift = -7.5; // px/s the farmer gains on a cruising turkey
    if (dashing) drift = 46; // a corn dash pulls away fast
    if (slipped) drift = -95; // a puddle slip is an invitation
    this.gap = Math.max(0, Math.min(FARMER_MAX_GAP, this.gap + drift * dt));
    this.runPhase += dt * (dashing ? 7 : 10);
    if (this.shoutTimer > 0) this.shoutTimer -= dt;
  }

  stumble(px) {
    this.gap = Math.max(0, this.gap - px);
  }

  reward(px) {
    this.gap = Math.min(FARMER_MAX_GAP, this.gap + px);
  }

  shout(text) {
    this.shoutText = text;
    this.shoutTimer = 1.4;
  }

  get caught() {
    return this.gap <= FARMER_CATCH_GAP;
  }

  // 0 (safe) .. 1 (about to be grabbed) — drives the HUD warning colour.
  get danger() {
    return 1 - this.gap / FARMER_MAX_GAP;
  }
}

export const FARMER_SHOUTS = [
  'Come back here!',
  'You are gravy!',
  'Dinner is escaping!',
  'Mind the oven!',
  'Gobble gobble, gotcha soon!',
];
