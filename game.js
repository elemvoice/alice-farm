'use strict';

const SAVE_KEY = 'alisaFarm_v16';

// ============================================================
// AUDIO ENGINE
// ============================================================
const AudioEngine = {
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

// ============================================================
// ITEM META
// ============================================================
const ITEM_META = {
  scarecrow: { name: 'Very Scary Scarecrow', type: 'decor' },
  salt_circle: { name: 'Salt Circle', type: 'decor' },
  tarot_table: { name: 'Crystal & Tarot Table', icon: '🔮', type: 'decor' },
  aphelia: { name: 'Aphelia', icon: '🐈‍⬛', type: 'decor' },
  coffee_corner: { name: 'Aesthetic Coffee Corner', type: 'decor' },
  hen: { name: "Lil' Hen", icon: '🐔', type: 'hen' },
  flower_lavender: { name: 'Lavender Bush', icon: '🪻', type: 'flower' },
  flower_sunflower: { name: 'Sunny Sunflower', icon: '🌻', type: 'flower' },
  flower_tulip: { name: 'Pink Tulip', icon: '🌷', type: 'flower' }
};

function itemName(id) {
  return ITEM_META[id] ? ITEM_META[id].name : String(id).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
function itemIcon(id) {
  return ITEM_META[id] && ITEM_META[id].icon ? ITEM_META[id].icon : '';
}

const SCARECROW_SVG = '<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">' +
  '<rect x="19" y="22" width="2" height="16" fill="#8b5a2b"/>' +
  '<rect x="8" y="22" width="24" height="2" fill="#a17a56"/>' +
  '<path d="M8 22 L4 24 L8 25 Z" fill="#e8c170"/>' +
  '<path d="M32 22 L36 24 L32 25 Z" fill="#e8c170"/>' +
  '<circle cx="20" cy="17" r="5" fill="#f5d0a0" stroke="#c9a227" stroke-width="0.6"/>' +
  '<circle cx="18" cy="16" r="0.7" fill="#3e2f23"/>' +
  '<circle cx="22" cy="16" r="0.7" fill="#3e2f23"/>' +
  '<path d="M18 19 Q20 20.5 22 19" stroke="#a0472a" stroke-width="0.6" fill="none"/>' +
  '<path d="M10 24 L30 24 L28 32 L12 32 Z" fill="#c85c3c"/>' +
  '<path d="M16 24 L16 32 M20 24 L20 32 M24 24 L24 32" stroke="#8f3a22" stroke-width="0.4"/>' +
  '<rect x="11" y="12" width="18" height="3" rx="1" fill="#e8c170" stroke="#b8894a" stroke-width="0.4"/>' +
  '<ellipse cx="20" cy="10.5" rx="7" ry="3" fill="#e8c170" stroke="#b8894a" stroke-width="0.5"/>' +
  '</svg>';

const SALT_CIRCLE_SVG = '<svg viewBox="0 0 40 40" class="salt-circle-svg" aria-hidden="true">' +
  '<circle cx="20" cy="20" r="17" fill="rgba(255,255,255,0.7)" stroke="#e0f0ff" stroke-width="2" stroke-dasharray="3 2"/>' +
  '<circle cx="20" cy="20" r="13" fill="none" stroke="#c8e6ff" stroke-width="1" stroke-dasharray="2 3"/>' +
  '<circle cx="20" cy="20" r="9" fill="none" stroke="#a8d8f0" stroke-width="1"/>' +
  '<path d="M20 6 L23 14 L31 14 L25 19 L27 27 L20 22 L13 27 L15 19 L9 14 L17 14 Z" fill="rgba(220,240,255,0.75)"/>' +
  '</svg>';

const COFFEE_CORNER_SVG = '<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">' +
  '<rect x="6" y="20" width="18" height="14" rx="2" fill="#8b5a2b" stroke="#4a2f1a" stroke-width="0.8"/>' +
  '<rect x="8" y="22" width="14" height="4" fill="#b07a3e"/>' +
  '<rect x="22" y="26" width="4" height="6" fill="#4a2f1a"/>' +
  '<ellipse cx="14" cy="18" rx="6" ry="2" fill="#e8b27a" stroke="#8b5a2b" stroke-width="0.5"/>' +
  '<circle cx="14" cy="16" r="2.5" fill="#fffdf7" stroke="#c98a12" stroke-width="0.4"/>' +
  '<rect x="26" y="24" width="9" height="7" rx="1" fill="#fffdf7" stroke="#8b5a2b" stroke-width="0.6"/>' +
  '<path d="M35 26 Q38 26 38 28 Q38 30 35 30" fill="none" stroke="#8b5a2b" stroke-width="0.6"/>' +
  '<path d="M28 27 Q30 27 32 27" stroke="#8b5a2b" stroke-width="0.4" fill="none"/>' +
  '<path d="M10 6 Q12 2 14 6 Q16 2 18 6" stroke="#e0e0e0" stroke-width="0.7" fill="none" opacity="0.8"/>' +
  '</svg>';

function renderItemGraphic(id) {
  if (id === 'scarecrow') return SCARECROW_SVG;
  if (id === 'salt_circle') return SALT_CIRCLE_SVG;
  if (id === 'coffee_corner') return COFFEE_CORNER_SVG;
  return itemIcon(id) || '📦';
}

// ============================================================
// CROPS
// ============================================================
const CROP_DATA = {
  radish: { name: 'Radish', emoji: '🌶️', seedCost: 5, waters: 1, sellPrice: 8, level: 1 },
  carrot: { name: 'Carrot', emoji: '🥕', seedCost: 12, waters: 2, sellPrice: 20, level: 1 },
  wheat: { name: 'Golden Wheat', emoji: '🌾', seedCost: 20, waters: 3, sellPrice: 35, level: 2 }
};

const BED_PRICES = [0, 0, 50, 90, 140, 200, 280, 380];
const HEN_SLOT_PRICES = [150, 250, 400];

// ============================================================
// MASTERY
// ============================================================
function getStarsEarned(pts) {
  if (pts >= 500) return 3;
  if (pts >= 250) return 2;
  if (pts >= 100) return 1;
  return 0;
}

function getMasteryTier(pts) {
  if (pts >= 500) return { current: 3, progress: 100, tierIndex: 2 };
  if (pts >= 250) return { current: 2, progress: Math.round(((pts - 250) / 250) * 100), tierIndex: 1 };
  if (pts >= 100) return { current: 1, progress: Math.round(((pts - 100) / 150) * 100), tierIndex: 0 };
  return { current: 0, progress: Math.round((pts / 100) * 100), tierIndex: -1 };
}

function getEggTierBonus() {
  const pts = state.masteryPoints[2] || 0;
  if (pts >= 500) return 5;
  if (pts >= 250) return 3;
  if (pts >= 100) return 2;
  return 0;
}

// ============================================================
// STATE
// ============================================================
function makeDefaultBeds() {
  const beds = [];
  for (let i = 0; i < 8; i++) beds.push({ unlocked: i < 2, crop: null, watersDone: 0, ripe: false });
  return beds;
}

function makeDefaultInventory() {
  return {
    scarecrow: 0, salt_circle: 0, tarot_table: 0, aphelia: 0, coffee_corner: 0, hen: 0,
    flower_lavender: 0, flower_sunflower: 0, flower_tulip: 0
  };
}

const DEFAULT_STATE = {
  coins: 30,
  streak: 0,
  combo: 0,
  goldenRainActive: false,
  goldenRainLeft: 0,
  welcomeSeen: false,
  coopWelcomeSeen: false,
  poltergeistIntroSeen: false,
  masteryPoints: { 1: 0, 2: 0 },
  activeZone: 1,
  coopUnlocked: false,
  unlockedCount: 2,
  beds: makeDefaultBeds(),
  inventory: makeDefaultInventory(),
  placedDecor: [null, null, null, null, null],
  placedFlowers: [null, null, null, null, null, null, null, null],
  placedHens: [null, null, null, null],
  unlockedHenSlots: 1,
  seeds: { radish: 0, carrot: 0, wheat: 0 },
  crops: { radish: 0, carrot: 0, wheat: 0 },
  eggs: 0,
  apheliaCorrectCount: 0,
  apheliaPetReady: false,
  tarotLastFortune: 0,
  orders: [],
  lastRefreshTime: 0,
  refreshCooldownMs: 5 * 60 * 1000,
  activeCrowBed: null,
  activeEscapeHen: null,
  activeChickHen: null,
  chickStage: 0,
  poltergeistActive: false,
  cloverActive: false,
  firstHarvestDone: false,
  deck: { 1: [], 2: [] },
  letterDeck: [],
  activeLetter: null
};

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function mergeDefaults(saved) {
  const base = deepClone(DEFAULT_STATE);
  base.beds = makeDefaultBeds();
  base.inventory = makeDefaultInventory();
  base.placedFlowers = [null, null, null, null, null, null, null, null];
  base.placedHens = [null, null, null, null];
  base.masteryPoints = { 1: 0, 2: 0 };
  if (!saved || typeof saved !== 'object') return base;
  Object.keys(base).forEach((k) => {
    if (saved[k] === undefined) return;
    if (k === 'beds' && Array.isArray(saved.beds)) {
      for (let i = 0; i < 8; i++) if (saved.beds[i]) base.beds[i] = Object.assign(base.beds[i], saved.beds[i]);
    } else if (k === 'seeds' || k === 'crops') {
      base[k] = Object.assign(base[k], saved[k] || {});
    } else if (k === 'inventory') {
      base.inventory = Object.assign(base.inventory, saved.inventory || {});
    } else if (k === 'masteryPoints') {
      if (typeof saved.masteryPoints === 'number') {
        base.masteryPoints = { 1: saved.masteryPoints, 2: 0 };
      } else if (saved.masteryPoints && typeof saved.masteryPoints === 'object') {
        base.masteryPoints = {
          1: saved.masteryPoints[1] || 0,
          2: saved.masteryPoints[2] || 0
        };
      }
    } else if (k === 'deck') {
      base.deck = {
        1: Array.isArray(saved.deck && saved.deck[1]) ? saved.deck[1].slice() : [],
        2: Array.isArray(saved.deck && saved.deck[2]) ? saved.deck[2].slice() : []
      };
    } else if (k === 'placedHens' && Array.isArray(saved.placedHens)) {
      base.placedHens = saved.placedHens.length === 4 ? saved.placedHens.slice() : [null, null, null, null];
    } else if (k === 'placedDecor' && Array.isArray(saved.placedDecor)) {
      base.placedDecor = saved.placedDecor.length === 5 ? saved.placedDecor.slice() : [null, null, null, null, null];
    } else if (k === 'placedFlowers' && Array.isArray(saved.placedFlowers)) {
      base.placedFlowers = saved.placedFlowers.length === 8 ? saved.placedFlowers.slice() : [null, null, null, null, null, null, null, null];
    } else {
      base[k] = saved[k];
    }
  });
  return base;
}

let state = deepClone(DEFAULT_STATE);
state.beds = makeDefaultBeds();
state.inventory = makeDefaultInventory();
state.placedFlowers = [null, null, null, null, null, null, null, null];
state.placedHens = [null, null, null, null];
state.masteryPoints = { 1: 0, 2: 0 };

function saveState() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) state = mergeDefaults(JSON.parse(raw));
    else {
      state = deepClone(DEFAULT_STATE);
      state.beds = makeDefaultBeds();
      state.inventory = makeDefaultInventory();
      state.placedFlowers = [null, null, null, null, null, null, null, null];
      state.placedHens = [null, null, null, null];
      state.masteryPoints = { 1: 0, 2: 0 };
    }
  } catch (e) {
    state = deepClone(DEFAULT_STATE);
    state.beds = makeDefaultBeds();
    state.inventory = makeDefaultInventory();
    state.placedFlowers = [null, null, null, null, null, null, null, null];
    state.placedHens = [null, null, null, null];
    state.masteryPoints = { 1: 0, 2: 0 };
  }
  const validKeys = ['radish', 'carrot', 'wheat', 'egg'];
  if (!Array.isArray(state.orders)) {
    state.orders = [];
  } else {
    const bad = state.orders.some((o) => {
      if (!o || !Array.isArray(o.items) || o.items.length === 0) return true;
      return o.items.some((it) => !it || validKeys.indexOf(it.key) === -1);
    });
    if (bad) state.orders = [];
  }
}

