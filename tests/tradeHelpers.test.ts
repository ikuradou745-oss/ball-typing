import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MIN_MARKET_PRICE,
  RARITY_MIN_MARKET_PRICE,
  applyMarketCancelForSeller,
  applyMarketPurchaseForBuyer,
  applyTradeSwapForSelf,
  canBuyerPurchaseMarketListing,
  canPlayerReceiveRarity,
  countActiveSellerListings,
  deductBallForMarketSale,
  deductCrateForMarketSale,
  executeTradeSwap,
  filterAndSortMarketListings,
  getClaimableSoldMarketListings,
  getMinMarketPrice,
  getPlayerHighestRarity,
  normalizeMarketListingDoc,
  normalizeTradeProfileDoc,
  normalizeTradeRequestDoc,
  normalizeTradeSessionDoc,
  validateBallForMarketSale,
  validateBallForTrade,
  validateCrateForMarketSale,
  validateCrateForTrade,
  validateMarketPrice,
} from '../lib/tradeHelpers.js';

function makeProfile(overrides = {}) {
  return {
    coins: 5000,
    ownedBalls: ['sponge_ball', 'rubber_ball'],
    equippedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 10, rubber_ball: 2 },
    ballLevels: { sponge_ball: 3, rubber_ball: 1 },
    crates: { christmas_crate: 0, frost_heal_crate: 0, christmas_raid_crate: 0 },
    ...overrides,
  };
}

test('validateMarketPrice enforces rarity-based minimum prices (500 / 10k / 100k / 250k / 800k)', () => {
  assert.equal(getMinMarketPrice('common'), 500);
  assert.equal(getMinMarketPrice('uncommon'), 500);
  assert.equal(getMinMarketPrice('rare'), 500);
  assert.equal(getMinMarketPrice('super_rare'), 10000);
  assert.equal(getMinMarketPrice('unique'), 100000);
  assert.equal(getMinMarketPrice('legend'), 250000);
  assert.equal(getMinMarketPrice('mythic'), 800000);
  assert.equal(getMinMarketPrice('crate', 'crate'), 500);
  assert.equal(RARITY_MIN_MARKET_PRICE.super_rare, 10000);
  assert.equal(RARITY_MIN_MARKET_PRICE.legend, 250000);
  assert.equal(RARITY_MIN_MARKET_PRICE.mythic, 800000);
  assert.equal(RARITY_MIN_MARKET_PRICE.unique, 100000);

  assert.equal(validateMarketPrice(499, 'common').valid, false);
  assert.equal(validateMarketPrice(0).valid, false);
  assert.equal(validateMarketPrice(-100).valid, false);
  assert.equal(validateMarketPrice('abc').valid, false);

  const okMin = validateMarketPrice(MIN_MARKET_PRICE, 'rare');
  assert.equal(okMin.valid, true);
  assert.equal(okMin.price, 500);

  // Rarity minimums
  assert.equal(validateMarketPrice(9999, 'super_rare').valid, false);
  assert.equal(validateMarketPrice(10000, 'super_rare').valid, true);
  assert.equal(validateMarketPrice(99999, 'unique').valid, false);
  assert.equal(validateMarketPrice(100000, 'unique').valid, true);
  assert.equal(validateMarketPrice(249999, 'legend').valid, false);
  assert.equal(validateMarketPrice(250000, 'legend').valid, true);
  assert.equal(validateMarketPrice(799999, 'mythic').valid, false);
  assert.equal(validateMarketPrice(800000, 'mythic').valid, true);
});

