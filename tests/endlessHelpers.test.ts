import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  ENDLESS_CHECKPOINT_WAVES,
  ENDLESS_FIRST_PLACE_BALL_ID,
  ENDLESS_FIRST_PLACE_COINS,
  buildEndlessEnemySpecs,
  computeUnclaimedEndlessRewards,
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
  assert.deepEqual(rarities, ['common', 'uncommon', 'rare', 'super_rare']);
  assert.equal(rarities.includes('unique'), false);
});

test('getEndlessWaveConfig progresses rarity every 10 waves, caps at max non-unique with +1 enemy/tier at 41+, and scales level +5/wave up to 45', () => {
  const w1 = getEndlessWaveConfig(1, BALL_CATALOG);
  assert.deepEqual(w1, { wave: 1, rarity: 'common', enemyCount: 4, enemyLevel: 1 });

  const w2 = getEndlessWaveConfig(2, BALL_CATALOG);
  assert.deepEqual(w2, { wave: 2, rarity: 'common', enemyCount: 4, enemyLevel: 5 });

  const w10 = getEndlessWaveConfig(10, BALL_CATALOG);
  assert.deepEqual(w10, { wave: 10, rarity: 'common', enemyCount: 4, enemyLevel: 45 });

  const w11 = getEndlessWaveConfig(11, BALL_CATALOG);
  assert.deepEqual(w11, { wave: 11, rarity: 'uncommon', enemyCount: 4, enemyLevel: 45 });

  const w21 = getEndlessWaveConfig(21, BALL_CATALOG);
  assert.deepEqual(w21, { wave: 21, rarity: 'rare', enemyCount: 4, enemyLevel: 45 });

  const w31 = getEndlessWaveConfig(31, BALL_CATALOG);
  assert.deepEqual(w31, { wave: 31, rarity: 'super_rare', enemyCount: 4, enemyLevel: 45 });

  // Wave 41+ has no legend ball yet, so keeps super_rare and adds +1 enemy per 10-wave tier
  const w41 = getEndlessWaveConfig(41, BALL_CATALOG);
  assert.deepEqual(w41, { wave: 41, rarity: 'super_rare', enemyCount: 5, enemyLevel: 45 });

  const w51 = getEndlessWaveConfig(51, BALL_CATALOG);
  assert.deepEqual(w51, { wave: 51, rarity: 'super_rare', enemyCount: 6, enemyLevel: 45 });

  // Future-proof: if a legend ball exists, 41 uses legend × 4 and 51 uses legend × 5
  const withLegend = {
    ...BALL_CATALOG,
    mock_legend: { id: 'mock_legend', name: '伝説', rarity: 'legend', hp: 30, atk: 3 },
  };
  assert.deepEqual(getEndlessWaveConfig(41, withLegend), {
    wave: 41,
    rarity: 'legend',
    enemyCount: 4,
    enemyLevel: 45,
  });
  assert.deepEqual(getEndlessWaveConfig(51, withLegend), {
    wave: 51,
    rarity: 'legend',
    enemyCount: 5,
    enemyLevel: 45,
  });
});