// ============================================================
// SMART DECK
// ============================================================
function fisherYates(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawQuestion(level) {
  const db = window.QUESTIONS_DB || [];
  const pool = db.filter((q) => q.level === level);
  if (pool.length === 0) return null;
  if (!state.deck[level] || state.deck[level].length === 0) {
    state.deck[level] = fisherYates(pool.map((q) => q.id));
  }
  const qId = state.deck[level].shift();
  saveState();
  return pool.find((q) => q.id === qId) || pool[0];
}

function returnQuestionToBottom(q) {
  if (!q || q.level === undefined) return;
  const level = q.level;
  if (!state.deck[level]) state.deck[level] = [];
  state.deck[level].push(q.id);
  saveState();
}

function drawLetter() {
  const db = window.LETTERS_DB || [];
  if (db.length === 0) return null;
  if (!state.letterDeck || state.letterDeck.length === 0) {
    state.letterDeck = fisherYates(db.map((l, i) => (l.id !== undefined ? l.id : i)));
  }
  const lId = state.letterDeck.shift();
  saveState();
  return db.find((l, i) => (l.id !== undefined ? l.id : i) === lId) || db[0];
}

// ============================================================
// HELPERS
// ============================================================
function showToast(msg, type) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = 'toast' + (type ? ' ' + type : '');
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 2600);
}

function spawnFloatingEmoji(el, emoji) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const fx = document.createElement('div');
  fx.textContent = emoji;
  fx.style.position = 'fixed';
  fx.style.left = rect.left + rect.width / 2 + 'px';
  fx.style.top = rect.top + 'px';
  fx.style.fontSize = '1.4rem';
  fx.style.pointerEvents = 'none';
  fx.style.zIndex = '700';
  fx.style.transition = 'transform 1s ease, opacity 1s ease';
  document.body.appendChild(fx);
  requestAnimationFrame(() => {
    fx.style.transform = 'translate(-50%, -60px) scale(1.3)';
    fx.style.opacity = '0';
  });
  setTimeout(() => {
    if (fx.parentNode) fx.parentNode.removeChild(fx);
  }, 1100);
}

function positionPopoverBelow(popoverEl, anchorEl) {
  if (!popoverEl || !anchorEl) return;
  popoverEl.classList.remove('hidden');
  popoverEl.style.visibility = 'hidden';
  popoverEl.style.top = '0px';
  popoverEl.style.left = '0px';
  requestAnimationFrame(() => {
    const anchorRect = anchorEl.getBoundingClientRect();
    const popRect = popoverEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let top = anchorRect.bottom + 6;
    let left = anchorRect.left + anchorRect.width / 2 - popRect.width / 2;
    if (top + popRect.height > vh - 8) top = Math.max(8, anchorRect.top - popRect.height - 6);
    if (left < 8) left = 8;
    if (left + popRect.width > vw - 8) left = vw - popRect.width - 8;
    popoverEl.style.top = top + 'px';
    popoverEl.style.left = left + 'px';
    popoverEl.style.visibility = 'visible';
  });
}

// ============================================================
// RENDERING
// ============================================================
function renderHeader() {
  const coinsEl = document.getElementById('coins-amount');
  if (coinsEl) coinsEl.textContent = state.coins;
  const streakEl = document.getElementById('streak-amount');
  if (streakEl) streakEl.textContent = state.streak;
  const rainBadge = document.getElementById('golden-rain-badge');
  if (rainBadge) {
    if (state.goldenRainActive) rainBadge.classList.remove('badge-hidden');
    else rainBadge.classList.add('badge-hidden');
  }
  const btnSound = document.getElementById('btn-sound');
  if (btnSound) btnSound.textContent = AudioEngine.sfxMuted ? '🔇' : '🔊';
  const btnMusic = document.getElementById('btn-music');
  if (btnMusic) {
    btnMusic.textContent = '🎵';
    btnMusic.classList.toggle('muted', AudioEngine.musicMuted);
  }
}

function renderMasteryBar() {
  const pts = state.masteryPoints[state.activeZone] || 0;
  const tier = getMasteryTier(pts);
  const stars = getStarsEarned(pts);
  const fill = document.getElementById('mastery-progress-fill');
  if (fill) fill.style.width = tier.progress + '%';
  const pctEl = document.getElementById('mastery-percent');
  if (pctEl) pctEl.textContent = tier.progress + '%';

  document.querySelectorAll('#mastery-stars .mastery-star').forEach((star, i) => {
    star.classList.toggle('lit', stars > i);
  });

  const t1 = document.getElementById('tab-zone-1');
  const t2 = document.getElementById('tab-zone-2');
  if (t1) {
    const s1 = getStarsEarned(state.masteryPoints[1] || 0);
    t1.classList.remove('tab-bronze', 'tab-silver', 'tab-gold');
    if (s1 === 1) t1.classList.add('tab-bronze');
    else if (s1 === 2) t1.classList.add('tab-silver');
    else if (s1 === 3) t1.classList.add('tab-gold');
  }
  if (t2) {
    const s2 = getStarsEarned(state.masteryPoints[2] || 0);
    t2.classList.remove('tab-bronze', 'tab-silver', 'tab-gold');
    if (s2 === 1) t2.classList.add('tab-bronze');
    else if (s2 === 2) t2.classList.add('tab-silver');
    else if (s2 === 3) t2.classList.add('tab-gold');
  }

  const z1Stars = getStarsEarned(state.masteryPoints[1] || 0);
  const butterflies = document.getElementById('garden-butterflies');
  const house = document.getElementById('farm-house');
  const rainbow = document.getElementById('farm-rainbow');
  if (butterflies) butterflies.classList.toggle('hidden', z1Stars < 1);
  if (house) house.classList.toggle('lit-windows', z1Stars >= 2);
  if (rainbow) rainbow.classList.toggle('hidden', z1Stars < 3);
}

function renderZoneTabs() {
  const t1 = document.getElementById('tab-zone-1');
  const t2 = document.getElementById('tab-zone-2');
  if (t1) t1.classList.toggle('active', state.activeZone === 1);
  if (t2) t2.classList.toggle('active', state.activeZone === 2);
  const z1 = document.getElementById('zone-1');
  const z2 = document.getElementById('zone-2');
  if (z1) z1.classList.toggle('active', state.activeZone === 1);
  if (z2) z2.classList.toggle('active', state.activeZone === 2);
}

function renderDecorSlot(slotEl, item) {
  if (!slotEl) return;
  slotEl.classList.remove('owned', 'pet-ready');
  slotEl.innerHTML = '';
  if (!item) return;
  slotEl.classList.add('owned');
  slotEl.innerHTML = renderItemGraphic(item);
  slotEl.setAttribute('data-item', item);
  if (item === 'aphelia' && state.apheliaPetReady) {
    slotEl.classList.add('pet-ready');
  }
}

function renderFarm() {
  for (let i = 0; i < 5; i++) {
    const slotEl = document.getElementById('decor-slot-' + (i + 1));
    renderDecorSlot(slotEl, state.placedDecor[i]);
  }

  for (let i = 0; i < 8; i++) {
    const flowerEl = document.getElementById('flower-slot-' + i);
    if (!flowerEl) continue;
    const item = state.placedFlowers[i];
    flowerEl.classList.toggle('owned', !!item);
    flowerEl.innerHTML = item ? itemIcon(item) : '';
    if (item) flowerEl.setAttribute('data-item', item);
    else flowerEl.removeAttribute('data-item');
  }

  const gardenArea = document.getElementById('garden-area');
  if (gardenArea) gardenArea.classList.toggle('frozen', !!state.poltergeistActive);
  const poltergeistEl = document.getElementById('poltergeist-event');
  if (poltergeistEl) poltergeistEl.classList.toggle('hidden', !state.poltergeistActive);

  for (let i = 0; i < 8; i++) {
    const bedEl = document.getElementById('bed-' + i);
    if (!bedEl) continue;
    const bed = state.beds[i];
    bedEl.className = 'bed-slot';
    bedEl.innerHTML = '';
    if (!bed.unlocked) {
      bedEl.classList.add('locked');
      const lock = document.createElement('span');
      lock.className = 'bed-lock';
      lock.textContent = '🔒';
      bedEl.appendChild(lock);
      const price = document.createElement('span');
      price.className = 'bed-price';
      price.textContent = '🪙 ' + (BED_PRICES[i] || 0);
      bedEl.appendChild(price);
      continue;
    }
    bedEl.classList.add('unlocked');
    if (bed.crop) {
      const data = CROP_DATA[bed.crop];
      const needed = data ? data.waters : 1;
      let icon = '🌱';
      if (bed.ripe) icon = data ? data.emoji : '🌱';
      else if (bed.watersDone > 0) icon = '🌿';
      const cropEl = document.createElement('span');
      cropEl.className = 'crop';
      cropEl.textContent = icon;
      if (bed.ripe) cropEl.classList.add('ripe'); else cropEl.classList.add('growing');
      bedEl.appendChild(cropEl);
      if (!bed.ripe && bed.watersDone > 0) {
        const pill = document.createElement('span');
        pill.className = 'bed-water-pill';
        pill.textContent = bed.watersDone + '/' + needed + ' 💧';
        bedEl.appendChild(pill);
      }
    }
  }

  const crowEl = document.getElementById('crow-event');
  if (crowEl) {
    if (state.activeCrowBed !== null) {
      const bedEl = document.getElementById('bed-' + state.activeCrowBed);
      if (bedEl) {
        const vp = document.getElementById('farm-viewport');
        if (vp) {
          const vpRect = vp.getBoundingClientRect();
          const bRect = bedEl.getBoundingClientRect();
          crowEl.style.left = bRect.left - vpRect.left + bRect.width / 2 - 16 + 'px';
          crowEl.style.top = bRect.top - vpRect.top - 8 + 'px';
        }
      }
      crowEl.classList.remove('hidden');
    } else crowEl.classList.add('hidden');
  }

  const cloverEl = document.getElementById('clover-event');
  if (cloverEl) cloverEl.classList.toggle('hidden', !state.cloverActive);
}

