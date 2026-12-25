import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG, createBlackOreBallSvg } from '../assets/ballImages.js';
import {
  applyPartialInventoryRecovery,
  buildProfileBackupPayload,
  isLikelyEmptyProfile,
  sanitizeWebKey,
  shouldReplaceBackup,
} from '../lib/webKeyBackupHelpers.js';

test('admin ball SVGs avoid fragile url(#id) gradient refs and retain distinct shapes', () => {
  for (const id of ['black_ore_ball', 'admin_ramo_ball', 'rio_dark_ball']) {
    const svg = BALL_CATALOG[id].svg;
    assert.ok(svg.includes('<svg'), `${id} should have <svg>`);
    assert.ok(!svg.includes('url(#'), `${id} should not rely on fragile url(#id) refs`);
    assert.ok(!svg.includes('<defs>'), `${id} should not require <defs>`);
  }
  for (const chips of [0, 1, 2]) {
    const svg = createBlackOreBallSvg(chips);
    assert.ok(!svg.includes('url(#'));
  }
  assert.notEqual(createBlackOreBallSvg(0), createBlackOreBallSvg(1));
  assert.notEqual(createBlackOreBallSvg(1), createBlackOreBallSvg(2));
});

test('sanitizeWebKey strips prefix and rejects invalid/short keys', () => {
  assert.equal(sanitizeWebKey('ball_typing_profile_webkey_user-abc_123'), 'user-abc_123');
  assert.equal(sanitizeWebKey('  vis.01  '), 'vis.01');
  assert.equal(sanitizeWebKey('a'), '');
  assert.equal(sanitizeWebKey(''), '');
});

test('isLikelyEmptyProfile and shouldReplaceBackup protect rich backups from empty overwrites', () => {
  const empty = {
    username: 'プレイヤー1',
    coins: 0,
    presents: 0,
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    crates: {},
  };
  const rich = {
    username: 'テスト勢',
    coins: 50000,
    presents: 1200,
    ownedBalls: ['sponge_ball', 'black_ore_ball'],
    ballCounts: { sponge_ball: 2, black_ore_ball: 1 },
    ballLevels: { black_ore_ball: 5 },
    crates: { fanbot_crate: 4 },
  };
  assert.equal(isLikelyEmptyProfile(empty), true);
  assert.equal(isLikelyEmptyProfile(rich), false);
  assert.equal(shouldReplaceBackup(rich, empty), false);
  assert.equal(shouldReplaceBackup(empty, rich), true);
  assert.equal(shouldReplaceBackup(null, empty), true);
});

test('buildProfileBackupPayload strips privileged keys and enforces safe cloning', () => {
  const payload = buildProfileBackupPayload({
    username: '太郎',
    coins: 123,
    isAdmin: true,
    isOperator: true,
    adminAuthenticated: true,
  });
  assert.ok(payload);
  assert.equal(payload.username, '太郎');
  assert.equal(payload.coins, 123);
  assert.equal('isAdmin' in payload, false);
  assert.equal('isOperator' in payload, false);
  assert.equal('adminAuthenticated' in payload, false);
});

test('applyPartialInventoryRecovery restores balls, levels, mutations, and username from inventory record', () => {
  const current = {
    username: 'プレイヤー1',
    coins: 0,
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    ballLevels: { sponge_ball: 1 },
    mutatedBallCounts: {},
  };
  const record = {
    username: 'くろこう',
    ballsJson: JSON.stringify([
      { id: 'black_ore_ball', count: 2, level: 7, mutatedCount: 1 },
      { id: 'unknown_ball_xyz', count: 1, level: 1 },
    ]),
  };
  const res = applyPartialInventoryRecovery(current, record, (id) => Boolean(BALL_CATALOG[id]));
  assert.equal(res.recoveredCount, 1);
  assert.equal(res.profile.username, 'くろこう');
  assert.ok(res.profile.ownedBalls.includes('black_ore_ball'));
  assert.equal(res.profile.ballCounts.black_ore_ball, 2);
  assert.equal(res.profile.ballLevels.black_ore_ball, 7);
  assert.equal(res.profile.mutatedBallCounts.black_ore_ball, 1);
  assert.ok(!res.profile.ownedBalls.includes('unknown_ball_xyz'));
});
