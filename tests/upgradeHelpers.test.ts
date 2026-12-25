import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UPGRADE_DEFS,
  awardPlayerXp,
  computeLuckAdjustedDropWeights,
  computeVsBattleXp,
  createDefaultUpgrades,
  formatUpgradeEffect,
  getCoinUpgradeMultiplier,
  getEnemySlotScalingMultiplier,
  getLuckMultiplier,
  getMaxBallLevel,
  getMaxEquippedSlots,
  getPlayerAtkMultiplier,
  getPlayerHpMultiplier,
  getPointUpgradeMultiplier,
  getUpgradeNextCost,
  getXpRequiredForNextLevel,
  hasCrateLucky,
  isUpgradeUnlocked,
  purchaseUpgrade,
  rollBonusCrates,
} from '../lib/upgradeHelpers.js';
import { computeScaledStatsForLevel } from '../lib/ballCombatHelpers.js';
import { purchaseFanbotCrate } from '../lib/christmasEventHelpers.js';
import {
  computeProfileProgressScore,
  isLikelyEmptyProfile,
} from '../lib/webKeyBackupHelpers.js';

test('XP curve doubles each level (1000, 2000, 4000) and awards 1 upgrade core per level-up', () => {
  assert.equal(getXpRequiredForNextLevel(1), 1000);
  assert.equal(getXpRequiredForNextLevel(2), 2000);
  assert.equal(getXpRequiredForNextLevel(3), 4000);
  assert.equal(getXpRequiredForNextLevel(4), 8000);

  // Exact single level-up
  const lv2 = awardPlayerXp({ playerLevel: 1, playerXp: 0, upgradeCores: 0 }, 1000);
  assert.equal(lv2.playerLevel, 2);
  assert.equal(lv2.playerXp, 0);
  assert.equal(lv2.levelsGained, 1);
  assert.equal(lv2.startLevel, 1);
  assert.equal(lv2.upgradeCores, 1);

  // Multi-level jump: 1000 + 2000 + 500 = 3500 -> Lv.3 with 500 XP and +2 cores
  const lv3 = awardPlayerXp({ playerLevel: 1, playerXp: 0, upgradeCores: 3 }, 3500);
  assert.equal(lv3.playerLevel, 3);
  assert.equal(lv3.playerXp, 500);
  assert.equal(lv3.levelsGained, 2);
  assert.equal(lv3.startLevel, 1);
  assert.equal(lv3.upgradeCores, 5);
});

test('computeVsBattleXp computes rarityValue * ballCount * 100 accurately', () => {
  const styles = {
    common: { tier: 0 },
    rare: { tier: 1 },
    super_rare: { tier: 2 },
    legend: { tier: 3 },
  };
  assert.equal(
    computeVsBattleXp([{ rarity: 'common' }, { rarity: 'common' }], styles),
    200
  );
  assert.equal(
    computeVsBattleXp([{ rarity: 'legend' }, { rarity: 'legend' }, { rarity: 'legend' }], styles),
    1200
  );
  // Summoned units ignored
  assert.equal(
    computeVsBattleXp([{ rarity: 'rare' }, { rarity: 'rare', isElfMinion: true }], styles),
    200
  );
});

test('Upgrade tree unlock prerequisites, costs, and max levels match spec', () => {
  const base = { upgradeCores: 200, upgrades: createDefaultUpgrades() };

  // Primary 4 branches unlocked initially; secondary 4 locked
  assert.equal(isUpgradeUnlocked(base, 'slot_add'), true);
  assert.equal(isUpgradeUnlocked(base, 'hp_boost'), true);
  assert.equal(isUpgradeUnlocked(base, 'luck_boost'), true);
  assert.equal(isUpgradeUnlocked(base, 'coin_boost'), true);
  assert.equal(isUpgradeUnlocked(base, 'level_cap'), false);
  assert.equal(isUpgradeUnlocked(base, 'atk_boost'), false);
  assert.equal(isUpgradeUnlocked(base, 'crate_lucky'), false);
  assert.equal(isUpgradeUnlocked(base, 'point_boost'), false);

  // Buying locked secondary node fails
  const lockedAttempt = purchaseUpgrade(base, 'level_cap');
  assert.equal(lockedAttempt.ok, false);

  // Right branch: slot_add costs [10, 50], unlocks level_cap (max 10, cost 15)
  assert.equal(getUpgradeNextCost({ slot_add: 0 }, 'slot_add'), 10);
  assert.equal(getUpgradeNextCost({ slot_add: 1 }, 'slot_add'), 50);
  assert.equal(getUpgradeNextCost({ slot_add: 2 }, 'slot_add'), null);
  const slot1 = purchaseUpgrade(base, 'slot_add');
  assert.equal(slot1.ok, true);
  assert.equal(slot1.upgradeCores, 190);
  assert.equal(getMaxEquippedSlots(slot1), 5);
  assert.equal(isUpgradeUnlocked(slot1, 'level_cap'), true);

  const slot2 = purchaseUpgrade(slot1, 'slot_add');
  assert.equal(slot2.ok, true);
  assert.equal(slot2.upgradeCores, 140);
  assert.equal(getMaxEquippedSlots(slot2), 6);
  assert.equal(purchaseUpgrade(slot2, 'slot_add').ok, false);

  // Enemy slot scaling: <=4 is 1.0, 5 is 1.1, 6 is 1.2
  assert.equal(getEnemySlotScalingMultiplier(4), 1);
  assert.equal(getEnemySlotScalingMultiplier(5), 1.1);
  assert.equal(getEnemySlotScalingMultiplier(6), 1.2);

  // level_cap raises max ball level up to 60 and computeScaledStatsForLevel supports maxLevel 60
  let p = { ...slot2 };
  for (let i = 0; i < 10; i++) {
    p = { ...p, upgradeCores: 999 };
    const r = purchaseUpgrade(p, 'level_cap');
    assert.equal(r.ok, true);
    p.upgrades = r.upgrades;
  }
  assert.equal(getMaxBallLevel(p), 60);
  const lv60 = computeScaledStatsForLevel(10, 1, 60, 60);
  assert.equal(lv60.level, 60);
  assert.equal(lv60.atk, 3); // 1 + 5*0.4 = 3.0
  // Default maxLevel remains 50 for backwards compatibility
  assert.equal(computeScaledStatsForLevel(10, 1, 60).level, 50);
});