test('validateBallForMarketSale enforces max 5 active listings, non-cloned, ownership, rarity price mins, and last ball guard', () => {
  const seller = makeProfile({
    ownedBalls: ['sponge_ball', 'rubber_ball', 'magician_ball', 'christmas_tree_ball', 'sponge_ball__clone'],
    ballCounts: { sponge_ball: 2, rubber_ball: 1, magician_ball: 1, christmas_tree_ball: 1, sponge_ball__clone: 1 },
    ballLevels: { sponge_ball: 5, rubber_ball: 2, magician_ball: 4, christmas_tree_ball: 1 },
  });

  // Cloned ball rejected
  assert.equal(validateBallForMarketSale('sponge_ball__clone', seller, 0, 1000, BALL_CATALOG).valid, false);

  // Max 5 active listings rejected
  assert.equal(
    validateBallForMarketSale('sponge_ball', seller, MAX_MARKET_LISTINGS_PER_PLAYER, 1000, BALL_CATALOG).valid,
    false
  );

  // Below 500 rejected
  assert.equal(validateBallForMarketSale('sponge_ball', seller, 2, 300, BALL_CATALOG).valid, false);

  // Super Rare (magician_ball) requires 10,000+
  assert.equal(validateBallForMarketSale('magician_ball', seller, 0, 9500, BALL_CATALOG).valid, false);
  assert.equal(validateBallForMarketSale('magician_ball', seller, 0, 10000, BALL_CATALOG).valid, true);

  // Mythic (christmas_tree_ball) requires 800,000+
  assert.equal(validateBallForMarketSale('christmas_tree_ball', seller, 0, 500000, BALL_CATALOG).valid, false);
  assert.equal(validateBallForMarketSale('christmas_tree_ball', seller, 0, 800000, BALL_CATALOG).valid, true);

  // Last remaining single ball rejected
  const loneSeller = makeProfile({
    ownedBalls: ['sponge_ball'],
    equippedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
  });
  assert.equal(validateBallForMarketSale('sponge_ball', loneSeller, 0, 500, BALL_CATALOG).valid, false);

  // Valid sale
  const validRes = validateBallForMarketSale('sponge_ball', seller, 4, 1500, BALL_CATALOG);
  assert.equal(validRes.valid, true);
  assert.equal(validRes.price, 1500);
  assert.equal(validRes.level, 5);
});

test('deductBallForMarketSale and applyMarketCancelForSeller preserve inventory invariants', () => {
  const seller = makeProfile({
    ownedBalls: ['sponge_ball', 'rubber_ball'],
    equippedBalls: ['rubber_ball'],
    ballCounts: { sponge_ball: 1, rubber_ball: 1 },
    ballLevels: { sponge_ball: 1, rubber_ball: 7 },
  });

  const afterList = deductBallForMarketSale(seller, 'rubber_ball');
  assert.deepEqual(afterList.ownedBalls, ['sponge_ball']);
  assert.deepEqual(afterList.equippedBalls, ['sponge_ball']);
  assert.equal(afterList.ballCounts.rubber_ball, undefined);

  const afterCancel = applyMarketCancelForSeller(afterList, {
    itemType: 'ball',
    ballId: 'rubber_ball',
    ballLevel: 7,
  });
  assert.ok(afterCancel.ownedBalls.includes('rubber_ball'));
  assert.equal(afterCancel.ballCounts.rubber_ball, 1);
  assert.equal(afterCancel.ballLevels.rubber_ball, 7);
});

