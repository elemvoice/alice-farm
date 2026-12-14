'use strict';

function renderShed() {
  const gate = document.getElementById('shed-gate');
  const content = document.getElementById('shed-content');
  if (!gate || !content) return;
  if (state.shedUnlocked) {
    gate.classList.add('hidden');
    content.classList.remove('hidden');
  } else {
    gate.classList.remove('hidden');
    content.classList.add('hidden');
  }

  const shedFill = document.getElementById('shed-progress-fill');
  if (shedFill) {
    const masteryPct = Math.min(100, Math.round(((state.masteryPoints[2] || 0) / 80) * 100));
    const coinPct = Math.min(100, Math.round((state.coins / 350) * 100));
    shedFill.style.width = Math.round((masteryPct + coinPct) / 2) + '%';
  }

  for (let i = 0; i < 4; i++) {
    const slotEl = document.getElementById('cow-slot-' + i);
    if (!slotEl) continue;
    const unlocked = i < (state.unlockedCowSlots || 1);
    const cow = state.placedCows[i];
    slotEl.className = 'cow-slot';
    slotEl.innerHTML = '';
    if (!unlocked) {
      slotEl.classList.add('locked');
      const lock = document.createElement('span');
      lock.className = 'hen-lock';
      lock.textContent = '🔒';
      slotEl.appendChild(lock);
      const price = document.createElement('span');
      price.className = 'hen-price';
      price.innerHTML = coinHtml(COW_SLOT_PRICES[i - 1] || 250);
      slotEl.appendChild(price);
      continue;
    }
    if (cow) {
      slotEl.classList.add('owned');
      if (cow.ready) {
        const milkEl = document.createElement('span');
        milkEl.className = 'cow-ready-milk';
        milkEl.textContent = '🥛';
        slotEl.appendChild(milkEl);
      } else {
        const cowEl = document.createElement('span');
        cowEl.className = 'cow';
        cowEl.textContent = '🐮';
        slotEl.appendChild(cowEl);
        if (cow.watersDone > 0) {
          const isGoldShed = getStarsEarned(state.masteryPoints[3] || 0) >= 3;
          const maxWaters = isGoldShed ? 2 : 3;
          const pill = document.createElement('span');
          pill.className = 'cow-milk-pill';
          pill.textContent = Math.min(cow.watersDone, maxWaters) + '/' + maxWaters + (isGoldShed ? ' 🔔' : ' 🥛');
          slotEl.appendChild(pill);
        }
      }
    }
  }

  const ufoEl = document.getElementById('shed-ufo-event');
  if (ufoEl) {
    if (state.activeUfoCow !== null) {
      const slotEl = document.getElementById('cow-slot-' + state.activeUfoCow);
      if (slotEl) {
        const vp = document.getElementById('farm-viewport');
        if (vp) {
          const vpRect = vp.getBoundingClientRect();
          const sRect = slotEl.getBoundingClientRect();
       
        }
      }
      ufoEl.classList.remove('hidden');
    } else ufoEl.classList.add('hidden');
  }

  const jugEl = document.getElementById('shed-golden-jug-event');
  if (jugEl) {
    if (state.activeGoldenJugCow !== null) {
      const slotEl = document.getElementById('cow-slot-' + state.activeGoldenJugCow);
      if (slotEl) {
        const vp = document.getElementById('farm-viewport');
        if (vp) {
          const vpRect = vp.getBoundingClientRect();
          const sRect = slotEl.getBoundingClientRect();
          jugEl.style.left = (sRect.left - vpRect.left + sRect.width / 2 - 16) + 'px';
          jugEl.style.top = (sRect.top - vpRect.top - 10) + 'px';
        }
      }
      jugEl.classList.remove('hidden');
    } else jugEl.classList.add('hidden');
  }
}

function renderShedWelcome() {
  const modal = document.getElementById('shed-welcome-modal');
  if (!modal) return;
  if (state.shedWelcomeSeen || !state.shedUnlocked) modal.classList.add('hidden');
  else modal.classList.remove('hidden');
}

