const DEFAULT_USERNAME = 'プレイヤー1';
const DEFAULT_BALL_ID = 'sponge_ball';
const MAX_BACKUP_JSON_BYTES = 180000;
const WEBKEY_PREFIX = 'ball_typing_profile_webkey_';

export function sanitizeWebKey(rawKey) {
  const raw = String(rawKey || '').trim();
  if (!raw) return '';
  const stripped = raw.startsWith(WEBKEY_PREFIX) ? raw.slice(WEBKEY_PREFIX.length) : raw;
  const cleaned = stripped.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 128);
  return cleaned.length >= 3 ? cleaned : '';
}

export function isLikelyEmptyProfile(profile) {
  if (!profile || typeof profile !== 'object') return true;
  const username = String(profile.username || '').trim();
  const coins = Math.max(0, Number(profile.coins) || 0);
  const presents = Math.max(0, Number(profile.presents) || 0);
  const owned = Array.isArray(profile.ownedBalls) ? profile.ownedBalls.filter((id) => typeof id === 'string') : [];
  const counts = profile.ballCounts && typeof profile.ballCounts === 'object' ? profile.ballCounts : {};
  const crates = profile.crates && typeof profile.crates === 'object' ? profile.crates : {};
  const boosts = profile.boostInventory && typeof profile.boostInventory === 'object' ? profile.boostInventory : {};

  const totalCrates = Object.values(crates).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const totalBoosts = Object.values(boosts).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const nonDefaultOwned = owned.some((id) => id !== DEFAULT_BALL_ID);
  const defaultCount = Math.max(0, Math.floor(Number(counts[DEFAULT_BALL_ID]) || 0));

  const playerLevel = Math.max(1, Math.floor(Number(profile.playerLevel) || 1));
  const playerXp = Math.max(0, Math.floor(Number(profile.playerXp) || 0));
  const upgradeCores = Math.max(0, Math.floor(Number(profile.upgradeCores) || 0));
  const upgrades = profile.upgrades && typeof profile.upgrades === 'object' ? profile.upgrades : {};
  const totalUpgradeLevels = Object.values(upgrades).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const materials = profile.materials && typeof profile.materials === 'object' ? profile.materials : {};
  const totalMaterials = Object.values(materials).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const craftItems = profile.craftItems && typeof profile.craftItems === 'object' ? profile.craftItems : {};
  const totalCraftItems = Object.values(craftItems).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);

  return (
    (username === '' || username === DEFAULT_USERNAME) &&
    coins === 0 &&
    presents === 0 &&
    totalCrates === 0 &&
    totalBoosts === 0 &&
    !nonDefaultOwned &&
    defaultCount <= 1 &&
    playerLevel <= 1 &&
    playerXp === 0 &&
    upgradeCores === 0 &&
    totalUpgradeLevels === 0 &&
    totalMaterials === 0 &&
    totalCraftItems === 0
  );
}

export function computeProfileProgressScore(profile) {
  if (!profile || typeof profile !== 'object') return 0;
  const coins = Math.max(0, Number(profile.coins) || 0);
  const presents = Math.max(0, Number(profile.presents) || 0);
  const owned = Array.isArray(profile.ownedBalls) ? profile.ownedBalls : [];
  const counts = profile.ballCounts && typeof profile.ballCounts === 'object' ? profile.ballCounts : {};
  const levels = profile.ballLevels && typeof profile.ballLevels === 'object' ? profile.ballLevels : {};
  const crates = profile.crates && typeof profile.crates === 'object' ? profile.crates : {};
  const upgrades = profile.upgrades && typeof profile.upgrades === 'object' ? profile.upgrades : {};
  const materials = profile.materials && typeof profile.materials === 'object' ? profile.materials : {};
  const craftItems = profile.craftItems && typeof profile.craftItems === 'object' ? profile.craftItems : {};

  const totalBalls = Object.values(counts).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const totalLevels = Object.values(levels).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const totalCrates = Object.values(crates).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const totalUpgrades = Object.values(upgrades).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const totalMaterials = Object.values(materials).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const totalCraftItems = Object.values(craftItems).reduce((acc, n) => acc + Math.max(0, Math.floor(Number(n) || 0)), 0);
  const playerLevel = Math.max(1, Math.floor(Number(profile.playerLevel) || 1));
  const upgradeCores = Math.max(0, Math.floor(Number(profile.upgradeCores) || 0));
  const customNameBonus = profile.username && profile.username !== DEFAULT_USERNAME ? 5 : 0;

  return (
    owned.length * 10 +
    totalBalls * 5 +
    totalLevels * 3 +
    totalCrates * 4 +
    (playerLevel - 1) * 15 +
    upgradeCores * 5 +
    totalUpgrades * 8 +
    totalMaterials * 2 +
    totalCraftItems * 20 +
    customNameBonus +
    Math.min(100, Math.floor((coins + presents) / 500))
  );
}

