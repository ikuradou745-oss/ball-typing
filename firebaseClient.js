import './lib/consoleGuard.js';
import {
  connectWsClient,
  isWsConnected,
  onWsEvent,
  registerWsClient,
} from './lib/wsClient.js';
let initializeApp;
let collection;
let doc;
let getDocFromServer;
let getDocs;
let getFirestore;
let initializeFirestore;
let limit;
let onSnapshot;
let query;
let runTransaction;
let serverTimestamp;
let setDoc;
let updateDoc;
let where;
let writeBatch;
let firebaseSdkLoadPromise = null;

async function ensureFirebaseSdkLoaded() {
  if (initializeApp && initializeFirestore && doc) {
    return;
  }
  if (!firebaseSdkLoadPromise) {
    firebaseSdkLoadPromise = Promise.all([
      import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js'),
    ])
      .then(([appMod, fsMod]) => {
        initializeApp = appMod.initializeApp;
        collection = fsMod.collection;
        doc = fsMod.doc;
        getDocFromServer = fsMod.getDocFromServer;
        getDocs = fsMod.getDocs;
        getFirestore = fsMod.getFirestore;
        initializeFirestore = fsMod.initializeFirestore;
        limit = fsMod.limit;
        onSnapshot = fsMod.onSnapshot;
        query = fsMod.query;
        runTransaction = fsMod.runTransaction;
        serverTimestamp = fsMod.serverTimestamp;
        setDoc = fsMod.setDoc;
        updateDoc = fsMod.updateDoc;
        where = fsMod.where;
        writeBatch = fsMod.writeBatch;
      })
      .catch((err) => {
        firebaseSdkLoadPromise = null;
        throw err;
      });
  }
  return firebaseSdkLoadPromise;
}
import { BALL_CATALOG } from './assets/ballImages.js';
import {
  PARTY_CHAT_HISTORY_LIMIT,
  PARTY_ENDLESS_START_WAVES,
  PARTY_INVITE_SCOPE,
  PARTY_INVITE_TTL_MS,
  PARTY_LOBBY_SCOPE,
  PARTY_ROOM_NAME_MAX,
  applyStaticBattleMistake,
  applyStaticBattleSelfDestruct,
  applyStaticBattleWord,
  applyStaticJoinPartyRoom,
  applyStaticKickOrBanMember,
  applyStaticLeavePartyRoom,
  applyStaticStartBattle,
  applyStaticSyncProfile,
  buildStaticPartyMemberRecord,
  buildStaticPartyUnloadCommitBody,
  createStaticPartyRoomDoc,
  findPartyTypingOwnerUnit,
  normalizePartyInviteDoc,
  normalizeStaticPartyRoom,
  sanitizePartyChatMessage,
  sanitizePartyTokenId,
} from './lib/partyHelpers.js';
import {
  SURVEY_CONTENT_MAX,
  SURVEY_DAILY_LIMIT,
  SURVEY_NAME_MAX,
  computeRemainingQuota,
  getJstDateParts,
  normalizeSurveyDoc,
  sortSurveysDesc,
} from './lib/surveyHelpers.js';
import {
  PRESENCE_HEARTBEAT_INTERVAL_MS,
  PRESENCE_ONLINE_WINDOW_MS,
  PRESENCE_SCOPE,
  getMsUntilNextJstMidnight,
  normalizePresenceDoc,
  sanitizePresenceUsername,
  splitPresenceRecords,
} from './lib/presenceHelpers.js';
import {
  createStaticAdminWebKey,
  isStaticAdminWebKey,
  verifyStaticAdminCode,
} from './lib/adminCodeStatic.js';
import {
  ADMIN_COMMAND_SCOPE,
  POST_MESSAGE_MAX,
  POST_SCOPE,
  normalizeAdminCommandDoc,
  normalizeAdminPostDoc,
  sanitizeCommandTokenId,
  sanitizePostMessage,
} from './lib/adminCommandHelpers.js';
import {
  ENDLESS_BOARD_SCOPE,
  getJstSaturdayWeekKey,
  normalizeEndlessScoreDoc,
} from './lib/endlessHelpers.js';
import {
  MARKET_SCOPE,
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MAX_TRADE_BALLS,
  MIN_MARKET_PRICE,
  RARITY_RANK,
  TRADE_COUNTDOWN_SECONDS,
  TRADE_PROFILE_SCOPE,
  TRADE_REQUEST_SCOPE,
  TRADE_REQUEST_TTL_MS,
  TRADE_SESSION_SCOPE,
  getMinMarketPrice,
  isMarketCrateId,
  normalizeMarketListingDoc,
  normalizeTradeProfileDoc,
  normalizeTradeRequestDoc,
  normalizeTradeSessionDoc,
  sanitizeTradeCratesMap,
  sanitizeTradeDisplayName,
  sanitizeTradeRarityCounts,
  sanitizeTradeTokenId,
  serializeTradeCratesKey,
  validateMarketPrice,
} from './lib/tradeHelpers.js';
import {
  RAID_BOSS_ID,
  RAID_BOSS_MAX_HP,
  RAID_ENTRY_SCOPE,
  RAID_SCOPE,
  RAID_TOP_RANK_LIMIT,
  computeUnclaimedRaidRewards,
  createDefaultRaidBossState,
  getJstRaidHourKey,
  isValidRaidHourKey,
  normalizeRaidBossDoc,
  normalizeRaidEntryDoc,
  rankRaidLeaderboard,
  sanitizeRaidTokenId,
} from './lib/raidHelpers.js';
import {
  NEWS_BODY_MAX,
  NEWS_REACTIONS,
  NEWS_SCOPE,
  NEWS_TITLE_MAX,
  aggregateNewsReactionsForPosts,
  isValidNewsReactionType,
  normalizeNewsPostDoc,
  normalizeNewsReactionDoc,
  sanitizeNewsBody,
  sanitizeNewsTitle,
  sanitizeNewsTokenId,
  sortNewsPostsDesc,
} from './lib/newsHelpers.js';
import {
  EVENT_DELETED_SCOPE,
  EVENT_NAME_MAX,
  EVENT_POST_BODY_MAX,
  EVENT_POST_SCOPE,
  EVENT_POST_TITLE_MAX,
  EVENT_REACTION_SCOPE,
  INVENTORY_MAX_JSON_LEN,
  INVENTORY_SCOPE,
  LIVE_EVENT_DOC_ID,
  LIVE_EVENT_SCOPE,
  aggregateEventReactionsForPosts,
  createInactiveLiveEvent,
  filterAndSortEventPostsForSession,
  isValidEventReactionType,
  normalizeEventPostDoc,
  normalizeEventReactionDoc,
  normalizeLiveEventDoc,
  parseCompactInventory,
  sanitizeEventName,
  sanitizeEventPostBody,
  sanitizeEventPostTitle,
  sanitizeEventTokenId,
} from './lib/eventHelpers.js';

export {
  PRESENCE_HEARTBEAT_INTERVAL_MS,
  SURVEY_CONTENT_MAX,
  SURVEY_DAILY_LIMIT,
  SURVEY_NAME_MAX,
  getJstDateParts,
  getMsUntilNextJstMidnight,
  splitPresenceRecords,
};

const ADMIN_WEB_KEY_STORAGE = 'ball_typing_admin_key_v2';
const ADMIN_CHANNEL_STORAGE = 'ball_typing_admin_channel_v1';
const VISITOR_WEB_KEY_STORAGE = 'ball_typing_visitor_key_v1';
const PRESENCE_ID_STORAGE = 'ball_typing_presence_id_v1';
const SURVEY_STATE_STORAGE = 'ball_typing_survey_state_v1';
const OPEN_TABS_STORAGE = 'ball_typing_open_tabs_v1';
const TAB_ID_SESSION_KEY = 'ball_typing_tab_id_v1';
const PRESENCE_CACHE_STORAGE = 'ball_typing_presence_cache_v1';
const ENDLESS_CACHE_STORAGE = 'ball_typing_endless_cache_v1';

const FIRESTORE_SERVER_AUTH = 'bt_srv_auth_8f4c29a7d1e63b0594127a6c8e3d9f1b';
const FIRESTORE_ADMIN_CHANNEL = 'bt_adm_ch_3e91b5c47a08d2f61495b3c7e0a2d84f';
const MAX_STATIC_CODE_ATTEMPTS = 10;
const STATIC_CODE_LOCKOUT_MS = 15 * 60 * 1000;
const PRESENCE_WRITE_MIN_INTERVAL_MS = 35 * 1000;

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

function isKnownStaticOrigin() {
  try {
    if (typeof window === 'undefined' || !window.location) return false;
    const host = String(window.location.hostname || '').toLowerCase();
    const proto = String(window.location.protocol || '').toLowerCase();
    if (proto === 'file:') return true;
    return (
      host.endsWith('.github.io') ||
      host.endsWith('.pages.dev') ||
      host.endsWith('.netlify.app') ||
      host.endsWith('.vercel.app')
    );
  } catch {
    return false;
  }
}

let appInstance = null;
let dbInstance = null;
let firebaseConfigInstance = null;
let initPromise = null;
let connectionTested = false;
let serverClockOffsetMs = 0;
let memoryPresenceId = '';
let heartbeatInFlight = null;
let queuedHeartbeatUsername = null;
let knownPresenceExistsInFirestore = false;
let presenceSnapshotCheckedOnce = false;
let knownPresenceDayKey = '';
let knownPresenceIsAdminVerified = false;
let knownPresenceLastLoginTs = null;
let lastPresenceWriteAtMs = 0;
let lastWrittenPresenceSignature = '';
let knownAdminAuthenticated = false;
let knownAdminVisitorId = '';
const knownAdminExistsInFirestore = new Set();
let detectedBackendMode = isKnownStaticOrigin() ? 'static' : 'unknown'; // 'unknown' | 'server' | 'static'
let backendProbePromise = null;
let clientFirestoreQuotaPausedUntilMs = 0;
let staticAttemptState = { count: 0, lockUntil: 0 };

function markClientFirestoreQuotaPaused(cooldownMs = 10 * 60 * 1000) {
  const safeMs = Math.max(60_000, Math.min(30 * 60 * 1000, Number(cooldownMs) || 10 * 60 * 1000));
  clientFirestoreQuotaPausedUntilMs = Math.max(clientFirestoreQuotaPausedUntilMs, Date.now() + safeMs);
}

function isClientFirestorePaused() {
  return Date.now() < clientFirestoreQuotaPausedUntilMs;
}

function isQuotaExhaustedError(error) {
  const msg = String(error?.code || error?.message || error || '').toLowerCase();
  return msg.includes('resource-exhausted') || msg.includes('quota') || msg.includes('429');
}

async function ensureBackendModeProbed() {
  if (detectedBackendMode !== 'unknown') return detectedBackendMode;
  if (!backendProbePromise) {
    backendProbePromise = (async () => {
      try {
        const resp = await fetch('/api/health/backend', { cache: 'no-store' });
        const contentType = (resp.headers?.get('content-type') || '').toLowerCase();
        if (!contentType.includes('application/json') || !resp.ok) {
          detectedBackendMode = 'static';
          return detectedBackendMode;
        }
        const data = await resp.json().catch(() => null);
        if (!data || typeof data !== 'object' || !data.ok) {
          detectedBackendMode = 'static';
          return detectedBackendMode;
        }
        detectedBackendMode = 'server';
        if (data.firestoreQuotaPaused) {
          markClientFirestoreQuotaPaused(data.firestoreCooldownMs || 10 * 60 * 1000);
        }
        connectWsClient();
        return detectedBackendMode;
      } catch {
        if (detectedBackendMode === 'unknown') {
          detectedBackendMode = 'static';
        }
        return detectedBackendMode;
      }
    })();
  }
  return backendProbePromise;
}

function extractVisitorIdFromToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return '';
  try {
    const encoded = token.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    const pad = encoded.length % 4 === 0 ? '' : '='.repeat(4 - (encoded.length % 4));
    const parsed = JSON.parse(atob(encoded + pad));
    return typeof parsed?.vid === 'string' ? sanitizeCommandTokenId(parsed.vid) : '';
  } catch {
    return '';
  }
}

export function getAdminCommandActorId() {
  return (
    sanitizeCommandTokenId(knownAdminVisitorId) ||
    extractVisitorIdFromToken(readStorageKey(VISITOR_WEB_KEY_STORAGE)) ||
    getOrCreateClientPresenceId()
  );
}

function generateRandomHexId24() {
  try {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let out = '';
    for (let i = 0; i < 24; i++) {
      out += Math.floor(Math.random() * 16).toString(16);
    }
    return out;
  }
}

export function getOrCreateClientPresenceId() {
  const existing = readStorageKey(PRESENCE_ID_STORAGE);
  if (/^[a-f0-9]{24}$/.test(existing)) {
    memoryPresenceId = existing;
    return existing;
  }
  if (/^[a-f0-9]{24}$/.test(memoryPresenceId)) {
    writeStorageKey(PRESENCE_ID_STORAGE, memoryPresenceId);
    return memoryPresenceId;
  }
  const token = readStorageKey(VISITOR_WEB_KEY_STORAGE);
  if (token && token.includes('.')) {
    try {
      const encoded = token.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
      const pad = encoded.length % 4 === 0 ? '' : '='.repeat(4 - (encoded.length % 4));
      const parsed = JSON.parse(atob(encoded + pad));
      if (typeof parsed.vid === 'string' && /^[a-f0-9]{24}$/.test(parsed.vid)) {
        memoryPresenceId = parsed.vid;
        writeStorageKey(PRESENCE_ID_STORAGE, parsed.vid);
        return parsed.vid;
      }
    } catch {
      // Ignore malformed token
    }
  }
  const freshId = generateRandomHexId24();
  memoryPresenceId = freshId;
  writeStorageKey(PRESENCE_ID_STORAGE, freshId);
  return freshId;
}

function updateServerClockOffset(serverNowMs) {
  if (typeof serverNowMs === 'number' && Number.isFinite(serverNowMs) && serverNowMs > 0) {
    serverClockOffsetMs = serverNowMs - Date.now();
  }
}

export function getSyncedNowMs() {
  return Date.now() + serverClockOffsetMs;
}

function getTabId() {
  try {
    let tabId = sessionStorage.getItem(TAB_ID_SESSION_KEY);
    if (!tabId) {
      tabId = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(TAB_ID_SESSION_KEY, tabId);
    }
    return tabId;
  } catch {
    return 'default_tab';
  }
}

