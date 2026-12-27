import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG, FLOWER_UNIT_SVG, WOOD_WALL_SVG, isBallAllowedInVs } from '../assets/ballImages.js';
import {
  LEGEND_EVERY_MATCH_OWNED_THRESHOLD,
  MYTHIC_GUARANTEED_WINS,
  MYTHIC_REQUIRED_LEGEND_COUNT,
  MYTHIC_VS_DROP_CHANCE,
  advancePityOnBattleWin,
  deserializeBattleState,
  getGuaranteedPityRarity,
  getNextBallGuideSummary,
  getRequiredWinsForRarity,
  pickVsEnemyBallForUnit,
  rollVsMythicEnemy,
  serializeBattleState,
} from '../lib/ballProgressHelpers.js';

test('getRequiredWinsForRarity starts from rare (10) and scales 5x per rarity', () => {
  assert.equal(getRequiredWinsForRarity('common'), null);
  assert.equal(getRequiredWinsForRarity('uncommon'), null);
  assert.equal(getRequiredWinsForRarity('rare'), 10);
  assert.equal(getRequiredWinsForRarity('super_rare'), 50);
  assert.equal(getRequiredWinsForRarity('legend'), 250);
});

test('getNextBallGuideSummary shows probability only for common->uncommon and unlocks win countdown from rare', () => {
  const commonStarter = getNextBallGuideSummary(
    ['sponge_ball'],
    { sponge_ball: 3 },
    {},
    BALL_CATALOG
  );
  assert.equal(commonStarter.nextRarity, 'uncommon');
  assert.equal(commonStarter.isChanceUnlocked, false);
  assert.equal(commonStarter.activeChancePercent, 0);
  assert.equal(commonStarter.baseChancePercent, 10);
  assert.equal(commonStarter.requiredWins, null);
  assert.equal(commonStarter.remainingWins, null);

  const commonUnlocked = getNextBallGuideSummary(
    ['sponge_ball', 'rubber_ball'],
    { sponge_ball: 4, rubber_ball: 2 },
    {},
    BALL_CATALOG
  );
  assert.equal(commonUnlocked.nextRarity, 'uncommon');
  assert.equal(commonUnlocked.isChanceUnlocked, true);
  assert.equal(commonUnlocked.activeChancePercent, 10);

  const aimingRare = getNextBallGuideSummary(
    ['sponge_ball', 'wood_ball'],
    { sponge_ball: 6, wood_ball: 6 },
    { rare: 4 },
    BALL_CATALOG
  );
  assert.equal(aimingRare.nextRarity, 'rare');
  assert.equal(aimingRare.isChanceUnlocked, true);
  assert.equal(aimingRare.activeChancePercent, 2.5);
  assert.equal(aimingRare.requiredWins, 10);
  assert.equal(aimingRare.currentWins, 4);
  assert.equal(aimingRare.remainingWins, 6);

  const aimingSuperRare = getNextBallGuideSummary(
    ['laser_ball'],
    { laser_ball: 6 },
    { rare: 2, super_rare: 12 },
    BALL_CATALOG
  );
  assert.equal(aimingSuperRare.nextRarity, 'super_rare');
  assert.equal(aimingSuperRare.isChanceUnlocked, true);
  assert.equal(aimingSuperRare.activeChancePercent, 1.25);
  assert.equal(aimingSuperRare.requiredWins, 50);
  assert.equal(aimingSuperRare.remainingWins, 38);

  const aimingLegend = getNextBallGuideSummary(
    ['magician_ball'],
    { magician_ball: 1 },
    { super_rare: 5, legend: 40 },
    BALL_CATALOG
  );
  assert.equal(aimingLegend.nextRarity, 'legend');
  assert.equal(aimingLegend.requiredWins, 250);
  assert.equal(aimingLegend.remainingWins, 210);
});

