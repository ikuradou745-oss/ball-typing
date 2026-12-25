import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import {
  createFirestoreRestClient,
  serverTimestamp,
} from './lib/firestoreRestClient.js';
import {
  SURVEY_DAILY_LIMIT,
  SURVEY_NAME_MAX,
  computeRemainingQuota,
  getJstDateParts,
  normalizeSurveyDoc,
  sanitizeSurveyInput,
  sortSurveysDesc,
} from './lib/surveyHelpers.js';
import {
  PRESENCE_SCOPE,
  normalizePresenceDoc,
  sanitizePresenceUsername,
  splitPresenceRecords,
} from './lib/presenceHelpers.js';
import { verifyAdminCodeDigest } from './lib/adminAuthHelpers.js';
import {
  buildProfileBackupPayload,
  sanitizeWebKey,
  shouldReplaceBackup,
} from './lib/webKeyBackupHelpers.js';
import { BALL_CATALOG } from './assets/ballImages.js';
import {
  PARTY_BANNED_LIMIT,
  PARTY_LOBBY_SCOPE,
  PARTY_MAX_MEMBERS,
  applyPartyBattleMistake,
  applyPartyBattleSelfDestruct,
  createPartyBattleState,
  encodeAvatarHex,
  findPartyTypingOwnerUnit,
  resolveMemberHighestRarity,
  sanitizeBallLevels,
  sanitizeEquippedBalls,
  sanitizePartyRoomName,
  simulatePartyCombatRound,
  stripUndefinedDeep,
} from './lib/partyHelpers.js';
import {
  ENDLESS_BOARD_SCOPE,
  getJstSaturdayWeekKey,
  normalizeEndlessScoreDoc,
} from './lib/endlessHelpers.js';
import {
  MAX_TRADE_BALLS,
  TRADE_COUNTDOWN_SECONDS,
  TRADE_PRESET_MESSAGES,
  RARITY_RANK,
  getPlayerHighestRarity,
  canPlayerReceiveRarity,
  validateBallForTrade,
  isTradeBlockedForSender,
  addMuteTradeSender,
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

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);

const PORT = 3000;
const DATA_DIR = path.join(__dirname, '.data');
const SURVEYS_FILE = path.join(DATA_DIR, 'surveys.json');
const QUOTAS_FILE = path.join(DATA_DIR, 'quotas.json');
const ADMINS_FILE = path.join(DATA_DIR, 'admins.json');
const PRESENCE_FILE = path.join(DATA_DIR, 'presence.json');
const ENDLESS_SCORES_FILE = path.join(DATA_DIR, 'endlessScores.json');
const RAID_BOSSES_FILE = path.join(DATA_DIR, 'raidBosses.json');
const RAID_ENTRIES_FILE = path.join(DATA_DIR, 'raidEntries.json');
const NEWS_POSTS_FILE = path.join(DATA_DIR, 'newsPosts.json');
const NEWS_REACTIONS_FILE = path.join(DATA_DIR, 'newsReactions.json');
const PLAYER_INVENTORIES_FILE = path.join(DATA_DIR, 'playerInventories.json');
const PLAYER_BACKUPS_FILE = path.join(DATA_DIR, 'playerBackups.json');
const ADMIN_COMMANDS_FILE = path.join(DATA_DIR, 'adminCommands.json');

const ADMIN_SESSION_TTL_MS = 365 * 24 * 60 * 60 * 1000;
const VISITOR_COOKIE_TTL_MS = 365 * 24 * 60 * 60 * 1000;
const MAX_CODE_ATTEMPTS = 10;
const CODE_LOCKOUT_MS = 15 * 60 * 1000;
const FIRESTORE_CACHE_TTL_MS = 120000;
const PRESENCE_CACHE_TTL_MS = 120000;
const PRESENCE_FS_WRITE_MIN_INTERVAL_MS = 5 * 60 * 1000;
const ENDLESS_CACHE_TTL_MS = 180000;
const RAID_CACHE_TTL_MS = 60000;
const NEWS_CACHE_TTL_MS = 180000;

// Server-gated Firestore capability keys matching firestore.rules
const FIRESTORE_SERVER_AUTH =
  process.env.FIRESTORE_SERVER_AUTH || 'bt_srv_auth_8f4c29a7d1e63b0594127a6c8e3d9f1b';
const FIRESTORE_ADMIN_CHANNEL =
  process.env.FIRESTORE_ADMIN_CHANNEL || 'bt_adm_ch_3e91b5c47a08d2f61495b3c7e0a2d84f';

function initFirestoreClient() {
  try {
    const cfgPath = path.join(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(cfgPath)) return null;
    const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    if (!cfg || !cfg.projectId) return null;
    return createFirestoreRestClient({
      projectId: cfg.projectId,
      databaseId: cfg.firestoreDatabaseId || '(default)',
      apiKey: cfg.apiKey || '',
    });
  } catch (err) {
    console.error('Failed to initialize server Firestore client:', err);
    return null;
  }
}

const firestoreDb = initFirestoreClient();
let adminsCache = { fetchedAt: 0, map: null };
let quotasCache = { fetchedAt: 0, map: null };
let presenceCache = { fetchedAt: 0, map: null };
let endlessScoresCache = { fetchedAt: 0, map: null };
let raidCache = { fetchedAt: 0, bosses: null, entries: null };
let newsCache = { fetchedAt: 0, posts: null, reactions: null };
const wsClientRegistry = new Set();

function broadcastWs(payload) {
  if (!payload || wsClientRegistry.size === 0) return;
  const serialized = JSON.stringify(stripUndefinedDeep(payload));
  for (const client of wsClientRegistry) {
    if (client.ws && client.ws.readyState === 1) {
      try {
        client.ws.send(serialized);
      } catch {
        // Closed socket cleaned up on close event
      }
    }
  }
}

function sendWsToClient(clientIdOrVisitorId, payload) {
  if (!clientIdOrVisitorId || !payload || wsClientRegistry.size === 0) return false;
  const serialized = JSON.stringify(stripUndefinedDeep(payload));
  let sent = false;
  for (const client of wsClientRegistry) {
    if (
      client.ws &&
      client.ws.readyState === 1 &&
      (client.clientId === clientIdOrVisitorId || client.visitorId === clientIdOrVisitorId)
    ) {
      try {
        client.ws.send(serialized);
        sent = true;
      } catch {
        // Closed socket cleaned up on close event
      }
    }
  }
  return sent;
}

