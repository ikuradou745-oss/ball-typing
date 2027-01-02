import {
  ALL_BOOST_LIST,
  consumeLuckBoostCharges,
  normalizeActiveLuckBoost,
  normalizeBoostInventory,
} from './shopBoostHelpers.js';
import {
  computeLuckAdjustedDropWeights,
  computeMiniLuckBoostedDropWeights,
  getLuckMultiplier,
  hasCrateLucky,
  rollBonusCrates,
} from './upgradeHelpers.js';
import { CRAFT_ITEM_LIST, normalizeCraftItems } from './craftHelpers.js';

export const ADVENT_EVENT_YEAR = 2026;
export const ADVENT_EVENT_MONTH = 12;
export const ADVENT_START_DAY = 11;
export const ADVENT_END_DAY = 25;

export const GAME_ITEMS = Object.freeze({
  eve_ticket: Object.freeze({
    id: 'eve_ticket',
    name: 'イブチケット',
    icon: '🎫',
    badge: 'ネームカラー',
    description: 'アイテムとして装備すると、自分の名前の色がクリスマスカラー（赤と緑色）になります！',
  }),
});

export const GAME_ITEM_LIST = Object.freeze([GAME_ITEMS.eve_ticket]);

export const ADVENT_CALENDAR_REWARDS = Object.freeze([
  Object.freeze({
    day: 11,
    type: 'coins',
    amount: 1000,
    label: '1,000C',
    fullLabel: '1,000コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 12,
    type: 'presents',
    amount: 200,
    label: '200P',
    fullLabel: '200プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 13,
    type: 'coins',
    amount: 1500,
    label: '1,500C',
    fullLabel: '1,500コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 14,
    type: 'presents',
    amount: 300,
    label: '300P',
    fullLabel: '300プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 15,
    type: 'coins',
    amount: 1750,
    label: '1,750C',
    fullLabel: '1,750コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 16,
    type: 'presents',
    amount: 350,
    label: '350P',
    fullLabel: '350プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 17,
    type: 'boost',
    boostId: 'normal_present_boost',
    amount: 2,
    label: 'ノーマルプレゼントブースト×2',
    fullLabel: 'ノーマルプレゼントブースト ×2個（30分間 2倍）',
    icon: '🎄',
  }),
  Object.freeze({
    day: 18,
    type: 'presents',
    amount: 400,
    label: '400P',
    fullLabel: '400プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 19,
    type: 'coins',
    amount: 5000,
    label: '5,000C',
    fullLabel: '5,000コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 20,
    type: 'presents',
    amount: 400,
    label: '400P',
    fullLabel: '400プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 21,
    type: 'coins',
    amount: 5000,
    label: '5,000C',
    fullLabel: '5,000コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 22,
    type: 'presents',
    amount: 400,
    label: '400P',
    fullLabel: '400プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 23,
    type: 'boost',
    boostId: 'normal_present_boost',
    amount: 4,
    label: 'ノーマルプレゼントブースト×4',
    fullLabel: 'ノーマルプレゼントブースト ×4個（30分間 2倍）',
    icon: '🎄',
  }),
  Object.freeze({
    day: 24,
    type: 'item',
    itemId: 'eve_ticket',
    amount: 1,
    label: 'イブチケット',
    fullLabel: 'イブチケット（装備で名前がクリスマス色）',
    icon: '🎫',
  }),
  Object.freeze({
    day: 25,
    type: 'ball',
    ballId: 'present_elf_ball',
    amount: 1,
    label: 'プレゼントエルフボール',
    fullLabel: 'プレゼントエルフボール（レジェンド）',
    icon: '🎅',
  }),
]);

export function getAdventRewardByDay(day) {
  const numDay = Math.floor(Number(day));
  return ADVENT_CALENDAR_REWARDS.find((entry) => entry.day === numDay) || null;
}

export function getJstCalendarDate(nowMs = Date.now()) {
  const ts = Number.isFinite(nowMs) ? nowMs : Date.now();
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = fmt.formatToParts(new Date(ts));
    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    if (Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day)) {
      return { year, month, day };
    }
  } catch {
    // Fallback to fixed +9h offset
  }
  const jstDate = new Date(ts + 9 * 60 * 60 * 1000);
  return {
    year: jstDate.getUTCFullYear(),
    month: jstDate.getUTCMonth() + 1,
    day: jstDate.getUTCDate(),
  };
}