function renderCoop() {
  const gate = document.getElementById('coop-gate');
  const content = document.getElementById('coop-content');
  if (!gate || !content) return;
  if (state.coopUnlocked) {
    gate.classList.add('hidden');
    content.classList.remove('hidden');
  } else {
    gate.classList.remove('hidden');
    content.classList.add('hidden');
  }
  const coopFill = document.getElementById('coop-progress-fill');
  if (coopFill) {
    const masteryPct = Math.min(100, Math.round(((state.masteryPoints[1] || 0) / 80) * 100));
    const coinPct = Math.min(100, Math.round((state.coins / 150) * 100));
    coopFill.style.width = Math.round((masteryPct + coinPct) / 2) + '%';
  }

  const z2Stars = getStarsEarned(state.masteryPoints[2] || 0);
  const sunbeams = document.getElementById('coop-sunbeams');
  const fairylights = document.getElementById('coop-fairylights');
  const garland = document.getElementById('coop-garland');
  const rug = document.getElementById('coop-rug');
  if (sunbeams) sunbeams.classList.toggle('hidden', z2Stars < 1);
  if (fairylights) fairylights.classList.toggle('hidden', z2Stars < 2);
  if (garland) garland.classList.toggle('hidden', z2Stars < 3);
  if (rug) rug.classList.toggle('hidden', z2Stars < 3);

  for (let i = 0; i < 4; i++) {
    const slotEl = document.getElementById('hen-slot-' + i);
    if (!slotEl) continue;
    const unlocked = i < (state.unlockedHenSlots || 1);
    const hen = state.placedHens[i];
    slotEl.className = 'hen-slot';
    slotEl.innerHTML = '';
    slotEl.style.filter = '';
    if (!unlocked) {
      slotEl.classList.add('locked');
      const lock = document.createElement('span');
      lock.className = 'hen-lock';
      lock.textContent = '🔒';
      slotEl.appendChild(lock);
      const price = document.createElement('span');
      price.className = 'hen-price';
      price.textContent = '🪙 ' + (HEN_SLOT_PRICES[i - 1] || 0);
      slotEl.appendChild(price);
      continue;
    }
    if (hen) {
      slotEl.classList.add('owned');
      slotEl.textContent = '🐔';
      if (hen.ready) slotEl.style.filter = 'drop-shadow(0 0 6px #ffd54f)';
      if (!hen.ready && hen.watersDone > 0) {
        const pill = document.createElement('span');
        pill.className = 'hen-egg-pill';
        pill.textContent = hen.watersDone + '/2 🥚';
        slotEl.appendChild(pill);
      }
    }
  }

  const chickEl = document.getElementById('coop-chick-event');
  if (chickEl) {
    if (state.activeChickHen !== null) {
      const slotEl = document.getElementById('hen-slot-' + state.activeChickHen);
      if (slotEl) {
        const vp = document.getElementById('farm-viewport');
        if (vp) {
          const vpRect = vp.getBoundingClientRect();
          const sRect = slotEl.getBoundingClientRect();
          chickEl.style.left = sRect.left - vpRect.left + sRect.width / 2 - 16 + 'px';
          chickEl.style.top = sRect.top - vpRect.top - 8 + 'px';
        }
      }
      chickEl.classList.remove('hidden');
    } else chickEl.classList.add('hidden');
  }

  const escapeEl = document.getElementById('coop-escape-event');
  if (escapeEl) {
    if (state.activeEscapeHen !== null) {
      const slotEl = document.getElementById('hen-slot-' + state.activeEscapeHen);
      if (slotEl) {
        const vp = document.getElementById('farm-viewport');
        if (vp) {
          const vpRect = vp.getBoundingClientRect();
          const sRect = slotEl.getBoundingClientRect();
          escapeEl.style.left = sRect.left - vpRect.left + sRect.width / 2 - 16 + 'px';
          escapeEl.style.top = sRect.top - vpRect.top - 8 + 'px';
        }
      }
      escapeEl.classList.remove('hidden');
    } else escapeEl.classList.add('hidden');
  }
}

function renderBarn() {
  const radishEl = document.getElementById('inv-crop-radish');
  const carrotEl = document.getElementById('inv-crop-carrot');
  const wheatEl = document.getElementById('inv-crop-wheat');
  const eggEl = document.getElementById('inv-egg');
  if (radishEl) { const c = radishEl.querySelector('.inv-count'); if (c) c.textContent = state.crops.radish; }
  if (carrotEl) { const c = carrotEl.querySelector('.inv-count'); if (c) c.textContent = state.crops.carrot; }
  if (wheatEl) {
    const c = wheatEl.querySelector('.inv-count'); if (c) c.textContent = state.crops.wheat;
    wheatEl.style.display = state.coopUnlocked ? '' : 'none';
  }
  if (eggEl) {
    const c = eggEl.querySelector('.inv-count'); if (c) c.textContent = state.eggs;
    eggEl.style.display = state.coopUnlocked ? '' : 'none';
  }
}

function renderWelcome() {
  const modal = document.getElementById('welcome-modal');
  if (!modal) return;
  if (state.welcomeSeen) modal.classList.add('hidden');
  else modal.classList.remove('hidden');
}

function renderCoopWelcome() {
  const modal = document.getElementById('coop-welcome-modal');
  if (!modal) return;
  if (state.coopWelcomeSeen || !state.coopUnlocked) modal.classList.add('hidden');
  else modal.classList.remove('hidden');
}

function renderAll() {
  renderHeader();
  renderMasteryBar();
  renderZoneTabs();
  renderFarm();
  renderCoop();
  renderBarn();
  renderWelcome();
  renderCoopWelcome();
}

// ============================================================
// RANDOM EVENTS
// ============================================================
function hasScarecrow() {
  return state.placedDecor.indexOf('scarecrow') !== -1;
}

function triggerRandomEvent(zone) {
  if (zone === 2) {
    if (state.activeEscapeHen === null && Math.random() < 0.05) {
      const hens = state.placedHens.map((h, i) => (h ? i : -1)).filter((i) => i !== -1);
      if (hens.length > 0) {
        state.activeEscapeHen = hens[Math.floor(Math.random() * hens.length)];
        AudioEngine.playChickenPanic();
        showToast('🐔💨 Your chicken is running', 'error');
        saveState();
        renderCoop();
      }
    }
    return;
  }

  if (!state.poltergeistActive && Math.random() < 0.05) {
    state.poltergeistActive = true;
    AudioEngine.playGhost();
    showToast('👻 A mischievous Poltergeist froze your garden! Tap it fast!', 'error');
    saveState();
    renderFarm();
    return;
  }

  if (state.activeCrowBed === null) {
    const plantedBeds = state.beds.map((b, i) => (b.crop ? i : -1)).filter((i) => i !== -1);
    if (plantedBeds.length > 0) {
      const crowChance = hasScarecrow() ? 0.05 : 0.10;
      if (Math.random() < crowChance) {
        const bedIndex = plantedBeds[Math.floor(Math.random() * plantedBeds.length)];
        state.activeCrowBed = bedIndex;
        AudioEngine.playCrow();
        showToast('🐦‍⬛ A crow is attacking your crop! Tap it fast!', 'error');
        saveState();
        renderFarm();
        return;
      }
    }
  }
  if (!state.cloverActive && Math.random() < 0.10) {
    state.cloverActive = true;
    saveState();
    renderFarm();
  }
}

function checkLetterTrigger() {
  const letterEl = document.getElementById('letter-event');
  if (!letterEl) return;
  if (state.activeLetter) {
    letterEl.classList.remove('hidden');
    return;
  }
  const anyOrderIncomplete = !state.orders || state.orders.length === 0 ||
    state.orders.some((o) => !o.claimed);
  if (anyOrderIncomplete) {
    letterEl.classList.add('hidden');
    return;
  }
  if (letterEl.classList.contains('hidden')) {
    letterEl.classList.remove('hidden');
    AudioEngine.playPopUp();
  }
}

// --- END OF PART 1 ---

// ============================================================
// SHOP DATA
// ============================================================
const SHOP_CROPS = [
  { id: 'radish', name: 'Radish Seeds', icon: '🌱', price: 5, desc: 'Water once to grow. Sells for 8' },
  { id: 'carrot', name: 'Carrot Seeds', icon: '🥕', price: 12, desc: 'Water twice to grow. Sells for 20' },
  { id: 'wheat', name: 'Golden Wheat', icon: '🌾', price: 20, desc: 'Water 3 times to grow. Sells for 35', requiresCoop: true }
];

const SHOP_PETS = [
  { id: 'hen', name: "Lil' Hen", icon: '🐔', price: 75, desc: 'Lays eggs that you can sell (max 4)', requiresCoop: true }
];

const SHOP_FLOWERS = [
  { id: 'flower_lavender', name: 'Lavender Bush', icon: '🪻', price: 20, desc: 'Cozy fragrant flower for your garden beds.' },
  { id: 'flower_sunflower', name: 'Sunny Sunflower', icon: '🌻', price: 30, desc: 'Bright golden flower for your garden beds.' },
  { id: 'flower_tulip', name: 'Pink Tulip', icon: '🌷', price: 45, desc: 'Blooms after reaching Star 1 (100 pts)!', requiresStar1: true }
];

const SHOP_DECOR = [
  { id: 'salt_circle', name: 'Salt Circle', icon: '⭕', price: 20, desc: 'Do you believe in ghosts? Well...' },
  { id: 'scarecrow', name: 'Very Scary Scarecrow', icon: '🧑‍🌾', price: 45, desc: 'Protects your farm against annoying crows' },
  { id: 'coffee_corner', name: 'Aesthetic Coffee Corner', icon: '☕', price: 100, desc: 'Triggers Golden Rain faster' },
  { id: 'tarot_table', name: 'Crystal & Tarot Table', icon: '🔮', price: 150, desc: 'Brings luck and sometimes money' },
  { id: 'aphelia', name: 'Aphelia', icon: '🐈‍⬛', price: 200, desc: 'Good kitty' }
];

// ============================================================
// SHOP RENDER
// ============================================================
function isDecorPlacedOrOwned(id) {
  if (state.placedDecor.indexOf(id) !== -1) return true;
  if (state.inventory[id] && state.inventory[id] > 0) return true;
  return false;
}
function countFlowersPlaced() {
  return state.placedFlowers.filter((x) => x).length;
}
function totalFlowersOwned() {
  let t = 0;
  ['flower_lavender', 'flower_sunflower', 'flower_tulip'].forEach((id) => {
    t += (state.inventory[id] || 0);
  });
  return t + countFlowersPlaced();
}

function buildShopItem(item) {
  const wrap = document.createElement('div');
  wrap.className = 'shop-item';
  const lockedTier = (item.requiresCoop && !state.coopUnlocked) ||
    (item.requiresStar1 && (state.masteryPoints[1] || 0) < 100);
  if (lockedTier) wrap.classList.add('locked-tier');

  const icon = document.createElement('div');
  icon.className = 'shop-icon';
  if (item.id === 'scarecrow' || item.id === 'salt_circle' || item.id === 'coffee_corner') {
    icon.innerHTML = renderItemGraphic(item.id);
    icon.style.width = '1.8rem';
    icon.style.height = '1.8rem';
    icon.style.display = 'flex';
    icon.style.alignItems = 'center';
    icon.style.justifyContent = 'center';
  } else {
    icon.textContent = item.icon || '📦';
  }
  const info = document.createElement('div');
  info.className = 'shop-info';
  const name = document.createElement('div');
  name.className = 'shop-name';
  name.textContent = item.name;
  const desc = document.createElement('div');
  desc.className = 'shop-desc';
  desc.textContent = item.desc || '';
  info.appendChild(name);
  info.appendChild(desc);
  const buy = document.createElement('button');
  buy.className = 'shop-buy';
  buy.innerHTML = '<span class="coin-icon"></span> ' + item.price;

  let owned = false;
  if (item.id === 'scarecrow' && isDecorPlacedOrOwned('scarecrow')) owned = true;
  if (item.id === 'aphelia' && isDecorPlacedOrOwned('aphelia')) owned = true;
  if (item.id === 'salt_circle' && isDecorPlacedOrOwned('salt_circle')) owned = true;
  if (item.id === 'tarot_table' && isDecorPlacedOrOwned('tarot_table')) owned = true;
  if (item.id === 'coffee_corner' && isDecorPlacedOrOwned('coffee_corner')) owned = true;
  if (item.id === 'hen') {
    const totalOwned = state.placedHens.filter((h) => h).length + (state.inventory.hen || 0);
    if (totalOwned >= 4) owned = true;
  }
  if (item.id === 'flower_lavender' || item.id === 'flower_sunflower' || item.id === 'flower_tulip') {
    if (totalFlowersOwned() >= 8) owned = true;
  }

  if (owned) { buy.textContent = 'Owned'; buy.disabled = true; }
  else if (lockedTier) {
    const msg = item.requiresStar1 ? 'Unlocks at Star 1!' : 'Unlocks at Mastery 1 — repair Warm Coop first!';
    buy.addEventListener('click', () => { AudioEngine.playBuzzer(); showToast(msg, 'error'); });
  } else buy.addEventListener('click', () => buyShopItem(item));
  wrap.appendChild(icon); wrap.appendChild(info); wrap.appendChild(buy);
  return wrap;
}

