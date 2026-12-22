'use strict';

const SAVE_KEY = 'aliceFarm_v19';

function makeDefaultBeds() {
  const beds = new Array();
  for (let i = 0; i < 8; i++) {
    beds.push({ unlocked: i < 2, crop: null, watersDone: 0, ripe: false });
  }
  return beds;
}

function makeDefaultInventory() {
  return {
    scarecrow: 0, salt_circle: 0, tinfoil_hat: 0, tarot_table: 0, aphelia: 0, coffee_corner: 0,
    hen: 0, duck: 0, cow: 0,
    flower_lavender: 0, flower_sunflower: 0, flower_tulip: 0
  };
}

const DEFAULT_STATE = {
  coins: 30,
  streak: 1,
  lastStreakResetTime: 0,
  streakChestOpened: false,
  streakClaimedToday: false,
  combo: 0,
  goldenRainActive: false,
  goldenRainLeft: 0,
goldenRainActive: false,
  goldenRainLeft: 0,
  goldenRainEndTime: 0,
  welcomeSeen: false,
  coopWelcomeSeen: false,
  shedWelcomeSeen: false,
  masteryPoints: { 1: 0, 2: 0, 3: 0 },
  activeZone: 1,
  coopUnlocked: false,
  shedUnlocked: false,
  beds: makeDefaultBeds(),
  inventory: makeDefaultInventory(),
  placedDecor: new Array(null, null, null, null, null),
  placedFlowers: new Array(null, null, null, null, null, null, null, null),
  placedHens: new Array(null, null, null, null),
  placedCows: new Array(null, null, null, null),
  unlockedHenSlots: 1,
  unlockedCowSlots: 1,
  seeds: { radish: 0, carrot: 0, wheat: 0, clover: 0, pumpkin: 0 },
  crops: { radish: 0, carrot: 0, wheat: 0, clover: 0, pumpkin: 0 },
  eggs: 0,
  feathers: 0,
  milk: 0,
  apheliaCorrectCount: 0,
  apheliaPetReady: false,
  tarotLastFortune: 0,
  orders: new Array(),
  lastRefreshTime: 0,
  refreshCooldownMs: 5 * 60 * 1000,
  activeCrowBed: null,
  activeEscapeHen: null,
  activeChickHen: null,
  chickStage: 0,
  cloverActive: false,
  poltergeistActive: false,
  poltergeistIntroSeen: false,
  activeUfoCow: null,
  activeGoldenJugCow: null,
  dailyQuests: new Array(),
  dailyQuestsResetTime: 0,
  dailyQuestsAllClaimed: false,
  flowersFullToastShown: false,
  deck: { 1: new Array(), 2: new Array(), 3: new Array() },
  letterDeck: new Array(),
  activeLetter: null,
 achievementsClaimed: {},
   stats: {
    questionsAnswered: 0,
    questionsCorrect: 0,
    bestCombo: 0,
    cropsHarvested: 0,
    eggsCollected: 0,
    feathersCollected: 0,
    milkCollected: 0,
    ordersCompleted: 0,
    lettersSent: 0,
    ghostsBanished: 0,
    ghostCoinsStolen: 0,
    ufosDefeated: 0,
    cowsAbducted: 0,
    crowsChased: 0,
    cropsEatenByCrows: 0,
    hensCaught: 0,
    hensEscaped: 0,
    chicksFound: 0,
    cloversFound: 0,
    coinsEarned: 0
  }
};

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function mergeDefaults(saved) {
  const base = deepClone(DEFAULT_STATE);
  base.beds = makeDefaultBeds();
  base.inventory = makeDefaultInventory();
  base.placedDecor = new Array(null, null, null, null, null);
  base.placedFlowers = new Array(null, null, null, null, null, null, null, null);
  base.placedHens = new Array(null, null, null, null);
  base.placedCows = new Array(null, null, null, null);
  base.masteryPoints = { 1: 0, 2: 0, 3: 0 };
  if (!saved || typeof saved !== 'object') return base;

  Object.keys(base).forEach((k) => {
    if (saved[k] === undefined) return;
    if (k === 'beds' && Array.isArray(saved.beds)) {
      for (let i = 0; i < 8; i++) if (saved.beds[i]) base.beds[i] = Object.assign(base.beds[i], saved.beds[i]);
    } else if (k === 'seeds' || k === 'crops' || k === 'stats') {
      base[k] = Object.assign(base[k], saved[k] || {});
} else if (k === 'achievementsClaimed') {
      base.achievementsClaimed = Object.assign({}, saved.achievementsClaimed || {});
    } else if (k === 'inventory') {
      base.inventory = Object.assign(base.inventory, saved.inventory || {});
    } else if (k === 'masteryPoints') {
      if (typeof saved.masteryPoints === 'number') {
        base.masteryPoints = { 1: saved.masteryPoints, 2: 0, 3: 0 };
      } else if (saved.masteryPoints && typeof saved.masteryPoints === 'object') {
        base.masteryPoints = {
          1: saved.masteryPoints[1] || 0,
          2: saved.masteryPoints[2] || 0,
          3: saved.masteryPoints[3] || 0
        };
      }
    } else if (k === 'deck') {
      base.deck = {
        1: Array.isArray(saved.deck && saved.deck[1]) ? saved.deck[1].slice() : new Array(),
        2: Array.isArray(saved.deck && saved.deck[2]) ? saved.deck[2].slice() : new Array(),
        3: Array.isArray(saved.deck && saved.deck[3]) ? saved.deck[3].slice() : new Array()
      };
    } else if (k === 'placedHens' && Array.isArray(saved.placedHens)) {
      base.placedHens = saved.placedHens.length === 4 ? saved.placedHens.slice() : new Array(null, null, null, null);
    } else if (k === 'placedCows' && Array.isArray(saved.placedCows)) {
      base.placedCows = saved.placedCows.length === 4 ? saved.placedCows.slice() : new Array(null, null, null, null);
    } else if (k === 'placedDecor' && Array.isArray(saved.placedDecor)) {
      base.placedDecor = saved.placedDecor.length === 5 ? saved.placedDecor.slice() : new Array(null, null, null, null, null);
    } else if (k === 'placedFlowers' && Array.isArray(saved.placedFlowers)) {
      base.placedFlowers = saved.placedFlowers.length === 8 ? saved.placedFlowers.slice() : new Array(null, null, null, null, null, null, null, null);
    } else if (k === 'dailyQuests' && Array.isArray(saved.dailyQuests)) {
      base.dailyQuests = saved.dailyQuests.slice();
    } else {
      base[k] = saved[k];
    }
  });
  return base;
}

