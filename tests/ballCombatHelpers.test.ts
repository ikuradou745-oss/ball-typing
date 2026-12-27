import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDamageWithShield,
  applyFrostChillOnHit,
  applySwallowToUnit,
  computeIronSpikeStrikes,
  computeScaledStatsForLevel,
  findFrontAttacker,
  findFrontTarget,
  getEffectiveUnitAtk,
  hasRedLaserSynergyInTeam,
  processStartOfTurnStatuses,
  resolveAxeBuffOnTurn,
  resolveShieldGainOnTurn,
  shouldTriggerIronSpikes,
  shouldTriggerTitanEat,
  shouldTriggerYellowLaserStun,
  tickEatenUnitsInTeam,
  applyTitanMedicDeathMedkitShare,
  computeMedicHealAmount,
  computeTitanMedicHealAmount,
  computeUpgradedTitanSpongeReviveHp,
  getUpgradedTitanRubberAtkMult,
  rollUpgradedTitanPlasticForm,
  tryUseMedicHeal,
  tryUseTitanMedicBenchHeal,
  computeFlowerFieldStats,
  TITAN_TREE_FLOWER_FIELD_TURNS,
  TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
  advanceTitanTreeFlowerField,
  triggerTitanTreeWitherOnDeath,
  tickWitheredTitanTrees,
  ELITE_SPONGE_ABSORB_INTERVAL,
  isEliteSpongeBall,
  triggerEliteSpongeRevive,
  advanceEliteSpongeAbsorbCharge,
  consumeEliteSpongeAbsorb,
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

test('shield_ball gains +5 permanent shield every 3 turns and absorbs damage before HP', () => {
  const unit = {
    uid: 's1',
    ballId: 'shield_ball__clone',
    hp: 24,
    maxHp: 24,
    shieldHp: 0,
    turnCounter: 0,
    dead: false,
  };

  unit.turnCounter = 1;
  assert.equal(resolveShieldGainOnTurn(unit).gained, false);
  unit.turnCounter = 3;
  const gain1 = resolveShieldGainOnTurn(unit);
  assert.equal(gain1.gained, true);
  assert.equal(gain1.amount, 5);
  assert.equal(unit.shieldHp, 5);

  unit.turnCounter = 6;
  const gain2 = resolveShieldGainOnTurn(unit);
  assert.equal(gain2.gained, true);
  assert.equal(unit.shieldHp, 10);

  // Damage 7 consumes 7 shield, leaving 3 shield and full 24 HP
  const hit1 = applyDamageWithShield(unit, 7);
  assert.equal(hit1.shieldAbsorbed, 7);
  assert.equal(hit1.hpDamage, 0);
  assert.equal(unit.shieldHp, 3);
  assert.equal(unit.hp, 24);

  // Damage 8 consumes remaining 3 shield and deals 5 HP damage
  const hit2 = applyDamageWithShield(unit, 8);
  assert.equal(hit2.shieldAbsorbed, 3);
  assert.equal(hit2.hpDamage, 5);
  assert.equal(unit.shieldHp, 0);
  assert.equal(unit.hp, 19);
});

test('axe_ball grants x1.75 ATK buff for 2 turns every 4 turns and updates getEffectiveUnitAtk', () => {
  const axe = {
    uid: 'a1',
    ballId: 'axe_ball',
    atk: 2.1,
    turnCounter: 0,
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    dead: false,
  };

  axe.turnCounter = 3;
  assert.equal(resolveAxeBuffOnTurn(axe).applied, false);

  axe.turnCounter = 4;
  const buff = resolveAxeBuffOnTurn(axe);
  assert.equal(buff.applied, true);
  assert.equal(buff.turns, 2);
  assert.equal(buff.multiplier, 1.75);
  assert.equal(axe.atkBuffTurns, 2);
  assert.equal(getEffectiveUnitAtk(axe), 3.68);

  // Start-of-turn statuses do not consume atkBuffTurns (buff is consumed per attack)
  processStartOfTurnStatuses(axe);
  assert.equal(axe.atkBuffTurns, 2);
  assert.equal(getEffectiveUnitAtk(axe), 3.68);
});