function renderShop() {
  const panels = {
    crops: document.querySelector('[data-panel="crops"]'),
    pets: document.querySelector('[data-panel="pets"]'),
    flowers: document.querySelector('[data-panel="flowers"]'),
    decor: document.querySelector('[data-panel="decor"]')
  };
  ['crops', 'pets', 'flowers', 'decor'].forEach((k) => { if (panels[k]) panels[k].innerHTML = ''; });
  SHOP_CROPS.forEach((item) => { if (panels.crops) panels.crops.appendChild(buildShopItem(item)); });
  SHOP_PETS.forEach((item) => { if (panels.pets) panels.pets.appendChild(buildShopItem(item)); });
  SHOP_FLOWERS.forEach((item) => { if (panels.flowers) panels.flowers.appendChild(buildShopItem(item)); });
  SHOP_DECOR.forEach((item) => { if (panels.decor) panels.decor.appendChild(buildShopItem(item)); });
}

function buyShopItem(item) {
  AudioEngine.playClick();
  if (state.coins < item.price) { AudioEngine.playBuzzer(); showToast('Not enough money', 'error'); return; }
  if (item.id === 'radish' || item.id === 'carrot' || item.id === 'wheat') {
    state.coins -= item.price;
    state.seeds[item.id] = (state.seeds[item.id] || 0) + 1;
    AudioEngine.playBuy();
    showToast('Purchased ' + item.name + '!', 'success');
  } else if (item.id === 'hen') {
    const totalOwned = state.placedHens.filter((h) => h).length + (state.inventory.hen || 0);
    if (totalOwned >= 4) { AudioEngine.playBuzzer(); showToast('Max 4 hens already!', 'error'); return; }
    state.coins -= item.price;
    state.inventory.hen = (state.inventory.hen || 0) + 1;
    AudioEngine.playBuy();
    showToast("Lil' Hen added to Chest!", 'success');
  } else if (item.id === 'flower_lavender' || item.id === 'flower_sunflower' || item.id === 'flower_tulip') {
    if (totalFlowersOwned() >= 8) { AudioEngine.playBuzzer(); showToast('All 8 flower beds already owned!', 'error'); return; }
    state.coins -= item.price;
    state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
    AudioEngine.playBuy();
    showToast('Added ' + item.name + ' to Chest!', 'success');
  } else {
    state.coins -= item.price;
    state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
    AudioEngine.playBuy();
    showToast('Added ' + item.name + ' to Chest!', 'success');
  }
  saveState(); renderAll(); renderShop();
}

// ============================================================
// SEED PICKER
// ============================================================
function openSeedPicker(bedIndex) {
  const picker = document.getElementById('seed-picker');
  if (!picker) return;
  const bedEl = document.getElementById('bed-' + bedIndex);
  picker.querySelectorAll('.seed-option').forEach((btn) => {
    const seed = btn.getAttribute('data-seed');
    if (!seed) return;
    if (seed === 'wheat' && !state.coopUnlocked) btn.style.display = 'none';
    else btn.style.display = '';
    const countEl = btn.querySelector('.seed-count');
    if (countEl) countEl.textContent = '×' + (state.seeds[seed] || 0);
  });
  questionDeck.currentBed = bedIndex;
  positionPopoverBelow(picker, bedEl);
}

// ============================================================
// SLOT PICKER
// ============================================================
function openSlotPicker(context, anchorEl) {
  const picker = document.getElementById('slot-picker');
  const title = document.getElementById('slot-picker-title');
  const options = document.getElementById('slot-picker-options');
  const removeBtn = document.getElementById('btn-remove-slot');
  if (!picker || !title || !options) return;
  options.innerHTML = '';

  const { type, index } = context;
  let owned = [];
  let placed = null;

  if (type === 'decor') {
    placed = state.placedDecor[index];
    title.textContent = 'Decor Spot ' + (index + 1);
    ['scarecrow', 'salt_circle', 'tarot_table', 'aphelia', 'coffee_corner'].forEach((id) => {
      if (state.inventory[id] > 0) owned.push({ id, label: itemName(id) + ' (×' + state.inventory[id] + ')' });
    });
  } else if (type === 'flower') {
    placed = state.placedFlowers[index];
    title.textContent = 'Flower Bed ' + (index + 1);
    ['flower_lavender', 'flower_sunflower', 'flower_tulip'].forEach((id) => {
      if (state.inventory[id] > 0) owned.push({ id, label: itemName(id) + ' (×' + state.inventory[id] + ')' });
    });
  } else if (type === 'hen') {
    placed = state.placedHens[index];
    title.textContent = 'Hen Nest ' + (index + 1);
    if (state.inventory.hen > 0) owned.push({ id: 'hen', invId: 'hen', label: itemName('hen') + ' (×' + state.inventory.hen + ')' });
  }

  if (placed) {
    removeBtn.classList.remove('hidden');
    removeBtn.onclick = () => {
      AudioEngine.playClick();
      if (type === 'decor') {
        state.inventory[state.placedDecor[index]] = (state.inventory[state.placedDecor[index]] || 0) + 1;
        state.placedDecor[index] = null;
      } else if (type === 'flower') {
        state.inventory[state.placedFlowers[index]] = (state.inventory[state.placedFlowers[index]] || 0) + 1;
        state.placedFlowers[index] = null;
      } else if (type === 'hen') {
        state.inventory.hen = (state.inventory.hen || 0) + 1;
        state.placedHens[index] = null;
      }
      saveState(); renderAll(); picker.classList.add('hidden');
      showToast('Returned to Chest', 'info');
    };
  } else {
    removeBtn.classList.add('hidden');
    removeBtn.onclick = null;
  }

  if (owned.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'chest-empty';
    empty.textContent = 'Purchase the item first';
    options.appendChild(empty);
  } else {
    owned.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'slot-option';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        AudioEngine.playClick();
        if (type === 'decor') {
          if (placed) state.inventory[placed] = (state.inventory[placed] || 0) + 1;
          state.inventory[opt.id] -= 1;
          state.placedDecor[index] = opt.id;
        } else if (type === 'flower') {
          if (placed) state.inventory[placed] = (state.inventory[placed] || 0) + 1;
          state.inventory[opt.id] -= 1;
          state.placedFlowers[index] = opt.id;
        } else if (type === 'hen') {
          state.inventory.hen -= 1;
          state.placedHens[index] = { watersDone: 0, ready: false };
        }
        saveState(); renderAll(); picker.classList.add('hidden');
        if (type === 'decor' || type === 'hen') AudioEngine.playDecorSound(opt.id === 'hen' ? 'hen' : opt.id);
        else AudioEngine.playPlant();
      });
      options.appendChild(btn);
    });
  }

  const cancelBtn = document.getElementById('btn-cancel-slot');
  if (cancelBtn) cancelBtn.onclick = () => { AudioEngine.playClick(); picker.classList.add('hidden'); };
  positionPopoverBelow(picker, anchorEl);
}

// ============================================================
// CHEST
// ============================================================
function renderChest() {
  const container = document.getElementById('chest-items');
  if (!container) return;
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'chest-grid';
  let items = [];

  ['scarecrow', 'salt_circle', 'tarot_table', 'aphelia', 'coffee_corner', 'hen',
   'flower_lavender', 'flower_sunflower', 'flower_tulip'].forEach((id) => {
    const count = state.inventory[id] || 0;
    if (count > 0) items.push({ id, count });
  });

  if (items.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'chest-empty';
    empty.textContent = 'Your chest is empty';
    container.appendChild(empty);
  } else {
    items.forEach((it) => {
      const el = document.createElement('div');
      el.className = 'chest-item';
      el.title = itemName(it.id);
      let html = '';
      if (it.id === 'scarecrow' || it.id === 'salt_circle' || it.id === 'coffee_corner') {
        html = '<span class="chest-icon" style="width:1.6rem;height:1.6rem;display:inline-flex">' + renderItemGraphic(it.id) + '</span>';
      } else {
        html = '<span class="chest-icon">' + itemIcon(it.id) + '</span>';
      }
      html += '<span class="chest-count">×' + it.count + '</span>';
      el.innerHTML = html;
      grid.appendChild(el);
    });
    container.appendChild(grid);
  }
}

// ============================================================
// ORDERS
// ============================================================
const NEIGHBORS = [
  'Sam', 'Dean', 'Castiel', 'Charlie', 'Bobby', 'Rowena', 'Crowley', 'Jack', 'Ellen', 'Jo',
  'Harry', 'Hermione', 'Ron', 'Luna', 'Neville', 'Sirius', 'Lupin', 'Dobby', 'Hagrid', 'Ginny',
  'Frodo', 'Samwise', 'Gandalf', 'Aragorn', 'Legolas', 'Gimli', 'Arwen', 'Bilbo', 'Pippin', 'Merry'
];

function orderItemValue(key) {
  if (key === 'egg') return 50 + getEggTierBonus();
  if (key === 'radish') return 8;
  if (key === 'carrot') return 20;
  if (key === 'wheat') return 35;
  return 0;
}

function generateOrders() {
  let availableItems = [];
  if (state.coopUnlocked) {
    if (state.crops.radish > 0 || state.seeds.radish > 0) availableItems.push('radish');
    if (state.crops.carrot > 0 || state.seeds.carrot > 0) availableItems.push('carrot');
    if (state.crops.wheat > 0 || state.seeds.wheat > 0) availableItems.push('wheat');
    if (state.eggs > 0 || state.placedHens.some((h) => h)) availableItems.push('egg');
  } else {
    if (state.crops.radish > 0 || state.seeds.radish > 0) availableItems.push('radish');
    if (state.crops.carrot > 0 || state.seeds.carrot > 0) availableItems.push('carrot');
  }
  if (availableItems.length === 0) availableItems = state.coopUnlocked ? ['radish', 'carrot', 'wheat', 'egg'] : ['radish', 'carrot'];

  const usedNames = [];
  const orders = [];
  for (let i = 0; i < 3; i++) {
    let name = NEIGHBORS[Math.floor(Math.random() * NEIGHBORS.length)];
    let tries = 0;
    while (usedNames.indexOf(name) !== -1 && tries < 30) {
      name = NEIGHBORS[Math.floor(Math.random() * NEIGHBORS.length)];
      tries++;
    }
    usedNames.push(name);
    const itemCount = 1 + Math.floor(Math.random() * 3);
    const items = {};
    let reward = 0;
    for (let j = 0; j < itemCount; j++) {
      const key = availableItems[Math.floor(Math.random() * availableItems.length)];
      items[key] = (items[key] || 0) + 1;
      reward += orderItemValue(key);
    }
    orders.push({
      id: 'order_' + Date.now() + '_' + i,
      name,
      items: Object.keys(items).map((k) => ({ key: k, qty: items[k] })),
      reward,
      claimed: false
    });
  }
  state.orders = orders;
  state.lastRefreshTime = Date.now();
  saveState();
  renderOrders();
  checkLetterTrigger();
}

