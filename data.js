'use strict';

const CROP_DATA = {
  radish: { name: 'Pepper', emoji: '🌶️', seedCost: 5, waters: 1, sellPrice: 8, level: 1 },
  carrot: { name: 'Carrot', emoji: '🥕', seedCost: 12, waters: 2, sellPrice: 20, level: 1 },
  wheat: { name: 'Golden Wheat', emoji: '🌾', seedCost: 20, waters: 2, sellPrice: 35, level: 2 },
  clover: { name: 'Sweet Clover', emoji: '☘️', seedCost: 25, waters: 2, sellPrice: 42, level: 3 },
  pumpkin: { name: 'Mystic Pumpkin', emoji: '🎃', seedCost: 35, waters: 4, sellPrice: 65, level: 3 }
};

const BED_PRICES = new Array(0, 0, 50, 90, 140, 200, 280, 380);
const HEN_SLOT_PRICES = new Array(150, 250, 400);
const COW_SLOT_PRICES = new Array(250, 400, 600);


const ORDER_ITEM_VALUES = {
  radish: 8,
  carrot: 20,
  wheat: 35,
  clover: 42,
  pumpkin: 65,
  egg: 40,
  feather: 44,
  milk: 60
};

const SHOP_CROPS = [
  { id: 'radish', name: 'Pepper Seeds', icon: '🌱', price: 5, desc: 'Water once to grow. Sells for 8' },
  { id: 'carrot', name: 'Carrot Seeds', icon: '🥕', price: 12, desc: 'Water twice to grow. Sells for 20' },
  { id: 'wheat', name: 'Golden Wheat', icon: '🌾', price: 20, desc: 'Water 2 times to grow. Sells for 35', requiresCoop: true },
  { id: 'clover', name: 'Sweet Clover', icon: '☘️', price: 25, desc: 'Water 2 times. Cows love it! Sells for 42', requiresShed: true },
  { id: 'pumpkin', name: 'Mystic Pumpkin', icon: '🎃', price: 35, desc: 'Water 4 times to grow. Sells for 65', requiresShed: true }
];

const SHOP_PETS = [
  { id: 'hen', name: "Lil' Hen", icon: '🐔', price: 75, desc: 'Eats Golden Wheat & lays eggs (max 4 birds)', requiresCoop: true },
  { id: 'duck', name: 'Cozy Duck', icon: '🦆', price: 140, desc: 'Eats Carrots & drops soft feathers (max 4 birds)', requiresShed: true },
  { id: 'cow', name: 'Cozy Cow', icon: '🐮', price: 180, desc: 'Eats Sweet Clover & gives fresh milk (max 4)', requiresShed: true }
];

const SHOP_FLOWERS = [
  { id: 'flower_lavender', name: 'Lavender Bush', icon: '🪻', price: 20, desc: 'Cozy fragrant flower for your garden beds.' },
  { id: 'flower_sunflower', name: 'Sunny Sunflower', icon: '🌻', price: 30, desc: 'Bright golden flower for your garden beds.' },
  { id: 'flower_tulip', name: 'Pink Tulip', icon: '🌷', price: 45, desc: 'Blooms after reaching Star 1 (100 pts)!', requiresStar1: true }
];

const SHOP_DECOR = [
  { id: 'salt_circle', name: 'Salt Circle', icon: '⭕', price: 20, desc: 'Do you believe in ghosts? Well...' },
  { id: 'scarecrow', name: 'Very Scary Scarecrow', icon: '🧑‍🌾', price: 45, desc: 'Protects your farm against annoying crows' },
  { id: 'tinfoil_hat', name: 'Tinfoil Hat', icon: '🛸', price: 70, desc: 'Single-use shield against UFO cow abductions!', requiresShed: true },
  { id: 'coffee_corner', name: 'Aesthetic Coffee Corner', icon: '☕', price: 100, desc: 'Triggers Golden Rain faster' },
  { id: 'tarot_table', name: 'Crystal & Tarot Table', icon: '🔮', price: 150, desc: 'Brings luck and sometimes money' },
  { id: 'aphelia', name: 'Aphelia', icon: '🐈‍⬛', price: 200, desc: 'Good kitty' }
];

