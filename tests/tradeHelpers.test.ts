import assert from 'node:assert/strict';
import test from 'node:test';
import { BALL_CATALOG } from '../assets/ballImages.js';
import {
  canPlayerReceiveRarity,
  executeTradeSwap,
  getPlayerHighestRarity,
  getOwnedCountForRarity,
  validateBallForTrade,
  addMuteTradeSender,
  isTradeBlockedForSender,
} from '../lib/tradeHelpers.js';

test('getPlayerHighestRarity correctly resolves highest owned rarity excluding clones', () => {
  const profile = {
    ownedBalls: ['sponge_ball', 'stone_ball', 'sponge_ball__clone'],
  };
  assert.equal(getPlayerHighestRarity(profile, BALL_CATALOG), 'uncommon');

  const profileSuper = {
    ownedBalls: ['sponge_ball', 'axe_ball'],
  };
  assert.equal(getPlayerHighestRarity(profileSuper, BALL_CATALOG), 'super_rare');
});

test('canPlayerReceiveRarity respects rarity hierarchy and 10+ ball bypass rule', () => {
  const partnerProfile = {
    ownedBalls: ['sponge_ball', 'stone_ball', 'axe_ball'],
    ballCounts: {
      sponge_ball: 5,
      stone_ball: 2,
      axe_ball: 1,
    },
  };
  // Partner's highest is super_rare.
  // Can receive super_rare, rare, uncommon, common:
  assert.equal(canPlayerReceiveRarity(partnerProfile, 'common', BALL_CATALOG), true);
  assert.equal(canPlayerReceiveRarity(partnerProfile, 'uncommon', BALL_CATALOG), true);
  assert.equal(canPlayerReceiveRarity(partnerProfile, 'rare', BALL_CATALOG), true);
  assert.equal(canPlayerReceiveRarity(partnerProfile, 'super_rare', BALL_CATALOG), true);

  // Cannot receive legend since partner has no legend balls:
  assert.equal(canPlayerReceiveRarity(partnerProfile, 'legend', BALL_CATALOG), false);

  // Now partner owns 10 legend balls:
  partnerProfile.ownedBalls.push('clock_ball');
  partnerProfile.ballCounts.clock_ball = 10;
  assert.equal(canPlayerReceiveRarity(partnerProfile, 'legend', BALL_CATALOG), true);

  // Still cannot receive mythic:
  assert.equal(canPlayerReceiveRarity(partnerProfile, 'mythic', BALL_CATALOG), false);
});

test('validateBallForTrade rejects cloned balls and excessive rarities', () => {
  const sender = {
    ownedBalls: ['sponge_ball', 'sponge_ball__clone', 'fire_ball'],
    ballCounts: { sponge_ball: 1, sponge_ball__clone: 1, fire_ball: 1 },
  };
  const partner = {
    ownedBalls: ['sponge_ball'],
    ballCounts: { sponge_ball: 1 },
  };

  // Cloned ball rejected
  const resClone = validateBallForTrade('sponge_ball__clone', sender, partner, BALL_CATALOG);
  assert.equal(resClone.valid, false);
  assert.match(resClone.error, /複製/);

  // Fire ball (legend) rejected because partner is only common
  const resLegend = validateBallForTrade('fire_ball', sender, partner, BALL_CATALOG);
  assert.equal(resLegend.valid, false);
  assert.match(resLegend.error, /最高レアリティ/);

  // Normal common sponge ball accepted
  const resValid = validateBallForTrade('sponge_ball', sender, partner, BALL_CATALOG);
  assert.equal(resValid.valid, true);
});

test('executeTradeSwap exchanges coins and balls atomically without losing count or empty equipped', () => {
  const profileA = {
    coins: 5000,
    ownedBalls: ['sponge_ball', 'stone_ball'],
    ballCounts: { sponge_ball: 2, stone_ball: 1 },
    equippedBalls: ['stone_ball'],
    ballLevels: { sponge_ball: 5, stone_ball: 3 },
  };
  const profileB = {
    coins: 2000,
    ownedBalls: ['wood_ball'],
    ballCounts: { wood_ball: 3 },
    equippedBalls: ['wood_ball'],
    ballLevels: { wood_ball: 2 },
  };

  const offerA = {
    coins: 1000,
    balls: ['stone_ball'],
  };
  const offerB = {
    coins: 500,
    balls: ['wood_ball'],
  };

  const result = executeTradeSwap(profileA, profileB, offerA, offerB, BALL_CATALOG);

  // Profile A: 5000 - 1000 + 500 = 4500 coins. Gave stone_ball, received wood_ball.
  assert.equal(result.profileA.coins, 4500);
  assert.equal(result.profileA.ownedBalls.includes('stone_ball'), false);
  assert.equal(result.profileA.ownedBalls.includes('wood_ball'), true);
  assert.equal(result.profileA.equippedBalls.length > 0, true);

  // Profile B: 2000 - 500 + 1000 = 2500 coins. Received stone_ball, gave 1 wood_ball (now 2).
  assert.equal(result.profileB.coins, 2500);
  assert.equal(result.profileB.ownedBalls.includes('stone_ball'), true);
  assert.equal(result.profileB.ballCounts.wood_ball, 2);
  assert.equal(result.profileB.ballLevels.stone_ball, 3);
});

test('5-minute trade mute correctly blocks and unblocks by timestamp', () => {
  const now = 1000000;
  let muteMap = {};
  assert.equal(isTradeBlockedForSender('user1', muteMap, now), false);

  muteMap = addMuteTradeSender('user1', muteMap, 300000, now);
  assert.equal(isTradeBlockedForSender('user1', muteMap, now + 100000), true);
  assert.equal(isTradeBlockedForSender('user1', muteMap, now + 300001), false);
  assert.equal(isTradeBlockedForSender('user2', muteMap, now + 100000), false);
});