export function isAdventDayUnlocked(day, nowMs = Date.now()) {
  const numDay = Math.floor(Number(day));
  if (!Number.isFinite(numDay) || numDay < ADVENT_START_DAY || numDay > ADVENT_END_DAY) {
    return false;
  }
  const { year, month, day: jstDay } = getJstCalendarDate(nowMs);
  if (year > ADVENT_EVENT_YEAR) return true;
  if (year < ADVENT_EVENT_YEAR) return false;
  if (month > ADVENT_EVENT_MONTH) return true;
  if (month < ADVENT_EVENT_MONTH) return false;
  return jstDay >= numDay;
}

export function normalizeAdventClaimedDays(raw) {
  if (!Array.isArray(raw)) return [];
  const valid = new Set();
  for (const val of raw) {
    const num = Math.floor(Number(val));
    if (num >= ADVENT_START_DAY && num <= ADVENT_END_DAY) {
      valid.add(num);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

export function normalizeOwnedItems(raw) {
  const result = {};
  for (const item of GAME_ITEM_LIST) {
    const count = raw && typeof raw[item.id] === 'number' ? Math.floor(raw[item.id]) : 0;
    result[item.id] = Math.max(0, count);
  }
  return result;
}

export function normalizeEquippedItems(rawEquipped, ownedItems) {
  const owned = normalizeOwnedItems(ownedItems);
  if (!Array.isArray(rawEquipped)) return [];
  const unique = [];
  for (const id of rawEquipped) {
    if (typeof id !== 'string' || !GAME_ITEMS[id]) continue;
    if ((owned[id] || 0) <= 0) continue;
    if (!unique.includes(id)) {
      unique.push(id);
    }
  }
  return unique;
}

export function hasEquippedItem(profileState, itemId) {
  if (!profileState || typeof profileState !== 'object') return false;
  const equipped = Array.isArray(profileState.equippedItems) ? profileState.equippedItems : [];
  const owned = profileState.ownedItems && typeof profileState.ownedItems === 'object' ? profileState.ownedItems : {};
  return equipped.includes(itemId) && Number(owned[itemId] || 0) > 0;
}

export function toggleEquipItem(profileState, itemId) {
  const spec = GAME_ITEMS[itemId];
  if (!spec) {
    return { ok: false, reason: 'unknown_item', message: 'アイテムが見つかりません' };
  }
  const ownedItems = normalizeOwnedItems(profileState?.ownedItems);
  if ((ownedItems[itemId] || 0) <= 0) {
    return {
      ok: false,
      reason: 'not_owned',
      message: `${spec.name}を持っていません`,
      equippedItems: normalizeEquippedItems(profileState?.equippedItems, ownedItems),
    };
  }
  const currentEquipped = normalizeEquippedItems(profileState?.equippedItems, ownedItems);
  const alreadyEquipped = currentEquipped.includes(itemId);
  const nextEquipped = alreadyEquipped
    ? currentEquipped.filter((id) => id !== itemId)
    : [...currentEquipped, itemId];

  return {
    ok: true,
    item: spec,
    equipped: !alreadyEquipped,
    equippedItems: nextEquipped,
    message: !alreadyEquipped
      ? `「${spec.name}」を装備しました！名前がクリスマスカラーになります`
      : `「${spec.name}」を外しました`,
  };
}

export function canClaimAdventDay(day, claimedDays, nowMs = Date.now()) {
  const reward = getAdventRewardByDay(day);
  if (!reward) {
    return { ok: false, reason: 'invalid_day', message: '対象の日付が見つかりません' };
  }
  const normalizedClaimed = normalizeAdventClaimedDays(claimedDays);
  if (normalizedClaimed.includes(reward.day)) {
    return { ok: false, reason: 'already_claimed', message: `12月${reward.day}日の報酬は受け取り済みです` };
  }
  if (!isAdventDayUnlocked(reward.day, nowMs)) {
    return { ok: false, reason: 'locked', message: `12月${reward.day}日（日本時間）になると受け取れます` };
  }
  return { ok: true, reward };
}

export function claimAdventCalendarDay(profileState, day, nowMs = Date.now()) {
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const check = canClaimAdventDay(day, baseProfile.adventClaimedDays, nowMs);
  if (!check.ok) {
    return check;
  }
  const reward = check.reward;
  const nextClaimed = normalizeAdventClaimedDays([...(baseProfile.adventClaimedDays || []), reward.day]);
  const nextProfile = {
    ...baseProfile,
    coins: Math.max(0, Math.floor(Number(baseProfile.coins) || 0)),
    presents: Math.max(0, Math.floor(Number(baseProfile.presents) || 0)),
    boostInventory: { ...(baseProfile.boostInventory || {}) },
    ownedItems: normalizeOwnedItems(baseProfile.ownedItems),
    ownedBalls: Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [],
    ballCounts: { ...(baseProfile.ballCounts || {}) },
    ballLevels: { ...(baseProfile.ballLevels || {}) },
    adventClaimedDays: nextClaimed,
  };

  if (reward.type === 'coins') {
    nextProfile.coins += reward.amount;
  } else if (reward.type === 'presents') {
    nextProfile.presents += reward.amount;
  } else if (reward.type === 'boost') {
    nextProfile.boostInventory[reward.boostId] =
      Math.max(0, Math.floor(Number(nextProfile.boostInventory[reward.boostId]) || 0)) + reward.amount;
  } else if (reward.type === 'item') {
    nextProfile.ownedItems[reward.itemId] =
      Math.max(0, Math.floor(Number(nextProfile.ownedItems[reward.itemId]) || 0)) + reward.amount;
  } else if (reward.type === 'ball') {
    if (!nextProfile.ownedBalls.includes(reward.ballId)) {
      nextProfile.ownedBalls.push(reward.ballId);
    }
    nextProfile.ballCounts[reward.ballId] =
      Math.max(0, Math.floor(Number(nextProfile.ballCounts[reward.ballId]) || 0)) + reward.amount;
    if (!(Number(nextProfile.ballLevels[reward.ballId]) >= 1)) {
      nextProfile.ballLevels[reward.ballId] = 1;
    }
  }

  return {
    ok: true,
    reward,
    nextProfile,
    message: `12月${reward.day}日の報酬「${reward.fullLabel}」を受け取りました！`,
  };
}

export function splitChristmasNameChars(name) {
  const chars = Array.from(String(name || ''));
  let colorCursor = 0;
  return chars.map((ch) => {
    if (/\s/.test(ch)) {
      return { char: ch, color: 'space' };
    }
    const color = colorCursor % 2 === 0 ? 'red' : 'green';
    colorCursor += 1;
    return { char: ch, color };
  });
}

export const XMAS_EASY_CLEAR_PRESENTS = 50;
export const XMAS_EASY_ENEMY_BALL_IDS = Object.freeze([
  'snow_ball',
  'snow_ball',
  'snow_ball',
  'snow_ball',
  'snow_sponge_ball',
  'snow_sponge_ball',
  'snow_sponge_ball',
  'snow_sponge_ball',
]);

export const XMAS_NORMAL_CLEAR_PRESENTS = 100;
export const XMAS_NORMAL_ENEMIES = Object.freeze({
  ballId: 'snow_sponge_ball',
  level: 25,
  count: 6,
  secondaryBallId: 'icicle_ball',
  secondaryLevel: 15,
  secondaryCount: 2,
});

export const XMAS_HARD_CLEAR_PRESENTS = 250;
export const XMAS_HARD_ENEMIES = Object.freeze({
  ballId: 'icicle_ball',
  level: 11,
  count: 8,
});

export const XMAS_NIGHTMARE_CLEAR_PRESENTS = 800;
export const XMAS_NIGHTMARE_ENEMIES = Object.freeze({
  ballId: 'christmas_tree_ball',
  level: 11,
  count: 2,
  secondaryBallId: 'santa_ball',
  secondaryLevel: 35,
  secondaryCount: 2,
});

export function formatAdventRewardDisplay(reward, isClaimed) {
  if (isClaimed) {
    return {
      icon: reward?.icon || '🎁',
      label: reward?.label || '',
      fullLabel: reward?.fullLabel || '',
      revealed: true,
    };
  }
  return {
    icon: '🎁',
    label: '？？？',
    fullLabel: 'ひみつ',
    revealed: false,
  };
}

export function computeChristmasClearPresents(basePresents = XMAS_EASY_CLEAR_PRESENTS, presentBoostMultiplier = 1) {
  const mult = Math.max(1, Number(presentBoostMultiplier) || 1);
  return Math.round(basePresents * mult);
}

export const CHRISTMAS_CRATE_ID = 'christmas_crate';
export const CHRISTMAS_CRATE_PRICE = 100;
export const CHRISTMAS_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'snow_ball', rate: 0.75, label: '75%' }),
  Object.freeze({ ballId: 'snow_sponge_ball', rate: 0.2, label: '20%' }),
  Object.freeze({ ballId: 'icicle_ball', rate: 0.04, label: '4%' }),
  Object.freeze({ ballId: 'blizzard_ball', rate: 0.009, label: '0.9%' }),
  Object.freeze({ ballId: 'christmas_tree_ball', rate: 0.001, label: '0.1%' }),
]);

