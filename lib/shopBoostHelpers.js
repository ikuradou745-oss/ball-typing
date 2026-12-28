export const DEFAULT_SCREEN_SCALE = 100;
export const MIN_SCREEN_SCALE = 30;
export const MAX_SCREEN_SCALE = 100;

export const BG_THEMES = Object.freeze(['classic']);
export const DEFAULT_BG_THEME = 'classic';

export function normalizeBgTheme(_value) {
  return DEFAULT_BG_THEME;
}

export function sanitizeOperatorClonedBalls(
  profile,
  { isOperator = false, isClonedFn = null, defaultBallId = 'sponge_ball' } = {}
) {
  if (!profile || typeof profile !== 'object') {
    return { profile, changed: false, removedCount: 0 };
  }
  if (isOperator) {
    return { profile, changed: false, removedCount: 0 };
  }
  const checkCloned =
    typeof isClonedFn === 'function'
      ? isClonedFn
      : (id) => typeof id === 'string' && id.endsWith('__clone');

  const rawOwned = Array.isArray(profile.ownedBalls) ? profile.ownedBalls : [];
  const nextOwned = [];
  let changed = false;
  let removedCount = 0;

  for (const id of rawOwned) {
    if (checkCloned(id)) {
      changed = true;
      removedCount += Math.max(1, Number(profile.ballCounts?.[id]) || 1);
    } else {
      nextOwned.push(id);
    }
  }
  if (nextOwned.length === 0 && defaultBallId) {
    nextOwned.push(defaultBallId);
    changed = true;
  }

  const nextCounts = { ...(profile.ballCounts || {}) };
  for (const key of Object.keys(nextCounts)) {
    if (checkCloned(key)) {
      if (!rawOwned.includes(key)) {
        removedCount += Math.max(1, Number(nextCounts[key]) || 0);
      }
      delete nextCounts[key];
      changed = true;
    }
  }
  if (defaultBallId && nextOwned.includes(defaultBallId) && !(Number(nextCounts[defaultBallId]) > 0)) {
    nextCounts[defaultBallId] = 1;
    changed = true;
  }

  const nextLevels = { ...(profile.ballLevels || {}) };
  for (const key of Object.keys(nextLevels)) {
    if (checkCloned(key)) {
      delete nextLevels[key];
      changed = true;
    }
  }

  const rawEquipped = Array.isArray(profile.equippedBalls) ? profile.equippedBalls : [];
  const nextEquipped = rawEquipped.filter((id) => !checkCloned(id) && nextOwned.includes(id));
  if (nextEquipped.length === 0 && nextOwned.length > 0) {
    nextEquipped.push(nextOwned[0]);
    changed = true;
  } else if (nextEquipped.length !== rawEquipped.length) {
    changed = true;
  }

  if (!changed) {
    return { profile, changed: false, removedCount: 0 };
  }

  return {
    profile: {
      ...profile,
      ownedBalls: nextOwned,
      equippedBalls: nextEquipped,
      ballCounts: nextCounts,
      ballLevels: nextLevels,
    },
    changed: true,
    removedCount,
  };
}

export const SHOP_TABS = Object.freeze(['boost', 'crate', 'ball', 'item']);

export const SHOP_BOOST_ITEMS = Object.freeze({
  mini_coin_boost: Object.freeze({
    id: 'mini_coin_boost',
    category: 'coin',
    name: 'ミニコインブースト',
    price: 2500,
    multiplier: 1.5,
    durationMs: 10 * 60 * 1000,
    durationLabel: '10分間',
    multiplierLabel: '1.5倍',
    description: '試合中、10分間もらえるコインの量が1.5倍になります',
  }),
  normal_coin_boost: Object.freeze({
    id: 'normal_coin_boost',
    category: 'coin',
    name: 'ノーマルコインブースト',
    price: 7500,
    multiplier: 2,
    durationMs: 30 * 60 * 1000,
    durationLabel: '30分間',
    multiplierLabel: '2倍',
    description: '試合中、30分間もらえるコインの量が2倍になります',
  }),
});

export const PRESENT_BOOST_ITEMS = Object.freeze({
  normal_present_boost: Object.freeze({
    id: 'normal_present_boost',
    category: 'present',
    name: 'ノーマルプレゼントブースト',
    price: 750,
    multiplier: 2,
    durationMs: 30 * 60 * 1000,
    durationLabel: '30分間',
    multiplierLabel: '2倍',
    description: '試合中、30分間もらえるプレゼントの量が2倍になります',
  }),
});

