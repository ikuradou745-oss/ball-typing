import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  NEWYEAR_FORBIDDEN_BALL_IDS,
  NEWYEAR_PLAY_ENABLED,
  PERM_BAN_SCOPE,
  containsForbiddenNewYearBallInJson,
  findForbiddenNewYearBalls,
  normalizePermanentBanRecord,
  shouldTriggerNewYearPermBan,
} from '../lib/antiCheatHelpers.js';
import {
  STORY_MOVIES,
  getStoryMovieById,
  getStoryMovieFrame,
} from '../lib/storyMovieHelpers.js';

test('NEWYEAR_PLAY_ENABLED is false and all 6 New Year crate balls are guarded', () => {
  assert.equal(NEWYEAR_PLAY_ENABLED, false);
  assert.deepEqual([...NEWYEAR_FORBIDDEN_BALL_IDS], [
    'mochi_ball',
    'kakizome_ball',
    'shrine_ball',
    'otoshidama_ball',
    'osechi_ball',
    'hatsuhinode_ball',
  ]);
  for (const id of NEWYEAR_FORBIDDEN_BALL_IDS) {
    assert.ok(BALL_CATALOG[id], `Forbidden ball missing from catalog: ${id}`);
  }
});

test('findForbiddenNewYearBalls checks owned, equipped, ballCounts, mutatedBallCounts, and __clone', () => {
  assert.deepEqual(findForbiddenNewYearBalls({ ownedBalls: ['sponge_ball'], ballCounts: { sponge_ball: 1 } }), []);
  assert.deepEqual(findForbiddenNewYearBalls({ ownedBalls: ['mochi_ball'] }), ['mochi_ball']);
  assert.deepEqual(findForbiddenNewYearBalls({ equippedBalls: ['shrine_ball__clone'] }), ['shrine_ball']);
  assert.deepEqual(findForbiddenNewYearBalls({ ballCounts: { osechi_ball: 2, kakizome_ball: 0 } }), ['osechi_ball']);
  assert.deepEqual(findForbiddenNewYearBalls({ mutatedBallCounts: { hatsuhinode_ball__clone: 1 } }), ['hatsuhinode_ball']);
  assert.deepEqual(
    findForbiddenNewYearBalls({ ownedBalls: ['otoshidama_ball', 'mochi_ball', 'mochi_ball__clone'] }),
    ['mochi_ball', 'otoshidama_ball']
  );
});

test('shouldTriggerNewYearPermBan respects the single toggle', () => {
  const badProfile = { ownedBalls: ['hatsuhinode_ball'] };
  const blocked = shouldTriggerNewYearPermBan(badProfile);
  assert.equal(blocked.shouldBan, true);
  assert.deepEqual(blocked.detectedBalls, ['hatsuhinode_ball']);
  assert.ok(blocked.reason.length > 10);

  const allowed = shouldTriggerNewYearPermBan(badProfile, { newYearPlayEnabled: true });
  assert.equal(allowed.shouldBan, false);
  assert.deepEqual(allowed.detectedBalls, []);
});

test('containsForbiddenNewYearBallInJson detects compact inventory JSON payloads', () => {
  assert.deepEqual(containsForbiddenNewYearBallInJson('[{"id":"sponge_ball","count":3}]'), []);
  assert.deepEqual(containsForbiddenNewYearBallInJson('[{"id":"kakizome_ball__clone","count":1}]'), ['kakizome_ball']);
  assert.deepEqual(containsForbiddenNewYearBallInJson('{"mochi_ball":1,"iron_ball":2}'), ['mochi_ball']);
  assert.deepEqual(containsForbiddenNewYearBallInJson('{"mochi_ball":0}'), []);
  assert.deepEqual(containsForbiddenNewYearBallInJson('not-json'), []);
});

