// Gobble Dash — input: keyboard, mouse and touch, normalised into the small
// set of actions the game understands. Presses are edge-triggered and queued
// so a tap between frames is never lost.

export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.duckHeld = false;
    this.anyQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.restartQueued = false;
    this.keys = new Set();

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      if (k === ' ' || k === 'arrowup' || k === 'w') {
        this.jumpQueued = true;
        e.preventDefault();
      } else if (k === 'arrowdown' || k === 's') {
        this.duckHeld = true;
        e.preventDefault();
      } else if (k === 'p' || k === 'escape') {
        this.pauseQueued = true;
      } else if (k === 'm') {
        this.muteQueued = true;
      } else if (k === 'r') {
        this.restartQueued = true;
      } else if (k === 'enter') {
        this.anyQueued = true;
      }
      if (k !== ' ') this.anyQueued = true;
    });

    window.addEventListener('keyup', (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      if (k === 'arrowdown' || k === 's') this.duckHeld = false;
    });

    const press = (x, y) => {
      this.anyQueued = true;
      // A press on the lower third of the screen ducks; anywhere else jumps.
      if (y > canvas.clientHeight * 0.68) this.duckHeld = true;
      else this.jumpQueued = true;
    };
    const release = () => { this.duckHeld = false; };

    canvas.addEventListener('pointerdown', (e) => press(e.clientX, e.clientY));
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', release);
  }

  // Consume the one-shot actions for this frame.
  take() {
    const out = {
      jump: this.jumpQueued,
      any: this.anyQueued,
      pause: this.pauseQueued,
      mute: this.muteQueued,
      restart: this.restartQueued,
      duck: this.duckHeld,
    };
    this.jumpQueued = false;
    this.anyQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.restartQueued = false;
    return out;
  }
}