test('HP/ATK/Coin/Point multipliers, luck balancing, and crate lucky bonus work accurately', () => {
  const maxed = {
    upgrades: {
      slot_add: 2,
      level_cap: 10,
      hp_boost: 10,
      atk_boost: 10,
      luck_boost: 20,
      crate_lucky: 1,
      coin_boost: 30,
      point_boost: 10,
    },
  };

  assert.ok(Math.abs(getPlayerHpMultiplier(maxed) - Math.pow(1.01, 10)) < 1e-9);
  assert.ok(Math.abs(getPlayerAtkMultiplier(maxed) - Math.pow(1.01, 10)) < 1e-9);
  assert.ok(Math.abs(getLuckMultiplier(maxed) - Math.pow(1.01, 20)) < 1e-9);
  assert.equal(hasCrateLucky(maxed), true);
  // Additive +0.02 per level: coin_boost 30 -> 1.60, point_boost 10 -> 1.20
  assert.equal(getCoinUpgradeMultiplier({ upgrades: { coin_boost: 1 } }), 1.02);
  assert.equal(getCoinUpgradeMultiplier({ upgrades: { coin_boost: 2 } }), 1.04);
  assert.equal(getCoinUpgradeMultiplier(maxed), 1.6);
  assert.equal(getPointUpgradeMultiplier({ upgrades: { point_boost: 1 } }), 1.02);
  assert.equal(getPointUpgradeMultiplier(maxed), 1.2);
  assert.equal(formatUpgradeEffect('coin_boost', 3), '×1.06');
  assert.equal(UPGRADE_DEFS.crate_lucky.maxLevel, 1);

  // Luck boosts rarer drops while keeping sum = 1
  const drops = [
    { ballId: 'common_a', rate: 0.85 },
    { ballId: 'rare_b', rate: 0.1499 },
    { ballId: 'ultra_c', rate: 0.0001 },
  ];
  const baseW = computeLuckAdjustedDropWeights(drops, 1);
  const luckyW = computeLuckAdjustedDropWeights(drops, getLuckMultiplier(maxed));
  const luckySum = luckyW.reduce((s, r) => s + r, 0);
  assert.ok(Math.abs(luckySum - 1) < 1e-9);
  assert.ok(luckyW[2] > baseW[2]);
  assert.ok(luckyW[0] < baseW[0]);

  // Crate lucky rolls 50% bonus crate per purchased crate
  assert.equal(rollBonusCrates(10, true, () => 0.1), 10);
  assert.equal(rollBonusCrates(10, true, () => 0.9), 0);
  assert.equal(rollBonusCrates(10, false, () => 0.1), 0);

  // purchaseFanbotCrate applies crate_lucky automatically from profile.upgrades
  const resLucky = purchaseFanbotCrate(
    { coins: 100000, crates: {}, upgrades: { luck_boost: 1, crate_lucky: 1 } },
    4,
    { rng: () => 0.2 }
  );
  assert.equal(resLucky.ok, true);
  assert.equal(resLucky.bonusCount, 4);
  assert.equal(resLucky.totalAdded, 8);
  assert.equal(resLucky.crates.fanbot_crate, 8);
  assert.ok(resLucky.message.includes('クレートラッキー +4個'));
});

test('webKeyBackupHelpers recognizes level, XP, cores, and upgrades as non-empty progress', () => {
  const fresh = { ownedBalls: ['sponge_ball'], coins: 0, playerLevel: 1, playerXp: 0, upgradeCores: 0, upgrades: {} };
  assert.equal(isLikelyEmptyProfile(fresh), true);
  const leveled = { ...fresh, playerLevel: 2, upgradeCores: 1 };
  assert.equal(isLikelyEmptyProfile(leveled), false);
  assert.ok(computeProfileProgressScore(leveled) > computeProfileProgressScore(fresh));
});