test('normalizePermanentBanRecord validates required fields and rejects non-permanent records', () => {
  const rec = normalizePermanentBanRecord({
    visitorId: 'vis_test_123',
    username: 'テスト太郎',
    detectedBalls: ['mochi_ball', 'mochi_ball__clone', 'sponge_ball'],
    permanent: true,
    bannedAtMs: 1735700000000,
  });
  assert.ok(rec);
  assert.equal(rec.visitorId, 'vis_test_123');
  assert.equal(rec.permanent, true);
  assert.equal(rec.banScope, PERM_BAN_SCOPE);
  assert.deepEqual(rec.detectedBalls, ['mochi_ball']);

  assert.equal(normalizePermanentBanRecord({ visitorId: 'bad id!', detectedBalls: ['mochi_ball'], permanent: true }), null);
  assert.equal(normalizePermanentBanRecord({ visitorId: 'vis_1', detectedBalls: ['mochi_ball'], permanent: false }), null);
});

test('STORY_MOVIES has 3 Chapter 1 episodes with valid BALL_CATALOG IDs, dialogues, and typing battles', () => {
  assert.equal(STORY_MOVIES.length, 3);
  assert.equal(getStoryMovieById('ch1_ep1')?.episodeNum, 1);
  assert.equal(getStoryMovieById('ch1_ep2')?.episodeNum, 2);
  assert.equal(getStoryMovieById('ch1_ep3')?.episodeNum, 3);

  for (const movie of STORY_MOVIES) {
    assert.ok(movie.scenes.length >= 4, `Expected >=4 scenes in ${movie.id}`);
    let dialogues = 0;
    let battles = 0;
    for (const sc of movie.scenes) {
      assert.ok(sc.durationMs >= 3000);
      for (const u of [...sc.leftTeam, ...sc.rightTeam]) {
        assert.ok(BALL_CATALOG[u.id], `Missing ballId in story movie ${movie.id}/${sc.id}: ${u.id}`);
      }
      if (sc.dialogue) dialogues += 1;
      if (sc.typingBattle) {
        battles += 1;
        assert.ok(sc.typingBattle.romaji.length >= 5);
        assert.ok(sc.typingBattle.kana.length >= 3);
      }
    }
    assert.ok(dialogues >= 3, `Expected dialogues in ${movie.id}`);
    assert.ok(battles >= 2, `Expected typing battles in ${movie.id}`);
  }
});

test('getStoryMovieFrame progresses deterministically through talk, typing, strike, and settle', () => {
  const ep2 = getStoryMovieById('ch1_ep2');
  const bossIdx = ep2.scenes.findIndex((s) => s.id === 'ep2_st15_boss_intro');
  assert.ok(bossIdx >= 0);

  const fEnter = getStoryMovieFrame(ep2, bossIdx, 0.02);
  assert.equal(fEnter.phase, 'enter');
  assert.equal(fEnter.showDialogue, false);
  assert.equal(fEnter.showFx, false);

  const fTalk = getStoryMovieFrame(ep2, bossIdx, 0.16);
  assert.equal(fTalk.phase, 'talk');
  assert.equal(fTalk.showDialogue, true);

  const fTyping = getStoryMovieFrame(ep2, bossIdx, 0.45);
  assert.equal(fTyping.phase, 'typing');
  assert.ok(fTyping.typedRomaji.length > 0 && fTyping.remainingRomaji.length > 0);
  assert.equal(fTyping.rightHpValues[0], 120);

  const fStrike = getStoryMovieFrame(ep2, bossIdx, 0.72);
  assert.equal(fStrike.phase, 'strike');
  assert.equal(fStrike.showFx, true);
  assert.equal(fStrike.typingComplete, true);
  assert.equal(fStrike.lungeSide, 'left');
  assert.equal(fStrike.shakeTarget, 'right');
  assert.ok(fStrike.rightHpValues[0] < 120);

  const fSettle = getStoryMovieFrame(ep2, bossIdx, 0.94);
  assert.equal(fSettle.phase, 'settle');
  assert.equal(fSettle.rightHpValues[0], 60);
  assert.equal(fSettle.showFx, false);
  assert.equal(fSettle.showDmg, true);
});
