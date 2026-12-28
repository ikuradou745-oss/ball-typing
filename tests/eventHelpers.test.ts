import test from 'node:test';
import assert from 'node:assert/strict';

import {
  EVENT_CRATE_OPTIONS,
  EVENT_DELETED_SCOPE,
  EVENT_NAME_MAX,
  EVENT_POST_BODY_MAX,
  EVENT_POST_SCOPE,
  EVENT_POST_TITLE_MAX,
  EVENT_REACTIONS,
  EVENT_REACTION_SCOPE,
  LIVE_EVENT_DOC_ID,
  LIVE_EVENT_SCOPE,
  aggregateEventReactionsForPosts,
  applyRamoAdminCoinMultiplier,
  applyRamoMutationStats,
  buildEventCrateCommandDrafts,
  createInactiveLiveEvent,
  filterAndSortEventPostsForSession,
  formatEventJstTimestamp,
  hasMutatedBall,
  isEventActive,
  isRamoAdminEffectActive,
  isValidEventReactionType,
  normalizeEventPostDoc,
  normalizeEventReactionDoc,
  normalizeLiveEventDoc,
  normalizeMutatedBallCounts,
  parseCompactInventory,
  resolveOnlineEventParticipants,
  sanitizeEventName,
  sanitizeEventPostBody,
  sanitizeEventPostTitle,
  serializeCompactInventory,
  shouldApplyRamoMutation,
  validateCrateDistributionInput,
} from '../lib/eventHelpers.js';
import { BALL_CATALOG } from '../assets/ballImages.js';
import { parseAdminCommandScript } from '../lib/adminCommandHelpers.js';

test('live event normalization and active detection', () => {
  const inactive = createInactiveLiveEvent();
  assert.equal(inactive.eventId, LIVE_EVENT_DOC_ID);
  assert.equal(inactive.active, false);
  assert.equal(inactive.eventScope, LIVE_EVENT_SCOPE);
  assert.equal(isEventActive(inactive), false);

  const missingSession = normalizeLiveEventDoc('current', {
    active: true,
    name: 'クリスマス祭り',
    sessionId: '',
  });
  assert.equal(missingSession.active, false);
  assert.equal(isEventActive(missingSession), false);

  const active = normalizeLiveEventDoc('current', {
    active: true,
    name: '  新春ボール祭り\nスペシャル  ',
    sessionId: 'ev_1700000000_abcd1234',
    startedByVisitorId: 'admin_1',
    startedByName: '運営者',
    startedAtMs: 1700000000000,
    eventScope: LIVE_EVENT_SCOPE,
  });
  assert.equal(active.active, true);
  assert.equal(active.name, '新春ボール祭り スペシャル');
  assert.equal(active.sessionId, 'ev_1700000000_abcd1234');
  assert.equal(isEventActive(active), true);
});

test('sanitization enforces max lengths and trims control whitespace', () => {
  assert.equal(sanitizeEventName('a'.repeat(EVENT_NAME_MAX + 20)).length, EVENT_NAME_MAX);
  assert.equal(sanitizeEventPostTitle('b'.repeat(EVENT_POST_TITLE_MAX + 20)).length, EVENT_POST_TITLE_MAX);
  assert.equal(sanitizeEventPostBody('c'.repeat(EVENT_POST_BODY_MAX + 20)).length, EVENT_POST_BODY_MAX);
  assert.equal(sanitizeEventPostBody('line1\r\nline2'), 'line1\nline2');
});

test('event posts filter by active session, ignore deleted, and sort newest first', () => {
  const posts = [
    normalizeEventPostDoc('p1', {
      eventSessionId: 's1',
      title: '古い投稿',
      content: '内容1',
      createdAtMs: 1000,
      eventScope: EVENT_POST_SCOPE,
      deleted: false,
    }),
    normalizeEventPostDoc('p2', {
      eventSessionId: 's1',
      title: '最新投稿',
      content: '内容2',
      createdAtMs: 3000,
      eventScope: EVENT_POST_SCOPE,
      deleted: false,
    }),
    normalizeEventPostDoc('p3', {
      eventSessionId: 's1',
      title: '削除済み',
      content: '内容3',
      createdAtMs: 4000,
      eventScope: EVENT_DELETED_SCOPE,
      deleted: true,
    }),
    normalizeEventPostDoc('p4', {
      eventSessionId: 's_other',
      title: '別イベント',
      content: '内容4',
      createdAtMs: 5000,
      eventScope: EVENT_POST_SCOPE,
      deleted: false,
    }),
  ];
  const filtered = filterAndSortEventPostsForSession(posts, 's1');
  assert.deepEqual(
    filtered.map((p) => p.postId),
    ['p2', 'p1']
  );
  assert.deepEqual(filterAndSortEventPostsForSession(posts, ''), []);
});

