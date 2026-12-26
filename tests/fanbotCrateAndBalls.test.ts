import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG, getCrateSvg } from '../assets/ballImages.js';
import {
  CRATE_SPECS,
  FANBOT_CRATE_DROPS,
  FANBOT_CRATE_ID,
  FANBOT_CRATE_PRICE,
  getOwnedEquipItemEntries,
  openFanbotCrates,
  purchaseFanbotCrate,
  rollCrateBallId,
} from '../lib/christmasEventHelpers.js';
import { SHOP_TABS } from '../lib/shopBoostHelpers.js';
import {
  FANBOT_DJ_BOOST_INTERVAL,
  FANBOT_DJ_BOOST_MULT,
  applyFanbotDjTeamBoost,
  computeFanbotTeamAuraMultipliers,
  getEffectiveUnitAtk,
  shouldTriggerFanbotDjBoost,
  syncFanbotTeamAuras,
} from '../lib/ballCombatHelpers.js';

test('SHOP_TABS includes crate tab and Fanbot Crate uses coins at 10,000 with exact drop rates', () => {
  assert.ok(SHOP_TABS.includes('crate'));
  const spec = CRATE_SPECS[FANBOT_CRATE_ID];
  assert.ok(spec);
  assert.equal(spec.name, 'ファンボットクレート');
  assert.equal(spec.currency, 'coins');
  assert.equal(spec.price, 10000);
  assert.equal(FANBOT_CRATE_PRICE, 10000);

  const sum = FANBOT_CRATE_DROPS.reduce((acc, d) => acc + d.rate, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
  assert.equal(rollCrateBallId(FANBOT_CRATE_ID, () => 0.0), 'radio_fanbot_ball');
  assert.equal(rollCrateBallId(FANBOT_CRATE_ID, () => 0.8499), 'radio_fanbot_ball');
  assert.equal(rollCrateBallId(FANBOT_CRATE_ID, () => 0.85), 'announcer_fanbot_ball');
  assert.equal(rollCrateBallId(FANBOT_CRATE_ID, () => 0.9994), 'announcer_fanbot_ball');
  assert.equal(rollCrateBallId(FANBOT_CRATE_ID, () => 0.9995), 'dj_fanbot_ball');
  assert.ok(getCrateSvg(FANBOT_CRATE_ID).includes('<svg'));
});

test('purchaseFanbotCrate deducts coins and openFanbotCrates grants Fanbot balls', () => {
  const poor = purchaseFanbotCrate({ coins: 9999, crates: {} }, 1);
  assert.equal(poor.ok, false);
  assert.equal(poor.reason, 'insufficient_coins');

  const bought = purchaseFanbotCrate({ coins: 25000, crates: {} }, 2);
  assert.equal(bought.ok, true);
  assert.equal(bought.currency, 'coins');
  assert.equal(bought.coins, 5000);
  assert.equal(bought.crates[FANBOT_CRATE_ID], 2);

  const equipEntries = getOwnedEquipItemEntries({ crates: bought.crates });
  const fanbotEntry = equipEntries.find((e) => e.id === FANBOT_CRATE_ID);
  assert.ok(fanbotEntry);
  assert.ok(fanbotEntry.badges.includes('ファンボット'));

  const opened = openFanbotCrates(
    { crates: bought.crates, ownedBalls: [], ballCounts: {}, ballLevels: {} },
    1,
    () => 0.99995
  );
  assert.equal(opened.ok, true);
  assert.deepEqual(opened.pulledBallIds, ['dj_fanbot_ball']);
  assert.equal(opened.nextProfile.ballCounts.dj_fanbot_ball, 1);
  assert.equal(opened.remainingCrates, 1);

  const bulkPoor = purchaseFanbotCrate({ coins: 999999, crates: {} }, 100);
  assert.equal(bulkPoor.ok, false);
  assert.equal(bulkPoor.reason, 'insufficient_coins');

  const bulk100 = purchaseFanbotCrate({ coins: 1200000, crates: { [FANBOT_CRATE_ID]: 3 } }, 100);
  assert.equal(bulk100.ok, true);
  assert.equal(bulk100.coins, 200000);
  assert.equal(bulk100.crates[FANBOT_CRATE_ID], 103);
  assert.equal(bulk100.count, 100);
  assert.equal(bulk100.cost, 1000000);
});

test('Fanbot balls have exact catalog stats and rarities', () => {
  assert.equal(BALL_CATALOG.radio_fanbot_ball.rarity, 'super_rare');
  assert.equal(BALL_CATALOG.radio_fanbot_ball.hp, 20);
  assert.equal(BALL_CATALOG.radio_fanbot_ball.atk, 1);

  assert.equal(BALL_CATALOG.announcer_fanbot_ball.rarity, 'legend');
  assert.equal(BALL_CATALOG.announcer_fanbot_ball.hp, 25);
  assert.equal(BALL_CATALOG.announcer_fanbot_ball.atk, 1.5);

  assert.equal(BALL_CATALOG.dj_fanbot_ball.rarity, 'unique');
  assert.equal(BALL_CATALOG.dj_fanbot_ball.hp, 40);
  assert.equal(BALL_CATALOG.dj_fanbot_ball.atk, 2);
});

test('Fanbot passive team auras apply while alive, do not double-apply, and revert on death', () => {
  const ally = { uid: 'p_0', ballId: 'sponge_ball', hp: 10, maxHp: 10, atk: 10, dead: false };
  const radio = { uid: 'p_1', ballId: 'radio_fanbot_ball', hp: 20, maxHp: 20, atk: 1, dead: false };
  const announcer = { uid: 'p_2', ballId: 'announcer_fanbot_ball', hp: 25, maxHp: 25, atk: 1.5, dead: false };
  const dj = { uid: 'p_3', ballId: 'dj_fanbot_ball', hp: 40, maxHp: 40, atk: 2, dead: false, fanbotTurnCounter: 0 };
  const team = [ally, radio, announcer, dj];

  const aura = computeFanbotTeamAuraMultipliers(team);
  assert.ok(Math.abs(aura.atkMult - 1.2 * 1.15 * 1.4) < 0.001);
  assert.ok(Math.abs(aura.hpMult - 1.15 * 1.4) < 0.001);

  syncFanbotTeamAuras(team);
  const boostedMax = ally.maxHp;
  assert.ok(Math.abs(boostedMax - 16.1) < 0.05);
  assert.ok(Math.abs(getEffectiveUnitAtk(ally) - 10 * 1.2 * 1.15 * 1.4) < 0.05);

  // Idempotent on repeat sync
  syncFanbotTeamAuras(team);
  assert.equal(ally.maxHp, boostedMax);

  // DJ Fanbot 4T boost works even from bench
  dj.fanbotTurnCounter = 3;
  assert.equal(shouldTriggerFanbotDjBoost(dj), false);
  dj.fanbotTurnCounter = FANBOT_DJ_BOOST_INTERVAL;
  assert.equal(shouldTriggerFanbotDjBoost(dj), true);
  const boostRes = applyFanbotDjTeamBoost(dj, team);
  assert.equal(boostRes.applied, true);
  assert.equal(boostRes.multiplier, FANBOT_DJ_BOOST_MULT);
  assert.ok(ally.fanbotDjBoostTurns > 0);
  assert.ok(Math.abs(getEffectiveUnitAtk(ally) - 10 * 1.2 * 1.15 * 1.4 * 1.8) < 0.1);

  // When radio dies, aura immediately drops radio's 1.2x ATK boost
  radio.dead = true;
  syncFanbotTeamAuras(team);
  assert.ok(Math.abs(ally.fanbotAtkMult - 1.15 * 1.4) < 0.001);

  // When announcer and dj die, ally maxHp reverts back to base 10
  announcer.dead = true;
  dj.dead = true;
  syncFanbotTeamAuras(team);
  assert.equal(ally.fanbotAtkMult, 1);
  assert.ok(Math.abs(ally.maxHp - 10) < 0.05);
});

test('syncFanbotTeamAuras guards against NaN, zero HP, and invalid prior multipliers', () => {
  const damaged = {
    uid: 'p_0',
    ballId: 'sponge_ball',
    hp: 0.2,
    maxHp: 10,
    atk: 2,
    dead: false,
    fanbotAtkMult: Number.NaN,
    fanbotAppliedHpMult: Number.NaN,
  };
  const announcer = {
    uid: 'p_1',
    ballId: 'announcer_fanbot_ball',
    hp: 25,
    maxHp: 25,
    atk: 1.5,
    dead: false,
  };
  const team = [damaged, announcer];
  syncFanbotTeamAuras(team);
  assert.ok(Number.isFinite(damaged.maxHp) && damaged.maxHp > 0);
  assert.ok(Number.isFinite(damaged.hp) && damaged.hp > 0);
  assert.ok(Number.isFinite(damaged.fanbotAtkMult) && damaged.fanbotAtkMult >= 1);
  assert.ok(Number.isFinite(damaged.fanbotAppliedHpMult) && damaged.fanbotAppliedHpMult >= 1);

  announcer.dead = true;
  syncFanbotTeamAuras(team);
  assert.ok(Number.isFinite(damaged.hp) && damaged.hp >= 0.01);
  assert.ok(Number.isFinite(damaged.maxHp) && damaged.maxHp >= 1);
});
