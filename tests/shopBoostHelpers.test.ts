import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SCREEN_SCALE,
  MAX_SCREEN_SCALE,
  MIN_SCREEN_SCALE,
  SHOP_BOOST_ITEMS,
  activateBoostItem,
  applyCoinBoostMultiplier,
  clampScreenScale,
  formatBoostRemainingTime,
  normalizeActiveCoinBoost,
  normalizeBoostInventory,
  purchaseShopBoost,
  tickActiveCoinBoost,
} from '../lib/shopBoostHelpers.js';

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
  });
});
