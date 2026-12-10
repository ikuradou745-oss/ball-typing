import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  ADVENT_CALENDAR_REWARDS,
  claimAdventCalendarDay,
  getJstCalendarDate,
  hasEquippedItem,
  isAdventDayUnlocked,
  normalizeAdventClaimedDays,
  splitChristmasNameChars,
  toggleEquipItem,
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
  computeScaledStatsForLevel,
  consumePresentAtkBuff,
  formatAtkDisplay,
  getAttackMultiHitCount,
  getEffectiveUnitAtk,
  resolvePresentBoxGift,
  shouldTriggerPresentBox,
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