let state = deepClone(DEFAULT_STATE);

const tgApp = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
if (tgApp) {
  try {
    tgApp.ready();
    tgApp.expand();
    if (typeof tgApp.disableVerticalSwipes === 'function') tgApp.disableVerticalSwipes();
  } catch (e) {}
}

function packStateForCloud() {
  const copy = deepClone(state);
  delete copy.deck;
  delete copy.letterDeck;
  return JSON.stringify(copy);
}

let cloudLoaded = !tgApp;

function saveState() {
  const jsonStr = JSON.stringify(state);
  try { localStorage.setItem(SAVE_KEY, jsonStr); } catch (e) {}
  if (tgApp && tgApp.CloudStorage && cloudLoaded) {
    try {
      tgApp.CloudStorage.setItem(SAVE_KEY, packStateForCloud());
    } catch (e) {}
  }
}

function applyLoadedRaw(raw) {
  if (!raw) return;
  state = mergeDefaults(JSON.parse(raw));
  const validKeys = new Array('radish', 'carrot', 'wheat', 'clover', 'pumpkin', 'egg', 'feather', 'milk');
  if (!Array.isArray(state.orders)) {
    state.orders = new Array();
  } else {
    const bad = state.orders.some((o) => {
      if (!o || !Array.isArray(o.items) || o.items.length === 0) return true;
      return o.items.some((it) => !it || validKeys.indexOf(it.key) === -1);
    });
    if (bad) state.orders = new Array();
  }
}

function loadState() {
  try {
    const localRaw = localStorage.getItem(SAVE_KEY);
    if (localRaw) applyLoadedRaw(localRaw);
    else state = mergeDefaults(null);
  } catch (e) {
    state = mergeDefaults(null);
  }

  if (tgApp && tgApp.CloudStorage) {
    try {
      tgApp.CloudStorage.getItem(SAVE_KEY, (err, cloudRaw) => {
        if (!err) {
          cloudLoaded = true;
          if (cloudRaw) {
            try {
              applyLoadedRaw(cloudRaw);
              try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
              if (typeof renderAll === 'function') renderAll();
              if (typeof renderShop === 'function') renderShop();
              if (typeof renderOrders === 'function') renderOrders();
              if (typeof renderChest === 'function') renderChest();
            } catch (e) {}
          } else {
            saveState();
          }
        }
      });
    } catch (e) {}
  }
}

function fisherYates(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i];
    a[i] = a[j];
    a[j] = tmp;
  }
  return a;
}

function drawQuestion(level, forceChoice) {
  const db = window.QUESTIONS_DB || new Array();
  let pool = db.filter((q) => q.level === level);
  if (pool.length === 0) pool = db.filter((q) => q.level === 2);
  if (pool.length === 0) return null;

  if (!state.deck) state.deck = { 1: new Array(), 2: new Array(), 3: new Array() };
  if (!Array.isArray(state.deck[level])) state.deck[level] = new Array();

  const ensureDeck = () => {
    let ids = pool.map((q) => q.id);
    if (forceChoice) {
      const choiceIds = pool.filter((q) => q.type === 'choice').map((q) => q.id);
      if (choiceIds.length > 0) ids = choiceIds;
    }
    state.deck[level] = fisherYates(ids);
  };

  if (state.deck[level].length === 0) ensureDeck();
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
  if (!state.deck[level]) state.deck[level] = new Array();
  state.deck[level].push(q.id);
  saveState();
}

function drawLetter() {
  const db = window.LETTERS_DB || new Array();
  if (db.length === 0) return null;
  if (!state.letterDeck || state.letterDeck.length === 0) {
    state.letterDeck = fisherYates(db.map((l, i) => (l.id !== undefined ? l.id : i)));
  }
  const lId = state.letterDeck.shift();
  saveState();
  return db.find((l, i) => (l.id !== undefined ? l.id : i) === lId) || db[0];
}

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
  if (state.seeds) {
    Object.keys(state.seeds).forEach((k) => { total += (state.seeds[k] || 0); });
  }
  return total;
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
const zoneName = zone === 1 ? 'Alice Farm' : (zone === 2 ? 'Warm Coop' : (zone === 3 ? 'Cozy Shed' : ''));
if (!zoneName) return;
AudioEngine.playHooray();
AudioEngine.haptic(25);
showToast('🎉 ' + zoneName + ' has reached ' + levelName + ' level!', 'success');
}
function addCoins(amount) {
state.coins += amount;
if (amount > 0 && state.stats) {
state.stats.coinsEarned = (state.stats.coinsEarned || 0) + amount;
}
}