export const LUCK_BOOST_ITEMS = Object.freeze({
  mini_luck_boost: Object.freeze({
    id: 'mini_luck_boost',
    category: 'luck',
    name: 'ミニラックブースト',
    price: 5000,
    multiplier: 1.5,
    maxCrates: 10,
    durationLabel: 'クレート10個分',
    multiplierLabel: '1.5倍',
    description:
      'クレート10個まで（重ねがけ可能）ラック1.5倍。低いレアリティの確率が上がり、高いレアリティの確率が下がります',
  }),
});

export const ALL_BOOST_ITEMS = Object.freeze({
  ...SHOP_BOOST_ITEMS,
  ...LUCK_BOOST_ITEMS,
  ...PRESENT_BOOST_ITEMS,
});

export const SHOP_BOOST_LIST = Object.freeze([
  SHOP_BOOST_ITEMS.mini_coin_boost,
  SHOP_BOOST_ITEMS.normal_coin_boost,
  LUCK_BOOST_ITEMS.mini_luck_boost,
]);

export const ALL_BOOST_LIST = Object.freeze([
  SHOP_BOOST_ITEMS.mini_coin_boost,
  SHOP_BOOST_ITEMS.normal_coin_boost,
  LUCK_BOOST_ITEMS.mini_luck_boost,
  PRESENT_BOOST_ITEMS.normal_present_boost,
]);

export function clampScreenScale(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return DEFAULT_SCREEN_SCALE;
  return Math.max(MIN_SCREEN_SCALE, Math.min(MAX_SCREEN_SCALE, Math.round(num)));
}

export function normalizeBoostInventory(raw) {
  const result = {};
  for (const item of ALL_BOOST_LIST) {
    const count = raw && typeof raw[item.id] === 'number' ? Math.floor(raw[item.id]) : 0;
    result[item.id] = Math.max(0, count);
  }
  return result;
}

export function normalizeActiveCoinBoost(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const spec = SHOP_BOOST_ITEMS[raw.id];
  if (!spec) return null;
  const remainingMs = Number(raw.remainingMs);
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return null;
  return {
    id: spec.id,
    name: spec.name,
    multiplier: spec.multiplier,
    remainingMs: Math.round(remainingMs),
  };
}

export function normalizeActivePresentBoost(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const spec = PRESENT_BOOST_ITEMS[raw.id];
  if (!spec) return null;
  const remainingMs = Number(raw.remainingMs);
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return null;
  return {
    id: spec.id,
    name: spec.name,
    multiplier: spec.multiplier,
    remainingMs: Math.round(remainingMs),
  };
}

export function normalizeActiveLuckBoost(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const spec = LUCK_BOOST_ITEMS[raw.id];
  if (!spec) return null;
  const remainingCrates = Math.floor(Number(raw.remainingCrates) || 0);
  if (!Number.isFinite(remainingCrates) || remainingCrates <= 0) return null;
  const rawStacks = Math.floor(Number(raw.stacks) || 1);
  const stacks = Math.max(1, Math.min(20, rawStacks));
  const computedMult = Math.min(10, Math.round(Math.pow(spec.multiplier, stacks) * 100) / 100);
  const mult =
    Number.isFinite(Number(raw.multiplier)) && Number(raw.multiplier) > 1
      ? Math.min(10, Math.round(Number(raw.multiplier) * 100) / 100)
      : computedMult;
  return {
    id: spec.id,
    name: spec.name,
    multiplier: mult,
    remainingCrates,
    stacks,
  };
}

export function consumeLuckBoostCharges(activeLuckBoost, usedCount = 1) {
  const current = normalizeActiveLuckBoost(activeLuckBoost);
  if (!current) return null;
  const used = Math.max(0, Math.floor(Number(usedCount) || 0));
  const nextRemaining = current.remainingCrates - used;
  if (nextRemaining <= 0) return null;
  return {
    ...current,
    remainingCrates: nextRemaining,
  };
}

export function purchaseShopBoost(profileState, boostId) {
  const spec = SHOP_BOOST_ITEMS[boostId] || LUCK_BOOST_ITEMS[boostId];
  if (!spec) {
    return {
      ok: false,
      reason: 'unknown_item',
      message: '対象の商品が見つかりません',
    };
  }
  const currentCoins = Math.max(0, Math.floor(Number(profileState?.coins) || 0));
  const currentInventory = normalizeBoostInventory(profileState?.boostInventory);
  if (currentCoins < spec.price) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      message: `コインが足りません（必要: ${spec.price.toLocaleString()} 🪙）`,
      coins: currentCoins,
      boostInventory: currentInventory,
    };
  }
  return {
    ok: true,
    item: spec,
    coins: currentCoins - spec.price,
    boostInventory: {
      ...currentInventory,
      [spec.id]: (currentInventory[spec.id] || 0) + 1,
    },
  };
}