async function ensureAdminRegisteredInFirestore(visitorId, username = '運営者') {
  if (!firestoreDb || !visitorId) return false;
  try {
    const admins = await loadAdminsMap();
    if (admins[visitorId]?.existsInFirestore && Number(admins[visitorId]?.codeVersion) === 2) {
      return true;
    }
    await firestoreDb.setDoc('admins', visitorId, {
      visitorId,
      username: sanitizePresenceUsername(username),
      verified: true,
      codeVersion: 2,
      serverAuth: FIRESTORE_SERVER_AUTH,
      verifiedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    adminsCache = { fetchedAt: 0, map: null };
    return true;
  } catch {
    return false;
  }
}

function loadOrCreateServerSecret() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const secretFile = path.join(DATA_DIR, 'hmac.key');
    if (fs.existsSync(secretFile)) {
      const hex = fs.readFileSync(secretFile, 'utf8').trim();
      if (/^[0-9a-f]{64}$/i.test(hex)) {
        return Buffer.from(hex, 'hex');
      }
    }
    const generated = crypto.randomBytes(32);
    fs.writeFileSync(secretFile, generated.toString('hex'), { mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32);
  }
}

const SESSION_SECRET = loadOrCreateServerSecret();
const failedCodeAttempts = new Map();

app.use(express.json({ limit: '64kb' }));
app.use(express.text({ type: 'text/plain', limit: '16kb' }));

// Block HTTP access to server scripts, security files, rules, tests, and local server data
const BLOCKED_STATIC_PATHS = new Set([
  '/server.js',
  '/package.json',
  '/bun.lock',
  '/eslint.config.mjs',
  '/firestore.rules',
  '/firestore.rules.test.ts',
  '/draft_firestore.rules',
  '/security_spec.md',
  '/firebase-blueprint.json',
]);

app.use((req, res, next) => {
  const reqPath = (req.path || '').toLowerCase();
  if (
    BLOCKED_STATIC_PATHS.has(reqPath) ||
    reqPath.startsWith('/.env') ||
    reqPath.startsWith('/.aistudio') ||
    reqPath.startsWith('/.data') ||
    reqPath.startsWith('/tests') ||
    reqPath.startsWith('/node_modules')
  ) {
    res.status(404).end();
    return;
  }
  next();
});

function parseCookies(req) {
  const header = req.headers.cookie;
  const cookies = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

function isHttpsRequest(req) {
  const xfProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return req.secure || xfProto.includes('https');
}

function signPayload(payloadObj) {
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedPayload(token) {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function setHttpOnlyCookie(req, res, name, value, maxAgeMs) {
  const sameSiteAttrs = isHttpsRequest(req)
    ? 'SameSite=None; Secure; Partitioned'
    : 'SameSite=Lax';
  res.append(
    'Set-Cookie',
    `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; ${sameSiteAttrs}; Max-Age=${Math.floor(maxAgeMs / 1000)}`
  );
}

function clearCookie(req, res, name) {
  const sameSiteAttrs = isHttpsRequest(req)
    ? 'SameSite=None; Secure; Partitioned'
    : 'SameSite=Lax';
  res.append('Set-Cookie', `${name}=; Path=/; HttpOnly; ${sameSiteAttrs}; Max-Age=0`);
}

function readJsonArray(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readJsonObject(filePath) {
  try {
    if (!fs.existsSync(filePath)) return {};
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${filePath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, filePath);
}

function getExistingVisitorFromRequest(req) {
  const headerToken = req.get('x-visitor-key');
  const cookies = parseCookies(req);
  for (const candidate of [headerToken, cookies.bt_visitor]) {
    const parsed = verifySignedPayload(candidate);
    if (parsed && typeof parsed.vid === 'string' && /^[a-f0-9]{24}$/.test(parsed.vid)) {
      return { visitorId: parsed.vid, visitorKey: candidate };
    }
  }
  return null;
}

function getOrIssueVisitor(req, res) {
  const existing = getExistingVisitorFromRequest(req);
  if (existing) {
    setHttpOnlyCookie(req, res, 'bt_visitor', existing.visitorKey, VISITOR_COOKIE_TTL_MS);
    return existing;
  }
  const vid = crypto.randomBytes(12).toString('hex');
  const visitorKey = signPayload({ vid, iat: Date.now() });
  setHttpOnlyCookie(req, res, 'bt_visitor', visitorKey, VISITOR_COOKIE_TTL_MS);
  return { visitorId: vid, visitorKey };
}

async function loadAdminsMap(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && adminsCache.map && now - adminsCache.fetchedAt < FIRESTORE_CACHE_TTL_MS) {
    return adminsCache.map;
  }

  const localAdmins = readJsonObject(ADMINS_FILE);
  if (!firestoreDb) {
    const filtered = {};
    for (const [vid, entry] of Object.entries(localAdmins || {})) {
      if (entry && entry.verified === true && Number(entry.codeVersion) === 2) {
        filtered[vid] = entry;
      }
    }
    return filtered;
  }

  try {
    const docs = await firestoreDb.queryEq('admins', 'serverAuth', FIRESTORE_SERVER_AUTH);
    const map = {};
    for (const docSnap of docs) {
      const data = docSnap.data || {};
      const isCurrentVersion = Number(data.codeVersion) === 2;
      map[docSnap.id] = {
        verified: Boolean(data.verified) && isCurrentVersion,
        codeVersion: Number(data.codeVersion) || 1,
        username: typeof data.username === 'string' ? data.username : 'プレイヤー',
        existsInFirestore: true,
      };
    }
    // Merge locally verified entries not yet visible in Firestore (e.g., transient write failure)
    for (const [vid, localEntry] of Object.entries(localAdmins)) {
      if (!map[vid] && localEntry && localEntry.verified === true && Number(localEntry.codeVersion) === 2) {
        map[vid] = {
          verified: true,
          codeVersion: 2,
          username: typeof localEntry.username === 'string' ? localEntry.username : 'プレイヤー',
          existsInFirestore: false,
        };
      }
    }

    adminsCache = { fetchedAt: now, map };

    // Keep local cache synchronized with Firestore source of truth
    const syncedLocal = {};
    for (const [vid, entry] of Object.entries(map)) {
      if (entry.verified && Number(entry.codeVersion) === 2) {
        syncedLocal[vid] = { verified: true, codeVersion: 2, username: entry.username };
      }
    }
    writeJsonAtomic(ADMINS_FILE, syncedLocal);
    return map;
  } catch (err) {
    console.warn('Firestore admins read fallback to local cache:', err?.message || err);
    return localAdmins;
  }
}

async function loadQuotasMap(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && quotasCache.map && now - quotasCache.fetchedAt < FIRESTORE_CACHE_TTL_MS) {
    return quotasCache.map;
  }
  if (!firestoreDb) {
    return {};
  }
  try {
    const docs = await firestoreDb.queryEq('surveyQuotas', 'serverAuth', FIRESTORE_SERVER_AUTH);
    const map = {};
    for (const docSnap of docs) {
      const data = docSnap.data || {};
      map[docSnap.id] = {
        year: Number(data.year),
        month: Number(data.month),
        day: Number(data.day),
        count: Number(data.count) || 0,
        existsInFirestore: true,
      };
    }
    quotasCache = { fetchedAt: now, map };
    return map;
  } catch (err) {
    console.warn('Firestore quotas read fallback to local cache:', err?.message || err);
    return {};
  }
}

async function loadPresenceMap(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && presenceCache.map && now - presenceCache.fetchedAt < PRESENCE_CACHE_TTL_MS) {
    return presenceCache.map;
  }

  const localPresence = readJsonObject(PRESENCE_FILE);
  if (!firestoreDb) {
    return localPresence;
  }

  try {
    const docs = await firestoreDb.queryEq('presence', 'presenceScope', PRESENCE_SCOPE);
    const map = {};
    for (const docSnap of docs) {
      const normalized = normalizePresenceDoc(docSnap.id, docSnap.data);
      map[docSnap.id] = {
        ...normalized,
        existsInFirestore: true,
      };
    }
    presenceCache = { fetchedAt: now, map };
    writeJsonAtomic(PRESENCE_FILE, map);
    return map;
  } catch (err) {
    console.warn('Firestore presence read fallback to local cache:', err?.message || err);
    return localPresence;
  }
}

async function getValidAdminPayloadAsync(req) {
  const headerToken = req.get('x-admin-key');
  const cookies = parseCookies(req);
  const admins = await loadAdminsMap();

  for (const candidate of [headerToken, cookies.bt_admin]) {
    const payload = verifySignedPayload(candidate);
    if (
      payload &&
      payload.role === 'admin' &&
      Number(payload.ver) === 2 &&
      typeof payload.vid === 'string' &&
      typeof payload.exp === 'number' &&
      payload.exp > Date.now() &&
      admins[payload.vid] &&
      admins[payload.vid].verified === true &&
      Number(admins[payload.vid].codeVersion) === 2
    ) {
      return { payload, token: candidate };
    }
  }

  const visitor = getExistingVisitorFromRequest(req);
  if (
    visitor &&
    admins[visitor.visitorId] &&
    admins[visitor.visitorId].verified === true &&
    Number(admins[visitor.visitorId].codeVersion) === 2
  ) {
    return { payload: { role: 'admin', ver: 2, vid: visitor.visitorId }, token: null };
  }
  return null;
}

async function isAdminRequestAsync(req) {
  return Boolean(await getValidAdminPayloadAsync(req));
}

function getClientIpKey(req) {
  const ip = String(req.ip || req.socket?.remoteAddress || 'unknown');
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

function getLocalDailyUsedCount(localQuotas, visitorId, ipKey, dayKey) {
  const vKey = `v:${visitorId}`;
  const iKey = `ip:${ipKey}`;
  const vCount = localQuotas[vKey] && localQuotas[vKey].day === dayKey ? localQuotas[vKey].count : 0;
  const iCount = localQuotas[iKey] && localQuotas[iKey].day === dayKey ? localQuotas[iKey].count : 0;
  return Math.max(vCount, iCount);
}

// Admin Status & Code Verification Endpoints (HttpOnly cookie + signed Web Storage Key + Firestore)
app.get('/api/admin/status', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const visitor = getOrIssueVisitor(req, res);
  const adminMatch = await getValidAdminPayloadAsync(req);
  if (adminMatch) {
    const adminKey =
      adminMatch.token ||
      signPayload({
        role: 'admin',
        ver: 2,
        vid: adminMatch.payload.vid,
        exp: Date.now() + ADMIN_SESSION_TTL_MS,
        nonce: crypto.randomBytes(8).toString('hex'),
      });
    setHttpOnlyCookie(req, res, 'bt_admin', adminKey, ADMIN_SESSION_TTL_MS);
    const admins = await loadAdminsMap();
    const adminVid = adminMatch.payload.vid;
    if (firestoreDb && adminVid && !admins[adminVid]?.existsInFirestore) {
      try {
        await firestoreDb.setDoc('admins', adminVid, {
          visitorId: adminVid,
          username: admins[adminVid]?.username || 'プレイヤー',
          verified: true,
          codeVersion: 2,
          serverAuth: FIRESTORE_SERVER_AUTH,
          verifiedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        adminsCache = { fetchedAt: 0, map: null };
      } catch {
        // Non-fatal fallback
      }
    }
    res.json({
      isAdmin: true,
      adminKey,
      visitorKey: visitor.visitorKey,
      visitorId: adminVid || visitor.visitorId,
      adminChannel: FIRESTORE_ADMIN_CHANNEL,
    });
    return;
  }
  clearCookie(req, res, 'bt_admin');
  res.json({ isAdmin: false, visitorKey: visitor.visitorKey, visitorId: visitor.visitorId });
});

app.post('/api/admin/verify-code', async (req, res) => {
  const existingVisitor = getExistingVisitorFromRequest(req);
  const ipKey = getClientIpKey(req);
  const attemptKey = `${ipKey}:${existingVisitor?.visitorId || 'anon'}`;
  const now = Date.now();
  const attempt = failedCodeAttempts.get(attemptKey);
  if (attempt && attempt.lockUntil > now) {
    res.status(429).json({
      ok: false,
      error: '試行回数が上限に達しました。しばらく待ってから再度お試しください。',
    });
    return;
  }

  const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
  if (!verifyAdminCodeDigest(rawCode)) {
    const nextCount = attempt && attempt.lockUntil <= now ? attempt.count + 1 : 1;
    failedCodeAttempts.set(attemptKey, {
      count: nextCount,
      lockUntil: nextCount >= MAX_CODE_ATTEMPTS ? now + CODE_LOCKOUT_MS : 0,
    });
    res.status(403).json({ ok: false, error: 'コードが正しくありません。' });
    return;
  }

  failedCodeAttempts.delete(attemptKey);
  const { visitorId, visitorKey } = getOrIssueVisitor(req, res);
  const username =
    (typeof req.body?.username === 'string' ? req.body.username.trim() : '').slice(
      0,
      SURVEY_NAME_MAX
    ) || 'プレイヤー';

  const existingAdmins = await loadAdminsMap(true);
  let persistedInFirestore = Boolean(existingAdmins[visitorId]?.existsInFirestore);

  if (firestoreDb && !firestoreDb.isQuotaPaused()) {
    try {
      if (existingAdmins[visitorId]?.existsInFirestore) {
        await firestoreDb.updateDoc('admins', visitorId, {
          username,
          verified: true,
          codeVersion: 2,
          updatedAt: serverTimestamp(),
        });
      } else {
        await firestoreDb.setDoc('admins', visitorId, {
          visitorId,
          username,
          verified: true,
          codeVersion: 2,
          serverAuth: FIRESTORE_SERVER_AUTH,
          verifiedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      persistedInFirestore = true;
    } catch (err) {
      console.error('Failed to persist admin verification in Firestore:', err);
    }
  }

  const localAdmins = readJsonObject(ADMINS_FILE);
  localAdmins[visitorId] = {
    verified: true,
    codeVersion: 2,
    username,
    verifiedAt: new Date(now).toISOString(),
  };
  writeJsonAtomic(ADMINS_FILE, localAdmins);

  adminsCache = {
    fetchedAt: now,
    map: {
      ...(existingAdmins && typeof existingAdmins === 'object' ? existingAdmins : {}),
      [visitorId]: {
        verified: true,
        codeVersion: 2,
        username,
        existsInFirestore: persistedInFirestore,
      },
    },
  };

  const adminKey = signPayload({
    role: 'admin',
    ver: 2,
    vid: visitorId,
    exp: now + ADMIN_SESSION_TTL_MS,
    nonce: crypto.randomBytes(8).toString('hex'),
  });
  setHttpOnlyCookie(req, res, 'bt_admin', adminKey, ADMIN_SESSION_TTL_MS);
  res.json({
    ok: true,
    isAdmin: true,
    adminKey,
    visitorKey,
    visitorId,
    adminChannel: FIRESTORE_ADMIN_CHANNEL,
  });
});

app.post('/api/admin/logout', async (req, res) => {
  const localAdmins = readJsonObject(ADMINS_FILE);
  const targetVids = new Set();

  const adminMatch = await getValidAdminPayloadAsync(req);
  if (adminMatch?.payload?.vid) targetVids.add(adminMatch.payload.vid);
  const visitor = getExistingVisitorFromRequest(req);
  if (visitor?.visitorId) targetVids.add(visitor.visitorId);

  const existingAdmins = await loadAdminsMap(true);
  let localChanged = false;
  for (const vid of targetVids) {
    if (localAdmins[vid]) {
      delete localAdmins[vid];
      localChanged = true;
    }
    if (existingAdmins[vid]) {
      existingAdmins[vid] = { ...existingAdmins[vid], verified: false };
    }
    if (firestoreDb && existingAdmins[vid]?.existsInFirestore) {
      try {
        await firestoreDb.updateDoc('admins', vid, {
          verified: false,
          codeVersion: 2,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        console.error('Failed to update admin logout in Firestore:', err);
      }
    }
  }
  adminsCache = { fetchedAt: Date.now(), map: existingAdmins };
  if (localChanged) {
    writeJsonAtomic(ADMINS_FILE, localAdmins);
  }

  clearCookie(req, res, 'bt_admin');
  res.json({ ok: true, isAdmin: false });
});

// Survey Quota, Real-Time Firestore Submission & Admin-Only Read Endpoints
app.get('/api/surveys/quota', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { visitorId, visitorKey } = getOrIssueVisitor(req, res);
  const ipKey = getClientIpKey(req);
  const jst = getJstDateParts();

  const localQuotas = readJsonObject(QUOTAS_FILE);
  const localUsed = getLocalDailyUsedCount(localQuotas, visitorId, ipKey, jst.dayKey);

  const fsQuotas = await loadQuotasMap();
  const fsDoc = fsQuotas[visitorId];
  const fsSameDay =
    fsDoc && fsDoc.year === jst.year && fsDoc.month === jst.month && fsDoc.day === jst.day;
  const fsUsed = fsSameDay ? fsDoc.count : 0;

  const used = Math.max(localUsed, fsUsed);
  const quota = computeRemainingQuota(used, SURVEY_DAILY_LIMIT);
  res.json({
    ...quota,
    dayKey: jst.dayKey,
    visitorKey,
  });
});

app.post('/api/surveys', async (req, res) => {
  const { visitorId, visitorKey } = getOrIssueVisitor(req, res);
  const ipKey = getClientIpKey(req);
  const jst = getJstDateParts();

  const parsed = sanitizeSurveyInput(req.body?.authorName, req.body?.content);
  if (!parsed.isValid) {
    res.status(400).json({ ok: false, error: '追加して欲しい内容を入力してください。' });
    return;
  }

  const localQuotas = readJsonObject(QUOTAS_FILE);
  const localUsed = getLocalDailyUsedCount(localQuotas, visitorId, ipKey, jst.dayKey);

  const fsQuotas = await loadQuotasMap(true);
  const fsDoc = fsQuotas[visitorId];
  const fsSameDay =
    fsDoc && fsDoc.year === jst.year && fsDoc.month === jst.month && fsDoc.day === jst.day;
  const fsUsed = fsSameDay ? fsDoc.count : 0;

  const used = Math.max(localUsed, fsUsed);
  if (used >= SURVEY_DAILY_LIMIT) {
    res.status(429).json({
      ok: false,
      error: '本日の送信上限（1日3回まで）に達しました。また明日お送りください。',
      ...computeRemainingQuota(used, SURVEY_DAILY_LIMIT),
      dayKey: jst.dayKey,
      visitorKey,
    });
    return;
  }

  const surveyId = crypto.randomUUID();
  const isAdminVerified = await isAdminRequestAsync(req);
  const nextLocalUsed = used + 1;
  const nextFsCount = fsSameDay ? fsUsed + 1 : 1;
  const createdAtIso = new Date().toISOString();

  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      const batch = firestoreDb.writeBatch();

      batch.set('surveyQuotas', visitorId, {
        visitorId,
        year: jst.year,
        month: jst.month,
        day: jst.day,
        count: nextFsCount,
        lastSurveyId: surveyId,
        serverAuth: FIRESTORE_SERVER_AUTH,
        updatedAt: serverTimestamp(),
      });

      batch.set('surveys', surveyId, {
        visitorId,
        authorName: parsed.authorName,
        content: parsed.content,
        isAdminVerified,
        adminChannel: FIRESTORE_ADMIN_CHANNEL,
        createdAt: serverTimestamp(),
      });

      await batch.commit();
      quotasCache = { fetchedAt: 0, map: null };
      firestoreSynced = true;
    } catch (err) {
      console.warn('Survey saved to local server store (Firestore fallback):', err?.message || err);
    }
  }

  localQuotas[`v:${visitorId}`] = { day: jst.dayKey, count: nextLocalUsed };
  localQuotas[`ip:${ipKey}`] = { day: jst.dayKey, count: nextLocalUsed };
  writeJsonAtomic(QUOTAS_FILE, localQuotas);

  const surveys = readJsonArray(SURVEYS_FILE);
  const entry = {
    id: surveyId,
    authorName: parsed.authorName,
    content: parsed.content,
    isAdminVerified,
    createdAt: createdAtIso,
  };
  surveys.unshift(entry);
  writeJsonAtomic(SURVEYS_FILE, surveys.slice(0, 500));

  broadcastWs({
    type: 'survey_update',
    survey: entry,
    storage: firestoreSynced ? 'cloud' : 'server_local',
  });

  res.status(201).json({
    ok: true,
    id: surveyId,
    authorName: parsed.authorName,
    content: parsed.content,
    isAdminVerified,
    createdAt: createdAtIso,
    firestoreSynced,
    storage: firestoreSynced ? 'cloud' : 'server_local',
    ...computeRemainingQuota(nextLocalUsed, SURVEY_DAILY_LIMIT),
    dayKey: jst.dayKey,
    visitorKey,
  });
});

app.get('/api/surveys', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!(await isAdminRequestAsync(req))) {
    res.status(403).json({ ok: false, error: '管理者認証が必要です。' });
    return;
  }

  const localSurveys = readJsonArray(SURVEYS_FILE);
  if (firestoreDb) {
    try {
      const docs = await firestoreDb.queryEq('surveys', 'adminChannel', FIRESTORE_ADMIN_CHANNEL);
      const mergedMap = new Map();
      for (const docSnap of docs) {
        const norm = normalizeSurveyDoc(docSnap.id, docSnap.data);
        if (norm.id) mergedMap.set(norm.id, norm);
      }
      for (const localItem of localSurveys) {
        if (localItem && localItem.id && !mergedMap.has(localItem.id)) {
          mergedMap.set(localItem.id, localItem);
        }
      }
      res.json({ ok: true, items: sortSurveysDesc(Array.from(mergedMap.values())) });
      return;
    } catch (err) {
      console.warn('Firestore surveys list fallback to local cache:', err?.message || err);
    }
  }

  res.json({ ok: true, items: localSurveys });
});

function resolvePresenceDocId(rawPresenceId, fallbackVisitorId = '') {
  if (typeof rawPresenceId === 'string' && /^[a-f0-9]{24}$/.test(rawPresenceId.trim())) {
    return rawPresenceId.trim();
  }
  return fallbackVisitorId;
}

// Real-Time Presence (Online + Daily JST Login Reset at 00:00 JST)
app.get('/api/presence', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const existingVisitor = getExistingVisitorFromRequest(req);
  const headerPresenceId = resolvePresenceDocId(req.get('x-presence-id'), '');
  const selfId = headerPresenceId || existingVisitor?.visitorId || '';
  const map = await loadPresenceMap(false);
  const records = Object.values(map);
  const serverNowMs = Date.now();
  const split = splitPresenceRecords(records, serverNowMs, selfId);
  res.json({ ok: true, serverNowMs, records, ...split });
});

app.post('/api/presence/heartbeat', async (req, res) => {
  const { visitorId, visitorKey } = getOrIssueVisitor(req, res);
  const presenceDocId = resolvePresenceDocId(req.body?.presenceId, visitorId);
  const username = sanitizePresenceUsername(req.body?.username);
  const isAdminVerified = await isAdminRequestAsync(req);
  const nowMs = Date.now();
  const dayKey = getJstDateParts(nowMs).dayKey;
  const nowIso = new Date(nowMs).toISOString();

  let existingMap = await loadPresenceMap();
  if (!existingMap[presenceDocId]) {
    existingMap = await loadPresenceMap(true);
  }
  const existingDoc = existingMap[presenceDocId];
  let firestoreSynced = false;
  const localPresencePre = readJsonObject(PRESENCE_FILE);
  const prevLocalPre = localPresencePre[presenceDocId];
  const needsFsWrite =
    !existingDoc ||
    !existingDoc.existsInFirestore ||
    existingDoc.dayKey !== dayKey ||
    existingDoc.username !== username ||
    existingDoc.isAdminVerified !== isAdminVerified ||
    existingDoc.isOnline !== true ||
    nowMs - (Number(prevLocalPre?.lastFsWriteAtMs) || 0) >= PRESENCE_FS_WRITE_MIN_INTERVAL_MS;

  if (firestoreDb && !firestoreDb.isQuotaPaused() && needsFsWrite) {
    try {
      const batch = firestoreDb.writeBatch();

      batch.set('presenceGates', presenceDocId, {
        visitorId: presenceDocId,
        serverAuth: FIRESTORE_SERVER_AUTH,
        updatedAt: serverTimestamp(),
      });

      if (!existingDoc || !existingDoc.existsInFirestore) {
        batch.set('presence', presenceDocId, {
          visitorId: presenceDocId,
          username,
          isAdminVerified,
          dayKey,
          isOnline: true,
          presenceScope: PRESENCE_SCOPE,
          lastLoginAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });
      } else if (existingDoc.dayKey !== dayKey) {
        batch.update('presence', presenceDocId, {
          username,
          isAdminVerified,
          dayKey,
          isOnline: true,
          lastLoginAt: serverTimestamp(),
          lastSeenAt: serverTimestamp(),
        });
      } else {
        batch.update('presence', presenceDocId, {
          username,
          isAdminVerified,
          isOnline: true,
          lastSeenAt: serverTimestamp(),
        });
      }

      await batch.commit();
      firestoreSynced = true;
    } catch (err) {
      console.error('Failed to persist presence heartbeat in Firestore:', err);
    }
  }

  const localPresence = readJsonObject(PRESENCE_FILE);
  const prevLocal = localPresence[presenceDocId];
  const lastLoginAt =
    existingDoc && existingDoc.dayKey === dayKey && existingDoc.lastLoginAt
      ? existingDoc.lastLoginAt
      : prevLocal && prevLocal.dayKey === dayKey && prevLocal.lastLoginAt
        ? prevLocal.lastLoginAt
        : nowIso;
  const lastLoginAtMs =
    existingDoc && existingDoc.dayKey === dayKey && existingDoc.lastLoginAtMs
      ? existingDoc.lastLoginAtMs
      : prevLocal && prevLocal.dayKey === dayKey && prevLocal.lastLoginAtMs
        ? prevLocal.lastLoginAtMs
        : nowMs;

  const record = {
    visitorId: presenceDocId,
    username,
    isAdminVerified,
    dayKey,
    isOnline: true,
    lastLoginAt,
    lastLoginAtMs,
    lastSeenAt: nowIso,
    lastSeenAtMs: nowMs,
    lastFsWriteAtMs: firestoreSynced ? nowMs : (Number(prevLocal?.lastFsWriteAtMs) || 0),
    existsInFirestore: Boolean(existingDoc?.existsInFirestore || firestoreSynced),
  };
  localPresence[presenceDocId] = record;
  writeJsonAtomic(PRESENCE_FILE, localPresence);
  if (presenceCache.map) {
    presenceCache.map[presenceDocId] = record;
  } else {
    presenceCache = { fetchedAt: nowMs, map: { ...localPresence } };
  }

  broadcastWs({
    type: 'presence_update',
    serverNowMs: nowMs,
    record,
  });

  res.json({
    ok: true,
    serverNowMs: nowMs,
    visitorId: presenceDocId,
    visitorKey,
    dayKey,
    firestoreSynced,
    record,
  });
});

app.post('/api/presence/leave', async (req, res) => {
  let parsedBody = req.body;
  if (typeof parsedBody === 'string') {
    try {
      parsedBody = JSON.parse(parsedBody);
    } catch {
      parsedBody = {};
    }
  }
  const bodyToken = typeof parsedBody?.visitorKey === 'string' ? parsedBody.visitorKey : '';
  const candidate = req.get('x-visitor-key') || parseCookies(req).bt_visitor || bodyToken;
  const parsed = verifySignedPayload(candidate);
  const signedVisitorId =
    parsed && typeof parsed.vid === 'string' && /^[a-f0-9]{24}$/.test(parsed.vid)
      ? parsed.vid
      : '';
  const presenceDocId = resolvePresenceDocId(parsedBody?.presenceId, signedVisitorId);
  if (!presenceDocId) {
    res.json({ ok: true });
    return;
  }

  let existingMap = await loadPresenceMap();
  if (!existingMap[presenceDocId]) {
    existingMap = await loadPresenceMap(true);
  }
  const existingDoc = existingMap[presenceDocId];

  if (firestoreDb && existingDoc?.existsInFirestore) {
    try {
      const batch = firestoreDb.writeBatch();
      batch.set('presenceGates', presenceDocId, {
        visitorId: presenceDocId,
        serverAuth: FIRESTORE_SERVER_AUTH,
        updatedAt: serverTimestamp(),
      });
      batch.update('presence', presenceDocId, {
        isOnline: false,
        lastSeenAt: serverTimestamp(),
      });
      await batch.commit();
    } catch (err) {
      console.error('Failed to update presence leave in Firestore:', err);
    }
  }

  const localPresence = readJsonObject(PRESENCE_FILE);
  if (localPresence[presenceDocId]) {
    localPresence[presenceDocId].isOnline = false;
    localPresence[presenceDocId].lastSeenAt = new Date().toISOString();
    localPresence[presenceDocId].lastSeenAtMs = Date.now();
    writeJsonAtomic(PRESENCE_FILE, localPresence);
    if (presenceCache.map && presenceCache.map[presenceDocId]) {
      presenceCache.map[presenceDocId] = { ...localPresence[presenceDocId] };
    }
    broadcastWs({
      type: 'presence_update',
      serverNowMs: Date.now(),
      record: localPresence[presenceDocId],
    });
  }

  res.json({ ok: true });
});

// =========================================================================
// Real-Time Multiplayer Party Rooms, SSE Stream & Authoritative Battle API
// =========================================================================
const partyRooms = new Map();
const partyStreams = new Map();
const pendingDisconnectTimers = new Map();

function sanitizeClientTokenId(raw) {
  if (typeof raw !== 'string') return '';
  const clean = raw.trim();
  return /^[a-zA-Z0-9_\-]{6,128}$/.test(clean) ? clean : '';
}

function sanitizeAvatarPixels(rawPixels) {
  if (!Array.isArray(rawPixels) || rawPixels.length !== 256) return null;
  return rawPixels.map((c) => (typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : '#FFFFFF'));
}

function parseBeaconOrJsonBody(req) {
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }
  return body && typeof body === 'object' ? body : {};
}

function serializePartyMember(m, idx) {
  return {
    memberId: m.memberId,
    username: m.username,
    isAdminVerified: Boolean(m.isAdminVerified),
    pixels: m.pixels || null,
    equippedBalls: [...m.equippedBalls],
    ballLevels: m.ballLevels && typeof m.ballLevels === 'object' ? { ...m.ballLevels } : {},
    highestRarity: m.highestRarity,
    orderIndex: idx,
    isLeader: idx === 0,
  };
}

function serializePartyRoom(room, { includeBattle = true } = {}) {
  const members = room.members.map((m, idx) => serializePartyMember(m, idx));
  return {
    roomId: room.roomId,
    roomName: room.roomName,
    leaderId: room.leaderId,
    leaderName: room.leaderName,
    maxMembers: PARTY_MAX_MEMBERS,
    memberCount: members.length,
    status: room.status,
    members,
    chatMessages: Array.isArray(room.chatMessages) ? room.chatMessages.slice(-50) : [],
    ...(includeBattle && room.battle ? { battle: stripUndefinedDeep(room.battle) } : {}),
  };
}

function getPublicPartyRoomsList() {
  const list = [];
  for (const room of partyRooms.values()) {
    if (room.members.length === 0) continue;
    list.push(serializePartyRoom(room, { includeBattle: false }));
  }
  list.sort((a, b) => {
    const ra = partyRooms.get(a.roomId);
    const rb = partyRooms.get(b.roomId);
    return (rb?.createdAtMs || 0) - (ra?.createdAtMs || 0);
  });
  return list;
}

function sendSsePayload(streamEntry, payload) {
  if (!streamEntry || !streamEntry.res || streamEntry.res.writableEnded) return;
  try {
    streamEntry.res.write(`data: ${JSON.stringify(stripUndefinedDeep(payload))}\n\n`);
  } catch {
    // Broken SSE pipe cleaned up on close
  }
}

function findPartyStreamById(idOrVisitorId) {
  if (!idOrVisitorId) return null;
  const direct = partyStreams.get(idOrVisitorId);
  if (direct) return direct;
  for (const entry of partyStreams.values()) {
    if (entry.visitorId && entry.visitorId === idOrVisitorId) {
      return entry;
    }
  }
  return null;
}

function sendPartyEventToClient(clientId, payload) {
  const entry = partyStreams.get(clientId);
  let sent = false;
  if (entry) {
    sendSsePayload(entry, payload);
    sent = true;
  }
  for (const candidate of partyStreams.values()) {
    if (candidate.visitorId && candidate.visitorId === clientId && candidate !== entry) {
      sendSsePayload(candidate, payload);
      sent = true;
    }
  }
  // Always mirror real-time trade/party events to WebSocket clients
  if (sendWsToClient(clientId, payload)) {
    sent = true;
  }
  return sent;
}

function broadcastToRoom(room, payload, excludeMemberId = '') {
  if (!room) return;
  for (const member of room.members) {
    if (excludeMemberId && member.memberId === excludeMemberId) continue;
    sendPartyEventToClient(member.memberId, payload);
  }
}

function broadcastPartyLobby() {
  const rooms = getPublicPartyRoomsList();
  const payload = { type: 'party_rooms_snapshot', rooms };
  for (const streamEntry of partyStreams.values()) {
    sendSsePayload(streamEntry, payload);
  }
}

function syncPartyRoomToFirestore(room, { isClosed = false } = {}) {
  if (!firestoreDb || !room) return Promise.resolve();
  const prevChain = room.firestoreSyncChain || Promise.resolve();
  const nextChain = prevChain
    .catch(() => {})
    .then(async () => {
      try {
        const bannedIds = Array.from(new Set([...room.bannedTabKeys, ...room.bannedVisitorIds])).slice(
          0,
          PARTY_BANNED_LIMIT
        );
        const activeMembers = isClosed ? [] : room.members.slice(0, PARTY_MAX_MEMBERS);
        const memberNames = activeMembers.map((m) => m.username);
        const members = activeMembers.map((m) => ({
          memberId: m.memberId,
          tabProfileKey: m.tabProfileKey || m.memberId,
          visitorId: m.visitorId || '',
          username: m.username,
          isAdminVerified: Boolean(m.isAdminVerified),
          avatarHex: encodeAvatarHex(m.pixels),
          equippedBalls: [...m.equippedBalls],
          ballLevels: m.ballLevels && typeof m.ballLevels === 'object' ? { ...m.ballLevels } : {},
          highestRarity: m.highestRarity || 'common',
        }));
        room.eventSeq = (Number(room.eventSeq) || 0) + (room.syncedToFirestore ? 1 : 0);
        const nextEventSeq = Number(room.eventSeq) || 0;
        const battlePayload =
          !isClosed && room.battle && room.battle.status && room.battle.status !== 'none'
            ? stripUndefinedDeep(room.battle)
            : { status: 'none' };
        const lastEventPayload = { seq: nextEventSeq, type: 'server_sync' };
        const basePayload = {
          roomId: room.roomId,
          roomName: room.roomName,
          leaderId: room.leaderId,
          leaderName: room.leaderName,
          maxMembers: PARTY_MAX_MEMBERS,
          memberCount: memberNames.length,
          memberNames,
          members,
          bannedIds,
          status: isClosed ? 'closed' : room.status,
          lobbyScope: isClosed ? 'closed_party' : PARTY_LOBBY_SCOPE,
          battle: battlePayload,
          eventSeq: nextEventSeq,
          lastEvent: lastEventPayload,
          serverAuth: FIRESTORE_SERVER_AUTH,
          updatedAt: serverTimestamp(),
        };
        if (!room.syncedToFirestore) {
          room.syncedToFirestore = true;
          await firestoreDb.setDoc('partyRooms', room.roomId, {
            ...basePayload,
            createdAt: serverTimestamp(),
          });
        } else {
          await firestoreDb.updateDoc('partyRooms', room.roomId, {
            roomName: basePayload.roomName,
            leaderId: basePayload.leaderId,
            leaderName: basePayload.leaderName,
            memberCount: basePayload.memberCount,
            memberNames: basePayload.memberNames,
            members: basePayload.members,
            bannedIds: basePayload.bannedIds,
            status: basePayload.status,
            lobbyScope: basePayload.lobbyScope,
            battle: basePayload.battle,
            eventSeq: basePayload.eventSeq,
            lastEvent: basePayload.lastEvent,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.warn('Firestore party room sync warning:', err?.message || err);
      }
    });
  room.firestoreSyncChain = nextChain;
  return nextChain;
}

function removeClientFromAnyParty(clientId, { tabProfileKey = '', targetRoomId = '', reason = 'left' } = {}) {
  let changed = false;
  for (const [roomId, room] of partyRooms.entries()) {
    if (targetRoomId && roomId !== targetRoomId) continue;
    const idx = room.members.findIndex(
      (m) =>
        (clientId && m.memberId === clientId) ||
        (!clientId && tabProfileKey && m.tabProfileKey === tabProfileKey)
    );
    if (idx === -1) continue;

    const [removed] = room.members.splice(idx, 1);
    changed = true;
    const wasInBattle = room.status === 'in_battle' && room.battle && room.battle.status === 'active';

    if (wasInBattle) {
      room.battle.status = 'aborted';
      room.battle.turn = 'finished';
      room.battle.abortedReason = 'member_left';
      room.battle.leftMemberName = removed.username;
      room.status = 'waiting';
    }

    if (room.members.length === 0) {
      partyRooms.delete(roomId);
      syncPartyRoomToFirestore(room, { isClosed: true });
      continue;
    }

    if (room.leaderId === removed.memberId || room.members[0].memberId !== room.leaderId) {
      room.leaderId = room.members[0].memberId;
      room.leaderName = room.members[0].username;
      room.leaderVisitorId = room.members[0].visitorId || '';
    }

    const serialized = serializePartyRoom(room, { includeBattle: false });
    if (wasInBattle) {
      broadcastToRoom(room, {
        type: 'party_battle_aborted',
        roomId,
        reason,
        leftMemberName: removed.username,
        room: serialized,
      });
      room.battle = null;
    } else {
      broadcastToRoom(room, {
        type: 'party_room_update',
        roomId,
        event: 'member_left',
        memberName: removed.username,
        room: serialized,
      });
    }
    syncPartyRoomToFirestore(room);
  }

  if (changed) {
    broadcastPartyLobby();
  }
  return changed;
}

app.get('/api/party/stream', (req, res) => {
  const clientId = sanitizeClientTokenId(String(req.query.clientId || ''));
  const tabProfileKey = sanitizeClientTokenId(String(req.query.tabProfileKey || ''));
  const visitorId = sanitizeClientTokenId(String(req.query.visitorId || ''));
  const username = sanitizePresenceUsername(String(req.query.username || ''));
  const highestRarity = String(req.query.highestRarity || 'common');
  if (!clientId) {
    res.status(400).json({ ok: false, error: 'clientIdが必要です。' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  try {
    res.write('retry: 1000\n\n');
  } catch {
    // Ignore
  }

  const existingTimer = pendingDisconnectTimers.get(clientId);
  if (existingTimer) {
    clearTimeout(existingTimer);
    pendingDisconnectTimers.delete(clientId);
  }

  const existingStream = partyStreams.get(clientId);
  if (existingStream && existingStream.keepAliveTimer) {
    clearInterval(existingStream.keepAliveTimer);
  }

  const keepAliveTimer = setInterval(() => {
    if (!res.writableEnded) {
      try {
        res.write(': keepalive\n\n');
      } catch {
        // Ignore closed stream
      }
    }
  }, 15000);

  const entry = {
    res,
    clientId,
    tabProfileKey,
    visitorId: visitorId || existingStream?.visitorId || '',
    username: username || existingStream?.username || 'プレイヤー',
    highestRarity: existingStream?.highestRarity || highestRarity || 'common',
    rarityCounts: existingStream?.rarityCounts || {},
    tradeRequestsEnabled: existingStream ? existingStream.tradeRequestsEnabled !== false : true,
    partyInvitesEnabled: existingStream ? existingStream.partyInvitesEnabled !== false : true,
    isAdminVerified: existingStream?.isAdminVerified || false,
    keepAliveTimer,
    connectedAt: Date.now(),
  };
  partyStreams.set(clientId, entry);

  sendSsePayload(entry, {
    type: 'party_rooms_snapshot',
    rooms: getPublicPartyRoomsList(),
  });

  for (const room of partyRooms.values()) {
    if (room.members.some((m) => m.memberId === clientId)) {
      const serialized = serializePartyRoom(room, { includeBattle: false });
      sendSsePayload(entry, {
        type: 'party_room_update',
        roomId: room.roomId,
        event: 'resync',
        room: serialized,
      });
      if (room.status === 'in_battle' && room.battle && room.battle.status === 'active') {
        sendSsePayload(entry, {
          type: 'party_battle_started',
          roomId: room.roomId,
          mode: room.battle.isEndless ? 'endless' : 'vs',
          room: serialized,
          battle: room.battle,
        });
      }
      break;
    }
  }

  req.on('close', () => {
    clearInterval(keepAliveTimer);
    const current = partyStreams.get(clientId);
    if (current === entry) {
      partyStreams.delete(clientId);
      const timer = setTimeout(() => {
        pendingDisconnectTimers.delete(clientId);
        if (!partyStreams.has(clientId)) {
          removeClientFromAnyParty(clientId, { reason: 'disconnect' });
        }
      }, 12000);
      pendingDisconnectTimers.set(clientId, timer);
    }
  });
});

app.get('/api/party/rooms', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, rooms: getPublicPartyRoomsList() });
});

app.get('/api/party/rooms/:roomId', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '部屋が見つかりません。' });
    return;
  }
  res.json({
    ok: true,
    room: serializePartyRoom(room, { includeBattle: false }),
    battle: room.battle || null,
  });
});

app.post('/api/party/rooms', async (req, res) => {
  const { visitorId, visitorKey } = getOrIssueVisitor(req, res);
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const tabProfileKey = sanitizeClientTokenId(body.tabProfileKey) || clientId;
  if (!clientId) {
    res.status(400).json({ ok: false, error: 'クライアントIDが不正です。' });
    return;
  }

  removeClientFromAnyParty(clientId, { reason: 'switch_room' });

  const username = sanitizePresenceUsername(body.username);
  const memberVisitorId = resolvePresenceDocId(body.visitorId, visitorId);
  const isAdminVerified = await isAdminRequestAsync(req);
  const equippedBalls = sanitizeEquippedBalls(body.equippedBalls, BALL_CATALOG);
  const highestRarity = resolveMemberHighestRarity(
    {
      ownedBalls: body.ownedBalls,
      ballCounts: body.ballCounts,
      equippedBalls,
    },
    BALL_CATALOG
  );
  const roomId = `room_${crypto.randomBytes(6).toString('hex')}`;
  const roomName = sanitizePartyRoomName(body.roomName, username);

  const ballLevels = sanitizeBallLevels(body.ballLevels, BALL_CATALOG, equippedBalls);
  const leaderMember = {
    memberId: clientId,
    tabProfileKey,
    visitorId: memberVisitorId,
    username,
    isAdminVerified,
    pixels: sanitizeAvatarPixels(body.pixels),
    equippedBalls,
    ballLevels,
    highestRarity,
    joinedAtMs: Date.now(),
  };

  const room = {
    roomId,
    roomName,
    leaderId: clientId,
    leaderName: username,
    leaderVisitorId: memberVisitorId,
    maxMembers: PARTY_MAX_MEMBERS,
    status: 'waiting',
    members: [leaderMember],
    bannedTabKeys: new Set(),
    bannedVisitorIds: new Set(),
    battle: null,
    createdAtMs: Date.now(),
    syncedToFirestore: false,
  };

  partyRooms.set(roomId, room);
  const serialized = serializePartyRoom(room, { includeBattle: false });
  broadcastPartyLobby();
  syncPartyRoomToFirestore(room);

  res.status(201).json({ ok: true, room: serialized, visitorKey });
});

app.post('/api/party/rooms/:roomId/join', async (req, res) => {
  const { visitorId, visitorKey } = getOrIssueVisitor(req, res);
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '指定された部屋が見つかりません。' });
    return;
  }

  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const tabProfileKey = sanitizeClientTokenId(body.tabProfileKey) || clientId;
  if (!clientId) {
    res.status(400).json({ ok: false, error: 'クライアントIDが不正です。' });
    return;
  }

  const memberVisitorId = resolvePresenceDocId(body.visitorId, visitorId);
  if (
    room.bannedTabKeys.has(tabProfileKey) ||
    (memberVisitorId && room.bannedVisitorIds.has(memberVisitorId))
  ) {
    res.status(403).json({ ok: false, error: 'この部屋からはバンされているため入れません。' });
    return;
  }

  const existingIdx = room.members.findIndex((m) => m.memberId === clientId);
  if (existingIdx !== -1) {
    res.json({ ok: true, room: serializePartyRoom(room), visitorKey });
    return;
  }

  if (room.status !== 'waiting') {
    res.status(409).json({ ok: false, error: 'バトル中のため入室できません。' });
    return;
  }

  if (room.members.length >= PARTY_MAX_MEMBERS) {
    res.status(409).json({ ok: false, error: 'この部屋は満員（最大4人）です。' });
    return;
  }

  removeClientFromAnyParty(clientId, { reason: 'switch_room' });

  const username = sanitizePresenceUsername(body.username);
  const isAdminVerified = await isAdminRequestAsync(req);
  const equippedBalls = sanitizeEquippedBalls(body.equippedBalls, BALL_CATALOG);
  const highestRarity = resolveMemberHighestRarity(
    {
      ownedBalls: body.ownedBalls,
      ballCounts: body.ballCounts,
      equippedBalls,
    },
    BALL_CATALOG
  );

  room.members.push({
    memberId: clientId,
    tabProfileKey,
    visitorId: memberVisitorId,
    username,
    isAdminVerified,
    pixels: sanitizeAvatarPixels(body.pixels),
    equippedBalls,
    ballLevels: sanitizeBallLevels(body.ballLevels, BALL_CATALOG, equippedBalls),
    highestRarity,
    joinedAtMs: Date.now(),
  });

  const serialized = serializePartyRoom(room, { includeBattle: false });
  broadcastToRoom(room, {
    type: 'party_room_update',
    roomId,
    event: 'member_joined',
    memberName: username,
    room: serialized,
  });
  broadcastPartyLobby();
  syncPartyRoomToFirestore(room);

  res.json({ ok: true, room: serialized, visitorKey });
});

