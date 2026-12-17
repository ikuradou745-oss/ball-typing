import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MIN_MARKET_PRICE,
  applyMarketCancelForSeller,
  applyMarketPurchaseForBuyer,
  applyTradeSwapForSelf,
  canPlayerReceiveRarity,
  countActiveSellerListings,
  deductBallForMarketSale,
  filterAndSortMarketListings,
  getClaimableSoldMarketListings,
  getPlayerHighestRarity,
  normalizeMarketListingDoc,
  normalizeTradeProfileDoc,
  normalizeTradeRequestDoc,
  normalizeTradeSessionDoc,
  validateBallForMarketSale,
  validateBallForTrade,
  validateMarketPrice,
} from '../lib/tradeHelpers.js';

function makeProfile(overrides = {}) {
  return {
    coins: 5000,
    ownedBalls: ['sponge_ball', 'rubber_ball'],
    equippedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 2, rubber_ball: 1 },
    ballLevels: { sponge_ball: 3, rubber_ball: 1 },
    ...overrides,
  };
}

test('validateMarketPrice enforces minimum 500 coins and valid integers', () => {
  assert.equal(validateMarketPrice(499).valid, false);
  assert.equal(validateMarketPrice(0).valid, false);
  assert.equal(validateMarketPrice(-100).valid, false);
  assert.equal(validateMarketPrice('abc').valid, false);
  const okMin = validateMarketPrice(MIN_MARKET_PRICE);
  assert.equal(okMin.valid, true);
  assert.equal(okMin.price, 500);
  const okFloat = validateMarketPrice('1250.9');
  assert.equal(okFloat.valid, true);
  assert.equal(okFloat.price, 1250);
});

test('validateBallForMarketSale enforces max 5 active listings, non-cloned, ownership, and last ball guard', () => {
  const seller = makeProfile({
    ownedBalls: ['sponge_ball', 'rubber_ball', 'sponge_ball__clone'],
    ballCounts: { sponge_ball: 2, rubber_ball: 1, sponge_ball__clone: 1 },
    ballLevels: { sponge_ball: 5, rubber_ball: 2 },
  });

  // Cloned ball rejected
  const cloneRes = validateBallForMarketSale('sponge_ball__clone', seller, 0, 1000, BALL_CATALOG);
  assert.equal(cloneRes.valid, false);

  // Max 5 active listings rejected
  const maxRes = validateBallForMarketSale('sponge_ball', seller, MAX_MARKET_LISTINGS_PER_PLAYER, 1000, BALL_CATALOG);
  assert.equal(maxRes.valid, false);

  // Below 500 rejected
  const lowPriceRes = validateBallForMarketSale('sponge_ball', seller, 2, 300, BALL_CATALOG);
  assert.equal(lowPriceRes.valid, false);

  // Last remaining single ball rejected
  const loneSeller = makeProfile({
    ownedBalls: ['sponge_ball'],
    equippedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
  });
  const loneRes = validateBallForMarketSale('sponge_ball', loneSeller, 0, 500, BALL_CATALOG);
  assert.equal(loneRes.valid, false);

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
    ballId: 'rubber_ball',
    ballLevel: 7,
  });
  assert.ok(afterCancel.ownedBalls.includes('rubber_ball'));
  assert.equal(afterCancel.ballCounts.rubber_ball, 1);
  assert.equal(afterCancel.ballLevels.rubber_ball, 7);
});

test('applyMarketPurchaseForBuyer prevents self-buy, insufficient coins, and transfers ball + level', () => {
  const listing = {
    listingId: 'mk_1',
    sellerVisitorId: 'seller_v1',
    ballId: 'iron_ball',
    ballLevel: 8,
    ballRarity: 'uncommon',
    priceCoins: 1200,
    status: 'active',
  };

  const buyer = makeProfile({ coins: 2000 });
  const selfBuy = applyMarketPurchaseForBuyer(buyer, listing, 'seller_v1');
  assert.equal(selfBuy.ok, false);

  const poorBuyer = makeProfile({ coins: 900 });
  const poorBuy = applyMarketPurchaseForBuyer(poorBuyer, listing, 'buyer_v2');
  assert.equal(poorBuy.ok, false);

  const success = applyMarketPurchaseForBuyer(buyer, listing, 'buyer_v2');
  assert.equal(success.ok, true);
  assert.equal(success.nextProfile.coins, 800);
  assert.ok(success.nextProfile.ownedBalls.includes('iron_ball'));
  assert.equal(success.nextProfile.ballCounts.iron_ball, 1);
  assert.equal(success.nextProfile.ballLevels.iron_ball, 8);
});

