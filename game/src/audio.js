// audio.js — original WebAudio synth sound effects for Gobble Run.
// No audio files are loaded; every sound is synthesized live with
// oscillators and noise buffers, so the game stays fully offline.

export class GobbleAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch (e) {
      this.ctx = null;
    }
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noiseBurst(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass || 1200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.15, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t0);
  }

  gobble() {
    // The turkey's signature two-note gobble: a fast wobbling cluck.
    if (!this.ctx || this.muted) return;
    const base = 320;
    for (let i = 0; i < 4; i++) {
      const t0 = this.ctx.currentTime + i * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(base + (i % 2) * 90, t0);
      osc.frequency.exponentialRampToValueAtTime(base - 60, t0 + 0.07);
      gain.gain.setValueAtTime(0.07, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.09);
    }
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.1, 560);
  }

  dash() {
    this.noiseBurst(0.18, 0.1, 2400);
    this.tone(180, 0.18, 'sawtooth', 0.06, 420);
  }

  corn() {
    this.tone(880, 0.09, 'triangle', 0.12);
    this.tone(1320, 0.12, 'triangle', 0.1);
  }

  hide() {
    this.tone(220, 0.2, 'sine', 0.08, 160);
  }

  spotted() {
    // Farmer's alarm: two sharp "HEY!" blasts.
    this.tone(520, 0.12, 'square', 0.1);
    this.tone(660, 0.18, 'square', 0.1);
  }

  hit() {
    this.noiseBurst(0.25, 0.2, 700);
    this.tone(140, 0.3, 'sawtooth', 0.12, 60);
  }

  caught() {
    this.tone(392, 0.25, 'square', 0.1);
    this.tone(311, 0.25, 'square', 0.1);
    this.tone(233, 0.5, 'square', 0.12);
  }

  escaped() {
    // Little victory arpeggio.
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => {
      if (!this.ctx) return;
      const t0 = this.ctx.currentTime + i * 0.13;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n, t0);
      gain.gain.setValueAtTime(0.12, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.32);
    });
  }

  tick() {
    this.tone(1200, 0.05, 'sine', 0.05);
  }
}