const ITEM_META = {
  scarecrow: { name: 'Very Scary Scarecrow', type: 'decor' },
  salt_circle: { name: 'Salt Circle', type: 'decor' },
  tinfoil_hat: { name: 'Tinfoil Hat', type: 'decor' },
  tarot_table: { name: 'Crystal & Tarot Table', icon: '🔮', type: 'decor' },
  aphelia: { name: 'Aphelia', icon: '🐈‍⬛', type: 'decor' },
  coffee_corner: { name: 'Aesthetic Coffee Corner', type: 'decor' },
  hen: { name: "Lil' Hen", icon: '🐔', type: 'hen' },
  duck: { name: 'Cozy Duck', icon: '🦆', type: 'hen' },
  cow: { name: 'Cozy Cow', icon: '🐮', type: 'cow' },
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
function coinHtml(amount) {
  return '<span class="coin-icon"></span> ' + amount;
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

const TINFOIL_HAT_SVG = '<svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">' +
  '<polygon points="20,6 9,28 31,28" fill="#cfd8dc" stroke="#78909c" stroke-width="1.2"/>' +
  '<polygon points="20,6 15,28 25,28" fill="#eceff1"/>' +
  '<ellipse cx="20" cy="28" rx="13" ry="3.5" fill="#b0bec5" stroke="#607d8b" stroke-width="1"/>' +
  '<line x1="20" y1="2" x2="20" y2="7" stroke="#78909c" stroke-width="1.5"/>' +
  '<circle cx="20" cy="2" r="2" fill="#80deea"/>' +
  '</svg>';

function renderItemGraphic(id) {
  if (id === 'scarecrow') return SCARECROW_SVG;
  if (id === 'salt_circle') return SALT_CIRCLE_SVG;
  if (id === 'coffee_corner') return COFFEE_CORNER_SVG;
  if (id === 'tinfoil_hat') return TINFOIL_HAT_SVG;
  return itemIcon(id) || '📦';
}

function getStarsEarned(pts) {
  if (pts >= 500) return 3;
  if (pts >= 250) return 2;
  if (pts >= 100) return 1;
  return 0;
}

function getMasteryTier(pts) {
  let nextTarget;
  if (pts >= 500) nextTarget = 500;
  else if (pts >= 250) nextTarget = 500;
  else if (pts >= 100) nextTarget = 250;
  else nextTarget = 100;
  const progress = Math.min(100, Math.round((pts / nextTarget) * 100));
  return {
    current: getStarsEarned(pts),
    nextTarget,
    progress
  };
}

function getEggTierBonus(coopPts) {
  if (coopPts >= 500) return 5;
  if (coopPts >= 250) return 3;
  if (coopPts >= 100) return 2;
  return 0;
}

function getMilkTierBonus(shedPts) {
  if (shedPts >= 500) return 10;
  if (shedPts >= 250) return 5;
  if (shedPts >= 100) return 3;
  return 0;
}

const STREAK_REWARDS = new Array(10, 15, 20, 25, 30, 35, 40, 40);

const NEIGHBORS = [
  'Sam', 'Dean', 'Castiel', 'Charlie', 'Bobby', 'Rowena', 'Crowley', 'Jack', 'Ellen', 'Jo',
  'Harry', 'Hermione', 'Ron', 'Luna', 'Neville', 'Sirius', 'Lupin', 'Dobby', 'Hagrid', 'Ginny',
  'Frodo', 'Samwise', 'Gandalf', 'Aragorn', 'Legolas', 'Gimli', 'Arwen', 'Bilbo', 'Pippin', 'Merry'
];

window.CROP_DATA = CROP_DATA;
window.BED_PRICES = BED_PRICES;
window.HEN_SLOT_PRICES = HEN_SLOT_PRICES;
window.COW_SLOT_PRICES = COW_SLOT_PRICES;
window.ORDER_ITEM_VALUES = ORDER_ITEM_VALUES;
window.SHOP_CROPS = SHOP_CROPS;
window.SHOP_PETS = SHOP_PETS;
window.SHOP_FLOWERS = SHOP_FLOWERS;
window.SHOP_DECOR = SHOP_DECOR;
window.ITEM_META = ITEM_META;
window.SCARECROW_SVG = SCARECROW_SVG;
window.SALT_CIRCLE_SVG = SALT_CIRCLE_SVG;
window.COFFEE_CORNER_SVG = COFFEE_CORNER_SVG;
window.TINFOIL_HAT_SVG = TINFOIL_HAT_SVG;
window.itemName = itemName;
window.itemIcon = itemIcon;
window.coinHtml = coinHtml;
window.renderItemGraphic = renderItemGraphic;
window.getStarsEarned = getStarsEarned;
window.getMasteryTier = getMasteryTier;
window.getEggTierBonus = getEggTierBonus;
window.getMilkTierBonus = getMilkTierBonus;
window.STREAK_REWARDS = STREAK_REWARDS;
window.NEIGHBORS = NEIGHBORS;