export function registerActiveTab() {
  try {
    const now = Date.now();
    const tabId = getTabId();
    const raw = localStorage.getItem(OPEN_TABS_STORAGE);
    const parsed = raw ? JSON.parse(raw) : {};
    const next = {};
    for (const [id, ts] of Object.entries(parsed && typeof parsed === 'object' ? parsed : {})) {
      if (typeof ts === 'number' && now - ts <= PRESENCE_ONLINE_WINDOW_MS) {
        next[id] = ts;
      }
    }
    next[tabId] = now;
    localStorage.setItem(OPEN_TABS_STORAGE, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export function unregisterActiveTab() {
  try {
    const now = Date.now();
    const tabId = getTabId();
    const raw = localStorage.getItem(OPEN_TABS_STORAGE);
    const parsed = raw ? JSON.parse(raw) : {};
    const next = {};
    for (const [id, ts] of Object.entries(parsed && typeof parsed === 'object' ? parsed : {})) {
      if (id !== tabId && typeof ts === 'number' && now - ts <= PRESENCE_ONLINE_WINDOW_MS) {
        next[id] = ts;
      }
    }
    localStorage.setItem(OPEN_TABS_STORAGE, JSON.stringify(next));
    return Object.keys(next).length === 0;
  } catch {
    return true;
  }
}

const memoryStorageFallback = new Map();

function readStorageKey(storageKey) {
  try {
    const val = localStorage.getItem(storageKey);
    if (val) {
      memoryStorageFallback.set(storageKey, val);
      return val;
    }
  } catch {
    // Fallback to in-memory storage when localStorage is restricted
  }
  return memoryStorageFallback.get(storageKey) || '';
}

function writeStorageKey(storageKey, value) {
  if (value) {
    memoryStorageFallback.set(storageKey, value);
  } else {
    memoryStorageFallback.delete(storageKey);
  }
  try {
    if (value) {
      localStorage.setItem(storageKey, value);
    } else {
      localStorage.removeItem(storageKey);
    }
  } catch {
    // Ignore storage quota / iframe sandbox errors
  }
}

export function getSelfVisitorId() {
  return getOrCreateClientPresenceId();
}

function readSurveyStateWebKey() {
  const today = getJstDateParts().dayKey;
  try {
    const raw = localStorage.getItem(SURVEY_STATE_STORAGE);
    if (!raw) {
      return { dayKey: today, used: 0, remaining: SURVEY_DAILY_LIMIT, limit: SURVEY_DAILY_LIMIT, items: [] };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.dayKey !== today) {
      return { dayKey: today, used: 0, remaining: SURVEY_DAILY_LIMIT, limit: SURVEY_DAILY_LIMIT, items: [] };
    }
    return {
      dayKey: today,
      used: Number(parsed.used) || 0,
      remaining: Number.isFinite(parsed.remaining) ? parsed.remaining : SURVEY_DAILY_LIMIT,
      limit: Number(parsed.limit) || SURVEY_DAILY_LIMIT,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return { dayKey: today, used: 0, remaining: SURVEY_DAILY_LIMIT, limit: SURVEY_DAILY_LIMIT, items: [] };
  }
}

function writeSurveyStateWebKey(nextState) {
  try {
    localStorage.setItem(SURVEY_STATE_STORAGE, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota errors
  }
}

function clearAdminStorageKeys() {
  writeStorageKey(ADMIN_WEB_KEY_STORAGE, '');
  writeStorageKey(ADMIN_CHANNEL_STORAGE, '');
}

function buildAuthHeaders(extraHeaders = {}) {
  const headers = { ...extraHeaders };
  const adminKey = readStorageKey(ADMIN_WEB_KEY_STORAGE);
  const visitorKey = readStorageKey(VISITOR_WEB_KEY_STORAGE);
  if (adminKey && !adminKey.startsWith('static_admin_v1:')) {
    headers['X-Admin-Key'] = adminKey;
  }
  if (visitorKey) headers['X-Visitor-Key'] = visitorKey;
  return headers;
}

function isStaticAdminClientActive() {
  const adminKey = readStorageKey(ADMIN_WEB_KEY_STORAGE);
  return isStaticAdminWebKey(adminKey, getOrCreateClientPresenceId());
}

async function fetchBackendJson(url, options = {}) {
  if (detectedBackendMode === 'static') {
    return { backendAvailable: false, ok: false, status: 0, data: null };
  }
  try {
    const resp = await fetch(url, options);
    const contentType = (resp.headers?.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json') || resp.status === 405 || resp.status === 501) {
      detectedBackendMode = 'static';
      return { backendAvailable: false, ok: false, status: resp.status, data: null };
    }
    const data = await resp.json().catch(() => null);
    if (!data || typeof data !== 'object') {
      detectedBackendMode = 'static';
      return { backendAvailable: false, ok: false, status: resp.status, data: null };
    }
    detectedBackendMode = 'server';
    connectWsClient();
    return { backendAvailable: true, ok: resp.ok, status: resp.status, data };
  } catch {
    if (detectedBackendMode === 'unknown') {
      detectedBackendMode = 'static';
    }
    return { backendAvailable: false, ok: false, status: 0, data: null };
  }
}

export function handleFirestoreError(error, operationType, path) {
  if (isQuotaExhaustedError(error)) {
    markClientFirestoreQuotaPaused();
  }
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: [],
    },
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(db) {
  if (connectionTested) return;
  connectionTested = true;
  await ensureBackendModeProbed();
  if (detectedBackendMode === 'server' || isClientFirestorePaused()) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isQuotaExhaustedError(error)) {
      markClientFirestoreQuotaPaused();
      return;
    }
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function ensureFirebase() {
  if (dbInstance) {
    return { app: appInstance, db: dbInstance };
  }
  if (!initPromise) {
    initPromise = (async () => {
      const [resp] = await Promise.all([
        fetch('./firebase-applet-config.json', { cache: 'no-store' }),
        ensureFirebaseSdkLoaded(),
      ]);
      if (!resp.ok) {
        throw new Error('Firebase設定ファイルが見つかりません。');
      }
      const firebaseConfig = await resp.json();
      firebaseConfigInstance = firebaseConfig;
      appInstance = initializeApp(firebaseConfig);
      try {
        dbInstance = firebaseConfig.firestoreDatabaseId
          ? initializeFirestore(
              appInstance,
              { experimentalAutoDetectLongPolling: true },
              firebaseConfig.firestoreDatabaseId
            )
          : initializeFirestore(appInstance, { experimentalAutoDetectLongPolling: true });
      } catch {
        dbInstance = firebaseConfig.firestoreDatabaseId
          ? getFirestore(appInstance, firebaseConfig.firestoreDatabaseId)
          : getFirestore(appInstance);
      }
      testConnection(dbInstance).catch(() => {});
      return { app: appInstance, db: dbInstance };
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function syncStaticAdminToFirestore(
  presenceId,
  username,
  verified,
  { throwOnError = false } = {}
) {
  const cleanId = sanitizeCommandTokenId(presenceId);
  if (!cleanId) {
    if (throwOnError) {
      throw new Error('管理者IDの取得に失敗しました。');
    }
    return false;
  }
  try {
    const { db } = await ensureFirebase();
    const cleanName = sanitizePresenceUsername(username);
    const adminRef = doc(db, 'admins', cleanId);

    if (knownAdminExistsInFirestore.has(cleanId)) {
      try {
        await updateDoc(adminRef, {
          username: cleanName,
          verified: Boolean(verified),
          codeVersion: 2,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        const code = String(err?.code || '');
        if (!code.includes('not-found')) {
          throw err;
        }
        knownAdminExistsInFirestore.delete(cleanId);
      }
    }

    const adminsSnap = await getDocs(
      query(collection(db, 'admins'), where('serverAuth', '==', FIRESTORE_SERVER_AUTH))
    );
    let existsInFirestore = false;
    adminsSnap.forEach((docSnap) => {
      knownAdminExistsInFirestore.add(docSnap.id);
      if (docSnap.id === cleanId) {
        existsInFirestore = true;
      }
    });

    if (existsInFirestore) {
      await updateDoc(adminRef, {
        username: cleanName,
        verified: Boolean(verified),
        codeVersion: 2,
        updatedAt: serverTimestamp(),
      });
    } else if (verified) {
      await setDoc(adminRef, {
        visitorId: cleanId,
        username: cleanName,
        verified: true,
        codeVersion: 2,
        serverAuth: FIRESTORE_SERVER_AUTH,
        verifiedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      knownAdminExistsInFirestore.add(cleanId);
    }
    return true;
  } catch (err) {
    if (throwOnError) {
      throw err;
    }
    return false;
  }
}

function getStaticAdminStatusFallback() {
  if (isStaticAdminClientActive()) {
    knownAdminAuthenticated = true;
    writeStorageKey(ADMIN_CHANNEL_STORAGE, FIRESTORE_ADMIN_CHANNEL);
    return true;
  }
  knownAdminAuthenticated = false;
  return false;
}

export async function fetchAdminStatus() {
  const result = await fetchBackendJson('/api/admin/status', {
    cache: 'no-store',
    credentials: 'same-origin',
    headers: buildAuthHeaders(),
  });

  if (!result.backendAvailable) {
    return getStaticAdminStatusFallback();
  }

  if (!result.ok) {
    return getStaticAdminStatusFallback();
  }

  const data = result.data;
  if (data && data.visitorKey) {
    writeStorageKey(VISITOR_WEB_KEY_STORAGE, data.visitorKey);
  }
  if (data && typeof data.visitorId === 'string' && sanitizeCommandTokenId(data.visitorId)) {
    knownAdminVisitorId = sanitizeCommandTokenId(data.visitorId);
  } else if (data && data.visitorKey) {
    const extracted = extractVisitorIdFromToken(data.visitorKey);
    if (extracted) knownAdminVisitorId = extracted;
  }
  if (data && data.isAdmin) {
    knownAdminAuthenticated = true;
    if (data.adminKey) {
      writeStorageKey(ADMIN_WEB_KEY_STORAGE, data.adminKey);
    }
    if (data.adminChannel) {
      writeStorageKey(ADMIN_CHANNEL_STORAGE, data.adminChannel);
    }
    return true;
  }
  knownAdminAuthenticated = false;
  clearAdminStorageKeys();
  return false;
}

export async function verifyAdminCodeOnServer(code, username = '') {
  const rawCode = String(code || '');
  const cleanName = String(username || '').slice(0, SURVEY_NAME_MAX);

  const result = await fetchBackendJson('/api/admin/verify-code', {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'same-origin',
    body: JSON.stringify({
      code: rawCode,
      username: cleanName,
    }),
  });

  if (result.backendAvailable) {
    const data = result.data || {};
    if (!result.ok || !data.ok) {
      throw new Error(data.error || 'コードが正しくありません。');
    }
    knownAdminAuthenticated = true;
    if (data.visitorKey) {
      writeStorageKey(VISITOR_WEB_KEY_STORAGE, data.visitorKey);
    }
    if (typeof data.visitorId === 'string' && sanitizeCommandTokenId(data.visitorId)) {
      knownAdminVisitorId = sanitizeCommandTokenId(data.visitorId);
    } else if (data.visitorKey) {
      const extracted = extractVisitorIdFromToken(data.visitorKey);
      if (extracted) knownAdminVisitorId = extracted;
    }
    if (data.adminKey) {
      writeStorageKey(ADMIN_WEB_KEY_STORAGE, data.adminKey);
    }
    if (data.adminChannel) {
      writeStorageKey(ADMIN_CHANNEL_STORAGE, data.adminChannel);
    }
    await syncStaticAdminToFirestore(getAdminCommandActorId(), cleanName, true);
    return true;
  }

  // Static host (e.g. GitHub Pages without Node backend) fallback verification
  const now = Date.now();
  if (staticAttemptState.lockUntil > now) {
    throw new Error('試行回数が上限に達しました。しばらく待ってから再度お試しください。');
  }

  if (!verifyStaticAdminCode(rawCode)) {
    const nextCount = staticAttemptState.lockUntil <= now ? staticAttemptState.count + 1 : 1;
    staticAttemptState = {
      count: nextCount,
      lockUntil: nextCount >= MAX_STATIC_CODE_ATTEMPTS ? now + STATIC_CODE_LOCKOUT_MS : 0,
    };
    throw new Error('コードが正しくありません。');
  }

  staticAttemptState = { count: 0, lockUntil: 0 };
  const presenceId = getOrCreateClientPresenceId();
  knownAdminAuthenticated = true;
  knownAdminVisitorId = presenceId;
  writeStorageKey(ADMIN_WEB_KEY_STORAGE, createStaticAdminWebKey(presenceId));
  writeStorageKey(ADMIN_CHANNEL_STORAGE, FIRESTORE_ADMIN_CHANNEL);
  await syncStaticAdminToFirestore(presenceId, cleanName, true);
  return true;
}

export async function logoutAdminSession() {
  const actorId = getAdminCommandActorId();
  if (detectedBackendMode !== 'static') {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: buildAuthHeaders(),
      credentials: 'same-origin',
    }).catch(() => {});
  }
  knownAdminAuthenticated = false;
  knownAdminVisitorId = '';
  clearAdminStorageKeys();
  if (detectedBackendMode === 'static') {
    syncStaticAdminToFirestore(actorId || getOrCreateClientPresenceId(), 'プレイヤー', false).catch(
      () => {}
    );
  }
  return false;
}

export async function ensureAdminFirestoreRecord(username = '') {
  const actorId = getAdminCommandActorId();
  if (!actorId) return '';
  await syncStaticAdminToFirestore(actorId, username || knownPresenceUsernameFallback(), true, {
    throwOnError: true,
  });
  return actorId;
}

export async function submitAdminCommandDocs(commandDocs) {
  const list = Array.isArray(commandDocs) ? commandDocs : [];
  if (list.length === 0) return [];
  const resolvedChannel = readStorageKey(ADMIN_CHANNEL_STORAGE) || FIRESTORE_ADMIN_CHANNEL;
  const writtenIds = new Set();
  const normalizedPayloads = [];
  const allowedTypes = new Set(['giveball', 'title', 'remove', 'givecoin', 'ban', 'giftadmincrate']);

  for (const rawDoc of list) {
    const cleanId = sanitizeCommandTokenId(rawDoc?.commandId);
    const type = allowedTypes.has(String(rawDoc?.type || '')) ? String(rawDoc.type) : '';
    if (!cleanId || !type) continue;
    const selectorType =
      rawDoc?.selectorType === 'all' ? 'all' : rawDoc?.selectorType === 'player' ? 'player' : 'self';
    const targetVisitorId =
      selectorType === 'all' || rawDoc?.targetVisitorId === '*'
        ? '*'
        : sanitizeCommandTokenId(rawDoc?.targetVisitorId);
    const issuerVisitorId = sanitizeCommandTokenId(rawDoc?.issuerVisitorId || getAdminCommandActorId());
    if (!targetVisitorId || !issuerVisitorId) continue;
    const targetName =
      String(rawDoc?.targetName || (selectorType === 'all' ? '全員' : 'プレイヤー')).trim().slice(0, 20) || 'プレイヤー';
    const issuerName = String(rawDoc?.issuerName || '管理者').trim().slice(0, 20) || '管理者';
    normalizedPayloads.push({
      commandId: cleanId,
      type,
      selectorType,
      targetVisitorId,
      targetName,
      ballId:
        type === 'giveball' || type === 'remove' || type === 'giftadmincrate'
          ? String(rawDoc?.ballId || '').slice(0, 64)
          : '',
      ballName:
        type === 'giveball' || type === 'remove' || type === 'giftadmincrate'
          ? String(rawDoc?.ballName || '').slice(0, 40)
          : '',
      titleText:
        type === 'title'
          ? String(rawDoc?.titleText || '').slice(0, 120)
          : type === 'givecoin' || type === 'ban'
            ? String(rawDoc?.titleText || '').slice(0, 40)
            : '',
      durationSec:
        type === 'giveball'
          ? 0
          : type === 'remove'
            ? Math.max(0, Math.min(9999, Math.round(Number(rawDoc?.durationSec) || 0)))
            : Math.max(0, Math.min(100000000, Math.round(Number(rawDoc?.durationSec) || 0))),
      issuerVisitorId,
      issuerName,
      commandScope: ADMIN_COMMAND_SCOPE,
      adminChannel: resolvedChannel,
      serverAuth: FIRESTORE_SERVER_AUTH,
      createdAtMs: Number(rawDoc?.createdAtMs) || getSyncedNowMs(),
    });
  }

  if (normalizedPayloads.length === 0) return [];

  // Primary quota-free server + WebSocket relay (also immediately deducts /remove from server inventory snapshot)
  if (detectedBackendMode !== 'static') {
    const serverRes = await fetchBackendJson('/api/admin/commands', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({ commands: normalizedPayloads }),
    });
    if (serverRes.backendAvailable && serverRes.ok && serverRes.data?.ok) {
      for (const p of normalizedPayloads) {
        writtenIds.add(p.commandId);
      }
    }
  }

  // Best-effort Firestore mirror (for GitHub Pages / cross-origin clients)
  try {
    const { db } = await ensureFirebase();
    for (const basePayload of normalizedPayloads) {
      const payload = { ...basePayload, createdAt: serverTimestamp() };
      delete payload.createdAtMs;
      try {
        await setDoc(doc(db, 'adminCommands', basePayload.commandId), payload);
        writtenIds.add(basePayload.commandId);
      } catch (error) {
        console.warn('Firestore adminCommand mirror skipped:', error?.message || error);
      }
    }
  } catch (err) {
    console.warn('Firestore unavailable for adminCommands mirror:', err?.message || err);
  }

  return Array.from(writtenIds);
}

export async function subscribeAdminCommands(onCommands, onError) {
  let stopped = false;
  let unsub = null;
  let unsubWs = () => {};
  let unsubWsOpen = () => {};
  let pollTimer = null;
  const mergedById = new Map();

  const emitMerged = () => {
    if (stopped || typeof onCommands !== 'function') return;
    const items = Array.from(mergedById.values());
    items.sort((a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0));
    onCommands(items);
  };

  const fetchServerPending = async () => {
    if (stopped || detectedBackendMode === 'static') return;
    const selfId = getAdminCommandActorId() || getOrCreateClientPresenceId();
    const selfName = knownPresenceUsernameFallback();
    const params = new URLSearchParams();
    if (selfId) params.set('visitorId', selfId);
    if (selfName) params.set('username', selfName);
    params.set('sinceMs', String(Math.max(0, getSyncedNowMs() - 24 * 60 * 60 * 1000)));
    const res = await fetchBackendJson(`/api/admin/commands/pending?${params.toString()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(),
    });
    if (res.backendAvailable && res.ok && Array.isArray(res.data?.commands)) {
      let changed = false;
      for (const raw of res.data.commands) {
        const norm = normalizeAdminCommandDoc(raw.commandId, raw);
        if (norm.commandId) {
          mergedById.set(norm.commandId, norm);
          changed = true;
        }
      }
      if (changed) emitMerged();
    }
  };

  if (detectedBackendMode !== 'static') {
    connectWsClient();
    fetchServerPending().catch(() => {});
    unsubWs = onWsEvent('admin_command_created', (msg) => {
      if (stopped || !Array.isArray(msg?.commands)) return;
      let changed = false;
      for (const raw of msg.commands) {
        const norm = normalizeAdminCommandDoc(raw?.commandId, raw);
        if (norm.commandId) {
          mergedById.set(norm.commandId, norm);
          changed = true;
        }
      }
      if (changed) emitMerged();
    });
    unsubWsOpen = onWsEvent('ws_open', () => {
      fetchServerPending().catch(() => {});
    });
  }

  // On server mode, avoid hammering Firestore onSnapshot for adminCommands (WS + server relay already handles it)
  if (detectedBackendMode === 'server') {
    pollTimer = setInterval(() => {
      if (!stopped && !isWsConnected()) {
        fetchServerPending().catch(() => {});
      }
    }, 30000);
    return () => {
      stopped = true;
      if (pollTimer) clearInterval(pollTimer);
      try { unsubWs(); } catch {}
      try { unsubWsOpen(); } catch {}
    };
  }

  const emitSnapshot = (snapshot) => {
    snapshot.forEach((docSnap) => {
      const norm = normalizeAdminCommandDoc(docSnap.id, docSnap.data());
      if (norm.commandId) mergedById.set(norm.commandId, norm);
    });
    emitMerged();
  };
  try {
    const { db } = await ensureFirebase();
    const commandsQuery = query(
      collection(db, 'adminCommands'),
      where('commandScope', '==', ADMIN_COMMAND_SCOPE)
    );
    const startPollFallback = () => {
      if (stopped || pollTimer) return;
      pollTimer = setInterval(async () => {
        if (stopped) return;
        if (detectedBackendMode !== 'static') {
          await fetchServerPending().catch(() => {});
          return;
        }
        try {
          const snap = await getDocs(commandsQuery);
          emitSnapshot(snap);
        } catch {
          // Retry on next interval
        }
      }, 15000);
    };
    unsub = onSnapshot(
      commandsQuery,
      (snapshot) => {
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
        }
        emitSnapshot(snapshot);
      },
      (error) => {
        console.warn('[adminCommands] listener fallback:', error?.message || error);
        startPollFallback();
        if (onError) onError(error);
      }
    );
    return () => {
      stopped = true;
      if (pollTimer) clearInterval(pollTimer);
      if (typeof unsub === 'function') unsub();
      try { unsubWs(); } catch {}
      try { unsubWsOpen(); } catch {}
    };
  } catch (err) {
    if (onError) onError(err);
    return () => {
      stopped = true;
      if (pollTimer) clearInterval(pollTimer);
      try { unsubWs(); } catch {}
      try { unsubWsOpen(); } catch {}
    };
  }
}

export async function submitAdminPostDocs(posts) {
  const list = Array.isArray(posts) ? posts : [];
  if (list.length === 0) return [];
  const { db } = await ensureFirebase();
  const actorId = getAdminCommandActorId();
  const resolvedChannel = readStorageKey(ADMIN_CHANNEL_STORAGE) || FIRESTORE_ADMIN_CHANNEL;
  const writtenIds = [];

  for (const raw of list) {
    const cleanPostId = sanitizeCommandTokenId(raw?.postId);
    const cleanIssuerId = sanitizeCommandTokenId(raw?.issuerVisitorId || actorId);
    const selectorType =
      raw?.selectorType === 'all' ? 'all' : raw?.selectorType === 'player' ? 'player' : 'self';
    const cleanTargetId =
      selectorType === 'all' || raw?.targetVisitorId === '*'
        ? '*'
        : sanitizeCommandTokenId(raw?.targetVisitorId);
    const itemType = raw?.itemType === 'coin' ? 'coin' : 'ball';
    const payload = {
      postId: cleanPostId,
      selectorType,
      targetVisitorId: cleanTargetId,
      targetName: String(raw?.targetName || (selectorType === 'all' ? '全員' : 'プレイヤー')).trim().slice(0, 20) || 'プレイヤー',
      itemType,
      ballId: itemType === 'ball' ? String(raw?.ballId || '').slice(0, 64) : '',
      ballName: itemType === 'ball' ? String(raw?.ballName || '').slice(0, 40) : '',
      coinAmount: itemType === 'coin' ? Math.max(1, Math.min(100_000_000, Math.round(Number(raw?.coinAmount) || 0))) : 0,
      message: sanitizePostMessage(raw?.message || ''),
      issuerVisitorId: cleanIssuerId,
      issuerName: String(raw?.issuerName || '運営者').trim().slice(0, 20) || '運営者',
      postScope: POST_SCOPE,
      adminChannel: resolvedChannel,
      serverAuth: FIRESTORE_SERVER_AUTH,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'adminPosts', cleanPostId), payload);
      writtenIds.push(cleanPostId);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `adminPosts/${cleanPostId}`);
    }
  }
  return writtenIds;
}

export async function subscribeAdminPosts(onPosts, onError) {
  await ensureBackendModeProbed();
  if (detectedBackendMode === 'server' && isClientFirestorePaused()) {
    return () => {};
  }
  let stopped = false;
  let unsub = null;
  let pollTimer = null;
  const emitSnapshot = (snapshot) => {
    const items = [];
    snapshot.forEach((docSnap) => {
      items.push(normalizeAdminPostDoc(docSnap.id, docSnap.data()));
    });
    items.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    onPosts(items);
  };
  try {
    const { db } = await ensureFirebase();
    const postsQuery = query(
      collection(db, 'adminPosts'),
      where('postScope', '==', POST_SCOPE)
    );
    const startPollFallback = () => {
      if (stopped || pollTimer) return;
      pollTimer = setInterval(async () => {
        if (stopped) return;
        try {
          const snap = await getDocs(postsQuery);
          emitSnapshot(snap);
        } catch {
          // Retry on next interval
        }
      }, 10000);
    };
    unsub = onSnapshot(
      postsQuery,
      (snapshot) => {
        if (pollTimer) {
          clearInterval(pollTimer);
          pollTimer = null;
        }
        emitSnapshot(snapshot);
      },
      (error) => {
        console.error('[adminPosts] listener error, enabling fallback poll:', error);
        startPollFallback();
        try {
          handleFirestoreError(error, OperationType.LIST, 'adminPosts');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
    return () => {
      stopped = true;
      if (pollTimer) clearInterval(pollTimer);
      if (typeof unsub === 'function') unsub();
    };
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

export async function updateAdminPostMessage(postId, message) {
  const cleanPostId = sanitizeCommandTokenId(postId);
  if (!cleanPostId) {
    throw new Error('ポストIDが不正です。');
  }
  const cleanMessage = sanitizePostMessage(message);
  if (String(message ?? '').trim().length > POST_MESSAGE_MAX) {
    throw new Error(`メッセージは${POST_MESSAGE_MAX}文字以内で入力してください。`);
  }
  const actorId = getAdminCommandActorId();
  if (!actorId || !(knownAdminAuthenticated || isStaticAdminClientActive())) {
    throw new Error('メッセージ編集には管理者認証が必要です。');
  }
  const { db } = await ensureFirebase();
  await syncStaticAdminToFirestore(actorId, knownPresenceUsernameFallback(), true, {
    throwOnError: true,
  });
  await updateDoc(doc(db, 'adminPosts', cleanPostId), {
    message: cleanMessage,
    updatedAt: serverTimestamp(),
  });
  return { ok: true, postId: cleanPostId, message: cleanMessage };
}

async function readFirestoreDailySurveyUsedCount(visitorId, jst) {
  let timerId = null;
  try {
    const queryTask = (async () => {
      const { db } = await ensureFirebase();
      const q = query(
        collection(db, 'surveyQuotas'),
        where('serverAuth', '==', FIRESTORE_SERVER_AUTH)
      );
      const snap = await getDocs(q);
      let fsSameDay = false;
      let fsUsed = 0;
      snap.forEach((docSnap) => {
        if (docSnap.id !== visitorId) return;
        const data = docSnap.data() || {};
        if (
          Number(data.year) === jst.year &&
          Number(data.month) === jst.month &&
          Number(data.day) === jst.day
        ) {
          fsSameDay = true;
          fsUsed = Number(data.count) || 0;
        }
      });
      return { fsSameDay, fsUsed };
    })();
    const timeoutTask = new Promise((resolve) => {
      timerId = setTimeout(() => resolve({ fsSameDay: false, fsUsed: 0 }), 2500);
    });
    return await Promise.race([queryTask, timeoutTask]);
  } catch {
    return { fsSameDay: false, fsUsed: 0 };
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

export async function getTodaySurveyQuota() {
  const cached = readSurveyStateWebKey();
  if (detectedBackendMode !== 'static') {
    const result = await fetchBackendJson('/api/surveys/quota', {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(),
    });
    if (result.backendAvailable && result.ok && result.data) {
      const data = result.data;
      if (data.visitorKey) {
        writeStorageKey(VISITOR_WEB_KEY_STORAGE, data.visitorKey);
      }
      const used = Number(data.used) || 0;
      const remaining = Number.isFinite(data.remaining) ? data.remaining : SURVEY_DAILY_LIMIT;
      const limit = Number(data.limit) || SURVEY_DAILY_LIMIT;
      writeSurveyStateWebKey({
        ...cached,
        dayKey: data.dayKey || cached.dayKey,
        used,
        remaining,
        limit,
      });
      return { used, remaining, limit };
    }
  }

  const jst = getJstDateParts(getSyncedNowMs());
  const visitorId = getOrCreateClientPresenceId();
  const { fsUsed } = await readFirestoreDailySurveyUsedCount(visitorId, jst);
  const used = Math.max(cached.used, fsUsed);
  const quota = computeRemainingQuota(used, SURVEY_DAILY_LIMIT);
  writeSurveyStateWebKey({
    ...cached,
    dayKey: jst.dayKey,
    used: quota.used,
    remaining: quota.remaining,
    limit: quota.limit,
  });
  return quota;
}

export async function submitSurveyFeedback({ authorName, content }) {
  const cleanName = String(authorName || '').trim().slice(0, SURVEY_NAME_MAX) || 'プレイヤー';
  const cleanContent = String(content || '').trim().slice(0, SURVEY_CONTENT_MAX);
  if (!cleanContent) {
    throw new Error('追加して欲しい内容を入力してください。');
  }

  if (detectedBackendMode !== 'static') {
    const result = await fetchBackendJson('/api/surveys', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({ authorName: cleanName, content: cleanContent }),
    });

    if (result.backendAvailable) {
      const data = result.data || {};
      if (data.visitorKey) {
        writeStorageKey(VISITOR_WEB_KEY_STORAGE, data.visitorKey);
      }
      if (!result.ok || !data.ok) {
        throw new Error(data.error || 'アンケートの送信に失敗しました。');
      }

      const used = Number(data.used) || 0;
      const remaining = Number.isFinite(data.remaining) ? data.remaining : 0;
      const limit = Number(data.limit) || SURVEY_DAILY_LIMIT;
      const prevState = readSurveyStateWebKey();
      const nextItems = [
        {
          id: data.id || '',
          authorName: data.authorName || cleanName,
          content: data.content || cleanContent,
          isAdminVerified: Boolean(data.isAdminVerified),
          createdAt: data.createdAt || new Date().toISOString(),
        },
        ...prevState.items,
      ].slice(0, 20);

      writeSurveyStateWebKey({
        dayKey: data.dayKey || prevState.dayKey,
        used,
        remaining,
        limit,
        items: nextItems,
      });

      return { used, remaining, limit };
    }
  }

  // Static host (GitHub Pages) direct Firestore submission obeying firestore.rules
  const jst = getJstDateParts(getSyncedNowMs());
  const visitorId = getOrCreateClientPresenceId();
  const prevState = readSurveyStateWebKey();
  const { fsSameDay, fsUsed } = await readFirestoreDailySurveyUsedCount(visitorId, jst);
  const used = Math.max(prevState.used, fsUsed);
  if (used >= SURVEY_DAILY_LIMIT) {
    throw new Error('本日の送信上限（1日3回まで）に達しました。また明日お送りください。');
  }

  const surveyId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : generateRandomHexId24();
  const isAdminVerified = Boolean(knownAdminAuthenticated || isStaticAdminClientActive());
  const nextFsCount = fsSameDay ? fsUsed + 1 : 1;
  const nextUsed = used + 1;
  const createdAtIso = new Date().toISOString();

  try {
    const { db } = await ensureFirebase();
    const batch = writeBatch(db);
    batch.set(doc(db, 'surveyQuotas', visitorId), {
      visitorId,
      year: jst.year,
      month: jst.month,
      day: jst.day,
      count: nextFsCount,
      lastSurveyId: surveyId,
      serverAuth: FIRESTORE_SERVER_AUTH,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'surveys', surveyId), {
      visitorId,
      authorName: cleanName,
      content: cleanContent,
      isAdminVerified,
      adminChannel: FIRESTORE_ADMIN_CHANNEL,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch {
    throw new Error('Firebaseへの保存に失敗しました。少し時間をおいて再度お試しください。');
  }

  const quota = computeRemainingQuota(nextUsed, SURVEY_DAILY_LIMIT);
  const nextItems = [
    {
      id: surveyId,
      authorName: cleanName,
      content: cleanContent,
      isAdminVerified,
      createdAt: createdAtIso,
    },
    ...prevState.items,
  ].slice(0, 20);
  writeSurveyStateWebKey({
    dayKey: jst.dayKey,
    ...quota,
    items: nextItems,
  });

  return quota;
}

async function resolveAdminChannel() {
  let channel = readStorageKey(ADMIN_CHANNEL_STORAGE);
  if (!channel) {
    const authed = await fetchAdminStatus();
    if (!authed) {
      const err = new Error('管理者認証が必要です。');
      err.status = 403;
      throw err;
    }
    channel = readStorageKey(ADMIN_CHANNEL_STORAGE);
  }
  if (!channel) {
    const err = new Error('管理者認証が必要です。');
    err.status = 403;
    throw err;
  }
  return channel;
}

export async function subscribeAdminSurveys(onUpdate, onError) {
  if (detectedBackendMode === 'server') {
    let stopped = false;
    const refresh = async () => {
      if (stopped) return;
      try {
        const items = await fetchAdminSurveys();
        if (!stopped && typeof onUpdate === 'function') onUpdate(items);
      } catch (err) {
        if (onError) onError(err);
      }
    };
    refresh();
    const unsubWs = onWsEvent('survey_update', () => {
      refresh();
    });
    const timer = setInterval(() => {
      if (!stopped && !isWsConnected()) refresh();
    }, 30000);
    return () => {
      stopped = true;
      clearInterval(timer);
      try { unsubWs(); } catch {}
    };
  }

  const adminChannel = await resolveAdminChannel();
  try {
    const { db } = await ensureFirebase();
    const surveysQuery = query(
      collection(db, 'surveys'),
      where('adminChannel', '==', adminChannel)
    );
    return onSnapshot(
      surveysQuery,
      (snapshot) => {
        const items = [];
        snapshot.forEach((docSnap) => {
          items.push(normalizeSurveyDoc(docSnap.id, docSnap.data()));
        });
        onUpdate(sortSurveysDesc(items));
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'surveys');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch {
    const fallbackItems = await fetchAdminSurveys();
    onUpdate(fallbackItems);
    return () => {};
  }
}

export async function fetchAdminSurveys() {
  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/surveys', {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(),
    });
    if (res.backendAvailable && res.ok && Array.isArray(res.data?.items)) {
      return sortSurveysDesc(res.data.items);
    }
  }

  let adminChannel = readStorageKey(ADMIN_CHANNEL_STORAGE);
  if (!adminChannel && isStaticAdminClientActive()) {
    adminChannel = FIRESTORE_ADMIN_CHANNEL;
    writeStorageKey(ADMIN_CHANNEL_STORAGE, adminChannel);
  }
  if (adminChannel) {
    try {
      const { db } = await ensureFirebase();
      const surveysQuery = query(
        collection(db, 'surveys'),
        where('adminChannel', '==', adminChannel)
      );
      const snap = await getDocs(surveysQuery);
      const items = [];
      snap.forEach((docSnap) => {
        items.push(normalizeSurveyDoc(docSnap.id, docSnap.data()));
      });
      return sortSurveysDesc(items);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'surveys');
    }
  }

  const result = await fetchBackendJson('/api/surveys', {
    cache: 'no-store',
    credentials: 'same-origin',
    headers: buildAuthHeaders(),
  });
  if (!result.backendAvailable) {
    const err = new Error('管理者認証が必要です。');
    err.status = 403;
    throw err;
  }
  const data = result.data || {};
  if (!result.ok || !data.ok) {
    const err = new Error(data.error || '管理者認証が必要です。');
    err.status = result.status;
    throw err;
  }
  return Array.isArray(data.items) ? data.items : [];
}

function readCachedPresenceRecords() {
  try {
    const raw = readStorageKey(PRESENCE_CACHE_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizePresenceDoc(item?.visitorId, item)).filter((r) => r.visitorId);
  } catch {
    return [];
  }
}

function writeCachedPresenceRecords(records) {
  if (!Array.isArray(records)) return;
  try {
    writeStorageKey(PRESENCE_CACHE_STORAGE, JSON.stringify(records.slice(0, 250)));
  } catch {
    // Ignore cache write errors
  }
}

function upsertSelfRecordInPresenceCache(record) {
  if (!record || !record.visitorId) return;
  const cached = readCachedPresenceRecords();
  const normalized = normalizePresenceDoc(record.visitorId, record);
  const idx = cached.findIndex((r) => r.visitorId === normalized.visitorId);
  if (idx >= 0) {
    cached[idx] = normalized;
  } else {
    cached.unshift(normalized);
  }
  writeCachedPresenceRecords(cached);
}

// Real-Time Presence APIs (Online + Today Logins reset at 00:00 JST)
function cacheSelfPresenceFromData(presenceId, rawData) {
  if (!rawData || !presenceId) return;
  knownPresenceExistsInFirestore = true;
  if (typeof rawData.dayKey === 'string') knownPresenceDayKey = rawData.dayKey;
  if (typeof rawData.isAdminVerified === 'boolean') {
    knownPresenceIsAdminVerified = rawData.isAdminVerified;
  }
  if (rawData.lastLoginAt) {
    knownPresenceLastLoginTs = rawData.lastLoginAt;
  }
}

async function directWritePresenceFallback(presenceId, username, isOnline) {
  const cleanName = sanitizePresenceUsername(username);
  const dayKey = getJstDateParts(getSyncedNowMs()).dayKey;
  const nowIso = new Date(getSyncedNowMs()).toISOString();
  const desiredAdminVerified = Boolean(knownAdminAuthenticated || isStaticAdminClientActive());
  const localRecord = {
    visitorId: presenceId,
    username: cleanName,
    isAdminVerified: desiredAdminVerified,
    dayKey,
    isOnline: Boolean(isOnline),
    lastLoginAt: nowIso,
    lastSeenAt: nowIso,
  };
  try {
    const { db } = await ensureFirebase();
    const presenceRef = doc(db, 'presence', presenceId);

    if (!knownPresenceExistsInFirestore && !presenceSnapshotCheckedOnce) {
      presenceSnapshotCheckedOnce = true;
      const snap = await getDocs(
        query(collection(db, 'presence'), where('presenceScope', '==', PRESENCE_SCOPE), limit(250))
      );
      snap.forEach((docSnap) => {
        if (docSnap.id === presenceId) {
          cacheSelfPresenceFromData(presenceId, docSnap.data());
        }
      });
    }

    const needsGateBatch = desiredAdminVerified || desiredAdminVerified !== knownPresenceIsAdminVerified;

    if (needsGateBatch) {
      const batch = writeBatch(db);
      batch.set(doc(db, 'presenceGates', presenceId), {
        visitorId: presenceId,
        serverAuth: FIRESTORE_SERVER_AUTH,
        updatedAt: serverTimestamp(),
      });
      if (!knownPresenceExistsInFirestore) {
        batch.set(presenceRef, {
          visitorId: presenceId,
          username: cleanName,
          isAdminVerified: desiredAdminVerified,
          dayKey,
          isOnline: Boolean(isOnline),
          presenceScope: PRESENCE_SCOPE,
          lastLoginAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });
      } else {
        const isNewDay = knownPresenceDayKey !== dayKey;
        batch.update(presenceRef, {
          username: cleanName,
          isAdminVerified: desiredAdminVerified,
          dayKey,
          isOnline: Boolean(isOnline),
          lastSeenAt: serverTimestamp(),
          lastLoginAt:
            isNewDay || !knownPresenceLastLoginTs
              ? serverTimestamp()
              : knownPresenceLastLoginTs,
        });
      }
      await batch.commit();
      knownPresenceExistsInFirestore = true;
      knownPresenceDayKey = dayKey;
      knownPresenceIsAdminVerified = desiredAdminVerified;
    } else if (!knownPresenceExistsInFirestore) {
      await setDoc(presenceRef, {
        visitorId: presenceId,
        username: cleanName,
        isAdminVerified: false,
        dayKey,
        isOnline: Boolean(isOnline),
        presenceScope: PRESENCE_SCOPE,
        lastLoginAt: serverTimestamp(),
        lastSeenAt: serverTimestamp(),
      });
      knownPresenceExistsInFirestore = true;
      knownPresenceDayKey = dayKey;
      knownPresenceIsAdminVerified = false;
    } else {
      const isNewDay = knownPresenceDayKey !== dayKey;
      await updateDoc(presenceRef, {
        username: cleanName,
        isAdminVerified: Boolean(knownPresenceIsAdminVerified),
        dayKey,
        isOnline: Boolean(isOnline),
        lastSeenAt: serverTimestamp(),
        lastLoginAt:
          isNewDay || !knownPresenceLastLoginTs
            ? serverTimestamp()
            : knownPresenceLastLoginTs,
      });
      knownPresenceDayKey = dayKey;
    }

    upsertSelfRecordInPresenceCache(localRecord);
    return {
      ok: true,
      serverNowMs: getSyncedNowMs(),
      visitorId: presenceId,
      dayKey,
      firestoreSynced: true,
      record: localRecord,
    };
  } catch (err) {
    upsertSelfRecordInPresenceCache(localRecord);
    console.warn('Direct Firestore presence fallback skipped:', err?.message || err);
    return {
      ok: true,
      serverNowMs: getSyncedNowMs(),
      visitorId: presenceId,
      dayKey,
      firestoreSynced: false,
      record: localRecord,
    };
  }
}

async function performPresenceHeartbeat(username) {
  registerActiveTab();
  const presenceId = getOrCreateClientPresenceId();
  const cleanName = sanitizePresenceUsername(username);
  const nowMs = getSyncedNowMs();
  const dayKey = getJstDateParts(nowMs).dayKey;
  const desiredAdminVerified = Boolean(knownAdminAuthenticated || isStaticAdminClientActive());
  const writeSignature = `${cleanName}|${desiredAdminVerified}|${dayKey}`;

  if (
    lastPresenceWriteAtMs > 0 &&
    nowMs - lastPresenceWriteAtMs < PRESENCE_WRITE_MIN_INTERVAL_MS &&
    writeSignature === lastWrittenPresenceSignature
  ) {
    const nowIso = new Date(nowMs).toISOString();
    const cachedRecord = {
      visitorId: presenceId,
      username: cleanName,
      isAdminVerified: desiredAdminVerified,
      dayKey,
      isOnline: true,
      lastLoginAt: nowIso,
      lastSeenAt: nowIso,
    };
    upsertSelfRecordInPresenceCache(cachedRecord);
    return {
      ok: true,
      serverNowMs: nowMs,
      visitorId: presenceId,
      dayKey,
      cachedSkip: true,
      record: cachedRecord,
    };
  }

  if (detectedBackendMode !== 'static') {
    const result = await fetchBackendJson('/api/presence/heartbeat', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({ username: cleanName, presenceId }),
    });
    if (result.backendAvailable && result.ok && result.data) {
      const data = result.data;
      if (data.serverNowMs) {
        updateServerClockOffset(data.serverNowMs);
      }
      if (data.visitorKey) {
        writeStorageKey(VISITOR_WEB_KEY_STORAGE, data.visitorKey);
      }
      if (data.record) {
        knownPresenceExistsInFirestore = Boolean(data.firestoreSynced);
        knownPresenceDayKey = data.record.dayKey || knownPresenceDayKey;
        knownPresenceIsAdminVerified = Boolean(data.record.isAdminVerified);
        upsertSelfRecordInPresenceCache(data.record);
      }
      lastPresenceWriteAtMs = getSyncedNowMs();
      lastWrittenPresenceSignature = writeSignature;
      return data;
    }
  }
  const directData = await directWritePresenceFallback(presenceId, cleanName, true);
  lastPresenceWriteAtMs = getSyncedNowMs();
  lastWrittenPresenceSignature = writeSignature;
  return directData;
}

export async function sendPresenceHeartbeat(username) {
  registerActiveTab();
  if (heartbeatInFlight) {
    queuedHeartbeatUsername = username;
    return heartbeatInFlight;
  }
  heartbeatInFlight = (async () => {
    try {
      let result = await performPresenceHeartbeat(username);
      while (queuedHeartbeatUsername !== null) {
        const nextName = queuedHeartbeatUsername;
        queuedHeartbeatUsername = null;
        result = await performPresenceHeartbeat(nextName);
      }
      return result;
    } finally {
      heartbeatInFlight = null;
    }
  })();
  return heartbeatInFlight;
}

export function sendPresenceLeave() {
  const visitorKey = readStorageKey(VISITOR_WEB_KEY_STORAGE);
  const presenceId = getOrCreateClientPresenceId();
  if (!visitorKey && !presenceId) return Promise.resolve();

  if (detectedBackendMode !== 'static') {
    const payload = JSON.stringify({ visitorKey, presenceId });
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
        navigator.sendBeacon('/api/presence/leave', blob);
      }
    } catch {
      // Ignore sendBeacon error
    }
    try {
      return fetch('/api/presence/leave', {
        method: 'POST',
        headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'same-origin',
        body: payload,
        keepalive: true,
      }).catch(() => {});
    } catch {
      return Promise.resolve();
    }
  }

  if (knownPresenceExistsInFirestore && presenceId && dbInstance && updateDoc && doc && serverTimestamp) {
    const jstDay = knownPresenceDayKey || getJstDateParts(getSyncedNowMs()).dayKey;
    return updateDoc(doc(dbInstance, 'presence', presenceId), {
      dayKey: jstDay,
      isOnline: false,
      lastSeenAt: serverTimestamp(),
      lastLoginAt: knownPresenceLastLoginTs || serverTimestamp(),
      username: sanitizePresenceUsername(knownPresenceUsernameFallback()),
      isAdminVerified: Boolean(knownPresenceIsAdminVerified),
    }).catch(() => {});
  }
  return Promise.resolve();
}

function knownPresenceUsernameFallback() {
  try {
    const raw = localStorage.getItem('ball_typing_profile_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.username === 'string') return parsed.username;
    }
  } catch {
    // Ignore
  }
  return 'プレイヤー';
}

export async function fetchPresenceSnapshot() {
  const selfId = getOrCreateClientPresenceId();
  if (detectedBackendMode !== 'static') {
    const result = await fetchBackendJson('/api/presence', {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders({
        'X-Presence-Id': selfId,
      }),
    });
    if (result.backendAvailable && result.ok && result.data) {
      const data = result.data;
      if (data.serverNowMs) {
        updateServerClockOffset(data.serverNowMs);
      }
      if (Array.isArray(data.records)) {
        writeCachedPresenceRecords(data.records);
      }
      return data;
    }
  }

  try {
    const { db } = await ensureFirebase();
    presenceSnapshotCheckedOnce = true;
    const snap = await getDocs(
      query(collection(db, 'presence'), where('presenceScope', '==', PRESENCE_SCOPE), limit(250))
    );
    const records = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (docSnap.id === selfId) {
        cacheSelfPresenceFromData(selfId, data);
      }
      records.push(normalizePresenceDoc(docSnap.id, data));
    });
    writeCachedPresenceRecords(records);
    const nowMs = getSyncedNowMs();
    const split = splitPresenceRecords(records, nowMs, selfId);
    return { ok: true, serverNowMs: nowMs, records, ...split };
  } catch (err) {
    console.warn('Presence fetch fallback to cached records:', err?.message || err);
    const cachedRecords = readCachedPresenceRecords();
    const nowMs = getSyncedNowMs();
    if (cachedRecords.length === 0) {
      const dayKey = getJstDateParts(nowMs).dayKey;
      const nowIso = new Date(nowMs).toISOString();
      cachedRecords.push(
        normalizePresenceDoc(selfId, {
          visitorId: selfId,
          username: knownPresenceUsernameFallback(),
          isAdminVerified: Boolean(knownAdminAuthenticated || isStaticAdminClientActive()),
          dayKey,
          isOnline: true,
          lastLoginAt: nowIso,
          lastSeenAt: nowIso,
        })
      );
    }
    const split = splitPresenceRecords(cachedRecords, nowMs, selfId);
    return { ok: true, serverNowMs: nowMs, records: cachedRecords, fromCache: true, ...split };
  }
}

export async function subscribePresence(onRecords, onError) {
  if (detectedBackendMode === 'server') {
    let stopped = false;
    const recordsMap = new Map();
    const emit = () => {
      if (stopped || typeof onRecords !== 'function') return;
      const list = Array.from(recordsMap.values());
      writeCachedPresenceRecords(list);
      onRecords(list);
    };
    const refresh = async () => {
      if (stopped) return;
      const snap = await fetchPresenceSnapshot();
      if (!stopped && Array.isArray(snap?.records)) {
        recordsMap.clear();
        for (const r of snap.records) {
          if (r && r.visitorId) recordsMap.set(r.visitorId, r);
        }
        emit();
      }
    };
    connectWsClient();
    refresh();
    const unsubWs = onWsEvent('presence_update', (msg) => {
      if (stopped || !msg?.record?.visitorId) return;
      if (msg.serverNowMs) updateServerClockOffset(msg.serverNowMs);
      recordsMap.set(msg.record.visitorId, msg.record);
      emit();
    });
    const unsubOpen = onWsEvent('ws_open', () => {
      refresh();
    });
    const timer = setInterval(() => {
      if (!stopped && !isWsConnected()) refresh();
    }, 30000);
    return () => {
      stopped = true;
      clearInterval(timer);
      try { unsubWs(); } catch {}
      try { unsubOpen(); } catch {}
    };
  }

  try {
    const { db } = await ensureFirebase();
    const presenceId = getOrCreateClientPresenceId();
    const presenceQuery = query(
      collection(db, 'presence'),
      where('presenceScope', '==', PRESENCE_SCOPE),
      limit(250)
    );
    return onSnapshot(
      presenceQuery,
      (snapshot) => {
        presenceSnapshotCheckedOnce = true;
        const records = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (docSnap.id === presenceId) {
            cacheSelfPresenceFromData(presenceId, data);
          }
          records.push(normalizePresenceDoc(docSnap.id, data));
        });
        writeCachedPresenceRecords(records);
        onRecords(records);
      },
      (error) => {
        const cached = readCachedPresenceRecords();
        if (cached.length > 0 && typeof onRecords === 'function') {
          onRecords(cached);
        }
        try {
          handleFirestoreError(error, OperationType.LIST, 'presence');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    const cached = readCachedPresenceRecords();
    if (cached.length > 0 && typeof onRecords === 'function') {
      onRecords(cached);
    }
    if (onError) onError(err);
    return () => {};
  }
}

// =========================================================================
// Real-Time 2-Player Trading (Firestore Cross-Origin + GitHub Pages Ready)
// =========================================================================
const TRADE_META_WRITE_MIN_INTERVAL_MS = 10 * 1000;
let lastTradeMetaSignature = '';
let lastTradeMetaWriteAtMs = 0;

let activeWatchedTradeIds = new Set();
const activeTradeDocUnsubs = new Map();
let tradeLifecycleHandlers = null;
let tradeIncomingReqUnsub = null;
let tradeSessAUnsub = null;
let tradeSessBUnsub = null;
const knownTradeSessionStatuses = new Map();
const knownTradeRequestStatuses = new Map();

function buildTradeProfilePayload({
  visitorId,
  clientId,
  username,
  isAdminVerified,
  highestRarity,
  rarityCounts,
  tradeRequestsEnabled,
  partyInvitesEnabled,
}) {
  return {
    visitorId,
    clientId,
    username: sanitizeTradeDisplayName(username),
    isAdminVerified: Boolean(isAdminVerified),
    highestRarity:
      typeof highestRarity === 'string' && RARITY_RANK[highestRarity] !== undefined
        ? highestRarity
        : 'common',
    rarityCounts: sanitizeTradeRarityCounts(rarityCounts),
    tradeRequestsEnabled: tradeRequestsEnabled !== false,
    partyInvitesEnabled: partyInvitesEnabled !== false,
    tradeScope: TRADE_PROFILE_SCOPE,
    serverAuth: FIRESTORE_SERVER_AUTH,
    lastSeenAt: serverTimestamp(),
  };
}

let tradeMetaWriteChain = Promise.resolve();

export async function syncTradeClientMeta({
  username,
  highestRarity,
  rarityCounts,
  tradeRequestsEnabled = true,
  partyInvitesEnabled = true,
  force = false,
} = {}) {
  const visitorId = getOrCreateClientPresenceId();
  const clientId = getPartyClientId();
  const cleanHighest =
    typeof highestRarity === 'string' && RARITY_RANK[highestRarity] !== undefined
      ? highestRarity
      : 'common';
  const cleanCounts = sanitizeTradeRarityCounts(rarityCounts);
  const cleanName = sanitizeTradeDisplayName(username);
  const isVerified = Boolean(knownAdminAuthenticated || knownPresenceIsAdminVerified);

  const signature = JSON.stringify({
    clientId,
    cleanName,
    isVerified,
    cleanHighest,
    cleanCounts,
    tradeRequestsEnabled: Boolean(tradeRequestsEnabled),
    partyInvitesEnabled: Boolean(partyInvitesEnabled),
  });
  const now = Date.now();
  if (
    !force &&
    signature === lastTradeMetaSignature &&
    now - lastTradeMetaWriteAtMs < TRADE_META_WRITE_MIN_INTERVAL_MS
  ) {
    return { ok: true, throttled: true };
  }
  lastTradeMetaSignature = signature;
  lastTradeMetaWriteAtMs = now;

  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    registerWsClient({
      clientId,
      visitorId,
      username: cleanName,
      isAdminVerified: isVerified,
      highestRarity: cleanHighest,
      rarityCounts: cleanCounts,
      tradeRequestsEnabled: Boolean(tradeRequestsEnabled),
      partyInvitesEnabled: Boolean(partyInvitesEnabled),
    });
    callPartyApi('/api/trade/meta', 'POST', {
      visitorId,
      username: cleanName,
      highestRarity: cleanHighest,
      rarityCounts: cleanCounts,
      tradeRequestsEnabled: Boolean(tradeRequestsEnabled),
      partyInvitesEnabled: Boolean(partyInvitesEnabled),
    }).catch(() => {});
  }

  const runWrite = async () => {
    try {
      const { db } = await ensureFirebase();
      const profileRef = doc(db, 'tradeProfiles', visitorId);
      const payload = buildTradeProfilePayload({
        visitorId,
        clientId,
        username: cleanName,
        isAdminVerified: isVerified,
        highestRarity: cleanHighest,
        rarityCounts: cleanCounts,
        tradeRequestsEnabled,
        partyInvitesEnabled,
      });
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(profileRef);
        if (!snap.exists()) {
          tx.set(profileRef, payload);
        } else {
          tx.update(profileRef, {
            clientId: payload.clientId,
            username: payload.username,
            isAdminVerified: payload.isAdminVerified,
            highestRarity: payload.highestRarity,
            rarityCounts: payload.rarityCounts,
            tradeRequestsEnabled: payload.tradeRequestsEnabled,
            partyInvitesEnabled: payload.partyInvitesEnabled,
            lastSeenAt: serverTimestamp(),
          });
        }
      });
      return { ok: true };
    } catch (err) {
      console.warn('Trade profile sync warning:', err?.message || err);
      return { ok: false };
    }
  };

  tradeMetaWriteChain = tradeMetaWriteChain.then(runWrite, runWrite);
  return tradeMetaWriteChain;
}

function filterOnlineTradeProfiles(rawDocs, nowMs, selfVisitorId, selfClientId) {
  const onlinePlayers = [];
  for (const item of rawDocs) {
    if (!item || !item.visitorId) continue;
    if (selfVisitorId && item.visitorId === selfVisitorId) continue;
    if (selfClientId && item.clientId === selfClientId) continue;
    if (item.lastSeenAtMs > 0 && nowMs - item.lastSeenAtMs > PRESENCE_ONLINE_WINDOW_MS) {
      continue;
    }
    onlinePlayers.push(item);
  }
  onlinePlayers.sort((a, b) => (b.lastSeenAtMs || 0) - (a.lastSeenAtMs || 0));
  return onlinePlayers;
}

export async function fetchTradeOnlinePlayers() {
  const selfClientId = getPartyClientId();
  const selfVisitorId = getOrCreateClientPresenceId();
  try {
    const { db } = await ensureFirebase();
    const q = query(
      collection(db, 'tradeProfiles'),
      where('tradeScope', '==', TRADE_PROFILE_SCOPE),
      limit(120)
    );
    const snap = await getDocs(q);
    const docs = [];
    snap.forEach((docSnap) => {
      docs.push(normalizeTradeProfileDoc(docSnap.id, docSnap.data()));
    });
    const players = filterOnlineTradeProfiles(docs, getSyncedNowMs(), selfVisitorId, selfClientId);
    return { ok: true, data: { ok: true, players } };
  } catch (error) {
    console.warn('Fetch trade online players warning:', error?.message || error);
    return { ok: true, data: { ok: true, players: [] } };
  }
}

export async function fetchAllTradeDirectoryPlayers() {
  try {
    const { db } = await ensureFirebase();
    const q = query(
      collection(db, 'tradeProfiles'),
      where('tradeScope', '==', TRADE_PROFILE_SCOPE),
      limit(500)
    );
    const snap = await getDocs(q);
    const docs = [];
    snap.forEach((docSnap) => {
      const norm = normalizeTradeProfileDoc(docSnap.id, docSnap.data());
      if (norm && norm.visitorId) docs.push(norm);
    });
    return { ok: true, players: docs };
  } catch (error) {
    console.warn('Fetch all trade directory players warning:', error?.message || error);
    return { ok: false, players: [] };
  }
}

export async function subscribeTradeOnlinePlayers(onPlayers, onError) {
  const selfClientId = getPartyClientId();
  const selfVisitorId = getOrCreateClientPresenceId();
  await ensureBackendModeProbed();
  if (detectedBackendMode === 'server') {
    let stopped = false;
    const poll = async () => {
      if (stopped) return;
      try {
        const res = await fetchBackendJson('/api/trade/online', { cache: 'no-store' });
        if (!stopped && res.backendAvailable && res.ok && Array.isArray(res.data?.players)) {
          if (typeof onPlayers === 'function') onPlayers(res.data.players);
        }
      } catch {
        // Ignore transient poll error
      }
    };
    poll();
    const unsubWs = onWsEvent('presence_update', () => { poll(); });
    const timer = setInterval(poll, 12000);
    return () => {
      stopped = true;
      clearInterval(timer);
      if (typeof unsubWs === 'function') unsubWs();
    };
  }
  try {
    const { db } = await ensureFirebase();
    const q = query(
      collection(db, 'tradeProfiles'),
      where('tradeScope', '==', TRADE_PROFILE_SCOPE),
      limit(120)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const docs = [];
        snapshot.forEach((docSnap) => {
          docs.push(normalizeTradeProfileDoc(docSnap.id, docSnap.data()));
        });
        const players = filterOnlineTradeProfiles(docs, getSyncedNowMs(), selfVisitorId, selfClientId);
        if (typeof onPlayers === 'function') {
          onPlayers(players);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'tradeProfiles');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

function unwatchTradeDoc(tradeId) {
  const unsub = activeTradeDocUnsubs.get(tradeId);
  if (typeof unsub === 'function') {
    try {
      unsub();
    } catch {
      // Ignore
    }
  }
  activeTradeDocUnsubs.delete(tradeId);
  activeWatchedTradeIds.delete(tradeId);
}

async function watchTradeSessionAndRequest(tradeId) {
  const cleanId = sanitizeTradeTokenId(tradeId);
  if (!cleanId || activeTradeDocUnsubs.has(cleanId)) return;
  activeWatchedTradeIds.add(cleanId);
  try {
    const { db } = await ensureFirebase();
    const reqRef = doc(db, 'tradeRequests', cleanId);
    const sessRef = doc(db, 'tradeSessions', cleanId);

    const unsubReq = onSnapshot(
      reqRef,
      (snap) => {
        if (!snap.exists()) return;
        const req = normalizeTradeRequestDoc(snap.id, snap.data());
        const prev = knownTradeRequestStatuses.get(cleanId);
        knownTradeRequestStatuses.set(cleanId, req.status);
        const selfVisitorId = getOrCreateClientPresenceId();
        if (
          req.senderVisitorId === selfVisitorId &&
          prev !== 'declined' &&
          req.status === 'declined' &&
          typeof tradeLifecycleHandlers?.onRequestDeclined === 'function'
        ) {
          tradeLifecycleHandlers.onRequestDeclined({
            tradeId: req.tradeId,
            reason: req.block5m ? 'blocked' : 'declined',
            responderId: req.responderId,
            responderName: req.responderName,
          });
          unwatchTradeDoc(cleanId);
        }
      },
      () => {}
    );

    const unsubSess = onSnapshot(
      sessRef,
      (snap) => {
        if (!snap.exists()) return;
        const session = normalizeTradeSessionDoc(snap.id, snap.data());
        const prevStatus = knownTradeSessionStatuses.get(cleanId);
        knownTradeSessionStatuses.set(cleanId, session.status);
        if (session.status === 'trading' || session.status === 'countdown') {
          if (typeof tradeLifecycleHandlers?.onSessionUpdate === 'function') {
            tradeLifecycleHandlers.onSessionUpdate(session);
          }
        } else if (session.status === 'cancelled' && prevStatus !== 'cancelled') {
          if (typeof tradeLifecycleHandlers?.onSessionCancelled === 'function') {
            tradeLifecycleHandlers.onSessionCancelled({
              tradeId: session.tradeId,
              cancelledBy: session.cancelledBy,
            });
          }
          unwatchTradeDoc(cleanId);
        } else if (session.status === 'completed' && prevStatus !== 'completed') {
          if (typeof tradeLifecycleHandlers?.onSessionCompleted === 'function') {
            tradeLifecycleHandlers.onSessionCompleted(session);
          }
          unwatchTradeDoc(cleanId);
        }
      },
      () => {}
    );

    activeTradeDocUnsubs.set(cleanId, () => {
      try { unsubReq(); } catch {}
      try { unsubSess(); } catch {}
    });
  } catch {
    // Ignore transient attach error
  }
}

export async function subscribeTradeLifecycle(handlers = {}) {
  tradeLifecycleHandlers = handlers;
  stopTradeLifecycleSubscription();
  tradeLifecycleHandlers = handlers;

  const selfVisitorId = getOrCreateClientPresenceId();
  if (!selfVisitorId) return () => {};
  await ensureBackendModeProbed();
  if (detectedBackendMode === 'server' && isClientFirestorePaused()) {
    return () => {};
  }

  try {
    const { db } = await ensureFirebase();

    // 1) Incoming trade requests targeting me
    const reqQuery = query(
      collection(db, 'tradeRequests'),
      where('requestScope', '==', TRADE_REQUEST_SCOPE),
      where('targetVisitorId', '==', selfVisitorId),
      where('status', '==', 'pending'),
      limit(15)
    );
    tradeIncomingReqUnsub = onSnapshot(
      reqQuery,
      (snapshot) => {
        const nowMs = getSyncedNowMs();
        snapshot.forEach((docSnap) => {
          const req = normalizeTradeRequestDoc(docSnap.id, docSnap.data());
          if (!req.tradeId || req.status !== 'pending') return;
          if (req.expiresAtMs > 0 && nowMs > req.expiresAtMs) return;
          if (typeof tradeLifecycleHandlers?.onRequest === 'function') {
            tradeLifecycleHandlers.onRequest(req);
          }
        });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'tradeRequests');
        } catch (wrappedErr) {
          if (tradeLifecycleHandlers?.onError) tradeLifecycleHandlers.onError(wrappedErr);
        }
      }
    );

    const handleSessionSnap = (snapshot) => {
      snapshot.forEach((docSnap) => {
        const session = normalizeTradeSessionDoc(docSnap.id, docSnap.data());
        if (!session.tradeId) return;
        watchTradeSessionAndRequest(session.tradeId);
        if (session.status === 'trading' || session.status === 'countdown') {
          knownTradeSessionStatuses.set(session.tradeId, session.status);
          if (typeof tradeLifecycleHandlers?.onSessionUpdate === 'function') {
            tradeLifecycleHandlers.onSessionUpdate(session);
          }
        }
      });
    };

    // 2) Active trade sessions where I am playerA or playerB
    tradeSessAUnsub = onSnapshot(
      query(
        collection(db, 'tradeSessions'),
        where('sessionScope', '==', TRADE_SESSION_SCOPE),
        where('playerAVisitorId', '==', selfVisitorId),
        where('status', 'in', ['trading', 'countdown']),
        limit(5)
      ),
      handleSessionSnap,
      () => {}
    );
    tradeSessBUnsub = onSnapshot(
      query(
        collection(db, 'tradeSessions'),
        where('sessionScope', '==', TRADE_SESSION_SCOPE),
        where('playerBVisitorId', '==', selfVisitorId),
        where('status', 'in', ['trading', 'countdown']),
        limit(5)
      ),
      handleSessionSnap,
      () => {}
    );
  } catch (err) {
    if (handlers?.onError) handlers.onError(err);
  }

  return () => stopTradeLifecycleSubscription();
}

export function stopTradeLifecycleSubscription() {
  if (typeof tradeIncomingReqUnsub === 'function') {
    try { tradeIncomingReqUnsub(); } catch {}
    tradeIncomingReqUnsub = null;
  }
  if (typeof tradeSessAUnsub === 'function') {
    try { tradeSessAUnsub(); } catch {}
    tradeSessAUnsub = null;
  }
  if (typeof tradeSessBUnsub === 'function') {
    try { tradeSessBUnsub(); } catch {}
    tradeSessBUnsub = null;
  }
  for (const tradeId of [...activeTradeDocUnsubs.keys()]) {
    unwatchTradeDoc(tradeId);
  }
}

export async function sendTradeRequest({
  targetId,
  targetVisitorId,
  senderName,
  senderHighestRarity,
  senderRarityCounts,
}) {
  const senderClientId = getPartyClientId();
  const senderVisitorId = getOrCreateClientPresenceId();
  const cleanTargetVisitorId = sanitizeTradeTokenId(targetVisitorId || '');
  const cleanTargetClientId = sanitizeTradeTokenId(targetId || cleanTargetVisitorId);
  if (!cleanTargetVisitorId || cleanTargetVisitorId === senderVisitorId) {
    return { ok: false, data: { ok: false, error: 'トレード相手の指定が不正です。' } };
  }

  const tradeId = `tr_${generateRandomHexId24().slice(0, 12)}`;
  const expiresAtMs = getSyncedNowMs() + TRADE_REQUEST_TTL_MS;
  const cleanHighest =
    typeof senderHighestRarity === 'string' && RARITY_RANK[senderHighestRarity] !== undefined
      ? senderHighestRarity
      : 'common';

  try {
    const { db } = await ensureFirebase();
    await setDoc(doc(db, 'tradeRequests', tradeId), {
      tradeId,
      requestScope: TRADE_REQUEST_SCOPE,
      senderClientId,
      senderVisitorId,
      senderName: sanitizeTradeDisplayName(senderName),
      senderHighestRarity: cleanHighest,
      senderRarityCounts: sanitizeTradeRarityCounts(senderRarityCounts),
      targetClientId: cleanTargetClientId,
      targetVisitorId: cleanTargetVisitorId,
      status: 'pending',
      block5m: false,
      responderId: '',
      responderName: '',
      expiresAtMs,
      serverAuth: FIRESTORE_SERVER_AUTH,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    watchTradeSessionAndRequest(tradeId);
    return { ok: true, data: { ok: true, tradeId } };
  } catch (error) {
    console.warn('Send trade request failed:', error?.message || error);
    return { ok: false, data: { ok: false, error: 'トレードリクエストの送信に失敗しました。' } };
  }
}

export async function respondTradeRequest({
  tradeId,
  accepted,
  block5m,
  responderName,
  responderHighestRarity,
  responderRarityCounts,
}) {
  const cleanTradeId = sanitizeTradeTokenId(tradeId);
  const responderClientId = getPartyClientId();
  const responderVisitorId = getOrCreateClientPresenceId();
  if (!cleanTradeId) {
    return { ok: false, data: { ok: false, error: 'トレードIDが不正です。' } };
  }
  const cleanResponderName = sanitizeTradeDisplayName(responderName);
  const cleanResponderRarity =
    typeof responderHighestRarity === 'string' && RARITY_RANK[responderHighestRarity] !== undefined
      ? responderHighestRarity
      : 'common';
  const cleanResponderCounts = sanitizeTradeRarityCounts(responderRarityCounts);

  try {
    const { db } = await ensureFirebase();
    const reqRef = doc(db, 'tradeRequests', cleanTradeId);
    const sessRef = doc(db, 'tradeSessions', cleanTradeId);
    const outcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(reqRef);
      if (!snap.exists()) {
        return { ok: false, error: 'トレード申請が存在しないか期限切れです。' };
      }
      const reqData = normalizeTradeRequestDoc(snap.id, snap.data());
      if (reqData.status !== 'pending') {
        return { ok: false, error: 'このトレード申請はすでに処理済みです。' };
      }
      if (reqData.targetVisitorId !== responderVisitorId) {
        return { ok: false, error: 'このトレード申請の対象者ではありません。' };
      }
      const nextStatus = accepted ? 'accepted' : 'declined';
      tx.update(reqRef, {
        status: nextStatus,
        block5m: Boolean(block5m),
        responderId: responderClientId,
        responderName: cleanResponderName,
        updatedAt: serverTimestamp(),
      });
      if (!accepted) {
        return { ok: true, accepted: false, session: null };
      }
      const sessionDoc = {
        tradeId: cleanTradeId,
        sessionScope: TRADE_SESSION_SCOPE,
        status: 'trading',
        playerAVisitorId: reqData.senderVisitorId,
        playerBVisitorId: responderVisitorId,
        playerA: {
          id: reqData.senderClientId || reqData.senderVisitorId,
          visitorId: reqData.senderVisitorId,
          name: reqData.senderName,
          highestRarity: reqData.senderHighestRarity,
          rarityCounts: reqData.senderRarityCounts,
          offer: { balls: [], coins: 0, ballLevels: {}, crates: {} },
          ready: false,
          presetMessage: null,
        },
        playerB: {
          id: responderClientId,
          visitorId: responderVisitorId,
          name: cleanResponderName,
          highestRarity: cleanResponderRarity,
          rarityCounts: cleanResponderCounts,
          offer: { balls: [], coins: 0, ballLevels: {}, crates: {} },
          ready: false,
          presetMessage: null,
        },
        countdownEndsAt: 0,
        cancelledBy: '',
        serverAuth: FIRESTORE_SERVER_AUTH,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      tx.set(sessRef, sessionDoc);
      return {
        ok: true,
        accepted: true,
        session: normalizeTradeSessionDoc(cleanTradeId, sessionDoc),
      };
    });
    if (!outcome.ok) {
      return { ok: false, data: { ok: false, error: outcome.error } };
    }
    if (outcome.accepted && outcome.session) {
      watchTradeSessionAndRequest(cleanTradeId);
    }
    return { ok: true, data: outcome };
  } catch (error) {
    console.warn('Respond trade request failed:', error?.message || error);
    return { ok: false, data: { ok: false, error: 'トレード応答に失敗しました。' } };
  }
}

export async function updateTradeOffer({ tradeId, offer, ready, presetMessage }) {
  const cleanTradeId = sanitizeTradeTokenId(tradeId);
  const selfVisitorId = getOrCreateClientPresenceId();
  if (!cleanTradeId) {
    return { ok: false, data: { ok: false, error: 'トレードIDが不正です。' } };
  }
  try {
    const { db } = await ensureFirebase();
    const sessRef = doc(db, 'tradeSessions', cleanTradeId);
    const outcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(sessRef);
      if (!snap.exists()) {
        return { ok: false, error: 'トレードセッションが存在しません。' };
      }
      const session = normalizeTradeSessionDoc(snap.id, snap.data());
      if (session.status !== 'trading' && session.status !== 'countdown') {
        return { ok: false, error: 'このトレードはすでに終了しています。' };
      }
      const isA = session.playerAVisitorId === selfVisitorId;
      const isB = session.playerBVisitorId === selfVisitorId;
      if (!isA && !isB) {
        return { ok: false, error: 'このトレードの参加者ではありません。' };
      }
      const selfPlayer = isA ? { ...session.playerA } : { ...session.playerB };
      const partnerPlayer = isA ? { ...session.playerB } : { ...session.playerA };

      let offerChanged = false;
      if (offer && typeof offer === 'object') {
        const rawBalls = Array.isArray(offer.balls) ? offer.balls.slice(0, MAX_TRADE_BALLS) : selfPlayer.offer.balls;
        const sanitizedBalls = rawBalls.filter((b) => typeof b === 'string' && b && !b.includes('__clone'));
        const sanitizedCoins = Math.max(0, Math.min(1000000000, Math.floor(Number(offer.coins) || 0)));
        const sanitizedBallLevels = {};
        if (offer.ballLevels && typeof offer.ballLevels === 'object') {
          for (const bId of sanitizedBalls) {
            sanitizedBallLevels[bId] = Math.max(1, Math.min(50, Math.floor(Number(offer.ballLevels[bId]) || 1)));
          }
        }
        const sanitizedCrates =
          offer.crates && typeof offer.crates === 'object'
            ? sanitizeTradeCratesMap(offer.crates)
            : sanitizeTradeCratesMap(selfPlayer.offer?.crates);
        if (
          selfPlayer.offer.balls.join(',') !== sanitizedBalls.join(',') ||
          selfPlayer.offer.coins !== sanitizedCoins ||
          serializeTradeCratesKey(selfPlayer.offer?.crates) !== serializeTradeCratesKey(sanitizedCrates)
        ) {
          offerChanged = true;
        }
        selfPlayer.offer = {
          balls: sanitizedBalls,
          coins: sanitizedCoins,
          ballLevels: sanitizedBallLevels,
          crates: sanitizedCrates,
        };
      }

      if (typeof presetMessage === 'string' && presetMessage.trim()) {
        selfPlayer.presetMessage = {
          text: presetMessage.trim().slice(0, 60),
          sentAtMs: getSyncedNowMs(),
        };
      }

      let nextStatus = session.status;
      let nextCountdownEndsAt = session.countdownEndsAt || 0;

      if (offerChanged) {
        selfPlayer.ready = false;
        partnerPlayer.ready = false;
        nextStatus = 'trading';
        nextCountdownEndsAt = 0;
      } else if (typeof ready === 'boolean') {
        selfPlayer.ready = ready;
        const aReady = isA ? selfPlayer.ready : partnerPlayer.ready;
        const bReady = isA ? partnerPlayer.ready : selfPlayer.ready;
        if (aReady && bReady) {
          nextStatus = 'countdown';
          nextCountdownEndsAt = getSyncedNowMs() + TRADE_COUNTDOWN_SECONDS * 1000;
        } else {
          nextStatus = 'trading';
          nextCountdownEndsAt = 0;
        }
      }

      const nextPlayerA = isA ? selfPlayer : partnerPlayer;
      const nextPlayerB = isA ? partnerPlayer : selfPlayer;
      tx.update(sessRef, {
        status: nextStatus,
        playerA: nextPlayerA,
        playerB: nextPlayerB,
        countdownEndsAt: nextCountdownEndsAt,
        updatedAt: serverTimestamp(),
      });
      return {
        ok: true,
        session: {
          ...session,
          status: nextStatus,
          playerA: nextPlayerA,
          playerB: nextPlayerB,
          countdownEndsAt: nextCountdownEndsAt,
        },
      };
    });
    return { ok: outcome.ok, data: outcome };
  } catch (error) {
    console.warn('Update trade offer failed:', error?.message || error);
    return { ok: false, data: { ok: false, error: 'トレード内容の更新に失敗しました。' } };
  }
}

export async function cancelTradeSession({ tradeId }) {
  const cleanTradeId = sanitizeTradeTokenId(tradeId);
  const selfVisitorId = getOrCreateClientPresenceId();
  const selfClientId = getPartyClientId();
  if (!cleanTradeId) return { ok: false };
  try {
    const { db } = await ensureFirebase();
    const sessRef = doc(db, 'tradeSessions', cleanTradeId);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(sessRef);
      if (!snap.exists()) return;
      const session = normalizeTradeSessionDoc(snap.id, snap.data());
      if (session.status !== 'trading' && session.status !== 'countdown') return;
      if (session.playerAVisitorId !== selfVisitorId && session.playerBVisitorId !== selfVisitorId) return;
      tx.update(sessRef, {
        status: 'cancelled',
        cancelledBy: selfClientId,
        countdownEndsAt: 0,
        updatedAt: serverTimestamp(),
      });
    });
    return { ok: true };
  } catch {
    return { ok: false };
  }
}

export async function completeTradeSession({ tradeId }) {
  const cleanTradeId = sanitizeTradeTokenId(tradeId);
  const selfVisitorId = getOrCreateClientPresenceId();
  if (!cleanTradeId) return { ok: false };
  try {
    const { db } = await ensureFirebase();
    const sessRef = doc(db, 'tradeSessions', cleanTradeId);
    const outcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(sessRef);
      if (!snap.exists()) return { ok: false, error: 'トレードセッションが存在しません。' };
      const session = normalizeTradeSessionDoc(snap.id, snap.data());
      if (session.status === 'completed') return { ok: true, session };
      if (
        session.status !== 'countdown' ||
        !session.playerA.ready ||
        !session.playerB.ready
      ) {
        return { ok: false, error: '両プレイヤーの許可が揃っていません。' };
      }
      if (session.playerAVisitorId !== selfVisitorId && session.playerBVisitorId !== selfVisitorId) {
        return { ok: false, error: '参加者ではありません。' };
      }
      tx.update(sessRef, {
        status: 'completed',
        updatedAt: serverTimestamp(),
      });
      return { ok: true, session: { ...session, status: 'completed' } };
    });
    return { ok: outcome.ok, data: outcome };
  } catch (error) {
    console.warn('Complete trade session failed:', error?.message || error);
    return { ok: false, data: { ok: false, error: 'トレード完了処理に失敗しました。' } };
  }
}

// =========================================================================
// Offline Plaza (Coin Marketplace via Firestore - Works Offline & GitHub Pages)
// =========================================================================
const MARKET_CACHE_STORAGE = 'ball_typing_market_cache_v1';

function readCachedMarketListings() {
  try {
    const raw = readStorageKey(MARKET_CACHE_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizeMarketListingDoc(item?.listingId, item, BALL_CATALOG)).filter((l) => l.listingId);
  } catch {
    return [];
  }
}

function writeCachedMarketListings(listings) {
  if (!Array.isArray(listings)) return;
  try {
    writeStorageKey(MARKET_CACHE_STORAGE, JSON.stringify(listings.slice(0, 200)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchMarketListings() {
  try {
    const { db } = await ensureFirebase();
    const q = query(
      collection(db, 'marketListings'),
      where('marketScope', '==', MARKET_SCOPE),
      where('status', 'in', ['active', 'sold']),
      limit(200)
    );
    const snap = await getDocs(q);
    const items = [];
    snap.forEach((docSnap) => {
      const normalized = normalizeMarketListingDoc(docSnap.id, docSnap.data(), BALL_CATALOG);
      if (normalized.listingId && normalized.ballId) {
        items.push(normalized);
      }
    });
    writeCachedMarketListings(items);
    return items;
  } catch (err) {
    console.warn('Fetch market listings fallback to cache:', err?.message || err);
    return readCachedMarketListings();
  }
}

export async function subscribeMarketListings(onListings, onError) {
  await ensureBackendModeProbed();
  if (detectedBackendMode === 'server' && isClientFirestorePaused()) {
    const cached = readCachedMarketListings();
    if (typeof onListings === 'function') {
      onListings(cached);
    }
    return () => {};
  }
  try {
    const { db } = await ensureFirebase();
    const q = query(
      collection(db, 'marketListings'),
      where('marketScope', '==', MARKET_SCOPE),
      where('status', 'in', ['active', 'sold']),
      limit(200)
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const items = [];
        snapshot.forEach((docSnap) => {
          const normalized = normalizeMarketListingDoc(docSnap.id, docSnap.data(), BALL_CATALOG);
          if (normalized.listingId && normalized.ballId) {
            items.push(normalized);
          }
        });
        writeCachedMarketListings(items);
        if (typeof onListings === 'function') {
          onListings(items);
        }
      },
      (error) => {
        const cached = readCachedMarketListings();
        if (cached.length > 0 && typeof onListings === 'function') {
          onListings(cached);
        }
        try {
          handleFirestoreError(error, OperationType.LIST, 'marketListings');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    const cached = readCachedMarketListings();
    if (cached.length > 0 && typeof onListings === 'function') {
      onListings(cached);
    }
    if (onError) onError(err);
    return () => {};
  }
}

export async function createMarketListing({
  itemType,
  ballId,
  ballLevel,
  ballRarity,
  priceCoins,
  sellerName,
  sellerIsAdminVerified = false,
} = {}) {
  const sellerVisitorId = getOrCreateClientPresenceId();
  const cleanBallId = typeof ballId === 'string' ? ballId.trim().slice(0, 64) : '';
  if (!cleanBallId || cleanBallId.endsWith('__clone')) {
    return { ok: false, error: '複製のボールは出品できません。' };
  }
  const isCrate = itemType === 'crate' || ballRarity === 'crate' || isMarketCrateId(cleanBallId);
  const safeItemType = isCrate ? 'crate' : 'ball';
  if (safeItemType === 'crate' && !isMarketCrateId(cleanBallId)) {
    return { ok: false, error: '存在しないクレートです。' };
  }
  const safeLevel = safeItemType === 'crate' ? 1 : Math.max(1, Math.min(50, Math.floor(Number(ballLevel) || 1)));
  const safeRarity = isCrate
    ? 'crate'
    : typeof ballRarity === 'string' && RARITY_RANK[ballRarity] !== undefined
      ? ballRarity
      : 'common';
  const priceCheck = validateMarketPrice(priceCoins, safeRarity, safeItemType);
  if (!priceCheck.valid) {
    return { ok: false, error: priceCheck.error };
  }
  const minPrice = getMinMarketPrice(safeRarity, safeItemType);

  try {
    const { db } = await ensureFirebase();
    // Verify current active count on server before listing
    const activeQ = query(
      collection(db, 'marketListings'),
      where('marketScope', '==', MARKET_SCOPE),
      where('sellerVisitorId', '==', sellerVisitorId),
      where('status', '==', 'active'),
      limit(10)
    );
    const activeSnap = await getDocs(activeQ);
    if (activeSnap.size >= MAX_MARKET_LISTINGS_PER_PLAYER) {
      return {
        ok: false,
        error: `同時に出品できるのは最大${MAX_MARKET_LISTINGS_PER_PLAYER}件までです。`,
      };
    }

    const listingId = `mk_${generateRandomHexId24().slice(0, 12)}`;
    const payload = {
      listingId,
      marketScope: MARKET_SCOPE,
      itemType: safeItemType,
      sellerVisitorId,
      sellerName: sanitizeTradeDisplayName(sellerName),
      sellerIsAdminVerified: Boolean(sellerIsAdminVerified || knownAdminAuthenticated),
      ballId: cleanBallId,
      ballLevel: safeLevel,
      ballRarity: safeRarity,
      priceCoins: Math.max(minPrice, priceCheck.price),
      status: 'active',
      buyerVisitorId: '',
      buyerName: '',
      soldAtMs: 0,
      serverAuth: FIRESTORE_SERVER_AUTH,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'marketListings', listingId), payload);
    const normalized = normalizeMarketListingDoc(listingId, {
      ...payload,
      createdAtMs: getSyncedNowMs(),
      updatedAtMs: getSyncedNowMs(),
    }, BALL_CATALOG);
    return { ok: true, listing: normalized };
  } catch (error) {
    console.warn('Create market listing failed:', error?.message || error);
    return { ok: false, error: '出品に失敗しました。通信環境をご確認ください。' };
  }
}

export async function buyMarketListing({ listingId, buyerName } = {}) {
  const cleanId = sanitizeTradeTokenId(listingId);
  const buyerVisitorId = getOrCreateClientPresenceId();
  if (!cleanId) return { ok: false, error: '出品IDが不正です。' };
  const cleanBuyerName = sanitizeTradeDisplayName(buyerName);

  try {
    const { db } = await ensureFirebase();
    const listingRef = doc(db, 'marketListings', cleanId);
    const outcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(listingRef);
      if (!snap.exists()) {
        return { ok: false, error: 'この出品は見つかりませんでした。' };
      }
      const current = normalizeMarketListingDoc(snap.id, snap.data(), BALL_CATALOG);
      if (current.status !== 'active') {
        return { ok: false, error: 'このボールはすでに売り切れ、または取り下げられました。' };
      }
      if (current.sellerVisitorId === buyerVisitorId) {
        return { ok: false, error: '自分が出品したボールは購入できません。' };
      }
      const soldAtMs = getSyncedNowMs();
      tx.update(listingRef, {
        status: 'sold',
        buyerVisitorId,
        buyerName: cleanBuyerName,
        soldAtMs,
        updatedAt: serverTimestamp(),
      });
      return {
        ok: true,
        listing: {
          ...current,
          status: 'sold',
          buyerVisitorId,
          buyerName: cleanBuyerName,
          soldAtMs,
        },
      };
    });
    return outcome;
  } catch (error) {
    console.warn('Buy market listing failed:', error?.message || error);
    return { ok: false, error: '購入処理に失敗しました。通信環境をご確認ください。' };
  }
}

export async function cancelMarketListing({ listingId } = {}) {
  const cleanId = sanitizeTradeTokenId(listingId);
  const selfVisitorId = getOrCreateClientPresenceId();
  if (!cleanId) return { ok: false, error: '出品IDが不正です。' };

  try {
    const { db } = await ensureFirebase();
    const listingRef = doc(db, 'marketListings', cleanId);
    const outcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(listingRef);
      if (!snap.exists()) {
        return { ok: false, error: '出品が見つかりませんでした。' };
      }
      const current = normalizeMarketListingDoc(snap.id, snap.data(), BALL_CATALOG);
      if (current.sellerVisitorId !== selfVisitorId) {
        return { ok: false, error: '他のプレイヤーの出品は取り下げられません。' };
      }
      if (current.status !== 'active') {
        return { ok: false, error: 'このボールはすでに売却済みか取り下げ済みです。' };
      }
      tx.update(listingRef, {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      return { ok: true, listing: current };
    });
    return outcome;
  } catch (error) {
    console.warn('Cancel market listing failed:', error?.message || error);
    return { ok: false, error: '取り下げに失敗しました。' };
  }
}

export async function claimMarketSaleProceeds({ listingId } = {}) {
  const cleanId = sanitizeTradeTokenId(listingId);
  const selfVisitorId = getOrCreateClientPresenceId();
  if (!cleanId) return { ok: false, error: '報酬IDが不正です。' };

  try {
    const { db } = await ensureFirebase();
    const listingRef = doc(db, 'marketListings', cleanId);
    const outcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(listingRef);
      if (!snap.exists()) {
        return { ok: false, error: '売却記録が見つかりませんでした。' };
      }
      const current = normalizeMarketListingDoc(snap.id, snap.data(), BALL_CATALOG);
      if (current.sellerVisitorId !== selfVisitorId) {
        return { ok: false, error: '受け取り権限がありません。' };
      }
      if (current.status !== 'sold') {
        return { ok: false, error: 'この売上はすでに受け取り済みです。' };
      }
      tx.update(listingRef, {
        status: 'claimed',
        updatedAt: serverTimestamp(),
      });
      return { ok: true, listing: current };
    });
    return outcome;
  } catch (error) {
    console.warn('Claim market sale proceeds failed:', error?.message || error);
    return { ok: false, error: '売上の受け取りに失敗しました。' };
  }
}

// =========================================================================
// Party Mode Real-Time Stream & API Client (Server SSE + Static Firestore)
// =========================================================================
const PARTY_TAB_PROFILE_STORAGE = 'ball_typing_party_tab_profile_v1';
const PARTY_STATIC_SESSION_STORAGE = 'ball_typing_static_party_session_v1';
const PARTY_STALE_ROOM_WINDOW_MS = 60 * 60 * 1000;

let memoryPartyClientId = '';
let partyEventSource = null;
let partyBackendProbePromise = null;
let partyStreamDisposed = false;
let partyEventCallback = null;

let staticLobbyUnsubscribe = null;
let staticRoomUnsubscribe = null;
let staticRoomChatUnsubscribe = null;
const seenStaticChatIds = new Set();
const staticChatHistoryByRoom = new Map();
let activeStaticRoomId = '';

export function getBufferedStaticPartyChat(roomId) {
  return staticChatHistoryByRoom.get(roomId) || [];
}
let cachedActiveStaticRoomRaw = null;
const lastHandledStaticSeqByRoom = new Map();
const minAcceptedSeqByRoom = new Map();
let staticBootCleanupStarted = false;

export function getPartyClientId() {
  if (!memoryPartyClientId) {
    memoryPartyClientId = `pc_${generateRandomHexId24()}`;
  }
  return memoryPartyClientId;
}

export function getPartyTabProfileKey() {
  try {
    let key = sessionStorage.getItem(PARTY_TAB_PROFILE_STORAGE);
    if (!key || !/^[a-zA-Z0-9_\-]{6,128}$/.test(key)) {
      key = `pt_${generateRandomHexId24()}`;
      sessionStorage.setItem(PARTY_TAB_PROFILE_STORAGE, key);
    }
    return key;
  } catch {
    return getPartyClientId();
  }
}

function readStaticPartySession() {
  try {
    const raw = sessionStorage.getItem(PARTY_STATIC_SESSION_STORAGE);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.roomId || !parsed.memberId) return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveStaticPartySession(info) {
  try {
    if (!info || !info.roomId) {
      sessionStorage.removeItem(PARTY_STATIC_SESSION_STORAGE);
      return;
    }
    sessionStorage.setItem(PARTY_STATIC_SESSION_STORAGE, JSON.stringify(info));
  } catch {
    // Ignore storage errors
  }
}

function emitStaticPartyEvent(payload) {
  if (typeof partyEventCallback === 'function' && payload) {
    try {
      partyEventCallback(payload);
    } catch {
      // Keep snapshot stream resilient
    }
  }
}

function stopStaticRoomListener() {
  if (typeof staticRoomUnsubscribe === 'function') {
    try {
      staticRoomUnsubscribe();
    } catch {
      // Ignore
    }
    staticRoomUnsubscribe = null;
  }
  if (typeof staticRoomChatUnsubscribe === 'function') {
    try {
      staticRoomChatUnsubscribe();
    } catch {
      // Ignore
    }
    staticRoomChatUnsubscribe = null;
  }
  seenStaticChatIds.clear();
}

function clearStaticJoinedRoomTracking() {
  stopStaticRoomListener();
  activeStaticRoomId = '';
  cachedActiveStaticRoomRaw = null;
  saveStaticPartySession(null);
}

function processActiveStaticRoomSnapshot(rawDoc) {
  if (!rawDoc || !activeStaticRoomId || rawDoc.roomId !== activeStaticRoomId) return;
  cachedActiveStaticRoomRaw = rawDoc;
  const normalizedRoom = normalizeStaticPartyRoom(rawDoc, { includeBattle: false });
  const normalizedWithBattle = normalizeStaticPartyRoom(rawDoc, { includeBattle: true });
  const selfId = getPartyClientId();
  const selfTabKey = getPartyTabProfileKey();
  const selfVisitorId = getOrCreateClientPresenceId();
  const lastEvent =
    rawDoc.lastEvent && typeof rawDoc.lastEvent === 'object' ? rawDoc.lastEvent : null;
  const seq = Number(lastEvent?.seq ?? rawDoc.eventSeq) || 0;
  const minSeq = minAcceptedSeqByRoom.get(rawDoc.roomId) ?? 0;
  if (seq < minSeq) {
    return;
  }
  const prevSeq = lastHandledStaticSeqByRoom.get(rawDoc.roomId) ?? -1;

  const stillMember = (normalizedRoom.members || []).some((m) => m.memberId === selfId);
  if (!stillMember) {
    const wasBanned =
      Array.isArray(rawDoc.bannedIds) &&
      (rawDoc.bannedIds.includes(selfTabKey) ||
        (selfVisitorId && rawDoc.bannedIds.includes(selfVisitorId)));
    const isKickedEvent =
      lastEvent?.type === 'party_kicked' && lastEvent?.targetMemberId === selfId;
    const isBannedEvent =
      lastEvent?.type === 'party_banned' && lastEvent?.targetMemberId === selfId;
    const targetRoomId = activeStaticRoomId;
    clearStaticJoinedRoomTracking();
    if (isBannedEvent || wasBanned) {
      emitStaticPartyEvent({
        type: 'party_banned',
        roomId: targetRoomId,
        roomName: normalizedRoom.roomName,
      });
    } else if (isKickedEvent || rawDoc.status !== 'closed') {
      emitStaticPartyEvent({
        type: 'party_kicked',
        roomId: targetRoomId,
        roomName: normalizedRoom.roomName,
      });
    }
    return;
  }

  saveStaticPartySession({
    roomId: normalizedRoom.roomId,
    memberId: selfId,
    tabProfileKey: selfTabKey,
    username: normalizedRoom.members.find((m) => m.memberId === selfId)?.username || 'プレイヤー',
  });

  if (seq <= prevSeq) {
    return;
  }
  lastHandledStaticSeqByRoom.set(rawDoc.roomId, seq);

  const evType = lastEvent?.type || 'none';
  if (evType === 'party_battle_started' && normalizedWithBattle?.battle) {
    emitStaticPartyEvent({
      type: 'party_battle_started',
      roomId: rawDoc.roomId,
      room: normalizedRoom,
      battle: normalizedWithBattle.battle,
    });
    return;
  }

  if (evType === 'party_round_resolved' && normalizedWithBattle?.battle) {
    emitStaticPartyEvent({
      type: 'party_round_resolved',
      roomId: rawDoc.roomId,
      battleId: lastEvent.battleId,
      roundIndex: lastEvent.roundIndex,
      actorMemberId: lastEvent.actorMemberId,
      actorName: lastEvent.actorName,
      events: Array.isArray(lastEvent.events) ? lastEvent.events : [],
      finished: Boolean(lastEvent.finished),
      winner: lastEvent.winner || null,
      battle: normalizedWithBattle.battle,
      room: normalizedRoom,
    });
    return;
  }

  if (evType === 'party_battle_mistake' && normalizedWithBattle?.battle) {
    emitStaticPartyEvent({
      type: 'party_battle_mistake',
      roomId: rawDoc.roomId,
      battleId: lastEvent.battleId,
      roundIndex: lastEvent.roundIndex,
      actorMemberId: lastEvent.actorMemberId,
      actorName: lastEvent.actorName,
      events: Array.isArray(lastEvent.events) ? lastEvent.events : [],
      ended: Boolean(lastEvent.ended),
      winner: lastEvent.winner || null,
      battle: normalizedWithBattle.battle,
      room: normalizedRoom,
    });
    return;
  }

  if (evType === 'party_self_destruct' && normalizedWithBattle?.battle) {
    emitStaticPartyEvent({
      type: 'party_self_destruct',
      roomId: rawDoc.roomId,
      battleId: lastEvent.battleId,
      roundIndex: lastEvent.roundIndex,
      actorMemberId: lastEvent.actorMemberId,
      actorName: lastEvent.actorName,
      events: Array.isArray(lastEvent.events) ? lastEvent.events : [],
      ended: Boolean(lastEvent.ended),
      winner: lastEvent.winner || null,
      battle: normalizedWithBattle.battle,
      room: normalizedRoom,
    });
    return;
  }

  if (evType === 'party_clock_alarm' && normalizedWithBattle?.battle) {
    emitStaticPartyEvent({
      type: 'party_clock_alarm',
      roomId: rawDoc.roomId,
      battleId: lastEvent.battleId,
      actorMemberId: lastEvent.actorMemberId,
      actorName: lastEvent.actorName || 'メンバー',
      battle: normalizedWithBattle.battle,
    });
    return;
  }

  if (evType === 'party_battle_aborted') {
    emitStaticPartyEvent({
      type: 'party_battle_aborted',
      roomId: rawDoc.roomId,
      reason: lastEvent.reason || 'left',
      leftMemberName: lastEvent.leftMemberName || 'メンバー',
      room: normalizedRoom,
    });
    return;
  }

  if (evType === 'party_kicked' || evType === 'party_banned') {
    emitStaticPartyEvent({
      type: 'party_room_update',
      roomId: rawDoc.roomId,
      event: evType === 'party_banned' ? 'member_banned' : 'member_kicked',
      memberName: lastEvent.memberName || '',
      room: normalizedRoom,
    });
    return;
  }

  if (evType === 'party_room_update') {
    emitStaticPartyEvent({
      type: 'party_room_update',
      roomId: rawDoc.roomId,
      event: lastEvent.event || 'updated',
      memberName: lastEvent.memberName || '',
      room: normalizedRoom,
    });
    return;
  }

  emitStaticPartyEvent({
    type: 'party_room_update',
    roomId: rawDoc.roomId,
    event: 'updated',
    room: normalizedRoom,
  });
}

async function startStaticRoomListener(roomId, initialRawDoc = null) {
  stopStaticRoomListener();
  activeStaticRoomId = roomId;
  if (initialRawDoc) {
    const initialSeq = Number(initialRawDoc.eventSeq) || 0;
    cachedActiveStaticRoomRaw = initialRawDoc;
    lastHandledStaticSeqByRoom.set(roomId, initialSeq);
    minAcceptedSeqByRoom.set(roomId, initialSeq);
  }
  try {
    const { db } = await ensureFirebase();
    if (activeStaticRoomId !== roomId) return;
    staticRoomUnsubscribe = onSnapshot(
      doc(db, 'partyRooms', roomId),
      (snap) => {
        if (!snap.exists()) return;
        processActiveStaticRoomSnapshot(snap.data());
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, `partyRooms/${roomId}`);
        } catch {
          // Reported cleanly
        }
      }
    );
    staticRoomChatUnsubscribe = onSnapshot(
      query(collection(db, 'partyRooms', roomId, 'messages'), where('roomId', '==', roomId)),
      (snapshot) => {
        if (activeStaticRoomId !== roomId) return;
        const msgs = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data() || {};
          const msgId = String(d.msgId || docSnap.id || '');
          if (!msgId) return;
          const tsMs =
            Number(d.createdAtMs) ||
            (d.createdAt && typeof d.createdAt.toMillis === 'function' ? d.createdAt.toMillis() : 0) ||
            Date.now();
          msgs.push({
            msgId,
            memberId: String(d.memberId || ''),
            username: String(d.username || 'プレイヤー'),
            isAdminVerified: Boolean(d.isAdminVerified),
            text: String(d.text || ''),
            createdAtMs: tsMs,
          });
        });
        msgs.sort((a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0));
        const recent = msgs.slice(-PARTY_CHAT_HISTORY_LIMIT);
        staticChatHistoryByRoom.set(roomId, recent);
        for (const msg of recent) {
          if (seenStaticChatIds.has(msg.msgId)) continue;
          seenStaticChatIds.add(msg.msgId);
          emitStaticPartyEvent({
            type: 'party_chat',
            roomId,
            message: msg,
          });
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, `partyRooms/${roomId}/messages`);
        } catch {
          // Keep room listener alive
        }
      }
    );
  } catch {
    // Ignore transient listener attach error
  }
}

async function startStaticLobbyListener() {
  if (staticLobbyUnsubscribe || partyStreamDisposed) return;
  try {
    const { db } = await ensureFirebase();
    if (partyStreamDisposed || staticLobbyUnsubscribe) return;
    const q = query(
      collection(db, 'partyRooms'),
      where('lobbyScope', '==', PARTY_LOBBY_SCOPE)
    );
    staticLobbyUnsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const nowMs = getSyncedNowMs();
        const rooms = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          if (
            !data ||
            data.status === 'closed' ||
            (Number(data.memberCount) || 0) <= 0 ||
            !Array.isArray(data.members) ||
            data.members.length === 0
          ) {
            return;
          }
          const room = normalizeStaticPartyRoom(data, { includeBattle: false });
          if (
            room &&
            room.updatedAtMs > 0 &&
            nowMs - room.updatedAtMs > PARTY_STALE_ROOM_WINDOW_MS
          ) {
            return;
          }
          if (room) rooms.push(room);
        });
        rooms.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        emitStaticPartyEvent({ type: 'party_rooms_snapshot', rooms });
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'partyRooms');
        } catch {
          // Keep lobby alive
        }
      }
    );
  } catch {
    // Ignore lobby listener attach error
  }
}

async function ensurePartyBackendMode() {
  if (detectedBackendMode !== 'unknown') {
    return detectedBackendMode;
  }
  if (!partyBackendProbePromise) {
    partyBackendProbePromise = fetchBackendJson('/api/party/rooms', {
      cache: 'no-store',
      credentials: 'same-origin',
    })
      .then(() => detectedBackendMode)
      .catch(() => {
        if (detectedBackendMode === 'unknown') {
          detectedBackendMode = 'static';
        }
        return detectedBackendMode;
      });
  }
  return partyBackendProbePromise;
}

export async function cleanupStaleStaticPartyOnBoot() {
  if (staticBootCleanupStarted) return;
  staticBootCleanupStarted = true;
  const stale = readStaticPartySession();
  if (!stale || !stale.roomId || !stale.memberId) return;
  // Same in-memory clientId means page did not reload
  if (stale.memberId === getPartyClientId()) return;

  const mode = await ensurePartyBackendMode();
  if (mode !== 'static') {
    saveStaticPartySession(null);
    return;
  }

  saveStaticPartySession(null);
  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', stale.roomId);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const leaveRes = applyStaticLeavePartyRoom(snap.data(), {
        clientId: stale.memberId,
        tabProfileKey: stale.tabProfileKey || '',
        reason: 'reload',
      });
      if (!leaveRes.changed) return;
      tx.update(roomRef, {
        ...leaveRes.nextDoc,
        updatedAt: serverTimestamp(),
      });
    });
  } catch {
    // Ignore stale room cleanup failure
  }
}

export function connectPartyStream(onEvent) {
  partyEventCallback = onEvent;
  partyStreamDisposed = false;

  if (partyEventSource || staticLobbyUnsubscribe) {
    return () => disconnectPartyStream();
  }

  (async () => {
    const mode = await ensurePartyBackendMode();
    if (partyStreamDisposed) return;

    if (mode === 'server') {
      const openServerSse = () => {
        if (partyStreamDisposed) return;
        const clientId = getPartyClientId();
        const tabProfileKey = getPartyTabProfileKey();
        const visitorId = getOrCreateClientPresenceId();
        const username = knownPresenceUsernameFallback();
        try {
          const url = `/api/party/stream?clientId=${encodeURIComponent(clientId)}&tabProfileKey=${encodeURIComponent(tabProfileKey)}&visitorId=${encodeURIComponent(visitorId)}&username=${encodeURIComponent(username)}`;
          const es = new EventSource(url);
          partyEventSource = es;
          es.onopen = () => {
            if (typeof partyEventCallback === 'function') {
              try {
                partyEventCallback({ type: 'stream_connected' });
              } catch {}
            }
          };
          es.onmessage = (evt) => {
            if (!evt.data) return;
            try {
              const parsed = JSON.parse(evt.data);
              if (partyEventCallback) partyEventCallback(parsed);
            } catch {
              // Ignore malformed SSE payload
            }
          };
          es.onerror = () => {
            if (partyStreamDisposed) return;
            if (es.readyState === EventSource.CLOSED && partyEventSource === es) {
              try {
                es.close();
              } catch {
                // Ignore
              }
              partyEventSource = null;
              setTimeout(() => {
                if (!partyStreamDisposed && !partyEventSource) {
                  openServerSse();
                }
              }, 1200);
            }
          };
        } catch {
          // Ignore EventSource errors
        }
      };
      openServerSse();
      return;
    }

    await cleanupStaleStaticPartyOnBoot();
    if (partyStreamDisposed) return;
    await startStaticLobbyListener();
  })();

  return () => disconnectPartyStream();
}

export function disconnectPartyStream() {
  partyStreamDisposed = true;
  partyEventCallback = null;
  if (partyEventSource) {
    try {
      partyEventSource.close();
    } catch {
      // Ignore
    }
    partyEventSource = null;
  }
  if (typeof staticLobbyUnsubscribe === 'function') {
    try {
      staticLobbyUnsubscribe();
    } catch {
      // Ignore
    }
    staticLobbyUnsubscribe = null;
  }
  clearStaticJoinedRoomTracking();
}

export async function fetchPartyRoomState(roomId) {
  const cleanRoomId = sanitizePartyTokenId(roomId);
  if (!cleanRoomId) {
    return { ok: false, status: 400, data: null };
  }
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(`/api/party/rooms/${encodeURIComponent(cleanRoomId)}`, 'GET');
    if (res.backendAvailable) return res;
  }
  try {
    const { db } = await ensureFirebase();
    const snap = await getDocFromServer(doc(db, 'partyRooms', cleanRoomId));
    if (!snap.exists()) {
      return { ok: false, status: 404, data: null };
    }
    const raw = snap.data();
    cachedActiveStaticRoomRaw = raw;
    const withBattle = normalizeStaticPartyRoom(raw, { includeBattle: true });
    const withoutBattle = normalizeStaticPartyRoom(raw, { includeBattle: false });
    return {
      ok: true,
      status: 200,
      data: {
        ok: true,
        room: withoutBattle,
        battle: withBattle?.battle || null,
      },
    };
  } catch {
    return { ok: false, status: 500, data: null };
  }
}

async function callPartyApi(url, method = 'GET', bodyObj = null) {
  const options = {
    method,
    cache: 'no-store',
    credentials: 'same-origin',
    headers: buildAuthHeaders(bodyObj ? { 'Content-Type': 'application/json' } : {}),
  };
  if (bodyObj) {
    options.body = JSON.stringify({
      ...bodyObj,
      clientId: getPartyClientId(),
      tabProfileKey: getPartyTabProfileKey(),
    });
  }
  const result = await fetchBackendJson(url, options);
  if (!result.backendAvailable) {
    return { backendAvailable: false, ok: false, status: result.status, data: null };
  }
  if (result.data && result.data.visitorKey) {
    writeStorageKey(VISITOR_WEB_KEY_STORAGE, result.data.visitorKey);
  }
  return { backendAvailable: true, ok: result.ok, status: result.status, data: result.data };
}

function buildSelfStaticMember(payload = {}) {
  return buildStaticPartyMemberRecord(
    {
      ...payload,
      clientId: getPartyClientId(),
      tabProfileKey: getPartyTabProfileKey(),
      visitorId: getOrCreateClientPresenceId(),
      isAdminVerified: Boolean(knownAdminAuthenticated || isStaticAdminClientActive()),
      lastActiveAtMs: Date.now(),
    },
    BALL_CATALOG
  );
}

async function staticLeaveRoomById(roomId, reason = 'left') {
  const cleanRoomId = sanitizePartyTokenId(roomId);
  if (!cleanRoomId) return { ok: true };
  const clientId = getPartyClientId();
  const tabProfileKey = getPartyTabProfileKey();

  if (activeStaticRoomId === cleanRoomId) {
    clearStaticJoinedRoomTracking();
  }

  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const leaveRes = applyStaticLeavePartyRoom(snap.data(), {
        clientId,
        tabProfileKey,
        reason,
      });
      if (!leaveRes.changed) return;
      tx.update(roomRef, {
        ...leaveRes.nextDoc,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    console.warn('Static party leave warning:', err?.message || err);
  }
  return { ok: true, status: 200, data: { ok: true } };
}

export async function fetchPartyRooms() {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi('/api/party/rooms', 'GET');
    if (res.backendAvailable) return res;
  }

  try {
    await cleanupStaleStaticPartyOnBoot();
    const { db } = await ensureFirebase();
    const nowMs = getSyncedNowMs();
    const snap = await getDocs(
      query(collection(db, 'partyRooms'), where('lobbyScope', '==', PARTY_LOBBY_SCOPE))
    );
    const rooms = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (
        !data ||
        data.status === 'closed' ||
        (Number(data.memberCount) || 0) <= 0 ||
        !Array.isArray(data.members) ||
        data.members.length === 0
      ) {
        return;
      }
      const room = normalizeStaticPartyRoom(data, { includeBattle: false });
      if (room && room.updatedAtMs > 0 && nowMs - room.updatedAtMs > PARTY_STALE_ROOM_WINDOW_MS) {
        return;
      }
      if (room) rooms.push(room);
    });
    rooms.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
    return { ok: true, status: 200, data: { ok: true, rooms } };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'partyRooms');
  }
}

export async function createPartyRoom(payload) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi('/api/party/rooms', 'POST', payload);
    if (res.backendAvailable) return res;
  }

  await cleanupStaleStaticPartyOnBoot();
  if (activeStaticRoomId) {
    await staticLeaveRoomById(activeStaticRoomId, 'switch_room');
  }

  const roomId = `room_${generateRandomHexId24().slice(0, 12)}`;
  const leaderMember = buildSelfStaticMember(payload);
  const rawDoc = createStaticPartyRoomDoc({
    roomId,
    roomName: payload?.roomName,
    leaderMember,
    serverAuth: FIRESTORE_SERVER_AUTH,
  });

  try {
    const { db } = await ensureFirebase();
    await setDoc(doc(db, 'partyRooms', roomId), {
      ...rawDoc,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `partyRooms/${roomId}`);
  }

  saveStaticPartySession({
    roomId,
    memberId: leaderMember.memberId,
    tabProfileKey: leaderMember.tabProfileKey,
    username: leaderMember.username,
  });
  await startStaticRoomListener(roomId, rawDoc);
  const normalized = normalizeStaticPartyRoom(rawDoc, { includeBattle: false });
  return { ok: true, status: 201, data: { ok: true, room: normalized } };
}

export async function joinPartyRoom(roomId, payload) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(`/api/party/rooms/${encodeURIComponent(roomId)}/join`, 'POST', payload);
    if (res.backendAvailable) return res;
  }

  await cleanupStaleStaticPartyOnBoot();
  const cleanRoomId = sanitizePartyTokenId(roomId);
  if (!cleanRoomId) {
    return { ok: false, status: 400, data: { ok: false, error: '部屋IDが不正です。' } };
  }

  if (activeStaticRoomId && activeStaticRoomId !== cleanRoomId) {
    await staticLeaveRoomById(activeStaticRoomId, 'switch_room');
  }

  const memberRecord = buildSelfStaticMember(payload);
  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false, status: 404, error: '指定された部屋が見つかりません。' };
      }
      const joinRes = applyStaticJoinPartyRoom(snap.data(), memberRecord);
      if (!joinRes.ok) {
        return joinRes;
      }
      if (!joinRes.alreadyJoined) {
        tx.update(roomRef, {
          ...joinRes.nextDoc,
          updatedAt: serverTimestamp(),
        });
      }
      return { ok: true, status: 200, docData: joinRes.nextDoc };
    });

    if (!txOutcome.ok) {
      return {
        ok: false,
        status: txOutcome.status || 400,
        data: { ok: false, error: txOutcome.error || '部屋に入れませんでした。' },
      };
    }

    saveStaticPartySession({
      roomId: cleanRoomId,
      memberId: memberRecord.memberId,
      tabProfileKey: memberRecord.tabProfileKey,
      username: memberRecord.username,
    });
    await startStaticRoomListener(cleanRoomId, txOutcome.docData);
    const normalized = normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: false });
    return { ok: true, status: 200, data: { ok: true, room: normalized } };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
  }
}

export async function sendPartyChatMessage(roomId, text, memberInfo = {}) {
  const cleanRoomId = sanitizePartyTokenId(roomId);
  if (!cleanRoomId) {
    return { ok: false, status: 400, data: { ok: false, error: '部屋IDが不正です。' } };
  }
  const cleanText = sanitizePartyChatMessage(text);
  if (!cleanText) {
    return { ok: false, status: 400, data: { ok: false, error: 'メッセージが空です。' } };
  }
  const backendMode = await ensurePartyBackendMode();
  if (backendMode === 'server') {
    const res = await callPartyApi(`/api/party/rooms/${encodeURIComponent(cleanRoomId)}/chat`, 'POST', {
      text: cleanText,
    });
    if (res.backendAvailable) return res;
  }

  const selfId = getPartyClientId();
  const selfMember = Array.isArray(cachedActiveStaticRoomRaw?.members)
    ? cachedActiveStaticRoomRaw.members.find((m) => m && m.memberId === selfId) || null
    : null;
  const username =
    String(selfMember?.username || memberInfo?.username || 'プレイヤー')
      .trim()
      .slice(0, 20) || 'プレイヤー';
  const isAdminVerified =
    typeof selfMember?.isAdminVerified === 'boolean'
      ? selfMember.isAdminVerified
      : Boolean(memberInfo?.isAdminVerified || knownAdminAuthenticated || isStaticAdminClientActive());
  const msgId = `msg_${generateRandomHexId24().slice(0, 12)}`;
  const createdAtMs = Date.now();

  try {
    const { db } = await ensureFirebase();
    const docPayload = {
      msgId,
      roomId: cleanRoomId,
      memberId: selfId,
      username,
      isAdminVerified,
      text: cleanText,
      createdAtMs,
      serverAuth: FIRESTORE_SERVER_AUTH,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'partyRooms', cleanRoomId, 'messages', msgId), docPayload);
    return {
      ok: true,
      status: 201,
      data: {
        ok: true,
        message: {
          msgId,
          memberId: selfId,
          username,
          isAdminVerified,
          text: cleanText,
          createdAtMs,
        },
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `partyRooms/${cleanRoomId}/messages/${msgId}`);
  }
}

export async function leavePartyRoom(roomId) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(`/api/party/rooms/${encodeURIComponent(roomId)}/leave`, 'POST', {});
    if (res.backendAvailable) return res;
  }
  return staticLeaveRoomById(roomId || activeStaticRoomId, 'left');
}

export function sendPartyUnloadLeave() {
  if (!memoryPartyClientId) return;

  if (detectedBackendMode === 'server') {
    const payload = JSON.stringify({
      clientId: memoryPartyClientId,
      tabProfileKey: getPartyTabProfileKey(),
    });
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const sent = navigator.sendBeacon(
          '/api/party/leave',
          new Blob([payload], { type: 'text/plain;charset=UTF-8' })
        );
        if (sent) return;
      }
    } catch {
      // Fallback below
    }
    try {
      fetch('/api/party/leave', {
        method: 'POST',
        keepalive: true,
        credentials: 'same-origin',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: payload,
      }).catch(() => {});
    } catch {
      // Ignore unload errors
    }
    return;
  }

  // Static mode (GitHub Pages): keep sessionStorage intact so reload boot cleanup acts as backup,
  // AND fire a keepalive Firestore REST :commit for immediate tab-close / reload exit!
  if (activeStaticRoomId && cachedActiveStaticRoomRaw && firebaseConfigInstance) {
    try {
      const commitBody = buildStaticPartyUnloadCommitBody({
        projectId: firebaseConfigInstance.projectId,
        databaseId: firebaseConfigInstance.firestoreDatabaseId || '(default)',
        roomDoc: cachedActiveStaticRoomRaw,
        clientId: memoryPartyClientId,
        tabProfileKey: getPartyTabProfileKey(),
      });
      if (commitBody) {
        const dbName = encodeURIComponent(firebaseConfigInstance.firestoreDatabaseId || '(default)');
        const projectId = encodeURIComponent(firebaseConfigInstance.projectId);
        const apiKey = encodeURIComponent(firebaseConfigInstance.apiKey || '');
        const commitUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbName}/documents:commit?key=${apiKey}`;
        fetch(commitUrl, {
          method: 'POST',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(commitBody),
        }).catch(() => {});
      }
    } catch {
      // Boot sessionStorage cleanup handles reload fallback
    }
  }
}

export async function syncPartyProfile(roomId, payload) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(
      `/api/party/rooms/${encodeURIComponent(roomId)}/sync-profile`,
      'POST',
      payload
    );
    if (res.backendAvailable) return res;
  }

  const cleanRoomId = sanitizePartyTokenId(roomId);
  if (!cleanRoomId) return { ok: false, status: 400, data: { ok: false } };
  const memberPatch = buildSelfStaticMember(payload);

  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false, status: 404, error: '部屋が見つかりません。' };
      }
      const syncRes = applyStaticSyncProfile(snap.data(), {
        clientId: memberPatch.memberId,
        memberPatch,
      });
      if (!syncRes.ok) return syncRes;
      tx.update(roomRef, {
        ...syncRes.nextDoc,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, status: 200, docData: syncRes.nextDoc };
    });
    if (!txOutcome.ok) {
      return { ok: false, status: txOutcome.status, data: { ok: false, error: txOutcome.error } };
    }
    cachedActiveStaticRoomRaw = txOutcome.docData;
    lastHandledStaticSeqByRoom.set(cleanRoomId, Number(txOutcome.docData.eventSeq) || 0);
    return {
      ok: true,
      status: 200,
      data: { ok: true, room: normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: false }) },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
  }
}

async function staticKickOrBanMember(roomId, targetMemberId, actionMode) {
  const cleanRoomId = sanitizePartyTokenId(roomId);
  if (!cleanRoomId) {
    return { ok: false, status: 400, data: { ok: false, error: '部屋IDが不正です。' } };
  }
  const actorClientId = getPartyClientId();
  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false, status: 404, error: '部屋が見つかりません。' };
      }
      const res = applyStaticKickOrBanMember(snap.data(), {
        actorClientId,
        targetMemberId,
        mode: actionMode,
      });
      if (!res.ok) return res;
      tx.update(roomRef, {
        ...res.nextDoc,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, status: 200, docData: res.nextDoc };
    });
    if (!txOutcome.ok) {
      return { ok: false, status: txOutcome.status, data: { ok: false, error: txOutcome.error } };
    }
    cachedActiveStaticRoomRaw = txOutcome.docData;
    return {
      ok: true,
      status: 200,
      data: { ok: true, room: normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: false }) },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
  }
}