export const ADMIN_KOTARO_CRATE_ID = 'admin_kotaro_crate';
export const ADMIN_KOTARO_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'honey_ball', rate: 0.99, label: '99%' }),
  Object.freeze({ ballId: 'black_ore_ball', rate: 0.01, label: '1%' }),
]);

export const ADMIN_RAMO_CRATE_ID = 'admin_ramo_crate';
export const ADMIN_RAMO_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'lamb_meat_ball', rate: 0.999, label: '99.9%' }),
  Object.freeze({ ballId: 'admin_ramo_ball', rate: 0.001, label: '0.1%' }),
]);

export const ADMIN_DRAGON_CRATE_ID = 'admin_dragon_crate';
export const ADMIN_DRAGON_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'moyomoto_cube', rate: 0.99, label: '99%' }),
  Object.freeze({ ballId: 'rio_dark_ball', rate: 0.01, label: '1%' }),
]);

export const FROST_HEAL_CRATE_ID = 'frost_heal_crate';
export const FROST_HEAL_CRATE_PRICE = 1000;
export const FROST_HEAL_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'present_ball', rate: 0.99, label: '99%' }),
  Object.freeze({ ballId: 'upgraded_titan_present_ball', rate: 0.01, label: '1%' }),
]);

export const FANBOT_CRATE_ID = 'fanbot_crate';
export const FANBOT_CRATE_PRICE = 10000;
export const FANBOT_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'radio_fanbot_ball', rate: 0.85, label: '85%' }),
  Object.freeze({ ballId: 'announcer_fanbot_ball', rate: 0.1495, label: '14.95%' }),
  Object.freeze({ ballId: 'dj_fanbot_ball', rate: 0.0005, label: '0.05%' }),
]);

