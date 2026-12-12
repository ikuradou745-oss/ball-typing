import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  ADVENT_CALENDAR_REWARDS,
  CHRISTMAS_CRATE_DROPS,
  CHRISTMAS_CRATE_ID,
  CHRISTMAS_CRATE_PRICE,
  FROST_HEAL_CRATE_DROPS,
  FROST_HEAL_CRATE_ID,
  FROST_HEAL_CRATE_PRICE,
  claimAdventCalendarDay,
  formatAdventRewardDisplay,
  getJstCalendarDate,
  getOwnedEquipItemEntries,
  hasEquippedItem,
  isAdventDayUnlocked,
  normalizeAdventClaimedDays,
  normalizeCrates,
  openChristmasCrates,
  openFrostHealCrates,
  purchaseChristmasCrate,
  purchaseFrostHealCrate,
  rollChristmasCrateBallId,
  rollCrateBallId,
  splitChristmasNameChars,
  toggleEquipItem,
  XMAS_EASY_CLEAR_PRESENTS,
  XMAS_EASY_ENEMY_BALL_IDS,
  XMAS_NORMAL_CLEAR_PRESENTS,
  XMAS_NORMAL_ENEMIES,
  XMAS_HARD_CLEAR_PRESENTS,
  XMAS_HARD_ENEMIES,
  XMAS_NIGHTMARE_CLEAR_PRESENTS,
  XMAS_NIGHTMARE_ENEMIES,
  computeChristmasClearPresents,
} from '../lib/christmasEventHelpers.js';
import {
  PRESENT_BOOST_ITEMS,
  activateBoostItem,
  activatePresentBoostItem,
  applyPresentBoostMultiplier,
  normalizeActivePresentBoost,
  normalizeBoostInventory,
  tickActivePresentBoost,
} from '../lib/shopBoostHelpers.js';
import {
  applyTypingMistake,
  completeTypingWord,
  createInitialTypingComboState,
  grantTypingShield,
} from '../lib/typingComboHelpers.js';
import {
  BLIZZARD_AOE_MULTIPLIER,
  BLIZZARD_CHARGE_MAX,
  BLIZZARD_FREEZE_TURNS,
  PRESENT_UNIT_ATK,
  PRESENT_UNIT_HP,
  addOrStackPresentBehindTree,
  applyDamageWithShield,
  applyIcicleAttackDebuffs,
  applyPresentColorSkillToTarget,
  applySantaDeathMaxHpBoost,
  applyTitanPresentDebuff,
  clearTitanPresentDebuffsBySource,
  computeBandageSelfHeal,
  computeIronSpikeStrikes,
  computeScaledStatsForLevel,
  computeSnowBallRecoilDamage,
  computeSnowSpongeReviveHp,
  consumePresentAtkBuff,
  formatAtkDisplay,
  getAttackMultiHitCount,
  getEffectiveIncomingDamageMultiplier,
  getEffectiveUnitAtk,
  isFrontBlizzardBall,
  pickRandomPresentColor,
  resolvePresentBoxGift,
  resolveSantaBenchTurn,
  rollPresentBallDeathReward,
  applySnowSpongeFreeze,
  shouldTriggerChristmasTreePresent,
  shouldTriggerIcicleAttack,
  shouldTriggerPresentBox,
  shouldTriggerPresentColorSkill,
  shouldTriggerSnowSpongeFreeze,
  shouldTriggerTitanPresentDebuff,
  syncPresentStackAfterDamage,
} from '../lib/ballCombatHelpers.js';
import { deserializeBattleState, serializeBattleState } from '../lib/ballProgressHelpers.js';
import { createBattleUnitData, simulatePartyCombatRound } from '../lib/partyHelpers.js';
import { getAttackFxSpec, getPersistentStatusClasses } from '../lib/battleFxHelpers.js';

function jstMs(year, month, day, hour = 12) {
  // JST is UTC+9
  return Date.UTC(year, month - 1, day, hour - 9, 0, 0);
}

test('Advent Calendar JST date gating unlocks Dec 11..25 sequentially and keeps future days locked', () => {
  assert.deepEqual(getJstCalendarDate(jstMs(2026, 12, 10, 23)), { year: 2026, month: 12, day: 10 });
  assert.equal(isAdventDayUnlocked(11, jstMs(2026, 12, 10, 23)), false);

  assert.equal(isAdventDayUnlocked(11, jstMs(2026, 12, 11, 0)), true);
  assert.equal(isAdventDayUnlocked(12, jstMs(2026, 12, 11, 18)), false);

  assert.equal(isAdventDayUnlocked(24, jstMs(2026, 12, 24, 9)), true);
  assert.equal(isAdventDayUnlocked(25, jstMs(2026, 12, 24, 23)), false);
  assert.equal(isAdventDayUnlocked(25, jstMs(2026, 12, 25, 0)), true);
});

test('Advent Calendar contains all 15 exact daily rewards from Dec 11 to Dec 25 and applies each once', () => {
  assert.equal(ADVENT_CALENDAR_REWARDS.length, 15);
  assert.deepEqual(
    ADVENT_CALENDAR_REWARDS.map((r) => [r.day, r.type, r.amount, r.boostId || r.itemId || r.ballId || null]),
    [
      [11, 'coins', 1000, null],
      [12, 'presents', 200, null],
      [13, 'coins', 1500, null],
      [14, 'presents', 300, null],
      [15, 'coins', 1750, null],
      [16, 'presents', 350, null],
      [17, 'boost', 2, 'normal_present_boost'],
      [18, 'presents', 400, null],
      [19, 'coins', 5000, null],
      [20, 'presents', 400, null],
      [21, 'coins', 5000, null],
      [22, 'presents', 400, null],
      [23, 'boost', 4, 'normal_present_boost'],
      [24, 'item', 1, 'eve_ticket'],
      [25, 'ball', 1, 'present_elf_ball'],
    ]
  );

  let profile = {
    coins: 0,
    presents: 0,
    boostInventory: {},
    ownedItems: {},
    equippedItems: [],
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    ballLevels: { sponge_ball: 1 },
    adventClaimedDays: [],
  };

  // Locked on Dec 10 JST
  const lockedAttempt = claimAdventCalendarDay(profile, 11, jstMs(2026, 12, 10, 18));
  assert.equal(lockedAttempt.ok, false);
  assert.equal(lockedAttempt.reason, 'locked');

  // Claim all 15 days on Dec 25 JST
  const dec25 = jstMs(2026, 12, 25, 10);
  for (let d = 11; d <= 25; d += 1) {
    const res = claimAdventCalendarDay(profile, d, dec25);
    assert.equal(res.ok, true);
    profile = res.nextProfile;
  }

  assert.equal(profile.coins, 1000 + 1500 + 1750 + 5000 + 5000);
  assert.equal(profile.presents, 200 + 300 + 350 + 400 + 400 + 400);
  assert.equal(profile.boostInventory.normal_present_boost, 6);
  assert.equal(profile.ownedItems.eve_ticket, 1);
  assert.equal(profile.ownedBalls.includes('present_elf_ball'), true);
  assert.equal(profile.ballCounts.present_elf_ball, 1);
  assert.equal(profile.ballLevels.present_elf_ball, 1);
  assert.deepEqual(normalizeAdventClaimedDays(profile.adventClaimedDays), [
    11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25,
  ]);

  // Duplicate claim blocked
  const dupAttempt = claimAdventCalendarDay(profile, 25, dec25);
  assert.equal(dupAttempt.ok, false);
  assert.equal(dupAttempt.reason, 'already_claimed');
});

