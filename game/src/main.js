// Gobble Dash — boot and game loop: owns the screens (title, play, paused,
// caught, escaped), the fixed-step clock, the best-score memory and the
// screen-reader status line. The simulation lives in world.js.

import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { Renderer } from './render.js';
import { applyShot, shotFromUrl } from './shots.js';
import { World } from './world.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');

const sound = new SoundBank();
const world = new World(sound);
const renderer = new Renderer(canvas);
const input = new Input(canvas);

let screen = 'title';
let best = loadBest();
let announced = '';

function loadBest() {
  try {
    return Number(localStorage.getItem('gobble-dash-best')) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem('gobble-dash-best', String(value));
  } catch {
    // Private mode or a blocked store: the game plays on without memory.
  }
}

function announce(text) {
  if (text !== announced) {
    announced = text;
    statusEl.textContent = text;
  }
}

function startRun() {
  world.reset();
  screen = 'play';
  world.say(world.stage.name, 2.0);
  sound.ensure();
  sound.startMusic();
  sound.gobble();
  announce('The escape begins. Jump with space, duck with the down arrow.');
}

function endRun() {
  const score = Math.floor(world.score);
  if (score > best) {
    best = score;
    saveBest(best);
  }
  sound.stopMusic();
  if (world.escaped) {
    screen = 'escaped';
    sound.escaped();
    announce(`You escaped with a score of ${score}.`);
  } else {
    screen = 'caught';
    sound.caught();
    announce(`Caught. Score ${score}. Press R to run again.`);
  }
}

// Screenshot mode: pose one scene and hold it (see shots.js).
const shot = shotFromUrl();
if (shot) {
  const posed = applyShot(world, shot);
  if (posed) screen = posed;
}

let last = performance.now();
let accumulator = 0;
const STEP = 1 / 120;

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000;
  last = now;
  if (dt > 0.25) dt = 0.25;

  const act = input.take();

  if (act.mute) {
    sound.ensure();
    const muted = sound.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }

  if (!shot) {
    if (screen === 'title') {
      world.time += dt;
      world.scroll += 120 * dt;
      world.turkey.runPhase += dt * 6;
      world.farmer.runPhase += dt * 7;
      if (act.jump || act.any) startRun();
    } else if (screen === 'play') {
      if (act.pause) {
        screen = 'paused';
        sound.stopMusic();
        announce('Paused.');
      } else {
        accumulator += dt;
        while (accumulator >= STEP) {
          world.update(STEP, act);
          accumulator -= STEP;
          if (world.finished) break;
        }
        if (world.finished) endRun();
      }
    } else if (screen === 'paused') {
      if (act.pause || act.jump) {
        screen = 'play';
        sound.startMusic();
        announce('Running again.');
      }
    } else if (screen === 'caught' || screen === 'escaped') {
      world.time += dt;
      if (act.restart || act.jump || act.any) startRun();
    }
  }

  renderer.draw(world, screen, best);
}

// If the tab is hidden mid-run, pause rather than letting the farmer win
// while nobody is watching.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === 'play') {
    screen = 'paused';
    sound.stopMusic();
    announce('Paused.');
  }
});

requestAnimationFrame(frame);
