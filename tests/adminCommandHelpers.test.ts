import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  ADMIN_COMMAND_SCOPE,
  MAX_COMMANDS_PER_RUN,
  POST_MESSAGE_MAX,
  POST_SCOPE,
  TITLE_DURATION_DEFAULT_SEC,
  TITLE_DURATION_MAX_SEC,
  TITLE_DURATION_MIN_SEC,
  buildAdminCommandDoc,
  buildAdminPostDoc,
  buildOfflinePlayerTargetId,
  inspectAdminScriptState,
  isOfflineNameFallbackId,
  normalizeAdminCommandDoc,
  normalizeAdminPostDoc,
  parseAdminCommandScript,
  parseBanTimeToken,
  parseCommandSelector,
  resolveBallByQuery,
  resolveSelectorTargets,
  sanitizeCommandTokenId,
  sanitizePostMessage,
  shouldProcessAdminCommand,
  shouldReceiveAdminPost,
  tokenizeCommandLine,
} from '../lib/adminCommandHelpers.js';

test('resolveBallByQuery matches Japanese ball names, NFKC variants, and catalog IDs', () => {
  assert.equal(resolveBallByQuery('スポンジボール', BALL_CATALOG)?.id, 'sponge_ball');
  assert.equal(resolveBallByQuery('マジシャンボール', BALL_CATALOG)?.id, 'magician_ball');
  assert.equal(resolveBallByQuery('ﾏｼﾞｼｬﾝﾎﾞｰﾙ', BALL_CATALOG)?.id, 'magician_ball');
  assert.equal(resolveBallByQuery('red_laser_ball', BALL_CATALOG)?.id, 'red_laser_ball');
  assert.equal(resolveBallByQuery('ブルーレーザーボール', BALL_CATALOG)?.id, 'laser_ball');
  assert.equal(resolveBallByQuery('存在しないボール', BALL_CATALOG), null);
  assert.equal(resolveBallByQuery('', BALL_CATALOG), null);
});

test('tokenizeCommandLine preserves quotes and spaces inside @y[name=...] brackets', () => {
  assert.deepEqual(
    tokenizeCommandLine('/giveball @m マジシャンボール').map((t) => t.value),
    ['/giveball', '@m', 'マジシャンボール']
  );
  assert.deepEqual(
    tokenizeCommandLine('/giveball @y[name=プレイヤー 1] スポンジボール').map((t) => t.value),
    ['/giveball', '@y[name=プレイヤー 1]', 'スポンジボール']
  );
  assert.deepEqual(
    tokenizeCommandLine('/title @a "10" 8').map((t) => ({ value: t.value, quoted: t.quoted })),
    [
      { value: '/title', quoted: false },
      { value: '@a', quoted: false },
      { value: '10', quoted: true },
      { value: '8', quoted: false },
    ]
  );
});

test('parseCommandSelector handles @m, @a, @y[name=...], and rejects invalid selectors', () => {
  assert.deepEqual(parseCommandSelector('@m'), { ok: true, selectorType: 'self', raw: '@m' });
  assert.deepEqual(parseCommandSelector('@A'), { ok: true, selectorType: 'all', raw: '@A' });
  assert.deepEqual(parseCommandSelector('@y[name=ユーザーB]'), {
    ok: true,
    selectorType: 'player',
    playerName: 'ユーザーB',
    raw: '@y[name=ユーザーB]',
  });
  assert.deepEqual(parseCommandSelector('@y[name="プレイヤー 2"]'), {
    ok: true,
    selectorType: 'player',
    playerName: 'プレイヤー 2',
    raw: '@y[name="プレイヤー 2"]',
  });
  assert.deepEqual(parseCommandSelector('@y:たろう'), {
    ok: true,
    selectorType: 'player',
    playerName: 'たろう',
    raw: '@y:たろう',
  });
  assert.deepEqual(parseCommandSelector('@y=ユーザーC'), {
    ok: true,
    selectorType: 'player',
    playerName: 'ユーザーC',
    raw: '@y=ユーザーC',
  });
  assert.equal(parseCommandSelector('@y').ok, false);
  assert.equal(parseCommandSelector('@y:').ok, false);
  assert.equal(parseCommandSelector('@y[name=]').ok, false);
  assert.equal(parseCommandSelector('@x').ok, false);
});

test('inspectAdminScriptState toggles execution button visibility with /start true and /start false', () => {
  assert.equal(inspectAdminScriptState('').isExecuteVisible, false);
  assert.equal(inspectAdminScriptState('/giveball @m スポンジボール').isExecuteVisible, false);

  const enabled = inspectAdminScriptState('/start true\n/giveball @m マジシャンボール');
  assert.equal(enabled.isExecuteVisible, true);
  assert.equal(enabled.latestStartState, 'true');

  const stopped = inspectAdminScriptState('/start true\n/giveball @m マジシャンボール\n/start false');
  assert.equal(stopped.isExecuteVisible, false);
  assert.equal(stopped.latestStartState, 'false');

  const restarted = inspectAdminScriptState('/start false\n/start true');
  assert.equal(restarted.isExecuteVisible, true);
});

