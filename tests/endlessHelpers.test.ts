import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  ENDLESS_CHECKPOINT_WAVES,
  ENDLESS_FIRST_PLACE_BALL_ID,
  ENDLESS_FIRST_PLACE_COINS,
  buildEndlessEnemySpecs,
  computeUnclaimedEndlessRewards,
  findEndlessRemovalTarget,
  getCompletedJstWeekKeys,
  getEndlessRewardForRank,
  getEndlessWaveConfig,
  getImplementedEndlessRarities,
  getJstSaturdayWeekKey,
  getUnlockedEndlessCheckpoints,
  listEndlessRankRewards,
  normalizeEndlessScoreDoc,
  normalizeEndlessStartWave,
  rankEndlessLeaderboard,
  shiftJstWeekKey,
} from '../lib/endlessHelpers.js';

test('getImplementedEndlessRarities excludes unique and lists implemented non-unique tiers', () => {
  const rarities = getImplementedEndlessRarities(BALL_CATALOG);
  assert.deepEqual(rarities, ['common', 'uncommon', 'rare', 'super_rare', 'legend']);
  assert.equal(rarities.includes('unique'), false);
});

test('getEndlessWaveConfig follows the adjusted wave tiers (1-39) and scales level +1/wave at 40+ then ball count +1 after Lv50', () => {
  // 1-3: Lv1 common x4
  assert.deepEqual(getEndlessWaveConfig(1, BALL_CATALOG), {
    wave: 1,
    rarity: 'common',
    enemyCount: 4,
    enemyLevel: 1,
    groups: [{ rarity: 'common', count: 4, level: 1 }],
  });
  assert.deepEqual(getEndlessWaveConfig(3, BALL_CATALOG).enemyLevel, 1);

  // 4-5: Lv10 common x4
  assert.deepEqual(getEndlessWaveConfig(4, BALL_CATALOG), {
    wave: 4,
    rarity: 'common',
    enemyCount: 4,
    enemyLevel: 10,
    groups: [{ rarity: 'common', count: 4, level: 10 }],
  });

  // 6-9: Lv25 common x4
  assert.deepEqual(getEndlessWaveConfig(6, BALL_CATALOG), {
    wave: 6,
    rarity: 'common',
    enemyCount: 4,
    enemyLevel: 25,
    groups: [{ rarity: 'common', count: 4, level: 25 }],
  });
  assert.deepEqual(getEndlessWaveConfig(9, BALL_CATALOG).enemyLevel, 25);

  // 10-14: Lv10 common x2 + uncommon x2
  assert.deepEqual(getEndlessWaveConfig(10, BALL_CATALOG), {
    wave: 10,
    rarity: 'uncommon',
    enemyCount: 4,
    enemyLevel: 10,
    groups: [
      { rarity: 'common', count: 2, level: 10 },
      { rarity: 'uncommon', count: 2, level: 10 },
    ],
  });

  // 15-19: Lv25 common x2 + uncommon x2
  assert.deepEqual(getEndlessWaveConfig(15, BALL_CATALOG), {
    wave: 15,
    rarity: 'uncommon',
    enemyCount: 4,
    enemyLevel: 25,
    groups: [
      { rarity: 'common', count: 2, level: 25 },
      { rarity: 'uncommon', count: 2, level: 25 },
    ],
  });

  // 20-24: Lv20 common x8
  assert.deepEqual(getEndlessWaveConfig(20, BALL_CATALOG), {
    wave: 20,
    rarity: 'common',
    enemyCount: 8,
    enemyLevel: 20,
    groups: [{ rarity: 'common', count: 8, level: 20 }],
  });

  // 25-29: Lv20 rare x8
  assert.deepEqual(getEndlessWaveConfig(25, BALL_CATALOG), {
    wave: 25,
    rarity: 'rare',
    enemyCount: 8,
    enemyLevel: 20,
    groups: [{ rarity: 'rare', count: 8, level: 20 }],
  });

  // 30-34: Lv10 super_rare x4
  assert.deepEqual(getEndlessWaveConfig(30, BALL_CATALOG), {
    wave: 30,
    rarity: 'super_rare',
    enemyCount: 4,
    enemyLevel: 10,
    groups: [{ rarity: 'super_rare', count: 4, level: 10 }],
  });

  // 35-39: Lv25 super_rare x4
  assert.deepEqual(getEndlessWaveConfig(35, BALL_CATALOG), {
    wave: 35,
    rarity: 'super_rare',
    enemyCount: 4,
    enemyLevel: 25,
    groups: [{ rarity: 'super_rare', count: 4, level: 25 }],
  });
  assert.deepEqual(getEndlessWaveConfig(39, BALL_CATALOG).enemyLevel, 25);

  // 40-64: super_rare x4, level +1 per wave (40 -> Lv26, ..., 64 -> Lv50)
  assert.deepEqual(getEndlessWaveConfig(40, BALL_CATALOG), {
    wave: 40,
    rarity: 'super_rare',
    enemyCount: 4,
    enemyLevel: 26,
    groups: [{ rarity: 'super_rare', count: 4, level: 26 }],
  });
  assert.deepEqual(getEndlessWaveConfig(64, BALL_CATALOG), {
    wave: 64,
    rarity: 'super_rare',
    enemyCount: 4,
    enemyLevel: 50,
    groups: [{ rarity: 'super_rare', count: 4, level: 50 }],
  });

  // 65+: stays Lv50 super_rare and adds +1 ball per wave
  assert.deepEqual(getEndlessWaveConfig(65, BALL_CATALOG), {
    wave: 65,
    rarity: 'super_rare',
    enemyCount: 5,
    enemyLevel: 50,
    groups: [{ rarity: 'super_rare', count: 5, level: 50 }],
  });
  assert.deepEqual(getEndlessWaveConfig(69, BALL_CATALOG), {
    wave: 69,
    rarity: 'super_rare',
    enemyCount: 9,
    enemyLevel: 50,
    groups: [{ rarity: 'super_rare', count: 9, level: 50 }],
  });
});