export async function kickPartyMember(roomId, targetMemberId) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(
      `/api/party/rooms/${encodeURIComponent(roomId)}/kick`,
      'POST',
      { targetMemberId }
    );
    if (res.backendAvailable) return res;
  }
  return staticKickOrBanMember(roomId, targetMemberId, 'kick');
}

export async function banPartyMember(roomId, targetMemberId) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(
      `/api/party/rooms/${encodeURIComponent(roomId)}/ban`,
      'POST',
      { targetMemberId }
    );
    if (res.backendAvailable) return res;
  }
  return staticKickOrBanMember(roomId, targetMemberId, 'ban');
}

export async function startPartyBattle(roomId, mode = 'vs', wave = 1) {
  const safeMode = mode === 'endless' ? 'endless' : 'vs';
  const reqWave = Number(wave) || 1;
  const safeWave =
    safeMode === 'endless' && PARTY_ENDLESS_START_WAVES.includes(reqWave) && reqWave > 1 ? reqWave : 1;
  const backendMode = await ensurePartyBackendMode();
  if (backendMode === 'server') {
    const res = await callPartyApi(`/api/party/rooms/${encodeURIComponent(roomId)}/start`, 'POST', {
      mode: safeMode,
      wave: safeWave,
    });
    if (res.backendAvailable) return res;
  }

  const cleanRoomId = sanitizePartyTokenId(roomId);
  const actorClientId = getPartyClientId();
  const battleId = `pb_${generateRandomHexId24().slice(0, 12)}`;

  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false, status: 404, error: '部屋が見つかりません。' };
      }
      const startRes = applyStaticStartBattle(snap.data(), {
        actorClientId,
        battleId,
        catalog: BALL_CATALOG,
        mode: safeMode,
        wave: safeWave,
      });
      if (!startRes.ok) return startRes;
      tx.update(roomRef, {
        ...startRes.nextDoc,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, status: 200, docData: startRes.nextDoc, battle: startRes.battle };
    });

    if (!txOutcome.ok) {
      return { ok: false, status: txOutcome.status, data: { ok: false, error: txOutcome.error } };
    }
    cachedActiveStaticRoomRaw = txOutcome.docData;
    lastHandledStaticSeqByRoom.set(cleanRoomId, Number(txOutcome.docData.eventSeq) || 0);
    return {
      ok: true,
      status: 200,
      data: {
        ok: true,
        room: normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: false }),
        battle: txOutcome.battle,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
  }
}

