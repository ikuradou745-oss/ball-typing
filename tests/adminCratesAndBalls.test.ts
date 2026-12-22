import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BALL_CATALOG,
  RARITY_STYLES,
  createBlackOreBallSvg,
  getVsCatalogBallsByRarity,
} from '../assets/ballImages.js';
import {
  ADMIN_DRAGON_CRATE_DROPS,
  ADMIN_DRAGON_CRATE_ID,
  ADMIN_KOTARO_CRATE_DROPS,
  ADMIN_KOTARO_CRATE_ID,
  ADMIN_RAMO_CRATE_DROPS,
  ADMIN_RAMO_CRATE_ID,
  CRATE_SPECS,
  getOwnedEquipItemEntries,
  openCratesById,
} from '../lib/christmasEventHelpers.js';
import {
  accumulateHoneyOnAttack,
  applyAdminRamoDeathHijack,
  applyAdminRamoHackerTool,
  applyBlackOrePickaxeChip,
  applyMoyomotoCubeRounding,
  canActivateBlackOreTimeStop,
  checkAndTriggerLambMeatCook,
  computeRioDarkLifesteal,
  getEffectiveIncomingDamageMultiplier,
  getEffectiveUnitAtk,
  getHoneyModifiers,
  processStartOfTurnStatuses,
  roundToHalf,
  shouldSkipHoneyTurn,
  shouldTriggerAdminRamoHackerTool,
  shouldTriggerBlackOreChip,
  shouldTriggerConfusionSelfAttack,
} from '../lib/ballCombatHelpers.js';
import {
  deserializeBattleState,
  serializeBattleState,
} from '../lib/ballProgressHelpers.js';
import { getPlayerHighestRarity } from '../lib/tradeHelpers.js';

function makeUnit(ballId: string, overrides: Record<string, any> = {}) {
  const spec = BALL_CATALOG[ballId];
  return {
    uid: `u_${ballId}_${Math.random().toString(36).slice(2, 6)}`,
    ballId,
    name: spec?.name || ballId,
    rarity: spec?.rarity || 'super_rare',
    level: 1,
    maxHp: spec?.hp ?? 20,
    hp: spec?.hp ?? 20,
    baseAtk: spec?.atk ?? 2,
    atk: spec?.atk ?? 2,
    multiHitCount: 1,
    turnCounter: 0,
    dead: false,
    isWall: false,
    burnTurns: 0,
    iceTurns: 0,
    frostFreezeTurns: 0,
    stunTurns: 0,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    damageTakenVulnTurns: 0,
    damageTakenVulnMult: 1,
    glitchTurns: 0,
    glitchMult: 1,
    poisonStacks: 0,
    poisonHalfAtk: 0,
    poisonTurns: 0,
    honeyStacks: 0,
    honeySkipNextTurn: false,
    blackOreChips: 0,
    blackOreOrigMaxHp: 0,
    blackOreOrigAtk: 0,
    blackOreTimeStopUsed: false,
    lambCooked: false,
    hackerToolHits: 0,
    adminRamoHijacked: false,
    confusedTurns: 0,
    confusedTurnCounter: 0,
    ...overrides,
  };
}