export const NEWYEAR_CRATE_ID = 'newyear_crate';
export const NEWYEAR_CRATE_PRICE = 100;
export const NEWYEAR_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'mochi_ball', rate: 0.75, label: '75%' }),
  Object.freeze({ ballId: 'kakizome_ball', rate: 0.2, label: '20%' }),
  Object.freeze({ ballId: 'shrine_ball', rate: 0.04, label: '4%' }),
  Object.freeze({ ballId: 'otoshidama_ball', rate: 0.009, label: '0.9%' }),
  Object.freeze({ ballId: 'osechi_ball', rate: 0.0009, label: '0.09%' }),
  Object.freeze({ ballId: 'hatsuhinode_ball', rate: 0.0001, label: '0.01%' }),
]);

export const FINAL_SALE_ELF_CAMP_BALL_ID = 'elf_camp_ball';
export const FINAL_SALE_ELF_CAMP_PRICE = 50000;
export const FINAL_SALE_FROST_DJ_BALL_ID = 'frost_dj_ball';
export const FINAL_SALE_FROST_DJ_PRICE = 75000;

function purchaseFinalSaleBall(profileState, ballId, cost, displayName) {
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const currentPresents = Math.max(0, Math.floor(Number(baseProfile.presents) || 0));
  if (currentPresents < cost) {
    return {
      ok: false,
      reason: 'insufficient_presents',
      message: `プレゼントが足りません（必要: ${cost.toLocaleString()} P / 所持: ${currentPresents.toLocaleString()} P）`,
    };
  }
  const nextOwnedBalls = Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [];
  if (!nextOwnedBalls.includes(ballId)) {
    nextOwnedBalls.push(ballId);
  }
  const nextBallCounts = { ...(baseProfile.ballCounts || {}) };
  nextBallCounts[ballId] = Math.max(0, Math.floor(Number(nextBallCounts[ballId]) || 0)) + 1;
  const nextBallLevels = { ...(baseProfile.ballLevels || {}) };
  if (!(Number(nextBallLevels[ballId]) >= 1)) {
    nextBallLevels[ballId] = 1;
  }
  const nextPresents = currentPresents - cost;
  return {
    ok: true,
    ballId,
    cost,
    presents: nextPresents,
    nextProfile: {
      ...baseProfile,
      presents: nextPresents,
      ownedBalls: nextOwnedBalls,
      ballCounts: nextBallCounts,
      ballLevels: nextBallLevels,
    },
    message: `最終セールで「${displayName}」を購入しました！（所持: ${nextBallCounts[ballId]}体）`,
  };
}

export function purchaseFinalSaleElfCampBall(profileState) {
  return purchaseFinalSaleBall(
    profileState,
    FINAL_SALE_ELF_CAMP_BALL_ID,
    FINAL_SALE_ELF_CAMP_PRICE,
    'エルフキャンプボール'
  );
}

export function purchaseFinalSaleFrostDjBall(profileState) {
  return purchaseFinalSaleBall(
    profileState,
    FINAL_SALE_FROST_DJ_BALL_ID,
    FINAL_SALE_FROST_DJ_PRICE,
    'フロストDJボール'
  );
}