test('Normal Present Boost lasts 30m x2, stacks same type, ticks only in match, and coexists with coin boost', () => {
  const inv = normalizeBoostInventory({ mini_coin_boost: 1, normal_present_boost: 2 });
  assert.equal(inv.normal_present_boost, 2);

  const coinStart = activateBoostItem({ boostInventory: inv, activeCoinBoost: null, activePresentBoost: null }, 'mini_coin_boost');
  assert.equal(coinStart.ok, true);

  const presentStart = activatePresentBoostItem(
    {
      boostInventory: coinStart.boostInventory,
      activeCoinBoost: coinStart.activeCoinBoost,
      activePresentBoost: coinStart.activePresentBoost,
    },
    'normal_present_boost'
  );
  assert.equal(presentStart.ok, true);
  assert.equal(presentStart.activeCoinBoost.id, 'mini_coin_boost');
  assert.equal(presentStart.activePresentBoost.id, 'normal_present_boost');
  assert.equal(presentStart.activePresentBoost.multiplier, 2);
  assert.equal(presentStart.activePresentBoost.remainingMs, PRESENT_BOOST_ITEMS.normal_present_boost.durationMs);
  assert.equal(presentStart.boostInventory.normal_present_boost, 1);

  // Ticks only while match is running
  const pausedTick = tickActivePresentBoost(presentStart.activePresentBoost, 5000, false);
  assert.equal(pausedTick.changed, false);
  const matchTick = tickActivePresentBoost(presentStart.activePresentBoost, 5000, true);
  assert.equal(matchTick.changed, true);
  assert.equal(matchTick.activePresentBoost.remainingMs, 30 * 60 * 1000 - 5000);

  const multRes = applyPresentBoostMultiplier(250, normalizeActivePresentBoost(matchTick.activePresentBoost));
  assert.equal(multRes.totalPresents, 500);
  assert.equal(multRes.bonusPresents, 250);
  assert.equal(multRes.multiplier, 2);
});

test('Eve Ticket toggles equip state and splits usernames into alternating red/green Christmas colors', () => {
  const missing = toggleEquipItem({ ownedItems: {}, equippedItems: [] }, 'eve_ticket');
  assert.equal(missing.ok, false);

  const equipRes = toggleEquipItem({ ownedItems: { eve_ticket: 1 }, equippedItems: [] }, 'eve_ticket');
  assert.equal(equipRes.ok, true);
  assert.equal(equipRes.equipped, true);
  assert.equal(hasEquippedItem({ ownedItems: { eve_ticket: 1 }, equippedItems: equipRes.equippedItems }, 'eve_ticket'), true);

  const unequipRes = toggleEquipItem({ ownedItems: { eve_ticket: 1 }, equippedItems: equipRes.equippedItems }, 'eve_ticket');
  assert.equal(unequipRes.ok, true);
  assert.equal(unequipRes.equipped, false);
  assert.equal(hasEquippedItem({ ownedItems: { eve_ticket: 1 }, equippedItems: unequipRes.equippedItems }, 'eve_ticket'), false);

  assert.deepEqual(splitChristmasNameChars('サンタ A'), [
    { char: 'サ', color: 'red' },
    { char: 'ン', color: 'green' },
    { char: 'タ', color: 'red' },
    { char: ' ', color: 'space' },
    { char: 'A', color: 'green' },
  ]);
});