test('advancePityOnBattleWin requires 6+ balls of same rarity, increments up to 10, and resets when rare appears', () => {
  const notSixUncommon = {
    ownedBalls: ['sponge_ball', 'wood_ball'],
    ballCounts: { sponge_ball: 6, wood_ball: 3 },
    pityWins: { rare: 0 },
  };
  assert.equal(
    advancePityOnBattleWin(notSixUncommon, [{ rarity: 'uncommon', isWall: false }], BALL_CATALOG).rare,
    0
  );

  let profile = {
    ownedBalls: ['sponge_ball', 'wood_ball'],
    ballCounts: { sponge_ball: 6, wood_ball: 6 },
    pityWins: { rare: 9 },
  };
  assert.equal(getGuaranteedPityRarity(profile, BALL_CATALOG), null);

  profile.pityWins = advancePityOnBattleWin(
    profile,
    [{ rarity: 'uncommon', isWall: false }],
    BALL_CATALOG
  );
  assert.equal(profile.pityWins.rare, 10);
  assert.equal(getGuaranteedPityRarity(profile, BALL_CATALOG), 'rare');

  // When a rare enemy appears and the player wins, pity resets to 0
  profile.pityWins = advancePityOnBattleWin(
    profile,
    [{ rarity: 'rare', isWall: false }],
    BALL_CATALOG
  );
  assert.equal(profile.pityWins.rare, 0);
  assert.equal(getGuaranteedPityRarity(profile, BALL_CATALOG), null);
});