test('buildEndlessEnemySpecs builds mixed waves, 8-enemy waves, and applies party scaling (HP * x, ATK * (x / 2))', () => {
  const soloW1 = buildEndlessEnemySpecs(1, BALL_CATALOG, { partySize: 1, rng: () => 0 });
  assert.equal(soloW1.length, 4);
  assert.equal(soloW1[0].id, 'sponge_ball');
  assert.equal(soloW1[0].level, 1);
  assert.equal(soloW1[0].hp, 10);
  assert.equal(soloW1[0].atk, 1);

  // Wave 10: 2 common + 2 uncommon at Lv10
  const soloW10 = buildEndlessEnemySpecs(10, BALL_CATALOG, { partySize: 1, rng: () => 0 });
  assert.equal(soloW10.length, 4);
  assert.equal(soloW10[0].rarity, 'common');
  assert.equal(soloW10[1].rarity, 'common');
  assert.equal(soloW10[2].rarity, 'uncommon');
  assert.equal(soloW10[3].rarity, 'uncommon');
  assert.ok(soloW10.every((u) => u.level === 10));

  // Wave 20: 8 common Lv20
  const soloW20 = buildEndlessEnemySpecs(20, BALL_CATALOG, { partySize: 1, rng: () => 0 });
  assert.equal(soloW20.length, 8);
  assert.ok(soloW20.every((u) => u.rarity === 'common' && u.level === 20));

  // Party of 3: HP * 3, ATK * 1.5
  const party3W1 = buildEndlessEnemySpecs(1, BALL_CATALOG, { partySize: 3, rng: () => 0 });
  assert.equal(party3W1.length, 4);
  assert.equal(party3W1[0].hp, 30);
  assert.equal(party3W1[0].maxHp, 30);
  assert.equal(party3W1[0].atk, 1.5);
  assert.equal(party3W1[0].baseAtk, 1.5);

  // Party of 4 at Wave 65: 5 super_rare Lv.50 enemies
  const party4W65 = buildEndlessEnemySpecs(65, BALL_CATALOG, { partySize: 4, rng: () => 0 });
  assert.equal(party4W65.length, 5);
  assert.equal(party4W65[0].rarity, 'super_rare');
  assert.equal(party4W65[0].level, 50);
});