test('Offline Plaza enforces 10+ copies of rarity to buy balls, with NO limit on Unique or Crates', () => {
  const uncommonListing = {
    listingId: 'mk_1',
    itemType: 'ball',
    sellerVisitorId: 'seller_v1',
    ballId: 'stone_ball',
    ballLevel: 8,
    ballRarity: 'uncommon',
    priceCoins: 1200,
    status: 'active',
  };

  // Buyer with only 3 uncommon balls -> blocked!
  const lowUncommonBuyer = makeProfile({
    coins: 5000,
    ownedBalls: ['sponge_ball', 'stone_ball'],
    ballCounts: { sponge_ball: 10, stone_ball: 3 },
  });
  const lowCheck = canBuyerPurchaseMarketListing(lowUncommonBuyer, uncommonListing, 'buyer_v2', BALL_CATALOG);
  assert.equal(lowCheck.ok, false);
  assert.equal(lowCheck.reason, 'rarity_count_low');
  assert.equal(lowCheck.ownedInRarity, 3);
  assert.equal(applyMarketPurchaseForBuyer(lowUncommonBuyer, uncommonListing, 'buyer_v2', BALL_CATALOG).ok, false);

  // Buyer with 10 uncommon balls -> allowed!
  const qualifiedBuyer = makeProfile({
    coins: 2000,
    ownedBalls: ['sponge_ball', 'super_ball'],
    ballCounts: { sponge_ball: 2, super_ball: 10 },
  });
  assert.equal(applyMarketPurchaseForBuyer(qualifiedBuyer, uncommonListing, 'seller_v1', BALL_CATALOG).ok, false);
  const poorBuyer = makeProfile({
    coins: 900,
    ownedBalls: ['super_ball'],
    ballCounts: { super_ball: 10 },
  });
  assert.equal(applyMarketPurchaseForBuyer(poorBuyer, uncommonListing, 'buyer_v2', BALL_CATALOG).ok, false);

  const success = applyMarketPurchaseForBuyer(qualifiedBuyer, uncommonListing, 'buyer_v2', BALL_CATALOG);
  assert.equal(success.ok, true);
  assert.equal(success.nextProfile.coins, 800);
  assert.ok(success.nextProfile.ownedBalls.includes('stone_ball'));
  assert.equal(success.nextProfile.ballCounts.stone_ball, 1);
  assert.equal(success.nextProfile.ballLevels.stone_ball, 8);

  // Unique ball has NO 10-ball restriction (buyer owns 0 unique balls -> still allowed!)
  const uniqueListing = {
    listingId: 'mk_uniq',
    itemType: 'ball',
    sellerVisitorId: 'seller_v1',
    ballId: 'titan_drill_ball',
    ballLevel: 1,
    ballRarity: 'unique',
    priceCoins: 100000,
    status: 'active',
  };
  const beginnerRichBuyer = makeProfile({
    coins: 150000,
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
  });
  const uniqueRes = applyMarketPurchaseForBuyer(beginnerRichBuyer, uniqueListing, 'buyer_v2', BALL_CATALOG);
  assert.equal(uniqueRes.ok, true);
  assert.equal(uniqueRes.nextProfile.coins, 50000);
  assert.ok(uniqueRes.nextProfile.ownedBalls.includes('titan_drill_ball'));
});

test('Crate selling, cancelling, and purchasing work cleanly in Offline Plaza without rarity limit', () => {
  const seller = makeProfile({
    crates: { christmas_crate: 2, frost_heal_crate: 1, christmas_raid_crate: 0 },
  });

  const badPrice = validateCrateForMarketSale('christmas_crate', seller, 0, 400);
  assert.equal(badPrice.valid, false);

  const okCrate = validateCrateForMarketSale('christmas_crate', seller, 0, 1500);
  assert.equal(okCrate.valid, true);
  assert.equal(okCrate.itemType, 'crate');

  const afterDeduct = deductCrateForMarketSale(seller, 'christmas_crate');
  assert.equal(afterDeduct.crates.christmas_crate, 1);

  const afterCancel = applyMarketCancelForSeller(afterDeduct, {
    itemType: 'crate',
    ballId: 'christmas_crate',
    ballRarity: 'crate',
  });
  assert.equal(afterCancel.crates.christmas_crate, 2);

  // Buying a crate does not require 10 balls
  const beginnerBuyer = makeProfile({
    coins: 3000,
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    crates: { christmas_crate: 0, frost_heal_crate: 0, christmas_raid_crate: 0 },
  });
  const crateListing = {
    listingId: 'mk_crate_1',
    itemType: 'crate',
    sellerVisitorId: 'seller_v1',
    ballId: 'christmas_crate',
    ballLevel: 1,
    ballRarity: 'crate',
    priceCoins: 1500,
    status: 'active',
  };
  const buyRes = applyMarketPurchaseForBuyer(beginnerBuyer, crateListing, 'buyer_v2', BALL_CATALOG);
  assert.equal(buyRes.ok, true);
  assert.equal(buyRes.nextProfile.coins, 1500);
  assert.equal(buyRes.nextProfile.crates.christmas_crate, 1);
});