test('serializeBattleState and deserializeBattleState round-trip mid-battle units, walls, word, and shield', () => {
  const sampleBattle = {
    playerTeam: [
      {
        uid: 'p_0',
        ballId: 'wood_ball',
        name: '木材ボール',
        rarity: 'uncommon',
        level: 1,
        maxHp: 9,
        hp: 0,
        atk: 1.1,
        svg: '<svg>heavy</svg>',
        summonedWall: true,
        isWall: false,
        dead: true,
      },
      {
        uid: 'p_0_wall',
        ballId: 'wood_wall',
        name: '木の壁',
        rarity: 'uncommon',
        level: 1,
        maxHp: 4.5,
        hp: 3.4,
        atk: 0,
        svg: '<svg>wall</svg>',
        isWall: true,
        dead: false,
      },
      {
        uid: 'p_1',
        ballId: 'laser_ball',
        name: 'ブルーレーザーボール',
        rarity: 'rare',
        level: 1,
        maxHp: 15,
        hp: 15,
        atk: 1.5,
        piercing: true,
        isPhysical: false,
        laserCharged: true,
        svg: '<svg>laser</svg>',
        isWall: false,
        dead: false,
      },
      {
        uid: 'p_2',
        ballId: 'one_shot_ball',
        name: '一発ボール',
        rarity: 'super_rare',
        level: 1,
        maxHp: 21,
        hp: 19.5,
        atk: 2.2,
        oneShotPerfectCount: 1,
        svg: '<svg>oneshot</svg>',
        isWall: false,
        dead: false,
      },
    ],
    enemyTeam: [
      {
        uid: 'e_0',
        ballId: 'sword_ball',
        name: 'ソードボール',
        rarity: 'rare',
        level: 1,
        maxHp: 12,
        hp: 8.5,
        atk: 1.7,
        parryCounter: 3,
        burnTurns: 2,
        iceTurns: 3,
        stunTurns: 1,
        svg: '<svg>sword</svg>',
        isWall: false,
        dead: false,
      },
      {
        uid: 'e_0',
        ballId: 'tree_ball',
        name: 'ツリーボール',
        rarity: 'rare',
        level: 1,
        maxHp: 14,
        hp: 11,
        atk: 0.9,
        growthStage: 'bloomed',
        flowerSpawned: true,
        svg: '<svg>tree</svg>',
        isWall: false,
        dead: false,
      },
      {
        uid: 'e_0_flower',
        ballId: 'flower',
        name: '花',
        rarity: 'rare',
        level: 1,
        maxHp: 10,
        hp: 10,
        atk: 1,
        isWall: false,
        isFlower: true,
        svg: '<svg>flower</svg>',
        dead: false,
      },
      {
        uid: 'e_2',
        ballId: 'spear_ball',
        name: '槍ボール',
        rarity: 'rare',
        level: 1,
        maxHp: 15,
        hp: 0,
        atk: 1.2,
        spearTriggered: true,
        isWall: false,
        svg: '<svg>spear</svg>',
        dead: true,
      },
    ],
    currentWord: { kana: 'たいぴんぐ', romaji: 'taipingu' },
    typedIndex: 3,
    perfectStreak: 2,
    comboShield: 4,
    wordHadMistake: true,
    wordsCompleted: 2,
    perfectWordsCount: 1,
    maxMultiplierReached: 1.2,
    isEndless: true,
    wave: 23,
    startWave: 20,
    turn: 'enemy',
    isResolvingTurn: true,
  };

  const snapshot = serializeBattleState(sampleBattle, 1);
  assert.ok(snapshot);
  // SVGs should not be stored in snapshot JSON
  assert.equal('svg' in snapshot.playerTeam[1], false);

  const restored = deserializeBattleState(
    snapshot,
    BALL_CATALOG,
    WOOD_WALL_SVG,
    'sponge_ball',
    () => ({
      kana: 'ふぉーるばっく',
      romaji: 'fo-rubakku',
    }),
    FLOWER_UNIT_SVG
  );
  assert.ok(restored);
  assert.equal(restored.battleSpeedIndex, 1);
  assert.equal(restored.battleState.isEndless, true);
  assert.equal(restored.battleState.wave, 23);
  assert.equal(restored.battleState.startWave, 20);
  assert.equal(restored.battleState.turn, 'player');
  assert.equal(restored.battleState.isResolvingTurn, false);
  assert.equal(restored.battleState.typedIndex, 3);
  assert.equal(restored.battleState.currentWord.romaji, 'taipingu');
  assert.equal(restored.battleState.comboShield, 4);
  assert.equal(restored.battleState.perfectStreak, 2);
  assert.equal(restored.battleState.playerTeam[1].isWall, true);
  assert.equal(restored.battleState.playerTeam[1].svg, WOOD_WALL_SVG);
  assert.equal(restored.battleState.playerTeam[2].laserCharged, true);
  assert.equal(restored.battleState.playerTeam[2].name, 'ブルーレーザーボール');
  assert.equal(restored.battleState.playerTeam[3].atk, 2.2);
  assert.equal(restored.battleState.playerTeam[3].oneShotPerfectCount, 1);
  assert.equal(restored.battleState.enemyTeam[0].parryCounter, 3);
  assert.equal(restored.battleState.enemyTeam[0].burnTurns, 2);
  assert.equal(restored.battleState.enemyTeam[0].iceTurns, 3);
  assert.equal(restored.battleState.enemyTeam[0].stunTurns, 1);
  assert.equal(restored.battleState.enemyTeam[0].svg, BALL_CATALOG.sword_ball.svg);
  assert.equal(restored.battleState.enemyTeam[1].growthStage, 'bloomed');
  assert.equal(restored.battleState.enemyTeam[1].flowerSpawned, true);
  assert.equal(restored.battleState.enemyTeam[2].isFlower, true);
  assert.equal(restored.battleState.enemyTeam[2].name, '花');
  assert.equal(restored.battleState.enemyTeam[2].maxHp, 10);
  assert.equal(restored.battleState.enemyTeam[2].atk, 1);
  assert.equal(restored.battleState.enemyTeam[2].svg, FLOWER_UNIT_SVG);
  assert.equal(restored.battleState.enemyTeam[3].ballId, 'spear_ball');
  assert.equal(restored.battleState.enemyTeam[3].spearTriggered, true);
});