test('getJstSaturdayWeekKey resets precisely at Saturday 00:00 JST', () => {
  // Friday 2026-04-10 23:59:59 JST = 2026-04-10T14:59:59Z -> still week 2026-04-04
  const friEndJst = Date.parse('2026-04-10T14:59:59Z');
  assert.equal(getJstSaturdayWeekKey(friEndJst), '2026-04-04');

  // Saturday 2026-04-11 00:00:00 JST = 2026-04-10T15:00:00Z -> new week 2026-04-11
  const satStartJst = Date.parse('2026-04-10T15:00:00Z');
  assert.equal(getJstSaturdayWeekKey(satStartJst), '2026-04-11');

  assert.equal(shiftJstWeekKey('2026-04-11', -1), '2026-04-04');
  assert.deepEqual(getCompletedJstWeekKeys(satStartJst, 2), ['2026-04-04', '2026-03-28']);
});

test('rankEndlessLeaderboard ranks real players up to 5th place with ties allowed and deduplicates visitorId', () => {
  const entries = [
    normalizeEndlessScoreDoc('d1', { weekId: '2026-04-04', visitorId: 'v1', username: 'A', bestWave: 15, updatedAtMs: 100 }),
    normalizeEndlessScoreDoc('d1b', { weekId: '2026-04-04', visitorId: 'v1', username: 'A', bestWave: 25, updatedAtMs: 200 }),
    normalizeEndlessScoreDoc('d2', { weekId: '2026-04-04', visitorId: 'v2', username: 'B', bestWave: 25, updatedAtMs: 300 }),
    normalizeEndlessScoreDoc('d3', { weekId: '2026-04-04', visitorId: 'v3', username: 'C', bestWave: 18, updatedAtMs: 150 }),
    normalizeEndlessScoreDoc('d4', { weekId: '2026-04-04', visitorId: 'v4', username: 'D', bestWave: 12, updatedAtMs: 160 }),
    normalizeEndlessScoreDoc('d5', { weekId: '2026-04-04', visitorId: 'v5', username: 'E', bestWave: 12, updatedAtMs: 170 }),
    normalizeEndlessScoreDoc('d6', { weekId: '2026-04-04', visitorId: 'v6', username: 'F', bestWave: 5, updatedAtMs: 180 }),
  ];

  const ranked = rankEndlessLeaderboard(entries, 5);
  // Ranks: v1=1, v2=1 (tie), v3=3, v4=4, v5=4 (tie); v6 would be 6 -> excluded
  assert.equal(ranked.length, 5);
  assert.deepEqual(
    ranked.map((r) => ({ visitorId: r.visitorId, rank: r.rank, bestWave: r.bestWave })),
    [
      { visitorId: 'v1', rank: 1, bestWave: 25 },
      { visitorId: 'v2', rank: 1, bestWave: 25 },
      { visitorId: 'v3', rank: 3, bestWave: 18 },
      { visitorId: 'v4', rank: 4, bestWave: 12 },
      { visitorId: 'v5', rank: 4, bestWave: 12 },
    ]
  );
});

