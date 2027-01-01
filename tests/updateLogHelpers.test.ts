import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  SHOWCASE_REELS,
  UPDATE_ENTRIES_RAW,
  buildUpdateLog,
  computeBattleDemoFrame,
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

test('real UPDATE_ENTRIES_RAW produces exact version progression ending at 1.71', () => {
  const log = buildUpdateLog(UPDATE_ENTRIES_RAW);
  assert.equal(log[0].version, '1.0');
  assert.equal(log[log.length - 1].version, '1.71');
  assert.equal(getCurrentAppVersion(), '1.71');

  const bugfixes = filterUpdateLog(log, 'bugfix');
  assert.ok(bugfixes.length >= 1);
  assert.ok(bugfixes.every((e) => e.deltaHundredths === 1));
});

test('all showcase reel ballIds and battleDemo unit ids exist in BALL_CATALOG', () => {
  assert.ok(SHOWCASE_REELS.length >= 3);
  let battleDemoCount = 0;
  for (const reel of SHOWCASE_REELS) {
    assert.ok(reel.scenes.length >= 3);
    assert.equal(getShowcaseReelById(reel.id)?.id, reel.id);
    for (const scene of reel.scenes) {
      assert.ok(scene.durationMs >= 2000);
      for (const ballId of scene.ballIds) {
        assert.ok(BALL_CATALOG[ballId], `Missing ballId in showcase reel: ${ballId}`);
      }
      if (scene.kind === 'battle_demo') {
        battleDemoCount += 1;
        assert.ok(scene.battleDemo, `Missing battleDemo on scene ${scene.id}`);
        assert.ok(scene.battleDemo.allies.length >= 1);
        assert.ok(scene.battleDemo.enemies.length >= 1);
        for (const u of [...scene.battleDemo.allies, ...scene.battleDemo.enemies]) {
          assert.ok(BALL_CATALOG[u.id], `Missing battleDemo unit id: ${u.id}`);
        }
      }
    }
  }
  assert.ok(battleDemoCount >= 6, 'Expected at least 6 live battle_demo footage scenes');
});

test('computeBattleDemoFrame progresses deterministically across phases', () => {
  const sample = {
    typingWord: 'beat',
    beamStyle: 'laser',
    cutsceneBanner: 'DJネオンビート発動！',
    lootPopup: 'スポンジのかけら ×2',
    showStunOnImpact: true,
    allies: [{ id: 'dj_fanbot_ball', hpBefore: 40, hpAfter: 56, maxHp: 56 }],
    enemies: [{ id: 'titan_sponge_ball', hpBefore: 24, hpAfter: 0, maxHp: 24 }],
  };

  const f0 = computeBattleDemoFrame(sample, 0.0);
  assert.equal(f0.phase, 'intro');
  assert.equal(f0.typedCount, 0);
  assert.equal(f0.showBeam, false);
  assert.equal(f0.allyHpValues[0], 40);
  assert.equal(f0.enemyHpValues[0], 24);

  const fBuff = computeBattleDemoFrame(sample, 0.25);
  assert.equal(fBuff.phase, 'buff');
  assert.equal(fBuff.showBuff, true);
  assert.equal(fBuff.showCutscene, true);

  const fTyping = computeBattleDemoFrame(sample, 0.46);
  assert.equal(fTyping.phase, 'typing');
  assert.ok(fTyping.typedCount > 0 && fTyping.typedCount < 4);
  assert.equal(fTyping.allyHpValues[0], 56);

  const fImpact = computeBattleDemoFrame(sample, 0.68);
  assert.equal(fImpact.phase, 'impact');
  assert.equal(fImpact.typingDone, true);
  assert.equal(fImpact.showBeam, true);
  assert.equal(fImpact.beamStyle, 'laser');
  assert.equal(fImpact.attackerLunge, true);
  assert.equal(fImpact.enemyFlash, true);
  assert.equal(fImpact.showStunStars, true);
  assert.ok(fImpact.enemyHpValues[0] < 24);

  const fKo = computeBattleDemoFrame(sample, 0.92);
  assert.equal(fKo.phase, 'ko');
  assert.equal(fKo.enemyHpValues[0], 0);
  assert.equal(fKo.enemyDefeated[0], true);
  assert.equal(fKo.showLoot, true);
  assert.equal(fKo.showBeam, false);
});