export async function submitPartyWordComplete(roomId, payload) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(
      `/api/party/rooms/${encodeURIComponent(roomId)}/battle/word`,
      'POST',
      payload
    );
    if (res.backendAvailable) return res;
  }

  const cleanRoomId = sanitizePartyTokenId(roomId);
  const clientId = getPartyClientId();
  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false, status: 404, alreadyResolved: true };
      }
      const existingRaw = snap.data();
      const res = applyStaticBattleWord(existingRaw, {
        clientId,
        battleId: payload?.battleId,
        roundIndex: payload?.roundIndex,
        typingMultiplier: payload?.typingMultiplier,
        hadMistake: payload?.hadMistake,
        actionMode: payload?.actionMode === 'charge' ? 'charge' : 'attack',
      });
      if (!res.ok) return res;
      if (res.alreadyResolved) {
        return { ...res, docData: existingRaw };
      }
      tx.update(roomRef, {
        ...res.nextDoc,
        updatedAt: serverTimestamp(),
      });
      return {
        ok: true,
        status: 200,
        alreadyResolved: false,
        finished: res.finished,
        docData: res.nextDoc,
      };
    });

    if (!txOutcome.ok) {
      return { ok: false, status: txOutcome.status || 409, data: { ok: false, alreadyResolved: true } };
    }
    if (txOutcome.docData) {
      cachedActiveStaticRoomRaw = txOutcome.docData;
    }
    const normalizedRoom = txOutcome.docData
      ? normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: false })
      : null;
    const normalizedWithBattle = txOutcome.docData
      ? normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: true })
      : null;
    let roundPayload = null;
    if (!txOutcome.alreadyResolved && txOutcome.docData?.lastEvent?.type === 'party_round_resolved') {
      const ev = txOutcome.docData.lastEvent;
      lastHandledStaticSeqByRoom.set(cleanRoomId, Number(txOutcome.docData.eventSeq) || 0);
      roundPayload = {
        type: 'party_round_resolved',
        roomId: cleanRoomId,
        battleId: ev.battleId,
        roundIndex: ev.roundIndex,
        actorMemberId: ev.actorMemberId,
        actorName: ev.actorName,
        events: Array.isArray(ev.events) ? ev.events : [],
        finished: Boolean(ev.finished),
        winner: ev.winner || null,
        battle: normalizedWithBattle?.battle || null,
        room: normalizedRoom,
      };
    }
    return {
      ok: true,
      status: 200,
      data: {
        ok: true,
        alreadyResolved: Boolean(txOutcome.alreadyResolved),
        finished: Boolean(txOutcome.finished),
        room: normalizedRoom,
        battle: normalizedWithBattle?.battle || null,
        roundPayload,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
  }
}