test('3 Admin crates, drop rates, creator tags, rarity styles, VS exclusion, and equip entries', () => {
  assert.ok(RARITY_STYLES.admin);
  assert.equal(RARITY_STYLES.admin.isAdmin, true);
  assert.equal(RARITY_STYLES.admin.tier, 8);

  const sumRates = (drops: readonly { rate: number }[]) =>
    Math.round(drops.reduce((acc, d) => acc + d.rate, 0) * 10000) / 10000;

  assert.equal(sumRates(ADMIN_KOTARO_CRATE_DROPS), 1);
  assert.equal(sumRates(ADMIN_RAMO_CRATE_DROPS), 1);
  assert.equal(sumRates(ADMIN_DRAGON_CRATE_DROPS), 1);

  assert.equal(CRATE_SPECS[ADMIN_KOTARO_CRATE_ID].creatorTag, '管理者：くろこう');
  assert.equal(CRATE_SPECS[ADMIN_RAMO_CRATE_ID].creatorTag, '管理者：らも');
  assert.equal(CRATE_SPECS[ADMIN_DRAGON_CRATE_ID].creatorTag, '管理者：Rioto');

  // Exact ball stats & rarities
  assert.equal(BALL_CATALOG.honey_ball.rarity, 'super_rare');
  assert.equal(BALL_CATALOG.honey_ball.hp, 20);
  assert.equal(BALL_CATALOG.honey_ball.atk, 3.2);
  assert.equal(BALL_CATALOG.black_ore_ball.rarity, 'admin');
  assert.equal(BALL_CATALOG.black_ore_ball.hp, 45);
  assert.equal(BALL_CATALOG.black_ore_ball.atk, 4.5);

  assert.equal(BALL_CATALOG.lamb_meat_ball.rarity, 'super_rare');
  assert.equal(BALL_CATALOG.lamb_meat_ball.hp, 36);
  assert.equal(BALL_CATALOG.lamb_meat_ball.atk, 2.6);
  assert.equal(BALL_CATALOG.admin_ramo_ball.rarity, 'admin');
  assert.equal(BALL_CATALOG.admin_ramo_ball.hp, 99);
  assert.equal(BALL_CATALOG.admin_ramo_ball.atk, 6.7);

  assert.equal(BALL_CATALOG.moyomoto_cube.rarity, 'super_rare');
  assert.equal(BALL_CATALOG.moyomoto_cube.hp, 35);
  assert.equal(BALL_CATALOG.moyomoto_cube.atk, 0.5);
  assert.equal(BALL_CATALOG.rio_dark_ball.rarity, 'admin');
  assert.equal(BALL_CATALOG.rio_dark_ball.hp, 50);
  assert.equal(BALL_CATALOG.rio_dark_ball.atk, 4.5);

  // Excluded from VS pool
  const srVsIds = getVsCatalogBallsByRarity('super_rare').map((b: any) => b.id);
  for (const id of ['honey_ball', 'lamb_meat_ball', 'moyomoto_cube']) {
    assert.equal(srVsIds.includes(id), false, `${id} must be excluded from VS pool`);
  }
  assert.deepEqual(getVsCatalogBallsByRarity('admin'), []);

  // Equip entries show Adminクレート badge and creator tag
  const entries = getOwnedEquipItemEntries({
    crates: {
      [ADMIN_KOTARO_CRATE_ID]: 2,
      [ADMIN_RAMO_CRATE_ID]: 1,
      [ADMIN_DRAGON_CRATE_ID]: 3,
    },
  });
  assert.equal(entries.length, 3);
  for (const entry of entries) {
    assert.ok(entry.badges.includes('Adminクレート'));
    assert.match(entry.subLabel, /管理者：/);
  }

  // Opening crates pulls expected high/low drops
  const openLow = openCratesById({ crates: { [ADMIN_RAMO_CRATE_ID]: 1 } }, ADMIN_RAMO_CRATE_ID, 1, () => 0.5);
  assert.equal(openLow.ok, true);
  assert.deepEqual(openLow.pulledBallIds, ['lamb_meat_ball']);
  const openRare = openCratesById({ crates: { [ADMIN_RAMO_CRATE_ID]: 1 } }, ADMIN_RAMO_CRATE_ID, 1, () => 0.9995);
  assert.equal(openRare.ok, true);
  assert.deepEqual(openRare.pulledBallIds, ['admin_ramo_ball']);

  // Firestore enum safety: admin/godly map to unique
  assert.equal(getPlayerHighestRarity({ ownedBalls: ['black_ore_ball'] }, BALL_CATALOG), 'unique');
  assert.equal(getPlayerHighestRarity({ ownedBalls: ['admin_ramo_ball'] }, BALL_CATALOG), 'unique');
  assert.equal(getPlayerHighestRarity({ ownedBalls: ['rio_dark_ball'] }, BALL_CATALOG), 'unique');
});

test('Honey Ball stacks 0->9 with ATK/vuln tiers and acts every 2 turns at 9', () => {
  const honey = makeUnit('honey_ball');
  assert.deepEqual(getHoneyModifiers(honey), { stacks: 0, atkMult: 1, incomingVulnMult: 1, actEveryTwoTurns: false });
  assert.equal(getEffectiveUnitAtk(honey), 3.2);
  assert.equal(getEffectiveIncomingDamageMultiplier(honey), 1);

  for (let i = 0; i < 3; i++) accumulateHoneyOnAttack(honey);
  assert.equal(honey.honeyStacks, 3);
  assert.equal(getHoneyModifiers(honey).atkMult, 0.75);
  assert.equal(getEffectiveUnitAtk(honey), 2.4);
  assert.equal(getEffectiveIncomingDamageMultiplier(honey), 1);

  for (let i = 0; i < 3; i++) accumulateHoneyOnAttack(honey);
  assert.equal(honey.honeyStacks, 6);
  assert.equal(getHoneyModifiers(honey).atkMult, 0.65);
  assert.equal(getHoneyModifiers(honey).incomingVulnMult, 1.2);
  assert.equal(getEffectiveIncomingDamageMultiplier(honey), 1.2);

  for (let i = 0; i < 5; i++) accumulateHoneyOnAttack(honey); // capped at 9
  assert.equal(honey.honeyStacks, 9);
  assert.equal(getHoneyModifiers(honey).atkMult, 0.5);
  assert.equal(getEffectiveUnitAtk(honey), 1.6);
  assert.equal(getEffectiveIncomingDamageMultiplier(honey), 1.4);

  assert.equal(shouldSkipHoneyTurn(honey), true);
  assert.equal(shouldSkipHoneyTurn(honey), false);
  assert.equal(shouldSkipHoneyTurn(honey), true);
});