export const CRATE_SPECS = Object.freeze({
  [CHRISTMAS_CRATE_ID]: Object.freeze({
    id: CHRISTMAS_CRATE_ID,
    name: 'クリスマスクレート',
    icon: '🎁',
    price: CHRISTMAS_CRATE_PRICE,
    drops: CHRISTMAS_CRATE_DROPS,
    description:
      '冬限定ボールが出るクレート！スノーボール(75%)・スノースポンジボール(20%)・ツララボール(4%)・ブリザードボール(0.9%)・クリスマスツリーボール(0.1%)が入手できます。',
    shortDesc: '冬限定ボール5種が出現！（装備 → アイテム/ブーストで開封）',
  }),
  [FROST_HEAL_CRATE_ID]: Object.freeze({
    id: FROST_HEAL_CRATE_ID,
    name: 'フロストヒールクレート',
    icon: '🧊',
    price: FROST_HEAL_CRATE_PRICE,
    drops: FROST_HEAL_CRATE_DROPS,
    description:
      'プレゼントボール(99%)・アップグレードタイタンプレゼントボール(1%)が出現する特別なクレート！',
    shortDesc: 'プレゼントボール99% / アップグレードタイタンプレゼントボール1%！（装備 → アイテム/ブーストで開封）',
  }),
  [ADMIN_KOTARO_CRATE_ID]: Object.freeze({
    id: ADMIN_KOTARO_CRATE_ID,
    name: 'Adminこたろクレート',
    icon: '🍯',
    price: 0,
    isAdminCrate: true,
    creatorTag: '管理者：くろこう',
    drops: ADMIN_KOTARO_CRATE_DROPS,
    description:
      '管理者：くろこうの特別クレート！ハチミツボール(99%)・黒鉱ボール(1%)が出現します。',
    shortDesc: 'ハチミツ99% / 黒鉱1%（管理者：くろこう）',
  }),
  [ADMIN_RAMO_CRATE_ID]: Object.freeze({
    id: ADMIN_RAMO_CRATE_ID,
    name: 'Adminらもクレート',
    icon: '💻',
    price: 0,
    isAdminCrate: true,
    creatorTag: '管理者：らも',
    drops: ADMIN_RAMO_CRATE_DROPS,
    description:
      '管理者：らもの特別クレート！ラム肉ボール(99.9%)・アドミンらもボール(0.1%)が出現します。',
    shortDesc: 'ラム肉99.9% / アドミンらも0.1%（管理者：らも）',
  }),
  [ADMIN_DRAGON_CRATE_ID]: Object.freeze({
    id: ADMIN_DRAGON_CRATE_ID,
    name: 'Adminドラゴンクレート（Rioto）',
    icon: '🐉',
    price: 0,
    isAdminCrate: true,
    creatorTag: '管理者：Rioto',
    drops: ADMIN_DRAGON_CRATE_DROPS,
    description:
      '管理者：Riotoの特別クレート！もょもとキューブ(99%)・リオ・ダークボール(1%)が出現します。',
    shortDesc: 'もょもとキューブ99% / リオ・ダーク1%（管理者：Rioto）',
  }),
  [FANBOT_CRATE_ID]: Object.freeze({
    id: FANBOT_CRATE_ID,
    name: 'ファンボットクレート',
    icon: '📻',
    currency: 'coins',
    price: FANBOT_CRATE_PRICE,
    drops: FANBOT_CRATE_DROPS,
    description:
      'ショップで購入できるファンボット系クレート！ラジオファンボットボール(85%)・アナウンサーファンボットボール(14.95%)・DJファンボットボール(0.05%)が出現します。',
    shortDesc: 'ラジオ85% / アナウンサー14.95% / DJファンボット0.05%',
  }),
  [NEWYEAR_CRATE_ID]: Object.freeze({
    id: NEWYEAR_CRATE_ID,
    name: '正月クレート',
    icon: '🎍',
    currency: 'pochibukuro',
    price: NEWYEAR_CRATE_PRICE,
    drops: NEWYEAR_CRATE_DROPS,
    description:
      '正月イベント限定のクレート！お餅(75%)・書き初め(20%)・神社(4%)・お年玉(0.9%)・おせち(0.09%)・初日の出(0.01%)が出現します。',
    shortDesc: 'お餅75% / 書き初め20% / 神社4% / お年玉0.9% / おせち0.09% / 初日の出0.01%',
  }),
});

export function getCrateSpec(crateId = CHRISTMAS_CRATE_ID) {
  return CRATE_SPECS[crateId] || CRATE_SPECS[CHRISTMAS_CRATE_ID];
}

export function normalizeCrates(raw) {
  const result = {};
  for (const id of Object.keys(CRATE_SPECS)) {
    const count =
      raw && typeof raw === 'object' && typeof raw[id] === 'number'
        ? Math.max(0, Math.floor(raw[id]))
        : 0;
    result[id] = count;
  }
  return result;
}