test('grantTypingShield adds +3 shield above TYPING_SHIELD_MAX and persists through active battle snapshot', () => {
  let state = createInitialTypingComboState();
  const grantedZero = grantTypingShield(state, 3);
  state = grantedZero.state;
  assert.equal(state.comboShield, 3);
  assert.equal(state.perfectStreak, 1);

  // Completing word cleanly after 0-streak gift should protect up to shield breaks
  const afterWord = completeTypingWord({ ...state, perfectStreak: 1, comboShield: 5 });
  const stacked = grantTypingShield(afterWord.state, 3);
  assert.equal(stacked.comboShield, 8);

  const mistake = applyTypingMistake(stacked.state);
  assert.equal(mistake.outcome, 'shield_damaged');
  assert.equal(mistake.state.comboShield, 7);

  // Snapshot serialization preserves >5 comboShield
  const snapshot = serializeBattleState({
    isEndless: false,
    wave: 1,
    startWave: 1,
    playerTeam: [createBattleUnitData(BALL_CATALOG.present_elf_ball, 'p_0')],
    enemyTeam: [createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_0')],
    currentWord: { kana: 'うになべ', romaji: 'uninabe' },
    typedIndex: 2,
    ...stacked.state,
    turn: 'player',
  });
  const restored = deserializeBattleState(snapshot, BALL_CATALOG, '', 'sponge_ball', () => ({
    kana: 'うになべ',
    romaji: 'uninabe',
  }));
  assert.equal(restored.battleState.comboShield, 8);
  assert.equal(restored.battleState.playerTeam[0].multiHitCount, 3);
});

test('Present Elf Ball catalog stats, ATK display, FX, and 3 Present Box gift rules work without stacking', () => {
  const elf = BALL_CATALOG.present_elf_ball;
  assert.equal(elf.rarity, 'legend');
  assert.equal(elf.hp, 26);
  assert.equal(elf.atk, 0.9);
  assert.equal(getAttackMultiHitCount(elf), 3);
  assert.equal(formatAtkDisplay(elf.atk, elf), '0.9×3');

  const lv11 = computeScaledStatsForLevel(elf.hp, elf.atk, 11);
  assert.equal(formatAtkDisplay(lv11.atk, elf), '1.26×3');

  const fx = getAttackFxSpec({ ballId: 'present_elf_ball' });
  assert.equal(fx.kind, 'assault_rifle');
  assert.equal(fx.projectileVariant, 'assault_rifle');

  const ally1 = createBattleUnitData(elf, 'p_0');
  const ally2 = createBattleUnitData(BALL_CATALOG.sponge_ball, 'p_1');
  const wall = { uid: 'w_1', dead: false, isWall: true, maxHp: 10, hp: 10, atk: 0 };
  const team = [ally1, ally2, wall];

  // Not triggered until turnCounter % 3 === 0
  ally1.turnCounter = 2;
  assert.equal(shouldTriggerPresentBox(ally1), false);
  ally1.turnCounter = 3;
  assert.equal(shouldTriggerPresentBox(ally1), true);

  // Gift 1: typing_shield (+3)
  const g1 = resolvePresentBoxGift(ally1, team, { isPlayerAttacker: true, forcedGift: 'typing_shield' });
  assert.equal(g1.giftKind, 'typing_shield');
  assert.equal(g1.shieldGain, 3);

  // Gift 2: ally_atk_buff (1.5x non-stacking, excludes wall, consumed on attack)
  const g2a = resolvePresentBoxGift(ally1, team, { isPlayerAttacker: true, forcedGift: 'ally_atk_buff' });
  assert.equal(g2a.giftKind, 'ally_atk_buff');
  assert.equal(ally1.presentAtkBuff, true);
  assert.equal(ally2.presentAtkBuff, true);
  assert.equal(Boolean(wall.presentAtkBuff), false);
  assert.equal(getEffectiveUnitAtk(ally1), 1.35);
  assert.equal(getEffectiveUnitAtk(ally2), 1.5);
  assert.equal(getPersistentStatusClasses(ally1).hasPresentAtkBuff, true);

  // Applying a second time does not stack above 1.5x
  resolvePresentBoxGift(ally1, team, { isPlayerAttacker: true, forcedGift: 'ally_atk_buff' });
  assert.equal(getEffectiveUnitAtk(ally1), 1.35);
  assert.equal(consumePresentAtkBuff(ally1), true);
  assert.equal(getEffectiveUnitAtk(ally1), 0.9);

  // Gift 3: max_hp_boost (+10% non-stacking)
  const g3a = resolvePresentBoxGift(ally1, team, { isPlayerAttacker: true, forcedGift: 'max_hp_boost' });
  assert.equal(g3a.giftKind, 'max_hp_boost');
  assert.equal(ally1.maxHp, 28.6);
  assert.equal(ally1.hp, 28.6);
  assert.equal(ally2.maxHp, 11);
  assert.equal(ally2.hp, 11);
  assert.equal(wall.maxHp, 10);

  // Second max_hp_boost does NOT stack
  const g3b = resolvePresentBoxGift(ally1, team, { isPlayerAttacker: true, forcedGift: 'max_hp_boost' });
  assert.equal(g3b.updatedAllies.length, 0);
  assert.equal(ally1.maxHp, 28.6);
  assert.equal(ally2.maxHp, 11);
});

test('Party combat executes Present Elf Ball 0.9x3 Assault Rifle burst across retargeted enemies and triggers Present Box on turn 3', () => {
  const elfUnit = createBattleUnitData(BALL_CATALOG.present_elf_ball, 'p_0');
  const enemy1 = createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_0');
  enemy1.hp = 1.5; // Will die on bullet 2 (0.9 + 0.9 = 1.8) and revive once or die permanently if already revived
  enemy1.revived = true;
  const enemy2 = createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_1');
  enemy2.hp = 10;

  const battle = {
    battleId: 'test_elf_burst',
    status: 'active',
    turn: 'player',
    roundIndex: 0,
    isEndless: false,
    wordsCompleted: 0,
    perfectWordsCount: 0,
    maxMultiplierReached: 1,
    partyMemberCount: 1,
    currentWord: { kana: 'うになべ', romaji: 'uninabe' },
    playerTeam: [elfUnit],
    enemyTeam: [enemy1, enemy2],
  };

  // Turn 1: 3 shots of 0.9 damage -> bullet 1 leaves e_0 at 0.6, bullet 2 kills e_0, bullet 3 hits e_1 for 0.9!
  const round1 = simulatePartyCombatRound(battle, {
    typingMultiplier: 1,
    hadMistake: false,
    rng: () => 0.01,
  });
  assert.equal(round1.ok, true);
  const playerHits1 = round1.events.filter((e) => e.type === 'attack_hit' && e.isPlayerAttacker);
  assert.equal(playerHits1.length, 3);
  assert.equal(playerHits1[0].defenderUid, 'e_0');
  assert.equal(playerHits1[1].defenderUid, 'e_0');
  assert.equal(playerHits1[2].defenderUid, 'e_1');
  assert.equal(enemy1.dead, true);
  assert.equal(enemy2.hp, 9.1);
  assert.equal(round1.events.some((e) => e.type === 'present_box_gift'), false);

  // Advance to turn 3 -> Present Box triggers (rng=0.01 -> typing_shield +3, rng=0.4 -> ally_atk_buff 1.35x3)
  simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.01 });
  const round3 = simulatePartyCombatRound(battle, {
    typingMultiplier: 1,
    hadMistake: false,
    rng: () => 0.4,
  });
  const giftEv = round3.events.find((e) => e.type === 'present_box_gift' && e.isPlayerAttacker);
  assert.ok(giftEv);
  assert.equal(giftEv.giftKind, 'ally_atk_buff');
  // All 3 rifle bullets on turn 3 dealt 0.9 * 1.5 = 1.35 dmg, then presentAtkBuff consumed
  const playerHits3 = round3.events.filter((e) => e.type === 'attack_hit' && e.isPlayerAttacker);
  assert.equal(playerHits3.length, 3);
  assert.equal(playerHits3[0].dmg, 1.35);
  assert.equal(playerHits3[1].dmg, 1.35);
  assert.equal(playerHits3[2].dmg, 1.35);
  assert.equal(elfUnit.presentAtkBuff, false);
});