test('serializeBattleState / deserializeBattleState reject finished or defeated battles', () => {
  assert.equal(
    serializeBattleState({
      turn: 'finished',
      playerTeam: [{ uid: 'p_0', ballId: 'sponge_ball', hp: 5, maxHp: 10, dead: false }],
      enemyTeam: [{ uid: 'e_0', ballId: 'sponge_ball', hp: 0, maxHp: 10, dead: true }],
    }),
    null
  );

  const finishedSnapshot = {
    playerTeam: [{ uid: 'p_0', ballId: 'sponge_ball', hp: 0, maxHp: 10, dead: true }],
    enemyTeam: [{ uid: 'e_0', ballId: 'sponge_ball', hp: 5, maxHp: 10, dead: false }],
    currentWord: { kana: 'あいう', romaji: 'aiu' },
  };
  assert.equal(
    deserializeBattleState(finishedSnapshot, BALL_CATALOG, WOOD_WALL_SVG, 'sponge_ball'),
    null
  );
});

test('pickVsEnemyBallForUnit never returns unique or excludeFromVs balls in VS mode', () => {
  const profileWithTitan = {
    ownedBalls: ['titan_drill_ball', 'magician_ball'],
    ballCounts: { titan_drill_ball: 6, magician_ball: 6 },
    pityWins: { rare: 0, super_rare: 0, legend: 250 },
  };
  for (let r = 0; r < 10; r++) {
    const roll = r / 10;
    const picked = pickVsEnemyBallForUnit(
      BALL_CATALOG.titan_drill_ball,
      profileWithTitan,
      BALL_CATALOG,
      { rng: () => roll }
    );
    assert.ok(picked);
    assert.notEqual(picked.rarity, 'unique');
    assert.notEqual(picked.id, 'titan_drill_ball');
    assert.equal(picked.rarity, 'super_rare');
  }
  // With Legend balls implemented and 6 Super Rare balls + 250 pity wins, Legend pity guarantees Legend!
  assert.equal(getGuaranteedPityRarity(profileWithTitan, BALL_CATALOG), 'legend');
});

