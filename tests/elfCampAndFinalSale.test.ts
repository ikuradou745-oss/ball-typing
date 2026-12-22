import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG, ELF_MINION_SPEC } from '../assets/ballImages.js';
import {
  CRATE_SPECS,
  FINAL_SALE_ELF_CAMP_BALL_ID,
  FINAL_SALE_ELF_CAMP_PRICE,
  FINAL_SALE_FROST_DJ_BALL_ID,
  FINAL_SALE_FROST_DJ_PRICE,
  purchaseFinalSaleElfCampBall,
  purchaseFinalSaleFrostDjBall,
} from '../lib/christmasEventHelpers.js';
import {
  ELF_CAMP_SHARED_DAMAGE_RATIO,
  ELF_CAMP_SPAWN_INTERVAL,
  ELF_MINION_BASE_ATK,
  ELF_MINION_BASE_HP,
  ELF_MINION_HEAL_INTERVAL,
  ELF_MINION_HEAL_RATIO,
  ELF_MINION_MULTI_HIT,
  FROST_DJ_ATK_MAX_BONUS,
  FROST_DJ_ATK_STEP,
  FROST_DJ_BUFF_INTERVAL,
  FROST_DJ_DEATH_FREEZE_TURNS,
  FROST_DJ_DOUBLE_ACT_INTERVAL,
  FROST_DJ_HP_MAX_BONUS,
  FROST_DJ_HP_STEP,
  applyElfPresentHeal,
  applyElfSharedDamageToCamp,
  applyFrostDjDeathEffects,
  applyFrostDjTeamBuff,
  getAttackMultiHitCount,
  getEffectiveUnitAtk,
  getElfStatsForCampLevel,
  killElvesOwnedByCamp,
  shouldTriggerElfCampSpawn,
  shouldTriggerElfPresentHeal,
  shouldTriggerFrostDjDoubleAction,
  shouldTriggerFrostDjMusic,
  spawnOrStackElfForCamp,
} from '../lib/ballCombatHelpers.js';
import {
  deserializeBattleState,
  serializeBattleState,
} from '../lib/ballProgressHelpers.js';

function makeCampUnit(overrides: Record<string, any> = {}) {
  const spec = BALL_CATALOG.elf_camp_ball;
  return {
    uid: 'p_camp_0',
    ballId: 'elf_camp_ball',
    name: spec.name,
    rarity: spec.rarity,
    level: 1,
    maxHp: spec.hp,
    hp: spec.hp,
    baseAtk: spec.atk,
    atk: spec.atk,
    multiHitCount: 1,
    turnCounter: 0,
    benchTurnCounter: 0,
    shieldHp: 0,
    dead: false,
    isWall: false,
    isFlower: false,
    ...overrides,
  };
}

function makeFrostDjUnit(overrides: Record<string, any> = {}) {
  const spec = BALL_CATALOG.frost_dj_ball;
  return {
    uid: 'p_dj_0',
    ballId: 'frost_dj_ball',
    name: spec.name,
    rarity: spec.rarity,
    level: 1,
    maxHp: spec.hp,
    hp: spec.hp,
    baseAtk: spec.atk,
    atk: spec.atk,
    multiHitCount: 1,
    turnCounter: 0,
    benchTurnCounter: 0,
    shieldHp: 0,
    frostFreezeTurns: 0,
    frostDjAtkBonusPct: 0,
    frostDjHpBonusPct: 0,
    frostDjBaseMaxHp: spec.hp,
    frostDjBuffActive: false,
    dead: false,
    isWall: false,
    isFlower: false,
    ...overrides,
  };
}

test('Deleted Defeat Santa / Boss Santa / Sleigh Santa entries are absent from catalog and crate specs', () => {
  const deletedBallIds = [
    'candy_cane_ball',
    'led_light_ball',
    'sock_ball',
    'gingerbread_ball',
    'present_titan_santa_ball',
    'upgraded_sleigh_titan_santa_ball',
  ];
  for (const id of deletedBallIds) {
    assert.equal(BALL_CATALOG[id], undefined, `${id} should be deleted from BALL_CATALOG`);
  }
  assert.equal((CRATE_SPECS as any).boss_santa_crate, undefined);
});