test('parseAdminCommandScript requires active /start true and parses /giveball and /title properly', () => {
  // Missing /start true
  const noStart = parseAdminCommandScript('/giveball @m スポンジボール', BALL_CATALOG);
  assert.equal(noStart.ok, false);
  assert.equal(noStart.hasActiveStart, false);

  // /start false disables execution
  const stopped = parseAdminCommandScript('/start true\n/title @m テスト\n/start false', BALL_CATALOG);
  assert.equal(stopped.ok, false);
  assert.equal(stopped.hasActiveStart, false);

  // Non-operator running /giveball fails
  const nonOpGive = parseAdminCommandScript('/start true\n/giveball @m スポンジボール', BALL_CATALOG, { isOperator: false });
  assert.equal(nonOpGive.ok, false);
  assert.match(nonOpGive.error, /オペレーター権限が必要です/);

  // Valid script with comments, operator tag, /giveball, default 5s /title, and custom 1..15s /title
  const valid = parseAdminCommandScript(
    [
      '# コメント行はスキップ',
      '/giveball @m スーパーボール', // skipped before /start true
      '/start true',
      '/tag add ope',
      '/giveball @m マジシャンボール',
      '/giveball @y[name=ユーザーB] レッドレーザーボール',
      '/title @a イベント開始！',
      '/title @y[name=ユーザーB] おめでとう 12',
      '/title @m 最低秒数 1秒',
      '/title @m "100" 15',
    ].join('\n'),
    BALL_CATALOG
  );
  assert.equal(valid.ok, true);
  assert.equal(valid.skippedInactiveCount, 1);
  assert.equal(valid.commands.length, 7); // 1 tag + 2 giveball + 4 title

  assert.equal(valid.commands[1].type, 'giveball');
  assert.equal(valid.commands[1].selector.selectorType, 'self');
  assert.equal(valid.commands[1].ballId, 'magician_ball');

  assert.equal(valid.commands[2].type, 'giveball');
  assert.equal(valid.commands[2].selector.selectorType, 'player');
  assert.equal(valid.commands[2].selector.playerName, 'ユーザーB');
  assert.equal(valid.commands[2].ballId, 'red_laser_ball');

  assert.equal(valid.commands[3].type, 'title');
  assert.equal(valid.commands[3].titleText, 'イベント開始！');
  assert.equal(valid.commands[3].durationSec, TITLE_DURATION_DEFAULT_SEC);

  assert.equal(valid.commands[4].titleText, 'おめでとう');
  assert.equal(valid.commands[4].durationSec, 12);

  assert.equal(valid.commands[5].titleText, '最低秒数');
  assert.equal(valid.commands[5].durationSec, TITLE_DURATION_MIN_SEC);

  assert.equal(valid.commands[6].titleText, '100');
  assert.equal(valid.commands[6].durationSec, TITLE_DURATION_MAX_SEC);
});

test('parseAdminCommandScript rejects out-of-range duration, unknown ball, and command count overflow', () => {
  const zeroSec = parseAdminCommandScript('/start true\n/title @a テスト 0', BALL_CATALOG);
  assert.equal(zeroSec.ok, false);

  const tooLongSec = parseAdminCommandScript('/start true\n/title @a テスト 16', BALL_CATALOG);
  assert.equal(tooLongSec.ok, false);

  const badBall = parseAdminCommandScript('/start true\n/giveball @m なぞのボール', BALL_CATALOG);
  assert.equal(badBall.ok, false);

  const manyLines = ['/start true'];
  for (let i = 0; i < MAX_COMMANDS_PER_RUN + 1; i++) {
    manyLines.push('/title @m テスト');
  }
  const overflow = parseAdminCommandScript(manyLines.join('\n'), BALL_CATALOG);
  assert.equal(overflow.ok, false);
});

