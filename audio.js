'use strict';

window.AudioEngine = {
  ctx: null,
  musicGain: null,
  sfxGain: null,
  sfxMuted: false,
  musicMuted: false,
  musicStarted: false,
  musicTimer: null,
  musicStep: 0,

  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.035;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.35;
      this.sfxGain.connect(this.ctx.destination);
    } catch (e) {
      this.ctx = null;
    }
  },

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },

  now() { return this.ctx ? this.ctx.currentTime : 0; },

  haptic(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 15);
    } catch (e) {}
  },

  tone(freq, dur, type, gainVal, dest, startAt) {
    if (!this.ctx) return;
    const t0 = startAt || this.now();
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.2, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  freqSweep(f1, f2, dur, type, gainVal, dest, startAt) {
    if (!this.ctx) return;
    const t0 = startAt || this.now();
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type || 'sawtooth';
    osc.frequency.setValueAtTime(f1, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, f2), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.2, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(dest || this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  noise(dur, gainVal, dest, startAt, filterFreq, filterType, highpass) {
    if (!this.ctx) return;
    const t0 = startAt || this.now();
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    f.type = highpass ? 'highpass' : (filterType || 'lowpass');
    f.frequency.value = filterFreq || 1800;
    g.gain.setValueAtTime(gainVal || 0.15, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || this.sfxGain);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  },

  startMusic() {
    if (this.musicStarted || this.musicMuted) return;
    this.init();
    if (!this.ctx) return;
    this.musicStarted = true;
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const pattern = [0, 2, 4, 2, 3, 5, 4, 2, 1, 3, 5, 3, 4, 6, 5, 3];
    const stepDur = 0.42;
    const tick = () => {
      if (this.musicMuted || !this.ctx) return;
      const idx = pattern[this.musicStep % pattern.length];
      const freq = scale[idx];
      const t = this.now();
      this.tone(freq, 0.9, 'triangle', 0.8, this.musicGain, t);
      if (this.musicStep % 4 === 0) this.tone(freq / 2, 1.4, 'sine', 0.55, this.musicGain, t);
      this.musicStep++;
    };
    tick();
    this.musicTimer = setInterval(tick, stepDur * 1000);
  },

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicStarted = false;
  },

  playClick() {
    if (this.sfxMuted) return;
    this.resume();
    this.tone(660, 0.06, 'sine', 0.22);
    this.tone(440, 0.05, 'triangle', 0.12);
  },

  playPlant() {
    if (this.sfxMuted) return;
    this.resume();
    this.tone(180, 0.12, 'sine', 0.25);
    this.noise(0.08, 0.12, this.sfxGain, undefined, 800);
    this.tone(320, 0.08, 'triangle', 0.1, undefined, this.now() + 0.03);
  },

  playWater() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    for (let i = 0; i < 4; i++) this.tone(880 + i * 120, 0.1, 'sine', 0.14, undefined, base + i * 0.05);
    this.noise(0.2, 0.06, this.sfxGain, base, 3000);
  },

  playCoin() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    this.tone(987.77, 0.1, 'square', 0.12, undefined, base);
    this.tone(1318.51, 0.14, 'square', 0.14, undefined, base + 0.07);
    this.tone(1760, 0.2, 'sine', 0.15, undefined, base + 0.14);
  },

  playBuy() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    this.tone(523.25, 0.09, 'triangle', 0.2, undefined, base);
    this.tone(659.25, 0.09, 'triangle', 0.2, undefined, base + 0.08);
    this.tone(783.99, 0.16, 'triangle', 0.22, undefined, base + 0.16);
    this.noise(0.06, 0.08, this.sfxGain, base + 0.16, 4000);
  },

  playCorrect() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.22, undefined, base + i * 0.06));
    this.tone(1567.98, 0.4, 'triangle', 0.12, undefined, base + 0.24);
  },

  playWrong() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    this.tone(196, 0.3, 'sine', 0.24, undefined, base);
    this.tone(146.83, 0.38, 'sine', 0.22, undefined, base + 0.1);
    this.noise(0.16, 0.08, this.sfxGain, base, 400);
  },

  playBuzzer() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    this.tone(165, 0.09, 'sine', 0.07, undefined, base);
    this.tone(135, 0.11, 'sine', 0.07, undefined, base + 0.11);
  },

  playGoldenRain() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    const notes = [1046.5, 1318.51, 1567.98, 2093, 2637.02, 3135.96];
    notes.forEach((f, i) => this.tone(f, 0.5, 'sine', 0.16, undefined, base + i * 0.06));
  },

  playCrow() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    const caw = (startOffset) => {
      const t = base + startOffset;
      this.freqSweep(820, 340, 0.22, 'sawtooth', 0.32, undefined, t);
      this.freqSweep(700, 280, 0.18, 'square', 0.18, undefined, t + 0.02);
      this.noise(0.12, 0.14, this.sfxGain, t, 2800);
    };
    caw(0);
    caw(0.3);
    this.noise(0.35, 0.08, this.sfxGain, base, 1800);
  },

  playGhost() {
    if (this.sfxMuted) return;
    this.resume();
    if (!this.ctx) return;
    const base = this.now();
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const trem = this.ctx.createOscillator();
    const tremGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, base);
    osc.frequency.exponentialRampToValueAtTime(780, base + 0.18);
    osc.frequency.exponentialRampToValueAtTime(420, base + 0.38);
    osc.frequency.exponentialRampToValueAtTime(680, base + 0.55);
    osc.frequency.exponentialRampToValueAtTime(320, base + 0.65);
    g.gain.setValueAtTime(0.0001, base);
    g.gain.linearRampToValueAtTime(0.12, base + 0.06);
    g.gain.linearRampToValueAtTime(0.1, base + 0.5);
    g.gain.exponentialRampToValueAtTime(0.0001, base + 0.65);
    trem.type = 'sine';
    trem.frequency.value = 8;
    tremGain.gain.value = 0.03;
    trem.connect(tremGain);
    tremGain.connect(g.gain);
    osc.connect(g);
    g.connect(this.sfxGain);
    trem.start(base);
    osc.start(base);
    osc.stop(base + 0.7);
    trem.stop(base + 0.7);
  },

  playChickenPanic() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    for (let i = 0; i < 5; i++) {
      const t = base + i * 0.09;
      this.freqSweep(900, 1400, 0.07, 'square', 0.14, undefined, t);
      this.freqSweep(1400, 700, 0.07, 'sawtooth', 0.1, undefined, t + 0.03);
    }
    this.noise(0.25, 0.08, this.sfxGain, base, 2400);
  },

  playPopUp() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    this.tone(523.25, 0.12, 'sine', 0.22, undefined, base);
    this.tone(783.99, 0.14, 'sine', 0.22, undefined, base + 0.08);
    this.tone(1046.5, 0.22, 'triangle', 0.2, undefined, base + 0.16);
    this.tone(1318.51, 0.28, 'sine', 0.14, undefined, base + 0.24);
  },

  playHooray() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((f, i) => this.tone(f, 0.4, 'triangle', 0.24, undefined, base + i * 0.1));
    this.tone(1567.98, 0.7, 'sine', 0.2, undefined, base + 0.5);
    this.noise(0.3, 0.06, this.sfxGain, base + 0.5, 5000);
  },

  playRefreshOrders() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    const notes = [659.25, 783.99, 987.77, 1174.66, 1396.91];
    notes.forEach((f, i) => this.tone(f, 0.22, 'sine', 0.18, undefined, base + i * 0.05));
    this.noise(0.35, 0.06, this.sfxGain, base + 0.15, 5000, 'highpass', true);
  },

  playMeow() {
    if (this.sfxMuted) return;
    this.resume();
    if (!this.ctx) return;
    const t0 = this.now();
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 4.5;
    filter.frequency.setValueAtTime(550, t0);
    filter.frequency.exponentialRampToValueAtTime(1350, t0 + 0.22);
    filter.frequency.exponentialRampToValueAtTime(480, t0 + 0.55);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, t0);
    osc.frequency.exponentialRampToValueAtTime(680, t0 + 0.22);
    osc.frequency.exponentialRampToValueAtTime(290, t0 + 0.55);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.16, t0 + 0.08);
    g.gain.linearRampToValueAtTime(0.16, t0 + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    osc.start(t0);
    osc.stop(t0 + 0.6);
  },

  playStrawRustle() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    for (let i = 0; i < 3; i++) {
      const t = base + i * 0.09;
      this.noise(0.15, 0.09, this.sfxGain, t, 2400, 'bandpass');
      this.noise(0.1, 0.05, this.sfxGain, t + 0.03, 3200, 'bandpass');
    }
    this.tone(880, 0.14, 'triangle', 0.08, undefined, base + 0.28);
    this.tone(1046.5, 0.18, 'triangle', 0.07, undefined, base + 0.4);
  },

  playCoffeePour() {
    if (this.sfxMuted) return;
    this.resume();
    if (!this.ctx) return;
    const t0 = this.now();
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.55));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(700, t0);
    f.frequency.linearRampToValueAtTime(1100, t0 + 0.35);
    f.frequency.linearRampToValueAtTime(650, t0 + 0.55);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.11, t0 + 0.08);
    g.gain.linearRampToValueAtTime(0.09, t0 + 0.45);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.55);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t0);
    src.stop(t0 + 0.6);
    this.tone(880, 0.12, 'sine', 0.1, undefined, t0 + 0.55);
    this.tone(1320, 0.14, 'sine', 0.08, undefined, t0 + 0.62);
  },

  playRepair() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    const hit = (offset) => {
      const t = base + offset;
      this.noise(0.08, 0.14, this.sfxGain, t, 900);
      this.tone(140, 0.1, 'sine', 0.18, undefined, t);
    };
    hit(0);
    hit(0.18);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, 0.45, 'triangle', 0.22, undefined, base + 0.36 + i * 0.06);
    });
    this.noise(0.3, 0.06, this.sfxGain, base + 0.36, 5000);
  },

  playRareVictory() {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093];
    notes.forEach((f, i) => this.tone(f, 0.35, 'sine', 0.18, undefined, base + i * 0.055));
    this.tone(2637.02, 0.6, 'sine', 0.14, undefined, base + 0.4);
    this.noise(0.5, 0.06, this.sfxGain, base + 0.35, 6000, 'highpass', true);
  },

  playDecorSound(id) {
    if (this.sfxMuted) return;
    this.resume();
    const base = this.now();
    if (id === 'salt_circle') {
      for (let i = 0; i < 6; i++) {
        this.noise(0.05, 0.14, this.sfxGain, base + i * 0.045, 4500, 'highpass', true);
      }
      this.tone(174.61, 0.7, 'sine', 0.14, undefined, base);
      this.tone(261.63, 0.6, 'sine', 0.1, undefined, base + 0.08);
      this.tone(349.23, 0.5, 'triangle', 0.08, undefined, base + 0.16);
    } else if (id === 'tarot_table') {
      [1046.5, 1318.51, 1567.98, 2093].forEach((f, i) => this.tone(f, 0.35, 'sine', 0.15, undefined, base + i * 0.07));
    } else if (id === 'aphelia') {
      this.playMeow();
    } else if (id === 'scarecrow') {
      this.playStrawRustle();
    } else if (id === 'coffee_corner') {
      this.playCoffeePour();
    } else if (id === 'hen') {
      this.tone(660, 0.12, 'square', 0.16, undefined, base);
      this.tone(880, 0.16, 'square', 0.14, undefined, base + 0.1);
      this.tone(740, 0.2, 'triangle', 0.1, undefined, base + 0.22);
    } else {
      this.tone(660, 0.12, 'sine', 0.16);
    }
  }
};