test('Final Sale Elf Camp Ball is mythic and purchase checks presents', () => {
  assert.equal(FINAL_SALE_ELF_CAMP_BALL_ID, 'elf_camp_ball');
  assert.equal(FINAL_SALE_ELF_CAMP_PRICE, 50000);

  const spec = BALL_CATALOG.elf_camp_ball;
  assert.ok(spec);
  assert.equal(spec.rarity, 'mythic');
  assert.equal(spec.hp, 40);
  assert.equal(spec.atk, 0);
  assert.equal(spec.excludeFromVs, true);

  const fail = purchaseFinalSaleElfCampBall({ presents: 49999, ownedBalls: [], ballCounts: {}, ballLevels: {} });
  assert.equal(fail.ok, false);

  const ok1 = purchaseFinalSaleElfCampBall({ presents: 60000, ownedBalls: ['sponge_ball'], ballCounts: { sponge_ball: 1 }, ballLevels: { sponge_ball: 1 } });
  assert.equal(ok1.ok, true);
  assert.equal(ok1.nextProfile.presents, 10000);
  assert.ok(ok1.nextProfile.ownedBalls.includes('elf_camp_ball'));
  assert.equal(ok1.nextProfile.ballCounts.elf_camp_ball, 1);
  assert.equal(ok1.nextProfile.ballLevels.elf_camp_ball, 1);

  const ok2 = purchaseFinalSaleElfCampBall({ ...ok1.nextProfile, presents: 50000 });
  assert.equal(ok2.ok, true);
  assert.equal(ok2.nextProfile.presents, 0);
  assert.equal(ok2.nextProfile.ballCounts.elf_camp_ball, 2);
});

test('Elf Camp Ball spawns elf in front at start, stacks every 4T, scales with level, heals 10% every 3T, shares 25% damage, and kills elf on camp death', () => {
  assert.equal(ELF_CAMP_SPAWN_INTERVAL, 4);
  assert.equal(ELF_MINION_BASE_HP, 23);
  assert.equal(ELF_MINION_BASE_ATK, 0.8);
  assert.equal(ELF_MINION_MULTI_HIT, 3);
  assert.equal(ELF_MINION_HEAL_INTERVAL, 3);
  assert.equal(ELF_MINION_HEAL_RATIO, 0.1);
  assert.equal(ELF_CAMP_SHARED_DAMAGE_RATIO, 0.25);

  const camp = makeCampUnit({ level: 1 });
  const team: any[] = [camp];

  const spawn1 = spawnOrStackElfForCamp(camp, team);
  assert.equal(spawn1.stacked, false);
  assert.equal(spawn1.stackCount, 1);
  assert.equal(team.length, 2);
  assert.equal(team[0].ballId, 'elf_minion');
  assert.equal(team[1].uid, camp.uid);
  assert.equal(team[0].hp, 23);
  assert.equal(team[0].atk, 0.8);
  assert.equal(getAttackMultiHitCount(team[0]), 3);
  assert.ok(ELF_MINION_SPEC.svg.includes('<svg'));

  camp.benchTurnCounter = 3;
  assert.equal(shouldTriggerElfCampSpawn(camp), false);
  camp.benchTurnCounter = 4;
  assert.equal(shouldTriggerElfCampSpawn(camp), true);

  const spawn2 = spawnOrStackElfForCamp(camp, team);
  assert.equal(spawn2.stacked, true);
  assert.equal(spawn2.stackCount, 2);
  assert.equal(team.length, 2);
  assert.equal(team[0].maxHp, 46);
  assert.equal(team[0].hp, 46);
  assert.equal(team[0].atk, 1.6);
  assert.equal(getAttackMultiHitCount(team[0]), 3);

  const lv1Stats = getElfStatsForCampLevel(1);
  const lv5Stats = getElfStatsForCampLevel(5);
  const lv11Stats = getElfStatsForCampLevel(11);
  assert.ok(lv5Stats.hp > lv1Stats.hp);
  assert.ok(lv11Stats.atk > lv1Stats.atk);

  const elf = team[0];
  elf.hp = 30;
  elf.turnCounter = 2;
  assert.equal(shouldTriggerElfPresentHeal(elf), false);
  elf.turnCounter = 3;
  assert.equal(shouldTriggerElfPresentHeal(elf), true);
  const healRes = applyElfPresentHeal(elf);
  assert.equal(healRes.healed, 4.6);
  assert.equal(elf.hp, 34.6);

  const share1 = applyElfSharedDamageToCamp(elf, 20, team);
  assert.equal(share1.applied, true);
  assert.equal(share1.damage, 5);
  assert.equal(camp.hp, 35);
  assert.equal(share1.died, false);

  const share2 = applyElfSharedDamageToCamp(elf, 200, team);
  assert.equal(share2.died, true);
  assert.equal(camp.dead, true);
  const killed = killElvesOwnedByCamp(camp, team);
  assert.equal(killed.length, 1);
  assert.equal(elf.dead, true);
  assert.equal(elf.hp, 0);
});