function canFulfillOrder(order) {
  return order.items.every((it) => {
    if (it.key === 'egg') return state.eggs >= it.qty;
    return (state.crops[it.key] || 0) >= it.qty;
  });
}

function renderOrders() {
  const container = document.getElementById('order-cards');
  if (!container) return;
  container.innerHTML = '';
  if (!state.orders || state.orders.length === 0) { generateOrders(); return; }
  const icons = { radish: '🌶️', carrot: '🥕', wheat: '🌾', egg: '🥚' };
  state.orders.forEach((order) => {
    const card = document.createElement('div');
    card.className = 'order-card';
    const name = document.createElement('div');
    name.className = 'order-name';
    name.textContent = order.name;
    const items = document.createElement('div');
    items.className = 'order-items';
    items.innerHTML = order.items.map((it) => {
      const ic = icons[it.key] || '📦';
      return '<span>' + ic + '×' + it.qty + '</span>';
    }).join('');
    const reward = document.createElement('div');
    reward.className = 'order-reward';
    reward.innerHTML = '<span class="coin-icon"></span> ' + order.reward;
    const claim = document.createElement('button');
    claim.className = 'order-claim';
    claim.textContent = order.claimed ? '✓' : 'Claim';
    claim.disabled = order.claimed;
    if (!order.claimed) claim.addEventListener('click', () => claimOrder(order));
    card.appendChild(name);
    card.appendChild(items);
    card.appendChild(reward);
    card.appendChild(claim);
    container.appendChild(card);
  });
  updateRefreshCooldown();
}

function claimOrder(order) {
  if (order.claimed) return;
  AudioEngine.playClick();
  if (!canFulfillOrder(order)) { AudioEngine.playBuzzer(); showToast('Complete the order first', 'error'); return; }
  AudioEngine.playCoin();
  order.items.forEach((it) => {
    if (it.key === 'egg') state.eggs -= it.qty;
    else state.crops[it.key] -= it.qty;
  });
  state.coins += order.reward;
  order.claimed = true;
  saveState(); renderAll(); renderOrders();
  showToast('Order complete! +' + order.reward + ' coins', 'success');
  checkLetterTrigger();
}

function updateRefreshCooldown() {
  const btn = document.getElementById('btn-refresh-orders');
  const cd = document.getElementById('refresh-cooldown');
  if (!btn || !cd) return;
  const elapsed = Date.now() - (state.lastRefreshTime || 0);
  const remaining = (state.refreshCooldownMs || 300000) - elapsed;
  if (remaining > 0) {
    const min = Math.floor(remaining / 60000);
    const sec = Math.floor((remaining % 60000) / 1000);
    cd.textContent = min + ':' + (sec < 10 ? '0' : '') + sec;
    btn.disabled = true;
  } else { cd.textContent = ''; btn.disabled = false; }
  checkLetterTrigger();
}

// ============================================================
// LETTER MINI-GAME
// ============================================================
let letterPillValues = [];

function openLetterModal() {
  if (!state.activeLetter) {
    const letter = drawLetter();
    if (!letter) return;
    state.activeLetter = {
      letter,
      values: letter.segments.map((s) => typeof s === 'string' ? null : s.initial),
      changed: letter.segments.map((s) => typeof s === 'string')
    };
    saveState();
  }
  renderLetter();
  const modal = document.getElementById('letter-modal');
  if (modal) modal.classList.remove('hidden');
  AudioEngine.playPopUp();
}

function renderLetter() {
  const modal = document.getElementById('letter-modal');
  if (!modal || !state.activeLetter) return;
  const { letter, values } = state.activeLetter;
  const headerEl = document.getElementById('letter-header');
  const bodyEl = document.getElementById('letter-body');
  const hintEl = document.getElementById('letter-hint-box');
  const sendBtn = document.getElementById('btn-send-letter');
  if (!headerEl || !bodyEl || !sendBtn) return;

  headerEl.textContent = '✉️ Urgent Letter from ' + (letter.sender || letter.name || 'Neighbor');
  bodyEl.innerHTML = '';
  letterPillValues = [];

  letter.segments.forEach((seg, idx) => {
    if (typeof seg === 'string') {
      const span = document.createElement('span');
      span.textContent = seg;
      bodyEl.appendChild(span);
    } else {
      const pill = document.createElement('button');
      pill.className = 'letter-article-pill';
      pill.textContent = values[idx] || seg.initial;
      pill.addEventListener('click', () => {
        AudioEngine.playClick();
        const cycle = ['a', 'an', 'the', '-'];
        const cur = state.activeLetter.values[idx] || seg.initial;
        const curIdx = cycle.indexOf(cur);
        const nextIdx = (curIdx + 1) % cycle.length;
        state.activeLetter.values[idx] = cycle[nextIdx];
        state.activeLetter.changed[idx] = true;
        pill.textContent = cycle[nextIdx];
        pill.classList.remove('valid', 'invalid');
        checkLetterSendEnabled();
        saveState();
      });
      bodyEl.appendChild(pill);
      letterPillValues.push({ pill, seg, idx });
    }
  });

  if (hintEl) hintEl.classList.add('hidden');
  checkLetterSendEnabled();
}

function checkLetterSendEnabled() {
  const sendBtn = document.getElementById('btn-send-letter');
  if (!sendBtn || !state.activeLetter) return;
  sendBtn.disabled = !state.activeLetter.changed.every((c) => c === true);
}

function sendLetter() {
  if (!state.activeLetter) return;
  const { letter } = state.activeLetter;
  const values = state.activeLetter.values;
  let allCorrect = true;
  let firstWrong = null;

  letterPillValues.forEach(({ pill, seg, idx }) => {
    const val = values[idx];
    const correctVal = String(seg.answer).trim().toLowerCase();
    const normalized = String(val || '').trim().toLowerCase();
    if (normalized === correctVal) pill.classList.add('valid');
    else {
      pill.classList.add('invalid');
      allCorrect = false;
      if (!firstWrong) firstWrong = seg;
    }
  });

  if (allCorrect) {
    AudioEngine.playHooray();
    const env = document.getElementById('envelope-anim');
    if (env) {
      env.classList.remove('hidden');
      setTimeout(() => env.classList.add('hidden'), 1300);
    }
    const thanks = (window.LETTER_THANKS && window.LETTER_THANKS.length)
      ? window.LETTER_THANKS[Math.floor(Math.random() * window.LETTER_THANKS.length)]
      : 'Thanks a lot!';
    showToast((letter.sender || letter.name || 'Neighbor') + ': "' + thanks + '" +5 mastery, +10 coins!', 'success');
    state.masteryPoints[1] = (state.masteryPoints[1] || 0) + 5;
    state.coins += 10;
    state.lastRefreshTime = (state.lastRefreshTime || 0) - 60000;
    state.activeLetter = null;
    const letterEl = document.getElementById('letter-event');
    if (letterEl) letterEl.classList.add('hidden');
    saveState(); renderAll();
    setTimeout(() => {
      const m = document.getElementById('letter-modal');
      if (m) m.classList.add('hidden');
      checkLetterTrigger();
    }, 1300);
  } else {
    AudioEngine.playWrong();
    AudioEngine.playBuzzer();
    const hintEl = document.getElementById('letter-hint-box');
    if (hintEl && firstWrong) {
      hintEl.classList.remove('hidden');
      hintEl.textContent = '💡 Hint: ' + (firstWrong.hint || 'Think about articles a / an / the / -');
    }
    showToast('Not quite! Check the hint and try again.', 'error');
  }
}

// ============================================================
// QUESTION SHEET
// ============================================================
const questionDeck = {
  current: null,
  mode: 'normal',
  currentBed: null,
  currentHen: null,
  selectedOption: null,
  selectedWords: [],
  answered: false
};

let blitzTimerInterval = null;

function updateSubmitLock() {
  const btn = document.getElementById('btn-submit-answer');
  if (!btn) return;
  if (questionDeck.current && questionDeck.current.type === 'choice') btn.disabled = questionDeck.selectedOption === null;
  else btn.disabled = questionDeck.selectedWords.length === 0;
}

function openQuestionSheet(mode, bedIndex, henIndex) {
  const level = state.activeZone === 2 ? 2 : 1;
  const q = drawQuestion(level);
  if (!q) { showToast('No questions available!', 'error'); return; }
  questionDeck.current = q;
  questionDeck.mode = mode || 'normal';
  questionDeck.currentBed = bedIndex !== undefined ? bedIndex : null;
  questionDeck.currentHen = henIndex !== undefined ? henIndex : null;
  questionDeck.selectedOption = null;
  questionDeck.selectedWords = [];
  questionDeck.answered = false;

  const sheet = document.getElementById('question-sheet');
  if (sheet) sheet.classList.remove('hidden');
  const topicEl = document.getElementById('question-topic');
  if (topicEl) topicEl.textContent = q.topic || 'Grammar';
  const textEl = document.getElementById('question-text');
  if (textEl) textEl.textContent = q.question || '';
  const hintBox = document.getElementById('hint-box');
  if (hintBox) { hintBox.classList.add('hidden'); hintBox.textContent = ''; }
  const feedback = document.getElementById('feedback-box');
  if (feedback) feedback.classList.add('hidden');
  const submitBtn = document.getElementById('btn-submit-answer');
  if (submitBtn) { submitBtn.disabled = true; submitBtn.classList.remove('hidden'); }

  renderQuestionOptions(q);
  renderBuilderArea(q);

  const blitzTimer = document.getElementById('blitz-timer');
  if (mode === 'blitz' || mode === 'poltergeist' || mode === 'chick') {
    if (blitzTimer) blitzTimer.classList.remove('hidden');
    startBlitzTimer();
  } else {
    if (blitzTimer) blitzTimer.classList.add('hidden');
    stopBlitzTimer();
  }
}

function renderQuestionOptions(q) {
  const container = document.getElementById('options-container');
  const builderArea = document.getElementById('builder-area');
  if (!container) return;
  container.innerHTML = '';
  if (q.type === 'choice') {
    if (builderArea) builderArea.classList.add('hidden');
    (q.options || []).forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        if (questionDeck.answered) return;
        AudioEngine.playClick();
        container.querySelectorAll('.option-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        questionDeck.selectedOption = opt;
        updateSubmitLock();
      });
      container.appendChild(btn);
    });
  } else {
    container.innerHTML = '';
    if (builderArea) builderArea.classList.remove('hidden');
  }
}

function renderBuilderArea(q) {
  const dropzone = document.getElementById('builder-dropzone');
  const bank = document.getElementById('builder-word-bank');
  if (!dropzone || !bank) return;
  dropzone.innerHTML = '';
  bank.innerHTML = '';
  questionDeck.selectedWords = [];
  const words = q.words && q.words.length ? q.words.slice() : (q.answer ? q.answer.split(' ') : []);
  fisherYates(words).forEach((word) => {
    const pill = document.createElement('button');
    pill.className = 'word-pill';
    pill.textContent = word;
    pill.addEventListener('click', () => {
      if (questionDeck.answered || pill.disabled) return;
      AudioEngine.playClick();
      pill.disabled = true;
      pill.classList.add('used');
      questionDeck.selectedWords.push({ word, pill });
      renderDropzone();
      updateSubmitLock();
    });
    bank.appendChild(pill);
  });
  renderDropzone();
}