test('resolveSelectorTargets finds @m, @a, and prefers active presence record for @y[name=...]', () => {
  const ctx = {
    selfVisitorId: 'aaaa1111bbbb2222cccc3333',
    selfUsername: '管理者A',
    presenceRecords: [
      { visitorId: 'old111111111111111111111', username: 'ユーザーB', activeNow: false, lastSeenAtMs: 100 },
      { visitorId: 'new222222222222222222222', username: 'ユーザーB', activeNow: true, lastSeenAtMs: 200 },
    ],
  };

  assert.deepEqual(resolveSelectorTargets({ selectorType: 'self' }, ctx), {
    ok: true,
    targets: [{ visitorId: 'aaaa1111bbbb2222cccc3333', username: '管理者A' }],
  });
  assert.deepEqual(resolveSelectorTargets({ selectorType: 'all' }, ctx), {
    ok: true,
    targets: [{ visitorId: '*', username: '全員' }],
  });
  assert.deepEqual(resolveSelectorTargets({ selectorType: 'player', playerName: 'ユーザーB' }, ctx), {
    ok: true,
    targets: [{ visitorId: 'new222222222222222222222', username: 'ユーザーB' }],
  });
  assert.equal(
    resolveSelectorTargets({ selectorType: 'player', playerName: '不在プレイヤー' }, ctx).ok,
    false
  );
  // Self fallback when presence cache doesn't yet include self
  assert.deepEqual(
    resolveSelectorTargets(
      { selectorType: 'player', playerName: '管理者A' },
      { selfVisitorId: 'aaaa1111bbbb2222cccc3333', selfUsername: '管理者A', presenceRecords: [] }
    ),
    {
      ok: true,
      targets: [{ visitorId: 'aaaa1111bbbb2222cccc3333', username: '管理者A' }],
    }
  );
});

