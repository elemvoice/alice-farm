'use strict';

// ============================================================
// GLOBAL RENDERING
// ============================================================
function renderHeader() {
  const coinsEl = document.getElementById('coins-amount');
  if (coinsEl) coinsEl.textContent = state.coins;

  const streakDisplay = document.getElementById('streak-display');
  if (streakDisplay) {
    streakDisplay.classList.toggle('streak-ready', !state.streakClaimedToday);
  }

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
      const remMs = Math.max(0, (state.goldenRainEndTime || 0) - Date.now());
      if (remMs <= 0) {
        state.goldenRainActive = false;
        state.goldenRainEndTime = 0;
        state.combo = 0;
        rainPill.classList.remove('active');
        rainText.textContent = '0/' + target;
      } else {
        const totalSec = Math.ceil(remMs / 1000);
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        rainPill.classList.add('active');
        rainText.textContent = '2x (' + m + ':' + (s < 10 ? '0' : '') + s + ')';
      }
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
  new Array(t1, t2, t3).forEach((t) => {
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
  if (t3) {
    const s3 = getStarsEarned(state.masteryPoints[3] || 0);
    if (s3 === 1) t3.classList.add('tab-bronze');
    else if (s3 === 2) t3.classList.add('tab-silver');
    else if (s3 === 3) t3.classList.add('tab-gold');
  }

  // Zone 1 Prestige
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


 // Zone 2 Prestige
  const z2Stars = getStarsEarned(state.masteryPoints[2] || 0);
  const sunbeams = document.getElementById('coop-sunbeams');
  const coopBuckets = document.getElementById('coop-grain-buckets');
  const coopSign = document.getElementById('coop-loft-sign');
  const coopContent = document.getElementById('coop-content');

  if (sunbeams) sunbeams.classList.toggle('hidden', z2Stars < 1);
  if (coopBuckets) coopBuckets.classList.toggle('hidden', z2Stars < 1);
  if (coopSign) coopSign.classList.toggle('hidden', z2Stars < 2);
  if (coopContent) {
    coopContent.classList.toggle('coop-tier-1', z2Stars >= 1);
    coopContent.classList.toggle('coop-tier-2', z2Stars >= 2);
    coopContent.classList.toggle('coop-tier-3', z2Stars >= 3);
  }

 // Zone 3 Prestige
  const z3Stars = getStarsEarned(state.masteryPoints[3] || 0);
  const shedSunbeams = document.getElementById('shed-sunbeams');
  const shedHaystacks = document.getElementById('shed-haystacks');
  const shedMilkCans = document.getElementById('shed-milk-cans');
  const shedSign = document.getElementById('shed-loft-sign');
  const shedContent = document.getElementById('shed-content');

  if (shedSunbeams) shedSunbeams.classList.toggle('hidden', z3Stars < 1);
  if (shedHaystacks) shedHaystacks.classList.toggle('hidden', z3Stars < 1);
  if (shedMilkCans) shedMilkCans.classList.toggle('hidden', z3Stars < 2);
  if (shedSign) shedSign.classList.toggle('hidden', z3Stars < 2);
  if (shedContent) {
    shedContent.classList.toggle('shed-tier-1', z3Stars >= 1);
    shedContent.classList.toggle('shed-tier-2', z3Stars >= 2);
    shedContent.classList.toggle('shed-tier-3', z3Stars >= 3);
  }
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

function renderBarn() {
  const map = new Array(
    { id: 'inv-crop-radish', val: state.crops.radish || 0, show: true },
    { id: 'inv-crop-carrot', val: state.crops.carrot || 0, show: true },
    { id: 'inv-crop-wheat', val: state.crops.wheat || 0, show: state.coopUnlocked },
    { id: 'inv-crop-clover', val: state.crops.clover || 0, show: state.shedUnlocked },
    { id: 'inv-crop-pumpkin', val: state.crops.pumpkin || 0, show: state.shedUnlocked },
    { id: 'inv-egg', val: state.eggs || 0, show: state.coopUnlocked },
    { id: 'inv-feather', val: state.feathers || 0, show: state.shedUnlocked },
    { id: 'inv-milk', val: state.milk || 0, show: state.shedUnlocked }
  );
  map.forEach((entry) => {
    const el = document.getElementById(entry.id);
    if (!el) return;
    const c = el.querySelector('.inv-count');
    if (c) c.textContent = entry.val;
    el.style.display = entry.show ? '' : 'none';
  });
}

function renderWelcome() {
  const modal = document.getElementById('welcome-modal');
  if (!modal) return;
  modal.classList.toggle('hidden', !!state.welcomeSeen);
}

function renderCoopWelcome() {
  const modal = document.getElementById('coop-welcome-modal');
  if (!modal) return;
  modal.classList.toggle('hidden', !!(state.coopWelcomeSeen || !state.coopUnlocked));
}

function renderAll() {
  renderHeader();
  renderMasteryBar();
  renderZoneTabs();
  renderFarm();
  renderCoop();
  renderShed();
  renderBarn();
  renderWelcome();
  renderCoopWelcome();
  renderShedWelcome();
}

// ============================================================
// RANDOM EVENTS
// ============================================================
function triggerRandomEvent(zone) {
  if (zone === 3) {
    if (state.activeUfoCow === null && Math.random() < 0.06) {
      const cows = state.placedCows.map((c, i) => (c ? i : -1)).filter((i) => i !== -1);
      if (cows.length > 0) {
        state.activeUfoCow = cows[Math.floor(Math.random() * cows.length)];
        AudioEngine.playGhost();
        showToast('🛸 A UFO is hovering over your Cozy Cow! Tap it fast!', 'error');
        saveState(); renderShed();
      }
    }
    return;
  }

  if (zone === 2) {
    if (state.activeEscapeHen === null && Math.random() < 0.05) {
      const birds = state.placedHens.map((h, i) => (h ? i : -1)).filter((i) => i !== -1);
      if (birds.length > 0) {
        state.activeEscapeHen = birds[Math.floor(Math.random() * birds.length)];
        AudioEngine.playChickenPanic();
        showToast('🐔💨 Your bird is trying to escape!', 'error');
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


// ============================================================
// DAILY QUESTS & STREAK
// ============================================================

function generateDailyQuests() {
  const pool = (window.DAILY_QUESTS_DB || []).filter((q) => {
    if (q.zone === 'coop' && !state.coopUnlocked) return false;
    if (q.zone === 'shed' && !state.shedUnlocked) return false;
    if (q.minTier) {
      const zone = q.zone || 'farm';
      const stars = typeof getStarsEarned === 'function' ? getStarsEarned(zone) : 0;
      const tier = stars >= 500 ? 3 : stars >= 250 ? 2 : stars >= 100 ? 1 : 0;
      if (tier < q.minTier) return false;
    }
    return true;
  });

  const shuffled = typeof fisherYates === 'function'
    ? fisherYates([...pool])
    : [...pool].sort(() => Math.random() - 0.5);

  state.dailyQuests = shuffled.slice(0, 3).map((q) => ({
    ...q,
    progress: 0,
    claimed: false
  }));
}

function initDailyQuests() {
  const now = Date.now();
  if (!Array.isArray(state.dailyQuests) || state.dailyQuests.length === 0 || !state.dailyQuestsResetTime || now >= state.dailyQuestsResetTime) {
    generateDailyQuests();
    const nextMidnight = new Date();
    nextMidnight.setHours(24, 0, 0, 0);
    state.dailyQuestsResetTime = nextMidnight.getTime();
    state.dailyQuestsAllClaimed = false;
    saveState();
  }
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
(state.dailyQuests || new Array()).forEach((q, idx) => {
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
const rewardIcon = q.rewardType === 'coins' ? '' :
q.rewardType === 'seeds_radish' ? '🌱' :
q.rewardType === 'seeds_carrot' ? '🥕' :
q.rewardType === 'seeds_wheat' ? '🌾' :
q.rewardType === 'seeds_clover' ? '☘️' : '';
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
addCoins(q.rewardQty);
if (btnEl) flyCoinToWallet(btnEl);
} else if (q.rewardType === 'seeds_radish') {
state.seeds.radish = (state.seeds.radish || 0) + q.rewardQty;
} else if (q.rewardType === 'seeds_carrot') {
state.seeds.carrot = (state.seeds.carrot || 0) + q.rewardQty;
} else if (q.rewardType === 'seeds_wheat') {
state.seeds.wheat = (state.seeds.wheat || 0) + q.rewardQty;
} else if (q.rewardType === 'seeds_clover') {
state.seeds.clover = (state.seeds.clover || 0) + q.rewardQty;
} else {
addCoins(q.rewardQty);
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
const pool = new Array('scarecrow', 'salt_circle', 'tinfoil_hat', 'tarot_table', 'aphelia', 'coffee_corner', 'flower_lavender', 'flower_sunflower', 'flower_tulip');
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
function getTodayMidnightMs() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function checkDailyStreak(autoOpen) {
  const todayMidnight = getTodayMidnightMs();
  const DAY_MS = 24 * 60 * 60 * 1000;
  if (!state.lastStreakResetTime || state.lastStreakResetTime < todayMidnight) {
    if (state.lastStreakResetTime > 0 && (todayMidnight - state.lastStreakResetTime) <= DAY_MS) {
      state.streak = (state.streak || 1) + 1;
    } else {
      state.streak = 1;
    }
    state.lastStreakResetTime = todayMidnight;
    state.streakChestOpened = false;
    state.streakClaimedToday = false;
    saveState();
    renderHeader();
    if (autoOpen) setTimeout(() => { openStreakModal(); }, 400);
  } else {
    renderHeader();
    renderStreakChests();
  }
}
function renderStreakChests() {
const grid = document.getElementById('streak-chests-grid');
if (!grid) return;
grid.innerHTML = '';
for (let i = 0; i < 8; i++) {
const day = i + 1;
const reward = STREAK_REWARDS[i] || 10;
const chest = document.createElement('div');
chest.className = 'streak-chest';
const activeDay = Math.min(state.streak, 8);
const isCurrent = (activeDay === day);
const isPast = (activeDay > day) || (isCurrent && state.streakClaimedToday);
if (isPast) {
      chest.classList.add('claimed');
      chest.innerHTML = '<span class="streak-chest-icon">✅</span><span>Day ' + day + (day === 8 ? '+' : '') + '</span><span>' + coinHtml(reward) + '</span>';
    } else if (isCurrent && !state.streakClaimedToday) {
      if (!state.streakChestOpened) {
        chest.classList.add('reward-ready');
        chest.innerHTML = '<span class="streak-chest-icon">🎁</span><span>Day ' + day + (day === 8 ? '+' : '') + '</span><span>' + coinHtml(reward) + '</span>';
        chest.addEventListener('click', () => {
          AudioEngine.playBuy();
          AudioEngine.haptic(20);
          state.streakChestOpened = true;
          saveState();
          renderStreakChests();
        });
      } else {
        chest.classList.add('reward-ready', 'chest-opened');
        chest.innerHTML = '<span>Day ' + day + (day === 8 ? '+' : '') + '</span><div class="streak-revealed-coins" style="display:inline-flex;align-items:center;justify-content:center;gap:5px;margin:6px 0;font-weight:800;cursor:pointer;">' + coinHtml(reward) + '</div><span>Tap to claim!</span>';
        chest.addEventListener('click', () => {
          AudioEngine.playCoin();
          AudioEngine.haptic(15);
          flyCoinToWallet(chest);
          addCoins(reward);
          state.streakClaimedToday = true;
          saveState();
          renderHeader();
          renderStreakChests();
          showToast('🔥 Day ' + state.streak + ' Streak Bonus: +' + reward + ' coins!', 'success');
          setTimeout(() => { closeModal('streak-modal'); }, 450);
        });
      }
    } else {
chest.classList.add('locked');
chest.innerHTML = '🔒Day ' + day + (day === 8 ? '+' : '') + '' + coinHtml(reward) + '';
}
grid.appendChild(chest);
}
}
function openStreakModal() {
AudioEngine.playClick();
renderStreakChests();
const modal = document.getElementById('streak-modal');
if (modal) modal.classList.remove('hidden');
}
// ============================================================
// SHOP, PICKERS & CHEST
// ============================================================
function isDecorPlacedOrOwned(id) {
if (state.placedDecor.indexOf(id) !== -1) return true;
if (state.inventory[id] && state.inventory[id] > 0) return true;
return false;
}
function countFlowersPlaced() { return state.placedFlowers.filter((x) => x).length; }
function totalFlowersOwned() {
let t = 0;
new Array('flower_lavender', 'flower_sunflower', 'flower_tulip').forEach((id) => { t += (state.inventory[id] || 0); });
return t + countFlowersPlaced();
}
function buildShopItem(item) {
const wrap = document.createElement('div');
wrap.className = 'shop-item';
const lockedCoop = (item.requiresCoop && !state.coopUnlocked);
const lockedShed = (item.requiresShed && !state.shedUnlocked);
const lockedStar1 = (item.requiresStar1 && (state.masteryPoints[1] || 0) < 100);
const lockedTier = lockedCoop || lockedShed || lockedStar1;
if (lockedTier) {
wrap.classList.add('locked-tier');
if (lockedShed) wrap.classList.add('locked-shed');
}
const icon = document.createElement('div');
icon.className = 'shop-icon';
if (item.id === 'scarecrow' || item.id === 'salt_circle' || item.id === 'coffee_corner' || item.id === 'tinfoil_hat') {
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
if (new Array('scarecrow', 'aphelia', 'salt_circle', 'tarot_table', 'coffee_corner', 'tinfoil_hat').indexOf(item.id) !== -1 && isDecorPlacedOrOwned(item.id)) {
owned = true;
}
if (item.id === 'hen' || item.id === 'duck') {
const totalBirds = state.placedHens.filter((h) => h).length + (state.inventory.hen || 0) + (state.inventory.duck || 0);
if (totalBirds >= 4) owned = true;
}
if (item.id === 'cow') {
const totalCows = state.placedCows.filter((c) => c).length + (state.inventory.cow || 0);
if (totalCows >= 4) owned = true;
}
if (item.id === 'flower_lavender' || item.id === 'flower_sunflower' || item.id === 'flower_tulip') {
if (totalFlowersOwned() >= 8) owned = true;
}
if (owned) { buy.textContent = 'Owned'; buy.disabled = true; }
 if (owned) { buy.textContent = 'Owned'; buy.disabled = true; }
  else if (lockedTier) {
    const msg = lockedShed ? 'Unlocks at Mastery 2 — open Cozy Shed first!'
      : lockedStar1 ? 'Unlocks at Star 1!'
      : 'Unlocks at Mastery 1 — repair Warm Coop first!';
    buy.addEventListener('click', () => { AudioEngine.playBuzzer(); showToast(msg, 'error'); });
  } else buy.addEventListener('click', () => buyShopItem(item, buy));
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
new Array('crops', 'pets', 'flowers', 'decor').forEach((k) => { if (panels[k]) panels[k].innerHTML = ''; });
SHOP_CROPS.forEach((item) => { if (panels.crops) panels.crops.appendChild(buildShopItem(item)); });
SHOP_PETS.forEach((item) => { if (panels.pets) panels.pets.appendChild(buildShopItem(item)); });
SHOP_FLOWERS.forEach((item) => { if (panels.flowers) panels.flowers.appendChild(buildShopItem(item)); });
SHOP_DECOR.forEach((item) => { if (panels.decor) panels.decor.appendChild(buildShopItem(item)); });
}
function flyShopItemToTarget(fromEl, emoji, targetId) {
  const target = document.getElementById(targetId);
  if (!fromEl || !target) return;
  const fromRect = fromEl.getBoundingClientRect();
  const toRect = target.getBoundingClientRect();
  const flyer = document.createElement('span');
  flyer.textContent = emoji || '📦';
  flyer.style.position = 'fixed';
  flyer.style.left = (fromRect.left + fromRect.width / 2 - 10) + 'px';
  flyer.style.top = (fromRect.top + fromRect.height / 2 - 10) + 'px';
  flyer.style.fontSize = '1.35rem';
  flyer.style.zIndex = '950';
  flyer.style.pointerEvents = 'none';
  flyer.style.transition = 'transform 0.6s cubic-bezier(.2,.8,.3,1), opacity 0.6s ease';
  document.body.appendChild(flyer);
  const dx = (toRect.left + toRect.width / 2) - (fromRect.left + fromRect.width / 2);
  const dy = (toRect.top + toRect.height / 2) - (fromRect.top + fromRect.height / 2);
  requestAnimationFrame(() => {
    flyer.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) scale(0.75)';
    flyer.style.opacity = '0.7';
  });
  setTimeout(() => {
    if (flyer.parentNode) flyer.parentNode.removeChild(flyer);
    target.style.transition = 'transform 0.18s ease';
    target.style.transform = 'scale(1.15)';
    setTimeout(() => { target.style.transform = 'scale(1)'; }, 180);
  }, 630);
}

function buyShopItem(item, btnEl) {
  AudioEngine.playClick();
  if (state.coins < item.price) { AudioEngine.playBuzzer(); showToast('Not enough money', 'error'); return; }
  if (new Array('radish', 'carrot', 'wheat', 'clover', 'pumpkin').indexOf(item.id) !== -1) {
    state.coins -= item.price;
    state.seeds[item.id] = (state.seeds[item.id] || 0) + 1;
    AudioEngine.playBuy();
    if (btnEl) flyShopItemToTarget(btnEl, item.icon || '🌱', 'btn-chest');
    showToast('Purchased ' + item.name + '!', 'success');
    trackQuestProgress('buy_seed', 1);
  } else if (item.id === 'hen' || item.id === 'duck') {
    const totalBirds = state.placedHens.filter((h) => h).length + (state.inventory.hen || 0) + (state.inventory.duck || 0);
    if (totalBirds >= 4) { AudioEngine.playBuzzer(); showToast('Max 4 birds in coop already!', 'error'); return; }
    state.coins -= item.price;
    state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
    AudioEngine.playBuy();
    if (btnEl) flyShopItemToTarget(btnEl, item.icon || '🐔', 'btn-chest');
    showToast(item.name + ' added to Chest!', 'success');
  } else if (item.id === 'cow') {
    const totalCows = state.placedCows.filter((c) => c).length + (state.inventory.cow || 0);
    if (totalCows >= 4) { AudioEngine.playBuzzer(); showToast('Max 4 cows in shed already!', 'error'); return; }
    state.coins -= item.price;
    state.inventory.cow = (state.inventory.cow || 0) + 1;
    AudioEngine.playBuy();
    if (btnEl) flyShopItemToTarget(btnEl, item.icon || '🐮', 'btn-chest');
    showToast('Cozy Cow added to Chest!', 'success');
  } else if (item.id === 'flower_lavender' || item.id === 'flower_sunflower' || item.id === 'flower_tulip') {
    if (totalFlowersOwned() >= 8) { AudioEngine.playBuzzer(); showToast('All 8 flower beds already owned!', 'error'); return; }
    state.coins -= item.price;
    state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
    AudioEngine.playBuy();
    if (btnEl) flyShopItemToTarget(btnEl, item.icon || '🌸', 'btn-chest');
    showToast('Added ' + item.name + ' to Chest!', 'success');
  } else {
    state.coins -= item.price;
    state.inventory[item.id] = (state.inventory[item.id] || 0) + 1;
    AudioEngine.playBuy();
    if (btnEl) flyShopItemToTarget(btnEl, item.icon || '📦', 'btn-chest');
    showToast('Added ' + item.name + ' to Chest!', 'success');
  }
  saveState(); renderAll(); renderShop();
}
function openSeedPicker(bedIndex) {
const picker = document.getElementById('seed-picker');
if (!picker) return;
const bedEl = document.getElementById('bed-' + bedIndex);
picker.querySelectorAll('.seed-option').forEach((btn) => {
const seed = btn.getAttribute('data-seed');
if (!seed) return;
if (seed === 'wheat' && !state.coopUnlocked) btn.style.display = 'none';
else if ((seed === 'clover' || seed === 'pumpkin') && !state.shedUnlocked) btn.style.display = 'none';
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
const type = context.type;
const index = context.index;
let owned = new Array();
let placed = null;
if (type === 'decor') {
placed = state.placedDecor[index];
title.textContent = 'Decor Spot ' + (index + 1);
new Array('scarecrow', 'salt_circle', 'tinfoil_hat', 'tarot_table', 'aphelia', 'coffee_corner').forEach((id) => {
if (state.inventory[id] > 0) owned.push({ id, label: itemName(id) + ' (×' + state.inventory[id] + ')' });
});
} else if (type === 'flower') {
placed = state.placedFlowers[index];
title.textContent = 'Flower Bed ' + (index + 1);
new Array('flower_lavender', 'flower_sunflower', 'flower_tulip').forEach((id) => {
if (state.inventory[id] > 0) owned.push({ id, label: itemName(id) + ' (×' + state.inventory[id] + ')' });
});
} else if (type === 'hen') {
placed = state.placedHens[index];
title.textContent = 'Coop Nest ' + (index + 1);
new Array('hen', 'duck').forEach((id) => {
if (state.inventory[id] > 0) owned.push({ id, label: itemName(id) + ' (×' + state.inventory[id] + ')' });
});
} else if (type === 'cow') {
placed = state.placedCows[index];
title.textContent = 'Cow Stall ' + (index + 1);
if (state.inventory.cow > 0) owned.push({ id: 'cow', label: itemName('cow') + ' (×' + state.inventory.cow + ')' });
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
const retKey = placed.kind === 'duck' ? 'duck' : 'hen';
state.inventory[retKey] = (state.inventory[retKey] || 0) + 1;
state.placedHens[index] = null;
} else if (type === 'cow') {
state.inventory.cow = (state.inventory.cow || 0) + 1;
state.placedCows[index] = null;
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
state.inventory[opt.id] -= 1;
state.placedHens[index] = { kind: opt.id, watersDone: 0, ready: false };
} else if (type === 'cow') {
state.inventory.cow -= 1;
state.placedCows[index] = { watersDone: 0, ready: false };
}
saveState(); renderAll(); picker.classList.add('hidden');
if (type === 'decor' || type === 'hen' || type === 'cow') AudioEngine.playDecorSound(opt.id === 'cow' ? 'hen' : opt.id);
else AudioEngine.playPlant();
});
options.appendChild(btn);
});
}
const cancelBtn = document.getElementById('btn-cancel-slot');
if (cancelBtn) cancelBtn.onclick = () => { AudioEngine.playClick(); picker.classList.add('hidden'); };
positionPopoverBelow(picker, anchorEl);
}
function renderChest() {
  const container = document.getElementById('chest-items');
  if (!container) return;
  container.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'chest-grid';
  const items = new Array();

  const seedMeta = new Array(
    { id: 'radish', name: 'Pepper Seeds', icon: '🌱' },
    { id: 'carrot', name: 'Carrot Seeds', icon: '🥕' },
    { id: 'wheat', name: 'Wheat Seeds', icon: '🌾' },
    { id: 'clover', name: 'Clover Seeds', icon: '☘️' },
    { id: 'pumpkin', name: 'Pumpkin Seeds', icon: '🎃' }
  );
  seedMeta.forEach((s) => {
    const count = (state.seeds && state.seeds[s.id]) || 0;
    if (count > 0) items.push({ id: 'seed_' + s.id, name: s.name, icon: s.icon, count, isSeed: true });
  });

  new Array('scarecrow', 'salt_circle', 'tinfoil_hat', 'tarot_table', 'aphelia', 'coffee_corner',
    'hen', 'duck', 'cow', 'flower_lavender', 'flower_sunflower', 'flower_tulip').forEach((id) => {
    const count = state.inventory[id] || 0;
    if (count > 0) items.push({ id, name: itemName(id), icon: itemIcon(id), count, isSeed: false });
  });

  for (let i = 0; i < 50; i++) {
    const el = document.createElement('div');
    if (i < items.length) {
      const it = items[i];
      el.className = 'chest-item';
      el.title = it.name;
      let html = '';
      if (!it.isSeed && (it.id === 'scarecrow' || it.id === 'salt_circle' || it.id === 'coffee_corner' || it.id === 'tinfoil_hat')) {
        html = '<span class="chest-icon">' + renderItemGraphic(it.id) + '</span>';
      } else {
        html = '<span class="chest-icon">' + it.icon + '</span>';
      }
      html += '<span class="chest-count">×' + it.count + '</span>';
      el.innerHTML = html;
    } else {
      el.className = 'chest-item empty-slot';
    }
    grid.appendChild(el);
  }
  container.appendChild(grid);
}


// ============================================================
// ORDERS
// ============================================================


function orderItemValue(key) {
  if (key === 'egg') return 50 + getEggTierBonus(state.masteryPoints[2] || 0);
  if (key === 'feather') return 44 + getEggTierBonus(state.masteryPoints[2] || 0);
  if (key === 'milk') return 75 + getMilkTierBonus(state.masteryPoints[3] || 0);
  if (key === 'radish') return 8;
  if (key === 'carrot') return 20;
  if (key === 'wheat') return 35;
  if (key === 'clover') return 42;
  if (key === 'pumpkin') return 65;
  return 0;
}

function generateOrders() {
  const availableItems = new Array();
  if (state.crops.radish > 0 || state.seeds.radish > 0) availableItems.push('radish');
  if (state.crops.carrot > 0 || state.seeds.carrot > 0) availableItems.push('carrot');
  if (state.coopUnlocked) {
    if (state.crops.wheat > 0 || state.seeds.wheat > 0) availableItems.push('wheat');
    if (state.eggs > 0 || state.placedHens.some((h) => h && h.kind !== 'duck')) availableItems.push('egg');
  }
  if (state.shedUnlocked) {
    if (state.crops.clover > 0 || state.seeds.clover > 0) availableItems.push('clover');
    if (state.crops.pumpkin > 0 || state.seeds.pumpkin > 0) availableItems.push('pumpkin');
    if (state.feathers > 0 || state.placedHens.some((h) => h && h.kind === 'duck')) availableItems.push('feather');
    if (state.milk > 0 || state.placedCows.some((c) => c)) availableItems.push('milk');
  }
  if (availableItems.length === 0) {
    availableItems.push('radish', 'carrot');
    if (state.coopUnlocked) availableItems.push('wheat', 'egg');
    if (state.shedUnlocked) availableItems.push('clover', 'pumpkin', 'milk');
  }

  const usedNames = new Array();
  const orders = new Array();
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
    if (it.key === 'egg') return (state.eggs || 0) >= it.qty;
    if (it.key === 'feather') return (state.feathers || 0) >= it.qty;
    if (it.key === 'milk') return (state.milk || 0) >= it.qty;
    return (state.crops[it.key] || 0) >= it.qty;
  });
}

function renderOrders() {
  const container = document.getElementById('order-cards');
  if (!container) return;
  container.innerHTML = '';
  if (!state.orders || state.orders.length === 0) { generateOrders(); return; }
  const icons = { radish: '🌶️', carrot: '🥕', wheat: '🌾', clover: '☘️', pumpkin: '🎃', egg: '🥚', feather: '🪶', milk: '🥛' };
  state.orders.forEach((order) => {
    const card = document.createElement('div');
    card.className = 'order-card';
    const name = document.createElement('div');
    name.className = 'order-name';
    name.textContent = order.name;
    const items = document.createElement('div');
    items.className = 'order-items';
    items.innerHTML = order.items.map((it) => '<span>' + (icons[it.key] || '📦') + '×' + it.qty + '</span>').join('');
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
    else if (it.key === 'feather') state.feathers -= it.qty;
    else if (it.key === 'milk') state.milk -= it.qty;
    else state.crops[it.key] -= it.qty;
  });
  addCoins(order.reward);
  order.claimed = true;
  if (state.stats) state.stats.ordersCompleted = (state.stats.ordersCompleted || 0) + 1;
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
// QUESTION SHEET & MINI-CHAT
// ============================================================
const questionDeck = {
  current: null,
  mode: 'normal',
  currentBed: null,
  currentHen: null,
  currentCow: null,
  selectedOption: null,
  selectedWords: new Array(),
  answered: false,
  blitzTimeLeft: 30,
  blitzDuration: 30
};

let blitzTimerInterval = null;

function updateSubmitLock() {
  const btn = document.getElementById('btn-submit-answer');
  if (!btn) return;
  if (questionDeck.current && questionDeck.current.type === 'choice') btn.disabled = questionDeck.selectedOption === null;
  else btn.disabled = questionDeck.selectedWords.length === 0;
}

function openQuestionSheet(mode, bedIndex, henIndex, cowIndex) {
  const level = state.activeZone === 3 ? 3 : (state.activeZone === 2 ? 2 : 1);
  const forceChoice = (mode === 'poltergeist' || mode === 'blitz' || mode === 'ufo');
  const q = drawQuestion(level, forceChoice);
  if (!q) { showToast('No questions available!', 'error'); return; }
  questionDeck.current = q;
  questionDeck.mode = mode || 'normal';
  questionDeck.currentBed = bedIndex !== undefined ? bedIndex : null;
  questionDeck.currentHen = henIndex !== undefined ? henIndex : null;
  questionDeck.currentCow = cowIndex !== undefined ? cowIndex : null;
  questionDeck.selectedOption = null;
  questionDeck.selectedWords = new Array();
  questionDeck.answered = false;

  const sheet = document.getElementById('question-sheet');
  if (sheet) sheet.classList.remove('hidden');
  const topicEl = document.getElementById('question-topic');
  if (topicEl) topicEl.textContent = q.topic || 'Grammar';

  const chatBox = document.getElementById('chat-bubble-box');
  const textEl = document.getElementById('question-text');
  if (q.chat && chatBox) {
    chatBox.classList.remove('hidden');
    const sIcon = document.getElementById('chat-sender-icon');
    const sName = document.getElementById('chat-sender-name');
    const sMsg = document.getElementById('chat-message-text');
    if (sIcon) sIcon.textContent = q.chat.icon || '💬';
    if (sName) sName.textContent = q.chat.sender || 'Neighbor';
    if (sMsg) sMsg.textContent = q.chat.message || '';
    if (textEl) textEl.textContent = q.question || 'Choose the best reply:';
  } else {
    if (chatBox) chatBox.classList.add('hidden');
    if (textEl) textEl.textContent = q.question || '';
  }

  const hintBox = document.getElementById('hint-box');
  if (hintBox) { hintBox.classList.add('hidden'); hintBox.textContent = ''; }
  const feedback = document.getElementById('feedback-box');
  if (feedback) feedback.classList.add('hidden');
  const submitBtn = document.getElementById('btn-submit-answer');
  if (submitBtn) { submitBtn.disabled = true; submitBtn.classList.remove('hidden'); }

  renderQuestionOptions(q);
  renderBuilderArea(q);

  const blitzTimer = document.getElementById('blitz-timer');
  if (mode === 'blitz' || mode === 'poltergeist' || mode === 'chick' || mode === 'ufo') {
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
    fisherYates(q.options || new Array()).forEach((opt) => {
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
questionDeck.selectedWords = new Array();
const words = q.words && q.words.length ? q.words.slice() : (q.answer ? q.answer.split(' ') : new Array());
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
stopBlitzTimer();
const sheet = document.getElementById('question-sheet');
if (sheet) sheet.classList.add('hidden');
questionDeck.current = null;
questionDeck.mode = 'normal';
questionDeck.selectedOption = null;
questionDeck.selectedWords = new Array();
questionDeck.answered = false;
questionDeck.currentHen = null;
questionDeck.currentCow = null;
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
const lost = Math.min(10, Math.max(1, Math.floor(state.coins * 0.1)));
if (state.stats) state.stats.ghostCoinsStolen = (state.stats.ghostCoinsStolen || 0) + lost;
state.coins = Math.max(0, state.coins - lost);
state.poltergeistActive = false;
showToast('👻 The Ghost stole ' + lost + ' coins!', 'error');
}
saveState(); renderAll();
}
function handleCloseQuestion() {
if (questionDeck.mode === 'poltergeist') { handlePoltergeistFail(); closeQuestionSheet(); return; }
if (questionDeck.mode === 'ufo') { handleUfoFail(); closeQuestionSheet(); return; }
if (questionDeck.mode === 'blitz') {
if (questionDeck.currentBed !== null && state.activeCrowBed !== null) {
const bed = questionDeck.currentBed;
if (bed !== null && state.beds[bed]) state.beds[bed] = { unlocked: true, crop: null, watersDone: 0, ripe: false };
state.activeCrowBed = null;
showToast('🐦‍⬛ The sneaky crow ate your crop!', 'error');
if (state.stats) state.stats.cropsEatenByCrows = (state.stats.cropsEatenByCrows || 0) + 1;
}
if (questionDeck.currentHen !== null && state.activeEscapeHen !== null) {
state.placedHens[state.activeEscapeHen] = null;
state.activeEscapeHen = null;
showToast('🐔💨 Your bird got scared and ran for her life!', 'error');
if (state.stats) state.stats.hensEscaped = (state.stats.hensEscaped || 0) + 1;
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
stopBlitzTimer();
const duration = (questionDeck.current && questionDeck.current.type === 'builder') ? 40 : 30;
questionDeck.blitzTimeLeft = duration;
questionDeck.blitzDuration = duration;
updateBlitzTimerDisplay();
blitzTimerInterval = setInterval(() => {
questionDeck.blitzTimeLeft -= 1;
updateBlitzTimerDisplay();
if (questionDeck.blitzTimeLeft <= 0) handleBlitzTimeout();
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
stopBlitzTimer();
if (questionDeck.mode === 'poltergeist') { handlePoltergeistFail(); closeQuestionSheet(); return; }
if (questionDeck.mode === 'ufo') { handleUfoFail(); closeQuestionSheet(); return; }
if (state.activeCrowBed !== null) {
const bed = questionDeck.currentBed;
if (bed !== null && state.beds[bed]) state.beds[bed] = { unlocked: true, crop: null, watersDone: 0, ripe: false };
state.activeCrowBed = null;
showToast('🐦‍⬛ Oh no! The crow destroyed that crop!', 'error');
}
if (state.activeEscapeHen !== null) {
state.placedHens[state.activeEscapeHen] = null;
state.activeEscapeHen = null;
showToast('🐔💨 Oh no! Your bird got scared and ran away!', 'error');
}
if (questionDeck.mode === 'chick') {
state.activeChickHen = null;
state.chickStage = 0;
showToast('🐣💨 The baby chick ran away!', 'error');
}
saveState(); renderAll(); closeQuestionSheet();
}
function checkAnswer() {
stopBlitzTimer();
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
const target = (q.words || new Array()).join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
isCorrect = user === target;
}
questionDeck.answered = true;
if (state.stats) state.stats.questionsAnswered = (state.stats.questionsAnswered || 0) + 1;
returnQuestionToBottom(q);
if (isCorrect) {
AudioEngine.playCorrect();
AudioEngine.haptic(15);
if (state.stats) state.stats.questionsCorrect = (state.stats.questionsCorrect || 0) + 1;
let coinReward = (questionDeck.mode === 'blitz' || questionDeck.mode === 'poltergeist' || questionDeck.mode === 'chick' || questionDeck.mode === 'ufo') ? 2 : 1;
let masteryGain = 3;
if (state.goldenRainActive && Date.now() >= (state.goldenRainEndTime || 0)) {
      state.goldenRainActive = false;
      state.goldenRainEndTime = 0;
      state.combo = 0;
    }
if (state.goldenRainActive) { coinReward *= 2; masteryGain = 6; }
addCoins(coinReward);
const az = state.activeZone;
if (az === 1 || az === 2 || az === 3) {
const oldPts = state.masteryPoints[az] || 0;
state.masteryPoints[az] = oldPts + masteryGain;
checkTierUp(az, oldPts, state.masteryPoints[az]);
}
state.combo += 1;
if (state.stats && state.combo > (state.stats.bestCombo || 0)) {
  state.stats.bestCombo = state.combo;
}
if (state.goldenRainActive && Date.now() >= (state.goldenRainEndTime || 0)) {
      state.goldenRainActive = false;
      state.goldenRainEndTime = 0;
      state.combo = 0;
    }
    const goldenTarget = state.placedDecor.indexOf('coffee_corner') !== -1 ? 4 : 5;
    if (state.combo >= goldenTarget && !state.goldenRainActive) {
      state.goldenRainActive = true;
      state.goldenRainEndTime = Date.now() + 5 * 60 * 1000;
      AudioEngine.playGoldenRain();
      showToast('⚡ Golden Rain! 2x rewards for 5 minutes!', 'success');
      trackQuestProgress('golden_rain', 1);
    }
if (questionDeck.mode === 'poltergeist') {
if (state.stats) state.stats.ghostsBanished = (state.stats.ghostsBanished || 0) + 1;
state.poltergeistActive = false;
addCoins(10);
showToast('👻 Poltergeist banished! +10 bonus coins!', 'success');
}
if (questionDeck.mode === 'ufo') {
if (state.stats) state.stats.ufosDefeated = (state.stats.ufosDefeated || 0) + 1;
state.activeUfoCow = null;
addCoins(12);
showToast('🛸 UFO chased away! +12 bonus coins!', 'success');
}
if (questionDeck.mode === 'blitz' && state.activeCrowBed !== null) { state.activeCrowBed = null; if (state.stats) state.stats.crowsChased = (state.stats.crowsChased || 0) + 1; }
if (questionDeck.mode === 'blitz' && state.activeEscapeHen !== null) { state.activeEscapeHen = null; if (state.stats) state.stats.hensCaught = (state.stats.hensCaught || 0) + 1; }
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
    if (questionDeck.currentCow !== null && questionDeck.mode === 'normal') {
   const cow = state.placedCows[questionDeck.currentCow];
   if (cow) {
     if ((cow.watersDone || 0) === 0 && (state.crops.clover || 0) > 0) state.crops.clover -= 1;
     cow.watersDone = (cow.watersDone || 0) + 1;
     const isGoldShed = getStarsEarned(state.masteryPoints[3] || 0) >= 3;
     const neededWaters = isGoldShed ? 2 : 3;
     if (cow.watersDone >= neededWaters) {
       cow.ready = true;
       if (isGoldShed) {
         addCoins(10);
         showToast('🔔 Golden Bells! Milk ready in 2 steps (+10 coins)!', 'success');
       } else {
         showToast('🥛 Fresh Milk is ready to collect!', 'success');
       }
     } else {
       showToast('🐮 Cow cared for! (' + cow.watersDone + '/' + neededWaters + ')', 'success');
     }
     trackQuestProgress('feed_cow', 1);
   }
    } else if (questionDeck.currentHen !== null && questionDeck.mode === 'normal') {
      const bird = state.placedHens[questionDeck.currentHen];
      if (bird) {
        if ((bird.watersDone || 0) === 0) {
          if (bird.kind === 'duck' && (state.crops.carrot || 0) > 0) state.crops.carrot -= 1;
          else if (bird.kind !== 'duck' && (state.crops.wheat || 0) > 0) state.crops.wheat -= 1;
        }
        bird.watersDone = (bird.watersDone || 0) + 1;
        if (bird.watersDone >= 2) {
          bird.ready = true;
          if (getStarsEarned(state.masteryPoints[2] || 0) >= 3) {
            addCoins(10);
            showToast('🌟 Golden Egg ready! +10 bonus coins!', 'success');
          } else {
            showToast((bird.kind === 'duck' ? '🪶 Soft Feather' : '🥚 Fresh Egg') + ' is ready!', 'success');
          }
        } else {
          showToast((bird.kind === 'duck' ? '🦆 Duck' : '🐔 Hen') + ' cared for! (' + bird.watersDone + '/2)', 'success');
        }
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
if (state.activeZone === 3) trackQuestProgress('shed_correct', 1);
const feedback = document.getElementById('feedback-box');
const feedbackText = document.getElementById('feedback-text');
if (feedback && feedbackText) {
feedback.classList.remove('hidden');
feedback.style.background = '#e8f5dc';
feedback.style.borderColor = '#a8d97f';
feedbackText.textContent = '✅ Correct! +' + coinReward + ' coins, +' + masteryGain + ' mastery';
}
checkAchievements();
saveState(); renderAll();
const submitBtn = document.getElementById('btn-submit-answer');
if (submitBtn) submitBtn.classList.add('hidden');
setTimeout(() => { closeQuestionSheet(); triggerRandomEvent(state.activeZone); }, 900);
return;
}
AudioEngine.playWrong();
state.combo = 0;
const az2 = state.activeZone;
if (az2 === 1 || az2 === 2 || az2 === 3) {
const oldPts = state.masteryPoints[az2] || 0;
state.masteryPoints[az2] = oldPts + 1;
checkTierUp(az2, oldPts, state.masteryPoints[az2]);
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
if (questionDeck.mode === 'ufo') { handleUfoFail(); saveState(); renderAll(); return; }
if (questionDeck.mode === 'blitz' && state.activeCrowBed !== null) {
const bed = questionDeck.currentBed;
if (bed !== null && state.beds[bed]) state.beds[bed] = { unlocked: true, crop: null, watersDone: 0, ripe: false };
state.activeCrowBed = null;
showToast('🐦‍⬛ The crow destroyed that crop!', 'error');
}
if (questionDeck.mode === 'blitz' && state.activeEscapeHen !== null) {
state.placedHens[state.activeEscapeHen] = null;
state.activeEscapeHen = null;
showToast('🐔💨 Your bird got scared and ran away!', 'error');
}
if (questionDeck.mode === 'chick') {
state.activeChickHen = null;
state.chickStage = 0;
showToast('🐣💨 The baby chick ran away!', 'error');
}
saveState(); renderAll();
}


// ============================================================
// SETTINGS, STATS, CHEATS & BINDINGS
// ============================================================


const ACHIEVEMENTS_DEF = new Array(
  { id: 'scholar', icon: '🎓', name: 'Grammar Scholar', desc: 'Answer questions correctly', targets: new Array(25, 100, 300), rewards: new Array(25, 75, 200), getVal: (s) => s.questionsCorrect || 0 },
  { id: 'streak_master', icon: '⚡', name: 'Unstoppable Mind', desc: 'Best correct answer combo in a row', targets: new Array(5, 15, 30), rewards: new Array(20, 60, 150), getVal: (s) => s.bestCombo || 0 },
  { id: 'harvester', icon: '🌾', name: 'Master Gardener', desc: 'Harvest ripe crops from your beds', targets: new Array(20, 80, 250), rewards: new Array(20, 60, 150), getVal: (s) => s.cropsHarvested || 0 },
  { id: 'animal_friend', icon: '🥚', name: 'Cozy Caretaker', desc: 'Collect eggs, feathers & milk jugs', targets: new Array(10, 40, 120), rewards: new Array(30, 80, 200), getVal: (s) => (s.eggsCollected || 0) + (s.feathersCollected || 0) + (s.milkCollected || 0) },
  { id: 'merchant', icon: '📋', name: 'Neighbor Favorite', desc: 'Complete neighbor orders & letters', targets: new Array(10, 35, 100), rewards: new Array(25, 75, 180), getVal: (s) => (s.ordersCompleted || 0) + (s.lettersSent || 0) },
  { id: 'defender', icon: '🛡️', name: 'Farm Protector', desc: 'Banish Poltergeists, UFOs & Crows', targets: new Array(3, 10, 25), rewards: new Array(30, 90, 220), getVal: (s) => (s.ghostsBanished || 0) + (s.ufosDefeated || 0) + (s.crowsChased || 0) },
  { id: 'shepherd', icon: '🐔', name: 'Bird Shepherd', desc: 'Catch escaping birds & raise chicks', targets: new Array(2, 6, 15), rewards: new Array(25, 75, 180), getVal: (s) => (s.hensCaught || 0) + (s.chicksFound || 0) },
  { id: 'lucky', icon: '🍀', name: 'Fortune Seeker', desc: 'Find lucky clovers in the garden', targets: new Array(3, 10, 25), rewards: new Array(20, 60, 150), getVal: (s) => s.cloversFound || 0 },
  { id: 'tycoon', icon: '💰', name: 'Farm Tycoon', desc: 'Total coins earned on the farm', targets: new Array(500, 2500, 10000), rewards: new Array(50, 150, 400), getVal: (s) => s.coinsEarned || 0 }
);

function checkAchievements() {
  if (!state.achievementsClaimed) state.achievementsClaimed = {};
  const s = state.stats || {};
  let unlockedAny = false;
  ACHIEVEMENTS_DEF.forEach((ach) => {
    const val = ach.getVal(s);
    for (let t = 0; t < 3; t++) {
      const key = ach.id + '_' + (t + 1);
      if (val >= ach.targets[t] && !state.achievementsClaimed[key]) {
        state.achievementsClaimed[key] = true;
        const reward = ach.rewards[t];
        addCoins(reward);
        const tierLabel = t === 0 ? '🥉 Bronze' : (t === 1 ? '🥈 Silver' : '🥇 Gold');
        showToast('🏆 ' + ach.name + ' (' + tierLabel + ')! +' + reward + ' coins!', 'success');
        unlockedAny = true;
      }
    }
  });
  if (unlockedAny) {
    AudioEngine.playHooray();
    saveState();
    renderHeader();
  }
}
function renderStats() {
  const panel = document.getElementById('stats-panel');
  if (!panel) return;
  const s = state.stats || {};
  const acc = s.questionsAnswered > 0 ? Math.round((s.questionsCorrect / s.questionsAnswered) * 100) : 0;
  const rows = new Array(
    { label: 'Questions Answered', val: s.questionsAnswered || 0 },
    { label: 'Correct & Accuracy', val: (s.questionsCorrect || 0) + ' (' + acc + '%)' },
    { label: 'Best Answer Combo', val: '⚡ ' + (s.bestCombo || 0) },
    { label: 'Crops Harvested', val: '🌾 ' + (s.cropsHarvested || 0) },
    { label: 'Eggs & Feathers', val: '🥚 ' + (s.eggsCollected || 0) + ' / 🪶 ' + (s.feathersCollected || 0) },
    { label: 'Milk Jugs Collected', val: '🥛 ' + (s.milkCollected || 0) },
    { label: 'Orders & Letters', val: '📋 ' + (s.ordersCompleted || 0) + ' / ✉️ ' + (s.lettersSent || 0) },
    { label: 'Crows Chased / Crops Eaten', val: '🐦‍⬛ ' + (s.crowsChased || 0) + ' / ' + (s.cropsEatenByCrows || 0) },
    { label: 'Birds Caught / Escaped', val: '🐔 ' + (s.hensCaught || 0) + ' / ' + (s.hensEscaped || 0) },
    { label: 'Baby Chicks Found', val: '🐣 ' + (s.chicksFound || 0) },
    { label: 'Ghosts Beat / Coins Stolen', val: '👻 ' + (s.ghostsBanished || 0) + ' / -' + (s.ghostCoinsStolen || 0) },
    { label: 'UFOs Beat / Cows Abducted', val: '🛸 ' + (s.ufosDefeated || 0) + ' / ' + (s.cowsAbducted || 0) },
    { label: 'Lucky Clovers Found', val: '🍀 ' + (s.cloversFound || 0) },
    { label: 'Total Coins Earned', val: '🪙 ' + (s.coinsEarned || 0) }
  );
  panel.innerHTML = rows.map((r) => '<div class="stat-row"><span>' + r.label + '</span><strong>' + r.val + '</strong></div>').join('');
}

function renderAchievements() {
  checkAchievements();
  const panel = document.getElementById('achievements-panel');
  if (!panel) return;
  const s = state.stats || {};
  panel.innerHTML = ACHIEVEMENTS_DEF.map((ach) => {
    const val = ach.getVal(s);
    let tier = 0;
    if (val >= ach.targets[2]) tier = 3;
    else if (val >= ach.targets[1]) tier = 2;
    else if (val >= ach.targets[0]) tier = 1;
    const nextTarget = tier === 3 ? ach.targets[2] : ach.targets[tier];
    const pct = Math.min(100, Math.round((val / nextTarget) * 100));
    const m1 = tier >= 1 ? '🥉' : '⚪';
    const m2 = tier >= 2 ? '🥈' : '⚪';
    const m3 = tier >= 3 ? '🥇' : '⚪';
    return '<div style="background:' + (tier === 3 ? '#fffde7' : '#fffdf7') + ';border:2px solid ' + (tier === 3 ? '#fbc02d' : tier === 2 ? '#b0bec5' : tier === 1 ? '#cd7f32' : '#d7ccc8') + ';border-radius:12px;padding:10px 12px;margin-bottom:8px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">' +
        '<strong style="font-size:.9rem;color:#3e2723;">' + ach.icon + ' ' + ach.name + '</strong>' +
        '<span style="font-size:1rem;letter-spacing:2px;">' + m1 + m2 + m3 + '</span>' +
      '</div>' +
      '<div style="font-size:.76rem;color:#6d4c41;margin-bottom:6px;">' + ach.desc + ' (' + val + ' / ' + nextTarget + ')</div>' +
      '<div style="width:100%;height:8px;background:#ece0c8;border-radius:99px;overflow:hidden;">' +
        '<div style="width:' + pct + '%;height:100%;background:' + (tier === 3 ? '#ffb300' : '#7cb342') + ';border-radius:99px;"></div>' +
      '</div>' +
    '</div>';
  }).join('');
}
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
state = mergeDefaults(null);
saveState(); renderAll(); renderShop(); generateOrders(); renderChest();
showToast('Progress reset.', 'info');
}
function applyCheat() {
AudioEngine.playClick();
const input = document.getElementById('cheat-code-input');
if (!input) return;
const code = input.value.trim().toUpperCase();
if (code === 'BACKUP') {
  const bp = document.getElementById('backup-panel');
  if (bp) bp.classList.remove('hidden');
  input.value = '';
  showToast('Backup panel unlocked 💾', 'info');
  return;
}
if (!code) { AudioEngine.playBuzzer(); showToast('Enter a cheat code!', 'error'); return; }
const z = state.activeZone;
let applied = false;
if (code === 'RICH') { addCoins(10000); applied = true; showToast('💰 +10,000 coins!', 'success'); }
  else if (code === 'WHEAT') { state.crops.wheat = (state.crops.wheat || 0) + 1; applied = true; showToast('🌾 +1 Golden Wheat added to Barn!', 'success'); }
  else if (code === 'BDALICE') { addCoins(100); applied = true; showToast('🎂 Happy Birthday, Alice! +100 coins!', 'success'); }
  else if (code === 'ALLLEVEL') {
    state.coopUnlocked = true;
    state.shedUnlocked = true;
    state.masteryPoints[1] = 500;
    state.masteryPoints[2] = 500;
    state.masteryPoints[3] = 500;
    applied = true;
    showToast('👑 All zones & Gold tiers unlocked!', 'success');
  }
else if (code === 'SHED') { state.coopUnlocked = true; state.masteryPoints[2] = Math.max(state.masteryPoints[2] || 0, 80); addCoins(400); applied = true; showToast('🐮 Shed ready to unlock!', 'success'); }
else if (code === 'STAR1') { const oldPts = state.masteryPoints[z] || 0; state.masteryPoints[z] = 100; checkTierUp(z, oldPts, 100); applied = true; showToast('⭐ Star 1 on this tab!', 'success'); }
else if (code === 'STAR2') { const oldPts = state.masteryPoints[z] || 0; state.masteryPoints[z] = 250; checkTierUp(z, oldPts, 250); applied = true; showToast('⭐⭐ Star 2 on this tab!', 'success'); }
else if (code === 'STAR3') { const oldPts = state.masteryPoints[z] || 0; state.masteryPoints[z] = 500; checkTierUp(z, oldPts, 500); applied = true; showToast('⭐⭐⭐ Star 3 on this tab!', 'success'); }
else if (code === 'GHOST') { state.poltergeistActive = true; state.poltergeistIntroSeen = true; AudioEngine.playGhost(); applied = true; showToast('👻 Poltergeist triggered!', 'success'); }
else if (code === 'UFO') { state.activeUfoCow = 0; AudioEngine.playGhost(); applied = true; showToast('🛸 UFO triggered!', 'success'); }
else if (code === 'RAIN') {
    state.goldenRainActive = true;
    state.goldenRainEndTime = Date.now() + 5 * 60 * 1000;
    AudioEngine.playGoldenRain();
    applied = true;
    showToast('⚡ Golden Rain activated for 5 minutes!', 'success');
  }
else if (code === 'STREAK') { state.lastStreakResetTime = getTodayMidnightMs() - 86400000; checkDailyStreak(true); applied = true; showToast('🔥 New 24h cycle simulated!', 'success'); }
else if (code === 'CROPS') {
state.crops.radish += 3; state.crops.carrot += 3; state.crops.wheat += 3;
state.crops.clover += 3; state.crops.pumpkin += 3;
state.eggs += 3; state.feathers += 3; state.milk += 3;
applied = true;
showToast('🌾 +3 of all crops & products added!', 'success');
}
if (applied) { saveState(); renderAll(); renderShop(); renderBarn(); input.value = ''; }
else { AudioEngine.playBuzzer(); showToast('Unknown cheat code', 'error'); }
}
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
  if (btnHelp) btnHelp.addEventListener('click', () => {
    AudioEngine.playClick();
    closeModal('settings-modal');
    openModal('help-modal');
  });
const btnSettings = document.getElementById('btn-settings');
if (btnSettings) btnSettings.addEventListener('click', () => { AudioEngine.playClick(); openModal('settings-modal'); });
const btnStats = document.getElementById('btn-open-stats');
if (btnStats) btnStats.addEventListener('click', () => { AudioEngine.playClick(); renderStats(); closeModal('settings-modal'); openModal('stats-modal'); });
const btnCloseStats = document.getElementById('btn-close-stats');
const btnAch = document.getElementById('btn-open-achievements');
  if (btnAch) btnAch.addEventListener('click', () => { AudioEngine.playClick(); renderAchievements(); closeModal('settings-modal'); openModal('achievements-modal'); });
  const btnCloseAch = document.getElementById('btn-close-achievements');
  if (btnCloseAch) btnCloseAch.addEventListener('click', () => { AudioEngine.playClick(); closeModal('achievements-modal'); });
if (btnCloseStats) btnCloseStats.addEventListener('click', () => { AudioEngine.playClick(); closeModal('stats-modal'); });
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
const cowSlot = document.getElementById('cow-slot-' + i);
if (cowSlot) cowSlot.addEventListener('click', () => handleCowSlotClick(i));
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
const ufoEl = document.getElementById('shed-ufo-event');
if (ufoEl) { ufoEl.style.pointerEvents = 'auto'; ufoEl.addEventListener('click', handleUfoClick); }
const jugEl = document.getElementById('shed-golden-jug-event');
if (jugEl) { jugEl.style.pointerEvents = 'auto'; jugEl.addEventListener('click', handleGoldenJugClick); }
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
const btnShedWelcomeOk = document.getElementById('btn-shed-welcome-ok');
if (btnShedWelcomeOk) btnShedWelcomeOk.addEventListener('click', () => {
AudioEngine.playClick();
state.shedWelcomeSeen = true; saveState();
const m = document.getElementById('shed-welcome-modal'); if (m) m.classList.add('hidden');
});
const btnUnlockNice = document.getElementById('btn-unlock-nice');
if (btnUnlockNice) btnUnlockNice.addEventListener('click', () => { AudioEngine.playClick(); closeModal('unlock-modal'); });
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
if (!state.coopWelcomeSeen) setTimeout(() => { renderCoopWelcome(); }, 400);
});
const btnUnlockShed = document.getElementById('btn-unlock-shed');
if (btnUnlockShed) btnUnlockShed.addEventListener('click', () => {
AudioEngine.playClick();
if ((state.masteryPoints[2] || 0) < 160) { AudioEngine.playBuzzer(); showToast('Need 160 Coop mastery points first!', 'error'); return; }
if (state.coins < 350) { AudioEngine.playBuzzer(); showToast('Need 350 coins!', 'error'); return; }
state.coins -= 350;
state.shedUnlocked = true;
AudioEngine.playRepair();
AudioEngine.haptic(25);
showToast('Cozy Shed unlocked!', 'success');
saveState(); renderAll(); renderShop(); generateOrders();
if (!state.shedWelcomeSeen) setTimeout(() => { renderShedWelcome(); }, 400);
});
document.querySelectorAll('.modal-overlay').forEach((overlay) => {
overlay.addEventListener('click', (e) => {
if (e.target === overlay && overlay.id !== 'welcome-modal' && overlay.id !== 'coop-welcome-modal' && overlay.id !== 'shed-welcome-modal' && overlay.id !== 'poltergeist-intro-modal') {
overlay.classList.add('hidden');
}
});
});
setInterval(updateRefreshCooldown, 1000);
setInterval(renderDailyQuestsTimer, 1000);
setInterval(() => { if (state.goldenRainActive) renderHeader(); }, 1000);
}
function init() {
loadState();
initDailyQuests();
renderAll();
renderShop();
renderOrders();
renderChest();
updateRefreshCooldown();
bindEvents();
const cheatInput = document.getElementById('cheat-code-input');
if (cheatInput) {
  cheatInput.addEventListener('focus', () => {
    setTimeout(() => {
      const panel = document.getElementById('cheats-panel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
  });
}
checkDailyStreak(true);
if (!state.orders || state.orders.length === 0) generateOrders();
if (!state.welcomeSeen) { const wm = document.getElementById('welcome-modal'); if (wm) wm.classList.remove('hidden'); }
if (state.coopUnlocked && !state.coopWelcomeSeen) {
const cw = document.getElementById('coop-welcome-modal');
if (cw) cw.classList.remove('hidden');
}
if (state.shedUnlocked && !state.shedWelcomeSeen) {
const sw = document.getElementById('shed-welcome-modal');
if (sw) sw.classList.remove('hidden');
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