test('filterAndSortMarketListings filters by rarity & price range and sorts accurately', () => {
  const listings = [
    { listingId: 'mk_1', status: 'active', ballId: 'sponge_ball', ballRarity: 'common', priceCoins: 500, createdAtMs: 100 },
    { listingId: 'mk_2', status: 'active', ballId: 'iron_ball', ballRarity: 'uncommon', priceCoins: 3500, createdAtMs: 300 },
    { listingId: 'mk_3', status: 'sold', ballId: 'gold_ball', ballRarity: 'legend', priceCoins: 25000, createdAtMs: 400 },
    { listingId: 'mk_4', status: 'active', ballId: 'ninja_ball', ballRarity: 'rare', priceCoins: 1200, createdAtMs: 200 },
  ];

  // Excludes sold items
  const allActive = filterAndSortMarketListings(listings);
  assert.deepEqual(allActive.map((l) => l.listingId), ['mk_2', 'mk_4', 'mk_1']);

  // Rarity filter
  const onlyRare = filterAndSortMarketListings(listings, { rarityFilter: 'rare' });
  assert.deepEqual(onlyRare.map((l) => l.listingId), ['mk_4']);

  // Price range filter
  const midPrice = filterAndSortMarketListings(listings, { priceFilter: '1001_5000' });
  assert.deepEqual(midPrice.map((l) => l.listingId), ['mk_2', 'mk_4']);

  // Sort price ascending
  const priceAsc = filterAndSortMarketListings(listings, { priceSort: 'price_asc' });
  assert.deepEqual(priceAsc.map((l) => l.listingId), ['mk_1', 'mk_4', 'mk_2']);

  // Sort price descending
  const priceDesc = filterAndSortMarketListings(listings, { priceSort: 'price_desc' });
  assert.deepEqual(priceDesc.map((l) => l.listingId), ['mk_2', 'mk_4', 'mk_1']);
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

test('Online trade validation, rarity gate, and swap helpers preserve invariants', () => {
  const sender = makeProfile({
    coins: 3000,
    ownedBalls: ['sponge_ball', 'ninja_ball'],
    ballCounts: { sponge_ball: 1, ninja_ball: 1 },
    ballLevels: { ninja_ball: 4 },
  });
  const commonReceiver = makeProfile({
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
  });

  assert.equal(getPlayerHighestRarity(commonReceiver, BALL_CATALOG), 'common');
  assert.equal(canPlayerReceiveRarity(commonReceiver, 'rare', BALL_CATALOG), false);
  const blocked = validateBallForTrade('ninja_ball', sender, commonReceiver, BALL_CATALOG);
  assert.equal(blocked.valid, false);

  const nextSelf = applyTradeSwapForSelf(
    sender,
    { balls: ['ninja_ball'], coins: 500 },
    { balls: ['rubber_ball'], coins: 1200, ballLevels: { rubber_ball: 6 } }
  );
  assert.equal(nextSelf.coins, 3700);
  assert.equal(nextSelf.ownedBalls.includes('ninja_ball'), false);
  assert.equal(nextSelf.ownedBalls.includes('rubber_ball'), true);
  assert.equal(nextSelf.ballLevels.rubber_ball, 6);
});

test('Firestore trade & market normalizers sanitize fields safely', () => {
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
    playerA: { id: 'pc_1', visitorId: 'v1', offer: { balls: ['sponge_ball', 'sponge_ball__clone'], coins: 100 } },
    playerB: { id: 'pc_2', visitorId: 'v2', offer: { balls: [], coins: 0 } },
  });
  assert.deepEqual(sessDoc.playerA.offer.balls, ['sponge_ball']);

  const marketDoc = normalizeMarketListingDoc('mk_99', {
    sellerVisitorId: 'v1',
    ballId: 'sponge_ball',
    priceCoins: 100, // clamped to min 500
    ballLevel: 99,   // clamped to 50
  }, BALL_CATALOG);
  assert.equal(marketDoc.priceCoins, 500);
  assert.equal(marketDoc.ballLevel, 50);
  assert.equal(marketDoc.ballRarity, 'common');
});