export function purchaseCrate(profileState, crateId = CHRISTMAS_CRATE_ID, count = 1, options = {}) {
  const spec = CRATE_SPECS[crateId];
  if (!spec) {
    return { ok: false, reason: 'unknown_crate', message: 'クレートが見つかりません' };
  }
  const qty = Math.max(1, Math.floor(Number(count) || 1));
  const cost = spec.price * qty;
  const luckyActive =
    typeof options.crateLucky === 'boolean' ? options.crateLucky : hasCrateLucky(profileState);
  const currentCrates = normalizeCrates(profileState?.crates);
  if (spec.currency === 'coins') {
    const currentCoins = Math.max(0, Math.floor(Number(profileState?.coins) || 0));
    if (currentCoins < cost) {
      return {
        ok: false,
        reason: 'insufficient_coins',
        message: `コインが足りません（必要: ${cost.toLocaleString()} 🪙）`,
      };
    }
    const bonusCrates = luckyActive ? rollBonusCrates(qty, true, options.rng) : 0;
    const totalAdded = qty + bonusCrates;
    const nextCrates = {
      ...currentCrates,
      [spec.id]: (currentCrates[spec.id] || 0) + totalAdded,
    };
    const bonusText = bonusCrates > 0 ? `（クレートラッキー +${bonusCrates}個！）` : '';
    return {
      ok: true,
      crateId: spec.id,
      currency: 'coins',
      coins: currentCoins - cost,
      crates: nextCrates,
      count: qty,
      bonusCount: bonusCrates,
      totalAdded,
      cost,
      message: `${spec.name}を${qty}個購入しました！${bonusText}（所持: ${nextCrates[spec.id]}個）`,
    };
  }
  if (spec.currency === 'pochibukuro') {
    const currentPochibukuro = Math.max(0, Math.floor(Number(profileState?.pochibukuro) || 0));
    if (currentPochibukuro < cost) {
      return {
        ok: false,
        reason: 'insufficient_pochibukuro',
        message: `ポチ袋が足りません（必要: ${cost.toLocaleString()} 🧧 / 所持: ${currentPochibukuro.toLocaleString()} 🧧）`,
      };
    }
    const bonusCrates = luckyActive ? rollBonusCrates(qty, true, options.rng) : 0;
    const totalAdded = qty + bonusCrates;
    const nextCrates = {
      ...currentCrates,
      [spec.id]: (currentCrates[spec.id] || 0) + totalAdded,
    };
    const bonusText = bonusCrates > 0 ? `（クレートラッキー +${bonusCrates}個！）` : '';
    return {
      ok: true,
      crateId: spec.id,
      currency: 'pochibukuro',
      pochibukuro: currentPochibukuro - cost,
      crates: nextCrates,
      count: qty,
      bonusCount: bonusCrates,
      totalAdded,
      cost,
      message: `${spec.name}を${qty}個購入しました！${bonusText}（所持: ${nextCrates[spec.id]}個）`,
    };
  }
  const currentPresents = Math.max(0, Math.floor(Number(profileState?.presents) || 0));
  if (currentPresents < cost) {
    return {
      ok: false,
      reason: 'insufficient_presents',
      message: `プレゼントが足りません（必要: ${cost} P）`,
    };
  }
  const bonusCrates = luckyActive ? rollBonusCrates(qty, true, options.rng) : 0;
  const totalAdded = qty + bonusCrates;
  const nextCrates = {
    ...currentCrates,
    [spec.id]: (currentCrates[spec.id] || 0) + totalAdded,
  };
  const bonusText = bonusCrates > 0 ? `（クレートラッキー +${bonusCrates}個！）` : '';
  return {
    ok: true,
    crateId: spec.id,
    currency: 'presents',
    presents: currentPresents - cost,
    crates: nextCrates,
    count: qty,
    bonusCount: bonusCrates,
    totalAdded,
    cost,
    message: `${spec.name}を${qty}個購入しました！${bonusText}（所持: ${nextCrates[spec.id]}個）`,
  };
}

export function purchaseChristmasCrate(profileState, count = 1, options = {}) {
  return purchaseCrate(profileState, CHRISTMAS_CRATE_ID, count, options);
}

export function purchaseFrostHealCrate(profileState, count = 1, options = {}) {
  return purchaseCrate(profileState, FROST_HEAL_CRATE_ID, count, options);
}

export function purchaseFanbotCrate(profileState, count = 1, options = {}) {
  return purchaseCrate(profileState, FANBOT_CRATE_ID, count, options);
}

export function purchaseNewYearCrate(profileState, count = 1, options = {}) {
  return purchaseCrate(profileState, NEWYEAR_CRATE_ID, count, options);
}

