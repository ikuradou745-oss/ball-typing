export const LIVE_EVENT_DOC_ID = 'current';
export const LIVE_EVENT_SCOPE = 'public_event';
export const EVENT_POST_SCOPE = 'public_event_post';
export const EVENT_DELETED_SCOPE = 'deleted_event_post';
export const EVENT_REACTION_SCOPE = 'public_event_reaction';

export const EVENT_NAME_MAX = 40;
export const EVENT_POST_TITLE_MAX = 80;
export const EVENT_POST_BODY_MAX = 1000;
export const EVENT_CRATE_COUNT_MIN = 1;
export const EVENT_CRATE_COUNT_MAX = 9999;

export const INVENTORY_SCOPE = 'public_inventory';
export const INVENTORY_MAX_JSON_LEN = 8000;

export const RAMO_ADMIN_COIN_MULT = 3;
export const RAMO_MUTATION_CHANCE = 0.1;
export const RAMO_MUTATION_STAT_MULT = 1.5;

export const EVENT_EFFECTS_META = Object.freeze({
  ramo_admin: Object.freeze({
    id: 'ramo_admin',
    name: 'らもAdmin',
    shortLabel: 'らもAdmin',
    coinMult: RAMO_ADMIN_COIN_MULT,
    mutationChance: RAMO_MUTATION_CHANCE,
    mutationStatMult: RAMO_MUTATION_STAT_MULT,
    summary: 'コイン3倍＆対戦モードで10%の確率で「らも変異」ボール出現',
    details: Object.freeze([
      '獲得できるコインが 3倍 になります。',
      '対戦モードで敵ボールが 10% の確率で「らも変異」（バグ風の見た目）で出現します。',
      '「らも変異」のボールを倒してゲットすると、変異状態のまま入手できます。',
      '「らも変異」のボールは HP 1.5倍・攻撃力 1.5倍 になります。',
    ]),
  }),
});

export const EVENT_REACTIONS = Object.freeze(['like', 'dislike', 'heart', 'laugh', 'angry']);

export const EVENT_REACTION_META = Object.freeze({
  like: Object.freeze({ id: 'like', emoji: '👍', label: 'いいね' }),
  dislike: Object.freeze({ id: 'dislike', emoji: '👎', label: '低評価' }),
  heart: Object.freeze({ id: 'heart', emoji: '❤️', label: 'ハート' }),
  laugh: Object.freeze({ id: 'laugh', emoji: '😂', label: '面白い' }),
  angry: Object.freeze({ id: 'angry', emoji: '😡', label: '怒り' }),
});

export const EVENT_CRATE_OPTIONS = Object.freeze([
  Object.freeze({
    id: 'admin_kotaro_crate',
    name: 'Adminこたろクレート',
  }),
  Object.freeze({
    id: 'admin_ramo_crate',
    name: 'Adminらもクレート',
  }),
  Object.freeze({
    id: 'admin_dragon_crate',
    name: 'Adminドラゴンクレート（Rioto）',
  }),
]);

export function sanitizeEventTokenId(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}

export function sanitizeEventName(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[\r\n\t]+/g, ' ').slice(0, EVENT_NAME_MAX);
}

export function sanitizeEventPostTitle(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[\r\n\t]+/g, ' ').slice(0, EVENT_POST_TITLE_MAX);
}

export function sanitizeEventPostBody(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\r\n/g, '\n').slice(0, EVENT_POST_BODY_MAX);
}

export function isValidEventReactionType(type, allowNone = false) {
  if (allowNone && type === 'none') return true;
  return EVENT_REACTIONS.includes(type);
}

export function findEventCrateOption(crateId) {
  const cleanId = typeof crateId === 'string' ? crateId.trim() : '';
  return EVENT_CRATE_OPTIONS.find((opt) => opt.id === cleanId) || null;
}

function parseTimestampMs(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if (val && typeof val.toMillis === 'function') {
    return val.toMillis();
  }
  return 0;
}

export function createInactiveLiveEvent() {
  return {
    eventId: LIVE_EVENT_DOC_ID,
    active: false,
    name: '',
    sessionId: '',
    startedByVisitorId: '',
    startedByName: '',
    startedAtMs: 0,
    endedAtMs: 0,
    effectRamoAdmin: false,
    eventScope: LIVE_EVENT_SCOPE,
    updatedAtMs: 0,
  };
}