test('Legend enemies require 6+ owned Legend balls to spawn every match; < 6 uses Super Rare base + chance/pity', () => {
  const twoLegendProfile = {
    ownedBalls: ['iron_ball', 'frost_ball', 'magician_ball'],
    ballCounts: { iron_ball: 1, frost_ball: 1, magician_ball: 6 },
    pityWins: { rare: 0, super_rare: 0, legend: 12 },
  };
  assert.equal(LEGEND_EVERY_MATCH_OWNED_THRESHOLD, 6);

  // Even when fielding a Legend ball, roll 0.5 does NOT spawn Legend when owning < 6 Legends
  const normalRoll = pickVsEnemyBallForUnit(
    BALL_CATALOG.iron_ball,
    twoLegendProfile,
    BALL_CATALOG,
    { rng: () => 0.5 }
  );
  assert.equal(normalRoll.rarity, 'super_rare');

  // Roll < 0.005 (0.5%) CAN still roll Legend via Super Rare -> Legend upgrade chance
  const luckyRoll = pickVsEnemyBallForUnit(
    BALL_CATALOG.iron_ball,
    twoLegendProfile,
    BALL_CATALOG,
    { rng: () => 0.001 }
  );
  assert.equal(luckyRoll.rarity, 'legend');

  // Guide and pity stay targeting Legend until 6 Legend balls are owned
  const guideBeforeSix = getNextBallGuideSummary(
    twoLegendProfile.ownedBalls,
    twoLegendProfile.ballCounts,
    twoLegendProfile.pityWins,
    BALL_CATALOG
  );
  assert.equal(guideBeforeSix.nextRarity, 'legend');
  assert.equal(guideBeforeSix.legendEveryMatchUnlocked, false);
  assert.equal(guideBeforeSix.activeChancePercent, 0.5);

  const incrementedPity = advancePityOnBattleWin(
    twoLegendProfile,
    [{ rarity: 'super_rare', isWall: false }],
    BALL_CATALOG
  );
  assert.equal(incrementedPity.legend, 13);

  // Owning 6 Legend balls (including cloned Legend variants) unlocks Legend every match
  const sixLegendProfile = {
    ownedBalls: ['iron_ball', 'iron_ball__clone'],
    ballCounts: { iron_ball: 4, iron_ball__clone: 2 },
    pityWins: { rare: 0, super_rare: 0, legend: 0 },
  };
  const everyMatchPick = pickVsEnemyBallForUnit(
    BALL_CATALOG.iron_ball,
    sixLegendProfile,
    BALL_CATALOG,
    { rng: () => 0.5 }
  );
  assert.equal(everyMatchPick.rarity, 'legend');

  const guideAtSix = getNextBallGuideSummary(
    sixLegendProfile.ownedBalls,
    sixLegendProfile.ballCounts,
    sixLegendProfile.pityWins,
    BALL_CATALOG
  );
  assert.equal(guideAtSix.legendEveryMatchUnlocked, true);
  assert.equal(guideAtSix.nextRarity, null);
  assert.equal(guideAtSix.mythic.unlocked, false);
  assert.equal(guideAtSix.mythic.legendOwnedCount, 6);
  assert.equal(guideAtSix.mythic.requiredLegendCount, 20);
  assert.equal(guideAtSix.mythic.dropChancePercent, 0.05);
  assert.equal(guideAtSix.mythic.requiredWins, 500);
  assert.equal(guideAtSix.mythic.remainingWins, 500);

  const guideAtTwenty = getNextBallGuideSummary(
    ['iron_ball'],
    { iron_ball: 20 },
    { mythic: 120 },
    BALL_CATALOG
  );
  assert.equal(guideAtTwenty.mythic.unlocked, true);
  assert.equal(guideAtTwenty.mythic.currentWins, 120);
  assert.equal(guideAtTwenty.mythic.remainingWins, 380);
});

test('serializeBattleState and deserializeBattleState preserve cloned ballIds and shield/axe/chill/synergy state', () => {
  const sampleBattle = {
    playerTeam: [
      {
        uid: 'p_0',
        ballId: 'shield_ball__clone',
        isCloned: true,
        name: '盾ボール',
        rarity: 'super_rare',
        level: 3,
        maxHp: 25,
        hp: 20,
        atk: 1.5,
        shieldHp: 5,
        dead: false,
      },
      {
        uid: 'p_1',
        ballId: 'yellow_laser_ball',
        name: 'イエローレーザーボール',
        rarity: 'legend',
        level: 1,
        maxHp: 35.25,
        hp: 35.25,
        atk: 4.35,
        piercing: true,
        isPhysical: false,
        yellowSynergyActive: true,
        dead: false,
      },
    ],
    enemyTeam: [
      {
        uid: 'e_0',
        ballId: 'axe_ball',
        name: '斧ボール',
        rarity: 'super_rare',
        level: 1,
        maxHp: 21,
        hp: 15,
        atk: 2.1,
        atkBuffTurns: 2,
        atkBuffMultiplier: 1.75,
        chillGauge: 0.75,
        frostFreezeTurns: 2,
        dead: false,
      },
    ],
    currentWord: { kana: 'すし', romaji: 'susi' },
    typedIndex: 1,
    turn: 'player',
  };

  const snapshot = serializeBattleState(sampleBattle, 0);
  assert.ok(snapshot);
  const restored = deserializeBattleState(snapshot, BALL_CATALOG, WOOD_WALL_SVG, 'sponge_ball');
  assert.ok(restored);
  assert.equal(restored.battleState.playerTeam[0].ballId, 'shield_ball__clone');
  assert.equal(restored.battleState.playerTeam[0].isCloned, true);
  assert.equal(restored.battleState.playerTeam[0].shieldHp, 5);
  assert.equal(restored.battleState.playerTeam[1].yellowSynergyActive, true);
  assert.equal(restored.battleState.enemyTeam[0].atkBuffTurns, 2);
  assert.equal(restored.battleState.enemyTeam[0].atkBuffMultiplier, 1.75);
  assert.equal(restored.battleState.enemyTeam[0].chillGauge, 0.75);
  assert.equal(restored.battleState.enemyTeam[0].frostFreezeTurns, 2);
});