export function rollCrateBallId(
  crateId = CHRISTMAS_CRATE_ID,
  rng = Math.random,
  luckMultiplier = 1,
  miniLuckBoostMult = 1
) {
  const spec = getCrateSpec(crateId);
  const drops = spec.drops;
  const rawRoll = typeof rng === 'function' ? rng() : Math.random();
  const roll = Math.min(0.999999999, Math.max(0, Number(rawRoll) || 0));
  const weights =
    miniLuckBoostMult > 1.0001
      ? computeMiniLuckBoostedDropWeights(drops, miniLuckBoostMult, luckMultiplier)
      : luckMultiplier > 1.0001
        ? computeLuckAdjustedDropWeights(drops, luckMultiplier)
        : drops.map((d) => d.rate);
  let cumulative = 0;
  for (let i = 0; i < drops.length; i += 1) {
    cumulative += weights[i];
    if (roll < cumulative) {
      return drops[i].ballId;
    }
  }
  return drops[drops.length - 1].ballId;
}

export function rollChristmasCrateBallId(rng = Math.random, luckMultiplier = 1) {
  return rollCrateBallId(CHRISTMAS_CRATE_ID, rng, luckMultiplier);
}

export function openCratesById(
  profileState,
  crateId = CHRISTMAS_CRATE_ID,
  openRequest = 1,
  rng = Math.random
) {
  const spec = CRATE_SPECS[crateId];
  if (!spec) {
    return {
      ok: false,
      reason: 'unknown_crate',
      message: 'クレートが見つかりません',
    };
  }
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const luckMultiplier = getLuckMultiplier(baseProfile);
  const crates = normalizeCrates(baseProfile.crates);
  const ownedCount = crates[spec.id] || 0;
  if (ownedCount <= 0) {
    return {
      ok: false,
      reason: 'no_crates',
      message: `${spec.name}を持っていません`,
    };
  }

  const openCount =
    openRequest === 'all' ? ownedCount : Math.max(1, Math.floor(Number(openRequest) || 1));

  if (openCount > ownedCount) {
    return {
      ok: false,
      reason: 'not_enough_crates',
      message: `クレートが足りません（所持: ${ownedCount}個 / 必要: ${openCount}個）`,
    };
  }

  const nextCrates = {
    ...crates,
    [spec.id]: ownedCount - openCount,
  };
  const nextOwnedBalls = Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [];
  const nextBallCounts = { ...(baseProfile.ballCounts || {}) };
  const nextBallLevels = { ...(baseProfile.ballLevels || {}) };

  const pulledBallIds = [];
  const summaryCounts = {};
  let activeLuckBoost = normalizeActiveLuckBoost(baseProfile.activeLuckBoost);
  let miniLuckUsedCount = 0;
  const miniLuckMultApplied = activeLuckBoost ? activeLuckBoost.multiplier : 1;

  for (let i = 0; i < openCount; i += 1) {
    const useMiniLuck = activeLuckBoost && activeLuckBoost.remainingCrates > 0;
    const ballId = rollCrateBallId(
      spec.id,
      rng,
      luckMultiplier,
      useMiniLuck ? activeLuckBoost.multiplier : 1
    );
    if (useMiniLuck) {
      miniLuckUsedCount += 1;
      activeLuckBoost = consumeLuckBoostCharges(activeLuckBoost, 1);
    }
    pulledBallIds.push(ballId);
    summaryCounts[ballId] = (summaryCounts[ballId] || 0) + 1;
    if (!nextOwnedBalls.includes(ballId)) {
      nextOwnedBalls.push(ballId);
    }
    nextBallCounts[ballId] = Math.max(0, Math.floor(Number(nextBallCounts[ballId]) || 0)) + 1;
    if (!(Number(nextBallLevels[ballId]) >= 1)) {
      nextBallLevels[ballId] = 1;
    }
  }

  const nextProfile = {
    ...baseProfile,
    crates: nextCrates,
    ownedBalls: nextOwnedBalls,
    ballCounts: nextBallCounts,
    ballLevels: nextBallLevels,
    activeLuckBoost,
  };

  let boostStatusText = '';
  if (miniLuckUsedCount > 0) {
    boostStatusText = activeLuckBoost
      ? `（ミニラック×${miniLuckMultApplied}を${miniLuckUsedCount}個分適用・残り${activeLuckBoost.remainingCrates}個）`
      : `（ミニラック×${miniLuckMultApplied}を${miniLuckUsedCount}個分適用・終了しました）`;
  }

  return {
    ok: true,
    crateId: spec.id,
    openedCount: openCount,
    remainingCrates: nextCrates[spec.id],
    pulledBallIds,
    summaryCounts,
    miniLuckUsedCount,
    activeLuckBoost,
    nextProfile,
    message: `${spec.name}を${openCount}個開封しました！${boostStatusText}`,
  };
}

