import {
  RARITY_ORDER,
  isClonedBallId,
  resolveBallSpec,
} from '../assets/ballImages.js';

export const MAX_TRADE_BALLS = 4;
export const TRADE_COUNTDOWN_SECONDS = 5;

export const TRADE_PRESET_MESSAGES = Object.freeze([
  { id: 'add', text: 'add (もっと増やして)' },
  { id: 'remove', text: 'remove (減らして)' },
  { id: 'what', text: 'what (何が欲しい？)' },
]);

export const RARITY_RANK = Object.freeze({
  common: 0,
  uncommon: 1,
  rare: 2,
  super_rare: 3,
  legend: 4,
  mythic: 5,
  unique: 6,
});

/**
 * Calculates the total number of ball copies a player owns of a given rarity.
 */
export function getOwnedCountForRarity(profile, targetRarity, catalog) {
  if (!profile || !Array.isArray(profile.ownedBalls)) return 0;
  const ballCounts = profile.ballCounts && typeof profile.ballCounts === 'object' ? profile.ballCounts : {};
  let total = 0;
  for (const ballId of profile.ownedBalls) {
    if (isClonedBallId(ballId)) continue;
    const spec = resolveBallSpec(ballId, catalog);
    if (spec && spec.rarity === targetRarity) {
      const count = Math.max(1, Math.floor(Number(ballCounts[ballId]) || 1));
      total += count;
    }
  }
  return total;
}

export function getAllRarityCounts(profile, catalog) {
  const counts = {};
  for (const r of RARITY_ORDER) {
    counts[r] = getOwnedCountForRarity(profile, r, catalog);
  }
  return counts;
}

/**
 * Returns the highest unlocked rarity for a player based on owned balls (excluding clones).
 */
export function getPlayerHighestRarity(profile, catalog) {
  if (!profile || !Array.isArray(profile.ownedBalls) || profile.ownedBalls.length === 0) {
    return 'common';
  }
  let highestRank = -1;
  let highestRarity = 'common';
  for (const ballId of profile.ownedBalls) {
    if (isClonedBallId(ballId)) continue;
    const spec = resolveBallSpec(ballId, catalog);
    const rarity = spec?.rarity || 'common';
    const rank = RARITY_RANK[rarity] ?? 0;
    if (rank > highestRank) {
      highestRank = rank;
      highestRarity = rarity;
    }
  }
  return highestRarity;
}

/**
 * Checks if a recipient can receive a ball of `ballRarity`.
 * Rule:
 * If ballRarity <= recipient's highest rarity, allowed.
 * If ballRarity > recipient's highest rarity, allowed ONLY IF recipient owns 10+ total balls of that rarity.
 */
export function canPlayerReceiveRarity(recipientProfile, ballRarity, catalog) {
  if (!ballRarity) return false;
  const ballRank = RARITY_RANK[ballRarity] ?? 0;
  const recipientHighest = getPlayerHighestRarity(recipientProfile, catalog);
  const recipientHighestRank = RARITY_RANK[recipientHighest] ?? 0;

  if (ballRank <= recipientHighestRank) {
    return true;
  }
  // If higher than highest unlocked rarity, check if total owned of this rarity >= 10
  const ownedCountInRarity = getOwnedCountForRarity(recipientProfile, ballRarity, catalog);
  return ownedCountInRarity >= 10;
}

/**
 * Validates whether a specific ball can be put into a trade offer by the sender for the recipient.
 */
export function validateBallForTrade(ballId, senderProfile, recipientProfile, catalog) {
  if (!ballId) return { valid: false, error: 'ボールが指定されていません。' };
  if (isClonedBallId(ballId)) {
    return { valid: false, error: '複製のキャラはトレードに出せません。' };
  }
  const spec = resolveBallSpec(ballId, catalog);
  if (!spec) {
    return { valid: false, error: '存在しないボールです。' };
  }
  if (!senderProfile?.ownedBalls?.includes(ballId)) {
    return { valid: false, error: '所持していないボールです。' };
  }
  if (!canPlayerReceiveRarity(recipientProfile, spec.rarity, catalog)) {
    const rarityLabel = spec.rarity;
    return {
      valid: false,
      error: `相手の最高レアリティを超えています（${rarityLabel}を10体以上所持で解禁）。`,
    };
  }
  return { valid: true, spec };
}

/**
 * Checks if incoming trade requests from senderId are currently blocked by a 5-minute mute.
 */
export function isTradeBlockedForSender(senderId, muteMap, now = Date.now()) {
  if (!senderId || !muteMap || typeof muteMap !== 'object') return false;
  const expireAt = Number(muteMap[senderId]) || 0;
  return expireAt > now;
}

/**
 * Adds senderId to muteMap for durationMs (default 5 minutes).
 */