app.post('/api/party/rooms/:roomId/invite', async (req, res) => {
  const { visitorId } = getOrIssueVisitor(req, res);
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '指定された部屋が見つかりません。' });
    return;
  }
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const sender = room.members.find((m) => m.memberId === clientId);
  if (!sender) {
    res.status(403).json({ ok: false, error: '部屋のメンバーのみ招待できます。' });
    return;
  }
  if (room.status !== 'waiting') {
    res.status(409).json({ ok: false, error: 'バトル中は招待できません。' });
    return;
  }
  if (room.members.length >= PARTY_MAX_MEMBERS) {
    res.status(409).json({ ok: false, error: 'この部屋は満員（最大4人）です。' });
    return;
  }

  const inviterVisitorId = resolvePresenceDocId(body.visitorId, sender.visitorId || visitorId);
  const inviterName = sanitizePresenceUsername(sender.username || body.inviterName);
  const targetVisitorId = sanitizeClientTokenId(body.targetVisitorId);
  const targetName = sanitizePresenceUsername(body.targetName);
  if (!targetVisitorId || targetVisitorId === inviterVisitorId) {
    res.status(400).json({ ok: false, error: '招待する相手が不正です。' });
    return;
  }
  if (room.members.some((m) => m.visitorId && m.visitorId === targetVisitorId)) {
    res.status(409).json({ ok: false, error: 'すでに部屋に参加しているプレイヤーです。' });
    return;
  }

  const inviteId = `inv_${crypto.randomBytes(6).toString('hex')}`;
  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      await (room.firestoreSyncChain || syncPartyRoomToFirestore(room));
      await firestoreDb.setDoc('partyInvites', inviteId, {
        inviteId,
        roomId: room.roomId,
        roomName: room.roomName,
        inviterVisitorId,
        inviterName,
        targetVisitorId,
        targetName,
        status: 'pending',
        inviteScope: 'public_invite',
        serverAuth: FIRESTORE_SERVER_AUTH,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      firestoreSynced = true;
    } catch (err) {
      console.warn('Firestore party invite write warning:', err?.message || err);
    }
  }

  res.status(201).json({
    ok: true,
    firestoreSynced,
    invite: {
      inviteId,
      roomId: room.roomId,
      roomName: room.roomName,
      inviterVisitorId,
      inviterName,
      targetVisitorId,
      targetName,
      status: 'pending',
      createdAtMs: Date.now(),
    },
  });
});