test('Advent Calendar veils rewards until claimed, revealing only on opened days', () => {
  const dec11 = ADVENT_CALENDAR_REWARDS.find((r) => r.day === 11);
  const dec24 = ADVENT_CALENDAR_REWARDS.find((r) => r.day === 24);
  const dec25 = ADVENT_CALENDAR_REWARDS.find((r) => r.day === 25);

  // Unclaimed days show mystery box icon and ？？？
  const veiled11 = formatAdventRewardDisplay(dec11, false);
  assert.equal(veiled11.revealed, false);
  assert.equal(veiled11.icon, '🎁');
  assert.equal(veiled11.label, '？？？');

  const veiled24 = formatAdventRewardDisplay(dec24, false);
  assert.equal(veiled24.revealed, false);
  assert.equal(veiled24.icon, '🎁');
  assert.equal(veiled24.label, '？？？');

  const veiled25 = formatAdventRewardDisplay(dec25, false);
  assert.equal(veiled25.revealed, false);
  assert.equal(veiled25.icon, '🎁');
  assert.equal(veiled25.label, '？？？');

  // Once claimed, reveals actual icon and label
  const claimed11 = formatAdventRewardDisplay(dec11, true);
  assert.equal(claimed11.revealed, true);
  assert.equal(claimed11.icon, '🪙');
  assert.equal(claimed11.label, '1,000C');

  const claimed24 = formatAdventRewardDisplay(dec24, true);
  assert.equal(claimed24.revealed, true);
  assert.equal(claimed24.icon, '🎫');
  assert.equal(claimed24.label, 'イブチケット');

  const claimed25 = formatAdventRewardDisplay(dec25, true);
  assert.equal(claimed25.revealed, true);
  assert.equal(claimed25.icon, '🎅');
  assert.equal(claimed25.label, 'プレゼントエルフボール');
});

test('Snow Ball stats and 25% max HP recoil damage on attack', () => {
  const snow = BALL_CATALOG.snow_ball;
  assert.ok(snow);
  assert.equal(snow.rarity, 'uncommon');
  assert.equal(snow.hp, 13);
  assert.equal(snow.atk, 4.5);

  // 25% of 13 HP = 3.25
  const recoil = computeSnowBallRecoilDamage(snow.hp);
  assert.equal(recoil, 3.25);

  const snowUnit = createBattleUnitData(snow, 'snow_1');
  const dummyDefender = createBattleUnitData(BALL_CATALOG.sponge_ball, 'def_1');

  const battle = {
    status: 'active',
    playerTeam: [snowUnit],
    enemyTeam: [dummyDefender],
  };

  const round = simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.5 });
  assert.equal(round.ok, true);

  // Snow Ball attacked and took 3.25 recoil damage
  const recoilEv = round.events.find((e) => e.type === 'snow_ball_recoil');
  assert.ok(recoilEv);
  assert.equal(recoilEv.damage, 3.25);
  assert.equal(recoilEv.hp, 13 - 3.25);
  // dummyDefender subsequently counterattacked for 1 ATK
  assert.equal(snowUnit.hp, 8.75);
});

test('Snow Sponge Ball stats, 25% revive on defeat, and 1-turn freeze every 5 turns', () => {
  const snowSponge = BALL_CATALOG.snow_sponge_ball;
  assert.ok(snowSponge);
  assert.equal(snowSponge.rarity, 'rare');
  assert.equal(snowSponge.hp, 16.5);
  assert.equal(snowSponge.atk, 1.2);

  // 25% of 16.5 HP = 4.125 -> 4.13 rounded
  const reviveHp = computeSnowSpongeReviveHp(snowSponge.hp);
  assert.equal(reviveHp, 4.13);

  // Freeze triggers every 5 turns
  const spongeUnit = createBattleUnitData(snowSponge, 'ss_1');
  for (let turn = 1; turn <= 4; turn++) {
    spongeUnit.turnCounter = turn;
    assert.equal(shouldTriggerSnowSpongeFreeze(spongeUnit), false);
  }
  spongeUnit.turnCounter = 5;
  assert.equal(shouldTriggerSnowSpongeFreeze(spongeUnit), true);

  // Revive in party combat simulation
  const dummyEnemy = createBattleUnitData(BALL_CATALOG.stone_ball, 'e_1');
  spongeUnit.hp = 1; // lethal blow next
  spongeUnit.revived = false;

  const battle = {
    status: 'active',
    playerTeam: [spongeUnit],
    enemyTeam: [dummyEnemy],
  };

  // Turn 5: snow sponge freezes dummyEnemy
  spongeUnit.turnCounter = 4; // next will become turn 5
  const round = simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.5 });
  const freezeEv = round.events.find((e) => e.type === 'snow_sponge_freeze');
  assert.ok(freezeEv);
  assert.equal(freezeEv.turns, 1);
  // Enemy's turn was frozen and incapacitated (frostFreezeTurns ticked 1 -> 0)
  const enemyStatusTick = round.events.find((e) => e.type === 'status_tick' && e.unitUid === dummyEnemy.uid);
  assert.ok(enemyStatusTick);
  assert.equal(enemyStatusTick.statusOutcome.frostFrozen, true);
  assert.equal(enemyStatusTick.statusOutcome.incapacitated, true);
});

test('Christmas Easy battle configuration and reward values', () => {
  assert.deepEqual(XMAS_EASY_ENEMY_BALL_IDS, [
    'snow_ball',
    'snow_ball',
    'snow_ball',
    'snow_ball',
    'snow_sponge_ball',
    'snow_sponge_ball',
    'snow_sponge_ball',
    'snow_sponge_ball',
  ]);
  assert.equal(XMAS_EASY_CLEAR_PRESENTS, 50);
  assert.equal(computeChristmasClearPresents(50, 1), 50);
  assert.equal(computeChristmasClearPresents(50, 2), 100);
});