test('computeUnclaimedEndlessRewards grants Rank 1-5 rewards accurately (1st: Titan Drill + 200k, 2nd: 100k, 3rd: 50k, 4th: 25k, 5th: 10k)', () => {
  assert.deepEqual(
    listEndlessRankRewards().map((r) => ({ rank: r.rank, coins: r.coins, ballId: r.ballId })),
    [
      { rank: 1, coins: 200000, ballId: 'titan_drill_ball' },
      { rank: 2, coins: 100000, ballId: null },
      { rank: 3, coins: 50000, ballId: null },
      { rank: 4, coins: 25000, ballId: null },
      { rank: 5, coins: 10000, ballId: null },
    ]
  );
  assert.equal(getEndlessRewardForRank(6), null);

  const entries = [
    // Current week: should NEVER be claimable yet
    { weekId: '2026-04-11', visitorId: 'v1', username: 'A', bestWave: 50, updatedAtMs: 100 },
    // Past week 1: v1 & v2 tied for 1st, v3 is 3rd, v4 is 4th, v5 is 5th, v6 is 6th
    { weekId: '2026-04-04', visitorId: 'v1', username: 'A', bestWave: 32, updatedAtMs: 100 },
    { weekId: '2026-04-04', visitorId: 'v2', username: 'B', bestWave: 32, updatedAtMs: 200 },
    { weekId: '2026-04-04', visitorId: 'v3', username: 'C', bestWave: 20, updatedAtMs: 150 },
    { weekId: '2026-04-04', visitorId: 'v4', username: 'D', bestWave: 15, updatedAtMs: 160 },
    { weekId: '2026-04-04', visitorId: 'v5', username: 'E', bestWave: 10, updatedAtMs: 170 },
    { weekId: '2026-04-04', visitorId: 'v6', username: 'F', bestWave: 5, updatedAtMs: 180 },
    // Past week 2: v1 was 1st, already claimed
    { weekId: '2026-03-28', visitorId: 'v1', username: 'A', bestWave: 24, updatedAtMs: 100 },
  ];

  const v1Rewards = computeUnclaimedEndlessRewards(entries, 'v1', ['2026-03-28'], '2026-04-11');
  assert.equal(v1Rewards.length, 1);
  assert.equal(v1Rewards[0].weekId, '2026-04-04');
  assert.equal(v1Rewards[0].rank, 1);
  assert.equal(v1Rewards[0].coins, ENDLESS_FIRST_PLACE_COINS);
  assert.equal(v1Rewards[0].coins, 200000);
  assert.equal(v1Rewards[0].ballId, ENDLESS_FIRST_PLACE_BALL_ID);

  // Tied player v2 also receives Rank 1 reward
  const v2Rewards = computeUnclaimedEndlessRewards(entries, 'v2', [], '2026-04-11');
  assert.equal(v2Rewards.length, 1);
  assert.equal(v2Rewards[0].rank, 1);
  assert.equal(v2Rewards[0].coins, 200000);
  assert.equal(v2Rewards[0].ballId, ENDLESS_FIRST_PLACE_BALL_ID);

  // 3rd -> 50,000 coins, no ball
  const v3Rewards = computeUnclaimedEndlessRewards(entries, 'v3', [], '2026-04-11');
  assert.equal(v3Rewards.length, 1);
  assert.equal(v3Rewards[0].rank, 3);
  assert.equal(v3Rewards[0].coins, 50000);
  assert.equal(v3Rewards[0].ballId, null);

  // 4th -> 25,000 coins, no ball
  const v4Rewards = computeUnclaimedEndlessRewards(entries, 'v4', [], '2026-04-11');
  assert.equal(v4Rewards.length, 1);
  assert.equal(v4Rewards[0].rank, 4);
  assert.equal(v4Rewards[0].coins, 25000);
  assert.equal(v4Rewards[0].ballId, null);

  // 5th -> 10,000 coins, no ball
  const v5Rewards = computeUnclaimedEndlessRewards(entries, 'v5', [], '2026-04-11');
  assert.equal(v5Rewards.length, 1);
  assert.equal(v5Rewards[0].rank, 5);
  assert.equal(v5Rewards[0].coins, 10000);
  assert.equal(v5Rewards[0].ballId, null);

  // 6th -> nothing
  const v6Rewards = computeUnclaimedEndlessRewards(entries, 'v6', [], '2026-04-11');
  assert.equal(v6Rewards.length, 0);

  // Explicit 2nd place check (no tie at 1st) -> 100,000 coins
  const noTieWeek = [
    { weekId: '2026-04-04', visitorId: 'v1', username: 'A', bestWave: 40, updatedAtMs: 100 },
    { weekId: '2026-04-04', visitorId: 'v2', username: 'B', bestWave: 30, updatedAtMs: 120 },
  ];
  const rank2Rewards = computeUnclaimedEndlessRewards(noTieWeek, 'v2', [], '2026-04-11');
  assert.equal(rank2Rewards.length, 1);
  assert.equal(rank2Rewards[0].rank, 2);
  assert.equal(rank2Rewards[0].coins, 100000);
  assert.equal(rank2Rewards[0].ballId, null);
});