test('buildAdminCommandDoc, normalizeAdminCommandDoc, and shouldProcessAdminCommand filter targets, freshness, and dedup', () => {
  assert.equal(sanitizeCommandTokenId('cmd-123!@#'), 'cmd-123');
  const rawTitle = buildAdminCommandDoc({
    commandId: 'cmd_title_1',
    type: 'title',
    selectorType: 'all',
    targetVisitorId: '*',
    targetName: '全員',
    titleText: 'こんにちは',
    durationSec: 99, // clamped to 15
    issuerVisitorId: 'admin_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal(rawTitle.commandScope, ADMIN_COMMAND_SCOPE);
  assert.equal(rawTitle.durationSec, 15);

  const now = 1_700_000_100_000;
  const freshTitle = normalizeAdminCommandDoc('cmd_title_1', { ...rawTitle, createdAtMs: now - 3000 });
  assert.equal(
    shouldProcessAdminCommand(freshTitle, {
      selfVisitorId: 'player_b',
      nowMs: now,
      bootNowMs: now - 1000,
      executedIds: new Set(),
    }),
    true
  );

  // Deduplicated
  assert.equal(
    shouldProcessAdminCommand(freshTitle, {
      selfVisitorId: 'player_b',
      nowMs: now,
      bootNowMs: now - 1000,
      executedIds: new Set(['cmd_title_1']),
    }),
    false
  );

  // Stale title expired beyond window
  const staleTitle = normalizeAdminCommandDoc('cmd_title_old', {
    ...rawTitle,
    commandId: 'cmd_title_old',
    createdAtMs: now - 40_000,
  });
  assert.equal(
    shouldProcessAdminCommand(staleTitle, {
      selfVisitorId: 'player_b',
      nowMs: now,
      bootNowMs: now - 1000,
      executedIds: new Set(),
    }),
    false
  );

  // Targeted giveball only runs for target player
  const giveDoc = normalizeAdminCommandDoc('cmd_give_1', {
    ...buildAdminCommandDoc({
      commandId: 'cmd_give_1',
      type: 'giveball',
      selectorType: 'player',
      targetVisitorId: 'player_b',
      targetName: 'ユーザーB',
      ballId: 'magician_ball',
      ballName: 'マジシャンボール',
      issuerVisitorId: 'admin_1',
      issuerName: '管理者',
      serverAuth: 'srv',
      adminChannel: 'ch',
    }),
    createdAtMs: now - 2000,
  });

  assert.equal(
    shouldProcessAdminCommand(giveDoc, {
      selfVisitorId: 'player_a',
      nowMs: now,
      bootNowMs: now,
      executedIds: new Set(),
    }),
    false
  );
  // Targeted player processes command even if not admin authenticated
  assert.equal(
    shouldProcessAdminCommand(giveDoc, {
      selfVisitorId: 'player_b',
      nowMs: now,
      bootNowMs: now,
      executedIds: new Set(),
    }),
    true
  );
});

test('parseAdminCommandScript parses /link command with content, size, visibility, and duration', () => {
  const parsed = parseAdminCommandScript(
    [
      '/start true',
      '/link Youtube max true 10000',
      '/link https://www.youtube.com/embed/test large false',
      '/link SimpleText medium true',
    ].join('\n'),
    BALL_CATALOG
  );

  assert.equal(parsed.ok, true);
  assert.equal(parsed.commands.length, 3);

  assert.equal(parsed.commands[0].type, 'link');
  assert.equal(parsed.commands[0].linkContent, 'Youtube');
  assert.equal(parsed.commands[0].linkSize, 'max');
  assert.equal(parsed.commands[0].linkVisible, true);
  assert.equal(parsed.commands[0].durationSec, 10000);

  assert.equal(parsed.commands[1].linkContent, 'https://www.youtube.com/embed/test');
  assert.equal(parsed.commands[1].linkSize, 'large');
  assert.equal(parsed.commands[1].linkVisible, false);
  assert.equal(parsed.commands[1].durationSec, 0); // infinite

  const linkDoc = buildAdminCommandDoc({
    commandId: 'cmd_link_1',
    type: 'link',
    linkContent: 'Youtube',
    linkSize: 'max',
    linkVisible: true,
    durationSec: 10000,
    issuerVisitorId: 'admin_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal(linkDoc.type, 'link');
  assert.equal(linkDoc.targetVisitorId, 'admin_1'); // self only
  assert.equal(linkDoc.linkVisible, true);
  assert.equal(linkDoc.durationSec, 10000);
});

test('parseBanTimeToken parses 1 (1m), 0.5 (30s), 100 (100m), 1D (1 day), and remove', () => {
  assert.deepEqual(parseBanTimeToken('1'), { ok: true, isRemove: false, seconds: 60, text: '1' });
  assert.deepEqual(parseBanTimeToken('0.5'), { ok: true, isRemove: false, seconds: 30, text: '0.5' });
  assert.deepEqual(parseBanTimeToken('100'), { ok: true, isRemove: false, seconds: 6000, text: '100' });
  assert.deepEqual(parseBanTimeToken('1D'), { ok: true, isRemove: false, seconds: 86400, text: '1D' });
  assert.deepEqual(parseBanTimeToken('1d'), { ok: true, isRemove: false, seconds: 86400, text: '1d' });
  assert.deepEqual(parseBanTimeToken('remove'), { ok: true, isRemove: true, seconds: 0, text: 'remove' });
  assert.deepEqual(parseBanTimeToken('REMOVE'), { ok: true, isRemove: true, seconds: 0, text: 'remove' });
  assert.equal(parseBanTimeToken('').ok, false);
  assert.equal(parseBanTimeToken('abc').ok, false);
});

test('parseAdminCommandScript parses /remove for regular admins with count, all, authentic default, and clone suffix', () => {
  const parsed = parseAdminCommandScript(
    [
      '/start true',
      '/remove @m スポンジボール',
      '/remove @a マジシャンボール 5',
      '/remove @y[name=ユーザーB] 盾ボール all',
      '/remove @y:たろう スポンジボール 全削除',
      '/remove @m スポンジボール 2 clone',
      '/remove @m マジシャンボール 複製',
    ].join('\n'),
    BALL_CATALOG,
    { isOperator: false }
  );

  assert.equal(parsed.ok, true);
  assert.equal(parsed.commands.length, 6);

  assert.equal(parsed.commands[0].type, 'remove');
  assert.equal(parsed.commands[0].selector.selectorType, 'self');
  assert.equal(parsed.commands[0].ballId, 'sponge_ball');
  assert.equal(parsed.commands[0].removeCount, 1);
  assert.equal(parsed.commands[0].removeClone, false);
  assert.equal(parsed.commands[0].durationSec, 1);

  assert.equal(parsed.commands[1].selector.selectorType, 'all');
  assert.equal(parsed.commands[1].ballId, 'magician_ball');
  assert.equal(parsed.commands[1].removeCount, 5);
  assert.equal(parsed.commands[1].removeClone, false);
  assert.equal(parsed.commands[1].durationSec, 5);

  assert.equal(parsed.commands[2].selector.selectorType, 'player');
  assert.equal(parsed.commands[2].selector.playerName, 'ユーザーB');
  assert.equal(parsed.commands[2].ballId, 'shield_ball');
  assert.equal(parsed.commands[2].removeCount, 9999);
  assert.equal(parsed.commands[2].durationSec, 9999);

  assert.equal(parsed.commands[3].selector.playerName, 'たろう');
  assert.equal(parsed.commands[3].ballId, 'sponge_ball');
  assert.equal(parsed.commands[3].removeCount, 9999);
  assert.equal(parsed.commands[3].removeClone, false);

  assert.equal(parsed.commands[4].ballId, 'sponge_ball__clone');
  assert.equal(parsed.commands[4].removeCount, 2);
  assert.equal(parsed.commands[4].removeClone, true);
  assert.equal(parsed.commands[4].durationSec, 2);

  assert.equal(parsed.commands[5].ballId, 'magician_ball__clone');
  assert.equal(parsed.commands[5].removeCount, 1);
  assert.equal(parsed.commands[5].removeClone, true);
  assert.equal(parsed.commands[5].durationSec, 1);

  const removeDoc = buildAdminCommandDoc({
    commandId: 'cmd_remove_count_1',
    type: 'remove',
    selectorType: 'player',
    targetVisitorId: 'user_b',
    targetName: 'ユーザーB',
    ballId: 'sponge_ball',
    ballName: 'スポンジボール',
    durationSec: 5,
    issuerVisitorId: 'admin_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal(removeDoc.type, 'remove');
  assert.equal(removeDoc.ballId, 'sponge_ball');
  assert.equal(removeDoc.durationSec, 5);
});

test('parseAdminCommandScript enforces operator permission for /givecoin and /ban and unlocks via /tag add ope', () => {
  // Non-operator running /givecoin or /ban fails
  const blocked = parseAdminCommandScript(
    [
      '/start true',
      '/givecoin @m 1000',
    ].join('\n'),
    BALL_CATALOG,
    { isOperator: false }
  );
  assert.equal(blocked.ok, false);
  assert.match(blocked.error, /オペレーター権限が必要です/);

  // Unlocked via /tag add ope in script
  const unlocked = parseAdminCommandScript(
    [
      '/start true',
      '/tag add ope',
      '/givecoin @m 5000',
      '/givecoin @a 10000',
      '/ban @y[name=ユーザーB] 1',
      '/ban @y:ユーザーB 0.5',
      '/ban @m 100',
      '/ban @a 1D',
      '/ban @y[name=ユーザーB] remove',
    ].join('\n'),
    BALL_CATALOG
  );
  assert.equal(unlocked.ok, true);
  assert.equal(unlocked.isOperator, true);
  assert.equal(unlocked.commands.length, 8); // 1 tag + 2 givecoin + 5 ban

  assert.equal(unlocked.commands[1].type, 'givecoin');
  assert.equal(unlocked.commands[1].coinAmount, 5000);

  assert.equal(unlocked.commands[2].type, 'givecoin');
  assert.equal(unlocked.commands[2].coinAmount, 10000);

  assert.equal(unlocked.commands[3].type, 'ban');
  assert.equal(unlocked.commands[3].isRemove, false);
  assert.equal(unlocked.commands[3].banDurationSec, 60);

  assert.equal(unlocked.commands[4].type, 'ban');
  assert.equal(unlocked.commands[4].banDurationSec, 30);

  assert.equal(unlocked.commands[5].type, 'ban');
  assert.equal(unlocked.commands[5].banDurationSec, 6000);

  assert.equal(unlocked.commands[6].type, 'ban');
  assert.equal(unlocked.commands[6].banDurationSec, 86400);

  assert.equal(unlocked.commands[7].type, 'ban');
  assert.equal(unlocked.commands[7].isRemove, true);
});

test('buildAdminCommandDoc and normalizeAdminCommandDoc support remove, givecoin, and ban', () => {
  const removeDoc = buildAdminCommandDoc({
    commandId: 'cmd_remove_1',
    type: 'remove',
    selectorType: 'all',
    targetVisitorId: '*',
    targetName: '全員',
    ballId: 'sponge_ball',
    ballName: 'スポンジボール',
    issuerVisitorId: 'admin_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal(removeDoc.type, 'remove');
  assert.equal(removeDoc.ballId, 'sponge_ball');

  const coinDoc = buildAdminCommandDoc({
    commandId: 'cmd_coin_1',
    type: 'givecoin',
    selectorType: 'player',
    targetVisitorId: 'user_b',
    targetName: 'ユーザーB',
    titleText: '5000',
    durationSec: 5000,
    issuerVisitorId: 'admin_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal(coinDoc.type, 'givecoin');
  assert.equal(coinDoc.durationSec, 5000);
  assert.equal(coinDoc.titleText, '5000');

  const banDoc = buildAdminCommandDoc({
    commandId: 'cmd_ban_1',
    type: 'ban',
    selectorType: 'self',
    targetVisitorId: 'admin_1',
    targetName: '管理者',
    titleText: '1D',
    durationSec: 86400,
    issuerVisitorId: 'admin_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal(banDoc.type, 'ban');
  assert.equal(banDoc.durationSec, 86400);
  assert.equal(banDoc.titleText, '1D');
});

test('parseAdminCommandScript parses /endless <selection> remove for ranks 1-5 and names', () => {
  const parsed = parseAdminCommandScript(
    [
      '/start true',
      '/endless 1 remove',
      '/endless #3 remove',
      '/endless 5位 remove',
      '/endless たろう remove',
    ].join('\n'),
    BALL_CATALOG
  );

  assert.equal(parsed.ok, true);
  assert.equal(parsed.commands.length, 4);

  assert.equal(parsed.commands[0].type, 'endless_remove');
  assert.equal(parsed.commands[0].targetRank, 1);
  assert.equal(parsed.commands[0].action, 'remove');

  assert.equal(parsed.commands[1].type, 'endless_remove');
  assert.equal(parsed.commands[1].targetRank, 3);

  assert.equal(parsed.commands[2].type, 'endless_remove');
  assert.equal(parsed.commands[2].targetRank, 5);

  assert.equal(parsed.commands[3].type, 'endless_remove');
  assert.equal(parsed.commands[3].targetRank, null);
  assert.equal(parsed.commands[3].targetName, 'たろう');

  const invalid = parseAdminCommandScript('/start true\n/endless 1 add', BALL_CATALOG);
  assert.equal(invalid.ok, false);
});

test('parseAdminCommandScript parses operator-only /post command with 20-char message limit and post helpers', () => {
  // Non-operator blocked
  const nonOp = parseAdminCommandScript('/start true\n/post @a ball スポンジボール おつかれ', BALL_CATALOG, {
    isOperator: false,
  });
  assert.equal(nonOp.ok, false);
  assert.match(nonOp.error, /オペレーター権限が必要です/);

  // Message > 20 chars blocked
  const tooLong = parseAdminCommandScript(
    `/start true\n/post @a coin 5000 ${'あ'.repeat(POST_MESSAGE_MAX + 1)}`,
    BALL_CATALOG,
    { isOperator: true }
  );
  assert.equal(tooLong.ok, false);
  assert.match(tooLong.error, /20文字以内/);

  // Valid ball & coin posts including glitch_ball
  const okRes = parseAdminCommandScript(
    [
      '/start true',
      '/post @a ball スポンジボール いつもありがとう！',
      '/post @y:たろう coin 5000 報酬です',
      '/post @m ball グリッチボール',
    ].join('\n'),
    BALL_CATALOG,
    { isOperator: true }
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.commands.length, 3);
  assert.equal(okRes.commands[0].type, 'post');
  assert.equal(okRes.commands[0].itemType, 'ball');
  assert.equal(okRes.commands[0].ballId, 'sponge_ball');
  assert.equal(okRes.commands[0].message, 'いつもありがとう！');
  assert.equal(okRes.commands[1].itemType, 'coin');
  assert.equal(okRes.commands[1].coinAmount, 5000);
  assert.equal(okRes.commands[1].selector.playerName, 'たろう');
  assert.equal(okRes.commands[2].ballId, 'glitch_ball');

  // Post doc builder/normalizer/receiver filtering
  const rawDoc = buildAdminPostDoc({
    postId: 'post_abc_1',
    selectorType: 'all',
    targetVisitorId: '*',
    targetName: '全員',
    itemType: 'coin',
    coinAmount: 5000,
    message: sanitizePostMessage('あ'.repeat(30)),
    issuerVisitorId: 'adm1',
    issuerName: '運営者',
  });
  assert.equal(rawDoc.postScope, POST_SCOPE);
  assert.equal(rawDoc.message.length, POST_MESSAGE_MAX);
  const norm = normalizeAdminPostDoc('post_abc_1', rawDoc);
  assert.equal(shouldReceiveAdminPost(norm, { selfVisitorId: 'p1', claimedPostIds: [] }), true);
  assert.equal(shouldReceiveAdminPost(norm, { selfVisitorId: 'p1', claimedPostIds: ['post_abc_1'] }), false);

  const targeted = normalizeAdminPostDoc('post_t1', buildAdminPostDoc({
    postId: 'post_t1',
    selectorType: 'player',
    targetVisitorId: 'target_id',
    targetName: 'たろう',
    itemType: 'ball',
    ballId: 'sponge_ball',
    ballName: 'スポンジボール',
    message: 'どうぞ',
    issuerVisitorId: 'adm1',
    issuerName: '運営者',
  }));
  assert.equal(shouldReceiveAdminPost(targeted, { selfVisitorId: 'other_id', claimedPostIds: [] }), false);
  assert.equal(shouldReceiveAdminPost(targeted, { selfVisitorId: 'target_id', claimedPostIds: [] }), true);

  // tradeProfiles fallback in resolveSelectorTargets
  const tradeTarget = resolveSelectorTargets(
    { selectorType: 'player', playerName: 'たろう' },
    {
      selfVisitorId: 'self_1',
      selfUsername: '自分',
      presenceRecords: [],
      tradeProfiles: [{ visitorId: 'tp_taro', username: 'たろう', lastSeenAtMs: 500 }],
    }
  );
  assert.equal(tradeTarget.ok, true);
  assert.equal(tradeTarget.targets[0].visitorId, 'tp_taro');
});

test('Full-width @a/@y selectors, spaced @y names, offline /post fallback, and name-based post receipt', () => {
  // Full-width IME selectors
  assert.deepEqual(parseCommandSelector('＠ａ'), { ok: true, selectorType: 'all', raw: '@a' });
  assert.deepEqual(parseCommandSelector('＠ｍ'), { ok: true, selectorType: 'self', raw: '@m' });
  assert.deepEqual(parseCommandSelector('＠ｙ：たろう'), {
    ok: true,
    selectorType: 'player',
    playerName: 'たろう',
    raw: '@y:たろう',
  });

  // Spaced & quoted forms in /post
  const parsed = parseAdminCommandScript(
    [
      '/start true',
      '/tag add ope',
      '/post ＠ｙ：たろう coin 500 ありがとう',
      '/post @y じろう ball スポンジボール',
      '/post @y:"Player One" coin 1200 やあ',
      '/post ＠ａ coin 300 全員へ',
    ].join('\n'),
    BALL_CATALOG
  );
  assert.equal(parsed.ok, true);
  assert.equal(parsed.commands.length, 5);
  assert.equal(parsed.commands[1].selector.playerName, 'たろう');
  assert.equal(parsed.commands[2].selector.playerName, 'じろう');
  assert.equal(parsed.commands[2].ballId, 'sponge_ball');
  assert.equal(parsed.commands[3].selector.playerName, 'Player One');
  assert.equal(parsed.commands[3].coinAmount, 1200);
  assert.equal(parsed.commands[4].selector.selectorType, 'all');

  // Offline extraPlayers lookup (e.g. from leaderboard/market)
  const extraHit = resolveSelectorTargets(
    { selectorType: 'player', playerName: 'じろう' },
    {
      selfVisitorId: 'self_1',
      selfUsername: '自分',
      presenceRecords: [],
      tradeProfiles: [],
      extraPlayers: [{ visitorId: 'lb_jiro', username: 'じろう', lastSeenAtMs: 100 }],
    }
  );
  assert.equal(extraHit.ok, true);
  assert.equal(extraHit.targets[0].visitorId, 'lb_jiro');

  // Offline name fallback for /post when target isn't in any directory yet
  const offlineFallback = resolveSelectorTargets(
    { selectorType: 'player', playerName: '未知のプレイヤー' },
    {
      selfVisitorId: 'self_1',
      selfUsername: '自分',
      presenceRecords: [],
      tradeProfiles: [],
      extraPlayers: [],
      allowOfflineNameFallback: true,
    }
  );
  assert.equal(offlineFallback.ok, true);
  assert.equal(offlineFallback.targets[0].isNameFallback, true);
  assert.equal(isOfflineNameFallbackId(offlineFallback.targets[0].visitorId), true);
  assert.equal(offlineFallback.targets[0].visitorId, buildOfflinePlayerTargetId('未知のプレイヤー'));

  // Name-based offline post is delivered when recipient's username matches
  const offlinePost = normalizeAdminPostDoc(
    'post_offline_1',
    buildAdminPostDoc({
      postId: 'post_offline_1',
      selectorType: 'player',
      targetVisitorId: offlineFallback.targets[0].visitorId,
      targetName: '未知のプレイヤー',
      itemType: 'coin',
      coinAmount: 1000,
      message: 'オフライン送信',
      issuerVisitorId: 'adm1',
      issuerName: '運営者',
    })
  );
  assert.equal(
    shouldReceiveAdminPost(offlinePost, {
      selfVisitorId: 'later_real_id',
      selfUsername: '未知のプレイヤー',
      claimedPostIds: [],
    }),
    true
  );
  assert.equal(
    shouldReceiveAdminPost(offlinePost, {
      selfVisitorId: 'other_real_id',
      selfUsername: '別の人',
      claimedPostIds: [],
    }),
    false
  );
});

test('/giftadmincrate works for regular admins, supports aliases/@a/@y, and uses 24h name-fallback delivery', () => {
  // Regular admin (isOperator: false) is allowed!
  const parsed = parseAdminCommandScript(
    [
      '/start true',
      '/giftadmincrate @m らも 100',
      '/giftadmincrate @a kotaro 5',
      '/giftadmincrate @y:たろう ドラゴン 3',
      '/giftadmincrate @y:じろう Rioto 1',
    ].join('\n'),
    BALL_CATALOG,
    { isOperator: false }
  );
  assert.equal(parsed.ok, true);
  assert.equal(parsed.commands.length, 4);
  assert.equal(parsed.commands[0].type, 'giftadmincrate');
  assert.equal(parsed.commands[0].ballId, 'admin_ramo_crate');
  assert.equal(parsed.commands[0].durationSec, 100);
  assert.equal(parsed.commands[1].ballId, 'admin_kotaro_crate');
  assert.equal(parsed.commands[1].selector.selectorType, 'all');
  assert.equal(parsed.commands[1].durationSec, 5);
  assert.equal(parsed.commands[2].ballId, 'admin_dragon_crate');
  assert.equal(parsed.commands[2].selector.playerName, 'たろう');
  assert.equal(parsed.commands[2].durationSec, 3);
  assert.equal(parsed.commands[3].ballId, 'admin_dragon_crate');

  // Invalid type or count rejected
  assert.equal(
    parseAdminCommandScript('/start true\n/giftadmincrate @m 不明クレート 1', BALL_CATALOG, { isOperator: false }).ok,
    false
  );
  assert.equal(
    parseAdminCommandScript('/start true\n/giftadmincrate @m らも 0', BALL_CATALOG, { isOperator: false }).ok,
    false
  );
  assert.equal(
    parseAdminCommandScript('/start true\n/giftadmincrate @m らも 10000', BALL_CATALOG, { isOperator: false }).ok,
    false
  );

  // Doc build/normalize/24h window + offline username fallback
  const now = 1_700_000_000_000;
  const fallbackId = buildOfflinePlayerTargetId('たろう');
  const rawDoc = buildAdminCommandDoc({
    commandId: 'cmd_gift_1',
    type: 'giftadmincrate',
    selectorType: 'player',
    targetVisitorId: fallbackId,
    targetName: 'たろう',
    ballId: 'admin_ramo_crate',
    ballName: 'Adminらもクレート',
    durationSec: 12,
    issuerVisitorId: 'adm_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal(rawDoc.type, 'giftadmincrate');
  assert.equal(rawDoc.ballId, 'admin_ramo_crate');
  assert.equal(rawDoc.durationSec, 12);

  const normDoc = normalizeAdminCommandDoc('cmd_gift_1', {
    ...rawDoc,
    createdAtMs: now - 6 * 60 * 60 * 1000, // 6h old -> still within 24h grant window
  });
  assert.equal(
    shouldProcessAdminCommand(normDoc, {
      selfVisitorId: 'real_taro_id',
      selfUsername: 'たろう',
      nowMs: now,
      bootNowMs: now,
      executedIds: new Set(),
    }),
    true
  );
  assert.equal(
    shouldProcessAdminCommand(normDoc, {
      selfVisitorId: 'real_other_id',
      selfUsername: 'はなこ',
      nowMs: now,
      bootNowMs: now,
      executedIds: new Set(),
    }),
    false
  );
});

test('non-link adminCommands omit link* fields for Firestore rules and @y matches across devices by username', () => {
  const doc = buildAdminCommandDoc({
    commandId: 'cmd_giveball_schema',
    type: 'giveball',
    selectorType: 'player',
    targetVisitorId: 'old_browser_id_123',
    targetName: 'たろう',
    ballId: 'sponge_ball',
    ballName: 'スポンジボール',
    issuerVisitorId: 'adm_1',
    issuerName: '管理者',
    serverAuth: 'srv',
    adminChannel: 'ch',
  });
  assert.equal('linkContent' in doc, false);
  assert.equal('linkSize' in doc, false);
  assert.equal('linkVisible' in doc, false);

  const expectedKeys = [
    'commandId',
    'type',
    'selectorType',
    'targetVisitorId',
    'targetName',
    'ballId',
    'ballName',
    'titleText',
    'durationSec',
    'issuerVisitorId',
    'issuerName',
    'commandScope',
    'adminChannel',
    'serverAuth',
  ].sort();
  assert.deepEqual(Object.keys(doc).sort(), expectedKeys);

  // Even when targetVisitorId is an older non-fallback ID (different browser/GitHub Pages),
  // matching username receives both the command and the /post!
  const normCmd = normalizeAdminCommandDoc('cmd_giveball_schema', {
    ...doc,
    createdAtMs: Date.now(),
  });
  assert.equal(
    shouldProcessAdminCommand(normCmd, {
      selfVisitorId: 'github_pages_new_id_456',
      selfUsername: 'たろう',
      nowMs: Date.now(),
      bootNowMs: Date.now(),
      executedIds: new Set(),
    }),
    true
  );
  assert.equal(
    shouldProcessAdminCommand(normCmd, {
      selfVisitorId: 'github_pages_new_id_456',
      selfUsername: '別プレイヤー',
      nowMs: Date.now(),
      bootNowMs: Date.now(),
      executedIds: new Set(),
    }),
    false
  );

  const normPost = normalizeAdminPostDoc(
    'post_xdevice_1',
    buildAdminPostDoc({
      postId: 'post_xdevice_1',
      selectorType: 'player',
      targetVisitorId: 'old_browser_id_123',
      targetName: 'たろう',
      itemType: 'coin',
      coinAmount: 5000,
      message: '届きます',
      issuerVisitorId: 'adm_1',
      issuerName: '運営者',
    })
  );
  assert.equal(
    shouldReceiveAdminPost(normPost, {
      selfVisitorId: 'github_pages_new_id_456',
      selfUsername: 'たろう',
      claimedPostIds: [],
    }),
    true
  );
  assert.equal(
    shouldReceiveAdminPost(normPost, {
      selfVisitorId: 'github_pages_new_id_456',
      selfUsername: '別プレイヤー',
      claimedPostIds: [],
    }),
    false
  );
});