test('Christmas Normal, Hard, and Nightmare battle configurations and rewards', () => {
  assert.equal(XMAS_NORMAL_CLEAR_PRESENTS, 100);
  assert.deepEqual(XMAS_NORMAL_ENEMIES, {
    ballId: 'snow_sponge_ball',
    level: 25,
    count: 6,
    secondaryBallId: 'icicle_ball',
    secondaryLevel: 15,
    secondaryCount: 2,
  });
  assert.equal(computeChristmasClearPresents(100, 1), 100);
  assert.equal(computeChristmasClearPresents(100, 2), 200);

  assert.equal(XMAS_HARD_CLEAR_PRESENTS, 250);
  assert.deepEqual(XMAS_HARD_ENEMIES, {
    ballId: 'icicle_ball',
    level: 11,
    count: 8,
  });
  assert.equal(computeChristmasClearPresents(250, 1), 250);
  assert.equal(computeChristmasClearPresents(250, 2), 500);

  assert.equal(XMAS_NIGHTMARE_CLEAR_PRESENTS, 800);
  assert.deepEqual(XMAS_NIGHTMARE_ENEMIES, {
    ballId: 'christmas_tree_ball',
    level: 11,
    count: 2,
    secondaryBallId: 'santa_ball',
    secondaryLevel: 35,
    secondaryCount: 2,
  });
  assert.equal(computeChristmasClearPresents(800, 1), 800);
  assert.equal(computeChristmasClearPresents(800, 2), 1600);
});

test('getOwnedEquipItemEntries excludes 0-count items/boosts and returns metadata + equipped state for owned entries', () => {
  // Nothing owned -> empty list
  assert.deepEqual(
    getOwnedEquipItemEntries({
      boostInventory: { mini_coin_boost: 0, normal_coin_boost: 0, normal_present_boost: 0 },
      ownedItems: { eve_ticket: 0 },
      equippedItems: [],
    }),
    []
  );

  // Owned boosts + equipped eve_ticket
  const entries = getOwnedEquipItemEntries({
    boostInventory: { mini_coin_boost: 0, normal_coin_boost: 2, normal_present_boost: 3 },
    ownedItems: { eve_ticket: 1 },
    equippedItems: ['eve_ticket'],
  });
  assert.deepEqual(
    entries.map((e) => [e.id, e.kind, e.count, e.actionLabel, e.isEquipped]),
    [
      ['normal_coin_boost', 'boost', 2, '使う', false],
      ['normal_present_boost', 'boost', 3, '使う', false],
      ['eve_ticket', 'item', 1, '外す', true],
    ]
  );

  // Unequipped eve_ticket shows actionLabel '装備する'
  const unequipped = getOwnedEquipItemEntries({
    boostInventory: {},
    ownedItems: { eve_ticket: 1 },
    equippedItems: [],
  });
  assert.equal(unequipped.length, 1);
  assert.equal(unequipped[0].actionLabel, '装備する');
  assert.equal(unequipped[0].isEquipped, false);
});

test('Christmas Crate purchase (100P), exact drop table boundaries, 1/3/all opening, and Equip visibility', () => {
  assert.equal(CHRISTMAS_CRATE_ID, 'christmas_crate');
  assert.equal(CHRISTMAS_CRATE_PRICE, 100);
  const totalRate = CHRISTMAS_CRATE_DROPS.reduce((acc, d) => acc + d.rate, 0);
  assert.ok(Math.abs(totalRate - 1) < 1e-9);

  // Drop boundary checks: 75% snow, 20% snow_sponge, 4% icicle, 0.9% blizzard, 0.1% christmas_tree
  assert.equal(rollChristmasCrateBallId(() => 0.0), 'snow_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.7499), 'snow_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.75), 'snow_sponge_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.9499), 'snow_sponge_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.95), 'icicle_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.9899), 'icicle_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.99), 'blizzard_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.9989), 'blizzard_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.999), 'christmas_tree_ball');
  assert.equal(rollChristmasCrateBallId(() => 0.99999), 'christmas_tree_ball');

  // Cannot buy if < 100P
  const brokeBuy = purchaseChristmasCrate({ presents: 99, crates: {} }, 1);
  assert.equal(brokeBuy.ok, false);

  // Buy 5 crates for 500P
  const buy5 = purchaseChristmasCrate({ presents: 550, crates: normalizeCrates({}) }, 5);
  assert.equal(buy5.ok, true);
  assert.equal(buy5.presents, 50);
  assert.equal(buy5.crates.christmas_crate, 5);

  let profile = {
    presents: buy5.presents,
    crates: buy5.crates,
    boostInventory: {},
    ownedItems: {},
    equippedItems: [],
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    ballLevels: { sponge_ball: 1 },
  };

  // Equip entries show christmas_crate with count 5 when > 0
  const equipEntries = getOwnedEquipItemEntries(profile);
  const crateEntry = equipEntries.find((e) => e.id === CHRISTMAS_CRATE_ID);
  assert.ok(crateEntry);
  assert.equal(crateEntry.kind, 'crate');
  assert.equal(crateEntry.count, 5);
  assert.equal(crateEntry.actionLabel, '開ける');

  // Open 1 crate
  const seq1 = [0.9995]; // christmas_tree_ball
  let idx1 = 0;
  const open1 = openChristmasCrates(profile, 1, () => seq1[idx1++]);
  assert.equal(open1.ok, true);
  assert.equal(open1.openedCount, 1);
  assert.equal(open1.remainingCrates, 4);
  assert.deepEqual(open1.pulledBallIds, ['christmas_tree_ball']);
  profile = open1.nextProfile;

  // Open 3 crates
  const seq3 = [0.1, 0.8, 0.96];
  let idx3 = 0;
  const open3 = openChristmasCrates(profile, 3, () => seq3[idx3++]);
  assert.equal(open3.ok, true);
  assert.equal(open3.openedCount, 3);
  assert.equal(open3.remainingCrates, 1);
  assert.deepEqual(open3.pulledBallIds, ['snow_ball', 'snow_sponge_ball', 'icicle_ball']);
  profile = open3.nextProfile;

  // Attempting to open 3 with only 1 remaining fails cleanly
  const openTooMany = openChristmasCrates(profile, 3);
  assert.equal(openTooMany.ok, false);

  // Open 'all' opens remaining 1
  const openAll = openChristmasCrates(profile, 'all', () => 0.995);
  assert.equal(openAll.ok, true);
  assert.equal(openAll.openedCount, 1);
  assert.equal(openAll.remainingCrates, 0);
  assert.deepEqual(openAll.pulledBallIds, ['blizzard_ball']);
  profile = openAll.nextProfile;

  // Owned 0 crates -> excluded from getOwnedEquipItemEntries
  assert.equal(
    getOwnedEquipItemEntries(profile).some((e) => e.id === CHRISTMAS_CRATE_ID),
    false
  );
  assert.equal(profile.ownedBalls.includes('christmas_tree_ball'), true);
  assert.equal(profile.ownedBalls.includes('blizzard_ball'), true);
  assert.equal(profile.ownedBalls.includes('icicle_ball'), true);
});

