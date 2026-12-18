import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RAID_BOSS_ID,
  RAID_BOSS_MAX_HP,
  RAID_TOP_RANK_LIMIT,
  calculateRaidRewardCrates,
  computeUnclaimedRaidRewards,
  createDefaultRaidBossState,
  formatRaidCountdown,
  getJstRaidHourKey,
  getJstRaidHourWindowLabel,
  getMsUntilNextJstHour,
  normalizeRaidBossDoc,
  normalizeRaidEntryDoc,
  rankRaidLeaderboard,
} from '../lib/raidHelpers.js';
import {
  RAID_CRATE_DROPS,
  RAID_CRATE_ID,
  rollCrateBallId,
} from '../lib/christmasEventHelpers.js';

test('JST hourly key, window label, countdown, and rollover math are exact', () => {
  // 2026-12-18 14:35:20 JST = 2026-12-18 05:35:20 UTC
  const ts = Date.UTC(2026, 11, 18, 5, 35, 20);
  const hourKey = getJstRaidHourKey(ts);
  assert.equal(hourKey, '2026-12-18-14');
  assert.equal(getJstRaidHourWindowLabel(hourKey), '12月18日 14:00 〜 15:00 (日本時間)');

  // Remaining ms until 15:00:00 JST = 24m 40s = 1,480,000 ms
  const msLeft = getMsUntilNextJstHour(ts);
  assert.equal(msLeft, (24 * 60 + 40) * 1000);
  assert.equal(formatRaidCountdown(msLeft), '24:40');

  // Exact hour boundary rolls cleanly to next hour
  const boundary = Date.UTC(2026, 11, 18, 14, 59, 59); // 23:59:59 JST
  assert.equal(getJstRaidHourKey(boundary), '2026-12-18-23');
  assert.equal(getJstRaidHourKey(boundary + 1000), '2026-12-19-00');
  assert.equal(getJstRaidHourWindowLabel('2026-12-18-23'), '12月18日 23:00 〜 00:00 (日本時間)');
});

test('Raid reward crate tiers assign exact amounts for ranks 1..10 and 0 beyond rank 10', () => {
  assert.equal(calculateRaidRewardCrates(1), 50);
  assert.equal(calculateRaidRewardCrates(2), 25);
  assert.equal(calculateRaidRewardCrates(3), 15);
  for (let r = 4; r <= 10; r += 1) {
    assert.equal(calculateRaidRewardCrates(r), 5);
  }
  assert.equal(calculateRaidRewardCrates(11), 0);
  assert.equal(calculateRaidRewardCrates(0), 0);
});

test('normalizeRaidBossDoc, normalizeRaidEntryDoc, rankRaidLeaderboard, and computeUnclaimedRaidRewards work accurately', () => {
  const defBoss = createDefaultRaidBossState('2026-12-18-10');
  assert.equal(defBoss.bossId, RAID_BOSS_ID);
  assert.equal(defBoss.maxHp, RAID_BOSS_MAX_HP);
  assert.equal(defBoss.hp, 5000);
  assert.equal(defBoss.status, 'active');

  const clearedBoss = normalizeRaidBossDoc('2026-12-18-10', { hp: 0, status: 'cleared', clearedAtMs: 12345 });
  assert.equal(clearedBoss.status, 'cleared');
  assert.equal(clearedBoss.hp, 0);
  assert.equal(clearedBoss.totalDamageDealt, 5000);

  const entries = [];
  for (let i = 1; i <= 12; i += 1) {
    entries.push(
      normalizeRaidEntryDoc(`2026-12-18-10_user${i}`, {
        hourKey: '2026-12-18-10',
        visitorId: `user${i}`,
        username: `P${i}`,
        damage: i * 100,
        claimed: i === 12,
        updatedAtMs: 1000 + i,
      })
    );
  }

  const top10 = rankRaidLeaderboard(entries, RAID_TOP_RANK_LIMIT);
  assert.equal(top10.length, 10);
  assert.equal(top10[0].visitorId, 'user12');
  assert.equal(top10[0].rank, 1);
  assert.equal(top10[0].rewardCrates, 50);
  assert.equal(top10[1].rank, 2);
  assert.equal(top10[1].rewardCrates, 25);
  assert.equal(top10[2].rank, 3);
  assert.equal(top10[2].rewardCrates, 15);
  assert.equal(top10[9].rank, 10);
  assert.equal(top10[9].rewardCrates, 5);

  // User 12 already claimed -> 0 unclaimed; User 11 (rank 2) unclaimed -> 25 crates; User 1 (rank 12) -> 0 unclaimed
  assert.deepEqual(
    computeUnclaimedRaidRewards({ '2026-12-18-10': clearedBoss }, entries, 'user12', '2026-12-18-10'),
    []
  );
  const u11Rewards = computeUnclaimedRaidRewards({ '2026-12-18-10': clearedBoss }, entries, 'user11', '2026-12-18-11');
  assert.equal(u11Rewards.length, 1);
  assert.equal(u11Rewards[0].rank, 2);
  assert.equal(u11Rewards[0].cratesCount, 25);
  assert.deepEqual(
    computeUnclaimedRaidRewards({ '2026-12-18-10': clearedBoss }, entries, 'user1', '2026-12-18-10'),
    []
  );
  // Active boss yields no rewards until cleared
  assert.deepEqual(
    computeUnclaimedRaidRewards({ '2026-12-18-10': defBoss }, entries, 'user11', '2026-12-18-10'),
    []
  );
});

test('Raid Crate drop rates sum to 100% and roll 33% / 33% / 33% / 1% boundaries accurately', () => {
  const sum = RAID_CRATE_DROPS.reduce((acc, d) => acc + d.rate, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.0), 'raid_sponge_ball');
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.3299), 'raid_sponge_ball');
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.33), 'raid_laser_ball');
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.6599), 'raid_laser_ball');
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.66), 'raid_magician_ball');
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.9899), 'raid_magician_ball');
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.99), 'evo_titan_raid_ball');
  assert.equal(rollCrateBallId(RAID_CRATE_ID, () => 0.9999), 'evo_titan_raid_ball');
});