export function normalizeLiveEventDoc(docId, data = {}) {
  const eventId = sanitizeEventTokenId(data.eventId || docId || LIVE_EVENT_DOC_ID) || LIVE_EVENT_DOC_ID;
  const active = Boolean(data.active);
  const name = sanitizeEventName(data.name || '');
  const sessionId = sanitizeEventTokenId(data.sessionId || '');
  const startedByVisitorId = sanitizeEventTokenId(data.startedByVisitorId || '');
  const startedByName =
    typeof data.startedByName === 'string' && data.startedByName.trim()
      ? data.startedByName.trim().slice(0, 20)
      : '運営者';
  const isActuallyActive = active && Boolean(name) && Boolean(sessionId);
  return {
    eventId,
    active: isActuallyActive,
    name,
    sessionId,
    startedByVisitorId,
    startedByName,
    startedAtMs: Math.max(0, Math.floor(Number(data.startedAtMs) || 0)),
    endedAtMs: Math.max(0, Math.floor(Number(data.endedAtMs) || 0)),
    effectRamoAdmin: isActuallyActive ? Boolean(data.effectRamoAdmin) : false,
    eventScope: typeof data.eventScope === 'string' ? data.eventScope : LIVE_EVENT_SCOPE,
    updatedAtMs: parseTimestampMs(data.updatedAt) || Math.max(0, Math.floor(Number(data.updatedAtMs) || 0)),
  };
}

export function isEventActive(eventState) {
  return Boolean(
    eventState &&
      eventState.active === true &&
      typeof eventState.name === 'string' &&
      eventState.name.trim().length > 0 &&
      typeof eventState.sessionId === 'string' &&
      eventState.sessionId.trim().length > 0
  );
}

export function isRamoAdminEffectActive(eventState) {
  return isEventActive(eventState) && eventState.effectRamoAdmin === true;
}

export function shouldApplyRamoMutation(eventState, rngFn = Math.random) {
  if (!isRamoAdminEffectActive(eventState)) return false;
  const roll = Number(typeof rngFn === 'function' ? rngFn() : Math.random());
  return Number.isFinite(roll) && roll >= 0 && roll < RAMO_MUTATION_CHANCE;
}

export function scaleStatByRamoMutation(val) {
  const num = Number(val);
  if (num === Infinity) return Infinity;
  if (!Number.isFinite(num) || num <= 0) return num;
  return Math.round(num * RAMO_MUTATION_STAT_MULT * 10 + 1e-9) / 10;
}

export function applyRamoMutationStats(hp, atk) {
  return {
    hp: scaleStatByRamoMutation(hp),
    atk: scaleStatByRamoMutation(atk),
  };
}

export function applyRamoAdminCoinMultiplier(coins, eventState) {
  const safe = Math.max(0, Math.round(Number(coins) || 0));
  if (!isRamoAdminEffectActive(eventState)) return safe;
  return safe * RAMO_ADMIN_COIN_MULT;
}

export function normalizeMutatedBallCounts(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, count] of Object.entries(raw)) {
    const cleanId = typeof id === 'string' ? id.trim().slice(0, 64) : '';
    const num = Math.floor(Number(count) || 0);
    if (cleanId && num > 0) {
      out[cleanId] = Math.min(999999, num);
    }
  }
  return out;
}

export function hasMutatedBall(profile, ballId) {
  if (!profile || typeof profile !== 'object' || !ballId) return false;
  const counts = profile.mutatedBallCounts;
  if (!counts || typeof counts !== 'object') return false;
  return Math.floor(Number(counts[ballId]) || 0) > 0;
}

