// Gobble Dash — sound: every effect and the little banjo-ish music loop are
// synthesized with WebAudio. No audio files, no network. The context is
// created lazily on the first user gesture, as browsers require.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.noteIndex = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, { type = 'square', vol = 0.18, slideTo = null, delay = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, { vol = 0.12, delay = 0 } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  jump() { this.tone(320, 0.14, { type: 'square', slideTo: 640 }); }
  flap() { this.noise(0.09, { vol: 0.08 }); this.tone(420, 0.1, { slideTo: 700, vol: 0.1 }); }
  land() { this.noise(0.05, { vol: 0.05 }); }
  corn() { this.tone(880, 0.08, { type: 'triangle', vol: 0.22 }); this.tone(1320, 0.12, { type: 'triangle', vol: 0.18, delay: 0.05 }); }
  goldenCorn() { [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.12, { type: 'triangle', vol: 0.2, delay: i * 0.06 })); }
  gobble() {
    for (let i = 0; i < 3; i++) this.tone(180 + i * 30, 0.09, { type: 'sawtooth', vol: 0.12, slideTo: 120, delay: i * 0.09 });
  }
  hurt() { this.tone(220, 0.25, { type: 'sawtooth', vol: 0.2, slideTo: 70 }); this.noise(0.15, { vol: 0.1 }); }
  knifeWarn() { this.tone(1560, 0.07, { type: 'sine', vol: 0.12 }); }
  knifeFall() { this.tone(1400, 0.16, { type: 'sine', vol: 0.1, slideTo: 300 }); }
  splash() { this.noise(0.2, { vol: 0.14 }); }
  oven() { this.noise(0.3, { vol: 0.1 }); this.tone(90, 0.3, { type: 'sawtooth', vol: 0.08, slideTo: 60 }); }
  stageClear() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, { type: 'triangle', vol: 0.2, delay: i * 0.1 })); }
  caught() { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: 0.2, delay: i * 0.14 })); }
  escaped() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, { type: 'triangle', vol: 0.2, delay: i * 0.11 })); }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    // A cheerful four-bar loop in C major, plucked triangle notes.
    const melody = [523, 659, 784, 659, 587, 659, 784, 880, 784, 659, 587, 523, 440, 523, 587, 659];
    this.musicTimer = window.setInterval(() => {
      if (this.muted) return;
      const f = melody[this.noteIndex % melody.length];
      this.tone(f, 0.16, { type: 'triangle', vol: 0.055 });
      if (this.noteIndex % 4 === 0) this.tone(f / 2, 0.3, { type: 'sine', vol: 0.07 });
      this.noteIndex++;
    }, 190);
  }

  stopMusic() {
    if (this.musicTimer) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
  }
}
