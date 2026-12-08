import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applySwallowToUnit,
  computeScaledStatsForLevel,
  findFrontAttacker,
  findFrontTarget,
  getEffectiveUnitAtk,
  shouldTriggerTitanEat,
  tickEatenUnitsInTeam,
} from '../lib/ballCombatHelpers.js';

test('computeScaledStatsForLevel increases HP by 1.85% per level and ATK by 40% every 10 levels', () => {
  assert.deepEqual(computeScaledStatsForLevel(10, 1, 1), { level: 1, hp: 10, atk: 1 });
  // Level 2: HP = 10 * 1.0185 = 10.184999999999999 -> rounded 10.18, ATK = 1
  const lv2 = computeScaledStatsForLevel(10, 1, 2);
  assert.equal(lv2.hp, 10.18);
  assert.equal(lv2.atk, 1);

  // Level 11 (10 level ups): ATK * 1.4
  const lv11 = computeScaledStatsForLevel(10, 1, 11);
  assert.equal(lv11.atk, 1.4);

  // Level 50 (max clamped even if input > 50): 49 HP steps, 4 ATK steps (x2.6)
  const lv55 = computeScaledStatsForLevel(10, 1, 55);
  assert.equal(lv55.level, 50);
  assert.equal(lv55.atk, 2.6);
});

test('Titan Drill swallow triggers every 5th attack, halves eaten ATK, deals digest damage, and shifts target behind swallowed unit', () => {
  const titan = {
    uid: 'titan_1',
    ballId: 'titan_drill_ball',
    atk: 4.2,
    attacksMade: 0,
    dead: false,
  };

  for (let i = 0; i < 4; i++) {
    assert.equal(shouldTriggerTitanEat(titan), false);
    titan.attacksMade += 1;
  }
  // 5th attack (attacksMade = 4)
  assert.equal(shouldTriggerTitanEat(titan), true);

  const frontEnemy = {
    uid: 'e1',
    hp: 10,
    maxHp: 10,
    atk: 2,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    eatenTurns: 0,
    dead: false,
    isWall: false,
  };
  const backEnemy = {
    uid: 'e2',
    hp: 12,
    maxHp: 12,
    atk: 1.5,
    eatenTurns: 0,
    dead: false,
    isWall: false,
  };
  const enemyTeam = [frontEnemy, backEnemy];

  const swallow = applySwallowToUnit(frontEnemy, titan, 2);
  assert.equal(swallow.applied, true);
  assert.equal(swallow.turns, 2);
  assert.equal(swallow.digestDmg, 2.1); // roundStat(4.2 * 0.5)
  assert.equal(frontEnemy.eatenTurns, 2);

  // Effective ATK halved while eaten
  assert.equal(getEffectiveUnitAtk(frontEnemy), 1);

  // Front target and attacker shift to backEnemy while frontEnemy is swallowed
  assert.equal(findFrontTarget(enemyTeam)?.uid, 'e2');
  assert.equal(findFrontAttacker(enemyTeam)?.uid, 'e2');

  // If ONLY frontEnemy remains alive, fallback still returns frontEnemy
  assert.equal(findFrontTarget([frontEnemy])?.uid, 'e1');

  // Digest tick 1: 10 -> 7.9, 1 turn remaining
  const tick1 = tickEatenUnitsInTeam(enemyTeam);
  assert.equal(tick1.length, 1);
  assert.equal(tick1[0].damage, 2.1);
  assert.equal(frontEnemy.hp, 7.9);
  assert.equal(frontEnemy.eatenTurns, 1);
  assert.equal(tick1[0].released, false);

  // Digest tick 2: 7.9 -> 5.8, released back to front
  const tick2 = tickEatenUnitsInTeam(enemyTeam);
  assert.equal(tick2[0].hp, 5.8);
  assert.equal(frontEnemy.eatenTurns, 0);
  assert.equal(tick2[0].released, true);
  assert.equal(getEffectiveUnitAtk(frontEnemy), 2);
  assert.equal(findFrontTarget(enemyTeam)?.uid, 'e1');
});