test('Icicle Ball triggers つららアタック every 3 turns with 1T Stun and 2T 75% ATK debuff', () => {
  const icicle = createBattleUnitData(BALL_CATALOG.icicle_ball, 'p_icicle');
  const enemy = createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_sponge');
  enemy.maxHp = 200;
  enemy.hp = 200;
  enemy.atk = 4;
  enemy.baseAtk = 4;

  const battle = {
    status: 'active',
    playerTeam: [icicle],
    enemyTeam: [enemy],
  };

  // Turns 1 & 2: normal attack
  for (let i = 1; i <= 2; i++) {
    icicle.turnCounter = i;
    assert.equal(shouldTriggerIcicleAttack(icicle), false);
  }
  icicle.turnCounter = 0;

  simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.5 });
  assert.equal(enemy.stunTurns, 0);
  assert.equal(enemy.atkDebuffTurns, 0);

  simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.5 });
  assert.equal(enemy.stunTurns, 0);

  // Turn 3: Icicle Attack! Enemy is stunned for its turn in Round 3 and ATK is reduced to 75% (3.0) for 2 turns
  const round3 = simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.5 });
  const icicleHit = round3.events.find((e) => e.type === 'attack_hit' && e.isPlayerAttacker && e.isIcicleAttack);
  assert.ok(icicleHit);
  // Enemy skipped attack due to stun (so no enemy attack_hit in round 3)
  assert.equal(
    round3.events.some((e) => e.type === 'attack_hit' && !e.isPlayerAttacker),
    false
  );
  assert.equal(enemy.atkDebuffTurns, 2);
  assert.equal(enemy.atkMultiplier, 0.75);
  assert.equal(getEffectiveUnitAtk(enemy), 3);

  // applyIcicleAttackDebuffs direct unit test
  const dummy = { dead: false, stunTurns: 0, atkDebuffTurns: 0, atkMultiplier: 1 };
  const deb = applyIcicleAttackDebuffs(dummy);
  assert.equal(deb.applied, true);
  assert.equal(dummy.stunTurns, 1);
  assert.equal(dummy.atkDebuffTurns, 2);
  assert.equal(dummy.atkMultiplier, 0.75);
});

test('Blizzard Ball Charge mode stacks to 4 (no attack) and next word auto-fires ふぶき (2 targets 1.5x + 2T freeze + reset 0)', () => {
  assert.equal(BLIZZARD_CHARGE_MAX, 4);
  assert.equal(BLIZZARD_AOE_MULTIPLIER, 1.5);
  assert.equal(BLIZZARD_FREEZE_TURNS, 2);

  const blizzard = createBattleUnitData(BALL_CATALOG.blizzard_ball, 'p_bliz');
  const enemy1 = createBattleUnitData(BALL_CATALOG.sword_ball, 'e_1'); // Parry shouldn't block non-physical storm
  enemy1.maxHp = 100;
  enemy1.hp = 100;
  enemy1.atk = 1;
  const enemy2 = createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_2');
  enemy2.maxHp = 100;
  enemy2.hp = 100;
  enemy2.atk = 1;
  const enemy3 = createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_3');
  enemy3.maxHp = 100;
  enemy3.hp = 100;

  assert.equal(isFrontBlizzardBall([blizzard]), true);

  const battle = {
    status: 'active',
    playerTeam: [blizzard],
    enemyTeam: [enemy1, enemy2, enemy3],
  };

  // 4 words in 'charge' mode -> charges 1 -> 4 without dealing attack damage
  for (let i = 1; i <= 4; i++) {
    const res = simulatePartyCombatRound(battle, {
      typingMultiplier: 1,
      hadMistake: false,
      actionMode: 'charge',
      rng: () => 0.5,
    });
    assert.equal(res.events.some((e) => e.type === 'blizzard_charge'), true);
    assert.equal(res.events.some((e) => e.type === 'attack_hit' && e.isPlayerAttacker), false);
    assert.equal(blizzard.blizzardCharge, i);
  }
  assert.equal(enemy1.hp, 100);
  assert.equal(enemy2.hp, 100);

  // 5th word (even if actionMode='charge') sees blizzardCharge === 4 and auto-triggers ふぶき!
  const stormRound = simulatePartyCombatRound(battle, {
    typingMultiplier: 1,
    hadMistake: false,
    actionMode: 'charge',
    rng: () => 0.5,
  });
  const stormEv = stormRound.events.find((e) => e.type === 'blizzard_storm');
  assert.ok(stormEv);
  assert.equal(blizzard.blizzardCharge, 0);
  // Damage = 2.1 * 1.5 = 3.15 to enemy1 and enemy2, untouched enemy3
  assert.equal(enemy1.hp, 100 - 3.15);
  assert.equal(enemy2.hp, 100 - 3.15);
  assert.equal(enemy3.hp, 100);
  // Enemy1 was frozen 2 turns (1 turn consumed immediately on enemy1's turn -> 1 turn remaining)
  assert.equal(enemy1.frostFreezeTurns, 1);
  assert.equal(
    stormRound.events.some((e) => e.type === 'attack_hit' && !e.isPlayerAttacker),
    false
  );
});