test('Black Ore Ball pickaxe chips (-25% max 2), chipped SVG, and bench time stop', () => {
  const ore = makeUnit('black_ore_ball', { turnCounter: 7 });
  assert.equal(shouldTriggerBlackOreChip(ore), true);

  const chip1 = applyBlackOrePickaxeChip(ore);
  assert.equal(chip1.chipped, true);
  assert.equal(chip1.chips, 1);
  assert.equal(ore.maxHp, 33.75);
  assert.equal(ore.atk, 3.38);

  ore.turnCounter = 14;
  assert.equal(shouldTriggerBlackOreChip(ore), true);
  const chip2 = applyBlackOrePickaxeChip(ore);
  assert.equal(chip2.chipped, true);
  assert.equal(chip2.chips, 2);
  assert.equal(ore.maxHp, 22.5);
  assert.equal(ore.atk, 2.25);

  ore.turnCounter = 21;
  assert.equal(shouldTriggerBlackOreChip(ore), false);
  assert.equal(applyBlackOrePickaxeChip(ore).chipped, false);

  assert.notEqual(createBlackOreBallSvg(0), createBlackOreBallSvg(1));
  assert.notEqual(createBlackOreBallSvg(1), createBlackOreBallSvg(2));

  // Time stop usable even on bench, once per match
  const allyFront = makeUnit('honey_ball');
  const battle = { turn: 'player', blackOreTimeStopTurns: 0, playerTeam: [allyFront, ore] };
  assert.equal(canActivateBlackOreTimeStop(battle)?.uid, ore.uid);
  battle.blackOreTimeStopTurns = 2;
  assert.equal(canActivateBlackOreTimeStop(battle), null);
  battle.blackOreTimeStopTurns = 0;
  ore.blackOreTimeStopUsed = true;
  assert.equal(canActivateBlackOreTimeStop(battle), null);
  assert.match(BALL_CATALOG.black_ore_ball.ability, /2ターン/);
});

test('Lamb Meat Ball cooks at <=50% HP and boosts other living allies +10% maxHp', () => {
  const lamb = makeUnit('lamb_meat_ball', { hp: 20, maxHp: 36 });
  const ally = makeUnit('honey_ball', { hp: 15, maxHp: 20 });
  const team = [lamb, ally];

  assert.equal(checkAndTriggerLambMeatCook(lamb, team).triggered, false);

  lamb.hp = 18; // exactly 50%
  const cooked = checkAndTriggerLambMeatCook(lamb, team);
  assert.equal(cooked.triggered, true);
  assert.equal(lamb.dead, true);
  assert.equal(lamb.hp, 0);
  assert.equal(ally.maxHp, 22);
  assert.equal(ally.hp, 17);
  // Doesn't trigger twice
  assert.equal(checkAndTriggerLambMeatCook(lamb, team).triggered, false);
});

test('Admin Ramo Ball 4T hacker tool progression and death hijack confusion', () => {
  const ramo = makeUnit('admin_ramo_ball', { turnCounter: 4 });
  const target = makeUnit('honey_ball');
  assert.equal(shouldTriggerAdminRamoHackerTool(ramo), true);

  const hit1 = applyAdminRamoHackerTool(target);
  assert.equal(hit1.mode, 'glitch');
  assert.equal(target.glitchTurns, 2);
  assert.equal(target.glitchMult, 1);
  assert.equal(getEffectiveUnitAtk(target), 2.4); // 3.2 * 0.75
  assert.equal(getEffectiveIncomingDamageMultiplier(target), 1.25);

  const hit2 = applyAdminRamoHackerTool(target);
  assert.equal(hit2.mode, 'double_glitch');
  assert.equal(target.glitchMult, 2);
  assert.equal(getEffectiveUnitAtk(target), 1.6); // 3.2 * 0.5
  assert.equal(getEffectiveIncomingDamageMultiplier(target), 1.5);

  const hit3 = applyAdminRamoHackerTool(target);
  assert.equal(hit3.mode, 'triple_damage');
  assert.equal(hit3.damageMult, 3);

  // Death hijack confusion attacks self once every 2 turns
  const hijack = applyAdminRamoDeathHijack(ramo, [target]);
  assert.equal(hijack.hijacked, true);
  assert.equal(hijack.targetUid, target.uid);
  assert.equal(shouldTriggerConfusionSelfAttack(target), true);
  assert.equal(shouldTriggerConfusionSelfAttack(target), false);
  assert.equal(shouldTriggerConfusionSelfAttack(target), true);
});

