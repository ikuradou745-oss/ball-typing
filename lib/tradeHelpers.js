import {
  BALL_CATALOG,
  RARITY_ORDER,
  isClonedBallId,
  resolveBallSpec,
} from '../assets/ballImages.js';
import {
  CRATE_SPECS,
  normalizeCrates,
} from './christmasEventHelpers.js';

export const MAX_TRADE_BALLS = 4;
export const MAX_TRADE_CRATE_COUNT = 9999;
export const TRADE_COUNTDOWN_SECONDS = 5;
export const TRADE_PROFILE_SCOPE = 'public_trade';
export const TRADE_REQUEST_SCOPE = 'public_trade_req';
export const TRADE_SESSION_SCOPE = 'public_trade_session';
export const TRADE_REQUEST_TTL_MS = 25000;

export const MARKET_SCOPE = 'public_market';
export const MIN_MARKET_PRICE = 500;
export const MAX_MARKET_PRICE = 1000000000;
export const MAX_MARKET_LISTINGS_PER_PLAYER = 5;
export const MARKET_RARITY_MIN_BUY_COPIES = 10;
export const MARKET_HIGH_RARITY_MIN_COPIES = 4;

export const RARITY_MIN_MARKET_PRICE = Object.freeze({
  common: 500,
  uncommon: 500,
  rare: 500,
  super_rare: 10000,
  legend: 10000,
  mythic: 50000,
  godly: 100000,
  unique: 100000,
  admin: 100000,
  crate: 500,
});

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
  godly: 6,
  unique: 7,
  admin: 8,
});

export function sanitizeTradeTokenId(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 128) return '';
  return /^[a-zA-Z0-9_\-]+$/.test(trimmed) ? trimmed : '';
}

export function sanitizeTradeDisplayName(raw) {
  if (typeof raw !== 'string') return 'プレイヤー';
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 20);
  return cleaned || 'プレイヤー';
}

export function isMarketCrateId(itemId) {
  return typeof itemId === 'string' && Boolean(CRATE_SPECS[itemId]);
}

export function getRequiredMarketCopiesForRarity(rarity, itemType = 'ball') {
  if (itemType === 'crate' || rarity === 'crate' || rarity === 'unique' || rarity === 'admin') {
    return 0;
  }
  if (rarity === 'legend' || rarity === 'mythic' || rarity === 'godly') {
    return MARKET_HIGH_RARITY_MIN_COPIES;
  }
  return MARKET_RARITY_MIN_BUY_COPIES;
}

export function getRequiredTradeCopiesForRarity(rarity) {
  if (rarity === 'legend' || rarity === 'mythic' || rarity === 'godly' || rarity === 'admin') {
    return MARKET_HIGH_RARITY_MIN_COPIES;
  }
  return MARKET_RARITY_MIN_BUY_COPIES;
}

export function getMinMarketPrice(rarity = 'common', itemType = 'ball') {
  if (itemType === 'crate' || rarity === 'crate') {
    return RARITY_MIN_MARKET_PRICE.crate;
  }
  return RARITY_MIN_MARKET_PRICE[rarity] ?? MIN_MARKET_PRICE;
}

export function formatMarketCoinShort(coins) {
  const n = Math.max(0, Math.floor(Number(coins) || 0));
  if (n >= 1000000 && n % 1000000 === 0) return `${n / 1000000}M`;
  if (n >= 1000 && n % 1000 === 0) return `${n / 1000}k`;
  return n.toLocaleString();
}

export function getMarketPricePresetsForMin(minPrice = MIN_MARKET_PRICE) {
  const min = Math.max(MIN_MARKET_PRICE, Math.floor(Number(minPrice) || MIN_MARKET_PRICE));
  if (min >= 100000) return [100000, 150000, 250000, 500000, 1000000];
  if (min >= 50000) return [50000, 75000, 100000, 150000, 250000];
  if (min >= 10000) return [10000, 25000, 50000, 100000, 250000];
  return [500, 1000, 3000, 5000, 10000];
}

/**
 * Calculates the total number of ball copies a player owns of a given rarity.
 */