function renderDropzone() {
  const dropzone = document.getElementById('builder-dropzone');
  if (!dropzone) return;
  dropzone.innerHTML = '';
  questionDeck.selectedWords.forEach((entry, i) => {
    const pill = document.createElement('button');
    pill.className = 'word-pill';
    pill.textContent = entry.word;
    pill.addEventListener('click', () => {
      if (questionDeck.answered) return;
      AudioEngine.playClick();
      entry.pill.disabled = false;
      entry.pill.classList.remove('used');
      questionDeck.selectedWords.splice(i, 1);
      renderDropzone();
      updateSubmitLock();
    });
    dropzone.appendChild(pill);
  });
}

function closeQuestionSheet() {
  clearInterval(blitzTimerInterval);
  blitzTimerInterval = null;
  const sheet = document.getElementById('question-sheet');
  if (sheet) sheet.classList.add('hidden');
  questionDeck.current = null;
  questionDeck.mode = 'normal';
  questionDeck.selectedOption = null;
  questionDeck.selectedWords = [];
  questionDeck.answered = false;
  questionDeck.currentHen = null;
  const submitBtn = document.getElementById('btn-submit-answer');
  if (submitBtn) { submitBtn.disabled = true; submitBtn.classList.remove('hidden'); }
  const feedback = document.getElementById('feedback-box');
  if (feedback) feedback.classList.add('hidden');
}

function handlePoltergeistFail() {
  const saltIdx = state.placedDecor.indexOf('salt_circle');
  if (saltIdx !== -1) {
    const slotEl = document.getElementById('decor-slot-' + (saltIdx + 1));
    if (slotEl) {
      slotEl.classList.add('salt-ward-flash');
      setTimeout(() => slotEl.classList.remove('salt-ward-flash'), 800);
    }
    AudioEngine.playDecorSound('salt_circle');
    state.placedDecor[saltIdx] = null;
    state.poltergeistActive = false;
    showToast('⭕ Your Salt Circle flashed blue and protected your coins!', 'success');
  } else {
    state.coins = Math.max(0, state.coins - 10);
    state.poltergeistActive = false;
    showToast('👻 The Poltergeist stole 10 coins!', 'error');
  }
  saveState(); renderAll();
}

function handleCloseQuestion() {
  if (questionDeck.mode === 'poltergeist') {
    handlePoltergeistFail();
    closeQuestionSheet();
    return;
  }
  if (questionDeck.mode === 'blitz') {
    if (questionDeck.currentBed !== null && state.activeCrowBed !== null) {
      const bed = questionDeck.currentBed;
      if (bed !== null && state.beds[bed]) {
        state.beds[bed] = { unlocked: true, crop: null, watersDone: 0, ripe: false };
      }
      state.activeCrowBed = null;
      showToast('🐦‍⬛ You left the crop! The crow ate it!', 'error');
    }
    if (questionDeck.currentHen !== null && state.activeEscapeHen !== null) {
      const idx = state.activeEscapeHen;
      state.placedHens[idx] = null;
      state.activeEscapeHen = null;
      showToast('🐔💨 You left! Your hen got scared and ran away!', 'error');
    }
    saveState(); renderAll();
  }
  if (questionDeck.mode === 'chick') {
    state.activeChickHen = null;
    state.chickStage = 0;
    showToast('🐣💨 The baby chick ran away!', 'error');
    saveState(); renderAll();
  }
  closeQuestionSheet();
}

function startBlitzTimer() {
  clearInterval(blitzTimerInterval);
  blitzTimerInterval = null;
  questionDeck.blitzTimeLeft = 30;
  updateBlitzTimerDisplay();
  blitzTimerInterval = setInterval(() => {
    questionDeck.blitzTimeLeft -= 1;
    updateBlitzTimerDisplay();
    if (questionDeck.blitzTimeLeft <= 0) {
      clearInterval(blitzTimerInterval);
      blitzTimerInterval = null;
      AudioEngine.playWrong();
      handleBlitzTimeout();
    }
  }, 1000);
}

function stopBlitzTimer() {
  clearInterval(blitzTimerInterval);
  blitzTimerInterval = null;
}

function updateBlitzTimerDisplay() {
  const text = document.getElementById('blitz-timer-text');
  const ring = document.getElementById('blitz-timer-ring');
  if (text) text.textContent = Math.max(0, questionDeck.blitzTimeLeft);
  if (ring) {
    const pct = Math.max(0, questionDeck.blitzTimeLeft) / 30;
    const dash = pct * 100;
    ring.setAttribute('stroke-dasharray', dash + ' ' + (100 - dash));
  }
}

function handleBlitzTimeout() {
  clearInterval(blitzTimerInterval);
  blitzTimerInterval = null;
  if (questionDeck.mode === 'poltergeist') {
    handlePoltergeistFail();
    closeQuestionSheet();
    return;
  }
  if (state.activeCrowBed !== null) {
    const bed = questionDeck.currentBed;
    if (bed !== null && state.beds[bed]) {
      state.beds[bed] = { unlocked: true, crop: null, watersDone: 0, ripe: false };
    }
    state.activeCrowBed = null;
    showToast('🐦‍⬛ Oh no! The crow destroyed that crop!', 'error');
  }
  if (state.activeEscapeHen !== null) {
    const idx = state.activeEscapeHen;
    state.placedHens[idx] = null;
    state.activeEscapeHen = null;
    showToast('🐔💨 Oh no! Your hen got scared and ran away!', 'error');
  }
  if (questionDeck.mode === 'chick') {
    state.activeChickHen = null;
    state.chickStage = 0;
    showToast('🐣💨 The baby chick ran away!', 'error');
  }
  saveState(); renderAll(); closeQuestionSheet();
}

function checkAnswer() {
  clearInterval(blitzTimerInterval);
  blitzTimerInterval = null;
  if (questionDeck.answered) return;
  const q = questionDeck.current;
  if (!q) return;

  let isCorrect = false;
  if (q.type === 'choice') {
    if (questionDeck.selectedOption === null) return;
    isCorrect = questionDeck.selectedOption.trim().toLowerCase() === String(q.answer || '').trim().toLowerCase();
  } else {
    if (questionDeck.selectedWords.length === 0) return;
    const user = questionDeck.selectedWords.map((w) => w.word).join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
    const target = (q.words || []).join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
    isCorrect = user === target;
  }

  questionDeck.answered = true;
  returnQuestionToBottom(q);

  if (isCorrect) {
    AudioEngine.playCorrect();
    let coinReward = (questionDeck.mode === 'blitz' || questionDeck.mode === 'poltergeist' || questionDeck.mode === 'chick') ? 2 : 1;
    let masteryGain = 3;
    if (state.goldenRainActive) { coinReward *= 2; masteryGain = 6; }
    state.coins += coinReward;
    const activeZone = state.activeZone;
    state.masteryPoints[activeZone] = (state.masteryPoints[activeZone] || 0) + masteryGain;
    state.combo += 1;

    const goldenTarget = state.placedDecor.indexOf('coffee_corner') !== -1 ? 4 : 5;
    if (state.combo >= goldenTarget && !state.goldenRainActive) {
      state.goldenRainActive = true;
      state.goldenRainLeft = 3;
      AudioEngine.playGoldenRain();
      showToast('⚡ Golden Rain! 2x rewards for 3 questions!', 'success');
    } else if (state.goldenRainActive) {
      state.goldenRainLeft -= 1;
      if (state.goldenRainLeft <= 0) {
        state.goldenRainActive = false;
        state.goldenRainLeft = 0;
        state.combo = 0;
      }
    }

    if (questionDeck.mode === 'poltergeist') {
      state.poltergeistActive = false;
      state.coins += 10;
      showToast('👻 Poltergeist banished! +10 bonus coins!', 'success');
    }
    if (questionDeck.mode === 'blitz' && state.activeCrowBed !== null) {
      state.activeCrowBed = null;
    }
    if (questionDeck.mode === 'blitz' && state.activeEscapeHen !== null) {
      state.activeEscapeHen = null;
    }
    if (questionDeck.mode === 'chick') {
      if (state.chickStage === 1) {
        state.chickStage = 2;
        showToast('🐣 Chick growing! (1/2) Tap again for the final question!', 'success');
      } else if (state.chickStage === 2) {
        state.activeChickHen = null;
        state.chickStage = 0;
        state.inventory.hen = (state.inventory.hen || 0) + 1;
        AudioEngine.playHooray();
        showToast('🐔 You raised a free Lil\' Hen! Added to Chest!', 'success');
      }
    }

    if (questionDeck.currentHen !== null && questionDeck.mode === 'normal') {
      const hen = state.placedHens[questionDeck.currentHen];
      if (hen) {
        hen.watersDone = (hen.watersDone || 0) + 1;
        if (hen.watersDone >= 2) hen.ready = true;
        showToast('Hen cared for! (' + Math.min(hen.watersDone, 2) + '/2)', 'success');
      }
    } else if (questionDeck.currentBed !== null && questionDeck.mode === 'normal') {
      const bed = state.beds[questionDeck.currentBed];
      if (bed && bed.crop && !bed.ripe) {
        bed.watersDone = (bed.watersDone || 0) + 1;
        const data = CROP_DATA[bed.crop];
        if (data && bed.watersDone >= data.waters) bed.ripe = true;
      }
    }

    if (state.placedDecor.indexOf('aphelia') !== -1) {
      state.apheliaCorrectCount = (state.apheliaCorrectCount || 0) + 1;
      if (state.apheliaCorrectCount >= 5) {
        state.apheliaCorrectCount = 0;
        state.apheliaPetReady = true;
      }
    }

    const feedback = document.getElementById('feedback-box');
    const feedbackText = document.getElementById('feedback-text');
    if (feedback && feedbackText) {
      feedback.classList.remove('hidden');
      feedback.style.background = '#e8f5dc';
      feedback.style.borderColor = '#a8d97f';
      feedbackText.textContent = '✅ Correct! +' + coinReward + ' coins, +' + masteryGain + ' mastery';
    }

    saveState(); renderAll();
    const submitBtn = document.getElementById('btn-submit-answer');
    if (submitBtn) submitBtn.classList.add('hidden');
    setTimeout(() => { closeQuestionSheet(); triggerRandomEvent(state.activeZone); }, 900);
    return;
  }

  AudioEngine.playWrong();
  state.combo = 0;
  const activeZone = state.activeZone;
  state.masteryPoints[activeZone] = (state.masteryPoints[activeZone] || 0) + 1;

  const feedback = document.getElementById('feedback-box');
  const feedbackText = document.getElementById('feedback-text');
  if (feedback && feedbackText) {
    feedback.classList.remove('hidden');
    feedback.style.background = '#fdecea';
    feedback.style.borderColor = '#e74c3c';
    let msg = '❌ Not quite. ';
    if (q.explanation) msg += q.explanation;
    else if (q.answer) msg += 'Answer: ' + q.answer;
    feedbackText.textContent = msg;
  }
  const submitBtn = document.getElementById('btn-submit-answer');
  if (submitBtn) submitBtn.classList.add('hidden');

  if (questionDeck.mode === 'poltergeist') {
    handlePoltergeistFail();
    saveState(); renderAll();
    return;
  }
  if (questionDeck.mode === 'blitz' && state.activeCrowBed !== null) {
    const bed = questionDeck.currentBed;
    if (bed !== null && state.beds[bed]) {
      state.beds[bed] = { unlocked: true, crop: null, watersDone: 0, ripe: false };
    }
    state.activeCrowBed = null;
    showToast('🐦‍⬛ The crow destroyed that crop!', 'error');
  }
  if (questionDeck.mode === 'blitz' && state.activeEscapeHen !== null) {
    const idx = state.activeEscapeHen;
    state.placedHens[idx] = null;
    state.activeEscapeHen = null;
    showToast('🐔💨 Your hen got scared and ran away!', 'error');
  }
  if (questionDeck.mode === 'chick') {
    state.activeChickHen = null;
    state.chickStage = 0;
    showToast('🐣💨 The baby chick ran away!', 'error');
  }
  saveState(); renderAll();
}

