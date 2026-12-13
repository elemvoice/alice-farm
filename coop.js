'use strict';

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
    const bird = state.placedHens[i];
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
      price.innerHTML = coinHtml(HEN_SLOT_PRICES[i - 1] || 150);
      slotEl.appendChild(price);
      continue;
    }
    if (bird) {
      const isDuck = bird.kind === 'duck';
      slotEl.classList.add('owned');
      if (bird.ready) {
        const prodEl = document.createElement('span');
        prodEl.className = 'hen-ready-egg';
        prodEl.textContent = isDuck ? '🪶' : '🥚';
        slotEl.appendChild(prodEl);
      } else {
        const birdEl = document.createElement('span');
        birdEl.className = 'hen';
        birdEl.textContent = isDuck ? '🦆' : '🐔';
        slotEl.appendChild(birdEl);
        if (bird.watersDone > 0) {
          const pill = document.createElement('span');
          pill.className = 'hen-egg-pill';
          pill.textContent = bird.watersDone + '/2 ' + (isDuck ? '🪶' : '🥚');
          slotEl.appendChild(pill);
        }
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
function handleHenSlotClick(index) {
  const unlocked = index < (state.unlockedHenSlots || 1);
  const slotEl = document.getElementById('hen-slot-' + index);
  if (!unlocked) {
    const price = HEN_SLOT_PRICES[index - 1] || 150;
    if (state.coins >= price) {
      AudioEngine.playBuy();
      state.coins -= price;
      state.unlockedHenSlots = index + 1;
      showToast('New coop nest unlocked!', 'success');
      saveState(); renderAll();
    } else { AudioEngine.playBuzzer(); showToast('Not enough money', 'error'); }
    return;
  }
  const bird = state.placedHens[index];
  if (state.activeEscapeHen === index) { openQuestionSheet('blitz', null, index); return; }
  if (!bird) {
    const hasAny = ((state.inventory.hen || 0) > 0) || ((state.inventory.duck || 0) > 0);
    if (!hasAny) { AudioEngine.playBuzzer(); showToast('Purchase a bird first', 'error'); return; }
    AudioEngine.playClick();
    openSlotPicker({ type: 'hen', index }, slotEl);
    return;
  }
  AudioEngine.playClick();
  const isDuck = bird.kind === 'duck';
  if (bird.ready) {
    AudioEngine.playCoin();
    AudioEngine.haptic(15);
    if (isDuck) {
      state.feathers = (state.feathers || 0) + 1;
      if (state.stats) state.stats.feathersCollected = (state.stats.feathersCollected || 0) + 1;
      if (typeof flyShopItemToTarget === 'function') flyShopItemToTarget(slotEl, '🪶', 'inv-feather');
      trackQuestProgress('collect_feather', 1);
      showToast('Collected 1 soft feather! 🪶', 'success');
    } else {
      state.eggs = (state.eggs || 0) + 1;
      if (state.stats) state.stats.eggsCollected = (state.stats.eggsCollected || 0) + 1;
      if (typeof flyShopItemToTarget === 'function') flyShopItemToTarget(slotEl, '🥚', 'inv-egg');
      trackQuestProgress('collect_egg', 1);
      showToast('Collected 1 egg! 🥚', 'success');
      if (state.activeChickHen === null && Math.random() < 0.05) {
        state.activeChickHen = index;
if (state.stats) state.stats.chicksFound = (state.stats.chicksFound || 0) + 1;
        state.chickStage = 1;
        showToast('🐣 A tiny chick appeared! Tap it to raise it!', 'success');
      }
    }
    bird.watersDone = 0;
    bird.ready = false;
    saveState(); renderAll();
    return;
  }
   if ((bird.watersDone || 0) === 0) {
    if (isDuck && (state.crops.carrot || 0) < 1) {
      AudioEngine.playBuzzer();
      showToast('🥕 Harvest Carrots first to feed your duck!', 'error');
      return;
    }
    if (!isDuck && (state.crops.wheat || 0) < 1) {
      AudioEngine.playBuzzer();
      showToast('🌾 Harvest Golden Wheat first to feed your hen!', 'error');
      return;
    }
  }
  openQuestionSheet('normal', null, index, null);
}
function handleChickClick() {
  if (state.activeChickHen === null) return;
  AudioEngine.playClick();
  openQuestionSheet('chick', null, state.activeChickHen);
}
function handleEscapeClick() {
  if (state.activeEscapeHen === null) return;
  AudioEngine.playClick();
  openQuestionSheet('blitz', null, state.activeEscapeHen);
}