export function getOwnedCountForRarity(profile, targetRarity, catalog = BALL_CATALOG) {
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

export function getAllRarityCounts(profile, catalog = BALL_CATALOG) {
  const counts = {};
  for (const r of RARITY_ORDER) {
    counts[r] = getOwnedCountForRarity(profile, r, catalog);
  }
  return counts;
}

export function sanitizeTradeRarityCounts(raw) {
  const clean = {};
  for (const r of Object.keys(RARITY_RANK)) {
    const val = raw && typeof raw === 'object' ? Number(raw[r]) : 0;
    clean[r] = Number.isFinite(val) ? Math.max(0, Math.min(100000, Math.floor(val))) : 0;
  }
  return clean;
}

export function sanitizeTradeCratesMap(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object') return clean;
  for (const crateId of Object.keys(CRATE_SPECS)) {
    const val = Number(raw[crateId]);
    if (Number.isFinite(val)) {
      const qty = Math.max(0, Math.min(MAX_TRADE_CRATE_COUNT, Math.floor(val)));
      if (qty > 0) {
        clean[crateId] = qty;
      }
    }
  }
  return clean;
}

export function serializeTradeCratesKey(cratesMap) {
  const clean = sanitizeTradeCratesMap(cratesMap);
  return Object.keys(clean)
    .sort()
    .map((id) => `${id}:${clean[id]}`)
    .join(',');
}

/**
 * Returns the highest unlocked rarity for a player based on owned balls (excluding clones).
 */
export function getPlayerHighestRarity(profile, catalog = BALL_CATALOG) {
  if (!profile || !Array.isArray(profile.ownedBalls) || profile.ownedBalls.length === 0) {
    return 'common';
  }
  let highestRank = -1;
  let highestRarity = 'common';
  for (const ballId of profile.ownedBalls) {
    if (isClonedBallId(ballId)) continue;
    const spec = resolveBallSpec(ballId, catalog);
    const rawRarity = spec?.rarity || 'common';
    // Keep highestRarity within Firestore trade rule enum ('admin' maps to 'unique' for trade profile sync)
    const rarity = rawRarity === 'admin' ? 'unique' : rawRarity === 'godly' ? 'unique' : rawRarity;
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
 * If ballRarity > recipient's highest rarity, allowed ONLY IF recipient owns enough copies (4+ for legend/mythic, 10+ for others).
 */
export function canPlayerReceiveRarity(recipientProfile, ballRarity, catalog = BALL_CATALOG) {
  if (!ballRarity) return false;
  const ballRank = RARITY_RANK[ballRarity] ?? 0;
  const recipientHighest = getPlayerHighestRarity(recipientProfile, catalog);
  const recipientHighestRank = RARITY_RANK[recipientHighest] ?? 0;

  if (ballRank <= recipientHighestRank) {
    return true;
  }
  const requiredCopies = getRequiredTradeCopiesForRarity(ballRarity);
  const ownedCountInRarity = getOwnedCountForRarity(recipientProfile, ballRarity, catalog);
  return ownedCountInRarity >= requiredCopies;
}

/**
 * Validates whether a specific ball can be put into a trade offer by the sender for the recipient.
 */
export function validateBallForTrade(ballId, senderProfile, recipientProfile, catalog = BALL_CATALOG) {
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
    const reqCopies = getRequiredTradeCopiesForRarity(spec.rarity);
    return {
      valid: false,
      error: `相手の最高レアリティを超えています（${rarityLabel}を${reqCopies}体以上所持で解禁）。`,
    };
  }
  return { valid: true, spec };
}

/**
 * Validates whether a crate quantity can be added to a trade offer by the sender.
 */
export function validateCrateForTrade(crateId, quantity, senderProfile) {
  if (!isMarketCrateId(crateId)) {
    return { valid: false, error: '存在しないクレートです。' };
  }
  const qty = Math.floor(Number(quantity) || 0);
  if (qty <= 0 || qty > MAX_TRADE_CRATE_COUNT) {
    return { valid: false, error: 'クレート数量は1個以上で指定してください。' };
  }
  const ownedCrates = normalizeCrates(senderProfile?.crates);
  const owned = ownedCrates[crateId] || 0;
  if (qty > owned) {
    return { valid: false, error: `所持クレートが不足しています（所持: ${owned}個）。` };
  }
  return { valid: true, spec: CRATE_SPECS[crateId], quantity: qty };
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
  for (const [k, exp] of Object.entries(next)) {
    if (exp <= now) delete next[k];
  }
  return next;
}

/**
 * Performs atomic trade transfer between two profiles (balls + coins + crates).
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

  for (const ballId of ballsFromA) {
    if (isClonedBallId(ballId)) continue;
    removeOneBallCopy(pA, ballId);
    addOneBallCopy(pB, ballId, pA.ballLevels?.[ballId] || 1);
  }

  for (const ballId of ballsFromB) {
    if (isClonedBallId(ballId)) continue;
    removeOneBallCopy(pB, ballId);
    addOneBallCopy(pA, ballId, pB.ballLevels?.[ballId] || 1);
  }

  const cratesFromA = sanitizeTradeCratesMap(offerA?.crates);
  const cratesFromB = sanitizeTradeCratesMap(offerB?.crates);
  const nextCratesA = normalizeCrates(pA.crates);
  const nextCratesB = normalizeCrates(pB.crates);
  for (const [crateId, qty] of Object.entries(cratesFromA)) {
    nextCratesA[crateId] = Math.max(0, (nextCratesA[crateId] || 0) - qty);
    nextCratesB[crateId] = Math.max(0, (nextCratesB[crateId] || 0) + qty);
  }
  for (const [crateId, qty] of Object.entries(cratesFromB)) {
    nextCratesB[crateId] = Math.max(0, (nextCratesB[crateId] || 0) - qty);
    nextCratesA[crateId] = Math.max(0, (nextCratesA[crateId] || 0) + qty);
  }
  pA.crates = nextCratesA;
  pB.crates = nextCratesB;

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

  const myCrates = sanitizeTradeCratesMap(myOffer?.crates);
  const partnerCrates = sanitizeTradeCratesMap(partnerOffer?.crates);
  const nextCrates = normalizeCrates(next.crates);
  for (const [crateId, qty] of Object.entries(myCrates)) {
    nextCrates[crateId] = Math.max(0, (nextCrates[crateId] || 0) - qty);
  }
  for (const [crateId, qty] of Object.entries(partnerCrates)) {
    nextCrates[crateId] = Math.max(0, (nextCrates[crateId] || 0) + qty);
  }
  next.crates = nextCrates;

  ensureEquippedNotEmpty(next);
  return next;
}

function getTotalOwnedBallCopies(profile) {
  if (!profile || !Array.isArray(profile.ownedBalls)) return 0;
  const counts = profile.ballCounts && typeof profile.ballCounts === 'object' ? profile.ballCounts : {};
  let total = 0;
  for (const id of profile.ownedBalls) {
    total += Math.max(1, Math.floor(Number(counts[id]) || 1));
  }
  return total;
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
    profile.ballLevels[ballId] = Math.max(1, Math.min(50, Math.floor(Number(transferredLevel) || 1)));
  }
}

function ensureEquippedNotEmpty(profile) {
  profile.equippedBalls = profile.equippedBalls || [];
  if (profile.equippedBalls.length === 0) {
    profile.equippedBalls.push(profile.ownedBalls[0] || 'sponge_ball');
  }
}

// =========================================================================
// Offline Plaza (Coin Marketplace) Pure Logic
// =========================================================================
export function validateMarketPrice(rawPrice, rarity = 'common', itemType = 'ball') {
  const num = Number(rawPrice);
  if (!Number.isFinite(num)) {
    return { valid: false, error: '有効なコイン額を入力してください。' };
  }
  const minPrice = getMinMarketPrice(rarity, itemType);
  const price = Math.floor(num);
  if (price < minPrice) {
    const shortStr = minPrice >= 1000 ? ` (${formatMarketCoinShort(minPrice)})` : '';
    return {
      valid: false,
      error: `このレアリティの出品価格は${minPrice.toLocaleString()}コイン${shortStr}以上にしてください。`,
    };
  }
  if (price > MAX_MARKET_PRICE) {
    return { valid: false, error: `出品価格は${MAX_MARKET_PRICE.toLocaleString()}コイン以下にしてください。` };
  }
  return { valid: true, price, minPrice };
}

export function countActiveSellerListings(listings, sellerVisitorId) {
  if (!Array.isArray(listings) || !sellerVisitorId) return 0;
  let count = 0;
  for (const item of listings) {
    if (item && item.status === 'active' && item.sellerVisitorId === sellerVisitorId) {
      count += 1;
    }
  }
  return count;
}

export function validateBallForMarketSale(
  ballId,
  sellerProfile,
  activeSellerCount,
  rawPrice = MIN_MARKET_PRICE,
  catalog = BALL_CATALOG
) {
  if (Number(activeSellerCount) >= MAX_MARKET_LISTINGS_PER_PLAYER) {
    return {
      valid: false,
      ok: false,
      error: `同時に出品できるのは最大${MAX_MARKET_LISTINGS_PER_PLAYER}件までです。`,
    };
  }
  if (!ballId) {
    return { valid: false, ok: false, error: '出品するボールを選択してください。' };
  }
  if (isClonedBallId(ballId)) {
    return { valid: false, ok: false, error: '複製のボールは出品できません。' };
  }
  const spec = resolveBallSpec(ballId, catalog);
  if (!spec) {
    return { valid: false, ok: false, error: '存在しないボールです。' };
  }
  if (!sellerProfile || !Array.isArray(sellerProfile.ownedBalls) || !sellerProfile.ownedBalls.includes(ballId)) {
    return { valid: false, ok: false, error: '所持していないボールです。' };
  }
  if (getTotalOwnedBallCopies(sellerProfile) <= 1) {
    return { valid: false, ok: false, error: '最後の1体のボールは出品できません。' };
  }
  if (spec.rarity === 'legend' || spec.rarity === 'mythic' || spec.rarity === 'godly') {
    const ownedRarityCount = getOwnedCountForRarity(sellerProfile, spec.rarity, catalog);
    if (ownedRarityCount < MARKET_HIGH_RARITY_MIN_COPIES) {
      const rarityNameJa =
        spec.rarity === 'godly' ? 'ゴッドリー' : spec.rarity === 'mythic' ? 'ミシック' : 'レジェンド';
      return {
        valid: false,
        ok: false,
        reason: 'rarity_count_low',
        ownedInRarity: ownedRarityCount,
        requiredCount: MARKET_HIGH_RARITY_MIN_COPIES,
        error: `${rarityNameJa}は同じレアリティを${MARKET_HIGH_RARITY_MIN_COPIES}体以上所持していないと出品できません（現在 ${ownedRarityCount}/${MARKET_HIGH_RARITY_MIN_COPIES}体）。`,
      };
    }
  }
  const priceCheck = validateMarketPrice(rawPrice, spec.rarity, 'ball');
  if (!priceCheck.valid) {
    return { ...priceCheck, ok: false };
  }
  const level = Math.max(1, Math.min(50, Math.floor(Number(sellerProfile.ballLevels?.[ballId]) || 1)));
  return {
    valid: true,
    ok: true,
    itemType: 'ball',
    spec,
    price: priceCheck.price,
    minPrice: priceCheck.minPrice,
    level,
  };
}

export function validateCrateForMarketSale(crateId, sellerProfile, activeSellerCount, rawPrice = MIN_MARKET_PRICE) {
  if (Number(activeSellerCount) >= MAX_MARKET_LISTINGS_PER_PLAYER) {
    return {
      valid: false,
      ok: false,
      error: `同時に出品できるのは最大${MAX_MARKET_LISTINGS_PER_PLAYER}件までです。`,
    };
  }
  if (!isMarketCrateId(crateId)) {
    return { valid: false, ok: false, error: '存在しないクレートです。' };
  }
  const ownedCrates = normalizeCrates(sellerProfile?.crates);
  if ((ownedCrates[crateId] || 0) < 1) {
    return { valid: false, ok: false, error: '所持していないクレートです。' };
  }
  const priceCheck = validateMarketPrice(rawPrice, 'crate', 'crate');
  if (!priceCheck.valid) {
    return { ...priceCheck, ok: false };
  }
  return {
    valid: true,
    ok: true,
    itemType: 'crate',
    spec: CRATE_SPECS[crateId],
    price: priceCheck.price,
    minPrice: priceCheck.minPrice,
    level: 1,
  };
}

export function deductBallForMarketSale(sellerProfile, ballId) {
  const next = JSON.parse(JSON.stringify(sellerProfile));
  removeOneBallCopy(next, ballId);
  ensureEquippedNotEmpty(next);
  return next;
}

export function deductCrateForMarketSale(sellerProfile, crateId) {
  const next = JSON.parse(JSON.stringify(sellerProfile));
  const crates = normalizeCrates(next.crates);
  crates[crateId] = Math.max(0, (crates[crateId] || 0) - 1);
  next.crates = crates;
  return next;
}

export function applyMarketCancelForSeller(sellerProfile, listing) {
  if (!sellerProfile || !listing || !listing.ballId) return sellerProfile;
  const next = JSON.parse(JSON.stringify(sellerProfile));
  const isCrate =
    listing.itemType === 'crate' || listing.ballRarity === 'crate' || isMarketCrateId(listing.ballId);
  if (isCrate && isMarketCrateId(listing.ballId)) {
    const crates = normalizeCrates(next.crates);
    crates[listing.ballId] = (crates[listing.ballId] || 0) + 1;
    next.crates = crates;
    return next;
  }
  if (!isClonedBallId(listing.ballId)) {
    addOneBallCopy(next, listing.ballId, listing.ballLevel || 1);
  }
  ensureEquippedNotEmpty(next);
  return next;
}

/**
 * Checks if buyer meets all requirements (not self, active, 10+ copies of target rarity unless unique/crate, enough coins).
 */
export function canBuyerPurchaseMarketListing(
  buyerProfile,
  listing,
  buyerVisitorId = '',
  catalog = BALL_CATALOG
) {
  if (!buyerProfile || !listing) {
    return { ok: false, reason: 'invalid', error: '出品情報が無効です。' };
  }
  if (listing.status !== 'active') {
    return { ok: false, reason: 'not_active', error: 'この商品はすでに売り切れています。' };
  }
  if (buyerVisitorId && listing.sellerVisitorId === buyerVisitorId) {
    return { ok: false, reason: 'self_buy', error: '自分が出品した商品は購入できません。' };
  }

  const isCrate =
    listing.itemType === 'crate' || listing.ballRarity === 'crate' || isMarketCrateId(listing.ballId);
  const itemType = isCrate ? 'crate' : 'ball';
  const spec = isCrate ? CRATE_SPECS[listing.ballId] : resolveBallSpec(listing.ballId, catalog);
  const rarity = isCrate ? 'crate' : (spec?.rarity || listing.ballRarity || 'common');

  const requiredCopies = getRequiredMarketCopiesForRarity(rarity, itemType);
  if (!isCrate && requiredCopies > 0) {
    const ownedInRarity = getOwnedCountForRarity(buyerProfile, rarity, catalog);
    if (ownedInRarity < requiredCopies) {
      const unitWord = requiredCopies === MARKET_HIGH_RARITY_MIN_COPIES ? '体' : '個';
      return {
        ok: false,
        reason: 'rarity_count_low',
        ownedInRarity,
        requiredCount: requiredCopies,
        rarity,
        itemType,
        error: `このレアリティのボールを${requiredCopies}${unitWord}以上所持していないと購入できません（現在 ${ownedInRarity}/${requiredCopies}${unitWord}・ユニークは制限なし）。`,
      };
    }
  }

  const minPrice = getMinMarketPrice(rarity, itemType);
  const price = Math.max(minPrice, Math.floor(Number(listing.priceCoins) || 0));
  const currentCoins = Math.max(0, Math.floor(Number(buyerProfile.coins) || 0));
  if (currentCoins < price) {
    return {
      ok: false,
      reason: 'insufficient_coins',
      price,
      currentCoins,
      itemType,
      rarity,
      error: `コインが不足しています（必要: ${price.toLocaleString()}コイン / 所持: ${currentCoins.toLocaleString()}コイン）。`,
    };
  }

  return { ok: true, price, itemType, rarity, spec };
}

export function applyMarketPurchaseForBuyer(
  buyerProfile,
  listing,
  buyerVisitorId = '',
  catalog = BALL_CATALOG
) {
  const check = canBuyerPurchaseMarketListing(buyerProfile, listing, buyerVisitorId, catalog);
  if (!check.ok) {
    return check;
  }
  const next = JSON.parse(JSON.stringify(buyerProfile));
  const currentCoins = Math.max(0, Math.floor(Number(next.coins) || 0));
  next.coins = currentCoins - check.price;

  if (check.itemType === 'crate' && isMarketCrateId(listing.ballId)) {
    const crates = normalizeCrates(next.crates);
    crates[listing.ballId] = (crates[listing.ballId] || 0) + 1;
    next.crates = crates;
  } else {
    addOneBallCopy(next, listing.ballId, listing.ballLevel || 1);
    ensureEquippedNotEmpty(next);
  }
  return { ok: true, nextProfile: next, paidCoins: check.price, itemType: check.itemType };
}

export function filterAndSortMarketListings(listings, options = {}) {
  if (!Array.isArray(listings)) return [];
  const rawRarity = options.rarityFilter ?? options.rarity ?? 'all';
  const rawPriceFilter = options.priceFilter ?? 'all';
  const rawSort = options.priceSort ?? options.sortBy ?? 'newest';
  const minPrice = options.minPrice != null ? Number(options.minPrice) : null;
  const maxPrice = options.maxPrice != null ? Number(options.maxPrice) : null;
  const onlyMine = Boolean(options.onlyMine);
  const selfVisitorId = typeof options.selfVisitorId === 'string' ? options.selfVisitorId : '';

  const cleanRarity = typeof rawRarity === 'string' && rawRarity.trim() ? rawRarity.trim() : 'all';
  const cleanPriceFilter =
    typeof rawPriceFilter === 'string' && rawPriceFilter.trim() ? rawPriceFilter.trim() : 'all';
  const cleanSort = typeof rawSort === 'string' && rawSort.trim() ? rawSort.trim() : 'newest';

  const filtered = listings.filter((item) => {
    if (!item || item.status !== 'active' || !item.ballId) return false;
    if (onlyMine && selfVisitorId && item.sellerVisitorId !== selfVisitorId) return false;
    if (cleanRarity !== 'all' && item.ballRarity !== cleanRarity) return false;

    const price = Number(item.priceCoins) || 0;
    if (minPrice !== null && Number.isFinite(minPrice) && price < minPrice) return false;
    if (maxPrice !== null && Number.isFinite(maxPrice) && price > maxPrice) return false;

    if (cleanPriceFilter === '500_1000' && (price < 500 || price > 1000)) return false;
    if (cleanPriceFilter === '1001_5000' && (price < 1001 || price > 5000)) return false;
    if (cleanPriceFilter === '5001_10000' && (price < 5001 || price > 10000)) return false;
    if (cleanPriceFilter === '10k_50k' && (price < 10000 || price > 50000)) return false;
    if (cleanPriceFilter === '50k_100k' && (price < 50000 || price > 100000)) return false;
    if (cleanPriceFilter === '100k_plus' && price < 100000) return false;
    if (cleanPriceFilter === '5001_20000' && (price < 5001 || price > 20000)) return false;
    if (cleanPriceFilter === 'over_20000' && price <= 20000) return false;
    if (cleanPriceFilter === '10k_100k' && (price < 10000 || price > 100000)) return false;
    if (cleanPriceFilter === '100k_250k' && (price < 100000 || price > 250000)) return false;
    if (cleanPriceFilter === '250k_800k' && (price < 250000 || price > 800000)) return false;
    if (cleanPriceFilter === '800k_plus' && price < 800000) return false;
    return true;
  });

  filtered.sort((a, b) => {
    if (cleanSort === 'price_asc') {
      const diff = (Number(a.priceCoins) || 0) - (Number(b.priceCoins) || 0);
      return diff !== 0 ? diff : (b.createdAtMs || 0) - (a.createdAtMs || 0);
    }
    if (cleanSort === 'price_desc') {
      const diff = (Number(b.priceCoins) || 0) - (Number(a.priceCoins) || 0);
      return diff !== 0 ? diff : (b.createdAtMs || 0) - (a.createdAtMs || 0);
    }
    if (cleanSort === 'rarity_desc') {
      const rankA = a.ballRarity === 'crate' ? -1 : (RARITY_RANK[a.ballRarity] ?? 0);
      const rankB = b.ballRarity === 'crate' ? -1 : (RARITY_RANK[b.ballRarity] ?? 0);
      const rDiff = rankB - rankA;
      return rDiff !== 0 ? rDiff : (Number(a.priceCoins) || 0) - (Number(b.priceCoins) || 0);
    }
    return (b.createdAtMs || 0) - (a.createdAtMs || 0);
  });

  return filtered;
}

export function getClaimableSoldMarketListings(listings, sellerVisitorId) {
  if (!Array.isArray(listings) || !sellerVisitorId) return [];
  return listings
    .filter((item) => item && item.sellerVisitorId === sellerVisitorId && item.status === 'sold')
    .sort((a, b) => (b.soldAtMs || b.updatedAtMs || 0) - (a.soldAtMs || a.updatedAtMs || 0));
}

export function normalizeMarketListingDoc(docId, data, catalog = BALL_CATALOG) {
  const d = data && typeof data === 'object' ? data : {};
  const listingId = sanitizeTradeTokenId(d.listingId || docId);
  const ballId = typeof d.ballId === 'string' ? d.ballId.trim().slice(0, 64) : '';
  const isCrate = d.itemType === 'crate' || d.ballRarity === 'crate' || isMarketCrateId(ballId);
  const itemType = isCrate ? 'crate' : 'ball';
  const spec = !isCrate && catalog ? resolveBallSpec(ballId, catalog) : null;
  const ballRarity = isCrate
    ? 'crate'
    : spec?.rarity ||
      (typeof d.ballRarity === 'string' && RARITY_RANK[d.ballRarity] !== undefined
        ? d.ballRarity
        : 'common');
  const minPrice = getMinMarketPrice(ballRarity, itemType);

  const createdAtMs =
    Number(d.createdAtMs) ||
    (d.createdAt && typeof d.createdAt.toMillis === 'function' ? d.createdAt.toMillis() : 0) ||
    0;
  const updatedAtMs =
    Number(d.updatedAtMs) ||
    (d.updatedAt && typeof d.updatedAt.toMillis === 'function' ? d.updatedAt.toMillis() : 0) ||
    createdAtMs;
  const soldAtMs = Number(d.soldAtMs) || 0;
  return {
    listingId,
    marketScope: MARKET_SCOPE,
    itemType,
    sellerVisitorId: sanitizeTradeTokenId(d.sellerVisitorId || ''),
    sellerName: sanitizeTradeDisplayName(d.sellerName),
    sellerIsAdminVerified: Boolean(d.sellerIsAdminVerified),
    ballId,
    ballLevel: itemType === 'crate' ? 1 : Math.max(1, Math.min(50, Math.floor(Number(d.ballLevel) || 1))),
    ballRarity,
    priceCoins: Math.max(minPrice, Math.floor(Number(d.priceCoins) || minPrice)),
    status: ['active', 'sold', 'claimed', 'cancelled'].includes(d.status) ? d.status : 'active',
    buyerVisitorId: sanitizeTradeTokenId(d.buyerVisitorId || ''),
    buyerName: typeof d.buyerName === 'string' ? d.buyerName.slice(0, 20) : '',
    createdAtMs,
    updatedAtMs,
    soldAtMs,
  };
}

// =========================================================================
// Firestore Real-Time Online Trade Normalization Helpers
// =========================================================================
export function normalizeTradeProfileDoc(docId, data) {
  const d = data && typeof data === 'object' ? data : {};
  const visitorId = sanitizeTradeTokenId(d.visitorId || docId);
  const clientId = sanitizeTradeTokenId(d.clientId || visitorId);
  const lastSeenAtMs =
    Number(d.lastSeenAtMs) ||
    (d.lastSeenAt && typeof d.lastSeenAt.toMillis === 'function' ? d.lastSeenAt.toMillis() : 0) ||
    0;
  return {
    clientId,
    visitorId,
    username: sanitizeTradeDisplayName(d.username),
    isAdminVerified: Boolean(d.isAdminVerified),
    highestRarity:
      typeof d.highestRarity === 'string' && RARITY_RANK[d.highestRarity] !== undefined
        ? d.highestRarity
        : 'common',
    rarityCounts: sanitizeTradeRarityCounts(d.rarityCounts),
    tradeRequestsEnabled: d.tradeRequestsEnabled !== false,
    partyInvitesEnabled: d.partyInvitesEnabled !== false,
    lastSeenAtMs,
  };
}

export function normalizeTradeRequestDoc(docId, data) {
  const d = data && typeof data === 'object' ? data : {};
  const tradeId = sanitizeTradeTokenId(d.tradeId || docId);
  const createdAtMs =
    Number(d.createdAtMs) ||
    (d.createdAt && typeof d.createdAt.toMillis === 'function' ? d.createdAt.toMillis() : 0) ||
    0;
  return {
    tradeId,
    requestScope: TRADE_REQUEST_SCOPE,
    senderId: sanitizeTradeTokenId(d.senderClientId || d.senderId || ''),
    senderClientId: sanitizeTradeTokenId(d.senderClientId || d.senderId || ''),
    senderVisitorId: sanitizeTradeTokenId(d.senderVisitorId || ''),
    senderName: sanitizeTradeDisplayName(d.senderName),
    senderHighestRarity:
      typeof d.senderHighestRarity === 'string' && RARITY_RANK[d.senderHighestRarity] !== undefined
        ? d.senderHighestRarity
        : 'common',
    senderRarityCounts: sanitizeTradeRarityCounts(d.senderRarityCounts),
    targetId: sanitizeTradeTokenId(d.targetClientId || d.targetId || ''),
    targetClientId: sanitizeTradeTokenId(d.targetClientId || d.targetId || ''),
    targetVisitorId: sanitizeTradeTokenId(d.targetVisitorId || ''),
    status: ['pending', 'accepted', 'declined', 'expired'].includes(d.status) ? d.status : 'pending',
    block5m: Boolean(d.block5m),
    responderId: sanitizeTradeTokenId(d.responderId || ''),
    responderName: typeof d.responderName === 'string' ? d.responderName.slice(0, 20) : '',
    createdAtMs,
    expiresAtMs: Number(d.expiresAtMs) || (createdAtMs ? createdAtMs + TRADE_REQUEST_TTL_MS : 0),
  };
}

function normalizeTradePlayerState(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const rawBalls = Array.isArray(p.offer?.balls) ? p.offer.balls.slice(0, MAX_TRADE_BALLS) : [];
  const balls = rawBalls.filter((b) => typeof b === 'string' && b.length > 0 && b.length <= 64 && !isClonedBallId(b));
  const rawLevels = p.offer?.ballLevels && typeof p.offer.ballLevels === 'object' ? p.offer.ballLevels : {};
  const ballLevels = {};
  for (const b of balls) {
    ballLevels[b] = Math.max(1, Math.min(50, Math.floor(Number(rawLevels[b]) || 1)));
  }
  const crates = sanitizeTradeCratesMap(p.offer?.crates);
  const presetMessage =
    p.presetMessage && typeof p.presetMessage === 'object' && typeof p.presetMessage.text === 'string'
      ? {
          text: p.presetMessage.text.slice(0, 60),
          sentAtMs: Math.max(0, Math.floor(Number(p.presetMessage.sentAtMs) || 0)),
        }
      : null;

  return {
    id: sanitizeTradeTokenId(p.id || ''),
    visitorId: sanitizeTradeTokenId(p.visitorId || ''),
    name: sanitizeTradeDisplayName(p.name),
    highestRarity:
      typeof p.highestRarity === 'string' && RARITY_RANK[p.highestRarity] !== undefined
        ? p.highestRarity
        : 'common',
    rarityCounts: sanitizeTradeRarityCounts(p.rarityCounts),
    offer: {
      balls,
      coins: Math.max(0, Math.floor(Number(p.offer?.coins) || 0)),
      ballLevels,
      crates,
    },
    ready: Boolean(p.ready),
    presetMessage,
  };
}

export function normalizeTradeSessionDoc(docId, data) {
  const d = data && typeof data === 'object' ? data : {};
  const tradeId = sanitizeTradeTokenId(d.tradeId || docId);
  return {
    tradeId,
    sessionScope: TRADE_SESSION_SCOPE,
    status: ['trading', 'countdown', 'completed', 'cancelled'].includes(d.status) ? d.status : 'trading',
    playerAVisitorId: sanitizeTradeTokenId(d.playerAVisitorId || d.playerA?.visitorId || ''),
    playerBVisitorId: sanitizeTradeTokenId(d.playerBVisitorId || d.playerB?.visitorId || ''),
    playerA: normalizeTradePlayerState(d.playerA),
    playerB: normalizeTradePlayerState(d.playerB),
    countdownEndsAt: d.countdownEndsAt ? Number(d.countdownEndsAt) : null,
    cancelledBy: typeof d.cancelledBy === 'string' ? sanitizeTradeTokenId(d.cancelledBy) : '',
    createdAtMs: Number(d.createdAtMs) || 0,
  };
}