// ============================================================
// INTERACTIONS
// ============================================================
function handleBedClick(bedIndex) {
  AudioEngine.playClick();
  if (state.poltergeistActive) {
    AudioEngine.playBuzzer();
    showToast('👻 Your garden is frozen! Tap the Poltergeist to banish it!', 'error');
    return;
  }
  const bed = state.beds[bedIndex];
  if (!bed) return;
  if (!bed.unlocked) {
    const price = BED_PRICES[bedIndex];
    if (state.coins >= price) {
      state.coins -= price;
      bed.unlocked = true;
      state.unlockedCount = Math.max(state.unlockedCount, bedIndex + 1);
      AudioEngine.playBuy();
      showToast('Bed unlocked!', 'success');
      saveState(); renderAll(); renderShop();
    } else { AudioEngine.playBuzzer(); showToast('Not enough money', 'error'); }
    return;
  }
  if (state.activeCrowBed === bedIndex) { openQuestionSheet('blitz', bedIndex); return; }
  if (!bed.crop) { openSeedPicker(bedIndex); return; }
  if (bed.ripe) { harvestBed(bedIndex); return; }
  openQuestionSheet('normal', bedIndex);
}

function plantSeed(bedIndex, seedId) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.unlocked || bed.crop) return;
  if (!state.seeds[seedId] || state.seeds[seedId] <= 0) {
    AudioEngine.playBuzzer();
    showToast('No ' + seedId + ' seeds! Buy some in the Shop.', 'error');
    return;
  }
  state.seeds[seedId] -= 1;
  bed.crop = seedId; bed.watersDone = 0; bed.ripe = false;
  AudioEngine.playPlant();
  showToast('Planted ' + seedId + '!', 'success');
  saveState(); renderAll();
}

function harvestBed(bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.ripe || !bed.crop) return;
  const crop = bed.crop;
  state.crops[crop] = (state.crops[crop] || 0) + 1;
  AudioEngine.playCoin();
  showToast('Harvested 1 ' + crop + '!', 'success');
  bed.crop = null; bed.watersDone = 0; bed.ripe = false;
  if (!state.firstHarvestDone) state.firstHarvestDone = true;
  saveState(); renderAll(); triggerRandomEvent(state.activeZone);
}

function handleDecorSlotClick(index) {
  const item = state.placedDecor[index];
  const slotEl = document.getElementById('decor-slot-' + (index + 1));
  if (item) {
    AudioEngine.playClick();
    AudioEngine.playDecorSound(item);
    if (item === 'salt_circle') {
      showToast('Wards your farm against ghosts.', 'info');
    } else if (item === 'scarecrow') {
      showToast('Crows shall not pass!', 'info');
    } else if (item === 'coffee_corner') {
      showToast('Smell of fresh coffee fills the air.', 'info');
    } else if (item === 'tarot_table') {
      spawnFloatingEmoji(slotEl, '✨'); spawnFloatingEmoji(slotEl, '🌙');
      const now = Date.now();
      if (now - (state.tarotLastFortune || 0) >= 180000) {
        state.tarotLastFortune = now;
        state.coins += 5;
        showToast('🔮 Lucky fortune! +5 coins', 'success');
      } else {
        showToast('🔮 The cards rest quietly...', 'info');
      }
    } else if (item === 'aphelia') {
      spawnFloatingEmoji(slotEl, '💖');
      if (state.apheliaPetReady) {
        state.apheliaPetReady = false;
        if (Math.random() < 0.25) {
          state.coins += 20;
          AudioEngine.playCoin();
          showToast('🐈‍⬛ Aphelia meows happily and brings you +20 coins!', 'success');
        } else {
          showToast('🐈‍⬛ Aphelia purrs. I wonder if she can bring me something...', 'info');
        }
      } else {
        showToast('🐈‍⬛ Aphelia purrs. I wonder if she can bring me something...', 'info');
      }
    }
    saveState(); renderAll();
    openSlotPicker({ type: 'decor', index }, slotEl);
    return;
  }
  const hasAny = ['scarecrow', 'salt_circle', 'tarot_table', 'aphelia', 'coffee_corner'].some((k) => state.inventory[k] > 0);
  if (!hasAny) { AudioEngine.playBuzzer(); showToast('Purchase the item first', 'error'); return; }
  AudioEngine.playClick();
  openSlotPicker({ type: 'decor', index }, slotEl);
}

function handleFlowerSlotClick(index) {
  const item = state.placedFlowers[index];
  const slotEl = document.getElementById('flower-slot-' + index);
  if (item) {
    AudioEngine.playClick();
    AudioEngine.playPlant();
    spawnFloatingEmoji(slotEl, '✨');
    openSlotPicker({ type: 'flower', index }, slotEl);
    return;
  }
  const hasAny = ['flower_lavender', 'flower_sunflower', 'flower_tulip'].some((k) => state.inventory[k] > 0);
  if (!hasAny) { AudioEngine.playBuzzer(); showToast('Purchase the item first', 'error'); return; }
  AudioEngine.playClick();
  openSlotPicker({ type: 'flower', index }, slotEl);
}

function handleHenSlotClick(index) {
  const unlocked = index < (state.unlockedHenSlots || 1);
  const slotEl = document.getElementById('hen-slot-' + index);
  if (!unlocked) {
    const price = HEN_SLOT_PRICES[index - 1] || 150;
    if (state.coins >= price) {
      AudioEngine.playBuy();
      state.coins -= price;
      state.unlockedHenSlots = index + 1;
      showToast('New hen nest unlocked!', 'success');
      saveState(); renderAll();
    } else {
      AudioEngine.playBuzzer();
      showToast('Not enough money', 'error');
    }
    return;
  }
  const hen = state.placedHens[index];
  if (state.activeEscapeHen === index) { openQuestionSheet('blitz', null, index); return; }
  if (!hen) {
    const hasAny = (state.inventory.hen || 0) > 0;
    if (!hasAny) { AudioEngine.playBuzzer(); showToast('Purchase the item first', 'error'); return; }
    AudioEngine.playClick();
    openSlotPicker({ type: 'hen', index }, slotEl);
    return;
  }
  AudioEngine.playClick();
  if (hen.ready) {
    AudioEngine.playCoin();
    state.eggs += 1;
    hen.watersDone = 0;
    hen.ready = false;
    spawnFloatingEmoji(slotEl, '🥚');
    showToast('Collected 1 egg! 🥚', 'success');
    if (state.activeChickHen === null && Math.random() < 0.05) {
      state.activeChickHen = index;
      state.chickStage = 1;
      showToast('🐣 A tiny chick appeared! Tap it to raise it!', 'success');
    }
    saveState(); renderAll();
    return;
  }
  if (hen.watersDone === 0) {
    if (state.crops.wheat < 1) {
      AudioEngine.playBuzzer();
      showToast('🌾 Harvest Golden Wheat first to feed your hen!', 'error');
      return;
    }
    state.crops.wheat -= 1;
    saveState(); renderAll();
    openQuestionSheet('normal', null, index);
    return;
  }
  openQuestionSheet('normal', null, index);
}

function handlePoltergeistClick() {
  if (!state.poltergeistActive) return;
  AudioEngine.playClick();
  if (!state.poltergeistIntroSeen) {
    const modal = document.getElementById('poltergeist-intro-modal');
    if (modal) modal.classList.remove('hidden');
    return;
  }
  openQuestionSheet('poltergeist', null, null);
}

function handleChickClick() {
  if (state.activeChickHen === null) return;
  AudioEngine.playClick();
  openQuestionSheet('chick', null, state.activeChickHen);
}

function handleCrowClick() {
  if (state.activeCrowBed === null) return;
  AudioEngine.playClick();
  openQuestionSheet('blitz', state.activeCrowBed);
}

function handleEscapeClick() {
  if (state.activeEscapeHen === null) return;
  AudioEngine.playClick();
  openQuestionSheet('blitz', null, state.activeEscapeHen);
}

function handleCloverClick() {
  if (!state.cloverActive) return;
  AudioEngine.playCoin();
  state.cloverActive = false;
  let reward = 10;
  if (state.placedDecor.indexOf('tarot_table') !== -1) reward *= 2;
  state.coins += reward;
  showToast('🍀 Lucky Clover! +' + reward + ' coins', 'success');
  saveState(); renderAll();
}

// ============================================================
// SETTINGS & CHEATS
// ============================================================
function exportSave() {
  AudioEngine.playClick();
  try {
    const data = btoa(encodeURIComponent(JSON.stringify(state)));
    const out = document.getElementById('export-output');
    if (out) { out.value = data; out.select(); }
    showToast('Save exported! Copy the text.', 'success');
  } catch (e) { showToast('Export failed!', 'error'); }
}

function importSave() {
  AudioEngine.playClick();
  const input = document.getElementById('import-input');
  if (!input || !input.value.trim()) { AudioEngine.playBuzzer(); showToast('Paste save data first!', 'error'); return; }
  try {
    const decoded = JSON.parse(decodeURIComponent(atob(input.value.trim())));
    state = mergeDefaults(decoded);
    saveState(); renderAll(); renderShop(); renderOrders(); renderChest();
    showToast('Save imported!', 'success');
  } catch (e) { AudioEngine.playBuzzer(); showToast('Invalid save data!', 'error'); }
}

function resetSave() {
  AudioEngine.playClick();
  if (!confirm('Reset ALL progress? This cannot be undone!')) return;
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  state = deepClone(DEFAULT_STATE);
  state.beds = makeDefaultBeds();
  state.inventory = makeDefaultInventory();
  state.placedFlowers = [null, null, null, null, null, null, null, null];
  state.placedHens = [null, null, null, null];
  state.masteryPoints = { 1: 0, 2: 0 };
  saveState(); renderAll(); renderShop(); generateOrders(); renderChest();
  showToast('Progress reset.', 'info');
}

function applyCheat() {
  AudioEngine.playClick();
  const input = document.getElementById('cheat-code-input');
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (!code) { AudioEngine.playBuzzer(); showToast('Enter a cheat code!', 'error'); return; }
  const z = state.activeZone;
  let applied = false;
  if (code === 'RICH') { state.coins += 500; applied = true; showToast('💰 +500 coins!', 'success'); }
  else if (code === 'COOP') { state.masteryPoints[1] = 80; state.coins += 200; applied = true; showToast('🏡 Coop unlocked!', 'success'); }
  else if (code === 'STAR1') { state.masteryPoints[z] = 100; applied = true; showToast('⭐ Star 1 on this tab!', 'success'); }
  else if (code === 'STAR2') { state.masteryPoints[z] = 250; applied = true; showToast('⭐⭐ Star 2 on this tab!', 'success'); }
  else if (code === 'STAR3') { state.masteryPoints[z] = 500; applied = true; showToast('⭐⭐⭐ Star 3 on this tab!', 'success'); }
  else if (code === 'GHOST') {
    state.poltergeistActive = true;
    state.poltergeistIntroSeen = true;
    AudioEngine.playGhost();
    applied = true;
    showToast('👻 Poltergeist triggered!', 'success');
  }
  if (applied) { saveState(); renderAll(); renderShop(); input.value = ''; }
  else { AudioEngine.playBuzzer(); showToast('Unknown cheat code', 'error'); }
}

// ============================================================
// MODALS & TABS
// ============================================================
function openModal(id) { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); }
function closeModal(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); }