app.post('/api/party/rooms/:roomId/leave', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const body = parseBeaconOrJsonBody(req);
  const clientId = sanitizeClientTokenId(body.clientId);
  const tabProfileKey = sanitizeClientTokenId(body.tabProfileKey);
  removeClientFromAnyParty(clientId, { tabProfileKey, targetRoomId: roomId, reason: 'left' });
  res.json({ ok: true });
});

app.post('/api/party/leave', (req, res) => {
  const body = parseBeaconOrJsonBody(req);
  const clientId = sanitizeClientTokenId(body.clientId);
  const tabProfileKey = sanitizeClientTokenId(body.tabProfileKey);
  removeClientFromAnyParty(clientId, { tabProfileKey, reason: 'unload' });
  res.json({ ok: true });
});

app.post('/api/party/rooms/:roomId/sync-profile', async (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '部屋が見つかりません。' });
    return;
  }
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const member = room.members.find((m) => m.memberId === clientId);
  if (!member) {
    res.status(403).json({ ok: false, error: '部屋に参加していません。' });
    return;
  }

  member.username = sanitizePresenceUsername(body.username);
  member.isAdminVerified = await isAdminRequestAsync(req);
  const px = sanitizeAvatarPixels(body.pixels);
  if (px) member.pixels = px;
  member.equippedBalls = sanitizeEquippedBalls(body.equippedBalls, BALL_CATALOG);
  member.ballLevels = sanitizeBallLevels(body.ballLevels, BALL_CATALOG, member.equippedBalls);
  member.highestRarity = resolveMemberHighestRarity(
    {
      ownedBalls: body.ownedBalls,
      ballCounts: body.ballCounts,
      equippedBalls: member.equippedBalls,
    },
    BALL_CATALOG
  );
  if (room.leaderId === member.memberId) {
    room.leaderName = member.username;
  }

  const serialized = serializePartyRoom(room, { includeBattle: false });
  broadcastToRoom(room, {
    type: 'party_room_update',
    roomId,
    event: 'profile_updated',
    room: serialized,
  });
  broadcastPartyLobby();
  syncPartyRoomToFirestore(room);
  res.json({ ok: true, room: serialized });
});

app.post('/api/party/rooms/:roomId/kick', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '部屋が見つかりません。' });
    return;
  }
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const targetMemberId = sanitizeClientTokenId(body.targetMemberId);
  if (room.leaderId !== clientId) {
    res.status(403).json({ ok: false, error: 'リーダーのみ操作できます。' });
    return;
  }
  if (!targetMemberId || targetMemberId === clientId) {
    res.status(400).json({ ok: false, error: '対象メンバーが不正です。' });
    return;
  }
  if (room.status !== 'waiting') {
    res.status(409).json({ ok: false, error: 'バトル中はキックできません。' });
    return;
  }

  const idx = room.members.findIndex((m) => m.memberId === targetMemberId);
  if (idx === -1) {
    res.status(404).json({ ok: false, error: 'メンバーが見つかりません。' });
    return;
  }
  const [kicked] = room.members.splice(idx, 1);
  sendPartyEventToClient(kicked.memberId, {
    type: 'party_kicked',
    roomId,
    roomName: room.roomName,
  });

  const serialized = serializePartyRoom(room, { includeBattle: false });
  broadcastToRoom(room, {
    type: 'party_room_update',
    roomId,
    event: 'member_kicked',
    memberName: kicked.username,
    room: serialized,
  });
  broadcastPartyLobby();
  syncPartyRoomToFirestore(room);
  res.json({ ok: true, room: serialized });
});

app.post('/api/party/rooms/:roomId/ban', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '部屋が見つかりません。' });
    return;
  }
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const targetMemberId = sanitizeClientTokenId(body.targetMemberId);
  if (room.leaderId !== clientId) {
    res.status(403).json({ ok: false, error: 'リーダーのみ操作できます。' });
    return;
  }
  if (!targetMemberId || targetMemberId === clientId) {
    res.status(400).json({ ok: false, error: '対象メンバーが不正です。' });
    return;
  }
  if (room.status !== 'waiting') {
    res.status(409).json({ ok: false, error: 'バトル中はバンできません。' });
    return;
  }

  const idx = room.members.findIndex((m) => m.memberId === targetMemberId);
  if (idx === -1) {
    res.status(404).json({ ok: false, error: 'メンバーが見つかりません。' });
    return;
  }
  const [banned] = room.members.splice(idx, 1);
  if (banned.tabProfileKey) {
    room.bannedTabKeys.add(banned.tabProfileKey);
  }
  if (banned.visitorId && banned.visitorId !== room.leaderVisitorId) {
    room.bannedVisitorIds.add(banned.visitorId);
  }

  sendPartyEventToClient(banned.memberId, {
    type: 'party_banned',
    roomId,
    roomName: room.roomName,
  });

  const serialized = serializePartyRoom(room, { includeBattle: false });
  broadcastToRoom(room, {
    type: 'party_room_update',
    roomId,
    event: 'member_banned',
    memberName: banned.username,
    room: serialized,
  });
  broadcastPartyLobby();
  syncPartyRoomToFirestore(room);
  res.json({ ok: true, room: serialized });
});

app.post('/api/party/rooms/:roomId/start', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '部屋が見つかりません。' });
    return;
  }
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  if (room.leaderId !== clientId) {
    res.status(403).json({ ok: false, error: '対戦を開始できるのはリーダーのみです。' });
    return;
  }
  if (room.status !== 'waiting') {
    res.status(409).json({ ok: false, error: 'すでに対戦中です。' });
    return;
  }
  if (room.members.length === 0) {
    res.status(400).json({ ok: false, error: 'メンバーがいません。' });
    return;
  }

  const mode = body.mode === 'endless' ? 'endless' : 'vs';
  const reqWave = Number(body.wave || body.startWave) || 1;
  const startWave = mode === 'endless' && [10, 20, 30, 40].includes(reqWave) ? reqWave : 1;
  const battleId = `pb_${crypto.randomBytes(6).toString('hex')}`;
  room.status = 'in_battle';
  room.battle = createPartyBattleState(room, BALL_CATALOG, battleId, Math.random, { mode, wave: startWave });

  const serialized = serializePartyRoom(room, { includeBattle: false });
  broadcastToRoom(room, {
    type: 'party_battle_started',
    roomId,
    mode,
    startWave,
    room: serialized,
    battle: room.battle,
  });
  broadcastPartyLobby();
  syncPartyRoomToFirestore(room);

  res.json({ ok: true, room: serialized, battle: stripUndefinedDeep(room.battle) });
});

app.post('/api/party/rooms/:roomId/chat', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room) {
    res.status(404).json({ ok: false, error: '部屋が見つかりません。' });
    return;
  }
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const member = room.members.find((m) => m.memberId === clientId);
  if (!member) {
    res.status(403).json({ ok: false, error: 'パーティーメンバーではありません。' });
    return;
  }
  const rawText = typeof body.text === 'string' ? body.text.replace(/[\u0000-\u001F\u007F-\u009F]/g, '').trim() : '';
  if (!rawText) {
    res.status(400).json({ ok: false, error: 'メッセージが空です。' });
    return;
  }
  const cleanText = rawText.slice(0, 80);
  const msg = {
    msgId: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    memberId: member.memberId,
    username: member.username,
    isAdminVerified: Boolean(member.isAdminVerified),
    text: cleanText,
    createdAtMs: Date.now(),
  };
  if (!Array.isArray(room.chatMessages)) {
    room.chatMessages = [];
  }
  room.chatMessages.push(msg);
  if (room.chatMessages.length > 50) {
    room.chatMessages = room.chatMessages.slice(-50);
  }
  broadcastToRoom(room, {
    type: 'party_chat',
    roomId,
    message: msg,
  });
  res.json({ ok: true, message: msg });
});