export async function submitPartyMistake(roomId, payload) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(
      `/api/party/rooms/${encodeURIComponent(roomId)}/battle/mistake`,
      'POST',
      payload
    );
    if (res.backendAvailable) return res;
  }

  const cleanRoomId = sanitizePartyTokenId(roomId);
  const clientId = getPartyClientId();
  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: true, triggered: false };
      }
      const res = applyStaticBattleMistake(snap.data(), {
        clientId,
        battleId: payload?.battleId,
        roundIndex: payload?.roundIndex,
      });
      if (!res.ok || !res.triggered) return res;
      tx.update(roomRef, {
        ...res.nextDoc,
        updatedAt: serverTimestamp(),
      });
      return { ok: true, triggered: true, ended: Boolean(res.ended), docData: res.nextDoc };
    });

    if (txOutcome.docData) {
      cachedActiveStaticRoomRaw = txOutcome.docData;
    }
    let mistakePayload = null;
    if (txOutcome.triggered && txOutcome.docData?.lastEvent?.type === 'party_battle_mistake') {
      const ev = txOutcome.docData.lastEvent;
      lastHandledStaticSeqByRoom.set(cleanRoomId, Number(txOutcome.docData.eventSeq) || 0);
      const normalizedRoom = normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: false });
      const normalizedWithBattle = normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: true });
      mistakePayload = {
        type: 'party_battle_mistake',
        roomId: cleanRoomId,
        battleId: ev.battleId,
        roundIndex: ev.roundIndex,
        actorMemberId: ev.actorMemberId,
        actorName: ev.actorName,
        events: Array.isArray(ev.events) ? ev.events : [],
        ended: Boolean(ev.ended),
        winner: ev.winner || null,
        battle: normalizedWithBattle?.battle || null,
        room: normalizedRoom,
      };
    }
    return {
      ok: true,
      status: 200,
      data: {
        ok: true,
        triggered: Boolean(txOutcome.triggered),
        ended: Boolean(txOutcome.ended),
        mistakePayload,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
  }
}