test('filterAndSortMarketListings filters by rarity (including crate) & price range and sorts accurately', () => {
  const listings = [
    { listingId: 'mk_1', status: 'active', itemType: 'ball', ballId: 'sponge_ball', ballRarity: 'common', priceCoins: 500, createdAtMs: 100 },
    { listingId: 'mk_2', status: 'active', itemType: 'ball', ballId: 'iron_ball', ballRarity: 'uncommon', priceCoins: 3500, createdAtMs: 300 },
    { listingId: 'mk_3', status: 'sold', itemType: 'ball', ballId: 'gold_ball', ballRarity: 'legend', priceCoins: 250000, createdAtMs: 400 },
    { listingId: 'mk_4', status: 'active', itemType: 'ball', ballId: 'ninja_ball', ballRarity: 'rare', priceCoins: 1200, createdAtMs: 200 },
    { listingId: 'mk_5', status: 'active', itemType: 'crate', ballId: 'frost_heal_crate', ballRarity: 'crate', priceCoins: 50000, createdAtMs: 500 },
  ];

  // Excludes sold items
  const allActive = filterAndSortMarketListings(listings);
  assert.deepEqual(allActive.map((l) => l.listingId), ['mk_5', 'mk_2', 'mk_4', 'mk_1']);

  // Rarity filter
  assert.deepEqual(
    filterAndSortMarketListings(listings, { rarityFilter: 'rare' }).map((l) => l.listingId),
    ['mk_4']
  );
  assert.deepEqual(
    filterAndSortMarketListings(listings, { rarity: 'crate' }).map((l) => l.listingId),
    ['mk_5']
  );

  // Price range filter
  assert.deepEqual(
    filterAndSortMarketListings(listings, { priceFilter: '1001_5000' }).map((l) => l.listingId),
    ['mk_2', 'mk_4']
  );
  assert.deepEqual(
    filterAndSortMarketListings(listings, { minPrice: 10000, maxPrice: 100000 }).map((l) => l.listingId),
    ['mk_5']
  );

  // Sort price ascending
  assert.deepEqual(
    filterAndSortMarketListings(listings, { priceSort: 'price_asc' }).map((l) => l.listingId),
    ['mk_1', 'mk_4', 'mk_2', 'mk_5']
  );

  // Sort price descending
  assert.deepEqual(
    filterAndSortMarketListings(listings, { priceSort: 'price_desc' }).map((l) => l.listingId),
    ['mk_5', 'mk_2', 'mk_4', 'mk_1']
  );
});

test('countActiveSellerListings and getClaimableSoldMarketListings track seller state properly', () => {
  const listings = [
    { listingId: 'a', sellerVisitorId: 'v1', status: 'active', soldAtMs: 0 },
    { listingId: 'b', sellerVisitorId: 'v1', status: 'sold', priceCoins: 800, soldAtMs: 200 },
    { listingId: 'c', sellerVisitorId: 'v1', status: 'claimed', priceCoins: 900, soldAtMs: 100 },
    { listingId: 'd', sellerVisitorId: 'v2', status: 'sold', priceCoins: 700, soldAtMs: 300 },
  ];
  assert.equal(countActiveSellerListings(listings, 'v1'), 1);
  const claimable = getClaimableSoldMarketListings(listings, 'v1');
  assert.deepEqual(claimable.map((l) => l.listingId), ['b']);
});