export function buildProfileBackupPayload(profile) {
  if (!profile || typeof profile !== 'object') return null;
  const cloned = {};
  const disallowedKeys = new Set(['isAdmin', 'isOperator', 'adminAuthenticated', '__proto__', 'constructor', 'prototype']);
  for (const [key, value] of Object.entries(profile)) {
    if (disallowedKeys.has(key)) continue;
    cloned[key] = value;
  }
  let serialized = '';
  try {
    serialized = JSON.stringify(cloned);
  } catch {
    return null;
  }
  if (!serialized || serialized.length > MAX_BACKUP_JSON_BYTES) {
    return null;
  }
  return JSON.parse(serialized);
}

export function shouldReplaceBackup(existingBackup, incomingBackup) {
  if (!incomingBackup || typeof incomingBackup !== 'object') return false;
  if (!existingBackup || typeof existingBackup !== 'object') return true;
  if (isLikelyEmptyProfile(incomingBackup) && !isLikelyEmptyProfile(existingBackup)) {
    return false;
  }
  return true;
}

export function applyPartialInventoryRecovery(currentProfile, inventoryRecord, isKnownBallFn = () => true) {
  const base = currentProfile && typeof currentProfile === 'object' ? { ...currentProfile } : {};
  const ownedSet = new Set(Array.isArray(base.ownedBalls) ? base.ownedBalls : [DEFAULT_BALL_ID]);
  const ballCounts = { ...(base.ballCounts && typeof base.ballCounts === 'object' ? base.ballCounts : {}) };
  const ballLevels = { ...(base.ballLevels && typeof base.ballLevels === 'object' ? base.ballLevels : {}) };
  const mutatedCounts = {
    ...(base.mutatedBallCounts && typeof base.mutatedBallCounts === 'object' ? base.mutatedBallCounts : {}),
  };

  let parsed = [];
  if (inventoryRecord && typeof inventoryRecord.ballsJson === 'string') {
    try {
      const raw = JSON.parse(inventoryRecord.ballsJson);
      if (Array.isArray(raw)) parsed = raw;
    } catch {
      parsed = [];
    }
  }

  let recoveredCount = 0;
  for (const entry of parsed) {
    const id = typeof entry?.id === 'string' ? entry.id.trim() : '';
    if (!id || !isKnownBallFn(id)) continue;
    const count = Math.max(1, Math.floor(Number(entry.count) || 1));
    const level = Math.max(1, Math.min(60, Math.floor(Number(entry.level) || 1)));
    const mutated = Math.max(0, Math.floor(Number(entry.mutatedCount) || 0));

    ownedSet.add(id);
    ballCounts[id] = Math.max(Math.max(0, Math.floor(Number(ballCounts[id]) || 0)), count);
    ballLevels[id] = Math.max(Math.max(1, Math.floor(Number(ballLevels[id]) || 1)), level);
    if (mutated > 0) {
      mutatedCounts[id] = Math.max(Math.max(0, Math.floor(Number(mutatedCounts[id]) || 0)), mutated);
    }
    recoveredCount += 1;
  }

  const nextUsername =
    (!base.username || base.username === DEFAULT_USERNAME) &&
    typeof inventoryRecord?.username === 'string' &&
    inventoryRecord.username.trim().length >= 2
      ? inventoryRecord.username.trim().slice(0, 12)
      : base.username || DEFAULT_USERNAME;

  return {
    recoveredCount,
    profile: {
      ...base,
      username: nextUsername,
      ownedBalls: Array.from(ownedSet),
      ballCounts,
      ballLevels,
      mutatedBallCounts: mutatedCounts,
    },
  };
}
