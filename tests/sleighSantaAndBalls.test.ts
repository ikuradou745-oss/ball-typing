import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BALL_CATALOG,
  MINI_PRESENT_SPEC,
  RARITY_STYLES,
  SLEIGH_SANTA_BOSS_SPEC,
} from '../assets/ballImages.js';
import {
  BOSS_SANTA_CRATE_ID,
  BOSS_SANTA_CRATE_PRICE,
  BOSS_SANTA_TICKET_PRICE,
  SLEIGH_SANTA_CURSES,
  UPGRADED_SANTA_TICKETS_COST,
  applySleighSantaReward,
  dealSleighSantaCards,
  exchangeUpgradedSleighSantaBall,
  openBossSantaCrates,
  purchaseBossSantaCrates,
  purchaseBossSantaTicket,
  getAdjustedSleighSantaReward,
  getSleighSantaWinBonusBluePresents,
  rollSleighSantaReward,
} from '../lib/christmasEventHelpers.js';
import {
  addOrStackMiniPresentBehindSock,
  applyCandyCaneHeal,
  applyDamageWithShield,
  applyGingerbreadHeal,
  doesFrontAbilitySkipAttack,
  getEffectiveIncomingDamageMultiplier,
  getEffectiveUnitAtk,
  getTurnShotCountAndMult,
  processStartOfTurnStatuses,
  resolveSleighSantaPresent,
  resolveTitanSantaGift,
  shouldTriggerCandyCaneHeal,
  shouldTriggerGingerbreadArrow,
  shouldTriggerGingerbreadHeal,
  shouldTriggerLedLightIllumination,
  shouldTriggerSleighSantaPresent,
  shouldTriggerSockMiniPresent,
  shouldTriggerTitanSantaGiftThrow,
  shouldTriggerUpgradedSleighTitanAoe,
  shouldTriggerUpgradedSleighTitanRush,
} from '../lib/ballCombatHelpers.js';
import {
  deserializeBattleState,
  serializeBattleState,
} from '../lib/ballProgressHelpers.js';
import {
  canBuyerPurchaseMarketListing,
  getMinMarketPrice,
  getRequiredMarketCopiesForRarity,
  getRequiredTradeCopiesForRarity,
  validateBallForMarketSale,
} from '../lib/tradeHelpers.js';

test('Sleigh Santa card dealing, win/loss drop tables, and reward application', () => {
  assert.equal(SLEIGH_SANTA_CURSES.length, 5);
  const dealt = dealSleighSantaCards(() => 0.2);
  assert.equal(dealt.length, 3);
  const uniqueIds = new Set(dealt.map((c) => c.id));
  assert.equal(uniqueIds.size, 3);

  // Win drop table boundaries: 55% blue 100, 40% blue 300, 4% crate x5, 1% ticket x1
  assert.deepEqual(rollSleighSantaReward(true, () => 0.0), {
    type: 'blue_presents',
    amount: 100,
    rate: 0.55,
    label: '青プレゼント ×100',
  });
  assert.equal(rollSleighSantaReward(true, () => 0.60).amount, 300);
  assert.equal(rollSleighSantaReward(true, () => 0.96).type, 'crate');
  assert.equal(rollSleighSantaReward(true, () => 0.96).amount, 5);
  assert.equal(rollSleighSantaReward(true, () => 0.995).type, 'ticket');

  // Loss drop table boundaries: 75% blue 25, 20% blue 100, 4% crate x1, 0.99% crate x3, 0.01% ticket x1
  assert.equal(rollSleighSantaReward(false, () => 0.1).amount, 25);
  assert.equal(rollSleighSantaReward(false, () => 0.80).amount, 100);
  assert.equal(rollSleighSantaReward(false, () => 0.96).type, 'crate');
  assert.equal(rollSleighSantaReward(false, () => 0.96).amount, 1);
  assert.equal(rollSleighSantaReward(false, () => 0.992).type, 'crate');
  assert.equal(rollSleighSantaReward(false, () => 0.992).amount, 3);
  assert.equal(rollSleighSantaReward(false, () => 0.99995).type, 'ticket');

  let prof = { bluePresents: 10, bossSantaTickets: 0, crates: {} };
  prof = applySleighSantaReward(prof, { type: 'blue_presents', amount: 300 }).nextProfile;
  assert.equal(prof.bluePresents, 310);
  prof = applySleighSantaReward(prof, { type: 'crate', crateId: BOSS_SANTA_CRATE_ID, amount: 5 }).nextProfile;
  assert.equal(prof.crates[BOSS_SANTA_CRATE_ID], 5);
  prof = applySleighSantaReward(prof, { type: 'ticket', amount: 1 }).nextProfile;
  assert.equal(prof.bossSantaTickets, 1);
});