export async function submitPartySelfDestruct(roomId, payload) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(
      `/api/party/rooms/${encodeURIComponent(roomId)}/battle/self-destruct`,
      'POST',
      payload
    );
    if (res.backendAvailable) return res;
  }

  const cleanRoomId = sanitizePartyTokenId(roomId);
  const clientId = getPartyClientId();
  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false, status: 404, error: '部屋が見つかりません。' };
      }
      const existingRaw = snap.data();
      const res = applyStaticBattleSelfDestruct(existingRaw, {
        clientId,
        battleId: payload?.battleId,
        roundIndex: payload?.roundIndex,
      });
      if (!res.ok) return res;
      if (res.alreadyResolved) {
        return { ...res, docData: existingRaw };
      }
      tx.update(roomRef, {
        ...res.nextDoc,
        updatedAt: serverTimestamp(),
      });
      return {
        ok: true,
        status: 200,
        alreadyResolved: false,
        ended: Boolean(res.ended),
        docData: res.nextDoc,
      };
    });

    if (!txOutcome.ok) {
      return {
        ok: false,
        status: txOutcome.status || 400,
        data: { ok: false, error: txOutcome.error || '自滅できません。' },
      };
    }
    if (txOutcome.docData) {
      cachedActiveStaticRoomRaw = txOutcome.docData;
    }
    const normalizedRoom = txOutcome.docData
      ? normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: false })
      : null;
    const normalizedWithBattle = txOutcome.docData
      ? normalizeStaticPartyRoom(txOutcome.docData, { includeBattle: true })
      : null;
    let selfDestructPayload = null;
    if (!txOutcome.alreadyResolved && txOutcome.docData?.lastEvent?.type === 'party_self_destruct') {
      const ev = txOutcome.docData.lastEvent;
      lastHandledStaticSeqByRoom.set(cleanRoomId, Number(txOutcome.docData.eventSeq) || 0);
      selfDestructPayload = {
        type: 'party_self_destruct',
        roomId: cleanRoomId,
        battleId: ev.battleId,
        roundIndex: ev.roundIndex,
        actorMemberId: ev.actorMemberId,
        actorName: ev.actorName,
        events: Array.isArray(ev.events) ? ev.events : [],
        ended: Boolean(ev.ended),
        winner: ev.winner || null,
        battle: normalizedWithBattle?.battle || null,
        room: normalizedRoom,
      };
    }
    return {
      ok: true,
      status: 200,
      data: {
        ok: true,
        alreadyResolved: Boolean(txOutcome.alreadyResolved),
        ended: Boolean(txOutcome.ended),
        room: normalizedRoom,
        battle: normalizedWithBattle?.battle || null,
        selfDestructPayload,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
    return { ok: false, status: 500, data: { ok: false, error: '通信エラーが発生しました。' } };
  }
}

function applyStaticBattleClockAlarm(rawDoc, { clientId, battleId }) {
  if (!rawDoc || !rawDoc.battle || rawDoc.battle.status !== 'active') {
    return { ok: true, alreadyResolved: true };
  }
  const battle = rawDoc.battle;
  if (battleId && battle.battleId !== battleId) {
    return { ok: true, alreadyResolved: true, battle };
  }
  const frontUnit = findPartyTypingOwnerUnit(battle.playerTeam);
  if (frontUnit && frontUnit.ownerMemberId && frontUnit.ownerMemberId !== clientId) {
    return {
      ok: false,
      status: 403,
      error: `現在は${frontUnit.ownerName || '先頭メンバー'}さんのボールのターンです。`,
    };
  }
  const enemyFront = Array.isArray(battle.enemyTeam) ? battle.enemyTeam.find((u) => u && !u.dead) : null;
  if (enemyFront) {
    enemyFront.stunTurns = Math.max(Number(enemyFront.stunTurns) || 0, 1);
    enemyFront.atkDebuffTurns = Math.max(Number(enemyFront.atkDebuffTurns) || 0, 2);
    enemyFront.atkMultiplier = Math.min(Number(enemyFront.atkMultiplier) || 1, 0.6);
  }
  return { ok: true, battle };
}

export async function submitPartyClockAlarm(roomId, payload) {
  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(
      `/api/party/rooms/${encodeURIComponent(roomId)}/battle/clock-alarm`,
      'POST',
      payload
    );
    if (res.backendAvailable) return res;
  }

  const cleanRoomId = sanitizePartyTokenId(roomId);
  const clientId = getPartyClientId();
  try {
    const { db } = await ensureFirebase();
    const roomRef = doc(db, 'partyRooms', cleanRoomId);
    const txOutcome = await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        return { ok: false, error: '部屋が存在しません。' };
      }
      const res = applyStaticBattleClockAlarm(snap.data(), {
        clientId,
        battleId: payload?.battleId,
      });
      if (!res.ok) return res;
      tx.update(roomRef, {
        battle: res.battle,
        eventSeq: (Number(snap.data().eventSeq) || 0) + 1,
        lastEvent: {
          type: 'party_clock_alarm',
          battleId: payload?.battleId,
          actorMemberId: clientId,
          createdAtMs: Date.now(),
        },
      });
      return res;
    });
    return {
      ok: Boolean(txOutcome.ok),
      data: txOutcome,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `partyRooms/${cleanRoomId}`);
    return { ok: false, error: '通信エラーが発生しました。' };
  }
}

export async function sendPartyInvite({
  roomId,
  roomName,
  targetVisitorId,
  targetName,
  inviterName,
} = {}) {
  const cleanRoomId = sanitizePartyTokenId(roomId);
  const cleanTargetVisitorId = sanitizePartyTokenId(targetVisitorId);
  const inviterVisitorId = getOrCreateClientPresenceId();
  if (!cleanRoomId || !cleanTargetVisitorId) {
    return { ok: false, status: 400, data: { ok: false, error: '招待先の情報が不正です。' } };
  }
  if (cleanTargetVisitorId === inviterVisitorId) {
    return { ok: false, status: 400, data: { ok: false, error: '自分自身は招待できません。' } };
  }

  const cleanRoomName =
    (typeof roomName === 'string' && roomName.trim().slice(0, PARTY_ROOM_NAME_MAX)) || 'パーティー部屋';
  const cleanTargetName = sanitizePresenceUsername(targetName);
  const cleanInviterName = sanitizePresenceUsername(inviterName);

  const mode = await ensurePartyBackendMode();
  if (mode === 'server') {
    const res = await callPartyApi(`/api/party/rooms/${encodeURIComponent(cleanRoomId)}/invite`, 'POST', {
      visitorId: inviterVisitorId,
      targetVisitorId: cleanTargetVisitorId,
      targetName: cleanTargetName,
      inviterName: cleanInviterName,
      roomName: cleanRoomName,
    });
    if (res.backendAvailable) {
      if (!res.ok || res.data?.firestoreSynced) {
        return res;
      }
    }
  }

  const inviteId = `inv_${generateRandomHexId24().slice(0, 12)}`;
  try {
    const { db } = await ensureFirebase();
    await setDoc(doc(db, 'partyInvites', inviteId), {
      inviteId,
      roomId: cleanRoomId,
      roomName: cleanRoomName,
      inviterVisitorId,
      inviterName: cleanInviterName,
      targetVisitorId: cleanTargetVisitorId,
      targetName: cleanTargetName,
      status: 'pending',
      inviteScope: PARTY_INVITE_SCOPE,
      serverAuth: FIRESTORE_SERVER_AUTH,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ok: true,
      status: 201,
      data: {
        ok: true,
        invite: normalizePartyInviteDoc(inviteId, {
          inviteId,
          roomId: cleanRoomId,
          roomName: cleanRoomName,
          inviterVisitorId,
          inviterName: cleanInviterName,
          targetVisitorId: cleanTargetVisitorId,
          targetName: cleanTargetName,
          status: 'pending',
          createdAtMs: getSyncedNowMs(),
        }),
      },
    };
  } catch (error) {
    console.warn('Direct party invite create failed:', error?.message || error);
    return {
      ok: false,
      status: 500,
      data: { ok: false, error: '招待の送信に失敗しました。' },
    };
  }
}

export async function subscribePartyInvites(targetVisitorId, onInvites, onError) {
  const cleanTargetId = sanitizePartyTokenId(targetVisitorId) || getOrCreateClientPresenceId();
  if (!cleanTargetId) {
    return () => {};
  }
  await ensureBackendModeProbed();
  if (detectedBackendMode === 'server') {
    // Party invites on server mode are delivered via SSE/WebSocket without burning Firestore quota
    return () => {};
  }
  try {
    const { db } = await ensureFirebase();
    const invitesQuery = query(
      collection(db, 'partyInvites'),
      where('inviteScope', '==', PARTY_INVITE_SCOPE),
      where('targetVisitorId', '==', cleanTargetId),
      where('status', '==', 'pending'),
      limit(20)
    );
    return onSnapshot(
      invitesQuery,
      (snapshot) => {
        const nowMs = getSyncedNowMs();
        const invites = [];
        snapshot.forEach((docSnap) => {
          const normalized = normalizePartyInviteDoc(docSnap.id, docSnap.data());
          if (!normalized.inviteId || !normalized.roomId) return;
          if (normalized.status !== 'pending') return;
          if (normalized.createdAtMs > 0 && nowMs - normalized.createdAtMs > PARTY_INVITE_TTL_MS) {
            return;
          }
          invites.push(normalized);
        });
        invites.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
        if (typeof onInvites === 'function') {
          onInvites(invites);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'partyInvites');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    if (onError) onError(err);
    return () => {};
  }
}

export async function respondPartyInvite(inviteId, nextStatus = 'declined') {
  const cleanInviteId = sanitizePartyTokenId(inviteId);
  const safeStatus = nextStatus === 'accepted' ? 'accepted' : 'declined';
  if (!cleanInviteId) return { ok: false };
  try {
    const { db } = await ensureFirebase();
    await updateDoc(doc(db, 'partyInvites', cleanInviteId), {
      status: safeStatus,
      updatedAt: serverTimestamp(),
    });
    return { ok: true };
  } catch (err) {
    console.warn('Respond party invite warning:', err?.message || err);
    return { ok: false };
  }
}

// =========================================================================
// Endless Mode Weekly Leaderboard & Score Submission (Resets Saturday JST)
// =========================================================================
function readCachedEndlessScores() {
  try {
    const raw = readStorageKey(ENDLESS_CACHE_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeEndlessScoreDoc(item?.id, item))
      .filter((e) => e.weekId && e.visitorId && e.boardScope !== 'deleted_endless');
  } catch {
    return [];
  }
}

function writeCachedEndlessScores(entries) {
  if (!Array.isArray(entries)) return;
  try {
    const clean = entries
      .filter((e) => e && e.boardScope !== 'deleted_endless')
      .slice(0, 120);
    writeStorageKey(ENDLESS_CACHE_STORAGE, JSON.stringify(clean));
  } catch {
    // Ignore storage write errors
  }
}

function upsertCachedEndlessScore(entry) {
  if (!entry || !entry.weekId || !entry.visitorId) return;
  const cached = readCachedEndlessScores();
  const id = entry.id || `${entry.weekId}_${entry.visitorId}`;
  const normalized = normalizeEndlessScoreDoc(id, { ...entry, id });
  const idx = cached.findIndex((item) => item.id === id || (item.weekId === normalized.weekId && item.visitorId === normalized.visitorId));
  if (idx >= 0) {
    if (normalized.bestWave >= cached[idx].bestWave) {
      cached[idx] = normalized;
    }
  } else {
    cached.push(normalized);
  }
  writeCachedEndlessScores(cached);
}

function removeFromCachedEndlessScores(scoreId) {
  if (!scoreId) return;
  const cached = readCachedEndlessScores().filter((item) => item.id !== scoreId && `${item.weekId}_${item.visitorId}` !== scoreId);
  writeCachedEndlessScores(cached);
}

export async function submitEndlessScore({ weekId, bestWave, username, visitorId } = {}) {
  const safeWave = Math.floor(Number(bestWave) || 0);
  if (safeWave < 1 || safeWave > 10000) return { ok: false };
  const cleanWeekId =
    typeof weekId === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(weekId)
      ? weekId
      : getJstSaturdayWeekKey(getSyncedNowMs());
  const cleanVisitorId =
    sanitizePartyTokenId(visitorId) || getOrCreateClientPresenceId();
  const cleanName = sanitizePresenceUsername(username);
  const scoreId = `${cleanWeekId}_${cleanVisitorId}`;

  upsertCachedEndlessScore({
    id: scoreId,
    weekId: cleanWeekId,
    visitorId: cleanVisitorId,
    username: cleanName,
    bestWave: safeWave,
    boardScope: ENDLESS_BOARD_SCOPE,
    updatedAtMs: getSyncedNowMs(),
  });

  let serverHandledFirestore = false;
  let serverResult = null;
  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/endless/score', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({
        weekId: cleanWeekId,
        bestWave: safeWave,
        username: cleanName,
        visitorId: cleanVisitorId,
      }),
    });
    if (res.backendAvailable && res.ok && res.data) {
      serverResult = res.data;
      if (res.data.serverNowMs) {
        updateServerClockOffset(res.data.serverNowMs);
      }
      serverHandledFirestore = Boolean(res.data.firestoreSynced);
      return res.data;
    }
  }

  try {
    const { db } = await ensureFirebase();
    const scoreRef = doc(db, 'endlessScores', scoreId);
    const txRes = await runTransaction(db, async (tx) => {
      const snap = await tx.get(scoreRef);
      if (!snap.exists()) {
        tx.set(scoreRef, {
          weekId: cleanWeekId,
          visitorId: cleanVisitorId,
          username: cleanName,
          bestWave: safeWave,
          boardScope: ENDLESS_BOARD_SCOPE,
          serverAuth: FIRESTORE_SERVER_AUTH,
          updatedAt: serverTimestamp(),
        });
        return { updated: true, bestWave: safeWave };
      }
      const existing = snap.data() || {};
      if (existing.boardScope === 'deleted_endless') {
        return { updated: false, bestWave: Math.max(0, Math.floor(Number(existing.bestWave) || 0)), blockedByModeration: true };
      }
      const existingBest = Math.max(0, Math.floor(Number(existing.bestWave) || 0));
      if (safeWave <= existingBest) {
        return { updated: false, bestWave: existingBest };
      }
      tx.update(scoreRef, {
        username: cleanName,
        bestWave: safeWave,
        updatedAt: serverTimestamp(),
      });
      return { updated: true, bestWave: safeWave };
    });
    return { ok: true, firestoreSynced: true, ...txRes };
  } catch (err) {
    console.warn('Endless score direct Firestore write skipped:', err?.message || err);
    return serverResult || { ok: false };
  }
}

export async function removeEndlessLeaderboardEntry({ scoreId = '', weekId = '', visitorId = '', deletedByAdminId = '' } = {}) {
  const cleanWeekId = typeof weekId === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(weekId.trim()) ? weekId.trim() : '';
  const cleanVisitorId = sanitizeCommandTokenId(visitorId);
  const resolvedScoreId =
    scoreId && /^[0-9]{4}-[0-9]{2}-[0-9]{2}_[a-zA-Z0-9_\-]+$/.test(String(scoreId).trim())
      ? String(scoreId).trim()
      : cleanWeekId && cleanVisitorId
        ? `${cleanWeekId}_${cleanVisitorId}`
        : '';

  if (!resolvedScoreId) {
    throw new Error('削除対象のリーダーボード記録IDが不正です。');
  }

  const adminId = sanitizeCommandTokenId(deletedByAdminId) || getAdminCommandActorId();
  let serverOk = false;
  let serverSynced = false;

  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/endless/remove', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({
        scoreId: resolvedScoreId,
        weekId: cleanWeekId,
        visitorId: cleanVisitorId,
      }),
    });
    if (res.backendAvailable) {
      const data = res.data || {};
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'リーダーボード記録の削除に失敗しました。');
      }
      serverOk = true;
      serverSynced = Boolean(data.firestoreSynced);
    }
  }

  if (!serverOk) {
    if (!adminId) {
      throw new Error('管理者IDが確認できませんでした。');
    }
    const { db } = await ensureFirebase();
    await syncStaticAdminToFirestore(adminId, knownPresenceUsernameFallback(), true);
    await updateDoc(doc(db, 'endlessScores', resolvedScoreId), {
      boardScope: 'deleted_endless',
      deletedByAdminId: adminId,
      updatedAt: serverTimestamp(),
    });
  } else if (!serverSynced) {
    try {
      const { db } = await ensureFirebase();
      if (adminId) {
        await syncStaticAdminToFirestore(adminId, knownPresenceUsernameFallback(), true);
        await updateDoc(doc(db, 'endlessScores', resolvedScoreId), {
          boardScope: 'deleted_endless',
          deletedByAdminId: adminId,
          updatedAt: serverTimestamp(),
        });
      }
    } catch {
      // Server deletion already succeeded
    }
  }

  removeFromCachedEndlessScores(resolvedScoreId);
  return { ok: true, scoreId: resolvedScoreId };
}

export async function fetchAllEndlessScores() {
  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/endless/leaderboard', {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(),
    });
    if (res.backendAvailable && res.ok && res.data && Array.isArray(res.data.entries)) {
      if (res.data.serverNowMs) {
        updateServerClockOffset(res.data.serverNowMs);
      }
      const cleaned = res.data.entries.filter((e) => e && e.boardScope !== 'deleted_endless');
      writeCachedEndlessScores(cleaned);
      return cleaned;
    }
  }

  try {
    const { db } = await ensureFirebase();
    const q = query(
      collection(db, 'endlessScores'),
      where('boardScope', '==', ENDLESS_BOARD_SCOPE),
      limit(100)
    );
    const snap = await getDocs(q);
    const entries = [];
    snap.forEach((docSnap) => {
      const normalized = normalizeEndlessScoreDoc(docSnap.id, docSnap.data());
      if (normalized.boardScope !== 'deleted_endless') {
        entries.push(normalized);
      }
    });
    writeCachedEndlessScores(entries);
    return entries;
  } catch (err) {
    console.warn('Failed to fetch endless scores, falling back to cache:', err?.message || err);
    return readCachedEndlessScores();
  }
}