test('iron_ball fires 8 spikes every 3 turns dealing ATK/3 round-robin', () => {
  const iron = {
    uid: 'i1',
    ballId: 'iron_ball',
    atk: 3,
    turnCounter: 2,
    dead: false,
  };
  assert.equal(shouldTriggerIronSpikes(iron), false);
  iron.turnCounter = 3;
  assert.equal(shouldTriggerIronSpikes(iron), true);

  const enemies = [
    { uid: 'e1', dead: false, hp: 20 },
    { uid: 'e2', dead: true, hp: 0 },
    { uid: 'e3', dead: false, hp: 20 },
  ];
  const spikeRes = computeIronSpikeStrikes(iron, enemies, 1);
  assert.equal(spikeRes.triggered, true);
  assert.equal(spikeRes.strikes.length, 8);
  assert.equal(spikeRes.strikes[0].target.uid, 'e1');
  assert.equal(spikeRes.strikes[1].target.uid, 'e3');
  assert.equal(spikeRes.strikes[2].target.uid, 'e1');
  assert.equal(spikeRes.strikes[0].damage, 1);
});

test('yellow_laser_ball checks red_laser_ball synergy (including clone) and stuns every 6 turns', () => {
  assert.equal(hasRedLaserSynergyInTeam([{ ballId: 'sponge_ball' }]), false);
  assert.equal(hasRedLaserSynergyInTeam([{ ballId: 'red_laser_ball' }]), true);
  assert.equal(hasRedLaserSynergyInTeam([{ ballId: 'red_laser_ball__clone' }]), true);

  const yellow = { ballId: 'yellow_laser_ball', turnCounter: 5, dead: false };
  assert.equal(shouldTriggerYellowLaserStun(yellow), false);
  yellow.turnCounter = 6;
  assert.equal(shouldTriggerYellowLaserStun(yellow), true);
});

test('frost_ball adds +0.25 chill per hit, freezes for 2 turns at 1, and blocks chill while frozen', () => {
  const target = { uid: 'e1', chillGauge: 0, frostFreezeTurns: 0, dead: false };

  for (let i = 1; i <= 3; i++) {
    const res = applyFrostChillOnHit(target);
    assert.equal(res.applied, true);
    assert.equal(res.frozeTriggered, false);
    assert.equal(target.chillGauge, i * 0.25);
  }

  // 4th hit reaches 1 -> triggers 2-turn freeze and resets gauge to 0
  const hit4 = applyFrostChillOnHit(target);
  assert.equal(hit4.frozeTriggered, true);
  assert.equal(hit4.freezeTurns, 2);
  assert.equal(target.chillGauge, 0);
  assert.equal(target.frostFreezeTurns, 2);

  // While frozen, chill gauge does NOT build up
  const whileFrozen = applyFrostChillOnHit(target);
  assert.equal(whileFrozen.blockedByFreeze, true);
  assert.equal(target.chillGauge, 0);

  // Start of turn consumes 2 turns of frost freeze
  const turn1 = processStartOfTurnStatuses(target);
  assert.equal(turn1.frostFrozen, true);
  assert.equal(turn1.incapacitated, true);
  assert.equal(target.frostFreezeTurns, 1);

  const turn2 = processStartOfTurnStatuses(target);
  assert.equal(turn2.frostFrozen, true);
  assert.equal(turn2.incapacitated, true);
  assert.equal(target.frostFreezeTurns, 0);

  // Once thawed, chill gauge can build up again
  const afterThaw = applyFrostChillOnHit(target);
  assert.equal(afterThaw.applied, true);
  assert.equal(target.chillGauge, 0.25);
});

test('medic_ball heals bench every 4 turns and front every 3 turns with 4 bandages max', () => {
  assert.equal(computeMedicHealAmount(1.2, 32), 2.88);
  const medic = {
    uid: 'm1',
    ballId: 'medic_ball',
    atk: 1.2,
    hp: 20,
    maxHp: 32,
    medicBandages: 4,
    turnCounter: 3,
    benchTurnCounter: 4,
    dead: false,
  };
  const ally = { uid: 'a1', hp: 10, maxHp: 32, dead: false };

  const benchRes = tryUseMedicHeal(medic, ally, { isFront: false });
  assert.equal(benchRes.triggered, true);
  assert.equal(benchRes.healed, 2.88);
  assert.equal(medic.medicBandages, 3);

  const frontRes = tryUseMedicHeal(medic, medic, { isFront: true });
  assert.equal(frontRes.triggered, true);
  assert.equal(frontRes.healed, 2.88);
  assert.equal(medic.medicBandages, 2);

  medic.medicBandages = 0;
  assert.equal(tryUseMedicHeal(medic, ally, { isFront: false }).triggered, false);
});

