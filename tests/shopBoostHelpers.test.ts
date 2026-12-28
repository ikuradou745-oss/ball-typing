import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BG_THEMES,
  DEFAULT_BG_THEME,
  DEFAULT_SCREEN_SCALE,
  DRAGON_GLIDER_BALL_ID,
  DRAGON_GLIDER_BALL_PRICE,
  MAX_SCREEN_SCALE,
  MIN_SCREEN_SCALE,
  SHOP_BALL_ITEMS,
  SHOP_BALL_LIST,
  SHOP_BOOST_ITEMS,
  activateBoostItem,
  activateLuckBoostItem,
  applyCoinBoostMultiplier,
  clampScreenScale,
  consumeLuckBoostCharges,
  formatBoostRemainingTime,
  normalizeActiveCoinBoost,
  normalizeActiveLuckBoost,
  normalizeBgTheme,
  normalizeBoostInventory,
  purchaseShopBall,
  purchaseShopBoost,
  sanitizeOperatorClonedBalls,
  tickActiveCoinBoost,
} from '../lib/shopBoostHelpers.js';
import { FANBOT_CRATE_DROPS, FANBOT_CRATE_ID, openCratesById } from '../lib/christmasEventHelpers.js';
import { computeMiniLuckBoostedDropWeights } from '../lib/upgradeHelpers.js';

test('clampScreenScale constrains values between 30 and 100 with default 100', () => {
  assert.equal(DEFAULT_SCREEN_SCALE, 100);
  assert.equal(MIN_SCREEN_SCALE, 30);
  assert.equal(MAX_SCREEN_SCALE, 100);
  assert.equal(clampScreenScale(undefined), 100);
  assert.equal(clampScreenScale(10), 30);
  assert.equal(clampScreenScale(30), 30);
  assert.equal(clampScreenScale(65.4), 65);
  assert.equal(clampScreenScale(120), 100);
});

test('purchaseShopBoost validates coins and deducts exact prices for mini (2500) and normal (7500)', () => {
  const poor = purchaseShopBoost({ coins: 2000, boostInventory: {} }, 'mini_coin_boost');
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, 'insufficient_coins');

  const buyMini = purchaseShopBoost({ coins: 2500, boostInventory: {} }, 'mini_coin_boost');
  assert.equal(buyMini.ok, true);
  assert.equal(buyMini.coins, 0);
  assert.equal(buyMini.boostInventory.mini_coin_boost, 1);

  const buyNormal = purchaseShopBoost({ coins: 10000, boostInventory: buyMini.boostInventory }, 'normal_coin_boost');
  assert.equal(buyNormal.ok, true);
  assert.equal(buyNormal.coins, 2500);
  assert.equal(buyNormal.boostInventory.mini_coin_boost, 1);
  assert.equal(buyNormal.boostInventory.normal_coin_boost, 1);
});

test('activateBoostItem starts mini (10m x1.5) and normal (30m x2) boosts, stacks same type, and prevents mixing active types', () => {
  const noItem = activateBoostItem({ boostInventory: {} }, 'mini_coin_boost');
  assert.equal(noItem.ok, false);
  assert.equal(noItem.reason, 'not_owned');

  const startMini = activateBoostItem(
    { boostInventory: { mini_coin_boost: 2, normal_coin_boost: 1 }, activeCoinBoost: null },
    'mini_coin_boost'
  );
  assert.equal(startMini.ok, true);
  assert.equal(startMini.boostInventory.mini_coin_boost, 1);
  assert.equal(startMini.activeCoinBoost.multiplier, 1.5);
  assert.equal(startMini.activeCoinBoost.remainingMs, SHOP_BOOST_ITEMS.mini_coin_boost.durationMs);

  // Stacking same boost extends duration
  const extendMini = activateBoostItem(
    { boostInventory: startMini.boostInventory, activeCoinBoost: startMini.activeCoinBoost },
    'mini_coin_boost'
  );
  assert.equal(extendMini.ok, true);
  assert.equal(extendMini.extended, true);
  assert.equal(extendMini.boostInventory.mini_coin_boost, 0);
  assert.equal(extendMini.activeCoinBoost.remainingMs, 20 * 60 * 1000);

  // Different boost blocked while active
  const blockedNormal = activateBoostItem(
    { boostInventory: { mini_coin_boost: 0, normal_coin_boost: 1 }, activeCoinBoost: startMini.activeCoinBoost },
    'normal_coin_boost'
  );
  assert.equal(blockedNormal.ok, false);
  assert.equal(blockedNormal.reason, 'different_boost_active');

  const startNormal = activateBoostItem(
    { boostInventory: { normal_coin_boost: 1 }, activeCoinBoost: null },
    'normal_coin_boost'
  );
  assert.equal(startNormal.ok, true);
  assert.equal(startNormal.activeCoinBoost.multiplier, 2);
  assert.equal(startNormal.activeCoinBoost.remainingMs, 30 * 60 * 1000);
});