export async function subscribeEndlessLeaderboard(onEntries, onError) {
  try {
    const { db } = await ensureFirebase();
    const scoresQuery = query(
      collection(db, 'endlessScores'),
      where('boardScope', '==', ENDLESS_BOARD_SCOPE),
      limit(100)
    );
    return onSnapshot(
      scoresQuery,
      (snapshot) => {
        const entries = [];
        snapshot.forEach((docSnap) => {
          const normalized = normalizeEndlessScoreDoc(docSnap.id, docSnap.data());
          if (normalized.boardScope !== 'deleted_endless') {
            entries.push(normalized);
          }
        });
        writeCachedEndlessScores(entries);
        onEntries(entries);
      },
      (error) => {
        const cached = readCachedEndlessScores();
        if (cached.length > 0 && typeof onEntries === 'function') {
          onEntries(cached);
        }
        try {
          handleFirestoreError(error, OperationType.LIST, 'endlessScores');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    const cached = readCachedEndlessScores();
    if (cached.length > 0 && typeof onEntries === 'function') {
      onEntries(cached);
    }
    if (onError) onError(err);
    return () => {};
  }
}

// =========================================================================
// Hourly Global Raid Boss & Damage Ranking (Dual Mode: Express + Firestore)
// =========================================================================
export async function fetchRaidHourState({ hourKey = '', visitorId = '' } = {}) {
  const cleanHourKey = isValidRaidHourKey(hourKey) ? hourKey.trim() : getJstRaidHourKey(getSyncedNowMs());
  const cleanVisitorId = sanitizeRaidTokenId(visitorId) || getOrCreateClientPresenceId();

  if (detectedBackendMode !== 'static') {
    const params = new URLSearchParams();
    params.set('hourKey', cleanHourKey);
    if (cleanVisitorId) params.set('visitorId', cleanVisitorId);
    const res = await fetchBackendJson(`/api/raid/state?${params.toString()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(),
    });
    if (res.backendAvailable && res.ok && res.data) {
      if (res.data.serverNowMs) {
        updateServerClockOffset(res.data.serverNowMs);
      }
      return res.data;
    }
  }

  try {
    const { db } = await ensureFirebase();
    const [bossSnap, entryDocsSnap] = await Promise.all([
      getDocFromServer(doc(db, 'raidBosses', cleanHourKey)).catch(() => null),
      getDocs(
        query(
          collection(db, 'raidEntries'),
          where('raidScope', '==', RAID_ENTRY_SCOPE),
          limit(200)
        )
      ),
    ]);

    const allBossDocsSnap = await getDocs(
      query(collection(db, 'raidBosses'), where('raidScope', '==', RAID_SCOPE), limit(50))
    ).catch(() => null);

    const bossesMap = {};
    if (allBossDocsSnap) {
      allBossDocsSnap.forEach((d) => {
        const norm = normalizeRaidBossDoc(d.id, d.data());
        bossesMap[norm.hourKey] = norm;
      });
    }
    if (bossSnap && bossSnap.exists()) {
      const norm = normalizeRaidBossDoc(bossSnap.id, bossSnap.data());
      bossesMap[norm.hourKey] = norm;
    }

    const allEntries = [];
    entryDocsSnap.forEach((d) => {
      allEntries.push(normalizeRaidEntryDoc(d.id, d.data()));
    });

    const boss = bossesMap[cleanHourKey] || createDefaultRaidBossState(cleanHourKey);
    const hourEntries = allEntries.filter((e) => e.hourKey === cleanHourKey);
    const leaderboard = rankRaidLeaderboard(hourEntries, RAID_TOP_RANK_LIMIT);
    const fullRanked = rankRaidLeaderboard(hourEntries, Math.max(RAID_TOP_RANK_LIMIT, hourEntries.length));
    const myEntry = cleanVisitorId ? fullRanked.find((e) => e.visitorId === cleanVisitorId) || null : null;
    const unclaimedRewards = computeUnclaimedRaidRewards(
      bossesMap,
      allEntries,
      cleanVisitorId,
      getJstRaidHourKey(getSyncedNowMs())
    );

    return {
      ok: true,
      serverNowMs: getSyncedNowMs(),
      currentHourKey: getJstRaidHourKey(getSyncedNowMs()),
      hourKey: cleanHourKey,
      boss,
      leaderboard,
      myEntry,
      unclaimedRewards,
    };
  } catch (err) {
    console.warn('Failed to fetch raid state:', err?.message || err);
    return {
      ok: false,
      currentHourKey: cleanHourKey,
      hourKey: cleanHourKey,
      boss: createDefaultRaidBossState(cleanHourKey),
      leaderboard: [],
      myEntry: null,
      unclaimedRewards: [],
    };
  }
}

export async function subscribeRaidHour({ hourKey = '', visitorId = '' } = {}, onState, onError) {
  const cleanHourKey = isValidRaidHourKey(hourKey) ? hourKey.trim() : getJstRaidHourKey(getSyncedNowMs());
  const cleanVisitorId = sanitizeRaidTokenId(visitorId) || getOrCreateClientPresenceId();

  let latestBoss = createDefaultRaidBossState(cleanHourKey);
  let latestEntries = [];
  let unsubBoss = () => {};
  let unsubEntries = () => {};
  let pollTimer = null;
  let stopped = false;

  const emit = () => {
    if (stopped || typeof onState !== 'function') return;
    const hourEntries = latestEntries.filter((e) => e && e.hourKey === cleanHourKey);
    const leaderboard = rankRaidLeaderboard(hourEntries, RAID_TOP_RANK_LIMIT);
    const fullRanked = rankRaidLeaderboard(hourEntries, Math.max(RAID_TOP_RANK_LIMIT, hourEntries.length));
    const myEntry = cleanVisitorId ? fullRanked.find((e) => e.visitorId === cleanVisitorId) || null : null;
    onState({
      hourKey: cleanHourKey,
      boss: latestBoss,
      leaderboard,
      myEntry,
    });
  };

  if (detectedBackendMode === 'server') {
    const refresh = async () => {
      if (stopped) return;
      const state = await fetchRaidHourState({ hourKey: cleanHourKey, visitorId: cleanVisitorId });
      if (!stopped && state && state.boss) {
        latestBoss = state.boss;
        if (typeof onState === 'function') {
          onState({
            hourKey: cleanHourKey,
            boss: state.boss,
            leaderboard: Array.isArray(state.leaderboard) ? state.leaderboard : [],
            myEntry: state.myEntry || null,
            unclaimedRewards: Array.isArray(state.unclaimedRewards) ? state.unclaimedRewards : [],
          });
        }
      }
    };
    connectWsClient();
    refresh();
    const unsubWs = onWsEvent('raid_update', (msg) => {
      if (stopped || !msg || msg.hourKey !== cleanHourKey || !msg.boss) return;
      latestBoss = msg.boss;
      const lb = Array.isArray(msg.leaderboard) ? msg.leaderboard : [];
      const myEntry = cleanVisitorId ? lb.find((e) => e.visitorId === cleanVisitorId) || null : null;
      if (typeof onState === 'function') {
        onState({
          hourKey: cleanHourKey,
          boss: msg.boss,
          leaderboard: lb,
          myEntry,
        });
      }
    });
    const unsubOpen = onWsEvent('ws_open', () => {
      refresh();
    });
    pollTimer = setInterval(() => {
      if (!stopped && !isWsConnected()) refresh();
    }, 15000);
    return () => {
      stopped = true;
      if (pollTimer) clearInterval(pollTimer);
      try { unsubWs(); } catch {}
      try { unsubOpen(); } catch {}
    };
  }

  try {
    const { db } = await ensureFirebase();
    unsubBoss = onSnapshot(
      doc(db, 'raidBosses', cleanHourKey),
      (snap) => {
        latestBoss = snap.exists()
          ? normalizeRaidBossDoc(snap.id, snap.data())
          : createDefaultRaidBossState(cleanHourKey);
        emit();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, `raidBosses/${cleanHourKey}`);
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );

    const entriesQuery = query(
      collection(db, 'raidEntries'),
      where('raidScope', '==', RAID_ENTRY_SCOPE),
      limit(200)
    );
    unsubEntries = onSnapshot(
      entriesQuery,
      (snapshot) => {
        const nextEntries = [];
        snapshot.forEach((docSnap) => {
          nextEntries.push(normalizeRaidEntryDoc(docSnap.id, docSnap.data()));
        });
        latestEntries = nextEntries;
        emit();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'raidEntries');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    if (onError) onError(err);
  }

  return () => {
    stopped = true;
    try { unsubBoss(); } catch {}
    try { unsubEntries(); } catch {}
    if (pollTimer) clearInterval(pollTimer);
  };
}

export async function fetchUnclaimedRaidRewards(visitorId = '') {
  const cleanVisitorId = sanitizeRaidTokenId(visitorId) || getOrCreateClientPresenceId();
  const state = await fetchRaidHourState({
    hourKey: getJstRaidHourKey(getSyncedNowMs()),
    visitorId: cleanVisitorId,
  });
  return Array.isArray(state?.unclaimedRewards) ? state.unclaimedRewards : [];
}

export async function submitRaidBossDamage({ hourKey = '', damageDelta = 0, username = '', visitorId = '', isAdminVerified = false } = {}) {
  const safeDelta = Math.floor(Number(damageDelta) || 0);
  if (safeDelta < 1) {
    return { ok: true, dealt: 0, alreadyCleared: false };
  }
  const cleanHourKey = isValidRaidHourKey(hourKey) ? hourKey.trim() : getJstRaidHourKey(getSyncedNowMs());
  const cleanVisitorId = sanitizeRaidTokenId(visitorId) || getOrCreateClientPresenceId();
  const cleanName = sanitizePresenceUsername(username);
  const entryId = `${cleanHourKey}_${cleanVisitorId}`;

  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/raid/damage', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({
        hourKey: cleanHourKey,
        damageDelta: safeDelta,
        username: cleanName,
        visitorId: cleanVisitorId,
      }),
    });
    if (res.backendAvailable && res.data) {
      if (res.data.serverNowMs) {
        updateServerClockOffset(res.data.serverNowMs);
      }
      if (res.ok && res.data.ok) {
        return res.data;
      }
      if (res.data.hourRotated) {
        return res.data;
      }
    }
  }

  try {
    const { db } = await ensureFirebase();
    const bossRef = doc(db, 'raidBosses', cleanHourKey);
    const entryRef = doc(db, 'raidEntries', entryId);

    const txOutcome = await runTransaction(db, async (tx) => {
      const [bossSnap, entrySnap] = await Promise.all([tx.get(bossRef), tx.get(entryRef)]);
      const currentBoss = bossSnap.exists()
        ? normalizeRaidBossDoc(cleanHourKey, bossSnap.data())
        : createDefaultRaidBossState(cleanHourKey);
      const currentEntry = entrySnap.exists()
        ? normalizeRaidEntryDoc(entryId, entrySnap.data())
        : null;

      if (currentBoss.status === 'cleared' || currentBoss.hp <= 0) {
        return {
          ok: true,
          alreadyCleared: true,
          dealt: 0,
          boss: currentBoss,
          myEntry: currentEntry,
        };
      }

      const actualDealt = Math.max(0, Math.min(currentBoss.hp, safeDelta));
      const nextHp = Math.max(0, currentBoss.hp - actualDealt);
      const nextStatus = nextHp <= 0 ? 'cleared' : 'active';
      const nextClearedAtMs = nextStatus === 'cleared' ? (currentBoss.clearedAtMs || getSyncedNowMs()) : 0;
      const nextTotalDamage = RAID_BOSS_MAX_HP - nextHp;
      const nextEntryDamage = Math.min(RAID_BOSS_MAX_HP, (currentEntry?.damage || 0) + actualDealt);

      if (!bossSnap.exists()) {
        tx.set(bossRef, {
          hourKey: cleanHourKey,
          bossId: RAID_BOSS_ID,
          maxHp: RAID_BOSS_MAX_HP,
          hp: nextHp,
          status: nextStatus,
          totalDamageDealt: nextTotalDamage,
          clearedAtMs: nextClearedAtMs,
          raidScope: RAID_SCOPE,
          serverAuth: FIRESTORE_SERVER_AUTH,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(bossRef, {
          hp: nextHp,
          status: nextStatus,
          totalDamageDealt: nextTotalDamage,
          clearedAtMs: nextClearedAtMs,
          updatedAt: serverTimestamp(),
        });
      }

      if (!entrySnap.exists()) {
        tx.set(entryRef, {
          entryId,
          hourKey: cleanHourKey,
          visitorId: cleanVisitorId,
          username: cleanName,
          isAdminVerified: Boolean(isAdminVerified && knownAdminAuthenticated),
          damage: nextEntryDamage,
          claimed: false,
          raidScope: RAID_ENTRY_SCOPE,
          serverAuth: FIRESTORE_SERVER_AUTH,
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(entryRef, {
          username: cleanName,
          isAdminVerified: Boolean(currentEntry?.isAdminVerified || (isAdminVerified && knownAdminAuthenticated)),
          damage: nextEntryDamage,
          updatedAt: serverTimestamp(),
        });
      }

      return {
        ok: true,
        alreadyCleared: false,
        dealt: actualDealt,
        boss: {
          ...currentBoss,
          hp: nextHp,
          status: nextStatus,
          totalDamageDealt: nextTotalDamage,
          clearedAtMs: nextClearedAtMs,
        },
        myEntry: {
          id: entryId,
          entryId,
          hourKey: cleanHourKey,
          visitorId: cleanVisitorId,
          username: cleanName,
          damage: nextEntryDamage,
          claimed: Boolean(currentEntry?.claimed),
        },
      };
    });

    return { ...txOutcome, firestoreSynced: true };
  } catch (error) {
    console.warn('Direct Firestore raid damage write failed:', error?.message || error);
    return { ok: false, dealt: 0, error: error?.message || 'レイド通信に失敗しました。' };
  }
}

export async function claimRaidHourReward({ hourKey = '', visitorId = '' } = {}) {
  const cleanHourKey = isValidRaidHourKey(hourKey) ? hourKey.trim() : '';
  const cleanVisitorId = sanitizeRaidTokenId(visitorId) || getOrCreateClientPresenceId();
  if (!cleanHourKey || !cleanVisitorId) {
    throw new Error('受け取り対象が不正です。');
  }

  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/raid/claim', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({ hourKey: cleanHourKey, visitorId: cleanVisitorId }),
    });
    if (res.backendAvailable && res.ok && res.data && res.data.ok) {
      return res.data;
    }
    if (res.backendAvailable && !res.ok) {
      throw new Error(res.data?.error || '報酬の受け取りに失敗しました。');
    }
  }

  const entryId = `${cleanHourKey}_${cleanVisitorId}`;
  const state = await fetchRaidHourState({ hourKey: cleanHourKey, visitorId: cleanVisitorId });
  const boss = state?.boss;
  if (!boss || (boss.status !== 'cleared' && boss.hp > 0)) {
    throw new Error('まだボスが討伐されていません。');
  }
  const ranked = Array.isArray(state?.leaderboard) ? state.leaderboard : [];
  const mine = ranked.find((r) => r.visitorId === cleanVisitorId);
  if (!mine || mine.claimed) {
    throw new Error(mine?.claimed ? 'すでに報酬を受け取り済みです。' : 'Top 10入賞対象外です。');
  }

  const { db } = await ensureFirebase();
  await updateDoc(doc(db, 'raidEntries', entryId), {
    claimed: true,
    updatedAt: serverTimestamp(),
  });

  return {
    ok: true,
    hourKey: cleanHourKey,
    entryId,
    rank: mine.rank,
    cratesCount: mine.rewardCrates,
    firestoreSynced: true,
  };
}

// =========================================================================
// News Announcements & Emoji Reactions (Web localStorage + Express/WS + Firestore)
// =========================================================================
const WEB_NEWS_POSTS_KEY = 'ball_typing_web_news_posts_v1';
const WEB_NEWS_REACTIONS_KEY = 'ball_typing_web_news_reactions_v1';

function readWebNewsPosts() {
  try {
    const raw = localStorage.getItem(WEB_NEWS_POSTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((p) => p && p.postId && !p.deleted) : [];
  } catch {
    return [];
  }
}

function writeWebNewsPosts(posts) {
  try {
    const clean = (Array.isArray(posts) ? posts : []).filter((p) => p && p.postId && !p.deleted).slice(0, 100);
    localStorage.setItem(WEB_NEWS_POSTS_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
}

function readWebNewsReactions() {
  try {
    const raw = localStorage.getItem(WEB_NEWS_REACTIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeWebNewsReactions(map) {
  try {
    localStorage.setItem(WEB_NEWS_REACTIONS_KEY, JSON.stringify(map && typeof map === 'object' ? map : {}));
  } catch {
    // Ignore
  }
}

function mergeNewsPostsWithWebLocal(remotePosts = [], cleanVisitorId = '', remoteSummary = {}) {
  const byId = new Map();
  for (const p of Array.isArray(remotePosts) ? remotePosts : []) {
    if (p && p.postId && !p.deleted) byId.set(p.postId, p);
  }
  const webPosts = readWebNewsPosts();
  for (const wp of webPosts) {
    if (wp && wp.postId && !wp.deleted && !byId.has(wp.postId)) {
      byId.set(wp.postId, wp);
    }
  }
  const sorted = sortNewsPostsDesc(Array.from(byId.values()));
  const summary = { ...(remoteSummary && typeof remoteSummary === 'object' ? remoteSummary : {}) };
  const webReacts = readWebNewsReactions();
  for (const post of sorted) {
    if (!summary[post.postId]) {
      const localList = Object.values(webReacts).filter((r) => r && r.postId === post.postId);
      const agg = aggregateNewsReactionsForPosts([post], localList, cleanVisitorId);
      summary[post.postId] = agg[post.postId];
    }
  }
  return { posts: sorted, reactionSummary: summary };
}

export async function fetchNewsFeed(visitorId = '') {
  const cleanVisitorId = sanitizeNewsTokenId(visitorId) || getOrCreateClientPresenceId();

  if (detectedBackendMode !== 'static') {
    const params = new URLSearchParams();
    if (cleanVisitorId) params.set('visitorId', cleanVisitorId);
    const res = await fetchBackendJson(`/api/news?${params.toString()}`, {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(),
    });
    if (res.backendAvailable && res.ok && res.data && Array.isArray(res.data.posts)) {
      const merged = mergeNewsPostsWithWebLocal(res.data.posts, cleanVisitorId, res.data.reactionSummary);
      return {
        ...res.data,
        posts: merged.posts,
        reactionSummary: merged.reactionSummary,
      };
    }
  }

  try {
    const { db } = await ensureFirebase();
    const [postsSnap, reactionsSnap] = await Promise.all([
      getDocs(query(collection(db, 'newsPosts'), where('newsScope', '==', NEWS_SCOPE), limit(50))),
      getDocs(query(collection(db, 'newsReactions'), where('reactionScope', '==', 'public_news_reaction'), limit(500))),
    ]);
    const rawPosts = [];
    postsSnap.forEach((d) => rawPosts.push(normalizeNewsPostDoc(d.id, d.data())));
    const sortedPosts = sortNewsPostsDesc(rawPosts);

    const rawReactions = [];
    reactionsSnap.forEach((d) => rawReactions.push(normalizeNewsReactionDoc(d.id, d.data())));
    const remoteSummary = aggregateNewsReactionsForPosts(sortedPosts, rawReactions, cleanVisitorId);
    const merged = mergeNewsPostsWithWebLocal(sortedPosts, cleanVisitorId, remoteSummary);

    return {
      ok: true,
      serverNowMs: getSyncedNowMs(),
      posts: merged.posts,
      reactionSummary: merged.reactionSummary,
    };
  } catch (err) {
    console.warn('Failed to fetch remote news feed, using web-saved news:', err?.message || err);
    const merged = mergeNewsPostsWithWebLocal([], cleanVisitorId, {});
    return { ok: true, fromWebCache: true, posts: merged.posts, reactionSummary: merged.reactionSummary };
  }
}

export async function subscribeNewsFeed(visitorId = '', onUpdate, onError) {
  const cleanVisitorId = sanitizeNewsTokenId(visitorId) || getOrCreateClientPresenceId();
  let latestPosts = [];
  let latestReactions = [];
  let unsubPosts = () => {};
  let unsubReactions = () => {};
  let stopped = false;

  const emit = () => {
    if (stopped || typeof onUpdate !== 'function') return;
    const sortedPosts = sortNewsPostsDesc(latestPosts);
    const remoteSummary = aggregateNewsReactionsForPosts(sortedPosts, latestReactions, cleanVisitorId);
    const merged = mergeNewsPostsWithWebLocal(sortedPosts, cleanVisitorId, remoteSummary);
    onUpdate(merged);
  };

  if (detectedBackendMode === 'server') {
    const refresh = async () => {
      if (stopped) return;
      const data = await fetchNewsFeed(cleanVisitorId);
      if (!stopped && data && Array.isArray(data.posts) && typeof onUpdate === 'function') {
        onUpdate({
          posts: data.posts,
          reactionSummary: data.reactionSummary || {},
        });
      }
    };
    connectWsClient();
    refresh();
    const unsubWs = onWsEvent('news_update', () => {
      refresh();
    });
    const unsubOpen = onWsEvent('ws_open', () => {
      refresh();
    });
    const timer = setInterval(() => {
      if (!stopped && !isWsConnected()) refresh();
    }, 30000);
    return () => {
      stopped = true;
      clearInterval(timer);
      try { unsubWs(); } catch {}
      try { unsubOpen(); } catch {}
    };
  }

  try {
    const { db } = await ensureFirebase();
    unsubPosts = onSnapshot(
      query(collection(db, 'newsPosts'), where('newsScope', '==', NEWS_SCOPE), limit(50)),
      (snapshot) => {
        const next = [];
        snapshot.forEach((d) => next.push(normalizeNewsPostDoc(d.id, d.data())));
        latestPosts = next;
        emit();
      },
      (error) => {
        emit();
        if (onError) onError(error);
      }
    );

    unsubReactions = onSnapshot(
      query(collection(db, 'newsReactions'), where('reactionScope', '==', 'public_news_reaction'), limit(500)),
      (snapshot) => {
        const next = [];
        snapshot.forEach((d) => next.push(normalizeNewsReactionDoc(d.id, d.data())));
        latestReactions = next;
        emit();
      },
      (error) => {
        if (onError) onError(error);
      }
    );
  } catch (err) {
    emit();
    if (onError) onError(err);
  }

  return () => {
    stopped = true;
    try { unsubPosts(); } catch {}
    try { unsubReactions(); } catch {}
  };
}

export async function createNewsPost({ title = '', content = '', authorName = '運営者', storageMode = 'auto' } = {}) {
  const cleanTitle = sanitizeNewsTitle(title);
  const cleanContent = sanitizeNewsBody(content);
  if (!cleanTitle || cleanTitle.length > NEWS_TITLE_MAX) {
    throw new Error(`タイトルを1〜${NEWS_TITLE_MAX}文字で入力してください。`);
  }
  if (!cleanContent || cleanContent.length > NEWS_BODY_MAX) {
    throw new Error(`本文を1〜${NEWS_BODY_MAX}文字で入力してください。`);
  }

  const adminId = getAdminCommandActorId();
  if (!adminId || !knownAdminAuthenticated) {
    throw new Error('ニュース投稿には管理者認証が必要です。');
  }

  const nowMs = getSyncedNowMs();
  const cleanAuthor = sanitizePresenceUsername(authorName || '運営者');

  if (storageMode === 'web') {
    const postId = `webnews_${nowMs}_${generateRandomHexId24().slice(0, 8)}`;
    const localPost = {
      ...normalizeNewsPostDoc(postId, {
        postId,
        authorVisitorId: adminId,
        authorName: cleanAuthor,
        isAdminVerified: true,
        title: cleanTitle,
        content: cleanContent,
        deleted: false,
        newsScope: NEWS_SCOPE,
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
      }),
      storageMode: 'web',
    };
    const nextWeb = [localPost, ...readWebNewsPosts().filter((p) => p.postId !== postId)];
    writeWebNewsPosts(nextWeb);
    return { ok: true, post: localPost, webOnly: true, firestoreSynced: false };
  }

  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/news/post', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({
        title: cleanTitle,
        content: cleanContent,
        authorName: cleanAuthor,
      }),
    });
    if (res.backendAvailable) {
      const data = res.data || {};
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'ニュースの投稿に失敗しました。');
      }
      return data;
    }
  }

  const postId = `news_${nowMs}_${generateRandomHexId24().slice(0, 8)}`;
  try {
    const { db } = await ensureFirebase();
    await syncStaticAdminToFirestore(adminId, cleanAuthor, true);
    await setDoc(doc(db, 'newsPosts', postId), {
      postId,
      authorVisitorId: adminId,
      authorName: cleanAuthor,
      isAdminVerified: true,
      title: cleanTitle,
      content: cleanContent,
      deleted: false,
      newsScope: NEWS_SCOPE,
      createdAtMs: nowMs,
      serverAuth: FIRESTORE_SERVER_AUTH,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ok: true,
      post: normalizeNewsPostDoc(postId, {
        postId,
        authorVisitorId: adminId,
        authorName: cleanAuthor,
        isAdminVerified: true,
        title: cleanTitle,
        content: cleanContent,
        deleted: false,
        newsScope: NEWS_SCOPE,
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
      }),
      firestoreSynced: true,
    };
  } catch (err) {
    console.warn('Firestore news post failed, falling back to Web save:', err?.message || err);
    const localPost = {
      ...normalizeNewsPostDoc(postId, {
        postId,
        authorVisitorId: adminId,
        authorName: cleanAuthor,
        isAdminVerified: true,
        title: cleanTitle,
        content: cleanContent,
        deleted: false,
        newsScope: NEWS_SCOPE,
        createdAtMs: nowMs,
        updatedAtMs: nowMs,
      }),
      storageMode: 'web',
    };
    writeWebNewsPosts([localPost, ...readWebNewsPosts()]);
    return { ok: true, post: localPost, webFallback: true, firestoreSynced: false };
  }
}

export async function deleteNewsPost(postId) {
  const cleanPostId = sanitizeNewsTokenId(postId);
  if (!cleanPostId) {
    throw new Error('ニュースIDが不正です。');
  }

  // Always remove from Web-saved local news if present
  const webPosts = readWebNewsPosts();
  if (webPosts.some((p) => p.postId === cleanPostId)) {
    writeWebNewsPosts(webPosts.filter((p) => p.postId !== cleanPostId));
    if (cleanPostId.startsWith('webnews_')) {
      return { ok: true, postId: cleanPostId, webOnly: true, firestoreSynced: false };
    }
  }

  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/news/delete', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({ postId: cleanPostId }),
    });
    if (res.backendAvailable) {
      const data = res.data || {};
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'ニュースの削除に失敗しました。');
      }
      return data;
    }
  }

  const adminId = getAdminCommandActorId();
  if (!adminId || !knownAdminAuthenticated) {
    throw new Error('ニュース削除には管理者認証が必要です。');
  }

  const { db } = await ensureFirebase();
  await syncStaticAdminToFirestore(adminId, knownPresenceUsernameFallback(), true);
  await updateDoc(doc(db, 'newsPosts', cleanPostId), {
    deleted: true,
    newsScope: 'deleted_news',
    updatedAt: serverTimestamp(),
  });
  return { ok: true, postId: cleanPostId, firestoreSynced: true };
}

export async function toggleNewsReaction({ postId = '', reactionType = 'like', visitorId = '' } = {}) {
  const cleanPostId = sanitizeNewsTokenId(postId);
  const cleanVisitorId = sanitizeNewsTokenId(visitorId) || getOrCreateClientPresenceId();
  const cleanType = typeof reactionType === 'string' ? reactionType.trim() : 'none';
  if (!cleanPostId || !cleanVisitorId || !isValidNewsReactionType(cleanType, true)) {
    throw new Error('リアクション指定が不正です。');
  }

  if (cleanPostId.startsWith('webnews_')) {
    const map = readWebNewsReactions();
    const rid = `${cleanPostId}_${cleanVisitorId}`;
    map[rid] = { reactionId: rid, postId: cleanPostId, visitorId: cleanVisitorId, reactionType: cleanType };
    writeWebNewsReactions(map);
    return { ok: true, postId: cleanPostId, reactionType: cleanType, webOnly: true, firestoreSynced: false };
  }

  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/news/react', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({
        postId: cleanPostId,
        reactionType: cleanType,
        visitorId: cleanVisitorId,
      }),
    });
    if (res.backendAvailable && res.ok && res.data && res.data.ok) {
      return res.data;
    }
  }

  try {
    const { db } = await ensureFirebase();
    const reactionId = `${cleanPostId}_${cleanVisitorId}`;
    const reactionRef = doc(db, 'newsReactions', reactionId);
    const snap = await getDocFromServer(reactionRef).catch(() => null);
    if (snap && snap.exists()) {
      await updateDoc(reactionRef, {
        reactionType: cleanType,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(reactionRef, {
        reactionId,
        postId: cleanPostId,
        visitorId: cleanVisitorId,
        reactionType: cleanType,
        reactionScope: 'public_news_reaction',
        serverAuth: FIRESTORE_SERVER_AUTH,
        updatedAt: serverTimestamp(),
      });
    }
    return { ok: true, postId: cleanPostId, reactionType: cleanType, firestoreSynced: true };
  } catch {
    const map = readWebNewsReactions();
    const rid = `${cleanPostId}_${cleanVisitorId}`;
    map[rid] = { reactionId: rid, postId: cleanPostId, visitorId: cleanVisitorId, reactionType: cleanType };
    writeWebNewsReactions(map);
    return { ok: true, postId: cleanPostId, reactionType: cleanType, webFallback: true, firestoreSynced: false };
  }
}

// ============================================================
// Real-time Admin Events (liveEvents / eventPosts / eventReactions)
// ============================================================

export async function fetchLiveEventState() {
  await ensureBackendModeProbed();
  if (isClientFirestorePaused()) {
    return null;
  }
  try {
    const { db } = await ensureFirebase();
    const snap = await getDocFromServer(doc(db, 'liveEvents', LIVE_EVENT_DOC_ID));
    if (!snap.exists()) {
      return createInactiveLiveEvent();
    }
    return normalizeLiveEventDoc(snap.id, snap.data());
  } catch (err) {
    if (isQuotaExhaustedError(err)) {
      markClientFirestoreQuotaPaused();
    } else {
      console.warn('Failed to fetch live event state:', err?.message || err);
    }
    return null;
  }
}

export async function subscribeLiveEvent(onEvent, onError) {
  await ensureBackendModeProbed();
  if (isClientFirestorePaused()) {
    return () => {};
  }
  let unsub = () => {};
  let fallbackTimer = null;
  let stopped = false;

  const startFallbackPolling = () => {
    if (stopped || fallbackTimer || isClientFirestorePaused()) return;
    const poll = async () => {
      if (stopped || isClientFirestorePaused()) return;
      const state = await fetchLiveEventState();
      if (!stopped && state && typeof onEvent === 'function') {
        onEvent(state);
      }
    };
    poll();
    fallbackTimer = setInterval(poll, 15000);
  };

  try {
    const { db } = await ensureFirebase();
    const eventRef = doc(db, 'liveEvents', LIVE_EVENT_DOC_ID);
    unsub = onSnapshot(
      eventRef,
      (snapshot) => {
        if (stopped || typeof onEvent !== 'function') return;
        if (!snapshot.exists()) {
          onEvent(createInactiveLiveEvent());
          return;
        }
        onEvent(normalizeLiveEventDoc(snapshot.id, snapshot.data()));
      },
      (error) => {
        startFallbackPolling();
        try {
          handleFirestoreError(error, OperationType.GET, `liveEvents/${LIVE_EVENT_DOC_ID}`);
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    startFallbackPolling();
    if (onError) onError(err);
  }

  return () => {
    stopped = true;
    if (fallbackTimer) {
      clearInterval(fallbackTimer);
      fallbackTimer = null;
    }
    try { unsub(); } catch {}
  };
}

export async function startLiveEvent({ name = '', hostName = '運営者' } = {}) {
  const cleanName = sanitizeEventName(name);
  if (!cleanName || cleanName.length > EVENT_NAME_MAX) {
    throw new Error(`イベント名を1〜${EVENT_NAME_MAX}文字で入力してください。`);
  }
  const adminId = getAdminCommandActorId();
  if (!adminId || !knownAdminAuthenticated) {
    throw new Error('イベントの開始には管理者認証が必要です。');
  }
  const cleanHost = sanitizePresenceUsername(hostName || '運営者');
  const nowMs = getSyncedNowMs();
  const sessionId = `ev_${nowMs}_${generateRandomHexId24().slice(0, 8)}`;
  const { db } = await ensureFirebase();
  await syncStaticAdminToFirestore(adminId, cleanHost, true, { throwOnError: true });

  const eventRef = doc(db, 'liveEvents', LIVE_EVENT_DOC_ID);
  const payload = {
    eventId: LIVE_EVENT_DOC_ID,
    active: true,
    name: cleanName,
    sessionId,
    startedByVisitorId: adminId,
    startedByName: cleanHost,
    startedAtMs: nowMs,
    endedAtMs: 0,
    effectRamoAdmin: false,
    eventScope: LIVE_EVENT_SCOPE,
    serverAuth: FIRESTORE_SERVER_AUTH,
    updatedAt: serverTimestamp(),
  };
  await setDoc(eventRef, payload);

  return {
    ok: true,
    event: normalizeLiveEventDoc(LIVE_EVENT_DOC_ID, {
      ...payload,
      updatedAtMs: nowMs,
    }),
  };
}

export async function endLiveEvent({ hostName = '運営者' } = {}) {
  const adminId = getAdminCommandActorId();
  if (!adminId || !knownAdminAuthenticated) {
    throw new Error('イベントの終了には管理者認証が必要です。');
  }
  const cleanHost = sanitizePresenceUsername(hostName || '運営者');
  const nowMs = getSyncedNowMs();
  const { db } = await ensureFirebase();
  await syncStaticAdminToFirestore(adminId, cleanHost, true, { throwOnError: true });

  const eventRef = doc(db, 'liveEvents', LIVE_EVENT_DOC_ID);
  const existingSnap = await getDocFromServer(eventRef).catch(() => null);
  const prev = existingSnap && existingSnap.exists() ? existingSnap.data() : {};
  const payload = {
    eventId: LIVE_EVENT_DOC_ID,
    active: false,
    name: sanitizeEventName(prev?.name || ''),
    sessionId: sanitizeEventTokenId(prev?.sessionId || ''),
    startedByVisitorId: adminId,
    startedByName: cleanHost,
    startedAtMs: Math.max(0, Math.floor(Number(prev?.startedAtMs) || 0)),
    endedAtMs: nowMs,
    effectRamoAdmin: false,
    eventScope: LIVE_EVENT_SCOPE,
    serverAuth: FIRESTORE_SERVER_AUTH,
    updatedAt: serverTimestamp(),
  };
  await setDoc(eventRef, payload);

  return {
    ok: true,
    event: normalizeLiveEventDoc(LIVE_EVENT_DOC_ID, {
      ...payload,
      updatedAtMs: nowMs,
    }),
  };
}

export async function setLiveEventRamoAdminEffect(enabled, { hostName = '運営者' } = {}) {
  const adminId = getAdminCommandActorId();
  if (!adminId || !knownAdminAuthenticated) {
    throw new Error('エフェクトの変更には管理者認証が必要です。');
  }
  const cleanHost = sanitizePresenceUsername(hostName || '運営者');
  const nowMs = getSyncedNowMs();
  const { db } = await ensureFirebase();
  await syncStaticAdminToFirestore(adminId, cleanHost, true, { throwOnError: true });

  const eventRef = doc(db, 'liveEvents', LIVE_EVENT_DOC_ID);
  const existingSnap = await getDocFromServer(eventRef).catch(() => null);
  if (!existingSnap || !existingSnap.exists()) {
    throw new Error('現在開催中のイベントがありません。');
  }
  const prev = existingSnap.data() || {};
  if (!prev.active) {
    throw new Error('イベント開催中のみエフェクトを変更できます。');
  }
  const payload = {
    eventId: LIVE_EVENT_DOC_ID,
    active: true,
    name: sanitizeEventName(prev?.name || ''),
    sessionId: sanitizeEventTokenId(prev?.sessionId || ''),
    startedByVisitorId: adminId,
    startedByName: cleanHost,
    startedAtMs: Math.max(0, Math.floor(Number(prev?.startedAtMs) || 0)),
    endedAtMs: 0,
    effectRamoAdmin: Boolean(enabled),
    eventScope: LIVE_EVENT_SCOPE,
    serverAuth: FIRESTORE_SERVER_AUTH,
    updatedAt: serverTimestamp(),
  };
  await setDoc(eventRef, payload);

  return {
    ok: true,
    event: normalizeLiveEventDoc(LIVE_EVENT_DOC_ID, {
      ...payload,
      updatedAtMs: nowMs,
    }),
  };
}

export async function fetchEventFeed(eventSessionId = '', visitorId = '') {
  const cleanSessionId = sanitizeEventTokenId(eventSessionId);
  const cleanVisitorId = sanitizeEventTokenId(visitorId) || getOrCreateClientPresenceId();
  if (!cleanSessionId) {
    return { ok: true, posts: [], reactionSummary: {} };
  }
  try {
    const { db } = await ensureFirebase();
    const [postsSnap, reactionsSnap] = await Promise.all([
      getDocs(query(collection(db, 'eventPosts'), where('eventScope', '==', EVENT_POST_SCOPE), limit(100))),
      getDocs(query(collection(db, 'eventReactions'), where('reactionScope', '==', EVENT_REACTION_SCOPE), limit(800))),
    ]);
    const rawPosts = [];
    postsSnap.forEach((d) => rawPosts.push(normalizeEventPostDoc(d.id, d.data())));
    const sortedPosts = filterAndSortEventPostsForSession(rawPosts, cleanSessionId);

    const rawReactions = [];
    reactionsSnap.forEach((d) => rawReactions.push(normalizeEventReactionDoc(d.id, d.data())));
    const reactionSummary = aggregateEventReactionsForPosts(sortedPosts, rawReactions, cleanVisitorId);

    return { ok: true, posts: sortedPosts, reactionSummary };
  } catch (err) {
    console.warn('Failed to fetch event feed:', err?.message || err);
    return { ok: false, posts: [], reactionSummary: {} };
  }
}

export async function subscribeEventFeed(visitorId = '', onUpdate, onError) {
  const cleanVisitorId = sanitizeEventTokenId(visitorId) || getOrCreateClientPresenceId();
  let latestPosts = [];
  let latestReactions = [];
  let unsubPosts = () => {};
  let unsubReactions = () => {};
  let stopped = false;

  const emit = () => {
    if (stopped || typeof onUpdate !== 'function') return;
    onUpdate({
      rawPosts: latestPosts,
      rawReactions: latestReactions,
      visitorId: cleanVisitorId,
    });
  };

  try {
    const { db } = await ensureFirebase();
    unsubPosts = onSnapshot(
      query(collection(db, 'eventPosts'), where('eventScope', '==', EVENT_POST_SCOPE), limit(100)),
      (snapshot) => {
        const next = [];
        snapshot.forEach((d) => next.push(normalizeEventPostDoc(d.id, d.data())));
        latestPosts = next;
        emit();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'eventPosts');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );

    unsubReactions = onSnapshot(
      query(collection(db, 'eventReactions'), where('reactionScope', '==', EVENT_REACTION_SCOPE), limit(800)),
      (snapshot) => {
        const next = [];
        snapshot.forEach((d) => next.push(normalizeEventReactionDoc(d.id, d.data())));
        latestReactions = next;
        emit();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, 'eventReactions');
        } catch (wrappedErr) {
          if (onError) onError(wrappedErr);
        }
      }
    );
  } catch (err) {
    if (onError) onError(err);
  }

  return () => {
    stopped = true;
    try { unsubPosts(); } catch {}
    try { unsubReactions(); } catch {}
  };
}

export async function createEventPost({ eventSessionId = '', title = '', content = '', authorName = '運営者' } = {}) {
  const cleanSessionId = sanitizeEventTokenId(eventSessionId);
  const cleanTitle = sanitizeEventPostTitle(title);
  const cleanContent = sanitizeEventPostBody(content);
  if (!cleanSessionId) {
    throw new Error('開催中のイベントが見つかりません。');
  }
  if (!cleanTitle || cleanTitle.length > EVENT_POST_TITLE_MAX) {
    throw new Error(`タイトルを1〜${EVENT_POST_TITLE_MAX}文字で入力してください。`);
  }
  if (!cleanContent || cleanContent.length > EVENT_POST_BODY_MAX) {
    throw new Error(`本文を1〜${EVENT_POST_BODY_MAX}文字で入力してください。`);
  }
  const adminId = getAdminCommandActorId();
  if (!adminId || !knownAdminAuthenticated) {
    throw new Error('イベント投稿には管理者認証が必要です。');
  }

  const nowMs = getSyncedNowMs();
  const postId = `evp_${nowMs}_${generateRandomHexId24().slice(0, 8)}`;
  const cleanAuthor = sanitizePresenceUsername(authorName || '運営者');
  const { db } = await ensureFirebase();
  await syncStaticAdminToFirestore(adminId, cleanAuthor, true, { throwOnError: true });

  await setDoc(doc(db, 'eventPosts', postId), {
    postId,
    eventSessionId: cleanSessionId,
    authorVisitorId: adminId,
    authorName: cleanAuthor,
    isAdminVerified: true,
    title: cleanTitle,
    content: cleanContent,
    deleted: false,
    eventScope: EVENT_POST_SCOPE,
    createdAtMs: nowMs,
    serverAuth: FIRESTORE_SERVER_AUTH,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    ok: true,
    post: normalizeEventPostDoc(postId, {
      postId,
      eventSessionId: cleanSessionId,
      authorVisitorId: adminId,
      authorName: cleanAuthor,
      isAdminVerified: true,
      title: cleanTitle,
      content: cleanContent,
      deleted: false,
      eventScope: EVENT_POST_SCOPE,
      createdAtMs: nowMs,
      updatedAtMs: nowMs,
    }),
  };
}

export async function deleteEventPost(postId) {
  const cleanPostId = sanitizeEventTokenId(postId);
  if (!cleanPostId) {
    throw new Error('投稿IDが不正です。');
  }
  const adminId = getAdminCommandActorId();
  if (!adminId || !knownAdminAuthenticated) {
    throw new Error('イベント投稿の削除には管理者認証が必要です。');
  }
  const { db } = await ensureFirebase();
  await syncStaticAdminToFirestore(adminId, knownPresenceUsernameFallback(), true, { throwOnError: true });
  await updateDoc(doc(db, 'eventPosts', cleanPostId), {
    deleted: true,
    eventScope: EVENT_DELETED_SCOPE,
    updatedAt: serverTimestamp(),
  });
  return { ok: true, postId: cleanPostId };
}

export async function toggleEventReaction({ postId = '', reactionType = 'like', visitorId = '' } = {}) {
  const cleanPostId = sanitizeEventTokenId(postId);
  const cleanVisitorId = sanitizeEventTokenId(visitorId) || getOrCreateClientPresenceId();
  const cleanType = typeof reactionType === 'string' ? reactionType.trim() : 'none';
  if (!cleanPostId || !cleanVisitorId || !isValidEventReactionType(cleanType, true)) {
    throw new Error('リアクション指定が不正です。');
  }

  const { db } = await ensureFirebase();
  const reactionId = `${cleanPostId}_${cleanVisitorId}`;
  const reactionRef = doc(db, 'eventReactions', reactionId);
  const snap = await getDocFromServer(reactionRef).catch(() => null);
  if (snap && snap.exists()) {
    await updateDoc(reactionRef, {
      reactionType: cleanType,
      updatedAt: serverTimestamp(),
    });
  } else {
    await setDoc(reactionRef, {
      reactionId,
      postId: cleanPostId,
      visitorId: cleanVisitorId,
      reactionType: cleanType,
      reactionScope: EVENT_REACTION_SCOPE,
      serverAuth: FIRESTORE_SERVER_AUTH,
      updatedAt: serverTimestamp(),
    });
  }
  return { ok: true, postId: cleanPostId, reactionType: cleanType };
}

let knownInventoryExistsInFirestore = new Set();

export async function syncPlayerInventory({ visitorId = '', username = 'プレイヤー', ballsJson = '[]', totalBalls = 0 } = {}) {
  const cleanId = sanitizeEventTokenId(visitorId) || getOrCreateClientPresenceId();
  if (!cleanId) return false;
  const cleanName = sanitizePresenceUsername(username || 'プレイヤー');
  const safeJson = typeof ballsJson === 'string' && ballsJson.length <= INVENTORY_MAX_JSON_LEN ? ballsJson : '[]';
  const safeTotal = Math.max(0, Math.min(100000000, Math.floor(Number(totalBalls) || 0)));

  let serverOk = false;
  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/player/inventory', {
      method: 'POST',
      headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
      credentials: 'same-origin',
      body: JSON.stringify({
        visitorId: cleanId,
        username: cleanName,
        ballsJson: safeJson,
        totalBalls: safeTotal,
      }),
    });
    if (res.backendAvailable && res.ok && res.data?.ok) {
      serverOk = true;
    }
  }

  // On dynamic server mode, skip redundant Firestore write to conserve daily quota
  if (serverOk && detectedBackendMode === 'server') {
    return true;
  }

  try {
    const { db } = await ensureFirebase();
    const invRef = doc(db, 'playerInventories', cleanId);
    if (knownInventoryExistsInFirestore.has(cleanId)) {
      try {
        await updateDoc(invRef, {
          username: cleanName,
          ballsJson: safeJson,
          totalBalls: safeTotal,
          updatedAt: serverTimestamp(),
        });
        return true;
      } catch (err) {
        if (!String(err?.code || '').includes('not-found')) throw err;
        knownInventoryExistsInFirestore.delete(cleanId);
      }
    }
    const snap = await getDocFromServer(invRef).catch(() => null);
    if (snap && snap.exists()) {
      knownInventoryExistsInFirestore.add(cleanId);
      await updateDoc(invRef, {
        username: cleanName,
        ballsJson: safeJson,
        totalBalls: safeTotal,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(invRef, {
        visitorId: cleanId,
        username: cleanName,
        ballsJson: safeJson,
        totalBalls: safeTotal,
        inventoryScope: INVENTORY_SCOPE,
        serverAuth: FIRESTORE_SERVER_AUTH,
        updatedAt: serverTimestamp(),
      });
      knownInventoryExistsInFirestore.add(cleanId);
    }
    return true;
  } catch (err) {
    console.warn('Failed to sync player inventory to Firestore:', err?.message || err);
    return serverOk;
  }
}

function normalizePlayerInventorySnapshotDoc(docId, data = {}) {
  const visitorId = sanitizeEventTokenId(data.visitorId || docId || '');
  const username = sanitizePresenceUsername(data.username || 'プレイヤー');
  const balls = parseCompactInventory(data.ballsJson || '[]');
  const totalBalls = Math.max(0, Math.floor(Number(data.totalBalls) || 0));
  const updatedAtMs =
    data.updatedAt && typeof data.updatedAt.toMillis === 'function'
      ? data.updatedAt.toMillis()
      : Number(data.updatedAtMs) || 0;
  return { visitorId, username, balls, totalBalls, updatedAtMs };
}

export async function fetchAllPlayerInventories() {
  const merged = new Map();
  let gotAny = false;

  // Quota-free server snapshot first
  if (detectedBackendMode !== 'static') {
    const res = await fetchBackendJson('/api/admin/inventories', {
      cache: 'no-store',
      credentials: 'same-origin',
      headers: buildAuthHeaders(),
    });
    if (res.backendAvailable && res.ok && Array.isArray(res.data?.inventories)) {
      gotAny = true;
      for (const raw of res.data.inventories) {
        const norm = normalizePlayerInventorySnapshotDoc(raw.visitorId, raw);
        if (norm.visitorId) merged.set(norm.visitorId, norm);
      }
    }
  }

  // Merge Firestore snapshot when available (preferring newer updatedAtMs)
  try {
    const { db } = await ensureFirebase();
    const snap = await getDocs(
      query(collection(db, 'playerInventories'), where('inventoryScope', '==', INVENTORY_SCOPE), limit(500))
    );
    gotAny = true;
    snap.forEach((d) => {
      const norm = normalizePlayerInventorySnapshotDoc(d.id, d.data());
      if (!norm.visitorId) return;
      const prev = merged.get(norm.visitorId);
      if (!prev || (norm.updatedAtMs || 0) >= (prev.updatedAtMs || 0)) {
        merged.set(norm.visitorId, norm);
      }
    });
  } catch (err) {
    console.warn('Firestore player inventories fetch skipped:', err?.message || err);
  }

  const items = Array.from(merged.values()).sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
  return { ok: gotAny, players: items };
}

export async function subscribePlayerInventories(onUpdate, onError) {
  let stopped = false;
  let unsub = () => {};
  const merged = new Map();
  const emit = () => {
    if (stopped || typeof onUpdate !== 'function') return;
    const items = Array.from(merged.values()).sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
    onUpdate(items);
  };

  if (detectedBackendMode !== 'static') {
    connectWsClient();
    fetchAllPlayerInventories().then((res) => {
      if (stopped || !Array.isArray(res?.players)) return;
      for (const p of res.players) {
        if (p?.visitorId) merged.set(p.visitorId, p);
      }
      emit();
    }).catch(() => {});
    const unsubWs = onWsEvent('inventory_update', (msg) => {
      if (stopped || !msg?.record?.visitorId) return;
      const norm = normalizePlayerInventorySnapshotDoc(msg.record.visitorId, msg.record);
      if (norm.visitorId) {
        merged.set(norm.visitorId, norm);
        emit();
      }
    });
    if (detectedBackendMode === 'server') {
      return () => {
        stopped = true;
        try { unsubWs(); } catch {}
      };
    }
    unsub = unsubWs;
  }

  try {
    const { db } = await ensureFirebase();
    const fsUnsub = onSnapshot(
      query(collection(db, 'playerInventories'), where('inventoryScope', '==', INVENTORY_SCOPE), limit(500)),
      (snapshot) => {
        snapshot.forEach((d) => {
          const norm = normalizePlayerInventorySnapshotDoc(d.id, d.data());
          if (norm.visitorId) merged.set(norm.visitorId, norm);
        });
        emit();
      },
      (error) => {
        if (onError) onError(error);
      }
    );
    const prevUnsub = unsub;
    unsub = () => {
      try { prevUnsub(); } catch {}
      try { fsUnsub(); } catch {}
    };
  } catch (err) {
    if (onError) onError(err);
  }
  return () => {
    stopped = true;
    try { unsub(); } catch {}
  };
}

export async function saveWebKeyProfileBackup(webKey, profileData, { force = false } = {}) {
  const cleanKey = String(webKey || '').trim();
  if (!cleanKey || !profileData || typeof profileData !== 'object') {
    return { ok: false, reason: 'invalid_input' };
  }
  if (detectedBackendMode === 'static') {
    return { ok: false, reason: 'offline_static' };
  }
  const res = await fetchBackendJson('/api/profile/backup', {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    credentials: 'same-origin',
    body: JSON.stringify({
      webKey: cleanKey,
      profile: profileData,
      force: Boolean(force),
    }),
  });
  if (res.backendAvailable && res.ok && res.data?.ok) {
    return {
      ok: true,
      skipped: Boolean(res.data.skipped),
      webKey: res.data.webKey || cleanKey,
      updatedAtMs: Number(res.data.updatedAtMs) || Date.now(),
    };
  }
  return {
    ok: false,
    reason: res.backendAvailable ? 'server_error' : 'backend_unavailable',
    error: res.data?.error || '',
  };
}

export async function fetchWebKeyProfileBackup(webKey) {
  const cleanKey = String(webKey || '').trim();
  if (!cleanKey) {
    return { ok: false, found: false, reason: 'invalid_key' };
  }
  if (detectedBackendMode === 'static') {
    return { ok: false, found: false, reason: 'offline_static' };
  }
  const res = await fetchBackendJson(`/api/profile/backup/${encodeURIComponent(cleanKey)}`, {
    method: 'GET',
    cache: 'no-store',
    credentials: 'same-origin',
  });
  if (res.backendAvailable && res.ok && res.data?.ok) {
    return {
      ok: true,
      found: Boolean(res.data.found),
      partial: Boolean(res.data.partial),
      webKey: res.data.webKey || cleanKey,
      updatedAtMs: Number(res.data.updatedAtMs) || 0,
      profile: res.data.profile || null,
      inventoryRecord: res.data.inventoryRecord || null,
    };
  }
  return {
    ok: false,
    found: false,
    reason: res.backendAvailable ? 'server_error' : 'backend_unavailable',
    error: res.data?.error || '',
  };
}

