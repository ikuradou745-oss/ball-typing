export const BASE_MAX_EQUIPPED_SLOTS = 4;
export const BASE_MAX_BALL_LEVEL = 50;
export const BASE_XP_TO_LEVEL_2 = 1000;
export const XP_PER_RARITY_UNIT = 100;
export const CRATE_LUCKY_BONUS_CHANCE = 0.5;

export const DEFAULT_RARITY_NUMERIC_VALUES = Object.freeze({
  common: 1,
  uncommon: 2,
  rare: 3,
  super_rare: 4,
  legend: 5,
  mythic: 6,
  godly: 7,
  unique: 8,
  admin: 9,
});

export const UPGRADE_IDS = Object.freeze([
  'slot_add',
  'level_cap',
  'hp_boost',
  'atk_boost',
  'luck_boost',
  'crate_lucky',
  'coin_boost',
  'point_boost',
]);

export const UPGRADE_DEFS = Object.freeze({
  slot_add: Object.freeze({
    id: 'slot_add',
    name: 'スロット追加',
    shortLabel: 'スロット+1',
    icon: '🧩',
    branch: 'right',
    requires: null,
    maxLevel: 2,
    costs: Object.freeze([10, 50]),
    description: '手持ちスロットが+1されます。5体装備で敵HP・攻撃1.1倍、6体装備で1.2倍になります。',
  }),
  level_cap: Object.freeze({
    id: 'level_cap',
    name: 'レベル上限',
    shortLabel: '上限+1',
    icon: '⬆️',
    branch: 'right',
    requires: 'slot_add',
    maxLevel: 10,
    costPerLevel: 15,
    description: 'ボールのレベル上限が1段階につき+1されます（最大Lv.60）。',
  }),
  hp_boost: Object.freeze({
    id: 'hp_boost',
    name: '体力ブースト',
    shortLabel: 'HP×1.01',
    icon: '❤️',
    branch: 'left',
    requires: null,
    maxLevel: 10,
    costPerLevel: 5,
    description: '味方ボールの最大HPが1段階ごとに1.01倍になります。',
  }),
  atk_boost: Object.freeze({
    id: 'atk_boost',
    name: '攻撃力ブースト',
    shortLabel: '攻撃×1.01',
    icon: '⚔️',
    branch: 'left',
    requires: 'hp_boost',
    maxLevel: 10,
    costPerLevel: 10,
    description: '味方ボールの攻撃力が1段階ごとに1.01倍になります。',
  }),
  luck_boost: Object.freeze({
    id: 'luck_boost',
    name: 'ラックブースト',
    shortLabel: 'ラック×1.01',
    icon: '🍀',
    branch: 'up',
    requires: null,
    maxLevel: 20,
    costPerLevel: 1,
    description: 'ラックが1段階ごとに1.01倍になり、レアなボールが出やすくなります。',
  }),
  crate_lucky: Object.freeze({
    id: 'crate_lucky',
    name: 'クレートラッキー',
    shortLabel: '購入+1(50%)',
    icon: '🎁',
    branch: 'up',
    requires: 'luck_boost',
    maxLevel: 1,
    costPerLevel: 50,
    description: 'ショップでクレートを購入すると、1個ごとに50%の確率でもう1個もらえます。',
  }),
  coin_boost: Object.freeze({
    id: 'coin_boost',
    name: 'コインブースト',
    shortLabel: 'コイン+2%',
    icon: '🪙',
    branch: 'down',
    requires: null,
    maxLevel: 30,
    costPerLevel: 1,
    description: 'バトル勝利時にもらえるコインが1段階ごとに+0.02倍（1.02倍→1.04倍…）増えます。',
  }),
  point_boost: Object.freeze({
    id: 'point_boost',
    name: 'ポイントブースト',
    shortLabel: 'PT+2%',
    icon: '✨',
    branch: 'down',
    requires: 'coin_boost',
    maxLevel: 10,
    costPerLevel: 1,
    description: 'コイン以外のイベントポイントのもらえる量が1段階ごとに+0.02倍増えます。',
  }),
});

export function createDefaultUpgrades() {
  return {
    slot_add: 0,
    level_cap: 0,
    hp_boost: 0,
    atk_boost: 0,
    luck_boost: 0,
    crate_lucky: 0,
    coin_boost: 0,
    point_boost: 0,
  };
}

