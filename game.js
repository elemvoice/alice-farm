'use strict';

const SAVE_KEY = 'aliceFarm_v19';

// ============================================================
// DEFAULT STATE
// ============================================================
function makeDefaultBeds() {
  const beds = [];
  for (let i = 0; i < 8; i++) {
    beds.push({ unlocked: i < 2, crop: null, watersDone: 0, ripe: false });
  }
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
  streak: 1,
  lastLoginDate: '',
  lastStreakResetTime: 0,
  streakClaimedToday: false,
  streakChestOpened: false,
  combo: 0,
  goldenRainActive: false,
  goldenRainLeft: 0,
  welcomeSeen: false,
  coopWelcomeSeen: false,
  masteryPoints: { 1: 0, 2: 0 },
  activeZone: 1,
  coopUnlocked: false,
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
  cloverActive: false,
  poltergeistActive: false,
  poltergeistIntroSeen: false,
  dailyQuests: [],
  dailyQuestsResetTime: 0,
  dailyQuestsAllClaimed: false,
  flowersFullToastShown: false,
  deck: { 1: [], 2: [] },
  letterDeck: [],
  activeLetter: null,
  letterUsedThisCycle: false,
  stats: { totalAnswered: 0, correctAnswers: 0, wrongAnswers: 0, ordersCompleted: 0 }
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
    } else if (k === 'dailyQuests' && Array.isArray(saved.dailyQuests)) {
      base.dailyQuests = saved.dailyQuests.slice();
    } else if (k === 'stats') {
      const s = saved.stats || {};
      base.stats = {
        totalAnswered: s.totalAnswered || 0,
        correctAnswers: s.correctAnswers || 0,
        wrongAnswers: s.wrongAnswers || 0,
        ordersCompleted: s.ordersCompleted || 0
      };
    } else {
      base[k] = saved[k];
    }
  });
  if (saved.lastStreakResetTime === undefined) {
    const today = new Date().toDateString();
    if (saved.streakClaimedToday && saved.lastLoginDate === today) {
      base.lastStreakResetTime = Date.now();
    } else {
      base.lastStreakResetTime = 0;
      if (saved.streakClaimedToday && saved.lastLoginDate && saved.lastLoginDate !== today) {
        base.streak = (typeof saved.streak === 'number' ? saved.streak : base.streak) + 1;
        base.streakClaimedToday = false;
        base.streakChestOpened = false;
      }
    }
  }
  if (!base.stats || typeof base.stats !== 'object') {
    base.stats = { totalAnswered: 0, correctAnswers: 0, wrongAnswers: 0, ordersCompleted: 0 };
  }
  return base;
}

let state = deepClone(DEFAULT_STATE);
state.beds = makeDefaultBeds();
state.inventory = makeDefaultInventory();
state.placedFlowers = [null, null, null, null, null, null, null, null];
state.placedHens = [null, null, null, null];
state.masteryPoints = { 1: 0, 2: 0 };

// ============================================================
// SAVE / LOAD
// ============================================================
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