export function serializeCompactInventory(profile) {
  if (!profile || typeof profile !== 'object') {
    return { ballsJson: '[]', totalBalls: 0 };
  }
  const ownedList = Array.isArray(profile.ownedBalls) ? profile.ownedBalls : [];
  const countsMap = profile.ballCounts && typeof profile.ballCounts === 'object' ? profile.ballCounts : {};
  const levelsMap = profile.ballLevels && typeof profile.ballLevels === 'object' ? profile.ballLevels : {};
  const mutatedMap = normalizeMutatedBallCounts(profile.mutatedBallCounts);

  const seen = new Set();
  const entries = [];
  let totalBalls = 0;

  for (const rawId of ownedList) {
    const id = typeof rawId === 'string' ? rawId.trim().slice(0, 64) : '';
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const rawCount = Number(countsMap[id]);
    const count = Number.isFinite(rawCount) ? Math.max(0, Math.floor(rawCount)) : 1;
    if (count <= 0) continue;
    const rawLv = Math.floor(Number(levelsMap[id]) || 1);
    const level = Math.max(1, Math.min(999, rawLv));
    const mutatedCount = Math.min(count, mutatedMap[id] || 0);
    entries.push(
      mutatedCount > 0 ? { id, c: count, l: level, m: mutatedCount } : { id, c: count, l: level }
    );
    totalBalls += count;
  }

  let ballsJson = JSON.stringify(entries);
  if (ballsJson.length > INVENTORY_MAX_JSON_LEN) {
    const trimmed = [];
    let len = 2;
    for (const item of entries) {
      const piece = JSON.stringify(item);
      if (len + piece.length + 1 > INVENTORY_MAX_JSON_LEN) break;
      trimmed.push(item);
      len += piece.length + 1;
    }
    ballsJson = JSON.stringify(trimmed);
  }
  return { ballsJson, totalBalls };
}

export function parseCompactInventory(ballsJson) {
  if (typeof ballsJson !== 'string' || !ballsJson.trim()) return [];
  try {
    const parsed = JSON.parse(ballsJson);
    if (!Array.isArray(parsed)) return [];
    const items = [];
    for (const raw of parsed) {
      if (!raw || typeof raw !== 'object') continue;
      const id = typeof raw.id === 'string' ? raw.id.trim().slice(0, 64) : '';
      const count = Math.max(0, Math.floor(Number(raw.c ?? raw.count) || 0));
      const level = Math.max(1, Math.min(999, Math.floor(Number(raw.l ?? raw.level) || 1)));
      const mutatedCount = Math.max(0, Math.min(count, Math.floor(Number(raw.m ?? raw.mutated) || 0)));
      if (!id || count <= 0) continue;
      items.push({ id, count, level, mutatedCount });
    }
    return items;
  } catch {
    return [];
  }
}

export function normalizeEventPostDoc(docId, data = {}) {
  const postId = sanitizeEventTokenId(data.postId || docId || '');
  const content = sanitizeEventPostBody(data.content ?? data.body ?? '');
  return {
    postId,
    eventSessionId: sanitizeEventTokenId(data.eventSessionId || ''),
    title: sanitizeEventPostTitle(data.title || ''),
    content,
    body: content,
    authorVisitorId: sanitizeEventTokenId(data.authorVisitorId || ''),
    authorName:
      typeof data.authorName === 'string' && data.authorName.trim()
        ? data.authorName.trim().slice(0, 20)
        : '運営者',
    isAdminVerified: Boolean(data.isAdminVerified),
    deleted: Boolean(data.deleted),
    eventScope: typeof data.eventScope === 'string' ? data.eventScope : EVENT_POST_SCOPE,
    createdAtMs: Number(data.createdAtMs) || parseTimestampMs(data.createdAt) || 0,
    updatedAtMs: parseTimestampMs(data.updatedAt) || Number(data.updatedAtMs) || 0,
  };
}

export function normalizeEventReactionDoc(docId, data = {}) {
  let postId = sanitizeEventTokenId(data.postId || '');
  let visitorId = sanitizeEventTokenId(data.visitorId || '');
  if ((!postId || !visitorId) && typeof docId === 'string') {
    const idx = docId.lastIndexOf('_');
    if (idx > 0) {
      postId = postId || sanitizeEventTokenId(docId.slice(0, idx));
      visitorId = visitorId || sanitizeEventTokenId(docId.slice(idx + 1));
    }
  }
  const reactionId = postId && visitorId ? `${postId}_${visitorId}` : String(docId || '');
  const reactionType = isValidEventReactionType(data.reactionType, true) ? data.reactionType : 'none';
  return {
    reactionId,
    postId,
    visitorId,
    reactionType,
    reactionScope: typeof data.reactionScope === 'string' ? data.reactionScope : EVENT_REACTION_SCOPE,
    updatedAtMs: parseTimestampMs(data.updatedAt) || Number(data.updatedAtMs) || 0,
  };
}

