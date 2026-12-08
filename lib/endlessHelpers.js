import { computeScaledStatsForLevel, roundStat } from './ballCombatHelpers.js';

export const ENDLESS_MAX_LEVEL = 45;
export const ENDLESS_LEVEL_STEP = 5;
export const ENDLESS_FIRST_PLACE_COINS = 200000;
export const ENDLESS_FIRST_PLACE_BALL_ID = 'titan_drill_ball';
export const ENDLESS_BOARD_SCOPE = 'public_endless';
export const ENDLESS_RANK_REWARDS = Object.freeze({
  1: Object.freeze({
    rank: 1,
    coins: 200000,
    ballId: ENDLESS_FIRST_PLACE_BALL_ID,
    ballName: 'タイタンドリルボール',
  }),
  2: Object.freeze({
    rank: 2,
    coins: 200000,
    ballId: null,
    ballName: null,
  }),
  3: Object.freeze({
    rank: 3,
    coins: 100000,
    ballId: null,
    ballName: null,
  }),
  4: Object.freeze({
    rank: 4,
    coins: 50000,
    ballId: null,
    ballName: null,
  }),
  5: Object.freeze({
    rank: 5,
    coins: 10000,
    ballId: null,
    ballName: null,
  }),
});

export function getEndlessRewardForRank(rank) {
  const safeRank = Math.floor(Number(rank) || 0);
  return ENDLESS_RANK_REWARDS[safeRank] || null;
}

export function listEndlessRankRewards() {
  return [1, 2, 3, 4, 5].map((rank) => ENDLESS_RANK_REWARDS[rank]);
}
export const ENDLESS_NON_UNIQUE_TIERS = Object.freeze([
  'common',
  'uncommon',
  'rare',
  'super_rare',
  'legend',
]);

export const ENDLESS_CHECKPOINT_WAVES = Object.freeze([10, 20, 30]);

export function getUnlockedEndlessCheckpoints(bestWave) {
  const safeBest = Math.max(0, Math.floor(Number(bestWave) || 0));
  return ENDLESS_CHECKPOINT_WAVES.map((wave) => ({
    wave,
    unlocked: safeBest >= wave,
  }));
}

export function normalizeEndlessStartWave(requestedWave, bestWave) {
  const safeReq = Math.floor(Number(requestedWave) || 1);
  const safeBest = Math.max(0, Math.floor(Number(bestWave) || 0));
  if (ENDLESS_CHECKPOINT_WAVES.includes(safeReq) && safeBest >= safeReq) {
    return safeReq;
  }
  return 1;
}

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function getImplementedEndlessRarities(catalog) {
  if (!catalog || typeof catalog !== 'object') return ['common'];
  const balls = Object.values(catalog);
  const available = ENDLESS_NON_UNIQUE_TIERS.filter((rarity) =>
    balls.some((b) => b && b.rarity === rarity)
  );
  return available.length > 0 ? available : ['common'];
}

export function getEndlessWaveConfig(wave, catalog) {
  const safeWave = Math.max(1, Math.floor(Number(wave) || 1));
  const tiers = getImplementedEndlessRarities(catalog);
  const tierIdx = Math.floor((safeWave - 1) / 10);
  const cappedIdx = Math.min(tierIdx, tiers.length - 1);
  const rarity = tiers[cappedIdx];
  const extraCount = Math.max(0, tierIdx - (tiers.length - 1));
  const enemyCount = 4 + extraCount;
  const enemyLevel =
    safeWave === 1
      ? 1
      : Math.min(ENDLESS_MAX_LEVEL, (safeWave - 1) * ENDLESS_LEVEL_STEP);

  return {
    wave: safeWave,
    rarity,
    enemyCount,
    enemyLevel,
  };
}

export function buildEndlessEnemySpecs(wave, catalog, { partySize = 1, rng = Math.random } = {}) {
  const config = getEndlessWaveConfig(wave, catalog);
  const allBalls = catalog && typeof catalog === 'object' ? Object.values(catalog) : [];
  let pool = allBalls.filter((b) => b && b.rarity === config.rarity);
  if (pool.length === 0) {
    pool = allBalls.filter((b) => b && b.rarity !== 'unique');
  }
  if (pool.length === 0) return [];

  const safePartySize = Math.max(1, Math.min(4, Math.floor(Number(partySize) || 1)));
  const result = [];
  for (let i = 0; i < config.enemyCount; i++) {
    const roll = typeof rng === 'function' ? rng() : Math.random();
    const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(roll * pool.length)));
    const base = pool[idx];
    const scaled = computeScaledStatsForLevel(base.hp, base.atk, config.enemyLevel);
    const finalHp = safePartySize > 1 ? roundStat(scaled.hp * safePartySize) : scaled.hp;
    const finalAtk =
      safePartySize > 1 ? roundStat(scaled.atk * (safePartySize / 2)) : scaled.atk;
    result.push({
      ...base,
      level: scaled.level,
      hp: finalHp,
      maxHp: finalHp,
      atk: finalAtk,
      baseAtk: finalAtk,
    });
  }
  return result;
}

