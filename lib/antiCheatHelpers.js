// Anti-cheat helper module for pre-release New Year Event protection.
// Toggle NEWYEAR_PLAY_ENABLED to true once New Year Event "Play" officially opens.

export const NEWYEAR_PLAY_ENABLED = false;

export const NEWYEAR_FORBIDDEN_BALL_IDS = Object.freeze([
  'mochi_ball',
  'kakizome_ball',
  'shrine_ball',
  'otoshidama_ball',
  'osechi_ball',
  'hatsuhinode_ball',
]);

const FORBIDDEN_SET = new Set(NEWYEAR_FORBIDDEN_BALL_IDS);

export const PERM_BAN_STORAGE_KEY = 'ball_typing_perm_ban_v1';
export const PERM_BAN_BACKUP_KEY = 'ball_typing_sec_lock_v1';
export const PERM_BAN_SCOPE = 'permanent_ban';
export const PERM_BAN_IDB_NAME = 'ball_typing_security_v1';
export const PERM_BAN_IDB_STORE = 'locks';
export const PERM_BAN_IDB_KEY = 'permanent_ban';

export const NEWYEAR_PERM_BAN_REASON =
  '正月イベントの「プレイ」が未公開の期間中に、正月クレート限定ボールを不正に所持していたため永久アクセス制限を適用しました。';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;

export function stripBallCloneSuffix(ballId) {
  return String(ballId || '')
    .trim()
    .replace(/__clone$/i, '');
}

export function isForbiddenNewYearBallId(ballId) {
  const baseId = stripBallCloneSuffix(ballId);
  return FORBIDDEN_SET.has(baseId);
}

/**
 * Inspects a player profile object for any New Year crate ball held before Play is released.
 * Checks ownedBalls, equippedBalls, ballCounts (>0), and mutatedBallCounts (>0),
 * normalizing clone suffixes (`__clone`).
 */
export function findForbiddenNewYearBalls(profileState) {
  if (!profileState || typeof profileState !== 'object') return [];
  const found = new Set();

  const addIfForbidden = (rawId) => {
    const baseId = stripBallCloneSuffix(rawId);
    if (baseId && FORBIDDEN_SET.has(baseId)) {
      found.add(baseId);
    }
  };

  if (Array.isArray(profileState.ownedBalls)) {
    for (const id of profileState.ownedBalls) {
      addIfForbidden(id);
    }
  }
  if (Array.isArray(profileState.equippedBalls)) {
    for (const id of profileState.equippedBalls) {
      addIfForbidden(id);
    }
  }
  if (profileState.ballCounts && typeof profileState.ballCounts === 'object') {
    for (const [id, count] of Object.entries(profileState.ballCounts)) {
      if (Number(count) > 0) {
        addIfForbidden(id);
      }
    }
  }
  if (profileState.mutatedBallCounts && typeof profileState.mutatedBallCounts === 'object') {
    for (const [id, count] of Object.entries(profileState.mutatedBallCounts)) {
      if (Number(count) > 0) {
        addIfForbidden(id);
      }
    }
  }

  return NEWYEAR_FORBIDDEN_BALL_IDS.filter((id) => found.has(id));
}

export function shouldTriggerNewYearPermBan(profileState, { newYearPlayEnabled = NEWYEAR_PLAY_ENABLED } = {}) {
  if (newYearPlayEnabled) {
    return {
      shouldBan: false,
      detectedBalls: [],
      reason: '',
    };
  }
  const detectedBalls = findForbiddenNewYearBalls(profileState);
  if (detectedBalls.length === 0) {
    return {
      shouldBan: false,
      detectedBalls: [],
      reason: '',
    };
  }
  return {
    shouldBan: true,
    detectedBalls,
    reason: NEWYEAR_PERM_BAN_REASON,
  };
}

/**
 * Checks a compact inventory JSON string (used by POST /api/player/inventory)
 * for any forbidden pre-release New Year balls.
 */
export function containsForbiddenNewYearBallInJson(ballsJson) {
  if (typeof ballsJson !== 'string' || !ballsJson.trim()) return [];
  let parsed;
  try {
    parsed = JSON.parse(ballsJson);
  } catch {
    return [];
  }
  const found = new Set();
  const inspectEntry = (entry) => {
    if (typeof entry === 'string') {
      const baseId = stripBallCloneSuffix(entry);
      if (FORBIDDEN_SET.has(baseId)) found.add(baseId);
      return;
    }
    if (entry && typeof entry === 'object') {
      const rawId = entry.id || entry.ballId || '';
      const count = entry.count === undefined ? 1 : Number(entry.count);
      if (count > 0) {
        const baseId = stripBallCloneSuffix(rawId);
        if (FORBIDDEN_SET.has(baseId)) found.add(baseId);
      }
    }
  };
  if (Array.isArray(parsed)) {
    for (const item of parsed) inspectEntry(item);
  } else if (parsed && typeof parsed === 'object') {
    for (const [id, count] of Object.entries(parsed)) {
      if (Number(count) > 0) {
        const baseId = stripBallCloneSuffix(id);
        if (FORBIDDEN_SET.has(baseId)) found.add(baseId);
      }
    }
  }
  return NEWYEAR_FORBIDDEN_BALL_IDS.filter((id) => found.has(id));
}

export function sanitizeDetectedBallList(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const clean = stripBallCloneSuffix(item);
    if (!clean || !SAFE_ID_RE.test(clean)) continue;
    if (!FORBIDDEN_SET.has(clean)) continue;
    if (seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= 10) break;
  }
  return out;
}