app.post('/api/party/rooms/:roomId/battle/word', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room || room.status !== 'in_battle' || !room.battle || room.battle.status !== 'active') {
    res.status(409).json({
      ok: false,
      alreadyResolved: true,
      room: room ? serializePartyRoom(room, { includeBattle: false }) : null,
      battle: room?.battle || null,
    });
    return;
  }

  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const member = room.members.find((m) => m.memberId === clientId);
  if (!member) {
    res.status(403).json({ ok: false, error: 'パーティーメンバーではありません。' });
    return;
  }

  const battleId = sanitizeClientTokenId(body.battleId);
  const roundIndex = Number(body.roundIndex);
  if (battleId !== room.battle.battleId || roundIndex !== room.battle.roundIndex) {
    res.json({
      ok: true,
      alreadyResolved: true,
      room: serializePartyRoom(room, { includeBattle: false }),
      battle: room.battle,
    });
    return;
  }

  const frontUnit = findPartyTypingOwnerUnit(room.battle.playerTeam);
  if (frontUnit && frontUnit.ownerMemberId && frontUnit.ownerMemberId !== clientId) {
    res.status(403).json({
      ok: false,
      error: `現在は${frontUnit.ownerName || '先頭メンバー'}さんのボールのターンです。`,
    });
    return;
  }

  const roundResult = simulatePartyCombatRound(room.battle, {
    typingMultiplier: Number(body.typingMultiplier) || 1,
    hadMistake: Boolean(body.hadMistake),
    actionMode: body.actionMode === 'charge' ? 'charge' : 'attack',
    actorName: member.username,
  });

  if (roundResult.finished) {
    room.status = 'waiting';
  }

  const serialized = serializePartyRoom(room, { includeBattle: false });
  const roundPayload = stripUndefinedDeep({
    type: 'party_round_resolved',
    roomId,
    battleId: room.battle.battleId,
    roundIndex: room.battle.roundIndex,
    actorMemberId: member.memberId,
    actorName: member.username,
    events: roundResult.events,
    finished: roundResult.finished,
    winner: roundResult.winner,
    battle: structuredClone(room.battle),
    room: serialized,
  });
  broadcastToRoom(room, roundPayload);

  if (roundResult.finished) {
    room.battle = null;
    broadcastPartyLobby();
    syncPartyRoomToFirestore(room);
  } else if (roundResult.waveCleared) {
    syncPartyRoomToFirestore(room);
  }

  res.json({
    ok: true,
    alreadyResolved: false,
    finished: roundResult.finished,
    roundPayload,
  });
});

app.post('/api/party/rooms/:roomId/battle/self-destruct', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room || room.status !== 'in_battle' || !room.battle || room.battle.status !== 'active') {
    res.status(409).json({
      ok: false,
      alreadyResolved: true,
      room: room ? serializePartyRoom(room, { includeBattle: false }) : null,
      battle: room?.battle ? stripUndefinedDeep(room.battle) : null,
    });
    return;
  }

  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const member = room.members.find((m) => m.memberId === clientId);
  if (!member) {
    res.status(403).json({ ok: false, error: 'パーティーメンバーではありません。' });
    return;
  }

  const battleId = sanitizeClientTokenId(body.battleId);
  const roundIndex = Number(body.roundIndex);
  if (battleId !== room.battle.battleId || roundIndex !== room.battle.roundIndex) {
    res.json({
      ok: true,
      alreadyResolved: true,
      room: serializePartyRoom(room, { includeBattle: false }),
      battle: stripUndefinedDeep(room.battle),
    });
    return;
  }

  const frontUnit = findPartyTypingOwnerUnit(room.battle.playerTeam);
  if (frontUnit && frontUnit.ownerMemberId && frontUnit.ownerMemberId !== clientId) {
    res.status(403).json({
      ok: false,
      error: `現在は${frontUnit.ownerName || '先頭メンバー'}さんのボールのターンです。`,
    });
    return;
  }

  const selfRes = applyPartyBattleSelfDestruct(room.battle);
  if (!selfRes.ok) {
    res.status(400).json({ ok: false, error: selfRes.error || '自滅できません。' });
    return;
  }

  if (selfRes.ended) {
    room.status = 'waiting';
  }

  const serialized = serializePartyRoom(room, { includeBattle: false });
  const selfDestructPayload = stripUndefinedDeep({
    type: 'party_self_destruct',
    roomId,
    battleId: room.battle.battleId,
    roundIndex: room.battle.roundIndex,
    actorMemberId: member.memberId,
    actorName: member.username,
    events: selfRes.events,
    ended: selfRes.ended,
    winner: selfRes.winner || null,
    battle: structuredClone(room.battle),
    room: serialized,
  });
  broadcastToRoom(room, selfDestructPayload);

  if (selfRes.ended) {
    room.battle = null;
    broadcastPartyLobby();
    syncPartyRoomToFirestore(room);
  }

  res.json({
    ok: true,
    alreadyResolved: false,
    ended: selfRes.ended,
    selfDestructPayload,
  });
});

app.post('/api/party/rooms/:roomId/battle/clock-alarm', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room || room.status !== 'in_battle' || !room.battle || room.battle.status !== 'active') {
    res.status(409).json({ ok: false, error: '戦闘中ではありません。' });
    return;
  }
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const member = room.members.find((m) => m.memberId === clientId);
  if (!member) {
    res.status(403).json({ ok: false, error: 'パーティーメンバーではありません。' });
    return;
  }
  const battleId = sanitizeClientTokenId(body.battleId);
  if (battleId !== room.battle.battleId) {
    res.json({ ok: true, alreadyResolved: true });
    return;
  }
  const frontUnit = findPartyTypingOwnerUnit(room.battle.playerTeam);
  if (frontUnit && frontUnit.ownerMemberId && frontUnit.ownerMemberId !== clientId) {
    res.status(403).json({
      ok: false,
      error: `現在は${frontUnit.ownerName || '先頭メンバー'}さんのボールのターンです。`,
    });
    return;
  }
  const enemyFront = room.battle.enemyTeam.find((u) => u && !u.dead);
  if (enemyFront) {
    enemyFront.stunTurns = Math.max(Number(enemyFront.stunTurns) || 0, 1);
    enemyFront.atkDebuffTurns = Math.max(Number(enemyFront.atkDebuffTurns) || 0, 2);
    enemyFront.atkMultiplier = Math.min(Number(enemyFront.atkMultiplier) || 1, 0.6);
  }
  const alarmPayload = {
    type: 'party_clock_alarm',
    roomId,
    battleId: room.battle.battleId,
    actorMemberId: member.memberId,
    actorName: member.username,
    battle: structuredClone(room.battle),
  };
  broadcastToRoom(room, alarmPayload);
  res.json({ ok: true, battle: room.battle });
});

app.post('/api/party/rooms/:roomId/battle/mistake', (req, res) => {
  const roomId = sanitizeClientTokenId(req.params.roomId);
  const room = roomId ? partyRooms.get(roomId) : null;
  if (!room || room.status !== 'in_battle' || !room.battle || room.battle.status !== 'active') {
    res.json({ ok: true, triggered: false });
    return;
  }

  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  const member = room.members.find((m) => m.memberId === clientId);
  if (!member) {
    res.status(403).json({ ok: false, error: 'パーティーメンバーではありません。' });
    return;
  }

  const battleId = sanitizeClientTokenId(body.battleId);
  const roundIndex = Number(body.roundIndex);
  if (battleId !== room.battle.battleId || roundIndex !== room.battle.roundIndex) {
    res.json({ ok: true, triggered: false });
    return;
  }

  const frontUnit = findPartyTypingOwnerUnit(room.battle.playerTeam);
  if (frontUnit && frontUnit.ownerMemberId && frontUnit.ownerMemberId !== clientId) {
    res.status(403).json({
      ok: false,
      error: `現在は${frontUnit.ownerName || '先頭メンバー'}さんのボールのターンです。`,
    });
    return;
  }

  const penaltyRes = applyPartyBattleMistake(room.battle);
  if (!penaltyRes.triggered) {
    res.json({ ok: true, triggered: false });
    return;
  }

  if (penaltyRes.ended) {
    room.status = 'waiting';
  }

  const serialized = serializePartyRoom(room, { includeBattle: false });
  const mistakePayload = {
    type: 'party_battle_mistake',
    roomId,
    battleId: room.battle.battleId,
    roundIndex: room.battle.roundIndex,
    actorMemberId: member.memberId,
    actorName: member.username,
    events: penaltyRes.events,
    ended: penaltyRes.ended,
    winner: penaltyRes.winner || null,
    battle: structuredClone(room.battle),
    room: serialized,
  };
  broadcastToRoom(room, mistakePayload);

  if (penaltyRes.ended) {
    room.battle = null;
    broadcastPartyLobby();
    syncPartyRoomToFirestore(room);
  }

  res.json({ ok: true, triggered: true, ended: penaltyRes.ended, mistakePayload });
});

// =========================================================================
// Real-Time 2-Player Trading System API
// =========================================================================
const tradeSessions = new Map();
const pendingTradeRequests = new Map();
const clientTradeMuteMap = new Map(); // targetClientId -> Map<senderClientId, expiryTimestamp>

function isClientMutedForTrade(targetId, senderId) {
  const mutes = clientTradeMuteMap.get(targetId);
  if (!mutes) return false;
  const expiry = mutes.get(senderId);
  if (!expiry) return false;
  if (Date.now() >= expiry) {
    mutes.delete(senderId);
    return false;
  }
  return true;
}

function muteTradeSenderForClient(targetId, senderId, durationMs = 300000) {
  let mutes = clientTradeMuteMap.get(targetId);
  if (!mutes) {
    mutes = new Map();
    clientTradeMuteMap.set(targetId, mutes);
  }
  mutes.set(senderId, Date.now() + durationMs);
}

app.post('/api/trade/meta', async (req, res) => {
  const body = req.body || {};
  const clientId = sanitizeClientTokenId(body.clientId);
  if (!clientId) {
    res.status(400).json({ ok: false, error: 'clientIdが必要です。' });
    return;
  }
  const entry = partyStreams.get(clientId);
  const isAdminVerified = await isAdminRequestAsync(req);
  if (entry) {
    if (body.visitorId) entry.visitorId = sanitizeClientTokenId(body.visitorId) || entry.visitorId;
    if (typeof body.username === 'string') entry.username = sanitizePresenceUsername(body.username);
    if (typeof body.highestRarity === 'string' && RARITY_RANK[body.highestRarity] !== undefined) {
      entry.highestRarity = body.highestRarity;
    }
    if (body.rarityCounts && typeof body.rarityCounts === 'object') {
      const cleanCounts = {};
      for (const r of Object.keys(RARITY_RANK)) {
        cleanCounts[r] = Math.max(0, Math.floor(Number(body.rarityCounts[r]) || 0));
      }
      entry.rarityCounts = cleanCounts;
    }
    if (typeof body.tradeRequestsEnabled === 'boolean') {
      entry.tradeRequestsEnabled = body.tradeRequestsEnabled;
    }
    if (typeof body.partyInvitesEnabled === 'boolean') {
      entry.partyInvitesEnabled = body.partyInvitesEnabled;
    }
    entry.isAdminVerified = isAdminVerified;
  }
  res.json({ ok: true });
});

app.get('/api/trade/online', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const excludeClientId = sanitizeClientTokenId(String(req.query.excludeClientId || ''));
  const excludeVisitorId = sanitizeClientTokenId(String(req.query.excludeVisitorId || ''));
  const byKey = new Map();

  for (const entry of partyStreams.values()) {
    if (!entry || !entry.res || entry.res.writableEnded) continue;
    if (excludeClientId && entry.clientId === excludeClientId) continue;
    if (excludeVisitorId && entry.visitorId && entry.visitorId === excludeVisitorId) continue;
    const key = entry.visitorId || entry.clientId;
    byKey.set(key, {
      clientId: entry.clientId,
      visitorId: entry.visitorId || '',
      username: entry.username || 'プレイヤー',
      isAdminVerified: Boolean(entry.isAdminVerified),
      highestRarity: entry.highestRarity || 'common',
      rarityCounts: entry.rarityCounts || {},
      tradeRequestsEnabled: entry.tradeRequestsEnabled !== false,
      partyInvitesEnabled: entry.partyInvitesEnabled !== false,
    });
  }

  for (const wsClient of wsClientRegistry) {
    if (!wsClient || !wsClient.ws || wsClient.ws.readyState !== 1) continue;
    if (!wsClient.clientId) continue;
    if (excludeClientId && wsClient.clientId === excludeClientId) continue;
    if (excludeVisitorId && wsClient.visitorId && wsClient.visitorId === excludeVisitorId) continue;
    const key = wsClient.visitorId || wsClient.clientId;
    if (!byKey.has(key)) {
      byKey.set(key, {
        clientId: wsClient.clientId,
        visitorId: wsClient.visitorId || '',
        username: wsClient.username || 'プレイヤー',
        isAdminVerified: Boolean(wsClient.isAdminVerified),
        highestRarity: wsClient.highestRarity || 'common',
        rarityCounts: wsClient.rarityCounts || {},
        tradeRequestsEnabled: wsClient.tradeRequestsEnabled !== false,
        partyInvitesEnabled: wsClient.partyInvitesEnabled !== false,
      });
    }
  }

  res.json({ ok: true, players: Array.from(byKey.values()) });
});

app.post('/api/trade/request', (req, res) => {
  const body = req.body || {};
  const senderId = sanitizeClientTokenId(body.senderId);
  const rawTargetId = sanitizeClientTokenId(body.targetId);
  if (!senderId || !rawTargetId || senderId === rawTargetId) {
    res.status(400).json({ ok: false, error: 'トレード相手の指定が不正です。' });
    return;
  }
  const targetStream = findPartyStreamById(rawTargetId);
  const targetWs = Array.from(wsClientRegistry).find(
    (c) =>
      c &&
      c.ws &&
      c.ws.readyState === 1 &&
      (c.clientId === rawTargetId || (c.visitorId && c.visitorId === rawTargetId))
  );
  const targetOnline =
    (targetStream && !targetStream.res?.writableEnded ? targetStream : null) || targetWs || null;
  if (!targetOnline) {
    res.status(404).json({ ok: false, error: '相手が現在オフラインです。' });
    return;
  }
  const targetId = targetOnline.clientId || rawTargetId;
  if (targetId === senderId) {
    res.status(400).json({ ok: false, error: '自分自身には申請できません。' });
    return;
  }
  if (targetOnline.tradeRequestsEnabled === false) {
    res.status(403).json({ ok: false, error: '相手はトレードリクエストの受信をOFFにしています。' });
    return;
  }
  if (isClientMutedForTrade(targetId, senderId) || isClientMutedForTrade(rawTargetId, senderId)) {
    res.status(403).json({ ok: false, error: 'このプレイヤーからのトレード申請は一時的にブロックされています。' });
    return;
  }
  const tradeId = `tr_${crypto.randomUUID().slice(0, 10)}`;
  const senderName = sanitizePresenceUsername(body.senderName);
  const senderHighestRarity = String(body.senderHighestRarity || 'common');
  const senderRarityCounts = body.senderRarityCounts && typeof body.senderRarityCounts === 'object' ? body.senderRarityCounts : {};
  const requestEntry = {
    tradeId,
    senderId,
    senderName,
    senderHighestRarity,
    senderRarityCounts,
    targetId,
    createdAtMs: Date.now(),
    expiresAtMs: Date.now() + 25000,
  };
  pendingTradeRequests.set(tradeId, requestEntry);

  sendPartyEventToClient(targetId, {
    type: 'trade_request',
    tradeId,
    senderId,
    senderName,
    senderHighestRarity,
    senderRarityCounts,
    expiresAtMs: requestEntry.expiresAtMs,
  });

  res.json({ ok: true, tradeId });
});

app.post('/api/trade/respond', (req, res) => {
  const body = req.body || {};
  const tradeId = sanitizeClientTokenId(body.tradeId);
  const responderId = sanitizeClientTokenId(body.responderId);
  const responderName = sanitizePresenceUsername(body.responderName);
  const responderHighestRarity = String(body.responderHighestRarity || 'common');
  const responderRarityCounts = body.responderRarityCounts && typeof body.responderRarityCounts === 'object' ? body.responderRarityCounts : {};
  const accepted = Boolean(body.accepted);
  const block5m = Boolean(body.block5m);

  const pending = tradeId ? pendingTradeRequests.get(tradeId) : null;
  if (!pending) {
    res.status(404).json({ ok: false, error: 'トレード申請が存在しないか期限切れです。' });
    return;
  }
  if (pending.targetId !== responderId) {
    res.status(403).json({ ok: false, error: 'このトレード申請の対象者ではありません。' });
    return;
  }
  pendingTradeRequests.delete(tradeId);

  if (block5m) {
    muteTradeSenderForClient(responderId, pending.senderId, 300000);
  }

  if (!accepted) {
    sendPartyEventToClient(pending.senderId, {
      type: 'trade_request_declined',
      tradeId,
      reason: block5m ? 'blocked' : 'declined',
      responderId,
      responderName,
    });
    res.json({ ok: true, accepted: false });
    return;
  }

  const session = {
    tradeId,
    status: 'trading', // 'trading' | 'countdown' | 'completed' | 'cancelled'
    playerA: {
      id: pending.senderId,
      name: pending.senderName,
      highestRarity: pending.senderHighestRarity,
      rarityCounts: pending.senderRarityCounts || {},
      offer: { balls: [], coins: 0, ballLevels: {} },
      ready: false,
      presetMessage: null,
    },
    playerB: {
      id: responderId,
      name: responderName,
      highestRarity: responderHighestRarity,
      rarityCounts: responderRarityCounts,
      offer: { balls: [], coins: 0, ballLevels: {} },
      ready: false,
      presetMessage: null,
    },
    countdownEndsAt: null,
    createdAtMs: Date.now(),
  };
  tradeSessions.set(tradeId, session);

  const startPayload = {
    type: 'trade_session_start',
    tradeId,
    session,
  };
  sendPartyEventToClient(session.playerA.id, startPayload);
  sendPartyEventToClient(session.playerB.id, startPayload);

  res.json({ ok: true, accepted: true, session });
});