test('tickActiveCoinBoost only elapses during active match and expires cleanly at 0', () => {
  const boost = normalizeActiveCoinBoost({ id: 'mini_coin_boost', remainingMs: 5000 });
  const paused = tickActiveCoinBoost(boost, 3000, false);
  assert.equal(paused.changed, false);
  assert.equal(paused.activeCoinBoost.remainingMs, 5000);

  const running = tickActiveCoinBoost(boost, 3000, true);
  assert.equal(running.changed, true);
  assert.equal(running.expired, false);
  assert.equal(running.activeCoinBoost.remainingMs, 2000);

  const expired = tickActiveCoinBoost(running.activeCoinBoost, 2500, true);
  assert.equal(expired.changed, true);
  assert.equal(expired.expired, true);
  assert.equal(expired.activeCoinBoost, null);
});

test('applyCoinBoostMultiplier multiplies coins by 1.5x or 2x and formatBoostRemainingTime formats MM:SS', () => {
  const mini = normalizeActiveCoinBoost({ id: 'mini_coin_boost', remainingMs: 600000 });
  const normal = normalizeActiveCoinBoost({ id: 'normal_coin_boost', remainingMs: 1800000 });

  assert.deepEqual(applyCoinBoostMultiplier(100, null), {
    baseCoins: 100,
    totalCoins: 100,
    bonusCoins: 0,
    multiplier: 1,
  });
  assert.deepEqual(applyCoinBoostMultiplier(100, mini), {
    baseCoins: 100,
    totalCoins: 150,
    bonusCoins: 50,
    multiplier: 1.5,
  });
  assert.deepEqual(applyCoinBoostMultiplier(300, normal), {
    baseCoins: 300,
    totalCoins: 600,
    bonusCoins: 300,
    multiplier: 2,
  });

  assert.equal(formatBoostRemainingTime(10 * 60 * 1000), '10:00');
  assert.equal(formatBoostRemainingTime(30 * 60 * 1000), '30:00');
  assert.equal(formatBoostRemainingTime(65100), '01:06');
  assert.equal(formatBoostRemainingTime(0), '00:00');
  assert.deepEqual(normalizeBoostInventory({ mini_coin_boost: -3, normal_coin_boost: 2.9 }), {
    mini_coin_boost: 0,
    normal_coin_boost: 2,
    mini_luck_boost: 0,
    normal_present_boost: 0,
  });
});

test('normalizeBgTheme is classic-only', () => {
  assert.deepEqual(BG_THEMES, ['classic']);
  assert.equal(DEFAULT_BG_THEME, 'classic');
  assert.equal(normalizeBgTheme(undefined), 'classic');
  assert.equal(normalizeBgTheme('classic'), 'classic');
  assert.equal(normalizeBgTheme('christmas'), 'classic');
  assert.equal(normalizeBgTheme('unknown'), 'classic');
});