test('Online trade validation and swaps support balls, coins, and crates atomically', () => {
  const sender = makeProfile({
    coins: 3000,
    ownedBalls: ['sponge_ball', 'ninja_ball'],
    ballCounts: { sponge_ball: 1, ninja_ball: 1 },
    ballLevels: { ninja_ball: 4 },
    crates: { christmas_crate: 3, frost_heal_crate: 0, christmas_raid_crate: 0 },
  });
  const commonReceiver = makeProfile({
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
    crates: { christmas_crate: 0, frost_heal_crate: 2, christmas_raid_crate: 0 },
  });

  assert.equal(getPlayerHighestRarity(commonReceiver, BALL_CATALOG), 'common');
  assert.equal(canPlayerReceiveRarity(commonReceiver, 'rare', BALL_CATALOG), false);
  assert.equal(validateBallForTrade('ninja_ball', sender, commonReceiver, BALL_CATALOG).valid, false);

  // Crate validation
  assert.equal(validateCrateForTrade('christmas_crate', 2, sender).valid, true);
  assert.equal(validateCrateForTrade('christmas_crate', 4, sender).valid, false);

  // Two-way swap with crates
  const { profileA, profileB } = executeTradeSwap(
    sender,
    commonReceiver,
    { balls: ['sponge_ball'], coins: 500, crates: { christmas_crate: 2 } },
    { balls: [], coins: 1000, crates: { frost_heal_crate: 1 } },
    BALL_CATALOG
  );
  assert.equal(profileA.coins, 3500);
  assert.equal(profileA.crates.christmas_crate, 1);
  assert.equal(profileA.crates.frost_heal_crate, 1);
  assert.equal(profileB.coins, 4500);
  assert.equal(profileB.crates.christmas_crate, 2);
  assert.equal(profileB.crates.frost_heal_crate, 1);

  // Self swap with crates & balls
  const nextSelf = applyTradeSwapForSelf(
    sender,
    { balls: ['ninja_ball'], coins: 500, crates: { christmas_crate: 1 } },
    { balls: ['rubber_ball'], coins: 1200, ballLevels: { rubber_ball: 6 }, crates: { frost_heal_crate: 2 } }
  );
  assert.equal(nextSelf.coins, 3700);
  assert.equal(nextSelf.ownedBalls.includes('ninja_ball'), false);
  assert.equal(nextSelf.ownedBalls.includes('rubber_ball'), true);
  assert.equal(nextSelf.ballLevels.rubber_ball, 6);
  assert.equal(nextSelf.crates.christmas_crate, 2);
  assert.equal(nextSelf.crates.frost_heal_crate, 2);
});

test('Firestore trade & market normalizers sanitize fields, crate offers, and rarity price floors', () => {
  const profileDoc = normalizeTradeProfileDoc('v_123', {
    clientId: 'pc_123',
    visitorId: 'v_123',
    username: '  テスト太郎  ',
    highestRarity: 'invalid_rarity',
    rarityCounts: { common: 4.9, rare: -2 },
  });
  assert.equal(profileDoc.username, 'テスト太郎');
  assert.equal(profileDoc.highestRarity, 'common');
  assert.equal(profileDoc.rarityCounts.common, 4);
  assert.equal(profileDoc.rarityCounts.rare, 0);

  const reqDoc = normalizeTradeRequestDoc('tr_abc', {
    senderClientId: 'pc_1',
    senderVisitorId: 'v1',
    targetClientId: 'pc_2',
    targetVisitorId: 'v2',
    status: 'accepted',
  });
  assert.equal(reqDoc.tradeId, 'tr_abc');
  assert.equal(reqDoc.status, 'accepted');

  const sessDoc = normalizeTradeSessionDoc('tr_abc', {
    status: 'countdown',
    playerA: {
      id: 'pc_1',
      visitorId: 'v1',
      offer: { balls: ['sponge_ball', 'sponge_ball__clone'], coins: 100, crates: { christmas_crate: 2, invalid_crate: 5 } },
    },
    playerB: { id: 'pc_2', visitorId: 'v2', offer: { balls: [], coins: 0 } },
  });
  assert.deepEqual(sessDoc.playerA.offer.balls, ['sponge_ball']);
  assert.deepEqual(sessDoc.playerA.offer.crates, { christmas_crate: 2 });
  assert.deepEqual(sessDoc.playerB.offer.crates, {});

  const legendDoc = normalizeMarketListingDoc('mk_leg', {
    sellerVisitorId: 'v1',
    ballId: 'iron_ball',
    priceCoins: 5000, // clamped to min 250,000 for legend
    ballLevel: 99,   // clamped to 50
  }, BALL_CATALOG);
  assert.equal(legendDoc.priceCoins, 250000);
  assert.equal(legendDoc.ballLevel, 50);
  assert.equal(legendDoc.ballRarity, 'legend');
  assert.equal(legendDoc.itemType, 'ball');

  const crateDoc = normalizeMarketListingDoc('mk_crt', {
    sellerVisitorId: 'v1',
    itemType: 'crate',
    ballId: 'christmas_crate',
    priceCoins: 100, // clamped to min 500
  }, BALL_CATALOG);
  assert.equal(crateDoc.itemType, 'crate');
  assert.equal(crateDoc.ballRarity, 'crate');
  assert.equal(crateDoc.priceCoins, 500);
});