function switchShopTab(tabName) {
  document.querySelectorAll('.shop-tab[data-tab]').forEach((t) => t.classList.toggle('active', t.getAttribute('data-tab') === tabName));
  document.querySelectorAll('.shop-panel').forEach((p) => p.classList.toggle('active', p.getAttribute('data-panel') === tabName));
}

function switchZone(zone) {
  state.activeZone = zone;
  saveState(); renderAll();
}

// ============================================================
// EVENT LISTENERS
// ============================================================
function bindEvents() {
  const btnSound = document.getElementById('btn-sound');
  if (btnSound) btnSound.addEventListener('click', () => {
    AudioEngine.sfxMuted = !AudioEngine.sfxMuted;
    renderHeader();
    if (!AudioEngine.sfxMuted) AudioEngine.playClick();
  });
  const btnMusic = document.getElementById('btn-music');
  if (btnMusic) btnMusic.addEventListener('click', () => {
    AudioEngine.musicMuted = !AudioEngine.musicMuted;
    if (AudioEngine.musicMuted) AudioEngine.stopMusic(); else AudioEngine.startMusic();
    AudioEngine.playClick(); renderHeader();
  });
  const btnShop = document.getElementById('btn-shop');
  if (btnShop) btnShop.addEventListener('click', () => { AudioEngine.playClick(); renderShop(); openModal('shop-modal'); });
  const btnChest = document.getElementById('btn-chest');
  if (btnChest) btnChest.addEventListener('click', () => { AudioEngine.playClick(); renderChest(); openModal('chest-modal'); });
  const btnHelp = document.getElementById('btn-help');
  if (btnHelp) btnHelp.addEventListener('click', () => { AudioEngine.playClick(); openModal('help-modal'); });
  const btnSettings = document.getElementById('btn-settings');
  if (btnSettings) btnSettings.addEventListener('click', () => { AudioEngine.playClick(); openModal('settings-modal'); });

  const tab1 = document.getElementById('tab-zone-1');
  if (tab1) tab1.addEventListener('click', () => { AudioEngine.playClick(); switchZone(1); });
  const tab2 = document.getElementById('tab-zone-2');
  if (tab2) tab2.addEventListener('click', () => { AudioEngine.playClick(); switchZone(2); });

  for (let i = 0; i < 8; i++) {
    const bedEl = document.getElementById('bed-' + i);
    if (bedEl) bedEl.addEventListener('click', () => handleBedClick(i));
    const flEl = document.getElementById('flower-slot-' + i);
    if (flEl) flEl.addEventListener('click', () => handleFlowerSlotClick(i));
  }
  for (let i = 0; i < 5; i++) {
    const decoEl = document.getElementById('decor-slot-' + (i + 1));
    if (decoEl) decoEl.addEventListener('click', () => handleDecorSlotClick(i));
  }
  for (let i = 0; i < 4; i++) {
    const henSlot = document.getElementById('hen-slot-' + i);
    if (henSlot) henSlot.addEventListener('click', () => handleHenSlotClick(i));
  }

  const polterEl = document.getElementById('poltergeist-event');
  if (polterEl) { polterEl.style.pointerEvents = 'auto'; polterEl.addEventListener('click', handlePoltergeistClick); }
  const crowEl = document.getElementById('crow-event');
  if (crowEl) { crowEl.style.pointerEvents = 'auto'; crowEl.addEventListener('click', handleCrowClick); }
  const cloverEl = document.getElementById('clover-event');
  if (cloverEl) { cloverEl.style.pointerEvents = 'auto'; cloverEl.addEventListener('click', handleCloverClick); }
  const escapeEl = document.getElementById('coop-escape-event');
  if (escapeEl) { escapeEl.style.pointerEvents = 'auto'; escapeEl.addEventListener('click', handleEscapeClick); }
  const chickEl = document.getElementById('coop-chick-event');
  if (chickEl) { chickEl.style.pointerEvents = 'auto'; chickEl.addEventListener('click', handleChickClick); }
  const letterEl = document.getElementById('letter-event');
  if (letterEl) { letterEl.style.pointerEvents = 'auto'; letterEl.addEventListener('click', () => { AudioEngine.playClick(); openLetterModal(); }); }

  document.querySelectorAll('.seed-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const seed = btn.getAttribute('data-seed');
      const picker = document.getElementById('seed-picker');
      if (picker) picker.classList.add('hidden');
      if (seed && questionDeck.currentBed !== null) plantSeed(questionDeck.currentBed, seed);
      questionDeck.currentBed = null;
    });
  });
  const cancelSeed = document.querySelector('.cancel-seed');
  if (cancelSeed) cancelSeed.addEventListener('click', () => { AudioEngine.playClick(); const p = document.getElementById('seed-picker'); if (p) p.classList.add('hidden'); questionDeck.currentBed = null; });

  const btnHint = document.getElementById('btn-hint');
  if (btnHint) btnHint.addEventListener('click', () => {
    if (questionDeck.answered) return;
    AudioEngine.playClick();
    const hintBox = document.getElementById('hint-box');
    if (!hintBox) return;
    if (hintBox.classList.contains('hidden')) {
      hintBox.classList.remove('hidden');
      hintBox.textContent = (questionDeck.current && questionDeck.current.hint) ? questionDeck.current.hint : 'Think carefully about the grammar rule!';
    } else hintBox.classList.add('hidden');
  });
  const btnSubmit = document.getElementById('btn-submit-answer');
  if (btnSubmit) btnSubmit.addEventListener('click', () => { AudioEngine.playClick(); checkAnswer(); });
  const btnGotIt = document.getElementById('btn-got-it');
  if (btnGotIt) btnGotIt.addEventListener('click', () => { AudioEngine.playClick(); closeQuestionSheet(); });
  const btnCloseQ = document.getElementById('btn-close-question');
  if (btnCloseQ) btnCloseQ.addEventListener('click', () => { AudioEngine.playClick(); handleCloseQuestion(); });

  const btnWelcomeShop = document.getElementById('btn-welcome-shop');
  if (btnWelcomeShop) btnWelcomeShop.addEventListener('click', () => {
    AudioEngine.resume();
    if (!AudioEngine.musicStarted && !AudioEngine.musicMuted) AudioEngine.startMusic();
    AudioEngine.playClick();
    state.welcomeSeen = true; saveState();
    const wm = document.getElementById('welcome-modal'); if (wm) wm.classList.add('hidden');
    renderShop(); openModal('shop-modal');
  });

  const btnCoopWelcomeOk = document.getElementById('btn-coop-welcome-ok');
  if (btnCoopWelcomeOk) btnCoopWelcomeOk.addEventListener('click', () => {
    AudioEngine.playClick();
    state.coopWelcomeSeen = true;
    saveState();
    const m = document.getElementById('coop-welcome-modal');
    if (m) m.classList.add('hidden');
  });

  const btnPolterGo = document.getElementById('btn-poltergeist-go');
  if (btnPolterGo) btnPolterGo.addEventListener('click', () => {
    AudioEngine.playClick();
    state.poltergeistIntroSeen = true;
    saveState();
    const m = document.getElementById('poltergeist-intro-modal');
    if (m) m.classList.add('hidden');
    openQuestionSheet('poltergeist', null, null);
  });

  const btnCloseShop = document.getElementById('btn-close-shop');
  if (btnCloseShop) btnCloseShop.addEventListener('click', () => { AudioEngine.playClick(); closeModal('shop-modal'); });
  const btnCloseChest = document.getElementById('btn-close-chest');
  if (btnCloseChest) btnCloseChest.addEventListener('click', () => { AudioEngine.playClick(); closeModal('chest-modal'); });
  document.querySelectorAll('.shop-tab[data-tab]').forEach((tab) => tab.addEventListener('click', () => { AudioEngine.playClick(); switchShopTab(tab.getAttribute('data-tab')); }));

  const btnCloseHelp = document.getElementById('btn-close-help');
  if (btnCloseHelp) btnCloseHelp.addEventListener('click', () => { AudioEngine.playClick(); closeModal('help-modal'); });
  const btnCloseSettings = document.getElementById('btn-close-settings');
  if (btnCloseSettings) btnCloseSettings.addEventListener('click', () => { AudioEngine.playClick(); closeModal('settings-modal'); });
  const btnExport = document.getElementById('btn-export-save');
  if (btnExport) btnExport.addEventListener('click', exportSave);
  const btnImport = document.getElementById('btn-import-save');
  if (btnImport) btnImport.addEventListener('click', importSave);
  const btnReset = document.getElementById('btn-reset-save');
  if (btnReset) btnReset.addEventListener('click', resetSave);
  const btnCheat = document.getElementById('btn-apply-cheat');
  if (btnCheat) btnCheat.addEventListener('click', applyCheat);

  const btnCloseLetter = document.getElementById('btn-close-letter');
  if (btnCloseLetter) btnCloseLetter.addEventListener('click', () => { AudioEngine.playClick(); closeModal('letter-modal'); });
  const btnSendLetter = document.getElementById('btn-send-letter');
  if (btnSendLetter) btnSendLetter.addEventListener('click', sendLetter);

  const btnRefresh = document.getElementById('btn-refresh-orders');
  if (btnRefresh) btnRefresh.addEventListener('click', () => {
    const elapsed = Date.now() - (state.lastRefreshTime || 0);
    if (elapsed < (state.refreshCooldownMs || 300000)) { AudioEngine.playBuzzer(); showToast('Refresh cooldown active!', 'error'); return; }
    AudioEngine.playClick();
    AudioEngine.playRefreshOrders();
    generateOrders();
    showToast('Orders refreshed!', 'success');
  });

  const btnUnlockCoop = document.getElementById('btn-unlock-coop');
  if (btnUnlockCoop) btnUnlockCoop.addEventListener('click', () => {
    AudioEngine.playClick();
    if ((state.masteryPoints[1] || 0) < 80) { AudioEngine.playBuzzer(); showToast('Need 80 Farm mastery points first!', 'error'); return; }
    if (state.coins < 150) { AudioEngine.playBuzzer(); showToast('Need 150 coins!', 'error'); return; }
    state.coins -= 150;
    state.coopUnlocked = true;
    AudioEngine.playBuy();
    showToast('Warm Coop unlocked!', 'success');
    saveState(); renderAll(); renderShop(); generateOrders();
    if (!state.coopWelcomeSeen) {
      setTimeout(() => { renderCoopWelcome(); }, 200);
    }
  });

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay && overlay.id !== 'welcome-modal' && overlay.id !== 'coop-welcome-modal' && overlay.id !== 'poltergeist-intro-modal') overlay.classList.add('hidden');
    });
  });

  setInterval(updateRefreshCooldown, 1000);
}

// ============================================================
// INIT
// ============================================================
function init() {
  loadState();
  renderAll();
  renderShop();
  renderOrders();
  renderChest();
  updateRefreshCooldown();
  bindEvents();

  if (!state.orders || state.orders.length === 0) generateOrders();
  if (!state.welcomeSeen) { const wm = document.getElementById('welcome-modal'); if (wm) wm.classList.remove('hidden'); }
  if (state.coopUnlocked && !state.coopWelcomeSeen) {
    const cw = document.getElementById('coop-welcome-modal');
    if (cw) cw.classList.remove('hidden');
  }
  if (state.activeLetter) {
    const letterEl = document.getElementById('letter-event');
    if (letterEl) letterEl.classList.remove('hidden');
  }

  document.addEventListener('pointerdown', function firstTap() {
    AudioEngine.resume();
    if (!AudioEngine.musicStarted && !AudioEngine.musicMuted) AudioEngine.startMusic();
    document.removeEventListener('pointerdown', firstTap);
  }, { once: true });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