test('mini_luck_boost purchases for 5000, stacks 10 crates at 1.5x per stack, raises common & lowers rare odds, and consumes on crate open', () => {
  const poor = purchaseShopBoost({ coins: 4999, boostInventory: {} }, 'mini_luck_boost');
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, 'insufficient_coins');

  const bought = purchaseShopBoost({ coins: 12000, boostInventory: {} }, 'mini_luck_boost');
  assert.equal(bought.ok, true);
  assert.equal(bought.coins, 7000);
  assert.equal(bought.boostInventory.mini_luck_boost, 1);

  const bought2 = purchaseShopBoost(
    { coins: bought.coins, boostInventory: bought.boostInventory },
    'mini_luck_boost'
  );
  assert.equal(bought2.ok, true);
  assert.equal(bought2.coins, 2000);
  assert.equal(bought2.boostInventory.mini_luck_boost, 2);

  const act1 = activateLuckBoostItem(
    { boostInventory: bought2.boostInventory, activeLuckBoost: null },
    'mini_luck_boost'
  );
  assert.equal(act1.ok, true);
  assert.equal(act1.activeLuckBoost.remainingCrates, 10);
  assert.equal(act1.activeLuckBoost.multiplier, 1.5);
  assert.equal(act1.activeLuckBoost.stacks, 1);

  const act2 = activateBoostItem(
    { boostInventory: act1.boostInventory, activeLuckBoost: act1.activeLuckBoost },
    'mini_luck_boost'
  );
  assert.equal(act2.ok, true);
  assert.equal(act2.extended, true);
  assert.equal(act2.activeLuckBoost.remainingCrates, 20);
  assert.equal(act2.activeLuckBoost.multiplier, 2.25);
  assert.equal(act2.activeLuckBoost.stacks, 2);

  const boostedWeights = computeMiniLuckBoostedDropWeights(FANBOT_CRATE_DROPS, 1.5, 1);
  const weightSum = boostedWeights.reduce((acc, w) => acc + w, 0);
  assert.ok(Math.abs(weightSum - 1) < 1e-9);
  assert.ok(boostedWeights[0] > FANBOT_CRATE_DROPS[0].rate, 'common (low rarity) odds should increase');
  assert.ok(boostedWeights[1] < FANBOT_CRATE_DROPS[1].rate, 'mid rarity odds should decrease');
  assert.ok(boostedWeights[2] < FANBOT_CRATE_DROPS[2].rate, 'high rarity odds should decrease');

  const opened = openCratesById(
    {
      crates: { [FANBOT_CRATE_ID]: 3 },
      ownedBalls: [],
      ballCounts: {},
      ballLevels: {},
      activeLuckBoost: normalizeActiveLuckBoost({
        id: 'mini_luck_boost',
        remainingCrates: 2,
        stacks: 1,
      }),
    },
    FANBOT_CRATE_ID,
    3,
    () => 0.1
  );
  assert.equal(opened.ok, true);
  assert.equal(opened.miniLuckUsedCount, 2);
  assert.equal(opened.nextProfile.activeLuckBoost, null);
  assert.equal(consumeLuckBoostCharges({ id: 'mini_luck_boost', remainingCrates: 10, stacks: 1 }, 4).remainingCrates, 6);
});

test('sanitizeOperatorClonedBalls removes cloned balls only for non-operators and restores fallback ball', () => {
  const sampleProfile = {
    ownedBalls: ['sponge_ball__clone', 'spike_ball'],
    equippedBalls: ['sponge_ball__clone'],
    ballCounts: { sponge_ball__clone: 3, spike_ball: 1 },
    ballLevels: { sponge_ball__clone: 5, spike_ball: 2 },
  };

  const kept = sanitizeOperatorClonedBalls(sampleProfile, { isOperator: true });
  assert.equal(kept.changed, false);
  assert.equal(kept.removedCount, 0);
  assert.deepEqual(kept.profile.ownedBalls, ['sponge_ball__clone', 'spike_ball']);

  const cleaned = sanitizeOperatorClonedBalls(sampleProfile, { isOperator: false });
  assert.equal(cleaned.changed, true);
  assert.equal(cleaned.removedCount, 3);
  assert.deepEqual(cleaned.profile.ownedBalls, ['spike_ball']);
  assert.deepEqual(cleaned.profile.equippedBalls, ['spike_ball']);
  assert.deepEqual(cleaned.profile.ballCounts, { spike_ball: 1 });
  assert.deepEqual(cleaned.profile.ballLevels, { spike_ball: 2 });

  const onlyClones = {
    ownedBalls: ['iron_ball__clone'],
    equippedBalls: ['iron_ball__clone'],
    ballCounts: { iron_ball__clone: 1 },
    ballLevels: { iron_ball__clone: 1 },
  };
  const fallback = sanitizeOperatorClonedBalls(onlyClones, { isOperator: false });
  assert.equal(fallback.changed, true);
  assert.equal(fallback.removedCount, 1);
  assert.deepEqual(fallback.profile.ownedBalls, ['sponge_ball']);
  assert.deepEqual(fallback.profile.equippedBalls, ['sponge_ball']);
  assert.equal(fallback.profile.ballCounts.sponge_ball, 1);
});

