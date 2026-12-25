import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RAID_BOSS_ID,
  RAID_BOSS_MAX_HP,
  RAID_SOLO_CLEAR_CRATES,
  RAID_WINDOW_HOURS,
  calculateRaidRewardCrates,
  createDefaultRaidBossState,
  createDefaultSoloRaidState,
  formatRaidCountdown,
  getJstRaidHourKey,
  getJstRaidHourWindowLabel,
  getMsUntilNextJstHour,
  normalizeRaidBossDoc,
  normalizeSoloRaidState,
} from '../lib/raidHelpers.js';
import {
  RAID_CRATE_DROPS,
  RAID_CRATE_ID,
  rollCrateBallId,
} from '../lib/christmasEventHelpers.js';

test('Solo Raid 4-hour JST window key, label, countdown, and rollover math are exact', () => {
  assert.equal(RAID_WINDOW_HOURS, 4);
  assert.equal(RAID_BOSS_MAX_HP, 2500);
  assert.equal(RAID_SOLO_CLEAR_CRATES, 25);

  // 2026-12-18 14:35:20 JST = 2026-12-18 05:35:20 UTC -> window 12:00 - 16:00
  const ts = Date.UTC(2026, 11, 18, 5, 35, 20);
  const windowKey = getJstRaidHourKey(ts);
  assert.equal(windowKey, '2026-12-18-12');
  assert.equal(getJstRaidHourWindowLabel(windowKey), '12月18日 12:00 〜 16:00 (日本時間)');

  // Remaining ms until 16:00:00 JST = 1h 24m 40s
  const msLeft = getMsUntilNextJstHour(ts);
  assert.equal(msLeft, (1 * 3600 + 24 * 60 + 40) * 1000);
  assert.equal(formatRaidCountdown(msLeft), '1:24:40');

  // Exact 4-hour boundary (23:59:59 JST -> 00:00:00 next day JST)
  const boundary = Date.UTC(2026, 11, 18, 14, 59, 59);
  assert.equal(getJstRaidHourKey(boundary), '2026-12-18-20');
  assert.equal(getJstRaidHourKey(boundary + 1000), '2026-12-19-00');
  assert.equal(getJstRaidHourWindowLabel('2026-12-18-20'), '12月18日 20:00 〜 00:00 (日本時間)');
});

test('Solo Raid reward returns 25 crates on clear (rank 1) and 0 otherwise', () => {
  assert.equal(calculateRaidRewardCrates(1), 25);
  assert.equal(calculateRaidRewardCrates(2), 0);
  assert.equal(calculateRaidRewardCrates(0), 0);
});

test('createDefaultSoloRaidState and normalizeSoloRaidState persist within window and reset on rollover', () => {
  const defBoss = createDefaultRaidBossState('2026-12-18-12');
  assert.equal(defBoss.bossId, RAID_BOSS_ID);
  assert.equal(defBoss.maxHp, 2500);
  assert.equal(defBoss.hp, 2500);
  assert.equal(defBoss.status, 'active');

  const clearedBoss = normalizeRaidBossDoc('2026-12-18-12', { hp: 0, status: 'cleared', clearedAtMs: 12345 });
  assert.equal(clearedBoss.status, 'cleared');
  assert.equal(clearedBoss.hp, 0);
  assert.equal(clearedBoss.totalDamageDealt, 2500);

  const fresh = createDefaultSoloRaidState('2026-12-18-12');
  assert.equal(fresh.windowKey, '2026-12-18-12');
  assert.equal(fresh.hp, 2500);
  assert.equal(fresh.maxHp, 2500);
  assert.equal(fresh.status, 'active');
  assert.equal(fresh.rewardClaimed, false);

  // Same window preserves damage and cleared/rewardClaimed state
  const sameWindow = normalizeSoloRaidState(
    {
      windowKey: '2026-12-18-12',
      hp: 800,
      totalDamageDealt: 1700,
      status: 'active',
      rewardClaimed: false,
    },
    '2026-12-18-12'
  );
  assert.equal(sameWindow.hp, 800);
  assert.equal(sameWindow.totalDamageDealt, 1700);
  assert.equal(sameWindow.status, 'active');

  const clearedSame = normalizeSoloRaidState(
    {
      windowKey: '2026-12-18-12',
      hp: 0,
      totalDamageDealt: 2500,
      status: 'cleared',
      rewardClaimed: true,
    },
    '2026-12-18-12'
  );
  assert.equal(clearedSame.status, 'cleared');
  assert.equal(clearedSame.rewardClaimed, true);

  // New 4-hour window resets boss HP and claim state automatically
  const nextWindow = normalizeSoloRaidState(clearedSame, '2026-12-18-16');
  assert.equal(nextWindow.windowKey, '2026-12-18-16');
  assert.equal(nextWindow.hp, 2500);
  assert.equal(nextWindow.totalDamageDealt, 0);
  assert.equal(nextWindow.status, 'active');
  assert.equal(nextWindow.rewardClaimed, false);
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