test('Santa Shop purchases, bulk crates, ticket exchange, and crate drops', () => {
  const richProfile = {
    bluePresents: BOSS_SANTA_CRATE_PRICE * 5 + BOSS_SANTA_TICKET_PRICE,
    bossSantaTickets: 9,
    crates: {},
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    ballLevels: { sponge_ball: 1 },
  };

  const failBuy = purchaseBossSantaCrates({ bluePresents: 99 }, 1);
  assert.equal(failBuy.ok, false);

  const buyCrates = purchaseBossSantaCrates(richProfile, 5);
  assert.equal(buyCrates.ok, true);
  assert.equal(buyCrates.nextProfile.crates[BOSS_SANTA_CRATE_ID], 5);
  assert.equal(buyCrates.nextProfile.bluePresents, BOSS_SANTA_TICKET_PRICE);

  const buyTicket = purchaseBossSantaTicket(buyCrates.nextProfile, 1);
  assert.equal(buyTicket.ok, true);
  assert.equal(buyTicket.nextProfile.bluePresents, 0);
  assert.equal(buyTicket.nextProfile.bossSantaTickets, UPGRADED_SANTA_TICKETS_COST);

  const failEx = exchangeUpgradedSleighSantaBall({ bossSantaTickets: 9 });
  assert.equal(failEx.ok, false);

  const exchangeRes = exchangeUpgradedSleighSantaBall(buyTicket.nextProfile);
  assert.equal(exchangeRes.ok, true);
  assert.equal(exchangeRes.nextProfile.bossSantaTickets, 0);
  assert.equal(exchangeRes.nextProfile.ownedBalls.includes('upgraded_sleigh_titan_santa_ball'), true);
  assert.equal(exchangeRes.nextProfile.ballCounts.upgraded_sleigh_titan_santa_ball, 1);

  const openRes = openBossSantaCrates(exchangeRes.nextProfile, 5, () => 0.9995);
  assert.equal(openRes.ok, true);
  assert.equal(openRes.remainingCrates, 0);
  assert.equal(openRes.pulledBallIds.every((id) => id === 'present_titan_santa_ball'), true);
  assert.equal(openRes.nextProfile.ballCounts.present_titan_santa_ball, 5);
});

test('godly rarity styling, minimum market price (100k), and 4+ rarity gate rules', () => {
  assert.equal(RARITY_STYLES.godly.label, 'ゴッドリー');
  assert.equal(BALL_CATALOG.present_titan_santa_ball.rarity, 'godly');
  assert.equal(BALL_CATALOG.upgraded_sleigh_titan_santa_ball.rarity, 'unique');

  assert.equal(getMinMarketPrice('legend'), 10000);
  assert.equal(getMinMarketPrice('mythic'), 50000);
  assert.equal(getMinMarketPrice('godly'), 100000);

  assert.equal(getRequiredTradeCopiesForRarity('godly'), 4);
  assert.equal(getRequiredMarketCopiesForRarity('godly'), 4);

  const blockCheck = validateBallForMarketSale(
    'present_titan_santa_ball',
    { ownedBalls: ['present_titan_santa_ball'], ballCounts: { present_titan_santa_ball: 3 }, ballLevels: { present_titan_santa_ball: 1 } },
    0,
    100000,
    BALL_CATALOG
  );
  assert.equal(blockCheck.ok, false);

  const okCheck = validateBallForMarketSale(
    'present_titan_santa_ball',
    { ownedBalls: ['present_titan_santa_ball'], ballCounts: { present_titan_santa_ball: 4 }, ballLevels: { present_titan_santa_ball: 1 } },
    0,
    100000,
    BALL_CATALOG
  );
  assert.equal(okCheck.ok, true);

  const buyerFail = canBuyerPurchaseMarketListing(
    { coins: 200000, ownedBalls: ['present_titan_santa_ball'], ballCounts: { present_titan_santa_ball: 3 } },
    { sellerId: 's1', itemKind: 'ball', ballId: 'present_titan_santa_ball', rarity: 'godly', price: 100000 },
    'b1',
    BALL_CATALOG
  );
  assert.equal(buyerFail.ok, false);
});