export function activateBoostItem(profileState, boostId, count = 1) {
  const spec = ALL_BOOST_ITEMS[boostId];
  if (!spec) {
    return {
      ok: false,
      reason: 'unknown_item',
      message: 'アイテムが見つかりません',
    };
  }
  const qty = Math.max(1, Math.floor(Number(count) || 1));
  if (spec.category === 'present') {
    return activatePresentBoostItem(profileState, boostId, qty);
  }
  if (spec.category === 'luck') {
    return activateLuckBoostItem(profileState, boostId, qty);
  }
  const currentInventory = normalizeBoostInventory(profileState?.boostInventory);
  const owned = currentInventory[spec.id] || 0;
  if (owned < qty) {
    return {
      ok: false,
      reason: 'not_owned',
      message:
        owned <= 0
          ? `${spec.name}を持っていません（ショップで購入できます）`
          : `${spec.name}が足りません（所持: ${owned}個 / 必要: ${qty}個）`,
      boostInventory: currentInventory,
      activeCoinBoost: normalizeActiveCoinBoost(profileState?.activeCoinBoost),
      activePresentBoost: normalizeActivePresentBoost(profileState?.activePresentBoost),
      activeLuckBoost: normalizeActiveLuckBoost(profileState?.activeLuckBoost),
    };
  }

  const currentActive = normalizeActiveCoinBoost(profileState?.activeCoinBoost);
  if (currentActive && currentActive.id !== spec.id) {
    return {
      ok: false,
      reason: 'different_boost_active',
      message: `現在「${currentActive.name}」が発動中です（残り時間が0になると別のブーストを使えます）`,
      boostInventory: currentInventory,
      activeCoinBoost: currentActive,
      activePresentBoost: normalizeActivePresentBoost(profileState?.activePresentBoost),
      activeLuckBoost: normalizeActiveLuckBoost(profileState?.activeLuckBoost),
    };
  }

  const nextRemainingMs = (currentActive ? currentActive.remainingMs : 0) + spec.durationMs * qty;
  return {
    ok: true,
    category: 'coin',
    usedCount: qty,
    item: spec,
    extended: Boolean(currentActive),
    boostInventory: {
      ...currentInventory,
      [spec.id]: owned - qty,
    },
    activeCoinBoost: {
      id: spec.id,
      name: spec.name,
      multiplier: spec.multiplier,
      remainingMs: nextRemainingMs,
    },
    activePresentBoost: normalizeActivePresentBoost(profileState?.activePresentBoost),
    activeLuckBoost: normalizeActiveLuckBoost(profileState?.activeLuckBoost),
  };
}

export function activatePresentBoostItem(profileState, boostId = 'normal_present_boost', count = 1) {
  const spec = PRESENT_BOOST_ITEMS[boostId];
  if (!spec) {
    return {
      ok: false,
      reason: 'unknown_item',
      message: 'アイテムが見つかりません',
    };
  }
  const qty = Math.max(1, Math.floor(Number(count) || 1));
  const currentInventory = normalizeBoostInventory(profileState?.boostInventory);
  const owned = currentInventory[spec.id] || 0;
  if (owned < qty) {
    return {
      ok: false,
      reason: 'not_owned',
      message:
        owned <= 0
          ? `${spec.name}を持っていません`
          : `${spec.name}が足りません（所持: ${owned}個 / 必要: ${qty}個）`,
      boostInventory: currentInventory,
      activeCoinBoost: normalizeActiveCoinBoost(profileState?.activeCoinBoost),
      activePresentBoost: normalizeActivePresentBoost(profileState?.activePresentBoost),
      activeLuckBoost: normalizeActiveLuckBoost(profileState?.activeLuckBoost),
    };
  }

  const currentActive = normalizeActivePresentBoost(profileState?.activePresentBoost);
  if (currentActive && currentActive.id !== spec.id) {
    return {
      ok: false,
      reason: 'different_boost_active',
      message: `現在「${currentActive.name}」が発動中です（残り時間が0になると別のプレゼントブーストを使えます）`,
      boostInventory: currentInventory,
      activeCoinBoost: normalizeActiveCoinBoost(profileState?.activeCoinBoost),
      activePresentBoost: currentActive,
      activeLuckBoost: normalizeActiveLuckBoost(profileState?.activeLuckBoost),
    };
  }

  const nextRemainingMs = (currentActive ? currentActive.remainingMs : 0) + spec.durationMs * qty;
  return {
    ok: true,
    category: 'present',
    usedCount: qty,
    item: spec,
    extended: Boolean(currentActive),
    boostInventory: {
      ...currentInventory,
      [spec.id]: owned - qty,
    },
    activeCoinBoost: normalizeActiveCoinBoost(profileState?.activeCoinBoost),
    activePresentBoost: {
      id: spec.id,
      name: spec.name,
      multiplier: spec.multiplier,
      remainingMs: nextRemainingMs,
    },
    activeLuckBoost: normalizeActiveLuckBoost(profileState?.activeLuckBoost),
  };
}

