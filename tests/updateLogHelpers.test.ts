import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  SHOWCASE_REELS,
  UPDATE_ENTRIES_RAW,
  buildUpdateLog,
  filterUpdateLog,
  formatVersionFromHundredths,
  getCurrentAppVersion,
  getShowcaseReelById,
  getVersionIncrement,
} from '../lib/updateLogHelpers.js';

test('getVersionIncrement follows +0.1 for feature/event and +0.01 for bugfix', () => {
  assert.equal(getVersionIncrement('base'), 0);
  assert.equal(getVersionIncrement('bugfix'), 1);
  assert.equal(getVersionIncrement('event'), 10);
  assert.equal(getVersionIncrement('feature'), 10);
  assert.equal(getVersionIncrement('unknown'), 0);
});

test('formatVersionFromHundredths formats cleanly without float drift', () => {
  assert.equal(formatVersionFromHundredths(100), '1.0');
  assert.equal(formatVersionFromHundredths(110), '1.1');
  assert.equal(formatVersionFromHundredths(111), '1.11');
  assert.equal(formatVersionFromHundredths(141), '1.41');
  assert.equal(formatVersionFromHundredths(200), '2.0');
});

test('buildUpdateLog computes sequential versions starting from 1.0', () => {
  const custom = [
    { id: 'a', kind: 'base', title: 'Base' },
    { id: 'b', kind: 'event', title: 'Event' },
    { id: 'c', kind: 'bugfix', title: 'Bugfix' },
    { id: 'd', kind: 'feature', title: 'Feature' },
  ];
  const log = buildUpdateLog(custom);
  assert.deepEqual(
    log.map((e) => e.version),
    ['1.0', '1.1', '1.11', '1.21']
  );
  assert.equal(getCurrentAppVersion(custom), '1.21');
});

test('real UPDATE_ENTRIES_RAW produces exact version progression ending at 1.61', () => {
  const log = buildUpdateLog(UPDATE_ENTRIES_RAW);
  assert.equal(log[0].version, '1.0');
  assert.equal(log[log.length - 1].version, '1.61');
  assert.equal(getCurrentAppVersion(), '1.61');

  const bugfixes = filterUpdateLog(log, 'bugfix');
  assert.ok(bugfixes.length >= 1);
  assert.ok(bugfixes.every((e) => e.deltaHundredths === 1));
});

test('all showcase reel ballIds exist in BALL_CATALOG', () => {
  assert.ok(SHOWCASE_REELS.length >= 2);
  for (const reel of SHOWCASE_REELS) {
    assert.ok(reel.scenes.length >= 3);
    assert.equal(getShowcaseReelById(reel.id)?.id, reel.id);
    for (const scene of reel.scenes) {
      assert.ok(scene.durationMs >= 2000);
      for (const ballId of scene.ballIds) {
        assert.ok(BALL_CATALOG[ballId], `Missing ballId in showcase reel: ${ballId}`);
      }
    }
  }
});