function drawQuestion(level, forceChoice) {
  const db = window.QUESTIONS_DB || [];
  const pool = db.filter((q) => q.level === level);
  if (pool.length === 0) return null;
  const ensureDeck = () => {
    let ids = pool.map((q) => q.id);
    if (forceChoice) {
      const choiceIds = pool.filter((q) => q.type === 'choice').map((q) => q.id);
      if (choiceIds.length > 0) ids = choiceIds;
    }
    state.deck[level] = fisherYates(ids);
  };
  if (!state.deck[level] || state.deck[level].length === 0) ensureDeck();
  let qId = state.deck[level].shift();
  if (forceChoice) {
    let found = pool.find((q) => q.id === qId && q.type === 'choice');
    if (!found) {
      const choiceIds = pool.filter((q) => q.type === 'choice').map((q) => q.id);
      if (choiceIds.length > 0) {
        state.deck[level] = fisherYates(choiceIds);
        qId = state.deck[level].shift();
        found = pool.find((q) => q.id === qId);
      }
    }
    saveState();
    return found || pool[0];
  }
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

function flyCoinToWallet(fromEl) {
  const target = document.getElementById('coins-display');
  if (!fromEl || !target) return;
  const fromRect = fromEl.getBoundingClientRect();
  const toRect = target.getBoundingClientRect();
  const flyer = document.createElement('span');
  flyer.className = 'coin-icon';
  flyer.style.position = 'fixed';
  flyer.style.left = (fromRect.left + fromRect.width / 2 - 8) + 'px';
  flyer.style.top = (fromRect.top + fromRect.height / 2 - 8) + 'px';
  flyer.style.zIndex = '900';
  flyer.style.pointerEvents = 'none';
  flyer.style.transition = 'transform 0.65s ease-in-out, opacity 0.65s ease-in-out';
  document.body.appendChild(flyer);
  const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
  const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
  requestAnimationFrame(() => {
    flyer.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) scale(0.7)';
    flyer.style.opacity = '0.6';
  });
  setTimeout(() => {
    if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
    target.style.transition = 'transform 0.18s ease';
    target.style.transform = 'scale(1.18)';
    setTimeout(() => { target.style.transform = 'scale(1)'; }, 180);
  }, 680);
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

function totalChestItems() {
  let total = 0;
  Object.keys(state.inventory).forEach((k) => { total += (state.inventory[k] || 0); });
  return total;
}

function ensureStats() {
  if (!state.stats || typeof state.stats !== 'object') {
    state.stats = { totalAnswered: 0, correctAnswers: 0, wrongAnswers: 0, ordersCompleted: 0 };
  }
  ['totalAnswered', 'correctAnswers', 'wrongAnswers', 'ordersCompleted'].forEach((k) => {
    if (typeof state.stats[k] !== 'number') state.stats[k] = 0;
  });
}

function recordAnswer(correct) {
  ensureStats();
  state.stats.totalAnswered += 1;
  if (correct) state.stats.correctAnswers += 1;
  else state.stats.wrongAnswers += 1;
}

function cropLabel(id) {
  return (CROP_DATA[id] && CROP_DATA[id].name) ? CROP_DATA[id].name : id;
}

function isStreakBonusReady() {
  return !state.streakClaimedToday && (Date.now() - (state.lastStreakResetTime || 0)) >= 86400000;
}

function checkFarmUnlocks(oldPts, newPts) {
  const items = [];
  if (oldPts < 80 && newPts >= 80) {
    items.push({ icon: '🌾', name: 'Golden Wheat' });
    items.push({ icon: '🐔', name: "Lil' Hen" });
  }
  if (oldPts < 100 && newPts >= 100) {
    items.push({ icon: '🌷', name: 'Pink Tulip' });
  }
  if (!items.length) return;
  const list = document.getElementById('unlock-items');
  if (list) {
    list.innerHTML = items.map((it) => {
      return '<div class="unlock-item"><span class="unlock-icon">' + it.icon + '</span><span>' + it.name + '</span></div>';
    }).join('');
  }
  if (getStarsEarned(newPts) <= getStarsEarned(oldPts)) AudioEngine.playHooray();
  const modal = document.getElementById('unlock-modal');
  if (modal) modal.classList.remove('hidden');
}

function renderStatsPanel() {
  ensureStats();
  const panel = document.getElementById('stats-panel');
  if (!panel) return;
  const s = state.stats;
  const accuracy = s.totalAnswered > 0 ? Math.round((s.correctAnswers / s.totalAnswered) * 100) : 0;
  const rows = [
    ['Questions answered', s.totalAnswered],
    ['Correct answers', s.correctAnswers],
    ['Wrong answers', s.wrongAnswers],
    ['Accuracy', accuracy + '%'],
    ['Orders completed', s.ordersCompleted]
  ];
  panel.innerHTML = rows.map((row) => {
    return '<div class="stat-row"><span>' + row[0] + '</span><strong>' + row[1] + '</strong></div>';
  }).join('');
}

function checkTierUp(zone, oldPts, newPts) {
  const oldStars = getStarsEarned(oldPts);
  const newStars = getStarsEarned(newPts);
  if (newStars <= oldStars) return;
  let levelName = '';
  if (newStars === 1) levelName = 'Bronze';
  else if (newStars === 2) levelName = 'Silver';
  else if (newStars === 3) levelName = 'Gold';
  if (!levelName) return;
  const zoneName = zone === 1 ? 'Your Farm' : (zone === 2 ? 'Warm Coop' : '');
  if (!zoneName) return;
  AudioEngine.playHooray();
  AudioEngine.haptic(25);
  showToast('🎉 ' + zoneName + ' has reached ' + levelName + ' level!', 'success');
}

// ============================================================
// RENDERING
// ============================================================
function renderHeader() {
  const coinsEl = document.getElementById('coins-amount');
  if (coinsEl) coinsEl.textContent = state.coins;
  const streakBtn = document.getElementById('streak-display');
  if (streakBtn) streakBtn.classList.toggle('streak-ready', isStreakBonusReady());

  const chestBadge = document.getElementById('chest-badge');
  if (chestBadge) {
    const total = totalChestItems();
    if (total > 0) {
      chestBadge.textContent = total > 99 ? '99+' : total;
      chestBadge.classList.remove('hidden');
    } else {
      chestBadge.classList.add('hidden');
    }
  }

  const rainPill = document.getElementById('golden-rain-pill');
  const rainText = document.getElementById('golden-rain-text');
  if (rainPill && rainText) {
    const hasCoffee = state.placedDecor.indexOf('coffee_corner') !== -1;
    const target = hasCoffee ? 4 : 5;
    if (state.goldenRainActive) {
      rainPill.classList.add('active');
      rainText.textContent = '2x (' + Math.max(0, state.goldenRainLeft) + ')';
    } else {
      rainPill.classList.remove('active');
      rainText.textContent = state.combo + '/' + target;
    }
  }

  const btnMusic = document.getElementById('btn-music');
  if (btnMusic) btnMusic.classList.toggle('muted', AudioEngine.musicMuted);
}

function renderMasteryBar() {
  const pts = state.masteryPoints[state.activeZone] || 0;
  const tier = getMasteryTier(pts);
  const stars = getStarsEarned(pts);
  const fill = document.getElementById('mastery-progress-fill');
  if (fill) fill.style.width = tier.progress + '%';
  const label = document.getElementById('mastery-points-label');
  if (label) {
    const displayTarget = tier.current === 3 ? 500 : tier.nextTarget;
    label.textContent = pts + ' / ' + displayTarget + ' Mastery points';
  }
  document.querySelectorAll('#mastery-stars .mastery-star').forEach((star, i) => {
    star.classList.toggle('lit', stars > i);
  });

  const t1 = document.getElementById('tab-zone-1');
  const t2 = document.getElementById('tab-zone-2');
  const t3 = document.getElementById('tab-zone-3');
  [t1, t2, t3].forEach((t) => {
    if (!t) return;
    t.classList.remove('tab-bronze', 'tab-silver', 'tab-gold');
  });
  if (t1) {
    const s1 = getStarsEarned(state.masteryPoints[1] || 0);
    if (s1 === 1) t1.classList.add('tab-bronze');
    else if (s1 === 2) t1.classList.add('tab-silver');
    else if (s1 === 3) t1.classList.add('tab-gold');
  }
  if (t2) {
    const s2 = getStarsEarned(state.masteryPoints[2] || 0);
    if (s2 === 1) t2.classList.add('tab-bronze');
    else if (s2 === 2) t2.classList.add('tab-silver');
    else if (s2 === 3) t2.classList.add('tab-gold');
  }

  const z1Stars = getStarsEarned(state.masteryPoints[1] || 0);
  const wildflowers = document.getElementById('farm-wildflowers');
  const butterflies = document.getElementById('garden-butterflies');
  const house = document.getElementById('farm-house');
  const smoke = document.getElementById('house-smoke');
  const lanternL = document.getElementById('house-lantern-left');
  const lanternR = document.getElementById('house-lantern-right');
  const rainbow = document.getElementById('farm-rainbow');
  const garland = document.getElementById('house-garland');

  if (wildflowers) wildflowers.classList.toggle('hidden', z1Stars < 1);
  if (butterflies) butterflies.classList.toggle('hidden', z1Stars < 1);
  if (house) house.classList.toggle('lit-windows', z1Stars >= 2);
  if (smoke) smoke.classList.toggle('hidden', z1Stars < 2);
  if (lanternL) lanternL.classList.toggle('hidden', z1Stars < 2);
  if (lanternR) lanternR.classList.toggle('hidden', z1Stars < 2);
  if (rainbow) rainbow.classList.toggle('hidden', z1Stars < 3);
  if (garland) garland.classList.toggle('hidden', z1Stars < 3);

  const z2Stars = getStarsEarned(state.masteryPoints[2] || 0);
  const sunbeams = document.getElementById('coop-sunbeams');
  const strawPiles = document.getElementById('coop-straw-piles');
  const fairylights = document.getElementById('coop-fairylights');
  const wallPlaque = document.getElementById('coop-wall-plaque');
  const coopRug = document.getElementById('coop-rug');
  const goldSparkles = document.getElementById('coop-gold-sparkles');
  const coopContent = document.getElementById('coop-content');

  if (sunbeams) sunbeams.classList.toggle('hidden', z2Stars < 1);
  if (strawPiles) strawPiles.classList.toggle('hidden', z2Stars < 1);
  if (fairylights) fairylights.classList.toggle('hidden', z2Stars < 2);
  if (wallPlaque) wallPlaque.classList.toggle('hidden', z2Stars < 2);
  if (coopRug) coopRug.classList.toggle('hidden', z2Stars < 3);
  if (goldSparkles) goldSparkles.classList.toggle('hidden', z2Stars < 3);
  if (coopContent) coopContent.classList.toggle('coop-tier-3', z2Stars >= 3);
}

function renderZoneTabs() {
  const t1 = document.getElementById('tab-zone-1');
  const t2 = document.getElementById('tab-zone-2');
  const t3 = document.getElementById('tab-zone-3');
  if (t1) t1.classList.toggle('active', state.activeZone === 1);
  if (t2) t2.classList.toggle('active', state.activeZone === 2);
  if (t3) t3.classList.toggle('active', state.activeZone === 3);
  const z1 = document.getElementById('zone-1');
  const z2 = document.getElementById('zone-2');
  const z3 = document.getElementById('zone-3');
  if (z1) z1.classList.toggle('active', state.activeZone === 1);
  if (z2) z2.classList.toggle('active', state.activeZone === 2);
  if (z3) z3.classList.toggle('active', state.activeZone === 3);
}

function renderDecorSlot(slotEl, item) {
  if (!slotEl) return;
  slotEl.classList.remove('owned', 'pet-ready', 'tarot-ready');
  slotEl.innerHTML = '';
  if (!item) return;
  slotEl.classList.add('owned');
  slotEl.innerHTML = renderItemGraphic(item);
  slotEl.setAttribute('data-item', item);
  if (item === 'aphelia' && state.apheliaPetReady) slotEl.classList.add('pet-ready');
  if (item === 'tarot_table' && (Date.now() - (state.tarotLastFortune || 0) >= 180000)) {
    slotEl.classList.add('tarot-ready');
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
    flowerEl.innerHTML = item ? '<span>' + itemIcon(item) + '</span>' : '';
    if (item) flowerEl.setAttribute('data-item', item);
    else flowerEl.removeAttribute('data-item');
  }

  const gardenArea = document.getElementById('garden-area');
  if (gardenArea) gardenArea.classList.toggle('frozen', !!state.poltergeistActive);
  const poltEl = document.getElementById('poltergeist-event');
  if (poltEl) poltEl.classList.toggle('hidden', !state.poltergeistActive);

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
      price.innerHTML = coinHtml(BED_PRICES[i] || 0);
      bedEl.appendChild(price);
      continue;
    }
    bedEl.classList.add('unlocked');
    if (bed.crop) {
      const data = CROP_DATA[bed.crop];
      const needed = data ? data.waters : 1;
      if (data && !bed.ripe && bed.watersDone >= data.waters) bed.ripe = true;
      let icon = '🌱';
      if (bed.ripe) icon = data ? data.emoji : '🌱';
      else if (bed.watersDone > 0) icon = '🌿';
      const cropEl = document.createElement('span');
      cropEl.className = 'crop';
      cropEl.textContent = icon;
      if (bed.ripe) cropEl.classList.add('ripe'); else cropEl.classList.add('growing');
      bedEl.appendChild(cropEl);
      if (!bed.ripe && data && data.emoji) {
        const badge = document.createElement('span');
        badge.className = 'crop-badge';
        badge.textContent = data.emoji;
        bedEl.appendChild(badge);
      }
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

  const questsBtn = document.getElementById('btn-daily-quests');
  if (questsBtn) {
    const hasPending = (state.dailyQuests || []).some((q) => !q.claimed);
    if (hasPending) questsBtn.classList.add('has-active');
    else questsBtn.classList.remove('has-active');
  }

  const questsBadge = document.getElementById('quests-badge');
  if (questsBadge) {
    const hasClaimable = (state.dailyQuests || []).some((q) => !q.claimed && q.progress >= q.target);
    if (hasClaimable) questsBadge.classList.remove('hidden');
    else questsBadge.classList.add('hidden');
  }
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
      price.innerHTML = coinHtml(HEN_SLOT_PRICES[i - 1] || 0);
      slotEl.appendChild(price);
      continue;
    }
    if (hen) {
      slotEl.classList.add('owned');
      const henEl = document.createElement('span');
      henEl.className = 'hen';
      henEl.textContent = '🐔';
      slotEl.appendChild(henEl);
      if (hen.ready) {
        const eggEl = document.createElement('span');
        eggEl.className = 'hen-ready-egg';
        eggEl.textContent = '🥚';
        slotEl.appendChild(eggEl);
      } else if (hen.watersDone > 0) {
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
function hasScarecrow() { return state.placedDecor.indexOf('scarecrow') !== -1; }

function triggerRandomEvent(zone) {
  if (zone === 2) {
    if (state.activeEscapeHen === null && Math.random() < 0.05) {
      const hens = state.placedHens.map((h, i) => (h ? i : -1)).filter((i) => i !== -1);
      if (hens.length > 0) {
        state.activeEscapeHen = hens[Math.floor(Math.random() * hens.length)];
        AudioEngine.playChickenPanic();
        showToast('🐔💨 Your chicken is running', 'error');
        saveState(); renderCoop();
      }
    }
    return;
  }

  if (!state.poltergeistActive && Math.random() < 0.05) {
    state.poltergeistActive = true;
    AudioEngine.playGhost();
    showToast('👻 A mischievous Poltergeist froze your garden! Tap it fast!', 'error');
    saveState(); renderFarm();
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
        saveState(); renderFarm();
        return;
      }
    }
  }

  if (!state.cloverActive) {
    const allFlowers = state.placedFlowers.every((f) => f !== null);
    const cloverChance = allFlowers ? 0.20 : 0.10;
    if (Math.random() < cloverChance) {
      state.cloverActive = true;
      saveState(); renderFarm();
    }
  }
}

function isPlayerStuck() {
  const seeds = (state.seeds.radish || 0) + (state.seeds.carrot || 0) + (state.seeds.wheat || 0);
  const planted = (state.beds || []).some((b) => b && b.crop);
  const ripe = (state.beds || []).some((b) => b && b.ripe);
  const fulfillable = (state.orders || []).some((o) => o && !o.claimed && canFulfillOrder(o));
  const claimable = (state.dailyQuests || []).some((q) => q && !q.claimed && q.progress >= q.target);
  return state.coins < 5 && seeds === 0 && !planted && !ripe && !fulfillable && !claimable;
}

function checkLetterTrigger() {
  const letterEl = document.getElementById('letter-event');
  if (!letterEl) return;
  if (state.activeLetter) { letterEl.classList.remove('hidden'); return; }
  if (state.letterUsedThisCycle) { letterEl.classList.add('hidden'); return; }
  const orders = state.orders || [];
  const allClaimed = orders.length > 0 && orders.every((o) => o.claimed);
  if (!allClaimed && !isPlayerStuck()) { letterEl.classList.add('hidden'); return; }
  if (letterEl.classList.contains('hidden')) {
    letterEl.classList.remove('hidden');
    AudioEngine.playPopUp();
  }
}

// --- END OF PART 1 ---

// ============================================================
// DAILY QUESTS
// ============================================================
function initDailyQuests() {
  const now = Date.now();
  if (!Array.isArray(state.dailyQuests) || state.dailyQuests.length === 0 || now >= state.dailyQuestsResetTime) {
    const db = window.DAILY_QUESTS_DB || [];
    let pool = db.filter((q) => q.zone === 1 || (state.coopUnlocked && q.zone === 2));
    if (pool.length === 0) pool = db.slice();
    const shuffled = fisherYates(pool);
    const picked = shuffled.slice(0, 3);
    state.dailyQuests = picked.map((q) => ({
      id: q.id,
      title: q.title,
      text: q.text || q.description || q.title || '',
      type: q.type,
      target: q.target,
      rewardType: q.rewardType,
      rewardQty: q.rewardQty,
      progress: 0,
      claimed: false
    }));
    state.dailyQuestsResetTime = now + 86400000;
    state.dailyQuestsAllClaimed = false;
    saveState();
  }
  renderDailyQuestsModal();
}

function trackQuestProgress(type, amount) {
  if (!Array.isArray(state.dailyQuests) || state.dailyQuests.length === 0) return;
  if (type === 'streak_reset') {
    let changed = false;
    state.dailyQuests.forEach((q) => {
      if (!q.claimed && q.type === 'streak_ans') { q.progress = 0; changed = true; }
    });
    if (changed) { saveState(); renderFarm(); }
    return;
  }
  const amt = (amount === undefined || amount === null) ? 1 : amount;
  if (amt === 0) return;
  let changed = false;
  state.dailyQuests.forEach((q) => {
    if (q.claimed) return;
    if (q.type === type) {
      q.progress = Math.min(q.target, q.progress + amt);
      changed = true;
    }
  });
  if (changed) {
    saveState();
    renderFarm();
    const modal = document.getElementById('daily-quests-modal');
    if (modal && !modal.classList.contains('hidden')) renderDailyQuestsModal();
  }
}

function renderDailyQuestsModal() {
  const listEl = document.getElementById('daily-quests-list');
  if (!listEl) return;
  listEl.innerHTML = '';
  (state.dailyQuests || []).forEach((q, idx) => {
    const isComplete = q.progress >= q.target;
    const card = document.createElement('div');
    card.className = 'quest-card' + (q.claimed ? ' quest-claimed' : (isComplete ? ' quest-complete' : ''));
    const left = document.createElement('div');
    left.className = 'quest-left';
    const name = document.createElement('div');
    name.className = 'quest-name';
    name.textContent = q.text || q.title;
    const progress = document.createElement('div');
    progress.className = 'quest-progress-text';
    progress.textContent = 'Progress: ' + Math.min(q.progress, q.target) + ' / ' + q.target;
    const reward = document.createElement('div');
    reward.className = 'quest-reward';
    const rewardIcon = q.rewardType === 'coins' ? '<span class="coin-icon"></span>' :
      q.rewardType === 'seeds_radish' ? '🌱' :
      q.rewardType === 'seeds_carrot' ? '🥕' :
      q.rewardType === 'seeds_wheat' ? '🌾' : '<span class="coin-icon"></span>';
    reward.innerHTML = 'Reward: ' + rewardIcon + ' ' + q.rewardQty;
    left.appendChild(name);
    left.appendChild(progress);
    left.appendChild(reward);
    card.appendChild(left);

    const btn = document.createElement('button');
    btn.className = 'quest-claim';
    if (q.claimed) {
      btn.textContent = '✓';
      btn.disabled = true;
    } else if (isComplete) {
      btn.textContent = 'Claim';
      btn.addEventListener('click', () => claimDailyQuest(idx, btn));
    } else {
      btn.textContent = 'In progress';
      btn.disabled = true;
    }
    card.appendChild(btn);
    listEl.appendChild(card);
  });
  renderDailyQuestsTimer();
}

function claimDailyQuest(idx, btnEl) {
  const q = state.dailyQuests[idx];
  if (!q || q.claimed || q.progress < q.target) return;
  AudioEngine.playClick();
  q.claimed = true;
  if (q.rewardType === 'coins') {
    state.coins += q.rewardQty;
    if (btnEl) flyCoinToWallet(btnEl);
  } else if (q.rewardType === 'seeds_radish') {
    state.seeds.radish = (state.seeds.radish || 0) + q.rewardQty;
  } else if (q.rewardType === 'seeds_carrot') {
    state.seeds.carrot = (state.seeds.carrot || 0) + q.rewardQty;
  } else if (q.rewardType === 'seeds_wheat') {
    state.seeds.wheat = (state.seeds.wheat || 0) + q.rewardQty;
  } else {
    state.coins += q.rewardQty;
  }
  AudioEngine.playCoin();
  AudioEngine.haptic(15);
  saveState();
  renderHeader();
  renderBarn();
  renderDailyQuestsModal();

  if (state.dailyQuests.every((qq) => qq.claimed) && !state.dailyQuestsAllClaimed) {
    state.dailyQuestsAllClaimed = true;
    saveState();
    if (Math.random() < 0.01) {
      const allDecor = ['scarecrow', 'salt_circle', 'tarot_table', 'aphelia', 'coffee_corner'];
      const flowers = ['flower_lavender', 'flower_sunflower', 'flower_tulip'];
      const pool = allDecor.concat(flowers);
      const drop = pool[Math.floor(Math.random() * pool.length)];
      state.inventory[drop] = (state.inventory[drop] || 0) + 1;
      saveState();
      AudioEngine.playRareVictory();
      renderHeader();
      showToast('🎉 RARE LUCK! You won a free decor item in your Chest!', 'success');
    }
  }
}

function renderDailyQuestsTimer() {
  const el = document.getElementById('daily-quests-timer');
  if (!el) return;
  const remaining = Math.max(0, (state.dailyQuestsResetTime || 0) - Date.now());
  const totalSec = Math.floor(remaining / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  el.textContent = 'Next quests in ' + h + ':' + (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

function openDailyQuests() {
  AudioEngine.playClick();
  initDailyQuests();
  renderDailyQuestsModal();
  const modal = document.getElementById('daily-quests-modal');
  if (modal) modal.classList.remove('hidden');
}

// ============================================================
// 8-DAY STREAK CHESTS
// ============================================================
let streakAutoOpened = false;

function checkDailyStreak(force) {
  const expired = (Date.now() - (state.lastStreakResetTime || 0)) >= 86400000;
  let shouldOpen = false;
  if (expired && state.streakClaimedToday) {
    state.streak = (state.streak || 0) + 1;
    state.streakClaimedToday = false;
    state.streakChestOpened = false;
    state.lastLoginDate = new Date().toDateString();
    saveState();
    streakAutoOpened = true;
    shouldOpen = true;
  } else if (expired && !state.streakClaimedToday && (force || !streakAutoOpened)) {
    streakAutoOpened = true;
    shouldOpen = true;
  }
  if (shouldOpen) openStreakModal(true);
  renderHeader();
}

function renderStreakChests() {
  const grid = document.getElementById('streak-chests-grid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const day = i + 1;
    const reward = STREAK_REWARDS[i];
    const chest = document.createElement('div');
    chest.className = 'streak-chest';
    const isActive = Math.min(state.streak, 8) === day && !state.streakClaimedToday;
    const isPast = Math.min(state.streak, 8) > day || (state.streakClaimedToday && Math.min(state.streak, 8) === day);
    const showCoins = isActive && state.streakChestOpened;
    if (isActive && !showCoins) chest.classList.add('reward-ready');
    if (showCoins) chest.classList.add('coins-ready');
    if (isPast) chest.classList.add('claimed');
    if (!isActive && !isPast) chest.classList.add('locked');
    if (showCoins) {
      chest.innerHTML = '<span class="streak-coin-reward">' + coinHtml(reward) + '</span><span>Day ' + day + (day === 8 ? '+' : '') + '</span>';
      chest.addEventListener('click', () => collectStreakReward(reward, chest));
    } else {
      chest.innerHTML = '<span class="streak-chest-icon">' + (isPast ? '✅' : '🎁') + '</span><span>Day ' + day + (day === 8 ? '+' : '') + '</span><span class="streak-coin-reward">' + coinHtml(reward) + '</span>';
      if (isActive) chest.addEventListener('click', () => revealStreakCoins());
    }
    grid.appendChild(chest);
  }
}

function revealStreakCoins() {
  AudioEngine.playBuy();
  AudioEngine.haptic(20);
  state.streakChestOpened = true;
  saveState();
  renderStreakChests();
}

function collectStreakReward(reward, fromEl) {
  AudioEngine.playCoin();
  AudioEngine.haptic(15);
  if (fromEl) flyCoinToWallet(fromEl);
  state.coins += reward;
  state.streakClaimedToday = true;
  state.streakChestOpened = false;
  state.lastStreakResetTime = Date.now();
  state.lastLoginDate = new Date().toDateString();
  streakAutoOpened = false;
  saveState();
  renderHeader();
  const modal = document.getElementById('streak-modal');
  if (modal) modal.classList.add('hidden');
}

function openStreakModal(silent) {
  if (!silent) AudioEngine.playClick();
  else AudioEngine.playPopUp();
  renderStreakChests();
  const modal = document.getElementById('streak-modal');
  if (modal) modal.classList.remove('hidden');
}

// ============================================================
// SHOP
// ============================================================
function isDecorPlacedOrOwned(id) {
  if (state.placedDecor.indexOf(id) !== -1) return true;
  if (state.inventory[id] && state.inventory[id] > 0) return true;
  return false;
}
function countFlowersPlaced() { return state.placedFlowers.filter((x) => x).length; }
function totalFlowersOwned() {
  let t = 0;
  ['flower_lavender', 'flower_sunflower', 'flower_tulip'].forEach((id) => { t += (state.inventory[id] || 0); });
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
  buy.innerHTML = coinHtml(item.price);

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
    trackQuestProgress('buy_seed', 1);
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
// SEED PICKER / SLOT PICKER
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
        if (!state.placedFlowers.every((f) => f !== null)) state.flowersFullToastShown = false;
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
          if (state.placedFlowers.every((f) => f !== null) && !state.flowersFullToastShown) {
            state.flowersFullToastShown = true;
            showToast('🌸 Wow. Your garden is filled with flowers. Your chance to get a lucky clover is increased!', 'success');
          }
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
function orderItemValue(key) {
  if (key === 'egg') return 50 + getEggTierBonus(state.masteryPoints[2] || 0);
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
  state.letterUsedThisCycle = false;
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
    reward.innerHTML = coinHtml(order.reward);
    const claim = document.createElement('button');
    claim.className = 'order-claim';
    claim.textContent = order.claimed ? '✓' : 'Claim';
    claim.disabled = order.claimed;
    if (!order.claimed) claim.addEventListener('click', () => claimOrder(order, claim));
    card.appendChild(name);
    card.appendChild(items);
    card.appendChild(reward);
    card.appendChild(claim);
    container.appendChild(card);
  });
  updateRefreshCooldown();
}

function claimOrder(order, btnEl) {
  if (order.claimed) return;
  AudioEngine.playClick();
  if (!canFulfillOrder(order)) { AudioEngine.playBuzzer(); showToast('Complete the order first', 'error'); return; }
  AudioEngine.playCoin();
  AudioEngine.haptic(15);
  order.items.forEach((it) => {
    if (it.key === 'egg') state.eggs -= it.qty;
    else state.crops[it.key] -= it.qty;
  });
  state.coins += order.reward;
  order.claimed = true;
  ensureStats();
  state.stats.ordersCompleted += 1;
  if (btnEl) flyCoinToWallet(btnEl);
  trackQuestProgress('order', 1);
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
// LETTERS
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
  if (!headerEl || !bodyEl) return;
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

function articlePillsChanged() {
  if (!state.activeLetter || !state.activeLetter.letter) return 0;
  let count = 0;
  state.activeLetter.letter.segments.forEach((seg, idx) => {
    if (typeof seg !== 'string' && state.activeLetter.changed[idx]) count += 1;
  });
  return count;
}

function checkLetterSendEnabled() {
  const sendBtn = document.getElementById('btn-send-letter');
  if (!sendBtn || !state.activeLetter) return;
  sendBtn.disabled = articlePillsChanged() < 1;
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
    AudioEngine.haptic(20);
    const env = document.getElementById('envelope-anim');
    if (env) { env.classList.remove('hidden'); setTimeout(() => env.classList.add('hidden'), 1300); }
    const thanks = (window.LETTER_THANKS && window.LETTER_THANKS.length)
      ? window.LETTER_THANKS[Math.floor(Math.random() * window.LETTER_THANKS.length)]
      : 'Thanks a lot!';
    showToast((letter.sender || letter.name || 'Neighbor') + ': "' + thanks + '" +5 mastery, +10 coins!', 'success');
    const oldPts = state.masteryPoints[1] || 0;
    state.masteryPoints[1] = oldPts + 5;
    checkTierUp(1, oldPts, state.masteryPoints[1]);
    checkFarmUnlocks(oldPts, state.masteryPoints[1]);
    state.coins += 10;
    state.lastRefreshTime = (state.lastRefreshTime || 0) - 60000;
    state.letterUsedThisCycle = true;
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
  const forceChoice = (mode === 'poltergeist' || mode === 'blitz');
  const q = drawQuestion(level, forceChoice);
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
    const stolen = Math.min(10, Math.floor(state.coins * 0.1));
    state.coins = Math.max(0, state.coins - stolen);
    state.poltergeistActive = false;
    showToast('👻 The Ghost stole ' + stolen + ' coins!', 'error');
  }
  saveState(); renderAll();
}

function handleCloseQuestion() {
  if (questionDeck.mode === 'poltergeist') { handlePoltergeistFail(); closeQuestionSheet(); return; }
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
  const duration = (questionDeck.current && questionDeck.current.type === 'builder') ? 40 : 30;
  questionDeck.blitzTimeLeft = duration;
  questionDeck.blitzDuration = duration;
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
    const dur = questionDeck.blitzDuration || 30;
    const pct = Math.max(0, questionDeck.blitzTimeLeft) / dur;
    const dash = pct * 100;
    ring.setAttribute('stroke-dasharray', dash + ' ' + (100 - dash));
  }
}

function handleBlitzTimeout() {
  clearInterval(blitzTimerInterval);
  blitzTimerInterval = null;
  if (questionDeck.mode === 'poltergeist') { handlePoltergeistFail(); closeQuestionSheet(); return; }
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
    recordAnswer(true);
    AudioEngine.playCorrect();
    AudioEngine.haptic(15);
    let coinReward = (questionDeck.mode === 'blitz' || questionDeck.mode === 'poltergeist' || questionDeck.mode === 'chick') ? 2 : 1;
    let masteryGain = 3;
    if (state.goldenRainActive) { coinReward *= 2; masteryGain = 6; }
    state.coins += coinReward;
    const az = state.activeZone;
    if (az === 1 || az === 2) {
      const oldPts = state.masteryPoints[az] || 0;
      state.masteryPoints[az] = oldPts + masteryGain;
      checkTierUp(az, oldPts, state.masteryPoints[az]);
      if (az === 1) checkFarmUnlocks(oldPts, state.masteryPoints[az]);
    }
    state.combo += 1;

    const goldenTarget = state.placedDecor.indexOf('coffee_corner') !== -1 ? 4 : 5;
    if (state.combo >= goldenTarget && !state.goldenRainActive) {
      state.goldenRainActive = true;
      state.goldenRainLeft = 5;
      AudioEngine.playGoldenRain();
      showToast('⚡ Golden Rain! 2x rewards for 5 questions!', 'success');
      trackQuestProgress('golden_rain', 1);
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
    if (questionDeck.mode === 'blitz' && state.activeCrowBed !== null) state.activeCrowBed = null;
    if (questionDeck.mode === 'blitz' && state.activeEscapeHen !== null) state.activeEscapeHen = null;
    if (questionDeck.mode === 'chick') {
      if (state.chickStage === 1) {
        state.chickStage = 2;
        showToast('🐣 Chick growing! (1/2) Tap again for the final question!', 'success');
      } else if (state.chickStage === 2) {
        state.activeChickHen = null;
        state.chickStage = 0;
        state.inventory.hen = (state.inventory.hen || 0) + 1;
        AudioEngine.playHooray();
        showToast("🐔 You raised a free Lil' Hen! Added to Chest!", 'success');
      }
    }

    if (questionDeck.currentHen !== null && questionDeck.mode === 'normal') {
      const hen = state.placedHens[questionDeck.currentHen];
      if (hen) {
        hen.watersDone = (hen.watersDone || 0) + 1;
        if (hen.watersDone >= 2) hen.ready = true;
        showToast('Hen cared for! (' + Math.min(hen.watersDone, 2) + '/2)', 'success');
        trackQuestProgress('feed_hen', 1);
      }
    } else if (questionDeck.currentBed !== null && questionDeck.mode === 'normal') {
      const bed = state.beds[questionDeck.currentBed];
      if (bed && bed.crop && !bed.ripe) {
        bed.watersDone = (bed.watersDone || 0) + 1;
        const data = CROP_DATA[bed.crop];
        if (data && bed.watersDone >= data.waters) bed.ripe = true;
        trackQuestProgress('water', 1);
      }
    }

    if (state.placedDecor.indexOf('aphelia') !== -1) {
      state.apheliaCorrectCount = (state.apheliaCorrectCount || 0) + 1;
      if (state.apheliaCorrectCount >= 5) {
        state.apheliaCorrectCount = 0;
        state.apheliaPetReady = true;
      }
    }

    trackQuestProgress('correct', 1);
    trackQuestProgress('streak_ans', 1);
    if (state.activeZone === 2) trackQuestProgress('coop_correct', 1);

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

  recordAnswer(false);
  AudioEngine.playWrong();
  state.combo = 0;
  const az2 = state.activeZone;
  if (az2 === 1 || az2 === 2) {
    const oldPts = state.masteryPoints[az2] || 0;
    state.masteryPoints[az2] = oldPts + 1;
    checkTierUp(az2, oldPts, state.masteryPoints[az2]);
    if (az2 === 1) checkFarmUnlocks(oldPts, state.masteryPoints[az2]);
  }
  trackQuestProgress('streak_reset', 0);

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

  if (questionDeck.mode === 'poltergeist') { handlePoltergeistFail(); saveState(); renderAll(); return; }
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
    showToast('No ' + cropLabel(seedId) + ' seeds! Buy some in the Shop.', 'error');
    return;
  }
  state.seeds[seedId] -= 1;
  bed.crop = seedId; bed.watersDone = 0; bed.ripe = false;
  AudioEngine.playPlant();
  AudioEngine.haptic(15);
  trackQuestProgress('plant', 1);
  showToast('Planted ' + cropLabel(seedId) + '!', 'success');
  saveState(); renderAll();
}

function harvestBed(bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.ripe || !bed.crop) return;
  const crop = bed.crop;
  state.crops[crop] = (state.crops[crop] || 0) + 1;
  AudioEngine.playCoin();
  AudioEngine.haptic(15);
  trackQuestProgress('harvest', 1);
  if (crop === 'wheat') trackQuestProgress('harvest_wheat', 1);
  showToast('Harvested 1 ' + cropLabel(crop) + '!', 'success');
  bed.crop = null; bed.watersDone = 0; bed.ripe = false;
  saveState(); renderAll(); triggerRandomEvent(state.activeZone);
}

function handleDecorSlotClick(index) {
  const item = state.placedDecor[index];
  const slotEl = document.getElementById('decor-slot-' + (index + 1));
  if (item) {
    AudioEngine.playClick();
    AudioEngine.playDecorSound(item);
    if (item === 'salt_circle') showToast('Wards your farm against ghosts.', 'info');
    else if (item === 'scarecrow') showToast('Crows shall not pass!', 'info');
    else if (item === 'coffee_corner') showToast('Smell of fresh coffee fills the air.', 'info');
    else if (item === 'tarot_table') {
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
          AudioEngine.haptic(15);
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
    } else { AudioEngine.playBuzzer(); showToast('Not enough money', 'error'); }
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
    AudioEngine.haptic(15);
    state.eggs += 1;
    hen.watersDone = 0;
    hen.ready = false;
    spawnFloatingEmoji(slotEl, '🥚');
    trackQuestProgress('collect_egg', 1);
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
  else if (code === 'COOP') {
    const oldPts = state.masteryPoints[1] || 0;
    state.masteryPoints[1] = Math.max(oldPts, 80);
    state.coins += 200;
    checkFarmUnlocks(oldPts, state.masteryPoints[1]);
    applied = true;
    showToast('🏡 Coop unlocked!', 'success');
  }
  else if (code === 'STAR1') { if (z !== 3) { const oldPts = state.masteryPoints[z] || 0; state.masteryPoints[z] = 100; checkTierUp(z, oldPts, 100); if (z === 1) checkFarmUnlocks(oldPts, 100); } applied = true; showToast('⭐ Star 1 on this tab!', 'success'); }
  else if (code === 'STAR2') { if (z !== 3) { const oldPts = state.masteryPoints[z] || 0; state.masteryPoints[z] = 250; checkTierUp(z, oldPts, 250); if (z === 1) checkFarmUnlocks(oldPts, 250); } applied = true; showToast('⭐⭐ Star 2 on this tab!', 'success'); }
  else if (code === 'STAR3') { if (z !== 3) { const oldPts = state.masteryPoints[z] || 0; state.masteryPoints[z] = 500; checkTierUp(z, oldPts, 500); if (z === 1) checkFarmUnlocks(oldPts, 500); } applied = true; showToast('⭐⭐⭐ Star 3 on this tab!', 'success'); }
  else if (code === 'GHOST') {
    state.poltergeistActive = true;
    state.poltergeistIntroSeen = true;
    AudioEngine.playGhost();
    applied = true;
    showToast('👻 Poltergeist triggered!', 'success');
  } else if (code === 'STREAK') {
    state.lastStreakResetTime = Date.now() - 86400001;
    checkDailyStreak(true);
    applied = true;
    showToast('🔥 24 hours simulated! Streak bonus is ready.', 'success');
  } else if (code === 'CROPS') {
    state.crops.radish += 3;
    state.crops.carrot += 3;
    state.crops.wheat += 3;
    state.eggs += 3;
    applied = true;
    showToast('🌾 +3 of each crop and egg added to Barn!', 'success');
  }
  if (applied) { saveState(); renderAll(); renderShop(); renderBarn(); input.value = ''; }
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
  const btnMusic = document.getElementById('btn-music');
  if (btnMusic) btnMusic.addEventListener('click', () => {
    AudioEngine.musicMuted = !AudioEngine.musicMuted;
    if (AudioEngine.musicMuted) AudioEngine.stopMusic(); else AudioEngine.startMusic();
    AudioEngine.playClick();
    renderHeader();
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
  const tab3 = document.getElementById('tab-zone-3');
  if (tab3) tab3.addEventListener('click', () => { AudioEngine.playClick(); switchZone(3); });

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

  const poltEl = document.getElementById('poltergeist-event');
  if (poltEl) { poltEl.style.pointerEvents = 'auto'; poltEl.addEventListener('click', handlePoltergeistClick); }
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

  const questsBtn = document.getElementById('btn-daily-quests');
  if (questsBtn) questsBtn.addEventListener('click', openDailyQuests);
  const questsClose = document.getElementById('btn-close-quests');
  if (questsClose) questsClose.addEventListener('click', () => { AudioEngine.playClick(); closeModal('daily-quests-modal'); });

  const streakPill = document.getElementById('streak-display');
  if (streakPill) streakPill.addEventListener('click', openStreakModal);
  const streakClose = document.getElementById('btn-close-streak');
  if (streakClose) streakClose.addEventListener('click', () => { AudioEngine.playClick(); closeModal('streak-modal'); });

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
    state.coopWelcomeSeen = true; saveState();
    const m = document.getElementById('coop-welcome-modal'); if (m) m.classList.add('hidden');
  });
  const btnPolterGo = document.getElementById('btn-poltergeist-go');
  if (btnPolterGo) btnPolterGo.addEventListener('click', () => {
    AudioEngine.playClick();
    state.poltergeistIntroSeen = true; saveState();
    const m = document.getElementById('poltergeist-intro-modal'); if (m) m.classList.add('hidden');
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
  const btnOpenStats = document.getElementById('btn-open-stats');
  if (btnOpenStats) btnOpenStats.addEventListener('click', () => { AudioEngine.playClick(); renderStatsPanel(); openModal('stats-modal'); });
  const btnCloseStats = document.getElementById('btn-close-stats');
  if (btnCloseStats) btnCloseStats.addEventListener('click', () => { AudioEngine.playClick(); closeModal('stats-modal'); });
  const btnUnlockNice = document.getElementById('btn-unlock-nice');
  if (btnUnlockNice) btnUnlockNice.addEventListener('click', () => { AudioEngine.playClick(); closeModal('unlock-modal'); });
  const btnOpenBackup = document.getElementById('btn-open-backup');
  if (btnOpenBackup) btnOpenBackup.addEventListener('click', () => {
    AudioEngine.playClick();
    const bp = document.getElementById('backup-panel');
    if (bp) bp.classList.toggle('hidden');
  });
  const btnOpenCheats = document.getElementById('btn-open-cheats');
  if (btnOpenCheats) btnOpenCheats.addEventListener('click', () => {
    AudioEngine.playClick();
    const cp = document.getElementById('cheats-panel');
    if (cp) cp.classList.toggle('hidden');
  });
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
    AudioEngine.playRepair();
    AudioEngine.haptic(25);
    showToast('Warm Coop unlocked!', 'success');
    saveState(); renderAll(); renderShop(); generateOrders();
    if (!state.coopWelcomeSeen) {
      setTimeout(() => { renderCoopWelcome(); }, 400);
    }
  });

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay && overlay.id !== 'welcome-modal' && overlay.id !== 'coop-welcome-modal' && overlay.id !== 'poltergeist-intro-modal') overlay.classList.add('hidden');
    });
  });

  setInterval(() => { updateRefreshCooldown(); checkDailyStreak(false); }, 1000);
  setInterval(renderDailyQuestsTimer, 1000);
}

// ============================================================
// INIT
// ============================================================
function init() {
  loadState();
  initDailyQuests();
  renderAll();
  renderShop();
  renderOrders();
  renderChest();
  updateRefreshCooldown();
  bindEvents();
  checkDailyStreak();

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