test('All 6 new balls, Mini Present stacking, and Sleigh Santa Boss abilities', () => {
  // 1. Candy Cane Ball: heals to full and halves ATK once when HP <= 50%
  const cane = { ballId: 'candy_cane_ball', maxHp: 11, hp: 5.5, baseAtk: 2.1, atk: 2.1, dead: false, usedCandyCaneHeal: false };
  assert.equal(shouldTriggerCandyCaneHeal(cane), true);
  const caneHeal = applyCandyCaneHeal(cane);
  assert.equal(caneHeal.healed, 5.5);
  assert.equal(cane.hp, 11);
  assert.equal(cane.atk, 1.05);
  assert.equal(shouldTriggerCandyCaneHeal(cane), false);

  // Non-Candy Cane balls (allies, enemies, bosses, tokens) must NEVER trigger Candy Cane full-heal
  const otherBall = { ballId: 'sponge_ball', maxHp: 100, hp: 10, baseAtk: 5, atk: 5, dead: false, usedCandyCaneHeal: false };
  assert.equal(shouldTriggerCandyCaneHeal(otherBall), false);
  assert.equal(applyCandyCaneHeal(otherBall).healed, 0);
  assert.equal(otherBall.hp, 10);
  assert.equal(otherBall.atk, 5);
  const bossBall = { ballId: 'sleigh_santa', maxHp: 280, hp: 100, baseAtk: 6, atk: 6, dead: false, usedCandyCaneHeal: false };
  assert.equal(shouldTriggerCandyCaneHeal(bossBall), false);
  assert.equal(applyCandyCaneHeal(bossBall).healed, 0);
  assert.equal(bossBall.hp, 100);
  const miniToken = { ballId: 'candy_cane_ball', isMiniPresent: true, maxHp: 10, hp: 1, atk: 1, dead: false, usedCandyCaneHeal: false };
  assert.equal(shouldTriggerCandyCaneHeal(miniToken), false);

  // 2. LED Light Ball: every 3T -> 4 hits of 0.5 ATK (1.0x per shot)
  const led = { ballId: 'led_light_ball', turnCounter: 3, dead: false };
  assert.equal(shouldTriggerLedLightIllumination(led), true);
  assert.deepEqual(getTurnShotCountAndMult(led), { shotCount: 4, dmgMult: 1, mode: 'led_illumination' });

  // 3. Sock Ball & Mini Present stacking (must NOT full-heal damaged stack)
  const sock = { uid: 'p_0', ballId: 'sock_ball', turnCounter: 2, dead: false };
  assert.equal(shouldTriggerSockMiniPresent(sock), true);
  const team = [sock];
  const s1 = addOrStackMiniPresentBehindSock(sock, team);
  assert.equal(s1.stacked, false);
  assert.ok(s1.miniUnit);
  assert.ok(s1.stackUnit);
  assert.ok(s1.miniUnit.svg.includes('<svg'));
  assert.equal(team.length, 2);
  assert.equal(team[1].ballId, 'mini_present');
  assert.equal(team[1].hp, MINI_PRESENT_SPEC.hp);
  assert.equal(team[1].atk, MINI_PRESENT_SPEC.atk);
  team[1].hp = 2; // damaged before stacking
  const s2 = addOrStackMiniPresentBehindSock(sock, team);
  assert.equal(s2.stacked, true);
  assert.equal(s2.stackCount, 2);
  assert.equal(team[1].maxHp, 10);
  assert.equal(team[1].hp, 7); // 2 + 5, NOT full-healed to 10
  assert.equal(team[1].atk, 1);

  // 4. Gingerbread Ball: heals 15% every 6-8T, piercing arrow every 3T
  const ginger = { ballId: 'gingerbread_ball', maxHp: 40, hp: 20, turnCounter: 7, nextGingerHealTurn: 7, dead: false };
  assert.equal(shouldTriggerGingerbreadHeal(ginger), true);
  const gHeal = applyGingerbreadHeal(ginger, () => 0); // +6 => 13
  assert.equal(gHeal.healAmount, 6);
  assert.equal(ginger.hp, 26);
  assert.equal(ginger.nextGingerHealTurn, 13);
  assert.equal(shouldTriggerGingerbreadArrow({ ballId: 'gingerbread_ball', turnCounter: 6, dead: false }), true);

  // 5. Present Titan Santa Ball: odd turns skip attack to prep, even turns throw 1 of 5 gifts
  assert.equal(doesFrontAbilitySkipAttack('present_titan_santa_ball', 1), true);
  assert.equal(doesFrontAbilitySkipAttack('present_titan_santa_ball', 2), false);
  assert.equal(shouldTriggerTitanSantaGiftThrow({ ballId: 'present_titan_santa_ball', turnCounter: 2, dead: false }), true);
  const pt = { ballId: 'present_titan_santa_ball', atk: 6 };
  const victim = { hp: 30, maxHp: 30, burnTurns: 0, atkDebuffTurns: 0, atkMultiplier: 1, damageTakenVulnTurns: 0, damageTakenVulnMult: 1, stunTurns: 0, poisonStacks: 0, poisonHalfAtk: 0, poisonTurns: 0, dead: false };
  const blueGift = resolveTitanSantaGift(pt, victim, Math.random, 'blue');
  assert.equal(blueGift.vulnApplied, true);
  assert.equal(getEffectiveIncomingDamageMultiplier(victim), 1.75);
  assert.equal(resolveTitanSantaGift(pt, victim, Math.random, 'black').damage, 12);
  const whiteGift = resolveTitanSantaGift(pt, victim, Math.random, 'white');
  assert.equal(whiteGift.poisonApplied, true);
  assert.equal(victim.poisonTurns, 2);
  const ptStatus = processStartOfTurnStatuses(victim);
  assert.equal(ptStatus.poisonDamage, 3);
  assert.equal(victim.poisonTurns, 1);
  assert.equal(victim.damageTakenVulnTurns, 2);
  // 2nd tick expires White Present finite poison
  const ptStatus2 = processStartOfTurnStatuses(victim);
  assert.equal(ptStatus2.poisonDamage, 3);
  assert.equal(victim.poisonTurns, 0);
  assert.equal(victim.poisonStacks, 0);
  assert.equal(victim.poisonHalfAtk, 0);
  // 3rd tick expires blue gift vuln and resets mult
  processStartOfTurnStatuses(victim);
  assert.equal(victim.damageTakenVulnTurns, 0);
  assert.equal(victim.damageTakenVulnMult, 1);
  // sleighBlueVulnTurns must NOT be cleared prematurely by start-of-turn player tick
  victim.sleighBlueVulnTurns = 1;
  victim.sleighBlueVulnMult = 1.25;
  processStartOfTurnStatuses(victim);
  assert.equal(victim.sleighBlueVulnTurns, 1);

  // 6. Upgraded Sleigh Titan Santa Ball: 4T AoE, 10T 4x rush
  const usts = { ballId: 'upgraded_sleigh_titan_santa_ball', turnCounter: 4, dead: false };
  assert.equal(shouldTriggerUpgradedSleighTitanAoe(usts), true);
  assert.equal(shouldTriggerUpgradedSleighTitanRush({ ballId: 'upgraded_sleigh_titan_santa_ball', turnCounter: 10, dead: false }), true);
  assert.deepEqual(
    getTurnShotCountAndMult({ ballId: 'upgraded_sleigh_titan_santa_ball', turnCounter: 10, dead: false }),
    { shotCount: 1, dmgMult: 4, mode: 'sleigh_rush' }
  );

  // 7. Sleigh Santa Boss + Curse ATK 75% + Blue box vulnerability
  assert.equal(SLEIGH_SANTA_BOSS_SPEC.hp, 280);
  assert.equal(SLEIGH_SANTA_BOSS_SPEC.atk, 6);
  assert.equal(getSleighSantaWinBonusBluePresents(false), 500);
  assert.equal(getSleighSantaWinBonusBluePresents(true), 250);
  const winBonusRes = applySleighSantaReward(
    { bluePresents: 0, bossSantaTickets: 0, crates: {} },
    { type: 'blue_presents', amount: 100 },
    { winBonusBluePresents: getSleighSantaWinBonusBluePresents(false) }
  );
  assert.equal(winBonusRes.nextProfile.bluePresents, 600);
  // All event balls excluded from VS
  for (const id of [
    'candy_cane_ball',
    'led_light_ball',
    'sock_ball',
    'gingerbread_ball',
    'present_titan_santa_ball',
    'upgraded_sleigh_titan_santa_ball',
  ]) {
    assert.equal(BALL_CATALOG[id].excludeFromVs, true);
  }
  const boss = { ballId: 'sleigh_santa', atk: 6, turnCounter: 3, dead: false };
  assert.equal(shouldTriggerSleighSantaPresent(boss), true);
  const pTarget = { hp: 20, maxHp: 20, atk: 4, sleighAtk75Turns: 5, sleighBlueVulnTurns: 0, sleighBlueVulnMult: 1, stunTurns: 0, dead: false };
  assert.equal(getEffectiveUnitAtk(pTarget), 3);
  const redPresent = resolveSleighSantaPresent(boss, pTarget, Math.random, 'red');
  assert.equal(redPresent.rawDamage, 13.5);
  resolveSleighSantaPresent(boss, pTarget, Math.random, 'blue');
  assert.equal(pTarget.sleighBlueVulnTurns, 1);
  assert.equal(getEffectiveIncomingDamageMultiplier(pTarget), 1.25);
  const shieldDmg = applyDamageWithShield(pTarget, 5);
  assert.equal(shieldDmg.hpDamage, 5);

  // Easy mode reward halving
  const regularReward = { type: 'blue_presents', amount: 100 };
  assert.equal(getAdjustedSleighSantaReward(regularReward, false).amount, 100);
  assert.equal(getAdjustedSleighSantaReward(regularReward, true).amount, 50);
  const crateReward = { type: 'crate', crateId: BOSS_SANTA_CRATE_ID, amount: 5 };
  assert.equal(getAdjustedSleighSantaReward(crateReward, true).amount, 3);
});