test('isBallAllowedInVs blocks event, crate, fruit, godly, admin, and excludeFromVs balls', () => {
  assert.equal(isBallAllowedInVs(BALL_CATALOG.sponge_ball), true);
  assert.equal(isBallAllowedInVs(BALL_CATALOG.dj_ball), true);
  assert.equal(isBallAllowedInVs(BALL_CATALOG.radio_fanbot_ball), false);
  assert.equal(isBallAllowedInVs(BALL_CATALOG.announcer_fanbot_ball), false);
  assert.equal(isBallAllowedInVs(BALL_CATALOG.dj_fanbot_ball), false);
  assert.equal(isBallAllowedInVs(BALL_CATALOG.elf_camp_ball), false);
  assert.equal(isBallAllowedInVs(BALL_CATALOG.frost_dj_ball), false);
  assert.equal(isBallAllowedInVs({ id: 'sample_fruit', rarity: 'rare', isFruitBall: true }), false);
  assert.equal(isBallAllowedInVs({ id: 'sample_event', rarity: 'rare', isEventBall: true }), false);
  assert.equal(isBallAllowedInVs({ id: 'sample_crate', rarity: 'rare', isCrateBall: true }), false);
  assert.equal(isBallAllowedInVs({ id: 'sample_godly', rarity: 'godly' }), false);
  assert.equal(isBallAllowedInVs({ id: 'sample_admin', rarity: 'admin' }), false);
});

test('VS Mythic requires 20 Legends, uses 0.05% chance or 500-win pity, never spawns every match, and resets on win', () => {
  assert.equal(MYTHIC_REQUIRED_LEGEND_COUNT, 20);
  assert.equal(MYTHIC_GUARANTEED_WINS, 500);
  assert.equal(MYTHIC_VS_DROP_CHANCE, 0.0005);

  const under20 = {
    ownedBalls: ['iron_ball'],
    ballCounts: { iron_ball: 19 },
    pityWins: { mythic: 500 },
  };
  assert.equal(rollVsMythicEnemy(under20, BALL_CATALOG, { rng: () => 0 }).triggered, false);

  const at20NoLuck = {
    ownedBalls: ['iron_ball', 'upgraded_titan_sponge_ball'],
    ballCounts: { iron_ball: 20, upgraded_titan_sponge_ball: 50 },
    pityWins: { mythic: 0 },
  };
  // Even owning 50 mythics does NOT force mythic spawn every match
  assert.equal(rollVsMythicEnemy(at20NoLuck, BALL_CATALOG, { rng: () => 0.5 }).triggered, false);
  assert.equal(rollVsMythicEnemy(at20NoLuck, BALL_CATALOG, { rng: () => 0.0004 }).triggered, true);

  const atPity = {
    ...at20NoLuck,
    pityWins: { mythic: 500 },
  };
  const pityRes = rollVsMythicEnemy(atPity, BALL_CATALOG, { rng: () => 0.99 });
  assert.equal(pityRes.triggered, true);
  assert.equal(pityRes.guaranteed, true);
  assert.equal(pityRes.ball.rarity, 'mythic');

  const incremented = advancePityOnBattleWin(at20NoLuck, [BALL_CATALOG.sponge_ball], BALL_CATALOG);
  assert.equal(incremented.mythic, 1);

  const reset = advancePityOnBattleWin(atPity, [BALL_CATALOG.upgraded_titan_sponge_ball], BALL_CATALOG);
  assert.equal(reset.mythic, 0);
});


