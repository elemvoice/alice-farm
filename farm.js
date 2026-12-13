'use strict';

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
      let icon = '🌱';
      if (bed.ripe) icon = data ? data.emoji : '🌱';
      else if (bed.watersDone > 0) icon = '🌿';
      const cropEl = document.createElement('span');
      cropEl.className = 'crop';
      cropEl.textContent = icon;
      if (bed.ripe) cropEl.classList.add('ripe'); else cropEl.classList.add('growing');
      bedEl.appendChild(cropEl);
if (!bed.ripe && data) {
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
    const hasPending = (state.dailyQuests || new Array()).some((q) => !q.claimed);
    questsBtn.classList.toggle('has-active', hasPending);
  }

  const questsBadge = document.getElementById('quests-badge');
  if (questsBadge) {
    const hasClaimable = (state.dailyQuests || new Array()).some((q) => !q.claimed && q.progress >= q.target);
    questsBadge.classList.toggle('hidden', !hasClaimable);
  }
}

function hasScarecrow() { return state.placedDecor.indexOf('scarecrow') !== -1; }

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
    showToast('No ' + seedId + ' seeds! Buy some in the Shop.', 'error');
    return;
  }
  state.seeds[seedId] -= 1;
  bed.crop = seedId;
  bed.watersDone = 0;
  bed.ripe = false;
  AudioEngine.playPlant();
  AudioEngine.haptic(15);
  trackQuestProgress('plant', 1);
  showToast('Planted ' + (CROP_DATA[seedId] ? CROP_DATA[seedId].name : seedId) + '!', 'success');
  saveState(); renderAll();
}

function harvestBed(bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.ripe || !bed.crop) return;
  const crop = bed.crop;
  state.crops[crop] = (state.crops[crop] || 0) + 1;
const bedEl = document.getElementById('bed-' + bedIndex);
  const emoji = CROP_DATA[crop] ? CROP_DATA[crop].emoji : '🌾';
  if (bedEl && typeof flyShopItemToTarget === 'function') {
    flyShopItemToTarget(bedEl, emoji, 'inv-crop-' + crop);
  }
  if (state.stats) state.stats.cropsHarvested = (state.stats.cropsHarvested || 0) + 1;
  AudioEngine.playCoin();
  AudioEngine.haptic(15);
  trackQuestProgress('harvest', 1);
  if (crop === 'wheat') trackQuestProgress('harvest_wheat', 1);
  if (crop === 'clover') trackQuestProgress('harvest_clover', 1);
  if (crop === 'pumpkin') trackQuestProgress('harvest_pumpkin', 1);
  showToast('Harvested 1 ' + (CROP_DATA[crop] ? CROP_DATA[crop].name : crop) + '!', 'success');
  bed.crop = null;
  bed.watersDone = 0;
  bed.ripe = false;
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
    else if (item === 'tinfoil_hat') showToast('🛸 Protects your Cozy Cows from UFO abduction!', 'info');
    else if (item === 'coffee_corner') showToast('Smell of fresh coffee fills the air.', 'info');
    else if (item === 'tarot_table') {
      spawnFloatingEmoji(slotEl, '✨'); spawnFloatingEmoji(slotEl, '🌙');
      const now = Date.now();
      if (now - (state.tarotLastFortune || 0) >= 180000) {
        state.tarotLastFortune = now;
        addCoins(5);
        showToast('🔮 Lucky fortune! +5 coins', 'success');
      } else {
        showToast('🔮 The cards rest quietly...', 'info');
      }
    } else if (item === 'aphelia') {
      spawnFloatingEmoji(slotEl, '💖');
      if (state.apheliaPetReady) {
        state.apheliaPetReady = false;
        if (Math.random() < 0.25) {
          addCoins(20);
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
  const decorKeys = new Array('scarecrow', 'salt_circle', 'tinfoil_hat', 'tarot_table', 'aphelia', 'coffee_corner');
  const hasAny = decorKeys.some((k) => state.inventory[k] > 0);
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
  const flowerKeys = new Array('flower_lavender', 'flower_sunflower', 'flower_tulip');
  const hasAny = flowerKeys.some((k) => state.inventory[k] > 0);
  if (!hasAny) { AudioEngine.playBuzzer(); showToast('Purchase the item first', 'error'); return; }
  AudioEngine.playClick();
  openSlotPicker({ type: 'flower', index }, slotEl);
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

function handleCrowClick() {
  if (state.activeCrowBed === null) return;
  AudioEngine.playClick();
  openQuestionSheet('blitz', state.activeCrowBed);
}
function handleCloverClick() {
if (state.stats) state.stats.cloversFound = (state.stats.cloversFound || 0) + 1;
  if (!state.cloverActive) return;
  AudioEngine.playCoin();
  state.cloverActive = false;
  let reward = 10;
  if (state.placedDecor.indexOf('tarot_table') !== -1) reward *= 2;
  addCoins(reward);
  showToast('🍀 Lucky Clover! +' + reward + ' coins', 'success');
  saveState(); renderAll();
}
function checkLetterTrigger() {
const letterEl = document.getElementById('letter-event');
if (!letterEl) return;
if (state.activeLetter) { letterEl.classList.remove('hidden'); return; }
const anyOrderIncomplete = !state.orders || state.orders.length === 0 || state.orders.some((o) => !o.claimed);
if (anyOrderIncomplete) { letterEl.classList.add('hidden'); return; }
if (letterEl.classList.contains('hidden')) {
letterEl.classList.remove('hidden');
AudioEngine.playPopUp();
}
}
let letterPillValues = new Array();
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
const letter = state.activeLetter.letter;
const values = state.activeLetter.values;
const headerEl = document.getElementById('letter-header');
const bodyEl = document.getElementById('letter-body');
const hintEl = document.getElementById('letter-hint-box');
if (!headerEl || !bodyEl) return;
headerEl.textContent = '✉️ Urgent Letter from ' + (letter.sender || letter.name || 'Neighbor');
bodyEl.innerHTML = '';
letterPillValues = new Array();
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
const cycle = new Array('a', 'an', 'the', '-');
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
const letter = state.activeLetter.letter;
const values = state.activeLetter.values;
let allCorrect = true;
let firstWrong = null;
letterPillValues.forEach((entry) => {
const val = values[entry.idx];
const correctVal = String(entry.seg.answer).trim().toLowerCase();
const normalized = String(val || '').trim().toLowerCase();
if (normalized === correctVal) entry.pill.classList.add('valid');
else {
entry.pill.classList.add('invalid');
allCorrect = false;
if (!firstWrong) firstWrong = entry.seg;
}
});
if (allCorrect) {
if (state.stats) state.stats.lettersSent = (state.stats.lettersSent || 0) + 1;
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
addCoins(10);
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