test('4 upgraded titan mythic balls perform their exact abilities', () => {
  // 1. Upgraded Titan Sponge: revives with 75% max HP
  assert.equal(computeUpgradedTitanSpongeReviveHp(45), 33.75);

  // 2. Upgraded Titan Rubber: 4T -> 1.5x, <=50% HP -> 1.25x, stacked -> 1.875x
  assert.equal(
    getUpgradedTitanRubberAtkMult({ ballId: 'upgraded_titan_rubber_ball', turnCounter: 4, hp: 40, maxHp: 40 }).mult,
    1.5
  );
  assert.equal(
    getUpgradedTitanRubberAtkMult({ ballId: 'upgraded_titan_rubber_ball', turnCounter: 1, hp: 20, maxHp: 40 }).mult,
    1.25
  );
  assert.equal(
    getUpgradedTitanRubberAtkMult({ ballId: 'upgraded_titan_rubber_ball', turnCounter: 4, hp: 20, maxHp: 40 }).mult,
    1.875
  );

  // 3. Upgraded Titan Plastic: transforms every 5 turns; box reduces incoming damage by 75%
  const plastic = { ballId: 'upgraded_titan_plastic_ball', turnCounter: 5, hp: 46.5, maxHp: 46.5, plasticBoxTurns: 1 };
  assert.equal(rollUpgradedTitanPlasticForm({ ...plastic, turnCounter: 4 }), null);
  assert.equal(rollUpgradedTitanPlasticForm(plastic, () => 0.1)?.form, 'bottle');
  assert.equal(rollUpgradedTitanPlasticForm(plastic, () => 0.5)?.form, 'bat');
  assert.equal(rollUpgradedTitanPlasticForm(plastic, () => 0.9)?.form, 'box');
  const boxHit = applyDamageWithShield(plastic, 20);
  assert.equal(boxHit.hpDamage, 5);
  assert.equal(plastic.hp, 41.5);

  // 4. Upgraded Titan Medic: bench 5T heal using 1 medkit + death shares remaining kits (+7.5% each)
  assert.equal(computeTitanMedicHealAmount(2.2, 45), 24.75);
  const tMedic = {
    uid: 'tm1',
    ballId: 'upgraded_titan_medic_ball',
    atk: 2.2,
    hp: 45,
    maxHp: 45,
    medkitCount: 3,
    benchTurnCounter: 5,
    dead: false,
  };
  const frontAlly = { uid: 'f1', hp: 10, maxHp: 45, dead: false };
  const healRes = tryUseTitanMedicBenchHeal(tMedic, frontAlly);
  assert.equal(healRes.triggered, true);
  assert.equal(healRes.healed, 24.75);
  assert.equal(tMedic.medkitCount, 2);

  const shareAlly = { uid: 's1', hp: 100, maxHp: 100, dead: false, isWall: false };
  const shareRes = applyTitanMedicDeathMedkitShare(tMedic, [tMedic, shareAlly]);
  assert.equal(shareRes.triggered, true);
  assert.equal(shareRes.kitsShared, 2);
  assert.equal(shareRes.bonusPct, 0.15);
  assert.equal(shareAlly.maxHp, 115);
  assert.equal(shareAlly.hp, 115);
  assert.equal(tMedic.medkitCount, 0);
});