export function normalizeUpgrades(raw) {
  const out = createDefaultUpgrades();
  if (!raw || typeof raw !== 'object') return out;
  for (const id of UPGRADE_IDS) {
    const def = UPGRADE_DEFS[id];
    const n = Math.floor(Number(raw[id]) || 0);
    out[id] = Math.max(0, Math.min(def.maxLevel, n));
  }
  return out;
}

export function getUpgradeLevel(profile, upgradeId) {
  const def = UPGRADE_DEFS[upgradeId];
  if (!def) return 0;
  const raw = profile && profile.upgrades ? Number(profile.upgrades[upgradeId]) || 0 : 0;
  return Math.max(0, Math.min(def.maxLevel, Math.floor(raw)));
}

export function isUpgradeUnlocked(upgradesOrProfile, upgradeId) {
  const def = UPGRADE_DEFS[upgradeId];
  if (!def) return false;
  if (!def.requires) return true;
  const map =
    upgradesOrProfile && typeof upgradesOrProfile === 'object' && upgradesOrProfile.upgrades
      ? upgradesOrProfile.upgrades
      : upgradesOrProfile;
  const reqLv = Math.floor(Number(map?.[def.requires]) || 0);
  return reqLv >= 1;
}

export function getUpgradeNextCost(upgradesOrProfile, upgradeId) {
  const def = UPGRADE_DEFS[upgradeId];
  if (!def) return null;
  const map =
    upgradesOrProfile && typeof upgradesOrProfile === 'object' && upgradesOrProfile.upgrades
      ? upgradesOrProfile.upgrades
      : upgradesOrProfile;
  const curLv = Math.max(0, Math.min(def.maxLevel, Math.floor(Number(map?.[upgradeId]) || 0)));
  if (curLv >= def.maxLevel) return null;
  if (Array.isArray(def.costs)) {
    return def.costs[curLv] ?? def.costs[def.costs.length - 1];
  }
  return def.costPerLevel;
}

export function formatUpgradeEffect(upgradeId, level) {
  const lv = Math.max(0, Math.floor(Number(level) || 0));
  switch (upgradeId) {
    case 'slot_add':
      return `${BASE_MAX_EQUIPPED_SLOTS + lv}スロット`;
    case 'level_cap':
      return `上限 Lv.${BASE_MAX_BALL_LEVEL + lv}`;
    case 'hp_boost':
      return `×${Math.pow(1.01, lv).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}`;
    case 'atk_boost':
      return `×${Math.pow(1.01, lv).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}`;
    case 'luck_boost':
      return `×${Math.pow(1.01, lv).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}`;
    case 'crate_lucky':
      return lv >= 1 ? '解放済み (50%)' : '未解放';
    case 'coin_boost':
      return `×${(1 + lv * 0.02).toFixed(2)}`;
    case 'point_boost':
      return `×${(1 + lv * 0.02).toFixed(2)}`;
    default:
      return `Lv.${lv}`;
  }
}

export function purchaseUpgrade(profile, upgradeId) {
  const def = UPGRADE_DEFS[upgradeId];
  if (!def) {
    return { ok: false, reason: 'unknown', message: 'アップグレードが見つかりません' };
  }
  const upgrades = normalizeUpgrades(profile?.upgrades);
  if (!isUpgradeUnlocked(upgrades, upgradeId)) {
    const reqName = UPGRADE_DEFS[def.requires]?.name || def.requires;
    return {
      ok: false,
      reason: 'locked',
      message: `先に「${reqName}」をアンロックしてください`,
    };
  }
  const curLv = upgrades[upgradeId];
  if (curLv >= def.maxLevel) {
    return {
      ok: false,
      reason: 'maxed',
      message: `「${def.name}」はすでに最大レベルです`,
    };
  }
  const cost = getUpgradeNextCost(upgrades, upgradeId);
  const currentCores = Math.max(0, Math.floor(Number(profile?.upgradeCores) || 0));
  if (currentCores < cost) {
    return {
      ok: false,
      reason: 'insufficient_cores',
      message: `アップグレードコアが足りません（必要: ${cost}個 / 所持: ${currentCores}個）`,
    };
  }
  const nextUpgrades = {
    ...upgrades,
    [upgradeId]: curLv + 1,
  };
  return {
    ok: true,
    upgradeId,
    cost,
    prevLevel: curLv,
    newLevel: curLv + 1,
    upgradeCores: currentCores - cost,
    upgrades: nextUpgrades,
    message: `「${def.name}」を Lv.${curLv + 1} にアップグレードしました！（${formatUpgradeEffect(upgradeId, curLv + 1)}）`,
  };
}