export function filterAndSortEventPostsForSession(posts, eventSessionId = '') {
  const cleanSessionId = sanitizeEventTokenId(eventSessionId);
  if (!Array.isArray(posts) || !cleanSessionId) return [];
  return [...posts]
    .filter(
      (p) =>
        p &&
        p.postId &&
        !p.deleted &&
        p.eventScope === EVENT_POST_SCOPE &&
        p.eventSessionId === cleanSessionId &&
        p.title &&
        (p.content || p.body)
    )
    .sort((a, b) => {
      const diff = (Number(b.createdAtMs) || 0) - (Number(a.createdAtMs) || 0);
      if (diff !== 0) return diff;
      return String(b.postId).localeCompare(String(a.postId));
    });
}

export function aggregateEventReactionsForPosts(posts, reactions, selfVisitorId = '') {
  const cleanSelfId = sanitizeEventTokenId(selfVisitorId);
  const summaryMap = {};
  if (Array.isArray(posts)) {
    for (const p of posts) {
      if (!p || !p.postId) continue;
      summaryMap[p.postId] = {
        counts: { like: 0, dislike: 0, heart: 0, laugh: 0, angry: 0 },
        myReaction: 'none',
      };
    }
  }

  if (Array.isArray(reactions)) {
    for (const r of reactions) {
      if (!r || !r.postId) continue;
      if (!summaryMap[r.postId]) {
        summaryMap[r.postId] = {
          counts: { like: 0, dislike: 0, heart: 0, laugh: 0, angry: 0 },
          myReaction: 'none',
        };
      }
      if (EVENT_REACTIONS.includes(r.reactionType)) {
        summaryMap[r.postId].counts[r.reactionType] += 1;
        if (cleanSelfId && r.visitorId === cleanSelfId) {
          summaryMap[r.postId].myReaction = r.reactionType;
        }
      }
    }
  }

  return summaryMap;
}

export function formatEventJstTimestamp(ms) {
  const ts = Number(ms);
  if (!Number.isFinite(ts) || ts <= 0) return '';
  const jst = new Date(ts + 9 * 60 * 60 * 1000);
  const y = jst.getUTCFullYear();
  const m = String(jst.getUTCMonth() + 1).padStart(2, '0');
  const d = String(jst.getUTCDate()).padStart(2, '0');
  const hh = String(jst.getUTCHours()).padStart(2, '0');
  const mm = String(jst.getUTCMinutes()).padStart(2, '0');
  return `${y}/${m}/${d} ${hh}:${mm} JST`;
}

export function resolveOnlineEventParticipants(onlineUsers = [], selfVisitorId = '', selfUsername = '') {
  const byId = new Map();
  if (Array.isArray(onlineUsers)) {
    for (const u of onlineUsers) {
      const vid = sanitizeEventTokenId(u?.visitorId || '');
      if (!vid) continue;
      const username =
        typeof u?.username === 'string' && u.username.trim()
          ? u.username.trim().slice(0, 20)
          : 'プレイヤー';
      byId.set(vid, {
        visitorId: vid,
        username,
        isAdminVerified: Boolean(u?.isAdminVerified),
        isSelf: Boolean(selfVisitorId && vid === sanitizeEventTokenId(selfVisitorId)),
      });
    }
  }
  const cleanSelfId = sanitizeEventTokenId(selfVisitorId);
  if (cleanSelfId && !byId.has(cleanSelfId)) {
    byId.set(cleanSelfId, {
      visitorId: cleanSelfId,
      username:
        typeof selfUsername === 'string' && selfUsername.trim()
          ? selfUsername.trim().slice(0, 20)
          : 'プレイヤー',
      isAdminVerified: false,
      isSelf: true,
    });
  }
  return Array.from(byId.values()).sort((a, b) => {
    if (a.isSelf !== b.isSelf) return a.isSelf ? -1 : 1;
    return a.username.localeCompare(b.username, 'ja');
  });
}