test('Endless checkpoint waves unlock sequentially at 10, 20, 30, 40 and normalize start wave safely', () => {
  assert.deepEqual(ENDLESS_CHECKPOINT_WAVES, [10, 20, 30, 40]);

  assert.deepEqual(getUnlockedEndlessCheckpoints(0), [
    { wave: 10, unlocked: false },
    { wave: 20, unlocked: false },
    { wave: 30, unlocked: false },
    { wave: 40, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(9), [
    { wave: 10, unlocked: false },
    { wave: 20, unlocked: false },
    { wave: 30, unlocked: false },
    { wave: 40, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(10), [
    { wave: 10, unlocked: true },
    { wave: 20, unlocked: false },
    { wave: 30, unlocked: false },
    { wave: 40, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(25), [
    { wave: 10, unlocked: true },
    { wave: 20, unlocked: true },
    { wave: 30, unlocked: false },
    { wave: 40, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(35), [
    { wave: 10, unlocked: true },
    { wave: 20, unlocked: true },
    { wave: 30, unlocked: true },
    { wave: 40, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(45), [
    { wave: 10, unlocked: true },
    { wave: 20, unlocked: true },
    { wave: 30, unlocked: true },
    { wave: 40, unlocked: true },
  ]);

  // Locked or unsupported start waves fall back to Wave 1
  assert.equal(normalizeEndlessStartWave(10, 5), 1);
  assert.equal(normalizeEndlessStartWave(10, 10), 10);
  assert.equal(normalizeEndlessStartWave(20, 19), 1);
  assert.equal(normalizeEndlessStartWave(20, 20), 20);
  assert.equal(normalizeEndlessStartWave(30, 29), 1);
  assert.equal(normalizeEndlessStartWave(30, 30), 30);
  assert.equal(normalizeEndlessStartWave(40, 39), 1);
  assert.equal(normalizeEndlessStartWave(40, 40), 40);
  assert.equal(normalizeEndlessStartWave(50, 80), 1);
  assert.equal(normalizeEndlessStartWave(1, 50), 1);
});

test('rankEndlessLeaderboard and computeUnclaimedEndlessRewards ignore deleted_endless and findEndlessRemovalTarget locates rank or name', () => {
  const entries = [
    normalizeEndlessScoreDoc('2026-04-04_v1', {
      weekId: '2026-04-04',
      visitorId: 'v1',
      username: 'Ａｌｉｃｅ',
      bestWave: 50,
      boardScope: 'deleted_endless',
      updatedAtMs: 100,
    }),
    normalizeEndlessScoreDoc('2026-04-04_v2', {
      weekId: '2026-04-04',
      visitorId: 'v2',
      username: 'Ｂｏｂ',
      bestWave: 35,
      updatedAtMs: 200,
    }),
    normalizeEndlessScoreDoc('2026-04-04_v3', {
      weekId: '2026-04-04',
      visitorId: 'v3',
      username: 'キャロル',
      bestWave: 20,
      updatedAtMs: 300,
    }),
  ];

  const ranked = rankEndlessLeaderboard(entries, 5);
  assert.equal(ranked.length, 2);
  assert.equal(ranked[0].visitorId, 'v2');
  assert.equal(ranked[0].rank, 1);

  const deletedRewards = computeUnclaimedEndlessRewards(entries, 'v1', [], '2026-04-11');
  assert.equal(deletedRewards.length, 0);

  const byRank = findEndlessRemovalTarget(entries, { targetRank: 2, weekId: '2026-04-04' });
  assert.equal(byRank.ok, true);
  assert.equal(byRank.entry?.visitorId, 'v3');
  assert.equal(byRank.entry?.id, '2026-04-04_v3');

  const byNameNfkc = findEndlessRemovalTarget(entries, { targetName: 'Bob', weekId: '2026-04-04' });
  assert.equal(byNameNfkc.ok, true);
  assert.equal(byNameNfkc.entry?.visitorId, 'v2');

  const missingRank = findEndlessRemovalTarget(entries, { targetRank: 5, weekId: '2026-04-04' });
  assert.equal(missingRank.ok, false);
});

