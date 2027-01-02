import test from 'node:test';
import assert from 'node:assert/strict';

import { BALL_CATALOG, getCrateSvg } from '../assets/ballImages.js';
import {
  NEWYEAR_CRATE_ID,
  NEWYEAR_CRATE_PRICE,
  NEWYEAR_CRATE_DROPS,
  purchaseNewYearCrate,
  openNewYearCrates,
} from '../lib/christmasEventHelpers.js';
import {
  shouldTriggerMochiWrap,
  applyMochiWrapStun,
  shouldTriggerKakizome,
  applyKakizomeBlind,
  clearKakizomeBlindFromSource,
  consumeKakizomeBlindCheck,
  shouldTriggerShrineShield,
  applyShrineTeamShield,
  getOtoshidamaCoinMult,
  incrementOtoshidamaCoinMult,
  getOsechiTier,
  getOsechiEffectiveAtk,
  shouldTriggerOsechiTopBurst,
  applyOsechiTopSelfDamage,
  tryApplyOsechiMiddleShield,
  tryTriggerOsechiBottomWaBurst,
  tryTriggerOsechiBottomAbsorbHeal,
  shouldTriggerHatsuhinodeSunrise,
  getHatsuhinodeAoeMult,
  applyHatsuhinodeDeathBuff,
  tickHatsuhinodeBuffHeal,
} from '../lib/ballCombatHelpers.js';

test('New Year crate drop table sums to 100% and all 6 balls match spec', () => {
  const sum = NEWYEAR_CRATE_DROPS.reduce((acc, d) => acc + d.rate, 0);
  assert.ok(Math.abs(sum - 1.0) < 1e-9, `Expected drop rate sum 1.0, got ${sum}`);
  assert.equal(NEWYEAR_CRATE_PRICE, 100);
  assert.ok(getCrateSvg(NEWYEAR_CRATE_ID).includes('<svg'));

  const expected = {
    mochi_ball: { rarity: 'uncommon', hp: 15, atk: 1.3 },
    kakizome_ball: { rarity: 'rare', hp: 18, atk: 1.7 },
    shrine_ball: { rarity: 'super_rare', hp: 25, atk: 2 },
    otoshidama_ball: { rarity: 'legend', hp: 50, atk: 0 },
    osechi_ball: { rarity: 'mythic', hp: 60, atk: 4 },
    hatsuhinode_ball: { rarity: 'unique', hp: 65, atk: 4 },
  };

  for (const [id, spec] of Object.entries(expected)) {
    const ball = BALL_CATALOG[id];
    assert.ok(ball, `Missing ball ${id}`);
    assert.equal(ball.rarity, spec.rarity, `${id} rarity mismatch`);
    assert.equal(ball.hp, spec.hp, `${id} hp mismatch`);
    assert.equal(ball.atk, spec.atk, `${id} atk mismatch`);
    assert.ok(ball.svg && ball.svg.includes('<svg'), `${id} missing SVG`);
  }
});

test('purchaseNewYearCrate supports 1 / 10 / 100 and rejects insufficient pochibukuro', () => {
  const empty = { pochibukuro: 99, crates: {} };
  const fail = purchaseNewYearCrate(empty, 1);
  assert.equal(fail.ok, false);

  const rich = { pochibukuro: 12000, crates: {} };
  const buy1 = purchaseNewYearCrate(rich, 1);
  assert.equal(buy1.ok, true);
  assert.equal(buy1.pochibukuro, 11900);
  assert.equal(buy1.crates[NEWYEAR_CRATE_ID], 1);

  const buy10 = purchaseNewYearCrate({ pochibukuro: buy1.pochibukuro, crates: buy1.crates }, 10);
  assert.equal(buy10.ok, true);
  assert.equal(buy10.pochibukuro, 10900);
  assert.equal(buy10.crates[NEWYEAR_CRATE_ID], 11);

  const buy100 = purchaseNewYearCrate({ pochibukuro: buy10.pochibukuro, crates: buy10.crates }, 100);
  assert.equal(buy100.ok, true);
  assert.equal(buy100.pochibukuro, 900);
  assert.equal(buy100.crates[NEWYEAR_CRATE_ID], 111);
});

test('openNewYearCrates deterministically maps all 6 rate brackets', () => {
  const rolls = [0.0, 0.75, 0.95, 0.99, 0.999, 0.99995];
  let idx = 0;
  const rng = () => rolls[idx++];
  const profile = {
    ownedBalls: ['basic_ball'],
    ballCounts: { basic_ball: 1 },
    ballLevels: { basic_ball: 1 },
    crates: { [NEWYEAR_CRATE_ID]: 6 },
  };
  const res = openNewYearCrates(profile, 6, rng);
  assert.equal(res.ok, true);
  assert.deepEqual(res.pulledBallIds, [
    'mochi_ball',
    'kakizome_ball',
    'shrine_ball',
    'otoshidama_ball',
    'osechi_ball',
    'hatsuhinode_ball',
  ]);
  assert.equal(res.nextProfile.crates[NEWYEAR_CRATE_ID], 0);
});