export function addMuteTradeSender(senderId, muteMap, durationMs = 5 * 60 * 1000, now = Date.now()) {
  const next = { ...(muteMap || {}) };
  if (senderId) {
    next[senderId] = now + durationMs;
  }
  // Prune expired
  for (const [k, exp] of Object.entries(next)) {
    if (exp <= now) delete next[k];
  }
  return next;
}

/**
 * Performs atomic trade transfer between two profiles.
 */
export function executeTradeSwap(profileA, profileB, offerA, offerB, catalog) {
  const pA = JSON.parse(JSON.stringify(profileA));
  const pB = JSON.parse(JSON.stringify(profileB));

  const coinsA = Math.max(0, Math.floor(Number(offerA?.coins) || 0));
  const coinsB = Math.max(0, Math.floor(Number(offerB?.coins) || 0));

  pA.coins = Math.max(0, (Number(pA.coins) || 0) - coinsA + coinsB);
  pB.coins = Math.max(0, (Number(pB.coins) || 0) - coinsB + coinsA);

  const ballsFromA = Array.isArray(offerA?.balls) ? offerA.balls.slice(0, MAX_TRADE_BALLS) : [];
  const ballsFromB = Array.isArray(offerB?.balls) ? offerB.balls.slice(0, MAX_TRADE_BALLS) : [];

  // Transfer balls A -> B
  for (const ballId of ballsFromA) {
    if (isClonedBallId(ballId)) continue;
    removeOneBallCopy(pA, ballId);
    addOneBallCopy(pB, ballId, pA.ballLevels?.[ballId] || 1);
  }

  // Transfer balls B -> A
  for (const ballId of ballsFromB) {
    if (isClonedBallId(ballId)) continue;
    removeOneBallCopy(pB, ballId);
    addOneBallCopy(pA, ballId, pB.ballLevels?.[ballId] || 1);
  }

  // Safety: equippedBalls cannot be empty
  ensureEquippedNotEmpty(pA);
  ensureEquippedNotEmpty(pB);

  return { profileA: pA, profileB: pB };
}

export function applyTradeSwapForSelf(selfProfile, myOffer, partnerOffer, partnerBallLevels = {}) {
  const next = JSON.parse(JSON.stringify(selfProfile));
  const myCoins = Math.max(0, Math.floor(Number(myOffer?.coins) || 0));
  const partnerCoins = Math.max(0, Math.floor(Number(partnerOffer?.coins) || 0));
  next.coins = Math.max(0, (Number(next.coins) || 0) - myCoins + partnerCoins);

  const myBalls = Array.isArray(myOffer?.balls) ? myOffer.balls.slice(0, MAX_TRADE_BALLS) : [];
  const partnerBalls = Array.isArray(partnerOffer?.balls) ? partnerOffer.balls.slice(0, MAX_TRADE_BALLS) : [];

  for (const ballId of myBalls) {
    if (isClonedBallId(ballId)) continue;
    removeOneBallCopy(next, ballId);
  }
  for (const ballId of partnerBalls) {
    if (isClonedBallId(ballId)) continue;
    const lvl = Number(partnerBallLevels?.[ballId]) || Number(partnerOffer?.ballLevels?.[ballId]) || 1;
    addOneBallCopy(next, ballId, lvl);
  }

  ensureEquippedNotEmpty(next);
  return next;
}

function removeOneBallCopy(profile, ballId) {
  profile.ballCounts = profile.ballCounts || {};
  const currentCount = Math.max(1, Math.floor(Number(profile.ballCounts[ballId]) || 1));
  const nextCount = currentCount - 1;
  if (nextCount > 0) {
    profile.ballCounts[ballId] = nextCount;
  } else {
    delete profile.ballCounts[ballId];
    const idx = profile.ownedBalls.indexOf(ballId);
    if (idx !== -1) {
      profile.ownedBalls.splice(idx, 1);
    }
    // Remove from equipped if no copies remain
    let eqIdx;
    while ((eqIdx = profile.equippedBalls.indexOf(ballId)) !== -1) {
      profile.equippedBalls.splice(eqIdx, 1);
    }
  }
}

function addOneBallCopy(profile, ballId, transferredLevel = 1) {
  profile.ownedBalls = profile.ownedBalls || [];
  profile.ballCounts = profile.ballCounts || {};
  profile.ballLevels = profile.ballLevels || {};

  if (!profile.ownedBalls.includes(ballId)) {
    profile.ownedBalls.push(ballId);
  }
  profile.ballCounts[ballId] = (Number(profile.ballCounts[ballId]) || 0) + 1;
  if (!profile.ballLevels[ballId] || profile.ballLevels[ballId] < transferredLevel) {
    profile.ballLevels[ballId] = Math.max(1, transferredLevel);
  }
}

function ensureEquippedNotEmpty(profile) {
  profile.equippedBalls = profile.equippedBalls || [];
  if (profile.equippedBalls.length === 0) {
    profile.equippedBalls.push(profile.ownedBalls[0] || 'sponge_ball');
  }
}