test('titan_tree_ball builds a Flower Field every 8 turns (max 2) and withers to the back to revive after 8 turns', () => {
  assert.equal(TITAN_TREE_FLOWER_FIELD_TURNS, 8);
  assert.equal(TITAN_TREE_FLOWER_FIELD_MAX_COUNT, 2);

  const tree = {
    uid: 'tt1',
    ballId: 'titan_tree_ball',
    maxHp: 35,
    hp: 35,
    atk: 2,
    titanTreeCharge: 0,
    flowerFieldCount: 0,
    titanTreeWitherUsed: false,
    isWithered: false,
    witheredTurns: 0,
    dead: false,
    isWall: false,
  };
  const ally = { uid: 'a1', hp: 20, maxHp: 20, atk: 1, dead: false, isWall: false };
  const team = [tree, ally];

  // Exact Flower Field stats: 35% maxHp, 75% atk
  assert.deepEqual(computeFlowerFieldStats(tree), { hp: 12.25, maxHp: 12.25, atk: 1.5 });

  // Cycle 1: 7 turns charge without spawning; 8th turn spawns Flower Field #1
  for (let i = 1; i <= 7; i += 1) {
    const r = advanceTitanTreeFlowerField(tree);
    assert.equal(r.shouldSpawnFlowerField, false);
    assert.equal(r.charge, i);
  }
  const spawn1 = advanceTitanTreeFlowerField(tree);
  assert.equal(spawn1.shouldSpawnFlowerField, true);
  assert.equal(spawn1.count, 1);
  assert.equal(spawn1.maxCount, 2);
  assert.equal(tree.titanTreeCharge, 0);

  // Cycle 2: 8th turn spawns Flower Field #2
  for (let i = 1; i <= 7; i += 1) {
    assert.equal(advanceTitanTreeFlowerField(tree).shouldSpawnFlowerField, false);
  }
  const spawn2 = advanceTitanTreeFlowerField(tree);
  assert.equal(spawn2.shouldSpawnFlowerField, true);
  assert.equal(spawn2.count, 2);

  // Cycle 3: exhausted after 2 Flower Fields
  const afterMax = advanceTitanTreeFlowerField(tree);
  assert.equal(afterMax.shouldSpawnFlowerField, false);
  assert.equal(afterMax.exhausted, true);

  // First defeat withers tree and moves it to the back of team
  const wRes = triggerTitanTreeWitherOnDeath(tree, team);
  assert.equal(wRes.triggered, true);
  assert.equal(wRes.witheredTurns, 8);
  assert.equal(tree.isWithered, true);
  assert.equal(tree.dead, false);
  assert.equal(team[team.length - 1].uid, 'tt1');

  // Front target/attacker skips withered tree and targets ally
  assert.equal(findFrontTarget(team)?.uid, 'a1');
  assert.equal(findFrontAttacker(team)?.uid, 'a1');

  // Second death cannot wither again
  assert.equal(triggerTitanTreeWitherOnDeath(tree, team).triggered, false);

  // Survive 7 turns: still withered
  for (let i = 0; i < 7; i += 1) {
    const ticks = tickWitheredTitanTrees(team);
    assert.equal(ticks[0].revived, false);
    assert.equal(tree.isWithered, true);
  }

  // 8th turn: revives at 50% HP (17.5)
  const finalTick = tickWitheredTitanTrees(team);
  assert.equal(finalTick[0].revived, true);
  assert.equal(tree.isWithered, false);
  assert.equal(tree.hp, 17.5);
});

test('computeScaledStatsForLevel allows enemy Lv.100 when maxLevel is raised', () => {
  const lv100 = computeScaledStatsForLevel(10, 1, 100, 999);
  assert.equal(lv100.level, 100);
  assert.ok(lv100.hp > 50);
  assert.ok(lv100.atk >= 4.6);
});

test('elite_sponge_ball and lil_elite_sponge_ball revive once at 50% HP / 1.5x ATK and absorb every 6 turns', () => {
  assert.equal(isEliteSpongeBall('elite_sponge_ball'), true);
  assert.equal(isEliteSpongeBall('lil_elite_sponge_ball'), true);
  assert.equal(isEliteSpongeBall('sponge_ball'), false);
  assert.equal(ELITE_SPONGE_ABSORB_INTERVAL, 6);

  const boss: any = {
    uid: 'eb1',
    ballId: 'elite_sponge_ball',
    maxHp: 120,
    hp: 0,
    baseAtk: 4,
    atk: 4,
    turnCounter: 0,
    revived: false,
    dead: true,
    eliteAbsorbReady: false,
  };

  // First defeat revives at 50% HP (60) with 1.5x ATK (6)
  const rev1 = triggerEliteSpongeRevive(boss);
  assert.equal(rev1.triggered, true);
  assert.equal(boss.dead, false);
  assert.equal(boss.hp, 60);
  assert.equal(boss.baseAtk, 6);
  assert.equal(boss.atk, 6);

  // Second defeat cannot revive again
  boss.dead = true;
  assert.equal(triggerEliteSpongeRevive(boss).triggered, false);
  boss.dead = false;

  // Turn 6 arms absorb barrier
  for (let i = 1; i <= 5; i += 1) {
    boss.turnCounter = i;
    assert.equal(advanceEliteSpongeAbsorbCharge(boss).activated, false);
  }
  boss.turnCounter = 6;
  assert.equal(advanceEliteSpongeAbsorbCharge(boss).activated, true);
  assert.equal(boss.eliteAbsorbReady, true);

  // Absorbs 40 damage -> heals 25% = 10 HP (60 -> 70), clears flag
  const ab1 = consumeEliteSpongeAbsorb(boss, 40);
  assert.equal(ab1.absorbed, true);
  assert.equal(ab1.healed, 10);
  assert.equal(boss.hp, 70);
  assert.equal(boss.eliteAbsorbReady, false);

  // Caps heal at 15 HP for huge hits (e.g. 100 damage -> 25 capped to 15)
  boss.eliteAbsorbReady = true;
  const ab2 = consumeEliteSpongeAbsorb(boss, 100);
  assert.equal(ab2.absorbed, true);
  assert.equal(ab2.healed, 15);
  assert.equal(boss.hp, 85);
});