test('activateBoostItem and activateLuckBoostItem support 10x and 100x bulk activation', () => {
  const shortLuck = activateLuckBoostItem(
    { boostInventory: { mini_luck_boost: 5 }, activeLuckBoost: null },
    'mini_luck_boost',
    10
  );
  assert.equal(shortLuck.ok, false);

  const luck10 = activateLuckBoostItem(
    { boostInventory: { mini_luck_boost: 120 }, activeLuckBoost: null },
    'mini_luck_boost',
    10
  );
  assert.equal(luck10.ok, true);
  assert.equal(luck10.usedCount, 10);
  assert.equal(luck10.boostInventory.mini_luck_boost, 110);
  assert.equal(luck10.activeLuckBoost.remainingCrates, 100);
  assert.equal(luck10.activeLuckBoost.stacks, 10);

  const luck100 = activateLuckBoostItem(
    { boostInventory: luck10.boostInventory, activeLuckBoost: luck10.activeLuckBoost },
    'mini_luck_boost',
    100
  );
  assert.equal(luck100.ok, true);
  assert.equal(luck100.usedCount, 100);
  assert.equal(luck100.boostInventory.mini_luck_boost, 10);
  assert.equal(luck100.activeLuckBoost.remainingCrates, 1100);
  assert.equal(luck100.activeLuckBoost.multiplier, 10);

  const coin10 = activateBoostItem(
    { boostInventory: { mini_coin_boost: 15 }, activeCoinBoost: null },
    'mini_coin_boost',
    10
  );
  assert.equal(coin10.ok, true);
  assert.equal(coin10.usedCount, 10);
  assert.equal(coin10.boostInventory.mini_coin_boost, 5);
  assert.equal(coin10.activeCoinBoost.remainingMs, SHOP_BOOST_ITEMS.mini_coin_boost.durationMs * 10);
});

test('purchaseShopBall sells dragon_glider_ball for 500000 coins with SASUKE tag and stacks copies', () => {
  assert.equal(DRAGON_GLIDER_BALL_ID, 'dragon_glider_ball');
  assert.equal(DRAGON_GLIDER_BALL_PRICE, 500000);
  assert.equal(SHOP_BALL_LIST.length >= 1, true);
  assert.ok(SHOP_BALL_ITEMS.dragon_glider_ball.tags.includes('SASUKE'));
  assert.equal(SHOP_BALL_ITEMS.dragon_glider_ball.rarity, 'super_rare');

  const poor = purchaseShopBall(
    { coins: 499999, ownedBalls: ['sponge_ball'], ballCounts: { sponge_ball: 1 }, ballLevels: { sponge_ball: 1 } },
    'dragon_glider_ball'
  );
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, 'insufficient_coins');

  const first = purchaseShopBall(
    { coins: 1200000, ownedBalls: ['sponge_ball'], ballCounts: { sponge_ball: 1 }, ballLevels: { sponge_ball: 1 } },
    'dragon_glider_ball'
  );
  assert.equal(first.ok, true);
  assert.equal(first.coins, 700000);
  assert.equal(first.ownedBalls.includes('dragon_glider_ball'), true);
  assert.equal(first.ballCounts.dragon_glider_ball, 1);
  assert.equal(first.ballLevels.dragon_glider_ball, 1);

  const second = purchaseShopBall(first.nextProfile, 'dragon_glider_ball');
  assert.equal(second.ok, true);
  assert.equal(second.coins, 200000);
  assert.equal(second.ballCounts.dragon_glider_ball, 2);
});