function handleCowSlotClick(index) {
  const unlocked = index < (state.unlockedCowSlots || 1);
  const slotEl = document.getElementById('cow-slot-' + index);
  if (!unlocked) {
    const price = COW_SLOT_PRICES[index - 1] || 250;
    if (state.coins >= price) {
      AudioEngine.playBuy();
      state.coins -= price;
      state.unlockedCowSlots = index + 1;
      showToast('New cow stall unlocked!', 'success');
      saveState(); renderAll();
    } else { AudioEngine.playBuzzer(); showToast('Not enough money', 'error'); }
    return;
  }

  if (state.activeUfoCow === index) {
    openQuestionSheet('ufo', null, null, index);
    return;
  }

  const cow = state.placedCows[index];
  if (!cow) {
    if ((state.inventory.cow || 0) <= 0) {
      AudioEngine.playBuzzer();
      showToast('Purchase a Cozy Cow first', 'error');
      return;
    }
    AudioEngine.playClick();
    openSlotPicker({ type: 'cow', index }, slotEl);
    return;
  }

  AudioEngine.playClick();
  if (cow.ready) {
    AudioEngine.playCoin();
    AudioEngine.haptic(15);
    state.milk = (state.milk || 0) + 1;
    if (state.stats) state.stats.milkCollected = (state.stats.milkCollected || 0) + 1;
    cow.watersDone = 0;
    cow.ready = false;
    if (typeof flyShopItemToTarget === 'function') flyShopItemToTarget(slotEl, '🥛', 'inv-milk');
    trackQuestProgress('collect_milk', 1);
    showToast('Collected 1 fresh Milk! 🥛', 'success');
    if (state.activeGoldenJugCow === null && Math.random() < 0.08) {
      state.activeGoldenJugCow = index;
      showToast('🥛✨ A Golden Milk Jug appeared! Tap it for bonus milk!', 'success');
    }
    saveState(); renderAll();
    return;
  }

   if ((cow.watersDone || 0) === 0 && (state.crops.clover || 0) < 1) {
    AudioEngine.playBuzzer();
    showToast('☘️ Grow and harvest Sweet Clover first to feed your cow!', 'error');
    return;
  }

  openQuestionSheet('normal', null, null, index);
}
function handleUfoClick() {
  if (state.activeUfoCow === null) return;
  AudioEngine.playClick();
  openQuestionSheet('ufo', null, null, state.activeUfoCow);
}

function handleUfoFail() {
  const hatIdx = state.placedDecor.indexOf('tinfoil_hat');
  if (hatIdx !== -1) {
    const slotEl = document.getElementById('decor-slot-' + (hatIdx + 1));
    if (slotEl) {
      slotEl.classList.add('salt-ward-flash');
      setTimeout(() => slotEl.classList.remove('salt-ward-flash'), 800);
    }
    AudioEngine.playDecorSound('salt_circle');
    state.placedDecor[hatIdx] = null;
    state.activeUfoCow = null;
    showToast('🛸 Your Tinfoil Hat blocked the UFO beam and saved your cow!', 'success');
  } else {
    const idx = state.activeUfoCow;
    if (idx !== null && state.placedCows[idx]) {
      state.placedCows[idx] = null;
if (state.stats) state.stats.cowsAbducted = (state.stats.cowsAbducted || 0) + 1;
    }
    state.activeUfoCow = null;
    showToast('🛸 Oh no! The UFO beamed up your Cozy Cow!', 'error');
  }
  saveState(); renderAll();
}

function handleGoldenJugClick() {
  if (state.activeGoldenJugCow === null) return;
  AudioEngine.playCoin();
  AudioEngine.haptic(15);
  state.activeGoldenJugCow = null;
  state.milk = (state.milk || 0) + 1;
  if (state.stats) state.stats.milkCollected = (state.stats.milkCollected || 0) + 1;
  showToast('🥛✨ Golden Jug collected! +1 bonus Milk!', 'success');
  saveState(); renderAll();
}