app.post('/api/trade/update', (req, res) => {
  const body = req.body || {};
  const tradeId = sanitizeClientTokenId(body.tradeId);
  const clientId = sanitizeClientTokenId(body.clientId);
  const session = tradeId ? tradeSessions.get(tradeId) : null;
  if (!session || session.status === 'cancelled' || session.status === 'completed') {
    res.status(404).json({ ok: false, error: 'トレードセッションが存在しません。' });
    return;
  }

  const isPlayerA = session.playerA.id === clientId;
  const isPlayerB = session.playerB.id === clientId;
  if (!isPlayerA && !isPlayerB) {
    res.status(403).json({ ok: false, error: 'このトレードの参加者ではありません。' });
    return;
  }

  const self = isPlayerA ? session.playerA : session.playerB;
  const partner = isPlayerA ? session.playerB : session.playerA;

  let offerChanged = false;
  if (body.offer && typeof body.offer === 'object') {
    const rawBalls = Array.isArray(body.offer.balls) ? body.offer.balls.slice(0, MAX_TRADE_BALLS) : self.offer.balls;
    const sanitizedBalls = rawBalls.filter((b) => typeof b === 'string' && b && !b.includes('__clone'));
    const sanitizedCoins = Math.max(0, Math.floor(Number(body.offer.coins) || 0));
    const sanitizedBallLevels = {};
    if (body.offer.ballLevels && typeof body.offer.ballLevels === 'object') {
      for (const bId of sanitizedBalls) {
        const lv = Math.max(1, Math.min(50, Math.floor(Number(body.offer.ballLevels[bId]) || 1)));
        sanitizedBallLevels[bId] = lv;
      }
    }

    const prevBallsKey = self.offer.balls.join(',');
    const newBallsKey = sanitizedBalls.join(',');
    if (prevBallsKey !== newBallsKey || self.offer.coins !== sanitizedCoins) {
      offerChanged = true;
    }
    self.offer = {
      balls: sanitizedBalls,
      coins: sanitizedCoins,
      ballLevels: sanitizedBallLevels,
    };
  }

  if (body.presetMessage && typeof body.presetMessage === 'string') {
    const cleanPreset = body.presetMessage.trim().slice(0, 60);
    self.presetMessage = {
      text: cleanPreset,
      sentAtMs: Date.now(),
    };
  }

  if (offerChanged) {
    self.ready = false;
    partner.ready = false;
    if (session.status === 'countdown') {
      session.status = 'trading';
      session.countdownEndsAt = null;
    }
  } else if (typeof body.ready === 'boolean') {
    self.ready = body.ready;
    if (session.playerA.ready && session.playerB.ready) {
      session.status = 'countdown';
      session.countdownEndsAt = Date.now() + 5000;
    } else {
      if (session.status === 'countdown') {
        session.status = 'trading';
        session.countdownEndsAt = null;
      }
    }
  }

  const updatePayload = {
    type: 'trade_session_update',
    tradeId,
    session,
  };
  sendPartyEventToClient(session.playerA.id, updatePayload);
  sendPartyEventToClient(session.playerB.id, updatePayload);

  res.json({ ok: true, session });
});

app.post('/api/trade/cancel', (req, res) => {
  const body = req.body || {};
  const tradeId = sanitizeClientTokenId(body.tradeId);
  const clientId = sanitizeClientTokenId(body.clientId);
  const session = tradeId ? tradeSessions.get(tradeId) : null;
  if (session) {
    session.status = 'cancelled';
    const cancelPayload = {
      type: 'trade_cancelled',
      tradeId,
      cancelledBy: clientId,
    };
    sendPartyEventToClient(session.playerA.id, cancelPayload);
    sendPartyEventToClient(session.playerB.id, cancelPayload);
    tradeSessions.delete(tradeId);
  }
  res.json({ ok: true });
});

app.post('/api/trade/complete', (req, res) => {
  const body = req.body || {};
  const tradeId = sanitizeClientTokenId(body.tradeId);
  const session = tradeId ? tradeSessions.get(tradeId) : null;
  if (!session) {
    res.status(404).json({ ok: false, error: 'トレードセッションが存在しません。' });
    return;
  }
  if (session.status === 'completed') {
    res.json({ ok: true, session });
    return;
  }
  if (session.status !== 'countdown' || !session.playerA.ready || !session.playerB.ready) {
    res.status(400).json({ ok: false, error: '両プレイヤーの許可が揃っていません。' });
    return;
  }

  session.status = 'completed';
  const completePayload = {
    type: 'trade_completed',
    tradeId,
    session,
  };
  sendPartyEventToClient(session.playerA.id, completePayload);
  sendPartyEventToClient(session.playerB.id, completePayload);
  tradeSessions.delete(tradeId);

  res.json({ ok: true, session });
});

// =========================================================================
// Endless Mode Weekly Leaderboard API
// =========================================================================
async function loadEndlessScoresMap(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && endlessScoresCache.map && now - endlessScoresCache.fetchedAt < ENDLESS_CACHE_TTL_MS) {
    return endlessScoresCache.map;
  }

  const localMap = readJsonObject(ENDLESS_SCORES_FILE);
  if (!firestoreDb) return localMap;
  try {
    const docs = await firestoreDb.queryEq('endlessScores', 'boardScope', ENDLESS_BOARD_SCOPE);
    const merged = {};
    const fsKeys = new Set();
    for (const docSnap of docs) {
      const normalized = normalizeEndlessScoreDoc(docSnap.id, docSnap.data);
      if (normalized.boardScope === 'deleted_endless') continue;
      if (normalized.weekId && normalized.visitorId) {
        const key = `${normalized.weekId}_${normalized.visitorId}`;
        fsKeys.add(key);
        const prev = localMap[key];
        if (!prev || normalized.bestWave >= (Number(prev.bestWave) || 0)) {
          merged[key] = { ...normalized, existsInFirestore: true };
        } else {
          merged[key] = { ...prev, existsInFirestore: true };
        }
      }
    }
    for (const [key, prev] of Object.entries(localMap)) {
      if (!fsKeys.has(key) && prev && !prev.existsInFirestore && prev.boardScope !== 'deleted_endless') {
        merged[key] = prev;
      }
    }
    endlessScoresCache = { fetchedAt: now, map: merged };
    writeJsonAtomic(ENDLESS_SCORES_FILE, merged);
    return merged;
  } catch (err) {
    console.warn('Firestore endless scores read fallback to local cache:', err?.message || err);
    return endlessScoresCache.map || localMap;
  }
}

app.get('/api/endless/leaderboard', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const map = await loadEndlessScoresMap(false);
  const entries = Object.values(map).filter((e) => e && e.boardScope !== 'deleted_endless');
  const weekIdFilter = typeof req.query.weekId === 'string' ? req.query.weekId.trim() : '';
  const filtered =
    weekIdFilter && /^\d{4}-\d{2}-\d{2}$/.test(weekIdFilter)
      ? entries.filter((e) => e.weekId === weekIdFilter)
      : entries;
  res.json({
    ok: true,
    serverNowMs: Date.now(),
    currentWeekId: getJstSaturdayWeekKey(),
    entries: filtered,
  });
});

app.post('/api/endless/score', async (req, res) => {
  const { visitorId: cookieVisitorId, visitorKey } = getOrIssueVisitor(req, res);
  const body = req.body || {};
  const visitorId = resolvePresenceDocId(body.visitorId, cookieVisitorId);
  const nowMs = Date.now();
  const weekId =
    typeof body.weekId === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.weekId)
      ? body.weekId
      : getJstSaturdayWeekKey(nowMs);
  const bestWave = Math.floor(Number(body.bestWave) || 0);
  if (bestWave < 1 || bestWave > 10000) {
    res.status(400).json({ ok: false, error: 'Wave値が不正です。' });
    return;
  }
  const username = sanitizePresenceUsername(body.username);
  const scoreId = `${weekId}_${visitorId}`;

  const localMap = readJsonObject(ENDLESS_SCORES_FILE);
  const existingLocal = localMap[scoreId];
  let firestoreSynced = false;

  if (firestoreDb) {
    try {
      const existingMap = await loadEndlessScoresMap(false);
      const existingFs = existingMap[scoreId];
      const existingBest = Math.max(0, Number(existingFs?.bestWave) || 0);
      if (!existingFs || !existingFs.existsInFirestore) {
        await firestoreDb.setDoc('endlessScores', scoreId, {
          weekId,
          visitorId,
          username,
          bestWave,
          boardScope: ENDLESS_BOARD_SCOPE,
          serverAuth: FIRESTORE_SERVER_AUTH,
          updatedAt: serverTimestamp(),
        });
        firestoreSynced = true;
      } else if (bestWave > existingBest) {
        await firestoreDb.updateDoc('endlessScores', scoreId, {
          username,
          bestWave,
          updatedAt: serverTimestamp(),
        });
        firestoreSynced = true;
      } else {
        firestoreSynced = true;
      }
    } catch (err) {
      console.error('Failed to persist endless score in Firestore:', err);
    }
  }

  const prevBest = Math.max(0, Number(existingLocal?.bestWave) || 0);
  const savedBest = Math.max(prevBest, bestWave);
  const nextEntry = {
    id: scoreId,
    weekId,
    visitorId,
    username,
    bestWave: savedBest,
    boardScope: ENDLESS_BOARD_SCOPE,
    updatedAtMs: bestWave > prevBest ? nowMs : (existingLocal?.updatedAtMs || nowMs),
    existsInFirestore: Boolean(existingLocal?.existsInFirestore || firestoreSynced),
  };
  localMap[scoreId] = nextEntry;
  writeJsonAtomic(ENDLESS_SCORES_FILE, localMap);
  if (endlessScoresCache.map) {
    endlessScoresCache.map[scoreId] = nextEntry;
  }

  res.json({
    ok: true,
    serverNowMs: nowMs,
    visitorKey,
    weekId,
    visitorId,
    bestWave: savedBest,
    firestoreSynced,
  });
});

app.post('/api/endless/remove', async (req, res) => {
  const adminMatch = await getValidAdminPayloadAsync(req);
  if (!adminMatch || !adminMatch.payload?.vid) {
    res.status(403).json({ ok: false, error: '管理者認証が必要です。' });
    return;
  }

  const body = req.body || {};
  const rawScoreId = typeof body.scoreId === 'string' ? body.scoreId.trim() : '';
  const cleanWeekId = typeof body.weekId === 'string' ? body.weekId.trim() : '';
  const cleanVisitorId = typeof body.visitorId === 'string' ? body.visitorId.trim() : '';
  const scoreId =
    rawScoreId && /^[0-9]{4}-[0-9]{2}-[0-9]{2}_[a-zA-Z0-9_\-]+$/.test(rawScoreId)
      ? rawScoreId
      : /^\d{4}-\d{2}-\d{2}$/.test(cleanWeekId) && /^[a-zA-Z0-9_\-]+$/.test(cleanVisitorId)
        ? `${cleanWeekId}_${cleanVisitorId}`
        : '';

  if (!scoreId) {
    res.status(400).json({ ok: false, error: '削除対象のスコアIDが不正です。' });
    return;
  }

  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      await firestoreDb.updateDoc('endlessScores', scoreId, {
        boardScope: 'deleted_endless',
        deletedByAdminId: adminMatch.payload.vid,
        updatedAt: serverTimestamp(),
      });
      firestoreSynced = true;
    } catch (err) {
      console.warn('Failed to soft-delete endless score in Firestore:', err?.message || err);
    }
  }

  const localMap = readJsonObject(ENDLESS_SCORES_FILE);
  if (localMap[scoreId]) {
    delete localMap[scoreId];
    writeJsonAtomic(ENDLESS_SCORES_FILE, localMap);
  }
  if (endlessScoresCache.map && endlessScoresCache.map[scoreId]) {
    delete endlessScoresCache.map[scoreId];
  }

  res.json({
    ok: true,
    scoreId,
    firestoreSynced,
  });
});

// =========================================================================
// Hourly Global Raid Boss & Damage Ranking API
// =========================================================================
async function loadRaidStateMaps(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && raidCache.bosses && raidCache.entries && now - raidCache.fetchedAt < RAID_CACHE_TTL_MS) {
    return { bosses: raidCache.bosses, entries: raidCache.entries };
  }

  const localBosses = readJsonObject(RAID_BOSSES_FILE);
  const localEntries = readJsonObject(RAID_ENTRIES_FILE);
  if (!firestoreDb) {
    return { bosses: localBosses, entries: localEntries };
  }

  try {
    const [bossDocs, entryDocs] = await Promise.all([
      firestoreDb.queryEq('raidBosses', 'raidScope', RAID_SCOPE),
      firestoreDb.queryEq('raidEntries', 'raidScope', RAID_ENTRY_SCOPE),
    ]);
    const mergedBosses = {};
    const fsBossKeys = new Set();
    for (const d of bossDocs) {
      const norm = normalizeRaidBossDoc(d.id, d.data);
      if (isValidRaidHourKey(norm.hourKey)) {
        fsBossKeys.add(norm.hourKey);
        const prev = localBosses[norm.hourKey];
        if (!prev || norm.hp <= (Number(prev.hp) ?? RAID_BOSS_MAX_HP)) {
          mergedBosses[norm.hourKey] = { ...norm, existsInFirestore: true };
        } else {
          mergedBosses[norm.hourKey] = { ...prev, existsInFirestore: true };
        }
      }
    }
    for (const [k, prev] of Object.entries(localBosses)) {
      if (!fsBossKeys.has(k) && prev && isValidRaidHourKey(k) && !prev.existsInFirestore) {
        mergedBosses[k] = prev;
      }
    }

    const mergedEntries = {};
    const fsEntryKeys = new Set();
    for (const d of entryDocs) {
      const norm = normalizeRaidEntryDoc(d.id, d.data);
      if (norm.id && norm.hourKey && norm.visitorId) {
        fsEntryKeys.add(norm.id);
        const prev = localEntries[norm.id];
        if (!prev || norm.damage >= (Number(prev.damage) || 0) || norm.claimed) {
          mergedEntries[norm.id] = { ...norm, existsInFirestore: true };
        } else {
          mergedEntries[norm.id] = { ...prev, claimed: Boolean(prev.claimed || norm.claimed), existsInFirestore: true };
        }
      }
    }
    for (const [k, prev] of Object.entries(localEntries)) {
      if (!fsEntryKeys.has(k) && prev && prev.hourKey && prev.visitorId && !prev.existsInFirestore) {
        mergedEntries[k] = prev;
      }
    }

    raidCache = { fetchedAt: now, bosses: mergedBosses, entries: mergedEntries };
    writeJsonAtomic(RAID_BOSSES_FILE, mergedBosses);
    writeJsonAtomic(RAID_ENTRIES_FILE, mergedEntries);
    return { bosses: mergedBosses, entries: mergedEntries };
  } catch (err) {
    console.warn('Firestore raid state read fallback to local cache:', err?.message || err);
    return {
      bosses: raidCache.bosses || localBosses,
      entries: raidCache.entries || localEntries,
    };
  }
}

