// Gobble Dash — rendering: every pixel is drawn here with canvas paths.
// Autumn farmyard, cornfield and kitchen scenes, an animated turkey and
// farmer, the hazards, the HUD and the title / caught / escaped screens.

import { COLORS, GROUND_Y, TURKEY_X, VIEW_H, VIEW_W } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
  }

  draw(world, screen, best) {
    const ctx = this.ctx;
    ctx.save();
    if (world.shake > 0) {
      const s = world.shake * 14;
      ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }
    this.drawScene(world);
    this.drawCorn(world);
    this.drawHazards(world);
    this.drawFarmer(world);
    this.drawTurkey(world);
    this.drawParticles(world);
    ctx.restore();

    if (world.flash > 0) {
      ctx.fillStyle = `rgba(231,76,60,${world.flash * 0.9})`;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (screen === 'play' || screen === 'paused') this.drawHud(world);
    if (screen === 'title') this.drawTitle(world, best);
    if (screen === 'paused') this.drawPaused();
    if (screen === 'caught') this.drawEnd(world, best, false);
    if (screen === 'escaped') this.drawEnd(world, best, true);
    if (world.messageTimer > 0 && screen === 'play') this.drawMessage(world);
  }

  // ---------- scenery ----------

  drawScene(world) {
    const ctx = this.ctx;
    const st = world.stage;
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    sky.addColorStop(0, st.sky[0]);
    sky.addColorStop(1, st.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (st.indoor) this.drawKitchenBackdrop(world);
    else this.drawOutdoorBackdrop(world);

    // Ground.
    ctx.fillStyle = st.ground;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.fillStyle = st.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
    // Scrolling ground detail.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    const step = 64;
    const off = -(world.scroll % step);
    for (let x = off; x < VIEW_W; x += step) {
      ctx.fillRect(x, GROUND_Y + 22, 26, 4);
      ctx.fillRect(x + 34, GROUND_Y + 44, 18, 4);
    }
    if (st.indoor) {
      // Checkerboard tiles.
      ctx.fillStyle = 'rgba(255,255,255,0.07)';
      const tile = 48;
      const toff = -(world.scroll % (tile * 2));
      for (let x = toff; x < VIEW_W; x += tile * 2) {
        ctx.fillRect(x, GROUND_Y + 8, tile, VIEW_H - GROUND_Y - 8);
      }
    }
  }

  drawOutdoorBackdrop(world) {
    const ctx = this.ctx;
    const st = world.stage;
    // Sun.
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(820, 84, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,243,176,0.35)';
    ctx.beginPath();
    ctx.arc(820, 84, 58, 0, Math.PI * 2);
    ctx.fill();
    // Clouds (slow parallax).
    ctx.fillStyle = 'rgba(255,246,229,0.85)';
    const cloudOff = -(world.scroll * 0.12 % 480);
    for (let i = -1; i < 3; i++) {
      const x = cloudOff + i * 480 + 90;
      this.blob(x, 70 + (i % 2) * 36, 34);
      this.blob(x + 42, 78 + (i % 2) * 36, 26);
      this.blob(x - 40, 80 + (i % 2) * 36, 24);
    }
    // Far hills / barn silhouettes.
    ctx.fillStyle = st.far;
    const farOff = -(world.scroll * 0.3 % 360);
    for (let i = -1; i < 4; i++) {
      const x = farOff + i * 360;
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.quadraticCurveTo(x + 120, GROUND_Y - 130, x + 240, GROUND_Y);
      ctx.quadraticCurveTo(x + 300, GROUND_Y - 80, x + 360, GROUND_Y);
      ctx.fill();
    }
    if (world.stageIndex === 0) {
      // The barn Gobbles escaped from.
      const bx = 640 - (world.scroll * 0.3 % 720);
      ctx.fillStyle = '#8e2f22';
      ctx.fillRect(bx, GROUND_Y - 120, 130, 120);
      ctx.fillStyle = '#6e2318';
      ctx.beginPath();
      ctx.moveTo(bx - 10, GROUND_Y - 120);
      ctx.lineTo(bx + 65, GROUND_Y - 168);
      ctx.lineTo(bx + 140, GROUND_Y - 120);
      ctx.fill();
      ctx.fillStyle = '#f4e3c2';
      ctx.fillRect(bx + 48, GROUND_Y - 62, 34, 62);
    }
    // Mid layer: trees (stage 1) or corn stalks (stage 2).
    ctx.fillStyle = st.mid;
    const midOff = -(world.scroll * 0.55 % 150);
    for (let i = -1; i < 8; i++) {
      const x = midOff + i * 150 + 40;
      if (world.stageIndex === 1) {
        ctx.fillRect(x, GROUND_Y - 96, 7, 96);
        ctx.beginPath();
        ctx.ellipse(x + 3, GROUND_Y - 104, 16, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x - 14, GROUND_Y - 70, 18, 8, -0.6, 0, Math.PI * 2);
        ctx.ellipse(x + 20, GROUND_Y - 60, 18, 8, 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(x, GROUND_Y - 52, 9, 52);
        ctx.beginPath();
        ctx.arc(x + 4, GROUND_Y - 78, 34, 0, Math.PI * 2);
        ctx.arc(x - 22, GROUND_Y - 58, 24, 0, Math.PI * 2);
        ctx.arc(x + 30, GROUND_Y - 58, 24, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawKitchenBackdrop(world) {
    const ctx = this.ctx;
    // Wall tiles.
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    const tile = 60;
    const off = -(world.scroll * 0.2 % tile);
    for (let x = off; x < VIEW_W; x += tile) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND_Y);
      ctx.stroke();
    }
    for (let y = 0; y < GROUND_Y; y += tile) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    // Hanging pans and a window with evening sky.
    ctx.fillStyle = '#2c1e33';
    ctx.fillRect(690, 40, 190, 150);
    ctx.fillStyle = '#f07f4a';
    ctx.fillRect(700, 50, 170, 130);
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.arc(790, 120, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d1424';
    ctx.lineWidth = 6;
    ctx.strokeRect(690, 40, 190, 150);
    ctx.beginPath();
    ctx.moveTo(785, 40);
    ctx.lineTo(785, 190);
    ctx.stroke();
    const panOff = -(world.scroll * 0.35 % 300);
    for (let i = -1; i < 4; i++) {
      const x = panOff + i * 300 + 120;
      ctx.strokeStyle = '#241722';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 56);
      ctx.stroke();
      ctx.fillStyle = '#3d2c3a';
      ctx.beginPath();
      ctx.arc(x, 82, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#55424f';
      ctx.beginPath();
      ctx.arc(x, 82, 19, 0, Math.PI * 2);
      ctx.fill();
    }
    // Counter silhouettes along the back.
    ctx.fillStyle = world.stage.mid;
    const cOff = -(world.scroll * 0.5 % 260);
    for (let i = -1; i < 5; i++) {
      const x = cOff + i * 260;
      ctx.fillRect(x, GROUND_Y - 92, 210, 92);
      ctx.fillRect(x - 6, GROUND_Y - 102, 222, 12);
    }
  }

  blob(x, y, r) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---------- entities ----------

  drawCorn(world) {
    const ctx = this.ctx;
    for (const c of world.corns) {
      const y = c.y + Math.sin(c.bob) * 4;
      ctx.save();
      ctx.translate(c.x, y);
      if (c.golden) {
        ctx.fillStyle = 'rgba(255,210,63,0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
      }
      // Husk.
      ctx.fillStyle = '#5d8a3c';
      ctx.beginPath();
      ctx.moveTo(-4, 14);
      ctx.quadraticCurveTo(-16, 2, -12, -8);
      ctx.quadraticCurveTo(-4, -2, -2, 8);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, 14);
      ctx.quadraticCurveTo(16, 2, 12, -8);
      ctx.quadraticCurveTo(4, -2, 2, 8);
      ctx.fill();
      // Cob.
      ctx.fillStyle = c.golden ? '#ffe066' : COLORS.corn;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.cornDark;
      for (let r = -2; r <= 2; r++) {
        for (let col = -1; col <= 1; col++) {
          ctx.fillRect(col * 5 - 1.5, r * 6 - 1.5, 3, 3);
        }
      }
      ctx.restore();
    }
  }

  drawHazards(world) {
    const ctx = this.ctx;
    for (const h of world.hazards) {
      if (h.kind === 'fence') {
        ctx.fillStyle = '#8a5a2e';
        ctx.fillRect(h.x - 4, GROUND_Y - 48, 8, 48);
        ctx.fillStyle = '#a06a33';
        ctx.fillRect(h.x - 16, GROUND_Y - 42, 32, 7);
        ctx.fillRect(h.x - 16, GROUND_Y - 22, 32, 7);
      } else if (h.kind === 'puddle') {
        ctx.fillStyle = 'rgba(127,179,213,0.75)';
        ctx.beginPath();
        ctx.ellipse(h.x, GROUND_Y + 4, 34, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.ellipse(h.x - 8, GROUND_Y + 2, 14, 3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.kind === 'knife') {
        // Shadow telegraphs where it will land.
        const danger = h.state === 'hang' ? 0.25 + 0.2 * Math.sin(world.time * 18) : 0.4;
        ctx.fillStyle = `rgba(0,0,0,${danger})`;
        ctx.beginPath();
        ctx.ellipse(h.x, GROUND_Y + 3, 16, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (h.state !== 'stuck') {
          ctx.save();
          ctx.translate(h.x, h.y);
          // Blade.
          ctx.fillStyle = '#dfe6ec';
          ctx.beginPath();
          ctx.moveTo(-6, -34);
          ctx.lineTo(6, -34);
          ctx.lineTo(3, 4);
          ctx.lineTo(0, 12);
          ctx.lineTo(-3, 4);
          ctx.fill();
          ctx.fillStyle = '#9fb2c1';
          ctx.fillRect(-1, -34, 2, 38);
          // Handle.
          ctx.fillStyle = '#5d3a1a';
          ctx.fillRect(-4, -48, 8, 15);
          ctx.restore();
        } else {
          // Stuck in the ground, quivering.
          ctx.save();
          ctx.translate(h.x, GROUND_Y - 4);
          ctx.rotate(Math.sin(world.time * 30) * 0.04);
          ctx.fillStyle = '#5d3a1a';
          ctx.fillRect(-4, -30, 8, 14);
          ctx.fillStyle = '#dfe6ec';
          ctx.fillRect(-3, -18, 6, 18);
          ctx.restore();
        }
      } else if (h.kind === 'fox') {
        const bob = Math.sin(world.time * 14 + h.phase) * 3;
        ctx.save();
        ctx.translate(h.x, GROUND_Y - 16 + bob);
        // Tail.
        ctx.fillStyle = '#d35400';
        ctx.beginPath();
        ctx.ellipse(30, -6, 16, 8, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fdfefe';
        ctx.beginPath();
        ctx.ellipse(42, -10, 7, 5, -0.5, 0, Math.PI * 2);
        ctx.fill();
        // Body and head (facing left, toward the turkey).
        ctx.fillStyle = '#e67e22';
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-24, -8, 11, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-34, -6);
        ctx.lineTo(-44, -2);
        ctx.lineTo(-33, 1);
        ctx.fill();
        // Ears.
        ctx.beginPath();
        ctx.moveTo(-30, -14);
        ctx.lineTo(-27, -24);
        ctx.lineTo(-22, -15);
        ctx.moveTo(-20, -15);
        ctx.lineTo(-15, -24);
        ctx.lineTo(-12, -14);
        ctx.fill();
        // Eye and legs.
        ctx.fillStyle = '#1c1c1c';
        ctx.beginPath();
        ctx.arc(-27, -9, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ba4a00';
        const leg = Math.sin(world.time * 16 + h.phase) * 6;
        ctx.fillRect(-16 + leg, 8, 5, 10);
        ctx.fillRect(10 - leg, 8, 5, 10);
        ctx.restore();
      } else if (h.kind === 'oven') {
        ctx.save();
        ctx.translate(h.x, GROUND_Y);
        // Oven body (pale enamel so it reads against the dark counters).
        ctx.fillStyle = '#7d8b99';
        ctx.fillRect(-4, -86, 58, 86);
        ctx.fillStyle = '#232c35';
        ctx.fillRect(2, -78, 46, 44);
        // Door: shut (idle) or open with flame.
        if (h.state === 'flame') {
          ctx.fillStyle = '#ff7b54';
          ctx.fillRect(4, -74, 42, 38);
          const fl = Math.sin(world.time * 22 + h.phase) * 5;
          // Flame jets out of the door and licks upward: duck under it or
          // jump clear before it opens.
          ctx.fillStyle = '#ff7b54';
          ctx.beginPath();
          ctx.moveTo(2, -30);
          ctx.quadraticCurveTo(-6, -70 + fl, 10, -96 + fl);
          ctx.quadraticCurveTo(20, -70, 26, -104 - fl);
          ctx.quadraticCurveTo(36, -72, 48, -92 + fl);
          ctx.quadraticCurveTo(54, -60, 48, -30);
          ctx.fill();
          ctx.fillStyle = '#ffd23f';
          ctx.beginPath();
          ctx.moveTo(10, -32);
          ctx.quadraticCurveTo(14, -64 - fl, 24, -78 + fl);
          ctx.quadraticCurveTo(34, -62, 40, -32);
          ctx.fill();
          ctx.fillStyle = '#fff3b0';
          ctx.beginPath();
          ctx.moveTo(17, -34);
          ctx.quadraticCurveTo(22, -56 + fl, 27, -64 - fl);
          ctx.quadraticCurveTo(32, -54, 34, -34);
          ctx.fill();
        } else {
          ctx.fillStyle = '#4a5866';
          ctx.fillRect(4, -74, 42, 38);
          ctx.fillStyle = '#ffb347';
          ctx.beginPath();
          ctx.arc(25, -55, 5 + Math.sin(world.time * 6 + h.phase) * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        // Knobs.
        ctx.fillStyle = '#9fb2c1';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(12 + i * 14, -24, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  drawTurkey(world) {
    const ctx = this.ctx;
    const t = world.turkey;
    if (world.invulnerable > 0 && Math.floor(world.time * 14) % 2 === 0) return; // hurt blink
    const duck = t.ducking && t.grounded;
    const bodyY = t.y - (duck ? 22 : 30);
    ctx.save();
    ctx.translate(TURKEY_X, bodyY);
    // Tail feathers (fan behind).
    const fan = duck ? 0.5 : 1;
    for (let i = 0; i < COLORS.turkeyTail.length; i++) {
      const a = (-0.9 + i * 0.45) * fan - 0.4;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = COLORS.turkeyTail[i];
      ctx.beginPath();
      ctx.ellipse(-30, 0, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e08a1e';
    ctx.lineWidth = 4;
    const legSwing = t.grounded ? Math.sin(t.runPhase * 2.2) * 10 : 4;
    ctx.beginPath();
    ctx.moveTo(-6, 16);
    ctx.lineTo(-6 + legSwing, 30);
    ctx.moveTo(8, 16);
    ctx.lineTo(8 - legSwing, 30);
    ctx.stroke();
    // Body.
    ctx.fillStyle = COLORS.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, 0, 30, duck ? 17 : 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing (flaps in the air).
    const flap = t.grounded ? Math.sin(t.runPhase * 2.2) * 0.25 : Math.sin(world.time * 26) * 0.7 - 0.3;
    ctx.save();
    ctx.translate(-4, -4);
    ctx.rotate(flap);
    ctx.fillStyle = COLORS.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(-10, 4, 18, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Neck and head.
    const headX = duck ? 26 : 24;
    const headY = duck ? -6 : -22;
    ctx.strokeStyle = COLORS.turkeyBody;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(18, -6);
    ctx.lineTo(headX, headY + 6);
    ctx.stroke();
    ctx.fillStyle = COLORS.turkeyBody;
    ctx.beginPath();
    ctx.arc(headX, headY, 10, 0, Math.PI * 2);
    ctx.fill();
    // Beak and wattle.
    ctx.fillStyle = COLORS.beak;
    ctx.beginPath();
    ctx.moveTo(headX + 8, headY - 2);
    ctx.lineTo(headX + 18, headY + 1);
    ctx.lineTo(headX + 8, headY + 4);
    ctx.fill();
    ctx.fillStyle = COLORS.wattle;
    ctx.beginPath();
    ctx.ellipse(headX + 5, headY + 9, 3.5, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye (blinks; wide when the farmer is close).
    ctx.fillStyle = '#1c1c1c';
    if (t.blink) {
      ctx.fillRect(headX + 1, headY - 3, 6, 2);
    } else {
      ctx.beginPath();
      ctx.arc(headX + 4, headY - 2, world.farmer.danger > 0.72 ? 3.4 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Dash speed lines.
    if (world.dashTimer > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const y = bodyY - 18 + i * 12;
        const x = TURKEY_X - 60 - Math.random() * 50;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 34, y);
        ctx.stroke();
      }
    }
  }

  drawFarmer(world) {
    const ctx = this.ctx;
    const f = world.farmer;
    const x = TURKEY_X - 40 - f.gap;
    if (x < -80) return;
    const run = Math.sin(f.runPhase * 2.4);
    ctx.save();
    ctx.translate(x, GROUND_Y);
    // Legs.
    ctx.strokeStyle = COLORS.farmerPants;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -38);
    ctx.lineTo(run * 16, 0);
    ctx.moveTo(0, -38);
    ctx.lineTo(-run * 16, 0);
    ctx.stroke();
    // Boots.
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(run * 16 - 4, -5, 14, 5);
    ctx.fillRect(-run * 16 - 4, -5, 14, 5);
    // Torso (checked shirt, simplified).
    ctx.fillStyle = COLORS.farmerShirt;
    ctx.fillRect(-11, -78, 24, 42);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-11, -66, 24, 4);
    ctx.fillRect(-11, -54, 24, 4);
    ctx.fillRect(-3, -78, 4, 42);
    // Arms: one pumping, one reaching for the turkey.
    ctx.strokeStyle = COLORS.farmerShirt;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-8, -72);
    ctx.lineTo(-8 - run * 12, -48);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, -72);
    ctx.lineTo(34, -58 + Math.sin(f.runPhase * 2.4) * 3);
    ctx.stroke();
    ctx.fillStyle = COLORS.farmerSkin;
    ctx.beginPath();
    ctx.arc(36, -58 + Math.sin(f.runPhase * 2.4) * 3, 5, 0, Math.PI * 2);
    ctx.fill();
    // Head and hat.
    ctx.fillStyle = COLORS.farmerSkin;
    ctx.beginPath();
    ctx.arc(2, -88, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.farmerHat;
    ctx.fillRect(-14, -96, 32, 5);
    ctx.fillRect(-7, -106, 18, 11);
    // Determined face.
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(7, -89, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -80);
    ctx.lineTo(10, -80);
    ctx.stroke();
    ctx.restore();

    // Shout bubble.
    if (f.shoutTimer > 0) {
      ctx.font = 'bold 15px system-ui, sans-serif';
      const w = ctx.measureText(f.shoutText).width + 18;
      const bx = Math.max(6, x - w / 2);
      ctx.fillStyle = COLORS.paper;
      roundRect(ctx, bx, GROUND_Y - 150, w, 26, 8);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 4, GROUND_Y - 124);
      ctx.lineTo(x + 8, GROUND_Y - 124);
      ctx.lineTo(x + 2, GROUND_Y - 112);
      ctx.fill();
      ctx.fillStyle = COLORS.ink;
      ctx.textAlign = 'center';
      ctx.fillText(f.shoutText, bx + w / 2, GROUND_Y - 132);
      ctx.textAlign = 'left';
    }
  }

  drawParticles(world) {
    const ctx = this.ctx;
    for (const p of world.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  // ---------- HUD and screens ----------

  drawHud(world) {
    const ctx = this.ctx;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(43,22,8,0.55)';
    roundRect(ctx, 12, 10, 330, 40, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.paper;
    ctx.fillText(`Score ${Math.floor(world.score)}`, 24, 37);
    ctx.fillText(`🌽 ${world.cornEaten}`, 196, 37);
    ctx.fillText(`${Math.floor(world.totalDistance)} m`, 262, 37);

    // Hearts.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < world.hearts ? COLORS.heart : COLORS.heartEmpty;
      drawHeart(ctx, VIEW_W - 34 - i * 30, 30, 11);
    }

    // Stage progress.
    const st = world.stage;
    ctx.fillStyle = 'rgba(43,22,8,0.55)';
    roundRect(ctx, 12, 58, 330, 22, 8);
    ctx.fill();
    ctx.fillStyle = st.accent;
    const pw = Math.min(1, world.distance / st.lengthMeters) * 318;
    roundRect(ctx, 18, 64, Math.max(6, pw), 10, 5);
    ctx.fill();
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillStyle = COLORS.paper;
    ctx.fillText(st.name, 18, 96);

    // Farmer gap meter.
    const danger = world.farmer.danger;
    ctx.fillStyle = 'rgba(43,22,8,0.55)';
    roundRect(ctx, VIEW_W - 212, 58, 200, 22, 8);
    ctx.fill();
    ctx.fillStyle = danger > 0.72 ? '#e74c3c' : danger > 0.45 ? '#f39c12' : '#7fb069';
    roundRect(ctx, VIEW_W - 206, 64, Math.max(6, (1 - danger) * 188), 10, 5);
    ctx.fill();
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.fillStyle = COLORS.paper;
    ctx.fillText(danger > 0.72 ? 'FARMER IS ON YOU!' : 'Farmer Bram', VIEW_W - 206, 96);

    // Corn energy.
    if (world.dashTimer > 0) {
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillStyle = '#ffd23f';
      ctx.fillText('DASHING!', 18, 122);
    } else if (world.energy > 0) {
      ctx.fillStyle = 'rgba(43,22,8,0.55)';
      roundRect(ctx, 12, 104, 150, 14, 6);
      ctx.fill();
      ctx.fillStyle = '#ffd23f';
      roundRect(ctx, 16, 108, world.energy * 142, 6, 3);
      ctx.fill();
    }
  }

  drawMessage(world) {
    const ctx = this.ctx;
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(43,22,8,0.6)';
    const w = ctx.measureText(world.message).width + 40;
    roundRect(ctx, (VIEW_W - w) / 2, 128, w, 44, 12);
    ctx.fill();
    ctx.fillStyle = COLORS.paper;
    ctx.fillText(world.message, VIEW_W / 2, 160);
    ctx.textAlign = 'left';
  }

  drawTitle(world, best) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(43,22,8,0.45)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText('GOBBLE DASH', VIEW_W / 2, 128);
    ctx.fillStyle = COLORS.paper;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('The Great Thanksgiving Escape', VIEW_W / 2, 166);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('You are Gobbles the turkey. Tomorrow is Thanksgiving.', VIEW_W / 2, 212);
    ctx.fillText('Outrun Farmer Bram through the farmyard, the cornfield and the kitchen —', VIEW_W / 2, 238);
    ctx.fillText('dodge the carving knives, oven flames and foxes, eat corn, reach the forest gate!', VIEW_W / 2, 264);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('SPACE / ↑ / TAP — jump (again mid-air to flap)    ↓ — duck', VIEW_W / 2, 318);
    ctx.fillText('P — pause    M — mute    R — restart', VIEW_W / 2, 348);
    ctx.fillStyle = COLORS.paper;
    ctx.font = 'bold 26px system-ui, sans-serif';
    if (Math.floor(world.time * 2) % 2 === 0) {
      ctx.fillText('Press SPACE or tap to run!', VIEW_W / 2, 408);
    }
    if (best > 0) {
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(`Best score: ${best}`, VIEW_W / 2, 446);
    }
    ctx.textAlign = 'left';
  }

  drawPaused() {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(43,22,8,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.paper;
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText('PAUSED', VIEW_W / 2, 250);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Press P to keep running', VIEW_W / 2, 288);
    ctx.textAlign = 'left';
  }

  drawEnd(world, best, escaped) {
    const ctx = this.ctx;
    ctx.fillStyle = escaped ? 'rgba(46,74,34,0.55)' : 'rgba(43,22,8,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#b8e986' : '#ff9e64';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', VIEW_W / 2, 170);
    ctx.fillStyle = COLORS.paper;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(
      escaped
        ? 'Gobbles reached the forest. No turkey on the table this year!'
        : 'Farmer Bram got his Thanksgiving turkey… this time.',
      VIEW_W / 2, 214,
    );
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText(`Score ${Math.floor(world.score)}`, VIEW_W / 2, 272);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(
      `Distance ${Math.floor(world.totalDistance)} m · Corn eaten ${world.cornEaten} · Reached ${world.stage.name}`,
      VIEW_W / 2, 304,
    );
    if (best > 0) ctx.fillText(`Best score: ${best}`, VIEW_W / 2, 334);
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = '#ffd23f';
    if (Math.floor(world.time * 2) % 2 === 0) {
      ctx.fillText('Press R or tap to run again', VIEW_W / 2, 396);
    }
    ctx.textAlign = 'left';
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHeart(ctx, x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.3, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.3, y - s * 0.1, x, y + s * 0.9);
  ctx.fill();
}