test('buildEndlessEnemySpecs applies solo stats and party scaling (HP * x, ATK * (x / 2))', () => {
  const soloW1 = buildEndlessEnemySpecs(1, BALL_CATALOG, { partySize: 1, rng: () => 0 });
  assert.equal(soloW1.length, 4);
  assert.equal(soloW1[0].id, 'sponge_ball');
  assert.equal(soloW1[0].level, 1);
  assert.equal(soloW1[0].hp, 10);
  assert.equal(soloW1[0].atk, 1);

  // Party of 3: HP * 3, ATK * 1.5
  const party3W1 = buildEndlessEnemySpecs(1, BALL_CATALOG, { partySize: 3, rng: () => 0 });
  assert.equal(party3W1.length, 4);
  assert.equal(party3W1[0].hp, 30);
  assert.equal(party3W1[0].maxHp, 30);
  assert.equal(party3W1[0].atk, 1.5);
  assert.equal(party3W1[0].baseAtk, 1.5);

  // Party of 4 at Wave 41: 5 super_rare Lv.45 enemies, HP * 4, ATK * 2
  const party4W41 = buildEndlessEnemySpecs(41, BALL_CATALOG, { partySize: 4, rng: () => 0 });
  assert.equal(party4W41.length, 5);
  assert.equal(party4W41[0].rarity, 'super_rare');
  assert.equal(party4W41[0].level, 45);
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

test('computeUnclaimedEndlessRewards grants Rank 1-5 rewards accurately (1st: Titan Drill + 200k, 2nd: 200k, 3rd: 100k, 4th: 50k, 5th: 10k)', () => {
  assert.deepEqual(
    listEndlessRankRewards().map((r) => ({ rank: r.rank, coins: r.coins, ballId: r.ballId })),
    [
      { rank: 1, coins: 200000, ballId: 'titan_drill_ball' },
      { rank: 2, coins: 200000, ballId: null },
      { rank: 3, coins: 100000, ballId: null },
      { rank: 4, coins: 50000, ballId: null },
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

  // 3rd -> 100,000 coins, no ball
  const v3Rewards = computeUnclaimedEndlessRewards(entries, 'v3', [], '2026-04-11');
  assert.equal(v3Rewards.length, 1);
  assert.equal(v3Rewards[0].rank, 3);
  assert.equal(v3Rewards[0].coins, 100000);
  assert.equal(v3Rewards[0].ballId, null);

  // 4th -> 50,000 coins, no ball
  const v4Rewards = computeUnclaimedEndlessRewards(entries, 'v4', [], '2026-04-11');
  assert.equal(v4Rewards.length, 1);
  assert.equal(v4Rewards[0].rank, 4);
  assert.equal(v4Rewards[0].coins, 50000);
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

  // Explicit 2nd place check (no tie at 1st)
  const noTieWeek = [
    { weekId: '2026-04-04', visitorId: 'v1', username: 'A', bestWave: 40, updatedAtMs: 100 },
    { weekId: '2026-04-04', visitorId: 'v2', username: 'B', bestWave: 30, updatedAtMs: 120 },
  ];
  const rank2Rewards = computeUnclaimedEndlessRewards(noTieWeek, 'v2', [], '2026-04-11');
  assert.equal(rank2Rewards.length, 1);
  assert.equal(rank2Rewards[0].rank, 2);
  assert.equal(rank2Rewards[0].coins, 200000);
  assert.equal(rank2Rewards[0].ballId, null);
});

test('Endless checkpoint waves unlock sequentially at 10, 20, 30 (no 40) and normalize start wave safely', () => {
  assert.deepEqual(ENDLESS_CHECKPOINT_WAVES, [10, 20, 30]);

  assert.deepEqual(getUnlockedEndlessCheckpoints(0), [
    { wave: 10, unlocked: false },
    { wave: 20, unlocked: false },
    { wave: 30, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(9), [
    { wave: 10, unlocked: false },
    { wave: 20, unlocked: false },
    { wave: 30, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(10), [
    { wave: 10, unlocked: true },
    { wave: 20, unlocked: false },
    { wave: 30, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(25), [
    { wave: 10, unlocked: true },
    { wave: 20, unlocked: true },
    { wave: 30, unlocked: false },
  ]);
  assert.deepEqual(getUnlockedEndlessCheckpoints(45), [
    { wave: 10, unlocked: true },
    { wave: 20, unlocked: true },
    { wave: 30, unlocked: true },
  ]);

  // Locked or unsupported start waves fall back to Wave 1
  assert.equal(normalizeEndlessStartWave(10, 5), 1);
  assert.equal(normalizeEndlessStartWave(10, 10), 10);
  assert.equal(normalizeEndlessStartWave(20, 19), 1);
  assert.equal(normalizeEndlessStartWave(20, 20), 20);
  assert.equal(normalizeEndlessStartWave(30, 29), 1);
  assert.equal(normalizeEndlessStartWave(30, 30), 30);
  assert.equal(normalizeEndlessStartWave(40, 50), 1);
  assert.equal(normalizeEndlessStartWave(1, 50), 1);
});