export function activateLuckBoostItem(profileState, boostId = 'mini_luck_boost', count = 1) {
  const spec = LUCK_BOOST_ITEMS[boostId];
  if (!spec) {
    return {
      ok: false,
      reason: 'unknown_item',
      message: 'アイテムが見つかりません',
    };
  }
  const qty = Math.max(1, Math.floor(Number(count) || 1));
  const currentInventory = normalizeBoostInventory(profileState?.boostInventory);
  const owned = currentInventory[spec.id] || 0;
  if (owned < qty) {
    return {
      ok: false,
      reason: 'not_owned',
      message:
        owned <= 0
          ? `${spec.name}を持っていません（ショップで購入できます）`
          : `${spec.name}が足りません（所持: ${owned}個 / 必要: ${qty}個）`,
      boostInventory: currentInventory,
      activeCoinBoost: normalizeActiveCoinBoost(profileState?.activeCoinBoost),
      activePresentBoost: normalizeActivePresentBoost(profileState?.activePresentBoost),
      activeLuckBoost: normalizeActiveLuckBoost(profileState?.activeLuckBoost),
    };
  }

  const currentActive = normalizeActiveLuckBoost(profileState?.activeLuckBoost);
  if (currentActive && currentActive.id !== spec.id) {
    return {
      ok: false,
      reason: 'different_boost_active',
      message: `現在「${currentActive.name}」が発動中です（残りクレート数が0になると別のラックブーストを使えます）`,
      boostInventory: currentInventory,
      activeCoinBoost: normalizeActiveCoinBoost(profileState?.activeCoinBoost),
      activePresentBoost: normalizeActivePresentBoost(profileState?.activePresentBoost),
      activeLuckBoost: currentActive,
    };
  }

  const rawNextStacks = (currentActive ? currentActive.stacks : 0) + qty;
  const nextStacks = Math.min(20, rawNextStacks);
  const nextRemainingCrates = (currentActive ? currentActive.remainingCrates : 0) + spec.maxCrates * qty;
  const nextMultiplier = Math.min(10, Math.round(Math.pow(spec.multiplier, nextStacks) * 100) / 100);

  return {
    ok: true,
    category: 'luck',
    usedCount: qty,
    item: spec,
    extended: Boolean(currentActive),
    boostInventory: {
      ...currentInventory,
      [spec.id]: owned - qty,
    },
    activeCoinBoost: normalizeActiveCoinBoost(profileState?.activeCoinBoost),
    activePresentBoost: normalizeActivePresentBoost(profileState?.activePresentBoost),
    activeLuckBoost: {
      id: spec.id,
      name: spec.name,
      multiplier: nextMultiplier,
      remainingCrates: nextRemainingCrates,
      stacks: nextStacks,
    },
  };
}

export function tickActiveCoinBoost(activeCoinBoost, elapsedMs, isMatchRunning) {
  const current = normalizeActiveCoinBoost(activeCoinBoost);
  if (!current) {
    return { activeCoinBoost: null, expired: false, changed: false };
  }
  if (!isMatchRunning) {
    return { activeCoinBoost: current, expired: false, changed: false };
  }
  const dt = Number(elapsedMs);
  if (!Number.isFinite(dt) || dt <= 0) {
    return { activeCoinBoost: current, expired: false, changed: false };
  }
  const nextRemaining = current.remainingMs - dt;
  if (nextRemaining <= 0) {
    return { activeCoinBoost: null, expired: true, changed: true };
  }
  return {
    activeCoinBoost: {
      ...current,
      remainingMs: Math.round(nextRemaining),
    },
    expired: false,
    changed: true,
  };
}