export function getJstSaturdayWeekKey(nowMs = Date.now()) {
  const safeNow = Number.isFinite(nowMs) ? nowMs : Date.now();
  const jst = new Date(safeNow + JST_OFFSET_MS);
  const day = jst.getUTCDay(); // 0 = Sun ... 6 = Sat
  const daysSinceSaturday = (day + 1) % 7;
  const satUtc = new Date(
    Date.UTC(jst.getUTCFullYear(), jst.getUTCMonth(), jst.getUTCDate() - daysSinceSaturday)
  );
  const y = satUtc.getUTCFullYear();
  const m = String(satUtc.getUTCMonth() + 1).padStart(2, '0');
  const d = String(satUtc.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftJstWeekKey(weekKey, deltaWeeks = 0) {
  if (typeof weekKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(weekKey)) {
    return getJstSaturdayWeekKey();
  }
  const [y, m, d] = weekKey.split('-').map(Number);
  const shifted = new Date(Date.UTC(y, m - 1, d + deltaWeeks * 7));
  const yy = shifted.getUTCFullYear();
  const mm = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(shifted.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function getCompletedJstWeekKeys(nowMs = Date.now(), lookbackWeeks = 8) {
  const current = getJstSaturdayWeekKey(nowMs);
  const count = Math.max(1, Math.min(26, Math.floor(Number(lookbackWeeks) || 8)));
  const keys = [];
  for (let i = 1; i <= count; i++) {
    keys.push(shiftJstWeekKey(current, -i));
  }
  return keys;
}

export function normalizeEndlessScoreDoc(docId, raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  let updatedAtMs = 0;
  if (data.updatedAt && typeof data.updatedAt.toMillis === 'function') {
    updatedAtMs = data.updatedAt.toMillis();
  } else if (typeof data.updatedAt === 'string') {
    const parsed = Date.parse(data.updatedAt);
    if (Number.isFinite(parsed)) updatedAtMs = parsed;
  } else if (typeof data.updatedAtMs === 'number') {
    updatedAtMs = data.updatedAtMs;
  }

  return {
    id: String(docId || ''),
    weekId: typeof data.weekId === 'string' ? data.weekId : '',
    visitorId: typeof data.visitorId === 'string' ? data.visitorId : '',
    username: typeof data.username === 'string' && data.username.trim() ? data.username.trim() : 'プレイヤー',
    bestWave: Math.max(0, Math.floor(Number(data.bestWave) || 0)),
    updatedAtMs,
  };
}

export function rankEndlessLeaderboard(entries, maxRank = 5) {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const bestByVisitor = new Map();
  for (const raw of entries) {
    if (!raw || !raw.visitorId) continue;
    const wave = Math.max(0, Math.floor(Number(raw.bestWave) || 0));
    if (wave <= 0) continue;
    const prev = bestByVisitor.get(raw.visitorId);
    const updatedAtMs = Number(raw.updatedAtMs) || 0;
    if (
      !prev ||
      wave > prev.bestWave ||
      (wave === prev.bestWave && updatedAtMs > 0 && (prev.updatedAtMs === 0 || updatedAtMs < prev.updatedAtMs))
    ) {
      bestByVisitor.set(raw.visitorId, {
        visitorId: String(raw.visitorId),
        username: String(raw.username || 'プレイヤー'),
        bestWave: wave,
        weekId: String(raw.weekId || ''),
        updatedAtMs,
      });
    }
  }

  const sorted = Array.from(bestByVisitor.values()).sort((a, b) => {
    if (b.bestWave !== a.bestWave) return b.bestWave - a.bestWave;
    if (a.updatedAtMs && b.updatedAtMs && a.updatedAtMs !== b.updatedAtMs) {
      return a.updatedAtMs - b.updatedAtMs;
    }
    return a.username.localeCompare(b.username, 'ja');
  });

  const ranked = [];
  let currentRank = 1;
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i].bestWave < sorted[i - 1].bestWave) {
      currentRank = i + 1;
    }
    if (currentRank > maxRank) break;
    ranked.push({
      ...sorted[i],
      rank: currentRank,
    });
  }
  return ranked;
}

export function computeUnclaimedEndlessRewards(
  entries,
  selfVisitorId,
  claimedWeekIds = [],
  currentWeekKey = getJstSaturdayWeekKey()
) {
  if (!Array.isArray(entries) || !selfVisitorId) return [];
  const claimedSet = new Set(Array.isArray(claimedWeekIds) ? claimedWeekIds : []);
  const byWeek = new Map();

  for (const entry of entries) {
    if (!entry || !entry.weekId || !/^\d{4}-\d{2}-\d{2}$/.test(entry.weekId)) continue;
    if (entry.weekId >= currentWeekKey) continue;
    if (claimedSet.has(entry.weekId)) continue;
    const list = byWeek.get(entry.weekId) || [];
    list.push(entry);
    byWeek.set(entry.weekId, list);
  }

  const rewards = [];
  for (const [weekId, weekEntries] of byWeek.entries()) {
    const ranked = rankEndlessLeaderboard(weekEntries, 5);
    const selfEntry = ranked.find((r) => r.visitorId === selfVisitorId);
    const rewardSpec = selfEntry ? getEndlessRewardForRank(selfEntry.rank) : null;
    if (selfEntry && rewardSpec) {
      rewards.push({
        weekId,
        rank: selfEntry.rank,
        bestWave: selfEntry.bestWave,
        coins: rewardSpec.coins,
        ballId: rewardSpec.ballId || null,
        ballName: rewardSpec.ballName || null,
      });
    }
  }

  rewards.sort((a, b) => b.weekId.localeCompare(a.weekId));
  return rewards;
}
