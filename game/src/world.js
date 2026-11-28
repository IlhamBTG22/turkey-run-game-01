// Gobble Dash — the world: Gobbles the turkey, the scrolling hazards and
// corn, collisions, score, stages. Pure simulation; render.js draws it and
// main.js owns the screens around it.

import {
  CORN_SCORE, DISTANCE_SCORE_PER_METER, FLAP_VELOCITY, GOLDEN_CORN_SCORE,
  GRAVITY, GROUND_Y, JUMP_VELOCITY, MAX_FALL, PX_PER_METER, STAGES,
  START_HEARTS, TURKEY_X, VIEW_W,
} from './config.js';
import { FARMER_SHOUTS, Farmer } from './farmer.js';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

export class World {
  constructor(sound) {
    this.sound = sound;
    this.farmer = new Farmer();
    this.reset();
  }

  reset() {
    this.stageIndex = 0;
    this.distance = 0; // metres into the current stage
    this.totalDistance = 0;
    this.score = 0;
    this.cornEaten = 0;
    this.hearts = START_HEARTS;
    this.energy = 0; // 0..1, filled by corn; full = dash
    this.dashTimer = 0;
    this.scroll = 0; // px scrolled, drives parallax
    this.time = 0;
    this.hazards = [];
    this.corns = [];
    this.particles = [];
    this.hazardTimer = 1.2;
    this.cornTimer = 0.6;
    this.invulnerable = 0;
    this.slipTimer = 0;
    this.shake = 0;
    this.flash = 0;
    this.message = '';
    this.messageTimer = 0;
    this.stageBanner = 0;
    this.finished = false;
    this.farmer.reset();
    this.turkey = {
      y: GROUND_Y, vy: 0, grounded: true, flaps: 0, ducking: false,
      runPhase: 0, blink: 0,
    };
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  get speed() {
    const base = this.stage.speed + this.distance * 0.05;
    if (this.dashTimer > 0) return base * 1.55;
    if (this.slipTimer > 0) return base * 0.45;
    return base;
  }

  get turkeyBox() {
    const t = this.turkey;
    const h = t.ducking && t.grounded ? 34 : 52;
    return { x: TURKEY_X - 26, y: t.y - h, w: 56, h };
  }

  say(text, seconds = 1.6) {
    this.message = text;
    this.messageTimer = seconds;
  }

  jump() {
    const t = this.turkey;
    if (t.grounded) {
      t.vy = -JUMP_VELOCITY;
      t.grounded = false;
      t.flaps = 0;
      this.sound.jump();
    } else if (t.flaps < 1) {
      t.vy = -FLAP_VELOCITY;
      t.flaps++;
      this.sound.flap();
      this.burst(TURKEY_X - 10, t.y - 10, 6, '#ffffff');
    }
  }

  burst(x, y, n, color) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x, y,
        vx: rand(-90, 40), vy: rand(-140, -20),
        life: rand(0.3, 0.7), color, size: rand(2, 5),
      });
    }
  }

  spawnHazard() {
    const kinds = this.stage.hazards;
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const base = { kind, x: VIEW_W + 60, hit: false, phase: rand(0, Math.PI * 2) };
    if (kind === 'knife') {
      // A carving knife hangs, glints (the warning), then drops.
      base.state = 'hang';
      base.timer = rand(0.55, 0.85);
      base.y = 90;
    } else if (kind === 'oven') {
      base.state = 'idle';
      base.timer = rand(1.4, 2.2);
    } else if (kind === 'fox') {
      base.ownSpeed = rand(90, 150); // runs at the turkey
    }
    this.hazards.push(base);
  }

  spawnCorn() {
    const golden = Math.random() < 0.12;
    const arc = Math.random() < 0.45;
    const n = arc ? 3 : 1;
    for (let i = 0; i < n; i++) {
      this.corns.push({
        x: VIEW_W + 40 + i * 44,
        y: arc ? GROUND_Y - 120 - Math.sin((i / (n - 1 || 1)) * Math.PI) * 60 : GROUND_Y - 34,
        golden: golden && i === 0,
        taken: false,
        bob: rand(0, Math.PI * 2),
      });
    }
  }

  hurt(cause) {
    if (this.invulnerable > 0 || this.finished) return;
    this.hearts--;
    this.invulnerable = 1.4;
    this.shake = 0.35;
    this.flash = 0.25;
    this.farmer.stumble(70);
    this.farmer.shout(FARMER_SHOUTS[Math.floor(Math.random() * FARMER_SHOUTS.length)]);
    this.sound.hurt();
    this.sound.gobble();
    this.burst(TURKEY_X, this.turkey.y - 30, 10, '#f4e3c2');
    if (this.hearts <= 0) this.finished = true;
    else this.say(cause, 1.2);
  }

  update(dt, input) {
    if (this.finished) return;
    this.time += dt;
    const t = this.turkey;
    const speed = this.speed;

    if (input.jump) this.jump();
    t.ducking = input.duck;

    // Turkey physics.
    if (!t.grounded) {
      t.vy = Math.min(MAX_FALL, t.vy + GRAVITY * dt);
      t.y += t.vy * dt;
      if (t.y >= GROUND_Y) {
        t.y = GROUND_Y;
        t.vy = 0;
        t.grounded = true;
        t.flaps = 0;
        this.sound.land();
        this.burst(TURKEY_X, GROUND_Y - 2, 4, '#c9a06a');
      }
    }
    t.runPhase += dt * (t.grounded ? speed / 26 : 4);
    t.blink = (this.time % 3.4) < 0.12 ? 1 : 0;

    // Scrolling and distance.
    this.scroll += speed * dt;
    const meters = (speed * dt) / PX_PER_METER;
    this.distance += meters;
    this.totalDistance += meters;
    this.score += meters * DISTANCE_SCORE_PER_METER;

    // Timers.
    if (this.invulnerable > 0) this.invulnerable -= dt;
    if (this.slipTimer > 0) this.slipTimer -= dt;
    if (this.dashTimer > 0) this.dashTimer -= dt;
    if (this.shake > 0) this.shake -= dt;
    if (this.flash > 0) this.flash -= dt;
    if (this.messageTimer > 0) this.messageTimer -= dt;
    if (this.stageBanner > 0) this.stageBanner -= dt;

    // Spawning.
    this.hazardTimer -= dt;
    if (this.hazardTimer <= 0) {
      this.spawnHazard();
      const [lo, hi] = this.stage.hazardEvery;
      this.hazardTimer = rand(lo, hi) * (this.dashTimer > 0 ? 0.8 : 1);
    }
    this.cornTimer -= dt;
    if (this.cornTimer <= 0) {
      this.spawnCorn();
      const [lo, hi] = this.stage.cornEvery;
      this.cornTimer = rand(lo, hi);
    }

    this.updateHazards(dt, speed);
    this.updateCorn(dt, speed);

    // Particles.
    for (const p of this.particles) {
      p.x += (p.vx - speed * 0.6) * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // The chase.
    this.farmer.update(dt, { dashing: this.dashTimer > 0, slipped: this.slipTimer > 0 });
    if (this.farmer.caught) {
      this.finished = true;
      return;
    }

    // Stage complete?
    if (this.distance >= this.stage.lengthMeters) {
      if (this.stageIndex >= STAGES.length - 1) {
        this.finished = true; // escaped!
        this.escaped = true;
      } else {
        this.stageIndex++;
        this.distance = 0;
        this.hazards = [];
        this.stageBanner = 2.2;
        this.farmer.reward(60);
        this.sound.stageClear();
        this.say(this.stage.name, 2.2);
      }
    }
  }

  updateHazards(dt, speed) {
    const box = this.turkeyBox;
    for (const h of this.hazards) {
      h.x -= speed * dt;
      if (h.kind === 'fox') h.x -= h.ownSpeed * dt;
      if (h.kind === 'knife') {
        if (h.state === 'hang') {
          h.timer -= dt;
          if (h.timer <= 0.25 && !h.warned) { h.warned = true; this.sound.knifeWarn(); }
          if (h.timer <= 0) { h.state = 'fall'; this.sound.knifeFall(); }
        } else if (h.state === 'fall') {
          h.y += 1500 * dt;
          if (h.y >= GROUND_Y - 6) { h.y = GROUND_Y - 6; h.state = 'stuck'; h.timer = 0.5; }
        } else if (h.state === 'stuck') {
          h.timer -= dt;
        }
      }
      if (h.kind === 'oven') {
        h.timer -= dt;
        if (h.state === 'idle' && h.timer <= 0) {
          h.state = 'flame';
          h.timer = 0.9;
          if (h.x > 0 && h.x < VIEW_W) this.sound.oven();
        } else if (h.state === 'flame' && h.timer <= 0) {
          h.state = 'idle';
          h.timer = rand(1.2, 2.0);
        }
      }
      if (h.hit) continue;
      const hb = this.hazardBox(h);
      if (hb && boxesOverlap(box, hb)) {
        h.hit = true;
        if (h.kind === 'puddle') {
          if (this.turkey.grounded) {
            this.slipTimer = 0.9;
            this.sound.splash();
            this.say('Slipped!', 0.9);
            this.burst(TURKEY_X, GROUND_Y - 4, 8, '#7fb3d5');
          }
        } else if (h.kind === 'knife') {
          if (h.state === 'fall') this.hurt('A knife nicked a feather!');
        } else if (h.kind === 'oven') {
          if (h.state === 'flame') this.hurt('Toasted tail feathers!');
        } else if (h.kind === 'fox') {
          this.hurt('The fox snapped at you!');
        } else if (h.kind === 'fence') {
          this.hurt('Crashed into the fence!');
        }
      }
    }
    this.hazards = this.hazards.filter((h) => h.x > -140 && !(h.kind === 'knife' && h.state === 'stuck' && h.timer <= 0));
  }

  hazardBox(h) {
    switch (h.kind) {
      case 'fence': return { x: h.x - 8, y: GROUND_Y - 46, w: 16, h: 46 };
      case 'puddle': return { x: h.x - 30, y: GROUND_Y - 8, w: 60, h: 8 };
      case 'fox': return { x: h.x - 30, y: GROUND_Y - 34, w: 60, h: 34 };
      case 'knife': return h.state === 'fall' ? { x: h.x - 7, y: h.y - 40, w: 14, h: 46 } : null;
      case 'oven': return h.state === 'flame' ? { x: h.x - 6, y: GROUND_Y - 64, w: 54, h: 64 } : null;
      default: return null;
    }
  }

  updateCorn(dt, speed) {
    const box = this.turkeyBox;
    for (const c of this.corns) {
      c.x -= speed * dt;
      c.bob += dt * 4;
      if (c.taken) continue;
      const cb = { x: c.x - 12, y: c.y - 16, w: 24, h: 32 };
      if (boxesOverlap(box, cb)) {
        c.taken = true;
        this.cornEaten++;
        this.score += c.golden ? GOLDEN_CORN_SCORE : CORN_SCORE;
        this.energy = Math.min(1, this.energy + (c.golden ? 0.5 : 0.22));
        this.farmer.reward(c.golden ? 26 : 9);
        if (c.golden) this.sound.goldenCorn(); else this.sound.corn();
        this.burst(c.x, c.y, 5, '#ffd23f');
        if (this.energy >= 1 && this.dashTimer <= 0) {
          this.dashTimer = 2.4;
          this.energy = 0;
          this.say('CORN DASH!', 1.1);
          this.sound.gobble();
        }
      }
    }
    this.corns = this.corns.filter((c) => !c.taken && c.x > -60);
  }
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
