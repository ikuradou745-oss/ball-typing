import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import { TYPING_WORDS } from '../lib/typingComboHelpers.js';
import { advancePityOnBattleWin, normalizePityWins } from '../lib/ballProgressHelpers.js';
import {
  PARTY_MAX_MEMBERS,
  buildPartyEnemyTeamBalls,
  createPartyBattleState,
  getPartyHighestRarity,
  groupUnitsIntoRows,
  sanitizePartyRoomName,
  simulatePartyCombatRound,
} from '../lib/partyHelpers.js';

test('TYPING_WORDS contains only the 8 updated Japanese food words', () => {
  const expected = [
    { kana: 'うになべ', romaji: 'uninabe' },
    { kana: 'たこなべ', romaji: 'takonabe' },
    { kana: 'てっかまき', romaji: 'tekkamaki' },
    { kana: 'てっかどん', romaji: 'tekkadon' },
    { kana: 'かっぱまき', romaji: 'kappamaki' },
    { kana: 'うにらいす', romaji: 'uniraisu' },
    { kana: 'たこらいす', romaji: 'takoraisu' },
    { kana: 'おむらいす', romaji: 'omuraisu' },
  ];
  assert.deepEqual(TYPING_WORDS, expected);
});

test('party highest rarity and enemy count scale across all party members', () => {
  const members = [
    {
      memberId: 'm_leader',
      username: 'Aさん',
      ownedBalls: ['sponge_ball'],
      ballCounts: { sponge_ball: 1 },
      equippedBalls: ['sponge_ball', 'sponge_ball', 'rubber_ball', 'plastic_ball'],
    },
    {
      memberId: 'm_joiner',
      username: 'Bさん',
      ownedBalls: ['sponge_ball', 'magician_ball'],
      ballCounts: { sponge_ball: 1, magician_ball: 1 },
      equippedBalls: ['magician_ball', 'laser_ball', 'sword_ball', 'spear_ball'],
    },
  ];

  const highest = getPartyHighestRarity(members, BALL_CATALOG);
  assert.equal(highest, 'super_rare');

  const battle = createPartyBattleState({ members }, BALL_CATALOG, 'pb_test_1', () => 0);
  assert.equal(PARTY_MAX_MEMBERS, 4);
  assert.equal(battle.enemyRarity, 'super_rare');
  // 2 players x 4 balls = 8 allies and 8 enemies
  assert.equal(battle.playerTeam.length, 8);
  assert.equal(battle.enemyTeam.length, 8);
  for (const enemy of battle.enemyTeam) {
    assert.equal(enemy.rarity, 'super_rare');
  }
  assert.ok(TYPING_WORDS.some((w) => w.romaji === battle.currentWord.romaji));
});

test('buildPartyEnemyTeamBalls falls back safely if requested rarity has no balls', () => {
  const enemies = buildPartyEnemyTeamBalls(5, 'legend', BALL_CATALOG, () => 0);
  assert.equal(enemies.length, 5);
  for (const ball of enemies) {
    assert.equal(ball.rarity, 'super_rare');
  }
});

test('groupUnitsIntoRows orders Leader at row 0 (bottom) and 1st joiner at row 1 (2nd from bottom), stacking 5+ upwards', () => {
  const members = [
    {
      memberId: 'leader',
      username: 'Aさん',
      equippedBalls: ['sponge_ball', 'rubber_ball', 'plastic_ball', 'super_ball'],
    },
    {
      memberId: 'joiner1',
      username: 'Bさん',
      equippedBalls: ['stone_ball', 'wood_ball', 'laser_ball', 'sword_ball'],
    },
  ];
  const battle = createPartyBattleState({ members }, BALL_CATALOG, 'pb_rows', () => 0);

  const playerRows = groupUnitsIntoRows(battle.playerTeam, { isPartyPlayerTeam: true });
  assert.equal(playerRows.length, 2);
  assert.equal(playerRows[0].ownerName, 'Aさん');
  assert.equal(playerRows[0].isLeaderOwner, true);
  assert.equal(playerRows[0].units.length, 4);
  assert.equal(playerRows[1].ownerName, 'Bさん');
  assert.equal(playerRows[1].isLeaderOwner, false);
  assert.equal(playerRows[1].units.length, 4);

  // Front unit starts from bottom (Leader's first ball)
  const frontUnit = battle.playerTeam.find((u) => !u.dead && !u.isWall);
  assert.equal(frontUnit.uid, playerRows[0].units[0].uid);

  // Enemy 8 units stack in rows of 4 bottom-to-top
  const enemyRows = groupUnitsIntoRows(battle.enemyTeam, { isPartyPlayerTeam: false });
  assert.equal(enemyRows.length, 2);
  assert.equal(enemyRows[0].units.length, 4);
  assert.equal(enemyRows[1].units.length, 4);
});

test('simulatePartyCombatRound triggers Magician Ball sequentially fire -> ice -> thunder and awards win count without drop', () => {
  const battle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'leader',
          username: 'Aさん',
          equippedBalls: ['magician_ball'],
        },
      ],
    },
    BALL_CATALOG,
    'pb_mage',
    () => 0
  );
  // Make enemy tough enough to survive 15+ attacks so we observe fire -> ice -> thunder
  battle.enemyTeam[0].maxHp = 200;
  battle.enemyTeam[0].hp = 200;
  battle.enemyTeam[0].atk = 0;

  const spellsSeen = [];
  for (let round = 0; round < 15; round++) {
    const res = simulatePartyCombatRound(battle, {
      typingMultiplier: 1,
      hadMistake: false,
      actorName: 'Aさん',
      rng: () => 0.99, // avoid ice freeze RNG interfering with attack count
    });
    assert.equal(res.ok, true);
    for (const ev of res.events) {
      if (ev.type === 'magician_cast') {
        spellsSeen.push(ev.spell.id);
      }
    }
  }
  assert.deepEqual(spellsSeen, ['fire', 'ice', 'thunder']);

  // Verify ignoreSawTarget increments pityWins on Party Victory without resetting even when a rare enemy was present
  const profile = {
    ownedBalls: ['sponge_ball', 'stone_ball', 'grass_ball', 'wood_ball', 'super_ball'],
    ballCounts: {
      sponge_ball: 1,
      stone_ball: 2,
      grass_ball: 2,
      wood_ball: 1,
      super_ball: 1, // 6 uncommon balls total unlocks rare pity
    },
    pityWins: normalizePityWins({ rare: 3 }),
  };
  const rareEnemyTeam = [{ rarity: 'rare', isWall: false, isFlower: false }];
  const nextPity = advancePityOnBattleWin(profile, rareEnemyTeam, BALL_CATALOG, {
    ignoreSawTarget: true,
  });
  assert.equal(nextPity.rare, 4);
});

test('sanitizePartyRoomName trims and falls back to leader room name', () => {
  assert.equal(sanitizePartyRoomName('   みんなで遊ぶ部屋 \n', 'Aさん'), 'みんなで遊ぶ部屋');
  assert.equal(sanitizePartyRoomName('', 'Aさん'), 'Aさんの部屋');
});
