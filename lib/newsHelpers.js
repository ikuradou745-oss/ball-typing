export const NEWS_SCOPE = 'public_news';
export const NEWS_TITLE_MAX = 80;
export const NEWS_BODY_MAX = 1000;

export const NEWS_REACTIONS = Object.freeze(['like', 'dislike', 'heart', 'laugh', 'angry']);

export const NEWS_REACTION_META = Object.freeze({
  like: Object.freeze({ id: 'like', emoji: '👍', label: 'いいね' }),
  dislike: Object.freeze({ id: 'dislike', emoji: '👎', label: '低評価' }),
  heart: Object.freeze({ id: 'heart', emoji: '❤️', label: 'ハート' }),
  laugh: Object.freeze({ id: 'laugh', emoji: '😂', label: '面白い' }),
  angry: Object.freeze({ id: 'angry', emoji: '😡', label: '怒り' }),
});

export function sanitizeNewsTokenId(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}

export function sanitizeNewsTitle(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[\r\n\t]+/g, ' ').slice(0, NEWS_TITLE_MAX);
}

export function sanitizeNewsBody(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/\r\n/g, '\n').slice(0, NEWS_BODY_MAX);
}

export function isValidNewsReactionType(type, allowNone = false) {
  if (allowNone && type === 'none') return true;
  return NEWS_REACTIONS.includes(type);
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

export function normalizeNewsPostDoc(docId, data = {}) {
  const postId = sanitizeNewsTokenId(data.postId || docId || '');
  const content = sanitizeNewsBody(data.content ?? data.body ?? '');
  return {
    postId,
    title: sanitizeNewsTitle(data.title || ''),
    content,
    body: content,
    authorVisitorId: sanitizeNewsTokenId(data.authorVisitorId || ''),
    authorName:
      typeof data.authorName === 'string' && data.authorName.trim()
        ? data.authorName.trim().slice(0, 20)
        : '運営者',
    isAdminVerified: Boolean(data.isAdminVerified),
    deleted: Boolean(data.deleted),
    newsScope: typeof data.newsScope === 'string' ? data.newsScope : NEWS_SCOPE,
    createdAtMs: Number(data.createdAtMs) || parseTimestampMs(data.createdAt) || 0,
    updatedAtMs: parseTimestampMs(data.updatedAt) || Number(data.updatedAtMs) || 0,
  };
}

export function normalizeNewsReactionDoc(docId, data = {}) {
  let postId = sanitizeNewsTokenId(data.postId || '');
  let visitorId = sanitizeNewsTokenId(data.visitorId || '');
  if ((!postId || !visitorId) && typeof docId === 'string') {
    const idx = docId.lastIndexOf('_');
    if (idx > 0) {
      postId = postId || sanitizeNewsTokenId(docId.slice(0, idx));
      visitorId = visitorId || sanitizeNewsTokenId(docId.slice(idx + 1));
    }
  }
  const reactionId = postId && visitorId ? `${postId}_${visitorId}` : String(docId || '');
  const reactionType = isValidNewsReactionType(data.reactionType, true) ? data.reactionType : 'none';
  return {
    reactionId,
    postId,
    visitorId,
    reactionType,
    updatedAtMs: parseTimestampMs(data.updatedAt) || Number(data.updatedAtMs) || 0,
  };
}

export function sortNewsPostsDesc(posts) {
  if (!Array.isArray(posts)) return [];
  return [...posts]
    .filter((p) => p && p.postId && !p.deleted && p.newsScope === NEWS_SCOPE && p.title && (p.content || p.body))
    .sort((a, b) => {
      const diff = (Number(b.createdAtMs) || 0) - (Number(a.createdAtMs) || 0);
      if (diff !== 0) return diff;
      return String(b.postId).localeCompare(String(a.postId));
    });
}

export function aggregateNewsReactionsForPosts(posts, reactions, selfVisitorId = '') {
  const cleanSelfId = sanitizeNewsTokenId(selfVisitorId);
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
      if (NEWS_REACTIONS.includes(r.reactionType)) {
        summaryMap[r.postId].counts[r.reactionType] += 1;
        if (cleanSelfId && r.visitorId === cleanSelfId) {
          summaryMap[r.postId].myReaction = r.reactionType;
        }
      }
    }
  }

  return summaryMap;
}

export function formatNewsJstTimestamp(ms) {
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