test('Final Sale Frost DJ Ball purchase, 2T music buff caps (+50% ATK / +30% HP), death 3T freeze & next-ally 3T double action', () => {
  assert.equal(FINAL_SALE_FROST_DJ_BALL_ID, 'frost_dj_ball');
  assert.equal(FINAL_SALE_FROST_DJ_PRICE, 75000);
  assert.equal(FROST_DJ_BUFF_INTERVAL, 2);
  assert.equal(FROST_DJ_ATK_STEP, 0.05);
  assert.equal(FROST_DJ_ATK_MAX_BONUS, 0.5);
  assert.equal(FROST_DJ_HP_STEP, 0.015);
  assert.equal(FROST_DJ_HP_MAX_BONUS, 0.3);
  assert.equal(FROST_DJ_DEATH_FREEZE_TURNS, 3);
  assert.equal(FROST_DJ_DOUBLE_ACT_INTERVAL, 3);

  const spec = BALL_CATALOG.frost_dj_ball;
  assert.ok(spec);
  assert.equal(spec.rarity, 'unique');
  assert.equal(spec.hp, 45);
  assert.equal(spec.atk, 2.5);
  assert.equal(spec.excludeFromVs, true);
  assert.ok(spec.svg.includes('<svg'));

  const fail = purchaseFinalSaleFrostDjBall({ presents: 74999, ownedBalls: [], ballCounts: {}, ballLevels: {} });
  assert.equal(fail.ok, false);
  const ok = purchaseFinalSaleFrostDjBall({ presents: 80000, ownedBalls: [], ballCounts: {}, ballLevels: {} });
  assert.equal(ok.ok, true);
  assert.equal(ok.nextProfile.presents, 5000);
  assert.equal(ok.nextProfile.ballCounts.frost_dj_ball, 1);

  const dj = makeFrostDjUnit();
  const ally = {
    uid: 'p_ally_1',
    ballId: 'sponge_ball',
    name: 'スポンジボール',
    rarity: 'common',
    level: 1,
    maxHp: 100,
    hp: 100,
    baseAtk: 10,
    atk: 10,
    turnCounter: 0,
    frostDjAtkBonusPct: 0,
    frostDjHpBonusPct: 0,
    frostDjBaseMaxHp: 100,
    frostDjBuffActive: false,
    dead: false,
    isWall: false,
  };
  const enemy = {
    uid: 'e_0',
    ballId: 'sponge_ball',
    name: '敵',
    rarity: 'common',
    level: 1,
    maxHp: 50,
    hp: 50,
    baseAtk: 5,
    atk: 5,
    frostFreezeTurns: 0,
    dead: false,
    isWall: false,
  };

  dj.turnCounter = 1;
  assert.equal(shouldTriggerFrostDjMusic(dj), false);
  dj.turnCounter = 2;
  assert.equal(shouldTriggerFrostDjMusic(dj), true);

  // First buff stack: exact +5% ATK and +1.5% HP (100 -> 101.5)
  const b1 = applyFrostDjTeamBuff(dj, [dj, ally]);
  assert.equal(b1.applied, true);
  assert.equal(b1.atkPct, 5);
  assert.equal(b1.hpPct, 1.5);
  assert.equal(ally.frostDjAtkBonusPct, 0.05);
  assert.equal(ally.frostDjHpBonusPct, 0.015);
  assert.equal(ally.maxHp, 101.5);
  assert.equal(getEffectiveUnitAtk(ally), 10.5);

  // Stack 25 times -> ATK capped at +50% (15), HP capped at +30% (130)
  for (let i = 0; i < 25; i++) {
    applyFrostDjTeamBuff(dj, [dj, ally]);
  }
  assert.equal(ally.frostDjAtkBonusPct, 0.5);
  assert.equal(ally.frostDjHpBonusPct, 0.3);
  assert.equal(getEffectiveUnitAtk(ally), 15);
  assert.equal(ally.maxHp, 130);

  // Death freezes enemy front for 3T and grants next living ally double-action buff
  dj.dead = true;
  const deathRes = applyFrostDjDeathEffects(dj, [dj, ally], [enemy]);
  assert.equal(deathRes.freezeTurns, 3);
  assert.equal(enemy.frostFreezeTurns, 3);
  assert.equal(deathRes.buffedAlly?.uid, ally.uid);
  assert.equal(ally.frostDjBuffActive, true);

  // Double action triggers every 3 turns
  ally.turnCounter = 2;
  assert.equal(shouldTriggerFrostDjDoubleAction(ally), false);
  ally.turnCounter = 3;
  assert.equal(shouldTriggerFrostDjDoubleAction(ally), true);
  ally.turnCounter = 6;
  assert.equal(shouldTriggerFrostDjDoubleAction(ally), true);
});