app.get('/api/raid/state', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { visitorId: cookieVisitorId } = getOrIssueVisitor(req, res);
  const nowMs = Date.now();
  const currentHourKey = getJstRaidHourKey(nowMs);
  const reqHourKey = typeof req.query.hourKey === 'string' && isValidRaidHourKey(req.query.hourKey.trim())
    ? req.query.hourKey.trim()
    : currentHourKey;
  const resolvedVisitorId = resolvePresenceDocId(
    typeof req.query.visitorId === 'string' ? req.query.visitorId : '',
    cookieVisitorId
  );

  const { bosses, entries } = await loadRaidStateMaps(false);
  const rawBoss = bosses[reqHourKey];
  const boss = rawBoss ? normalizeRaidBossDoc(reqHourKey, rawBoss) : createDefaultRaidBossState(reqHourKey);
  const hourEntries = Object.values(entries)
    .filter((e) => e && e.hourKey === reqHourKey)
    .map((e) => normalizeRaidEntryDoc(e.id, e));
  const leaderboard = rankRaidLeaderboard(hourEntries, RAID_TOP_RANK_LIMIT);
  const fullRanked = rankRaidLeaderboard(hourEntries, Math.max(RAID_TOP_RANK_LIMIT, hourEntries.length));
  const myRanked = resolvedVisitorId
    ? fullRanked.find((e) => e.visitorId === resolvedVisitorId) || null
    : null;
  const unclaimedRewards = resolvedVisitorId
    ? computeUnclaimedRaidRewards(bosses, Object.values(entries), resolvedVisitorId, currentHourKey)
    : [];

  res.json({
    ok: true,
    serverNowMs: nowMs,
    currentHourKey,
    hourKey: reqHourKey,
    boss,
    leaderboard,
    myEntry: myRanked,
    unclaimedRewards,
  });
});

app.post('/api/raid/damage', async (req, res) => {
  const { visitorId: cookieVisitorId, visitorKey } = getOrIssueVisitor(req, res);
  const body = req.body || {};
  const nowMs = Date.now();
  const currentHourKey = getJstRaidHourKey(nowMs);
  const reqHourKey = typeof body.hourKey === 'string' && isValidRaidHourKey(body.hourKey.trim())
    ? body.hourKey.trim()
    : currentHourKey;

  if (reqHourKey !== currentHourKey) {
    res.status(409).json({
      ok: false,
      hourRotated: true,
      currentHourKey,
      error: 'レイドの集計時間が切り替わりました。',
    });
    return;
  }

  const rawDelta = Math.floor(Number(body.damageDelta) || 0);
  if (rawDelta < 1 || rawDelta > RAID_BOSS_MAX_HP) {
    res.status(400).json({ ok: false, error: 'ダメージ値が不正です。' });
    return;
  }

  const visitorId = sanitizeRaidTokenId(resolvePresenceDocId(body.visitorId, cookieVisitorId));
  if (!visitorId) {
    res.status(400).json({ ok: false, error: 'プレイヤーIDが不正です。' });
    return;
  }

  const username = sanitizePresenceUsername(body.username);
  const adminMatch = await getValidAdminPayloadAsync(req);
  const isAdminVerified = Boolean(adminMatch && adminMatch.payload?.vid);

  const { bosses, entries } = await loadRaidStateMaps(true);
  const existingBossRaw = bosses[reqHourKey];
  const currentBoss = existingBossRaw
    ? normalizeRaidBossDoc(reqHourKey, existingBossRaw)
    : createDefaultRaidBossState(reqHourKey);
  const entryId = `${reqHourKey}_${visitorId}`;
  const existingEntryRaw = entries[entryId];
  const existingEntry = existingEntryRaw ? normalizeRaidEntryDoc(entryId, existingEntryRaw) : null;

  if (currentBoss.status === 'cleared' || currentBoss.hp <= 0) {
    const hourEntries = Object.values(entries)
      .filter((e) => e && e.hourKey === reqHourKey)
      .map((e) => normalizeRaidEntryDoc(e.id, e));
    res.json({
      ok: true,
      serverNowMs: nowMs,
      visitorKey,
      alreadyCleared: true,
      dealt: 0,
      boss: currentBoss,
      leaderboard: rankRaidLeaderboard(hourEntries, RAID_TOP_RANK_LIMIT),
      myEntry: existingEntry,
      firestoreSynced: true,
    });
    return;
  }

  const actualDealt = Math.max(0, Math.min(currentBoss.hp, rawDelta));
  const nextHp = Math.max(0, currentBoss.hp - actualDealt);
  const nextStatus = nextHp <= 0 ? 'cleared' : 'active';
  const nextClearedAtMs = nextStatus === 'cleared' ? (currentBoss.clearedAtMs || nowMs) : 0;
  const nextTotalDamage = RAID_BOSS_MAX_HP - nextHp;
  const nextEntryDamage = Math.min(RAID_BOSS_MAX_HP, (existingEntry?.damage || 0) + actualDealt);

  const nextBossDoc = {
    hourKey: reqHourKey,
    bossId: RAID_BOSS_ID,
    maxHp: RAID_BOSS_MAX_HP,
    hp: nextHp,
    status: nextStatus,
    totalDamageDealt: nextTotalDamage,
    clearedAtMs: nextClearedAtMs,
    raidScope: RAID_SCOPE,
    serverAuth: FIRESTORE_SERVER_AUTH,
    updatedAt: serverTimestamp(),
  };
  const nextEntryDoc = {
    entryId,
    hourKey: reqHourKey,
    visitorId,
    username,
    isAdminVerified,
    damage: nextEntryDamage,
    claimed: Boolean(existingEntry?.claimed),
    raidScope: RAID_ENTRY_SCOPE,
    serverAuth: FIRESTORE_SERVER_AUTH,
    updatedAt: serverTimestamp(),
  };

  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      const batch = firestoreDb.writeBatch();
      if (existingBossRaw?.existsInFirestore) {
        batch.update('raidBosses', reqHourKey, {
          hp: nextHp,
          status: nextStatus,
          totalDamageDealt: nextTotalDamage,
          clearedAtMs: nextClearedAtMs,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set('raidBosses', reqHourKey, nextBossDoc);
      }

      if (existingEntryRaw?.existsInFirestore) {
        batch.update('raidEntries', entryId, {
          username,
          isAdminVerified,
          damage: nextEntryDamage,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set('raidEntries', entryId, nextEntryDoc);
      }

      await batch.commit();
      firestoreSynced = true;
    } catch (err) {
      console.error('Failed to persist raid damage in Firestore:', err);
    }
  }

  const localBosses = readJsonObject(RAID_BOSSES_FILE);
  const savedBoss = {
    ...normalizeRaidBossDoc(reqHourKey, { ...nextBossDoc, updatedAtMs: nowMs }),
    existsInFirestore: Boolean(existingBossRaw?.existsInFirestore || firestoreSynced),
  };
  localBosses[reqHourKey] = savedBoss;
  writeJsonAtomic(RAID_BOSSES_FILE, localBosses);

  const localEntries = readJsonObject(RAID_ENTRIES_FILE);
  const savedEntry = {
    ...normalizeRaidEntryDoc(entryId, { ...nextEntryDoc, updatedAtMs: nowMs }),
    existsInFirestore: Boolean(existingEntryRaw?.existsInFirestore || firestoreSynced),
  };
  localEntries[entryId] = savedEntry;
  writeJsonAtomic(RAID_ENTRIES_FILE, localEntries);

  raidCache = {
    fetchedAt: nowMs,
    bosses: { ...bosses, [reqHourKey]: savedBoss },
    entries: { ...entries, [entryId]: savedEntry },
  };

  const hourEntries = Object.values(raidCache.entries)
    .filter((e) => e && e.hourKey === reqHourKey)
    .map((e) => normalizeRaidEntryDoc(e.id, e));
  const leaderboard = rankRaidLeaderboard(hourEntries, RAID_TOP_RANK_LIMIT);
  const fullRanked = rankRaidLeaderboard(hourEntries, Math.max(RAID_TOP_RANK_LIMIT, hourEntries.length));
  const myRanked = fullRanked.find((e) => e.visitorId === visitorId) || savedEntry;

  broadcastWs({
    type: 'raid_update',
    hourKey: reqHourKey,
    boss: savedBoss,
    leaderboard,
  });

  res.json({
    ok: true,
    serverNowMs: nowMs,
    visitorKey,
    dealt: actualDealt,
    alreadyCleared: false,
    boss: savedBoss,
    leaderboard,
    myEntry: myRanked,
    firestoreSynced,
  });
});

app.post('/api/raid/claim', async (req, res) => {
  const { visitorId: cookieVisitorId } = getOrIssueVisitor(req, res);
  const body = req.body || {};
  const hourKey = typeof body.hourKey === 'string' && isValidRaidHourKey(body.hourKey.trim())
    ? body.hourKey.trim()
    : '';
  const visitorId = sanitizeRaidTokenId(resolvePresenceDocId(body.visitorId, cookieVisitorId));

  if (!hourKey || !visitorId) {
    res.status(400).json({ ok: false, error: '受け取り対象が不正です。' });
    return;
  }

  const { bosses, entries } = await loadRaidStateMaps(true);
  const boss = bosses[hourKey] ? normalizeRaidBossDoc(hourKey, bosses[hourKey]) : null;
  if (!boss || (boss.status !== 'cleared' && boss.hp > 0)) {
    res.status(400).json({ ok: false, error: 'まだボスが討伐されていません。' });
    return;
  }

  const entryId = `${hourKey}_${visitorId}`;
  const entryRaw = entries[entryId];
  const entry = entryRaw ? normalizeRaidEntryDoc(entryId, entryRaw) : null;
  if (!entry || entry.damage <= 0) {
    res.status(404).json({ ok: false, error: 'レイド参加記録が見つかりません。' });
    return;
  }
  if (entry.claimed) {
    res.status(409).json({ ok: false, alreadyClaimed: true, error: 'すでに報酬を受け取り済みです。' });
    return;
  }

  const hourEntries = Object.values(entries)
    .filter((e) => e && e.hourKey === hourKey)
    .map((e) => normalizeRaidEntryDoc(e.id, e));
  const ranked = rankRaidLeaderboard(hourEntries, RAID_TOP_RANK_LIMIT);
  const mine = ranked.find((r) => r.visitorId === visitorId);
  const cratesCount = mine ? calculateRaidRewardCrates(mine.rank) : 0;
  if (!mine || cratesCount <= 0) {
    res.status(403).json({ ok: false, error: 'Top 10入賞対象外です。' });
    return;
  }

  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      await firestoreDb.updateDoc('raidEntries', entryId, {
        claimed: true,
        updatedAt: serverTimestamp(),
      });
      firestoreSynced = true;
    } catch (err) {
      console.error('Failed to mark raid reward claimed in Firestore:', err);
    }
  }

  const localEntries = readJsonObject(RAID_ENTRIES_FILE);
  if (localEntries[entryId]) {
    localEntries[entryId].claimed = true;
    writeJsonAtomic(RAID_ENTRIES_FILE, localEntries);
  }
  if (raidCache.entries && raidCache.entries[entryId]) {
    raidCache.entries[entryId].claimed = true;
  }

  res.json({
    ok: true,
    hourKey,
    entryId,
    rank: mine.rank,
    cratesCount,
    firestoreSynced,
  });
});

// =========================================================================
// News Announcements & Emoji Reactions API
// =========================================================================
async function loadNewsMaps(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && newsCache.posts && newsCache.reactions && now - newsCache.fetchedAt < NEWS_CACHE_TTL_MS) {
    return { posts: newsCache.posts, reactions: newsCache.reactions };
  }

  const localPosts = readJsonObject(NEWS_POSTS_FILE);
  const localReactions = readJsonObject(NEWS_REACTIONS_FILE);
  if (!firestoreDb) {
    return { posts: localPosts, reactions: localReactions };
  }

  try {
    const [postDocs, reactionDocs] = await Promise.all([
      firestoreDb.queryEq('newsPosts', 'newsScope', NEWS_SCOPE),
      firestoreDb.queryEq('newsReactions', 'reactionScope', 'public_news_reaction'),
    ]);
    const mergedPosts = {};
    const fsPostIds = new Set();
    for (const d of postDocs) {
      const norm = normalizeNewsPostDoc(d.id, d.data);
      if (norm.postId && !norm.deleted && norm.newsScope === NEWS_SCOPE) {
        fsPostIds.add(norm.postId);
        mergedPosts[norm.postId] = { ...norm, existsInFirestore: true };
      }
    }
    for (const [k, prev] of Object.entries(localPosts)) {
      if (!fsPostIds.has(k) && prev && !prev.deleted && !prev.existsInFirestore) {
        mergedPosts[k] = prev;
      }
    }

    const mergedReactions = {};
    const fsReactIds = new Set();
    for (const d of reactionDocs) {
      const norm = normalizeNewsReactionDoc(d.id, d.data);
      if (norm.reactionId && norm.postId && norm.visitorId) {
        fsReactIds.add(norm.reactionId);
        mergedReactions[norm.reactionId] = { ...norm, existsInFirestore: true };
      }
    }
    for (const [k, prev] of Object.entries(localReactions)) {
      if (!fsReactIds.has(k) && prev && !prev.existsInFirestore) {
        mergedReactions[k] = prev;
      }
    }

    newsCache = { fetchedAt: now, posts: mergedPosts, reactions: mergedReactions };
    writeJsonAtomic(NEWS_POSTS_FILE, mergedPosts);
    writeJsonAtomic(NEWS_REACTIONS_FILE, mergedReactions);
    return { posts: mergedPosts, reactions: mergedReactions };
  } catch (err) {
    console.warn('Firestore news read fallback to local cache:', err?.message || err);
    return {
      posts: newsCache.posts || localPosts,
      reactions: newsCache.reactions || localReactions,
    };
  }
}

app.get('/api/news', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { visitorId: cookieVisitorId } = getOrIssueVisitor(req, res);
  const resolvedVisitorId = sanitizeNewsTokenId(
    resolvePresenceDocId(typeof req.query.visitorId === 'string' ? req.query.visitorId : '', cookieVisitorId)
  );
  const { posts, reactions } = await loadNewsMaps(false);
  const sortedPosts = sortNewsPostsDesc(Object.values(posts));
  const reactionSummary = aggregateNewsReactionsForPosts(
    sortedPosts,
    Object.values(reactions),
    resolvedVisitorId
  );

  res.json({
    ok: true,
    serverNowMs: Date.now(),
    posts: sortedPosts,
    reactionSummary,
  });
});

app.post('/api/news/post', async (req, res) => {
  const adminMatch = await getValidAdminPayloadAsync(req);
  if (!adminMatch || !adminMatch.payload?.vid) {
    res.status(403).json({ ok: false, error: 'ニュース投稿には管理者認証が必要です。' });
    return;
  }

  const body = req.body || {};
  const title = sanitizeNewsTitle(body.title);
  const content = sanitizeNewsBody(body.content ?? body.body);
  if (!title || title.length > NEWS_TITLE_MAX) {
    res.status(400).json({ ok: false, error: `タイトルを1〜${NEWS_TITLE_MAX}文字で入力してください。` });
    return;
  }
  if (!content || content.length > NEWS_BODY_MAX) {
    res.status(400).json({ ok: false, error: `本文を1〜${NEWS_BODY_MAX}文字で入力してください。` });
    return;
  }

  const nowMs = Date.now();
  const postId = `news_${nowMs}_${crypto.randomBytes(4).toString('hex')}`;
  const authorVisitorId = sanitizeNewsTokenId(adminMatch.payload.vid);
  const authorName = sanitizePresenceUsername(body.authorName || '運営者');

  const docData = {
    postId,
    authorVisitorId,
    authorName,
    isAdminVerified: true,
    title,
    content,
    deleted: false,
    newsScope: NEWS_SCOPE,
    createdAtMs: nowMs,
    serverAuth: FIRESTORE_SERVER_AUTH,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      await ensureAdminRegisteredInFirestore(authorVisitorId, authorName);
      await firestoreDb.setDoc('newsPosts', postId, docData);
      firestoreSynced = true;
    } catch (err) {
      console.error('Failed to publish news post in Firestore:', err);
    }
  }

  const localPosts = readJsonObject(NEWS_POSTS_FILE);
  const savedPost = {
    ...normalizeNewsPostDoc(postId, { ...docData, updatedAtMs: nowMs }),
    existsInFirestore: firestoreSynced,
  };
  localPosts[postId] = savedPost;
  writeJsonAtomic(NEWS_POSTS_FILE, localPosts);
  if (newsCache.posts) {
    newsCache.posts[postId] = savedPost;
  }

  broadcastWs({
    type: 'news_update',
    action: 'post',
    post: savedPost,
  });

  res.json({
    ok: true,
    post: savedPost,
    firestoreSynced,
  });
});