test('Moyomoto Cube 0.5 rounding and Rio Dark Ball 1T cleanse + 2T 25% lifesteal', () => {
  assert.equal(roundToHalf(1.2), 1);
  assert.equal(roundToHalf(1.3), 1.5);
  assert.equal(roundToHalf(0.1), 0.5);

  const cube = makeUnit('moyomoto_cube');
  const other = makeUnit('honey_ball');
  assert.equal(applyMoyomotoCubeRounding(2.34, cube, other), 2.5);
  assert.equal(applyMoyomotoCubeRounding(2.24, other, cube), 2);
  assert.equal(applyMoyomotoCubeRounding(2.34, other, other), 2.34);

  // Rio Dark clears all ailments in start-of-turn processing
  const rio = makeUnit('rio_dark_ball', {
    burnTurns: 3,
    stunTurns: 2,
    glitchTurns: 2,
    glitchMult: 2,
    confusedTurns: 99,
    atkDebuffTurns: 2,
    atkMultiplier: 0.5,
  });
  processStartOfTurnStatuses(rio);
  assert.equal(rio.burnTurns, 0);
  assert.equal(rio.stunTurns, 0);
  assert.equal(rio.glitchTurns, 0);
  assert.equal(rio.glitchMult, 1);
  assert.equal(rio.confusedTurns, 0);
  assert.equal(rio.atkDebuffTurns, 0);
  assert.equal(rio.atkMultiplier, 1);

  rio.turnCounter = 1;
  assert.equal(computeRioDarkLifesteal(rio, 10), 0);
  rio.turnCounter = 2;
  assert.equal(computeRioDarkLifesteal(rio, 10), 2.5);
  assert.equal(computeRioDarkLifesteal(other, 10), 0);
  assert.match(BALL_CATALOG.rio_dark_ball.svg, /#0b0f19|#111827|ドラゴン|dragon|wing|fill="#0/i);
});

test('serializeBattleState and deserializeBattleState round-trip all new Admin ball fields', () => {
  const ore = makeUnit('black_ore_ball', {
    blackOreChips: 1,
    blackOreOrigMaxHp: 45,
    blackOreOrigAtk: 4.5,
    blackOreTimeStopUsed: true,
    honeyStacks: 5,
    honeySkipNextTurn: true,
    glitchTurns: 2,
    glitchMult: 2,
    lambCooked: true,
    hackerToolHits: 2,
    adminRamoHijacked: true,
    confusedTurns: 4,
    confusedTurnCounter: 1,
  });
  const enemy = makeUnit('moyomoto_cube');
  const snap = serializeBattleState({
    turn: 'player',
    battleMode: 'vs',
    blackOreTimeStopTurns: 1,
    playerTeam: [ore],
    enemyTeam: [enemy],
    currentWord: { kana: 'てすと', romaji: 'tesuto' },
  });
  assert.ok(snap);
  assert.equal(snap.blackOreTimeStopTurns, 1);

  const restored = deserializeBattleState(snap, BALL_CATALOG, '', 'honey_ball', () => ({ kana: 'あ', romaji: 'a' }));
  assert.ok(restored);
  assert.equal(restored.battleState.blackOreTimeStopTurns, 1);
  const u = restored.battleState.playerTeam[0];
  assert.equal(u.blackOreChips, 1);
  assert.equal(u.blackOreOrigMaxHp, 45);
  assert.equal(u.blackOreOrigAtk, 4.5);
  assert.equal(u.blackOreTimeStopUsed, true);
  assert.equal(u.honeyStacks, 5);
  assert.equal(u.honeySkipNextTurn, true);
  assert.equal(u.glitchMult, 2);
  assert.equal(u.lambCooked, true);
  assert.equal(u.hackerToolHits, 2);
  assert.equal(u.adminRamoHijacked, true);
  assert.equal(u.confusedTurns, 4);
  assert.equal(u.confusedTurnCounter, 1);
});
