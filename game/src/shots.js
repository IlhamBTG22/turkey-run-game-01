// Gobble Dash — screenshot scenes. With ?shot=<name> in the URL the game
// builds one fixed, photogenic moment and holds it still, so the maker's
// screenshots are real renders of the game's own code. Names: title, play,
// kitchen, caught. Without the parameter the game plays normally.

import { GROUND_Y } from './config.js';

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

// Place a hazard/corn directly (no random spawning in shot scenes).
function hazard(world, kind, x, extra = {}) {
  world.hazards.push({ kind, x, hit: false, phase: 1.3, ...extra });
}

function corn(world, x, y, golden = false) {
  world.corns.push({ x, y, golden, taken: false, bob: x * 0.05 });
}

export function applyShot(world, name) {
  world.reset();
  world.hazardTimer = 9999; // no random spawns while posing
  world.cornTimer = 9999;
  world.time = 12.4;

  if (name === 'title') {
    world.scroll = 1400;
    world.turkey.runPhase = 3.1;
    world.farmer.gap = 150;
    world.farmer.runPhase = 2.2;
    corn(world, 560, GROUND_Y - 34);
    corn(world, 604, GROUND_Y - 34);
    hazard(world, 'fence', 760);
    return 'title';
  }

  if (name === 'play') {
    world.scroll = 5200;
    world.score = 1480;
    world.cornEaten = 17;
    world.totalDistance = 236;
    world.distance = 236;
    world.hearts = 2;
    world.energy = 0.66;
    world.farmer.gap = 118;
    world.farmer.runPhase = 4.4;
    world.farmer.shout('Come back here!');
    // Gobbles mid-jump over a fence, a knife glinting overhead, corn ahead.
    world.turkey.y = GROUND_Y - 120;
    world.turkey.grounded = false;
    world.turkey.vy = -160;
    hazard(world, 'fence', 300);
    hazard(world, 'knife', 470, { state: 'hang', timer: 0.4, y: 96, warned: true });
    hazard(world, 'puddle', 660);
    corn(world, 560, GROUND_Y - 150);
    corn(world, 604, GROUND_Y - 178);
    corn(world, 648, GROUND_Y - 150);
    corn(world, 820, GROUND_Y - 34, true);
    return 'play';
  }

  if (name === 'kitchen') {
    world.stageIndex = 2;
    world.scroll = 9800;
    world.score = 3910;
    world.cornEaten = 43;
    world.totalDistance = 1185;
    world.distance = 245;
    world.hearts = 3;
    world.energy = 0.3;
    world.farmer.gap = 105;
    world.farmer.runPhase = 5.6;
    world.farmer.shout('Mind the oven!');
    // Gobbles ducking under an oven's flame burst, a fox closing in.
    world.turkey.ducking = true;
    hazard(world, 'oven', 400, { state: 'flame', timer: 0.6 });
    hazard(world, 'fox', 620, { ownSpeed: 120 });
    hazard(world, 'knife', 800, { state: 'fall', y: 300, timer: 0 });
    corn(world, 500, GROUND_Y - 34);
    corn(world, 544, GROUND_Y - 34);
    corn(world, 760, GROUND_Y - 120);
    return 'play';
  }

  if (name === 'caught') {
    world.scroll = 7600;
    world.score = 2640;
    world.cornEaten = 29;
    world.totalDistance = 812;
    world.distance = 310;
    world.stageIndex = 1;
    world.hearts = 0;
    world.farmer.gap = 4;
    world.farmer.runPhase = 6.1;
    world.finished = true;
    return 'caught';
  }

  return null;
}