test('event reaction validation and aggregation track counts and self selection', () => {
  for (const r of EVENT_REACTIONS) {
    assert.equal(isValidEventReactionType(r), true);
  }
  assert.equal(isValidEventReactionType('none', false), false);
  assert.equal(isValidEventReactionType('none', true), true);
  assert.equal(isValidEventReactionType('unknown', true), false);

  const posts = [normalizeEventPostDoc('evp1', { title: 't', content: 'b', eventSessionId: 's1' })];
  const reactions = [
    normalizeEventReactionDoc('evp1_u1', { reactionType: 'heart', reactionScope: EVENT_REACTION_SCOPE }),
    normalizeEventReactionDoc('evp1_u2', { reactionType: 'heart', reactionScope: EVENT_REACTION_SCOPE }),
    normalizeEventReactionDoc('evp1_u3', { reactionType: 'like', reactionScope: EVENT_REACTION_SCOPE }),
    normalizeEventReactionDoc('evp1_u4', { reactionType: 'none', reactionScope: EVENT_REACTION_SCOPE }),
  ];
  const summary = aggregateEventReactionsForPosts(posts, reactions, 'u2');
  assert.equal(summary.evp1.counts.heart, 2);
  assert.equal(summary.evp1.counts.like, 1);
  assert.equal(summary.evp1.counts.angry, 0);
  assert.equal(summary.evp1.myReaction, 'heart');
});

test('online participant resolution includes self first and deduplicates', () => {
  const users = [
    { visitorId: 'u_b', username: 'たろう', isAdminVerified: false },
    { visitorId: 'u_a', username: 'あきら', isAdminVerified: true },
    { visitorId: 'u_a', username: 'あきら', isAdminVerified: true },
  ];
  const resolved = resolveOnlineEventParticipants(users, 'self_1', '運営');
  assert.equal(resolved.length, 3);
  assert.equal(resolved[0].visitorId, 'self_1');
  assert.equal(resolved[0].isSelf, true);
  assert.equal(resolved[1].visitorId, 'u_a');
  assert.equal(resolved[2].visitorId, 'u_b');
});

test('crate distribution validates options, counts, and target mode strictly', () => {
  const online = [
    { visitorId: 'u_self', username: '運営' },
    { visitorId: 'u_1', username: 'はなこ' },
  ];
  assert.equal(validateCrateDistributionInput({ crateId: 'bad', count: 1, onlineParticipants: online }).ok, false);
  assert.equal(
    validateCrateDistributionInput({ crateId: EVENT_CRATE_OPTIONS[0].id, count: 0, onlineParticipants: online }).ok,
    false
  );
  assert.equal(
    validateCrateDistributionInput({ crateId: EVENT_CRATE_OPTIONS[0].id, count: 10000, onlineParticipants: online }).ok,
    false
  );
  assert.equal(
    validateCrateDistributionInput({
      crateId: EVENT_CRATE_OPTIONS[0].id,
      count: 2,
      targetMode: 'single',
      targetVisitorId: 'offline_user',
      onlineParticipants: online,
    }).ok,
    false
  );

  const allRes = validateCrateDistributionInput({
    crateId: 'admin_kotaro_crate',
    count: 3,
    targetMode: 'online_all',
    onlineParticipants: online,
  });
  assert.equal(allRes.ok, true);
  assert.equal(allRes.targets.length, 2);

  const singleRes = validateCrateDistributionInput({
    crateId: 'admin_dragon_crate',
    count: 1,
    targetMode: 'single',
    targetVisitorId: 'u_1',
    onlineParticipants: online,
  });
  assert.equal(singleRes.ok, true);
  assert.deepEqual(singleRes.targets, [{ visitorId: 'u_1', username: 'はなこ' }]);

  const drafts = buildEventCrateCommandDrafts({
    crate: allRes.crate,
    count: allRes.count,
    targets: allRes.targets,
    issuerVisitorId: 'u_self',
    issuerName: '運営',
    nowMs: 1700000000000,
    nonceFn: (idx) => `n${idx}`,
  });
  assert.equal(drafts.length, 2);
  assert.equal(drafts[0].type, 'giftadmincrate');
  assert.equal(drafts[0].selectorType, 'player');
  assert.equal(drafts[0].ballId, 'admin_kotaro_crate');
  assert.equal(drafts[0].durationSec, 3);
  assert.equal(drafts[1].targetVisitorId, 'u_1');
});

test('formatEventJstTimestamp formats valid timestamps in JST', () => {
  assert.equal(formatEventJstTimestamp(0), '');
  assert.equal(formatEventJstTimestamp(Date.UTC(2026, 11, 23, 0, 15, 0)), '2026/12/23 09:15 JST');
});