test('Mochi & Kakizome combat helpers trigger, blind every 3rd hit, and clear on death', () => {
  const mochi = { uid: 'm1', ballId: 'mochi_ball', turnCounter: 4, dead: false };
  const target = { uid: 'e1', ballId: 'basic_ball', stunTurns: 0, dead: false };
  assert.equal(shouldTriggerMochiWrap(mochi), true);
  assert.equal(shouldTriggerMochiWrap({ ...mochi, turnCounter: 3 }), false);
  const wrapRes = applyMochiWrapStun(target);
  assert.equal(wrapRes.applied, true);
  assert.equal(target.stunTurns, 1);

  const kaki = { uid: 'k1', ballId: 'kakizome_ball', turnCounter: 4, dead: false };
  assert.equal(shouldTriggerKakizome(kaki), true);
  applyKakizomeBlind(target, kaki.uid);
  assert.equal(consumeKakizomeBlindCheck(target).missed, false);
  assert.equal(consumeKakizomeBlindCheck(target).missed, false);
  assert.equal(consumeKakizomeBlindCheck(target).missed, true);

  const cleared = clearKakizomeBlindFromSource([target], kaki.uid);
  assert.deepEqual(cleared, ['e1']);
  assert.equal(consumeKakizomeBlindCheck(target).blinded, false);
});

test('Shrine & Otoshidama helpers enforce caps (shield 20, coin mult 3.0)', () => {
  const shrine = { uid: 's1', ballId: 'shrine_ball', turnCounter: 3, atk: 2, dead: false };
  const ally = { uid: 'a1', ballId: 'basic_ball', shieldHp: 19, dead: false };
  assert.equal(shouldTriggerShrineShield(shrine), true);
  const shRes = applyShrineTeamShield(shrine, [shrine, ally]);
  assert.equal(shRes.amount, 3);
  assert.equal(shrine.shieldHp, 3);
  assert.equal(ally.shieldHp, 20);

  const state = { otoshidamaCoinMult: 1.0 };
  assert.equal(getOtoshidamaCoinMult(state), 1.0);
  incrementOtoshidamaCoinMult(state);
  assert.equal(getOtoshidamaCoinMult(state), 1.1);
  for (let i = 0; i < 30; i += 1) {
    incrementOtoshidamaCoinMult(state);
  }
  assert.equal(getOtoshidamaCoinMult(state), 3.0);
});

test('Osechi 3-tier helpers enforce ATK, self-damage, shield cap, Wa burst, and heal', () => {
  const osechi = {
    uid: 'o1',
    ballId: 'osechi_ball',
    hp: 60,
    maxHp: 60,
    atk: 4,
    baseAtk: 4,
    shieldHp: 0,
    turnCounter: 4,
    osechiWaUsed: false,
    dead: false,
  };
  assert.equal(getOsechiTier(osechi), 1);
  assert.equal(getOsechiEffectiveAtk(osechi), 4);
  assert.equal(shouldTriggerOsechiTopBurst(osechi), true);
  const selfRes = applyOsechiTopSelfDamage(osechi);
  assert.equal(selfRes.selfDmg, 9);
  assert.equal(osechi.hp, 51);

  osechi.hp = 35;
  assert.equal(getOsechiTier(osechi), 2);
  assert.equal(getOsechiEffectiveAtk(osechi), 3);
  const midRes = tryApplyOsechiMiddleShield(osechi);
  assert.equal(midRes.gained, 15);
  osechi.shieldHp = 115;
  const midCapRes = tryApplyOsechiMiddleShield(osechi);
  assert.equal(midCapRes.shieldHp, 120);

  osechi.hp = 20;
  osechi.turnCounter = 7;
  assert.equal(getOsechiTier(osechi), 3);
  assert.equal(getOsechiEffectiveAtk(osechi), 3.5);
  const waRes = tryTriggerOsechiBottomWaBurst(osechi);
  assert.equal(waRes.triggered, true);
  assert.equal(waRes.atkMult, 2.5);
  assert.equal(waRes.healed, 15);
  assert.equal(tryTriggerOsechiBottomWaBurst(osechi).triggered, false);

  osechi.hp = 10;
  const healRes = tryTriggerOsechiBottomAbsorbHeal(osechi);
  assert.equal(healRes.triggered, true);
  assert.equal(healRes.healed, 9);
});

test('Hatsuhinode AoE multipliers, death buff x1.25 maxHp, and 10-turn heal work accurately', () => {
  const hh = { uid: 'h1', ballId: 'hatsuhinode_ball', turnCounter: 5, maxHp: 65, hp: 0, dead: true };
  assert.equal(shouldTriggerHatsuhinodeSunrise({ ...hh, dead: false }), true);
  assert.equal(getHatsuhinodeAoeMult(0), 1.5);
  assert.equal(getHatsuhinodeAoeMult(1), 0.8);
  assert.equal(getHatsuhinodeAoeMult(2), 0.5);
  assert.equal(getHatsuhinodeAoeMult(3), 0.25);
  assert.equal(getHatsuhinodeAoeMult(8), 0.25);

  const ally = { uid: 'a1', ballId: 'basic_ball', maxHp: 40, hp: 20, dead: false };
  const buffRes = applyHatsuhinodeDeathBuff(hh, [hh, ally]);
  assert.equal(buffRes.triggered, true);
  assert.equal(ally.maxHp, 50);
  assert.equal(ally.hp, 30);
  assert.equal(ally.hatsuhinodeBuff, true);

  for (let t = 1; t < 10; t += 1) {
    assert.equal(tickHatsuhinodeBuffHeal(ally).healed, 0);
  }
  assert.equal(tickHatsuhinodeBuffHeal(ally).healed, 5);
  assert.equal(ally.hp, 35);
});