export function validateCrateDistributionInput({
  crateId = '',
  count = 1,
  targetMode = 'online_all',
  targetVisitorId = '',
  onlineParticipants = [],
} = {}) {
  const crate = findEventCrateOption(crateId);
  if (!crate) {
    return { ok: false, error: '配布する管理者クレートを選択してください。' };
  }
  const parsedCount = Math.floor(Number(count));
  if (
    !Number.isFinite(parsedCount) ||
    parsedCount < EVENT_CRATE_COUNT_MIN ||
    parsedCount > EVENT_CRATE_COUNT_MAX
  ) {
    return {
      ok: false,
      error: `配布個数は${EVENT_CRATE_COUNT_MIN}〜${EVENT_CRATE_COUNT_MAX}個の間で指定してください。`,
    };
  }
  const cleanMode = targetMode === 'single' ? 'single' : 'online_all';
  const participants = Array.isArray(onlineParticipants) ? onlineParticipants : [];
  if (cleanMode === 'online_all') {
    const validTargets = participants.filter((p) => sanitizeEventTokenId(p?.visitorId || ''));
    if (validTargets.length === 0) {
      return { ok: false, error: '現在オンラインのプレイヤーが見つかりません。' };
    }
    return {
      ok: true,
      crate,
      count: parsedCount,
      targetMode: 'online_all',
      targets: validTargets.map((p) => ({
        visitorId: sanitizeEventTokenId(p.visitorId),
        username: String(p.username || 'プレイヤー').trim().slice(0, 20) || 'プレイヤー',
      })),
    };
  }
  const cleanTargetId = sanitizeEventTokenId(targetVisitorId);
  if (!cleanTargetId) {
    return { ok: false, error: '配布先のプレイヤーを選択してください。' };
  }
  const matched = participants.find((p) => sanitizeEventTokenId(p?.visitorId || '') === cleanTargetId);
  if (!matched) {
    return { ok: false, error: '選択したプレイヤーは現在オンラインではありません。' };
  }
  return {
    ok: true,
    crate,
    count: parsedCount,
    targetMode: 'single',
    targets: [
      {
        visitorId: cleanTargetId,
        username: String(matched.username || 'プレイヤー').trim().slice(0, 20) || 'プレイヤー',
      },
    ],
  };
}

export function buildEventCrateCommandDrafts({
  crate,
  count,
  targets,
  issuerVisitorId,
  issuerName = '運営者',
  nowMs = Date.now(),
  nonceFn = () => Math.random().toString(16).slice(2, 8),
} = {}) {
  const cleanIssuerId = sanitizeEventTokenId(issuerVisitorId);
  const cleanIssuerName = String(issuerName || '運営者').trim().slice(0, 20) || '運営者';
  const safeCount = Math.max(EVENT_CRATE_COUNT_MIN, Math.min(EVENT_CRATE_COUNT_MAX, Math.floor(Number(count) || 1)));
  if (!crate || !crate.id || !cleanIssuerId || !Array.isArray(targets)) return [];

  const drafts = [];
  targets.forEach((target, idx) => {
    const cleanTargetId = sanitizeEventTokenId(target?.visitorId || '');
    if (!cleanTargetId) return;
    const targetName = String(target?.username || 'プレイヤー').trim().slice(0, 20) || 'プレイヤー';
    const rawSuffix = sanitizeEventTokenId(String(nonceFn(idx) || '')).slice(0, 8) || String(idx);
    const commandId = `evcrate_${Math.floor(Number(nowMs) || 0)}_${idx}_${rawSuffix}`.slice(0, 80);
    drafts.push({
      commandId,
      type: 'giftadmincrate',
      selectorType: 'player',
      targetVisitorId: cleanTargetId,
      targetName,
      ballId: crate.id,
      ballName: crate.name,
      titleText: '',
      durationSec: safeCount,
      issuerVisitorId: cleanIssuerId,
      issuerName: cleanIssuerName,
    });
  });
  return drafts;
}