// Player Level & XP Helpers
export function normalizePlayerLevel(rawLevel) {
  const lv = Math.floor(Number(rawLevel) || 1);
  return Math.max(1, Math.min(999, lv));
}

export function normalizePlayerXp(rawXp) {
  const xp = Math.floor(Number(rawXp) || 0);
  return Number.isFinite(xp) && xp > 0 ? xp : 0;
}

export function normalizeUpgradeCores(rawCores) {
  const c = Math.floor(Number(rawCores) || 0);
  return Number.isFinite(c) && c > 0 ? Math.min(999999, c) : 0;
}

export function getXpRequiredForNextLevel(level) {
  const safeLv = normalizePlayerLevel(level);
  const exp = Math.min(safeLv - 1, 50);
  return Math.round(BASE_XP_TO_LEVEL_2 * Math.pow(2, exp));
}

export function getRarityNumericValue(rarity, rarityStyles = null) {
  if (rarityStyles && rarityStyles[rarity] && typeof rarityStyles[rarity].tier === 'number') {
    return rarityStyles[rarity].tier + 1;
  }
  return DEFAULT_RARITY_NUMERIC_VALUES[rarity] || 1;
}

export function computeVsBattleXp(enemyTeam, rarityStyles = null) {
  if (!Array.isArray(enemyTeam) || enemyTeam.length === 0) return 0;
  const realEnemies = enemyTeam.filter(
    (enemy) => enemy && !enemy.isWall && !enemy.isFlower && !enemy.isPresentStack && !enemy.isMinion && !enemy.isElfMinion
  );
  const list = realEnemies.length > 0 ? realEnemies : enemyTeam;
  return list.reduce((sum, enemy) => {
    const rVal = getRarityNumericValue(enemy.rarity, rarityStyles);
    return sum + rVal * XP_PER_RARITY_UNIT;
  }, 0);
}

export function awardPlayerXp(profile, gainedXp) {
  const addXp = Math.max(0, Math.floor(Number(gainedXp) || 0));
  let level = normalizePlayerLevel(profile?.playerLevel);
  let xp = normalizePlayerXp(profile?.playerXp) + addXp;
  let cores = normalizeUpgradeCores(profile?.upgradeCores);
  const startLevel = level;
  let levelsGained = 0;

  while (level < 999) {
    const needed = getXpRequiredForNextLevel(level);
    if (xp < needed) break;
    xp -= needed;
    level += 1;
    levelsGained += 1;
    cores += 1;
  }

  return {
    playerLevel: level,
    playerXp: xp,
    upgradeCores: cores,
    xpGained: addXp,
    startLevel,
    levelsGained,
    xpToNext: getXpRequiredForNextLevel(level),
  };
}

// Effective Stat Multipliers & Caps
export function getMaxEquippedSlots(profile) {
  return BASE_MAX_EQUIPPED_SLOTS + getUpgradeLevel(profile, 'slot_add');
}

export function getEnemySlotScalingMultiplier(equippedCount) {
  const extra = Math.max(0, Math.floor(Number(equippedCount) || 0) - BASE_MAX_EQUIPPED_SLOTS);
  return Math.round((1 + extra * 0.1) * 100) / 100;
}

export function getMaxBallLevel(profile) {
  return BASE_MAX_BALL_LEVEL + getUpgradeLevel(profile, 'level_cap');
}

export function getPlayerHpMultiplier(profile) {
  const lv = getUpgradeLevel(profile, 'hp_boost');
  return lv <= 0 ? 1 : Math.pow(1.01, lv);
}

export function getPlayerAtkMultiplier(profile) {
  const lv = getUpgradeLevel(profile, 'atk_boost');
  return lv <= 0 ? 1 : Math.pow(1.01, lv);
}

export function getLuckMultiplier(profile) {
  const lv = getUpgradeLevel(profile, 'luck_boost');
  return lv <= 0 ? 1 : Math.pow(1.01, lv);
}

export function hasCrateLucky(profile) {
  return getUpgradeLevel(profile, 'crate_lucky') >= 1;
}

export function getCoinUpgradeMultiplier(profile) {
  const lv = getUpgradeLevel(profile, 'coin_boost');
  return Math.round((1 + lv * 0.02) * 100) / 100;
}