test('serializeBattleState and deserializeBattleState round-trip elf_minion and frost DJ fields', () => {
  const camp = makeCampUnit({ benchTurnCounter: 2 });
  const dj = makeFrostDjUnit({ uid: 'p_dj_1', frostDjAtkBonusPct: 0.15, frostDjHpBonusPct: 0.045, frostDjBuffActive: true });
  const team: any[] = [camp, dj];
  spawnOrStackElfForCamp(camp, team);
  spawnOrStackElfForCamp(camp, team);

  const snap = serializeBattleState({
    turn: 'player',
    battleMode: 'vs',
    playerTeam: team,
    enemyTeam: [makeCampUnit({ uid: 'e_0', ballId: 'sponge_ball', name: 'スポンジボール', hp: 10, maxHp: 10, atk: 1 })],
    currentWord: { kana: 'えるふ', romaji: 'erufu' },
  });
  assert.ok(snap);
  const restored = deserializeBattleState(snap, BALL_CATALOG, '', 'sponge_ball', () => ({ kana: 'あ', romaji: 'a' }));
  assert.ok(restored);
  const elf = restored.battleState.playerTeam[0];
  assert.equal(elf.ballId, 'elf_minion');
  assert.equal(elf.isElfMinion, true);
  assert.equal(elf.stackCount, 2);
  assert.equal(elf.multiHitCount, 3);
  assert.equal(elf.spawnedByUid, camp.uid);
  assert.ok(elf.svg.includes('<svg'));

  const restoredDj = restored.battleState.playerTeam.find((u: any) => u.uid === 'p_dj_1');
  assert.ok(restoredDj);
  assert.equal(restoredDj.frostDjAtkBonusPct, 0.15);
  assert.equal(restoredDj.frostDjHpBonusPct, 0.045);
  assert.equal(restoredDj.frostDjBuffActive, true);
});