app.post('/api/news/delete', async (req, res) => {
  const adminMatch = await getValidAdminPayloadAsync(req);
  if (!adminMatch || !adminMatch.payload?.vid) {
    res.status(403).json({ ok: false, error: 'ニュース削除には管理者認証が必要です。' });
    return;
  }

  const postId = sanitizeNewsTokenId(req.body?.postId);
  if (!postId) {
    res.status(400).json({ ok: false, error: 'ニュースIDが不正です。' });
    return;
  }

  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      await firestoreDb.updateDoc('newsPosts', postId, {
        deleted: true,
        newsScope: 'deleted_news',
        updatedAt: serverTimestamp(),
      });
      firestoreSynced = true;
    } catch (err) {
      console.warn('Failed to soft-delete news post in Firestore:', err?.message || err);
    }
  }

  const localPosts = readJsonObject(NEWS_POSTS_FILE);
  if (localPosts[postId]) {
    delete localPosts[postId];
    writeJsonAtomic(NEWS_POSTS_FILE, localPosts);
  }
  if (newsCache.posts && newsCache.posts[postId]) {
    delete newsCache.posts[postId];
  }

  broadcastWs({
    type: 'news_update',
    action: 'delete',
    postId,
  });

  res.json({
    ok: true,
    postId,
    firestoreSynced,
  });
});

app.post('/api/news/react', async (req, res) => {
  const { visitorId: cookieVisitorId, visitorKey } = getOrIssueVisitor(req, res);
  const body = req.body || {};
  const postId = sanitizeNewsTokenId(body.postId);
  const reactionType = typeof body.reactionType === 'string' ? body.reactionType.trim() : '';
  const visitorId = sanitizeNewsTokenId(resolvePresenceDocId(body.visitorId, cookieVisitorId));

  if (!postId || !visitorId || !isValidNewsReactionType(reactionType, true)) {
    res.status(400).json({ ok: false, error: 'リアクション指定が不正です。' });
    return;
  }

  const { posts, reactions } = await loadNewsMaps(false);
  const targetPost = posts[postId];
  if (!targetPost || targetPost.deleted || targetPost.newsScope !== NEWS_SCOPE) {
    res.status(404).json({ ok: false, error: '対象のニュースが見つかりません。' });
    return;
  }

  const nowMs = Date.now();
  const reactionId = `${postId}_${visitorId}`;
  const existing = reactions[reactionId];
  const docData = {
    reactionId,
    postId,
    visitorId,
    reactionType,
    reactionScope: 'public_news_reaction',
    serverAuth: FIRESTORE_SERVER_AUTH,
    updatedAt: serverTimestamp(),
  };

  let firestoreSynced = false;
  if (firestoreDb) {
    try {
      if (existing?.existsInFirestore) {
        await firestoreDb.updateDoc('newsReactions', reactionId, {
          reactionType,
          updatedAt: serverTimestamp(),
        });
      } else {
        await firestoreDb.setDoc('newsReactions', reactionId, docData);
      }
      firestoreSynced = true;
    } catch (err) {
      console.error('Failed to save news reaction in Firestore:', err);
    }
  }

  const localReactions = readJsonObject(NEWS_REACTIONS_FILE);
  const savedReaction = {
    ...normalizeNewsReactionDoc(reactionId, { ...docData, updatedAtMs: nowMs }),
    existsInFirestore: Boolean(existing?.existsInFirestore || firestoreSynced),
  };
  localReactions[reactionId] = savedReaction;
  writeJsonAtomic(NEWS_REACTIONS_FILE, localReactions);
  if (newsCache.reactions) {
    newsCache.reactions[reactionId] = savedReaction;
  }

  const sortedPosts = sortNewsPostsDesc(Object.values(posts));
  const summaryMap = aggregateNewsReactionsForPosts(
    sortedPosts,
    Object.values({ ...reactions, [reactionId]: savedReaction }),
    visitorId
  );

  broadcastWs({
    type: 'news_update',
    action: 'react',
    postId,
    reactionType,
  });

  res.json({
    ok: true,
    visitorKey,
    postId,
    reactionType,
    summary: summaryMap[postId] || {
      counts: Object.fromEntries(NEWS_REACTIONS.map((k) => [k, 0])),
      myReaction: reactionType,
    },
    firestoreSynced,
  });
});

// =========================================================================
// Backend Health, Local Player Inventories & Admin Command Relay (Quota-Free)
// =========================================================================
app.get('/api/health/backend', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    wsClients: wsClientRegistry.size,
    firestoreConfigured: Boolean(firestoreDb),
    firestoreQuotaPaused: Boolean(firestoreDb?.isQuotaPaused?.()),
    firestoreCooldownMs: firestoreDb?.getQuotaCooldownRemainingMs?.() || 0,
  });
});

app.post('/api/player/inventory', (req, res) => {
  const { visitorId: cookieVisitorId } = getOrIssueVisitor(req, res);
  const body = req.body || {};
  const visitorId = sanitizeClientTokenId(resolvePresenceDocId(body.visitorId, cookieVisitorId));
  if (!visitorId) {
    res.status(400).json({ ok: false, error: 'visitorIdが不正です。' });
    return;
  }
  const username = sanitizePresenceUsername(body.username);
  const ballsJson = typeof body.ballsJson === 'string' ? body.ballsJson.slice(0, 60000) : '[]';
  const totalBalls = Math.max(0, Math.floor(Number(body.totalBalls) || 0));
  const nowMs = Date.now();
  const invMap = readJsonObject(PLAYER_INVENTORIES_FILE);
  const record = {
    visitorId,
    username,
    ballsJson,
    totalBalls,
    updatedAtMs: nowMs,
  };
  invMap[visitorId] = record;
  writeJsonAtomic(PLAYER_INVENTORIES_FILE, invMap);
  broadcastWs({
    type: 'inventory_update',
    record,
  });
  res.json({ ok: true, record });
});

app.get('/api/admin/inventories', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!(await isAdminRequestAsync(req))) {
    res.status(403).json({ ok: false, error: '管理者認証が必要です。' });
    return;
  }
  const invMap = readJsonObject(PLAYER_INVENTORIES_FILE);
  res.json({
    ok: true,
    inventories: Object.values(invMap),
  });
});

app.post('/api/profile/backup', (req, res) => {
  const { visitorId: cookieVisitorId } = getOrIssueVisitor(req, res);
  const body = req.body || {};
  const webKey = sanitizeWebKey(body.webKey || cookieVisitorId);
  if (!webKey) {
    res.status(400).json({ ok: false, error: 'Webキーが不正です。' });
    return;
  }
  const safeProfile = buildProfileBackupPayload(body.profile);
  if (!safeProfile) {
    res.status(400).json({ ok: false, error: '保存するデータが大きすぎるか不正です。' });
    return;
  }
  const backupsMap = readJsonObject(PLAYER_BACKUPS_FILE);
  const existing = backupsMap[webKey]?.profile || null;
  if (!body.force && !shouldReplaceBackup(existing, safeProfile)) {
    res.json({ ok: true, skipped: true, webKey, updatedAtMs: backupsMap[webKey]?.updatedAtMs || 0 });
    return;
  }
  const nowMs = Date.now();
  backupsMap[webKey] = {
    webKey,
    profile: safeProfile,
    username: sanitizePresenceUsername(safeProfile.username),
    updatedAtMs: nowMs,
  };
  writeJsonAtomic(PLAYER_BACKUPS_FILE, backupsMap);
  res.json({ ok: true, skipped: false, webKey, updatedAtMs: nowMs });
});

app.get('/api/profile/backup/:webKey', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const webKey = sanitizeWebKey(req.params?.webKey || '');
  if (!webKey) {
    res.status(400).json({ ok: false, found: false, error: 'Webキーが不正です。' });
    return;
  }
  const backupsMap = readJsonObject(PLAYER_BACKUPS_FILE);
  const backup = backupsMap[webKey];
  if (backup && backup.profile && typeof backup.profile === 'object') {
    res.json({
      ok: true,
      found: true,
      partial: false,
      webKey,
      updatedAtMs: Number(backup.updatedAtMs) || 0,
      profile: backup.profile,
    });
    return;
  }
  // Fallback: check playerInventories.json so players who lost data earlier can recover their balls
  const invMap = readJsonObject(PLAYER_INVENTORIES_FILE);
  const invKey = Object.keys(invMap).find(
    (k) => k === webKey || sanitizeWebKey(invMap[k]?.visitorId || '') === webKey
  );
  if (invKey && invMap[invKey]) {
    res.json({
      ok: true,
      found: true,
      partial: true,
      webKey,
      updatedAtMs: Number(invMap[invKey].updatedAtMs) || 0,
      inventoryRecord: invMap[invKey],
    });
    return;
  }
  res.json({ ok: true, found: false, partial: false, webKey });
});

app.post('/api/admin/commands', async (req, res) => {
  if (!(await isAdminRequestAsync(req))) {
    res.status(403).json({ ok: false, error: '管理者認証が必要です。' });
    return;
  }
  const docs = Array.isArray(req.body?.commands) ? req.body.commands.slice(0, 50) : [];
  if (docs.length === 0) {
    res.status(400).json({ ok: false, error: '送信するコマンドがありません。' });
    return;
  }
  const nowMs = Date.now();
  const existing = readJsonArray(ADMIN_COMMANDS_FILE);
  const invMap = readJsonObject(PLAYER_INVENTORIES_FILE);
  let invChanged = false;
  const saved = [];
  for (const doc of docs) {
    if (!doc || typeof doc !== 'object' || !doc.commandId) continue;
    const item = {
      ...doc,
      createdAtMs: Number(doc.createdAtMs) || nowMs,
      serverSavedAtMs: nowMs,
    };
    existing.unshift(item);
    saved.push(item);

    // Immediately mirror /remove deductions on the server inventory snapshot so /remove list updates right away
    if (item.type === 'remove' && item.ballId && item.targetVisitorId && item.targetVisitorId !== '*') {
      const targetKey = Object.keys(invMap).find(
        (k) =>
          k === item.targetVisitorId ||
          (item.targetName &&
            invMap[k]?.username &&
            String(invMap[k].username).trim().toLowerCase() === String(item.targetName).trim().toLowerCase())
      );
      if (targetKey && invMap[targetKey]) {
        try {
          const parsedBalls = JSON.parse(invMap[targetKey].ballsJson || '[]');
          if (Array.isArray(parsedBalls)) {
            const removeQty = Math.max(1, Math.min(9999, Math.round(Number(item.durationSec) || 1)));
            const nextBalls = [];
            let nextTotal = 0;
            for (const entry of parsedBalls) {
              const id = Array.isArray(entry) ? entry[0] : entry?.id;
              const cnt = Math.max(0, Math.floor(Number(Array.isArray(entry) ? entry[1] : entry?.count) || 0));
              if (!id || cnt <= 0) continue;
              if (id === item.ballId) {
                const remain = Math.max(0, cnt - removeQty);
                if (remain > 0) {
                  nextBalls.push([id, remain]);
                  nextTotal += remain;
                }
              } else {
                nextBalls.push([id, cnt]);
                nextTotal += cnt;
              }
            }
            invMap[targetKey] = {
              ...invMap[targetKey],
              ballsJson: JSON.stringify(nextBalls),
              totalBalls: nextTotal,
              updatedAtMs: nowMs,
            };
            invChanged = true;
            broadcastWs({ type: 'inventory_update', record: invMap[targetKey] });
          }
        } catch {
          // Ignore malformed ballsJson
        }
      }
    }
  }
  if (invChanged) {
    writeJsonAtomic(PLAYER_INVENTORIES_FILE, invMap);
  }
  writeJsonAtomic(ADMIN_COMMANDS_FILE, existing.slice(0, 500));
  broadcastWs({
    type: 'admin_command_created',
    commands: saved,
  });
  res.json({
    ok: true,
    count: saved.length,
    commands: saved,
  });
});

app.get('/api/admin/commands/pending', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const selfVisitorId = sanitizeClientTokenId(String(req.query.visitorId || ''));
  const selfUsername = String(req.query.username || '').trim().toLowerCase();
  const sinceMs = Math.max(0, Number(req.query.sinceMs) || (Date.now() - 24 * 60 * 60 * 1000));
  const all = readJsonArray(ADMIN_COMMANDS_FILE);
  const matched = all.filter((cmd) => {
    if (!cmd || !cmd.commandId) return false;
    if ((Number(cmd.createdAtMs) || 0) < sinceMs) return false;
    if (cmd.selectorType === 'all' || cmd.targetVisitorId === '*') return true;
    if (selfVisitorId && cmd.targetVisitorId === selfVisitorId) return true;
    if (selfUsername && typeof cmd.targetName === 'string' && cmd.targetName.trim().toLowerCase() === selfUsername) {
      return true;
    }
    return false;
  });
  res.json({ ok: true, commands: matched.slice(0, 100) });
});

app.use(express.static(__dirname));

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const httpServer = http.createServer(app);
const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

wss.on('connection', (ws) => {
  const clientEntry = {
    ws,
    clientId: '',
    visitorId: '',
    username: 'プレイヤー',
    highestRarity: 'common',
    rarityCounts: {},
    tradeRequestsEnabled: true,
    partyInvitesEnabled: true,
    isAdminVerified: false,
    connectedAtMs: Date.now(),
  };
  wsClientRegistry.add(clientEntry);

  try {
    ws.send(
      JSON.stringify({
        type: 'backend_status',
        wsClients: wsClientRegistry.size,
        firestoreQuotaPaused: Boolean(firestoreDb?.isQuotaPaused?.()),
        firestoreCooldownMs: firestoreDb?.getQuotaCooldownRemainingMs?.() || 0,
      })
    );
  } catch {
    // Ignore
  }

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(String(raw || '{}'));
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'register') {
        if (msg.clientId) clientEntry.clientId = sanitizeClientTokenId(String(msg.clientId)) || clientEntry.clientId;
        if (msg.visitorId) clientEntry.visitorId = sanitizeClientTokenId(String(msg.visitorId)) || clientEntry.visitorId;
        if (typeof msg.username === 'string') clientEntry.username = sanitizePresenceUsername(msg.username);
        if (typeof msg.highestRarity === 'string' && RARITY_RANK[msg.highestRarity] !== undefined) {
          clientEntry.highestRarity = msg.highestRarity;
        }
        if (msg.rarityCounts && typeof msg.rarityCounts === 'object') {
          const cleanCounts = {};
          for (const r of Object.keys(RARITY_RANK)) {
            cleanCounts[r] = Math.max(0, Math.floor(Number(msg.rarityCounts[r]) || 0));
          }
          clientEntry.rarityCounts = cleanCounts;
        }
        if (typeof msg.tradeRequestsEnabled === 'boolean') {
          clientEntry.tradeRequestsEnabled = msg.tradeRequestsEnabled;
        }
        if (typeof msg.partyInvitesEnabled === 'boolean') {
          clientEntry.partyInvitesEnabled = msg.partyInvitesEnabled;
        }
        if (typeof msg.isAdminVerified === 'boolean') {
          clientEntry.isAdminVerified = msg.isAdminVerified;
        }
        broadcastWs({ type: 'trade_online_dirty', ts: Date.now() });
      } else if (msg.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong', ts: Date.now() }));
      }
    } catch {
      // Ignore malformed frame
    }
  });

  ws.on('close', () => {
    wsClientRegistry.delete(clientEntry);
    broadcastWs({ type: 'trade_online_dirty', ts: Date.now() });
  });

  ws.on('error', () => {
    wsClientRegistry.delete(clientEntry);
  });
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT} (HTTP + WebSocket /ws)`);
});