test('ramoAdmin effect defaults off, stays off when inactive, and turns on when active', () => {
  const inactive = createInactiveLiveEvent();
  assert.equal(inactive.effectRamoAdmin, false);
  assert.equal(isRamoAdminEffectActive(inactive), false);

  const inactiveWithFlag = normalizeLiveEventDoc('current', {
    active: false,
    name: 'テスト',
    sessionId: 'ev_1',
    effectRamoAdmin: true,
  });
  assert.equal(inactiveWithFlag.effectRamoAdmin, false);
  assert.equal(isRamoAdminEffectActive(inactiveWithFlag), false);

  const activeOff = normalizeLiveEventDoc('current', {
    active: true,
    name: 'テスト',
    sessionId: 'ev_1',
  });
  assert.equal(activeOff.effectRamoAdmin, false);
  assert.equal(isRamoAdminEffectActive(activeOff), false);

  const activeOn = normalizeLiveEventDoc('current', {
    active: true,
    name: 'テスト',
    sessionId: 'ev_1',
    effectRamoAdmin: true,
  });
  assert.equal(activeOn.effectRamoAdmin, true);
  assert.equal(isRamoAdminEffectActive(activeOn), true);
});

test('shouldApplyRamoMutation, applyRamoMutationStats, and applyRamoAdminCoinMultiplier behave accurately', () => {
  const offState = normalizeLiveEventDoc('current', {
    active: true,
    name: 'テスト',
    sessionId: 'ev_1',
    effectRamoAdmin: false,
  });
  const onState = normalizeLiveEventDoc('current', {
    active: true,
    name: 'テスト',
    sessionId: 'ev_1',
    effectRamoAdmin: true,
  });

  assert.equal(shouldApplyRamoMutation(offState, () => 0.01), false);
  assert.equal(shouldApplyRamoMutation(onState, () => 0.0), true);
  assert.equal(shouldApplyRamoMutation(onState, () => 0.0999), true);
  assert.equal(shouldApplyRamoMutation(onState, () => 0.1), false);
  assert.equal(shouldApplyRamoMutation(onState, () => 0.95), false);

  assert.deepEqual(applyRamoMutationStats(40, 2.2), { hp: 60, atk: 3.3 });
  assert.deepEqual(applyRamoMutationStats(35, 4.1), { hp: 52.5, atk: 6.2 });
  assert.deepEqual(applyRamoMutationStats(Infinity, 5), { hp: Infinity, atk: 7.5 });

  assert.equal(applyRamoAdminCoinMultiplier(120, offState), 120);
  assert.equal(applyRamoAdminCoinMultiplier(120, onState), 360);
  assert.equal(applyRamoAdminCoinMultiplier(0, onState), 0);
});

test('mutated ball helpers and compact inventory serialization round-trip cleanly', () => {
  const normalized = normalizeMutatedBallCounts({
    sponge_ball: 2,
    zero_ball: 0,
    neg_ball: -3,
    float_ball: 1.9,
  });
  assert.deepEqual(normalized, { sponge_ball: 2, float_ball: 1 });

  const profile = {
    ownedBalls: ['sponge_ball', 'shield_ball', 'empty_ball'],
    ballCounts: { sponge_ball: 3, shield_ball: 2, empty_ball: 0 },
    ballLevels: { sponge_ball: 5, shield_ball: 1 },
    mutatedBallCounts: { sponge_ball: 1, shield_ball: 9 },
  };
  assert.equal(hasMutatedBall(profile, 'sponge_ball'), true);
  assert.equal(hasMutatedBall(profile, 'missing_ball'), false);

  const { ballsJson, totalBalls } = serializeCompactInventory(profile);
  assert.equal(totalBalls, 5);
  const parsed = parseCompactInventory(ballsJson);
  assert.deepEqual(parsed, [
    { id: 'sponge_ball', count: 3, level: 5, mutatedCount: 1 },
    { id: 'shield_ball', count: 2, level: 1, mutatedCount: 2 },
  ]);
  assert.deepEqual(parseCompactInventory('invalid-json'), []);
});

test('parseAdminCommandScript parses /remove list and BALL_CATALOG includes dragon_glider_ball without raid balls', () => {
  const parsed = parseAdminCommandScript('/start true\n/remove list', BALL_CATALOG);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.commands.length, 1);
  assert.equal(parsed.commands[0].type, 'remove_list');

  assert.equal(BALL_CATALOG.evo_titan_raid_ball, undefined);
  assert.equal(BALL_CATALOG.dragon_glider_ball.rarity, 'super_rare');
  assert.equal(BALL_CATALOG.dragon_glider_ball.hp, 25);
  assert.equal(BALL_CATALOG.dragon_glider_ball.atk, 2.8);
});