export function openChristmasCrates(profileState, openRequest = 1, rng = Math.random) {
  return openCratesById(profileState, CHRISTMAS_CRATE_ID, openRequest, rng);
}

export function openFrostHealCrates(profileState, openRequest = 1, rng = Math.random) {
  return openCratesById(profileState, FROST_HEAL_CRATE_ID, openRequest, rng);
}

export function openFanbotCrates(profileState, openRequest = 1, rng = Math.random) {
  return openCratesById(profileState, FANBOT_CRATE_ID, openRequest, rng);
}

export function openNewYearCrates(profileState, openRequest = 1, rng = Math.random) {
  return openCratesById(profileState, NEWYEAR_CRATE_ID, openRequest, rng);
}

export function getOwnedEquipItemEntries(profileState) {
  const base = profileState && typeof profileState === 'object' ? profileState : {};
  const boostInv = normalizeBoostInventory(base.boostInventory);
  const ownedItems = normalizeOwnedItems(base.ownedItems);
  const equippedItems = normalizeEquippedItems(base.equippedItems, ownedItems);
  const crates = normalizeCrates(base.crates);
  const entries = [];

  for (const crateSpec of Object.values(CRATE_SPECS)) {
    const crateCount = crates[crateSpec.id] || 0;
    if (crateCount > 0) {
      entries.push({
        kind: 'crate',
        id: crateSpec.id,
        category: 'crate',
        name: crateSpec.name,
        icon: crateSpec.icon,
        count: crateCount,
        description: crateSpec.description,
        badges: [
          'クレート',
          crateSpec.isAdminCrate
            ? 'Adminクレート'
            : crateSpec.id === FANBOT_CRATE_ID
              ? 'ファンボット'
              : crateSpec.id === NEWYEAR_CRATE_ID
                ? '正月イベント'
                : 'クリスマス限定',
        ],
        subLabel: crateSpec.creatorTag
          ? `${crateSpec.creatorTag} ／ 1個 / 3個 / 全部まとめて開封できます`
          : '1個 / 3個 / 全部まとめて開封できます',
        actionLabel: '開ける',
        isEquipped: false,
      });
    }
  }

  for (const boost of ALL_BOOST_LIST) {
    const count = Math.max(0, Math.floor(Number(boostInv[boost.id]) || 0));
    if (count <= 0) continue;
    const isPresent = boost.category === 'present';
    const isLuck = boost.category === 'luck';
    const icon = isPresent ? '🎄' : isLuck ? '🍀' : '🪙';
    const multLabel = isPresent
      ? `プレゼント${boost.multiplierLabel}`
      : isLuck
        ? `ラック${boost.multiplierLabel}`
        : `コイン${boost.multiplierLabel}`;
    entries.push({
      kind: 'boost',
      id: boost.id,
      category: boost.category || 'coin',
      name: boost.name,
      icon,
      count,
      description: boost.description,
      badges: [boost.durationLabel, multLabel],
      subLabel: isPresent
        ? 'クリスマスショップ / アドベント報酬'
        : `ショップ価格: ${(Number(boost.price) || 0).toLocaleString()} 🪙`,
      actionLabel: '使う',
      isEquipped: false,
    });
  }

  for (const item of GAME_ITEM_LIST) {
    const count = Math.max(0, Math.floor(Number(ownedItems[item.id]) || 0));
    if (count <= 0) continue;
    const isEquipped = equippedItems.includes(item.id);
    entries.push({
      kind: 'item',
      id: item.id,
      category: 'item',
      name: item.name,
      icon: item.icon || '🎁',
      count,
      description: item.description,
      badges: [item.badge || 'アイテム', isEquipped ? '装備中' : '未装備'],
      subLabel: 'ネームカラーエフェクト',
      actionLabel: isEquipped ? '外す' : '装備する',
      isEquipped,
    });
  }

  const craftItems = normalizeCraftItems(base.craftItems);
  for (const cItem of CRAFT_ITEM_LIST) {
    const count = Math.max(0, Math.floor(Number(craftItems[cItem.id]) || 0));
    if (count <= 0) continue;
    entries.push({
      kind: 'craft_item',
      isPassive: true,
      id: cItem.id,
      category: cItem.category || 'item',
      name: cItem.name,
      icon: '🧽',
      count,
      description: cItem.description,
      badges: ['クラフト', '効果発動中'],
      subLabel: cItem.effectSummary || 'パッシブ効果（所持中自動発動）',
      actionLabel: '効果発動中',
      isEquipped: true,
    });
  }

  return entries;
}