export function tickActivePresentBoost(activePresentBoost, elapsedMs, isMatchRunning) {
  const current = normalizeActivePresentBoost(activePresentBoost);
  if (!current) {
    return { activePresentBoost: null, expired: false, changed: false };
  }
  if (!isMatchRunning) {
    return { activePresentBoost: current, expired: false, changed: false };
  }
  const dt = Number(elapsedMs);
  if (!Number.isFinite(dt) || dt <= 0) {
    return { activePresentBoost: current, expired: false, changed: false };
  }
  const nextRemaining = current.remainingMs - dt;
  if (nextRemaining <= 0) {
    return { activePresentBoost: null, expired: true, changed: true };
  }
  return {
    activePresentBoost: {
      ...current,
      remainingMs: Math.round(nextRemaining),
    },
    expired: false,
    changed: true,
  };
}

export function applyCoinBoostMultiplier(baseCoins, activeCoinBoost) {
  const safeBase = Math.max(0, Math.round(Number(baseCoins) || 0));
  const current = normalizeActiveCoinBoost(activeCoinBoost);
  if (!current || safeBase <= 0) {
    return {
      baseCoins: safeBase,
      totalCoins: safeBase,
      bonusCoins: 0,
      multiplier: 1,
    };
  }
  const totalCoins = Math.round(safeBase * current.multiplier);
  return {
    baseCoins: safeBase,
    totalCoins,
    bonusCoins: Math.max(0, totalCoins - safeBase),
    multiplier: current.multiplier,
  };
}

export function applyPresentBoostMultiplier(basePresents, activePresentBoost) {
  const safeBase = Math.max(0, Math.round(Number(basePresents) || 0));
  const current = normalizeActivePresentBoost(activePresentBoost);
  if (!current || safeBase <= 0) {
    return {
      basePresents: safeBase,
      totalPresents: safeBase,
      bonusPresents: 0,
      multiplier: 1,
    };
  }
  const totalPresents = Math.round(safeBase * current.multiplier);
  return {
    basePresents: safeBase,
    totalPresents,
    bonusPresents: Math.max(0, totalPresents - safeBase),
    multiplier: current.multiplier,
  };
}

export function formatBoostRemainingTime(remainingMs) {
  const ms = Number(remainingMs);
  if (!Number.isFinite(ms) || ms <= 0) return '00:00';
  const totalSec = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const DRAGON_GLIDER_BALL_ID = 'dragon_glider_ball';
export const DRAGON_GLIDER_BALL_PRICE = 500000;

export const SHOP_BALL_ITEMS = Object.freeze({
  [DRAGON_GLIDER_BALL_ID]: Object.freeze({
    id: DRAGON_GLIDER_BALL_ID,
    name: 'ドラゴングライダーボール',
    rarity: 'super_rare',
    rarityLabel: 'スーパーレア',
    tags: Object.freeze(['SASUKE']),
    price: DRAGON_GLIDER_BALL_PRICE,
    hp: 25,
    atk: 2.8,
    description:
      '4ターンに1度「ドラゴングライダー」のカットシーンが発生し、水没の絶望感を敵に投げつけて攻撃力×1.75倍ダメージ＋1ターンスタン！',
  }),
});

export const SHOP_BALL_LIST = Object.freeze(Object.values(SHOP_BALL_ITEMS));

export function purchaseShopBall(profileState, ballId = DRAGON_GLIDER_BALL_ID) {
  const item = SHOP_BALL_ITEMS[ballId];
  if (!item) {
    return { ok: false, reason: 'unknown_item', message: '不明なショップボールです。' };
  }
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const currentCoins = Math.max(0, Math.floor(Number(baseProfile.coins) || 0));
  if (currentCoins < item.price) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      message: `コインが足りません（必要: ${item.price.toLocaleString()} / 所持: ${currentCoins.toLocaleString()}）。`,
    };
  }
  const nextCoins = currentCoins - item.price;
  const nextOwned = Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [];
  if (!nextOwned.includes(item.id)) {
    nextOwned.push(item.id);
  }
  const nextCounts = { ...(baseProfile.ballCounts || {}) };
  nextCounts[item.id] = Math.max(0, Math.floor(Number(nextCounts[item.id]) || 0)) + 1;
  const nextLevels = { ...(baseProfile.ballLevels || {}) };
  if (!(Number(nextLevels[item.id]) >= 1)) {
    nextLevels[item.id] = 1;
  }

  return {
    ok: true,
    item,
    coins: nextCoins,
    ownedBalls: nextOwned,
    ballCounts: nextCounts,
    ballLevels: nextLevels,
    nextProfile: {
      ...baseProfile,
      coins: nextCoins,
      ownedBalls: nextOwned,
      ballCounts: nextCounts,
      ballLevels: nextLevels,
    },
    message: `「${item.name}」を購入しました！（所持: ${nextCounts[item.id]}体）`,
  };
}