test('Christmas Tree Ball spawns stacked Present chunk every 2 turns, fires front color skill, and pops 1 per 8 HP lost', () => {
  assert.equal(PRESENT_UNIT_HP, 8);
  assert.equal(PRESENT_UNIT_ATK, 1);
  assert.equal(pickRandomPresentColor(() => 0.0), 'red');
  assert.equal(pickRandomPresentColor(() => 0.4), 'blue');
  assert.equal(pickRandomPresentColor(() => 0.8), 'yellow');

  const tree = createBattleUnitData(BALL_CATALOG.christmas_tree_ball, 'p_tree');
  const enemy = createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_target');
  enemy.maxHp = 200;
  enemy.hp = 200;
  enemy.atk = 0;

  const team = [tree];
  // Turn 1: no spawn
  tree.turnCounter = 1;
  assert.equal(shouldTriggerChristmasTreePresent(tree), false);
  // Turn 2: spawns Red present behind tree
  tree.turnCounter = 2;
  assert.equal(shouldTriggerChristmasTreePresent(tree), true);
  const s1 = addOrStackPresentBehindTree(tree, team, 'red');
  assert.equal(s1.stacked, false);
  assert.equal(team.length, 2);
  const stack = team[1];
  assert.equal(stack.isPresentStack, true);
  assert.deepEqual(stack.presentQueue, ['red']);
  assert.equal(stack.maxHp, 8);
  assert.equal(stack.hp, 8);
  assert.equal(stack.atk, 1);

  // Turn 4: stacks Blue behind Red into SAME single chunk (HP 16, ATK 2)
  const s2 = addOrStackPresentBehindTree(tree, team, 'blue');
  assert.equal(s2.stacked, true);
  assert.equal(team.length, 2);
  assert.deepEqual(stack.presentQueue, ['red', 'blue']);
  assert.equal(stack.maxHp, 16);
  assert.equal(stack.hp, 16);
  assert.equal(stack.atk, 2);

  // Stack front color is 'red' -> triggers burn every 3 turns
  stack.presentFrontTurnCounter = 2;
  assert.equal(shouldTriggerPresentColorSkill(stack).triggered, false);
  stack.presentFrontTurnCounter = 3;
  const redSkill = shouldTriggerPresentColorSkill(stack);
  assert.equal(redSkill.triggered, true);
  assert.equal(redSkill.color, 'red');
  assert.equal(redSkill.effect, 'burn');
  assert.equal(applyPresentColorSkillToTarget(redSkill, enemy), true);
  assert.equal(enemy.burnTurns, 1);

  // Add 3rd box (yellow) -> HP 24, ATK 3
  addOrStackPresentBehindTree(tree, team, 'yellow');
  assert.deepEqual(stack.presentQueue, ['red', 'blue', 'yellow']);
  assert.equal(stack.hp, 24);
  assert.equal(stack.atk, 3);

  // Losing 7 HP -> still 17 HP (> 16), red stays in front
  applyDamageWithShield(stack, 7);
  assert.deepEqual(stack.presentQueue, ['red', 'blue', 'yellow']);

  // Losing 1 more HP -> 16 HP (8 HP lost total!) pops 'red', resets turn counter, 'blue' moves to front, ATK -> 2
  const popRes = applyDamageWithShield(stack, 1);
  assert.deepEqual(popRes.poppedPresentColors, ['red']);
  assert.deepEqual(stack.presentQueue, ['blue', 'yellow']);
  assert.equal(stack.presentFrontTurnCounter, 0);
  assert.equal(stack.atk, 2);

  // Blue in front -> triggers 1T freeze every 3 turns
  stack.presentFrontTurnCounter = 3;
  const blueSkill = shouldTriggerPresentColorSkill(stack);
  assert.equal(blueSkill.triggered, true);
  assert.equal(blueSkill.color, 'blue');
  assert.equal(blueSkill.effect, 'freeze');
  applyPresentColorSkillToTarget(blueSkill, enemy);
  assert.equal(enemy.frostFreezeTurns, 1);

  // Deal 8 more damage -> pops 'blue', 'yellow' moves to front, ATK -> 1
  const popRes2 = applyDamageWithShield(stack, 8);
  assert.deepEqual(popRes2.poppedPresentColors, ['blue']);
  assert.deepEqual(stack.presentQueue, ['yellow']);
  assert.equal(stack.atk, 1);

  // Yellow in front -> triggers 1T stun every 4 turns (not at 3)
  stack.presentFrontTurnCounter = 3;
  assert.equal(shouldTriggerPresentColorSkill(stack).triggered, false);
  stack.presentFrontTurnCounter = 4;
  const yellowSkill = shouldTriggerPresentColorSkill(stack);
  assert.equal(yellowSkill.triggered, true);
  assert.equal(yellowSkill.color, 'yellow');
  assert.equal(yellowSkill.effect, 'stun');
  applyPresentColorSkillToTarget(yellowSkill, enemy);
  assert.equal(enemy.stunTurns, 1);

  // Lethal damage clears remaining queue
  const popFinal = applyDamageWithShield(stack, 10);
  assert.equal(stack.dead, true);
  assert.deepEqual(popFinal.poppedPresentColors, ['yellow']);
  assert.deepEqual(syncPresentStackAfterDamage(stack).poppedColors, []);
});

test('Normal Present Boost shop price is 750P and Frost Heal Crate (1000P) rolls 99% Present Ball / 1% Upgraded Titan Present Ball', () => {
  assert.equal(PRESENT_BOOST_ITEMS.normal_present_boost.price, 750);
  assert.equal(FROST_HEAL_CRATE_ID, 'frost_heal_crate');
  assert.equal(FROST_HEAL_CRATE_PRICE, 1000);
  const totalRate = FROST_HEAL_CRATE_DROPS.reduce((acc, d) => acc + d.rate, 0);
  assert.ok(Math.abs(totalRate - 1) < 1e-9);

  assert.equal(rollCrateBallId(FROST_HEAL_CRATE_ID, () => 0.0), 'present_ball');
  assert.equal(rollCrateBallId(FROST_HEAL_CRATE_ID, () => 0.9899), 'present_ball');
  assert.equal(rollCrateBallId(FROST_HEAL_CRATE_ID, () => 0.99), 'upgraded_titan_present_ball');
  assert.equal(rollCrateBallId(FROST_HEAL_CRATE_ID, () => 0.9999), 'upgraded_titan_present_ball');

  const failBuy = purchaseFrostHealCrate({ presents: 999, crates: {} }, 1);
  assert.equal(failBuy.ok, false);

  const buy2 = purchaseFrostHealCrate({ presents: 2500, crates: {} }, 2);
  assert.equal(buy2.ok, true);
  assert.equal(buy2.presents, 500);
  assert.equal(buy2.crates.frost_heal_crate, 2);

  const profile = {
    presents: buy2.presents,
    crates: buy2.crates,
    boostInventory: {},
    ownedItems: {},
    equippedItems: [],
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    ballLevels: { sponge_ball: 1 },
  };
  const equipEntry = getOwnedEquipItemEntries(profile).find((e) => e.id === FROST_HEAL_CRATE_ID);
  assert.ok(equipEntry);
  assert.equal(equipEntry.count, 2);
  assert.equal(equipEntry.actionLabel, '開ける');

  const seq = [0.5, 0.995];
  let idx = 0;
  const openAll = openFrostHealCrates(profile, 'all', () => seq[idx++]);
  assert.equal(openAll.ok, true);
  assert.equal(openAll.openedCount, 2);
  assert.equal(openAll.remainingCrates, 0);
  assert.deepEqual(openAll.pulledBallIds, ['present_ball', 'upgraded_titan_present_ball']);
  assert.equal(openAll.nextProfile.ownedBalls.includes('present_ball'), true);
  assert.equal(openAll.nextProfile.ownedBalls.includes('upgraded_titan_present_ball'), true);
});