export function normalizePermanentBanRecord(raw, fallbackVisitorId = '') {
  if (!raw || typeof raw !== 'object') return null;
  const visitorId = String(raw.visitorId || fallbackVisitorId || '').trim();
  if (!SAFE_ID_RE.test(visitorId)) return null;
  const detectedBalls = sanitizeDetectedBallList(raw.detectedBalls);
  const rawUsername = String(raw.username || 'プレイヤー').trim().slice(0, 20);
  const username = rawUsername.length >= 1 ? rawUsername : 'プレイヤー';
  const rawReason = String(raw.reason || NEWYEAR_PERM_BAN_REASON).trim().slice(0, 240);
  const reason = rawReason.length >= 1 ? rawReason : NEWYEAR_PERM_BAN_REASON;
  const bannedAtMs = Math.max(0, Math.floor(Number(raw.bannedAtMs) || Date.now()));
  const permanent = raw.permanent !== false;
  if (!permanent) return null;

  return {
    visitorId,
    username,
    reason,
    detectedBalls,
    permanent: true,
    banScope: PERM_BAN_SCOPE,
    bannedAtMs,
  };
}

export const PERM_BAN_UNLOCK_SCOPE = 'permanent_ban_unlock';

const AI_STUDIO_PARENT_HOST_RE = /^(?:[a-z0-9-]+\.)*aistudio\.google\.com$|^makersuite\.google\.com$/i;
const AI_STUDIO_DEV_HOST_RE = /^ais-dev-[a-z0-9-]+(?:\.[a-z0-9-]+)*\.run\.app$/i;
const AI_STUDIO_SHARED_HOST_RE = /^ais-pre-[a-z0-9-]+(?:\.[a-z0-9-]+)*\.run\.app$/i;
const LOOPBACK_HOST_RE = /^(?:localhost|127\.0\.0\.1|\[\:\:1\])$/i;

function extractHostnameSafe(rawUrlOrOrigin) {
  const s = String(rawUrlOrOrigin || '').trim();
  if (!s) return '';
  try {
    return new URL(s).hostname.toLowerCase();
  } catch {
    return '';
  }
}

export function isAiStudioParentHost(rawUrlOrOrigin) {
  const host = extractHostnameSafe(rawUrlOrOrigin);
  return Boolean(host && AI_STUDIO_PARENT_HOST_RE.test(host));
}

export function isAiStudioDevHost(hostname) {
  return Boolean(hostname && AI_STUDIO_DEV_HOST_RE.test(String(hostname).trim().toLowerCase()));
}

export function isAiStudioSharedHost(hostname) {
  return Boolean(hostname && AI_STUDIO_SHARED_HOST_RE.test(String(hostname).trim().toLowerCase()));
}

/**
 * Returns true strictly when the app is opened inside Google AI Studio
 * (Development preview URL `ais-dev-*.run.app`, framed by `aistudio.google.com`,
 * or local dev `localhost`/`127.0.0.1`). Always returns false on shared `ais-pre-*.run.app` URLs.
 */
export function isGoogleAiStudioContext({
  hostname = '',
  referrer = '',
  ancestorOrigins = [],
} = {}) {
  const host = String(hostname || '').trim().toLowerCase();
  if (isAiStudioSharedHost(host)) {
    return false;
  }
  if (isAiStudioDevHost(host)) {
    return true;
  }
  if (LOOPBACK_HOST_RE.test(host)) {
    return true;
  }
  const origins = Array.isArray(ancestorOrigins) ? ancestorOrigins : Array.from(ancestorOrigins || []);
  for (const origin of origins) {
    if (isAiStudioParentHost(origin)) {
      return true;
    }
  }
  if (isAiStudioParentHost(referrer)) {
    return true;
  }
  return false;
}

/**
 * Removes any forbidden pre-release New Year balls (including `__clone` variants)
 * from a profile so unlocking in Google AI Studio does not immediately re-trigger a ban.
 */
export function stripForbiddenNewYearBallsFromProfile(profileState) {
  if (!profileState || typeof profileState !== 'object') {
    return { nextProfile: profileState, removedBallIds: [] };
  }
  const removed = new Set();
  const isForbidden = (id) => {
    const base = stripBallCloneSuffix(id);
    if (FORBIDDEN_SET.has(base)) {
      removed.add(base);
      return true;
    }
    return false;
  };

  const nextOwned = Array.isArray(profileState.ownedBalls)
    ? profileState.ownedBalls.filter((id) => !isForbidden(id))
    : [];
  if (nextOwned.length === 0) {
    nextOwned.push('sponge_ball');
  }

  const nextEquipped = Array.isArray(profileState.equippedBalls)
    ? profileState.equippedBalls.filter((id) => !isForbidden(id))
    : [];
  if (nextEquipped.length === 0) {
    nextEquipped.push(nextOwned[0]);
  }

  const nextBallCounts = {};
  if (profileState.ballCounts && typeof profileState.ballCounts === 'object') {
    for (const [id, count] of Object.entries(profileState.ballCounts)) {
      if (isForbidden(id)) continue;
      nextBallCounts[id] = count;
    }
  }
  if (nextOwned.includes('sponge_ball') && !(Number(nextBallCounts.sponge_ball) > 0)) {
    nextBallCounts.sponge_ball = 1;
  }

  const nextMutatedBallCounts = {};
  if (profileState.mutatedBallCounts && typeof profileState.mutatedBallCounts === 'object') {
    for (const [id, count] of Object.entries(profileState.mutatedBallCounts)) {
      if (isForbidden(id)) continue;
      nextMutatedBallCounts[id] = count;
    }
  }

  return {
    nextProfile: {
      ...profileState,
      ownedBalls: nextOwned,
      equippedBalls: nextEquipped,
      ballCounts: nextBallCounts,
      mutatedBallCounts: nextMutatedBallCounts,
    },
    removedBallIds: NEWYEAR_FORBIDDEN_BALL_IDS.filter((id) => removed.has(id)),
  };
}

