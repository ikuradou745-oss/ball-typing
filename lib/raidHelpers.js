export const RAID_BOSS_ID = 'titan_raid_ball';
export const RAID_BOSS_NAME = 'タイタンレイドボール';
export const RAID_BOSS_MAX_HP = 5000;
export const RAID_BOSS_ATK = 5;
export const RAID_SCOPE = 'public_raid';
export const RAID_ENTRY_SCOPE = 'public_raid_entry';
export const RAID_TOP_RANK_LIMIT = 10;

export const RAID_REWARD_TIERS = Object.freeze([
  Object.freeze({ minRank: 1, maxRank: 1, crates: 50, label: '1位' }),
  Object.freeze({ minRank: 2, maxRank: 2, crates: 25, label: '2位' }),
  Object.freeze({ minRank: 3, maxRank: 3, crates: 15, label: '3位' }),
  Object.freeze({ minRank: 4, maxRank: 10, crates: 5, label: '4〜10位' }),
]);

export function sanitizeRaidTokenId(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
}

export function isValidRaidHourKey(hourKey) {
  return typeof hourKey === 'string' && /^\d{4}-\d{2}-\d{2}-\d{2}$/.test(hourKey.trim());
}

export function getJstRaidHourKey(nowMs = Date.now()) {
  const ts = Number.isFinite(nowMs) ? nowMs : Date.now();
  const jstDate = new Date(ts + 9 * 60 * 60 * 1000);
  const year = jstDate.getUTCFullYear();
  const month = String(jstDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(jstDate.getUTCDate()).padStart(2, '0');
  const hour = String(jstDate.getUTCHours()).padStart(2, '0');
  return `${year}-${month}-${day}-${hour}`;
}

export function getJstRaidHourWindowLabel(hourKey) {
  if (!isValidRaidHourKey(hourKey)) return 'レイド (日本時間)';
  const parts = hourKey.trim().split('-');
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const hour = Number(parts[3]);
  const hStr = String(hour).padStart(2, '0');
  const nextHStr = String((hour + 1) % 24).padStart(2, '0');
  return `${month}月${day}日 ${hStr}:00 〜 ${nextHStr}:00 (日本時間)`;
}

export function getMsUntilNextJstHour(nowMs = Date.now()) {
  const ts = Number.isFinite(nowMs) ? nowMs : Date.now();
  const jstMs = ts + 9 * 60 * 60 * 1000;
  const mod = jstMs % 3600000;
  const rem = mod === 0 ? 3600000 : 3600000 - mod;
  return Math.max(1000, rem);
}

export function formatRaidCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function calculateRaidRewardCrates(rank) {
  const r = Math.floor(Number(rank));
  if (r === 1) return 50;
  if (r === 2) return 25;
  if (r === 3) return 15;
  if (r >= 4 && r <= 10) return 5;
  return 0;
}

export function createDefaultRaidBossState(hourKey = getJstRaidHourKey()) {
  const safeHourKey = isValidRaidHourKey(hourKey) ? hourKey.trim() : getJstRaidHourKey();
  return {
    hourKey: safeHourKey,
    bossId: RAID_BOSS_ID,
    maxHp: RAID_BOSS_MAX_HP,
    hp: RAID_BOSS_MAX_HP,
    status: 'active',
    totalDamageDealt: 0,
    clearedAtMs: 0,
    raidScope: RAID_SCOPE,
    updatedAtMs: Date.now(),
  };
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

export function normalizeRaidBossDoc(docId, data = {}) {
  const hourKey = isValidRaidHourKey(data.hourKey)
    ? data.hourKey.trim()
    : isValidRaidHourKey(docId)
      ? docId.trim()
      : getJstRaidHourKey();
  const maxHp = RAID_BOSS_MAX_HP;
  const rawHp = typeof data.hp === 'number' && Number.isFinite(data.hp) ? Math.floor(data.hp) : maxHp;
  const hp = Math.max(0, Math.min(maxHp, rawHp));
  const status = data.status === 'cleared' || hp <= 0 ? 'cleared' : 'active';
  const resolvedHp = status === 'cleared' ? 0 : hp;
  const totalDamageDealt = Math.max(0, maxHp - resolvedHp);
  const clearedAtMs =
    status === 'cleared'
      ? Math.max(0, Math.floor(Number(data.clearedAtMs) || 0))
      : 0;
  return {
    hourKey,
    bossId: RAID_BOSS_ID,
    maxHp,
    hp: resolvedHp,
    status,
    totalDamageDealt,
    clearedAtMs,
    raidScope: RAID_SCOPE,
    updatedAtMs: parseTimestampMs(data.updatedAt) || Number(data.updatedAtMs) || 0,
  };
}

export function normalizeRaidEntryDoc(docId, data = {}) {
  let hourKey = isValidRaidHourKey(data.hourKey) ? data.hourKey.trim() : '';
  let visitorId = sanitizeRaidTokenId(data.visitorId || '');
  if ((!hourKey || !visitorId) && typeof docId === 'string') {
    const m = /^(\d{4}-\d{2}-\d{2}-\d{2})_([a-zA-Z0-9_-]+)$/.exec(docId.trim());
    if (m) {
      hourKey = hourKey || m[1];
      visitorId = visitorId || sanitizeRaidTokenId(m[2]);
    }
  }
  const entryId = hourKey && visitorId ? `${hourKey}_${visitorId}` : String(docId || '');
  const damage =
    typeof data.damage === 'number' && Number.isFinite(data.damage)
      ? Math.max(0, Math.min(RAID_BOSS_MAX_HP, Math.floor(data.damage)))
      : 0;
  return {
    id: entryId,
    entryId,
    hourKey,
    visitorId,
    username: typeof data.username === 'string' && data.username.trim() ? data.username.trim().slice(0, 20) : 'プレイヤー',
    isAdminVerified: Boolean(data.isAdminVerified),
    damage,
    claimed: Boolean(data.claimed),
    raidScope: RAID_ENTRY_SCOPE,
    updatedAtMs: parseTimestampMs(data.updatedAt) || Number(data.updatedAtMs) || 0,
  };
}

export function rankRaidLeaderboard(entries, maxRank = RAID_TOP_RANK_LIMIT) {
  if (!Array.isArray(entries)) return [];
  const clean = entries.filter((e) => e && Number(e.damage) > 0 && e.visitorId);
  const sorted = [...clean].sort((a, b) => {
    const diff = Number(b.damage) - Number(a.damage);
    if (Math.abs(diff) > 0.0001) return diff;
    const tA = Number(a.updatedAtMs) || 0;
    const tB = Number(b.updatedAtMs) || 0;
    if (tA !== tB) return tA - tB;
    return String(a.visitorId).localeCompare(String(b.visitorId));
  });
  return sorted.slice(0, Math.max(1, maxRank)).map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
    rewardCrates: calculateRaidRewardCrates(idx + 1),
  }));
}