test('Battle serialization round-trips Sleigh Santa curses, easy mode, ability seal, and mini_present units', () => {
  const snapshot = serializeBattleState({
    sessionId: 42,
    battleMode: 'sleigh_santa',
    isEndless: false,
    isRaid: false,
    isSleighSanta: true,
    isSleighSantaEasy: true,
    sleighCurses: ['slot_limit_3', 'disable_ability_5_turns'],
    sleighDisableAbilityTurns: 4,
    isChristmasBattle: false,
    wave: 1,
    startWave: 1,
    playerTeam: [
      {
        uid: 'p_0',
        ballId: 'sock_ball',
        hp: 30,
        maxHp: 30,
        level: 1,
        sleighAtk75Turns: 3,
        usedCandyCaneHeal: true,
        nextGingerHealTurn: 12,
        poisonTurns: 2,
        sleighBlueVulnTurns: 1,
        sleighBlueVulnMult: 1.25,
        damageTakenVulnTurns: 3,
        damageTakenVulnMult: 1.75,
      },
      {
        uid: 'p_0_mini',
        ballId: 'mini_present',
        isMinion: true,
        isMiniPresent: true,
        hp: 10,
        maxHp: 10,
        atk: 1,
        stackCount: 2,
        ownerUid: 'p_0',
        level: 1,
      },
    ],
    enemyTeam: [
      {
        uid: 'e_sleigh_santa',
        ballId: 'sleigh_santa',
        hp: 100,
        maxHp: 120,
        atk: 4.5,
        turnCounter: 2,
        level: 1,
      },
    ],
    currentWord: { romaji: 'santa', display: 'サンタ' },
    typedIndex: 0,
    turn: 'player',
  });

  const restored = deserializeBattleState(snapshot, BALL_CATALOG, '');
  assert.ok(restored);
  assert.equal(restored.battleState.isSleighSanta, true);
  assert.equal(restored.battleState.isSleighSantaEasy, true);
  assert.deepEqual(restored.battleState.sleighCurses, ['slot_limit_3', 'disable_ability_5_turns']);
  assert.equal(restored.battleState.sleighDisableAbilityTurns, 4);
  assert.equal(restored.battleState.playerTeam[0].sleighAtk75Turns, 3);
  assert.equal(restored.battleState.playerTeam[0].usedCandyCaneHeal, true);
  assert.equal(restored.battleState.playerTeam[0].nextGingerHealTurn, 12);
  assert.equal(restored.battleState.playerTeam[0].poisonTurns, 2);
  assert.equal(restored.battleState.playerTeam[0].sleighBlueVulnMult, 1.25);
  assert.equal(restored.battleState.playerTeam[0].damageTakenVulnMult, 1.75);
  assert.equal(restored.battleState.playerTeam[1].ballId, 'mini_present');
  assert.equal(restored.battleState.playerTeam[1].isMiniPresent, true);
  assert.equal(restored.battleState.playerTeam[1].ownerUid, 'p_0');
  assert.equal(restored.battleState.playerTeam[1].stackCount, 2);
  assert.equal(restored.battleState.playerTeam[1].hp, 10);
  assert.equal(restored.battleState.enemyTeam[0].ballId, 'sleigh_santa');
  assert.equal(restored.battleState.enemyTeam[0].hp, 100);
  assert.equal(restored.battleState.enemyTeam[0].atk, 4.5);
  assert.ok(restored.battleState.playerTeam[1].svg.includes('<svg'));
});