test('Santa Ball bench 4-turn support (heal, 1.4x ATK buff, enemy front 1T stun) and front death +10% maxHP boost', () => {
  const frontAlly = createBattleUnitData(BALL_CATALOG.sponge_ball, 'p_0');
  const santa = createBattleUnitData(BALL_CATALOG.santa_ball, 'p_1');
  const wall = { uid: 'p_wall', isWall: true, dead: false, hp: 10, maxHp: 10, atk: 0 };
  const enemyFront = createBattleUnitData(BALL_CATALOG.stone_ball, 'e_0');

  frontAlly.hp = 5;
  // Bench turns 1..3 do not trigger
  for (let i = 1; i <= 3; i++) {
    const res = resolveSantaBenchTurn(santa, [frontAlly, santa], [enemyFront]);
    assert.equal(res.triggered, false);
    assert.equal(res.benchTurnCounter, i);
  }
  // Bench turn 4 -> heal 10% of maxHp (10 -> +1 HP)
  const healRes = resolveSantaBenchTurn(santa, [frontAlly, santa], [enemyFront], Math.random, 'heal');
  assert.equal(healRes.triggered, true);
  assert.equal(healRes.effect, 'heal');
  assert.equal(healRes.healed, 1);
  assert.equal(frontAlly.hp, 6);

  // Bench turn 8 -> ATK 1.4x buff for 2 turns
  santa.benchTurnCounter = 7;
  const atkRes = resolveSantaBenchTurn(santa, [frontAlly, santa], [enemyFront], Math.random, 'atk_buff');
  assert.equal(atkRes.triggered, true);
  assert.equal(atkRes.effect, 'atk_buff');
  assert.equal(frontAlly.atkBuffTurns, 2);
  assert.equal(frontAlly.atkBuffMultiplier, 1.4);

  // Bench turn 12 -> 1T stun on enemy front
  santa.benchTurnCounter = 11;
  const stunRes = resolveSantaBenchTurn(santa, [frontAlly, santa], [enemyFront], Math.random, 'stun');
  assert.equal(stunRes.triggered, true);
  assert.equal(stunRes.effect, 'stun');
  assert.equal(stunRes.targetTeam, 'enemy');
  assert.equal(stunRes.targetUid, enemyFront.uid);
  assert.equal(enemyFront.stunTurns, 1);

  // Front Santa death increases living non-wall teammates maxHp +10%
  frontAlly.dead = true;
  frontAlly.hp = 0;
  const backAlly = createBattleUnitData(BALL_CATALOG.sponge_ball, 'p_2');
  backAlly.hp = 8;
  santa.dead = true;
  santa.hp = 0;
  const deathBoost = applySantaDeathMaxHpBoost(santa, [frontAlly, santa, wall, backAlly], {
    wasEaten: false,
  });
  assert.equal(deathBoost.triggered, true);
  assert.equal(deathBoost.updatedAllies.length, 1);
  assert.equal(backAlly.maxHp, 11);
  assert.equal(backAlly.hp, 9);
  assert.equal(wall.maxHp, 10);

  // Bench Santa death (living unit ahead) does NOT trigger maxHp boost
  const livingFront = createBattleUnitData(BALL_CATALOG.sponge_ball, 'p_live');
  const benchDeadSanta = createBattleUnitData(BALL_CATALOG.santa_ball, 'p_s2');
  benchDeadSanta.dead = true;
  const benchDeath = applySantaDeathMaxHpBoost(benchDeadSanta, [livingFront, benchDeadSanta], {
    wasEaten: false,
  });
  assert.equal(benchDeath.triggered, false);
});

test('Present Ball death reward roll and Upgraded Titan Present Ball 2T stacking debuffs + death clear', () => {
  const c1000 = rollPresentBallDeathReward(() => 0.1);
  assert.equal(c1000.rewardType, 'coins_1000');
  assert.equal(c1000.coins, 1000);
  const bMini = rollPresentBallDeathReward(() => 0.9);
  assert.equal(bMini.rewardType, 'mini_coin_boost');
  assert.equal(bMini.boostId, 'mini_coin_boost');

  const titan = createBattleUnitData(BALL_CATALOG.upgraded_titan_present_ball, 'p_titan');
  const enemy = createBattleUnitData(BALL_CATALOG.sponge_ball, 'e_target');
  enemy.atk = 10;
  enemy.baseAtk = 10;

  titan.turnCounter = 1;
  assert.equal(shouldTriggerTitanPresentDebuff(titan), false);
  titan.turnCounter = 2;
  assert.equal(shouldTriggerTitanPresentDebuff(titan), true);

  // Stack ATK down 6 times -> caps at -50%
  for (let i = 0; i < 6; i++) {
    applyTitanPresentDebuff(titan, enemy, Math.random, 'atk_down');
  }
  assert.equal(enemy.titanAtkDebuffPct, 0.5);
  assert.equal(getEffectiveUnitAtk(enemy), 5);

  // Stack vuln up 6 times -> caps at +50%
  for (let i = 0; i < 6; i++) {
    applyTitanPresentDebuff(titan, enemy, Math.random, 'vuln_up');
  }
  assert.equal(enemy.titanVulnPct, 0.5);
  assert.equal(getEffectiveIncomingDamageMultiplier(enemy), 1.5);

  // Stack miss chance -> 35%, 40%, ..., caps at 75%
  applyTitanPresentDebuff(titan, enemy, Math.random, 'miss_up');
  assert.equal(enemy.titanMissChancePct, 35);
  applyTitanPresentDebuff(titan, enemy, Math.random, 'miss_up');
  assert.equal(enemy.titanMissChancePct, 40);
  for (let i = 0; i < 10; i++) {
    applyTitanPresentDebuff(titan, enemy, Math.random, 'miss_up');
  }
  assert.equal(enemy.titanMissChancePct, 75);

  // Clearing on Titan death removes all debuffs from that Titan
  const cleared = clearTitanPresentDebuffsBySource(titan.uid, [enemy]);
  assert.equal(cleared.length, 1);
  assert.equal(enemy.titanAtkDebuffPct, 0);
  assert.equal(enemy.titanVulnPct, 0);
  assert.equal(enemy.titanMissChancePct, 0);
  assert.equal(getEffectiveUnitAtk(enemy), 10);
  assert.equal(getEffectiveIncomingDamageMultiplier(enemy), 1);
});