export function computeUnclaimedRaidRewards(raidBossesByHour, allEntries, visitorId, currentHourKey = getJstRaidHourKey()) {
  const cleanVisitorId = sanitizeRaidTokenId(visitorId);
  if (!cleanVisitorId || !Array.isArray(allEntries)) return [];

  const bossesMap = new Map();
  if (raidBossesByHour instanceof Map) {
    for (const [k, v] of raidBossesByHour.entries()) {
      if (v) bossesMap.set(k, v);
    }
  } else if (Array.isArray(raidBossesByHour)) {
    for (const b of raidBossesByHour) {
      if (b && b.hourKey) bossesMap.set(b.hourKey, b);
    }
  } else if (raidBossesByHour && typeof raidBossesByHour === 'object') {
    for (const [k, v] of Object.entries(raidBossesByHour)) {
      if (v) bossesMap.set(k, v);
    }
  }

  const byHour = new Map();
  for (const entry of allEntries) {
    if (!entry || !entry.hourKey || Number(entry.damage) <= 0) continue;
    if (!byHour.has(entry.hourKey)) byHour.set(entry.hourKey, []);
    byHour.get(entry.hourKey).push(entry);
  }

  const rewards = [];
  for (const [hourKey, entries] of byHour.entries()) {
    const boss = bossesMap.get(hourKey);
    const isCleared = Boolean(boss && (boss.status === 'cleared' || boss.hp <= 0));
    if (!isCleared) continue;

    const ranked = rankRaidLeaderboard(entries, RAID_TOP_RANK_LIMIT);
    const mine = ranked.find((r) => r.visitorId === cleanVisitorId);
    if (!mine || mine.claimed) continue;
    const cratesCount = calculateRaidRewardCrates(mine.rank);
    if (cratesCount <= 0) continue;

    rewards.push({
      hourKey,
      entryId: mine.id || `${hourKey}_${cleanVisitorId}`,
      rank: mine.rank,
      damage: mine.damage,
      cratesCount,
      isCurrentHour: hourKey === currentHourKey,
      windowLabel: getJstRaidHourWindowLabel(hourKey),
    });
  }

  return rewards.sort((a, b) => b.hourKey.localeCompare(a.hourKey));
}