export function getPointUpgradeMultiplier(profile) {
  const lv = getUpgradeLevel(profile, 'point_boost');
  return Math.round((1 + lv * 0.02) * 100) / 100;
}

/**
 * Balanced luck drop adjustment:
 * Boosts rarer (lower-rate) entries proportionally to luckMultiplier while gently reducing
 * the most common entry so the total probability always sums cleanly to 1.
 */
export function computeLuckAdjustedDropWeights(drops, luckMultiplier = 1) {
  if (!Array.isArray(drops) || drops.length === 0) return [];
  const mult = Math.max(1, Number(luckMultiplier) || 1);
  if (drops.length === 1 || mult <= 1.0001) {
    const total = drops.reduce((s, d) => s + Math.max(0, Number(d.rate) || 0), 0) || 1;
    return drops.map((d) => Math.max(0, Number(d.rate) || 0) / total);
  }

  // Sort indices by base rate descending so index 0 is the most common item
  const indexed = drops.map((d, idx) => ({ idx, rate: Math.max(0, Number(d.rate) || 0) }));
  const maxRate = Math.max(...indexed.map((e) => e.rate));
  // Smooth bonus: rare items scale directly with luckMultiplier, with a gentle extra curve
  const boostStrength = mult - 1;
  const adjusted = indexed.map((e) => {
    if (e.rate <= 0) return 0;
    if (e.rate < maxRate * 0.999) {
      // Scale up rare drops (capped cleanly so tiny 0.01% stays balanced)
      const rarityFactor = 1 + boostStrength * (e.rate < 0.05 ? 3 : e.rate < 0.2 ? 2 : 1.35);
      return e.rate * rarityFactor;
    }
    return e.rate;
  });

  const nonMaxSum = indexed.reduce((s, e, i) => (e.rate < maxRate * 0.999 ? s + adjusted[i] : s), 0);
  if (nonMaxSum > 0 && nonMaxSum < 0.995) {
    const maxIndices = indexed
      .map((e, i) => (e.rate >= maxRate * 0.999 ? i : -1))
      .filter((i) => i >= 0);
    const remaining = Math.max(0.005, 1 - nonMaxSum);
    const perMax = remaining / Math.max(1, maxIndices.length);
    for (const i of maxIndices) {
      adjusted[i] = perMax;
    }
  }

  const finalTotal = adjusted.reduce((s, v) => s + v, 0) || 1;
  return adjusted.map((v) => v / finalTotal);
}

/**
 * Mini Luck Boost drop adjustment:
 * Per the user's specification, higher base-rate (lower rarity) entries are boosted
 * and lower base-rate (higher rarity) entries are reduced smoothly while summing to 1.
 */
export function computeMiniLuckBoostedDropWeights(drops, miniLuckMult = 1, upgradeLuckMult = 1) {
  if (!Array.isArray(drops) || drops.length === 0) return [];
  const baseWeights = computeLuckAdjustedDropWeights(drops, upgradeLuckMult);
  const mult = Math.max(1, Number(miniLuckMult) || 1);
  if (drops.length <= 1 || mult <= 1.0001) {
    return baseWeights;
  }

  const maxRate = Math.max(...baseWeights.map((w) => Math.max(0, Number(w) || 0)));
  if (maxRate <= 0) return baseWeights;

  const adjusted = baseWeights.map((rawW) => {
    const w = Math.max(0, Number(rawW) || 0);
    if (w <= 0) return 0;
    if (w >= maxRate * 0.999) {
      // Lower rarity (most common) rises smoothly with miniLuckMult
      return w * (1 + (mult - 1) * 0.5);
    }
    // Higher rarity (lower base rate) drops smoothly with miniLuckMult
    const rarityExponent = w < 0.05 ? 1.0 : w < 0.2 ? 0.7 : 0.4;
    return w / Math.pow(mult, rarityExponent);
  });

  const finalTotal = adjusted.reduce((s, v) => s + v, 0) || 1;
  return adjusted.map((v) => v / finalTotal);
}

export function rollBonusCrates(purchasedQty, luckyUnlocked = false, rng = Math.random) {
  const qty = Math.max(0, Math.floor(Number(purchasedQty) || 0));
  if (!luckyUnlocked || qty <= 0) return 0;
  let bonus = 0;
  for (let i = 0; i < qty; i += 1) {
    const roll = typeof rng === 'function' ? rng() : Math.random();
    if (roll < CRATE_LUCKY_BONUS_CHANCE) {
      bonus += 1;
    }
  }
  return bonus;
}
