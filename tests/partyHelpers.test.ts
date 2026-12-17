import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG } from '../assets/ballImages.js';
import { TYPING_WORDS } from '../lib/typingComboHelpers.js';
import { advancePityOnBattleWin, normalizePityWins } from '../lib/ballProgressHelpers.js';
import {
  PARTY_CHAT_HISTORY_LIMIT,
  PARTY_CHAT_MAX_LENGTH,
  PARTY_ENDLESS_START_WAVES,
  PARTY_INVITE_SCOPE,
  PARTY_MAX_MEMBERS,
  appendPartyChatMessage,
  applyStaticBattleMistake,
  applyStaticBattleWord,
  applyStaticJoinPartyRoom,
  applyStaticKickOrBanMember,
  applyStaticLeavePartyRoom,
  applyStaticStartBattle,
  applyStaticSyncProfile,
  buildPartyEnemyTeamBalls,
  buildStaticPartyMemberRecord,
  buildStaticPartyUnloadCommitBody,
  createPartyBattleState,
  createStaticPartyRoomDoc,
  decodeAvatarHex,
  encodeAvatarHex,
  filterInvitableOnlineUsers,
  getPartyHighestRarity,
  groupUnitsIntoRows,
  isPartyEndlessWaveUnlocked,
  normalizePartyInviteDoc,
  normalizeStaticPartyRoom,
  sanitizeBallLevels,
  sanitizePartyChatMessage,
  sanitizePartyRoomName,
  simulatePartyCombatRound,
  stripUndefinedDeep,
  toFirestoreRestValue,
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

test('buildPartyEnemyTeamBalls spawns legend balls when present and falls back safely if requested rarity has no balls', () => {
  const legendEnemies = buildPartyEnemyTeamBalls(5, 'legend', BALL_CATALOG, () => 0);
  assert.equal(legendEnemies.length, 5);
  for (const ball of legendEnemies) {
    assert.equal(ball.rarity, 'legend');
  }

  const catalogWithoutLegend = Object.fromEntries(
    Object.entries(BALL_CATALOG).filter(([, ball]) => ball.rarity !== 'legend')
  );
  const fallbackEnemies = buildPartyEnemyTeamBalls(5, 'legend', catalogWithoutLegend, () => 0);
  assert.equal(fallbackEnemies.length, 5);
  for (const ball of fallbackEnemies) {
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

test('encodeAvatarHex and decodeAvatarHex round-trip 16x16 pixel grids and stripUndefinedDeep cleans undefined', () => {
  const pixels = Array.from({ length: 256 }, (_, idx) => (idx % 2 === 0 ? '#123abc' : '#f0e'));
  const hex = encodeAvatarHex(pixels);
  assert.equal(hex.length, 1536);
  const decoded = decodeAvatarHex(hex);
  assert.equal(decoded?.length, 256);
  assert.equal(decoded?.[0], '#123ABC');
  assert.equal(decoded?.[1], '#FF00EE');

  const fakeTimestamp = { seconds: 1700000000, nanoseconds: 0, toMillis: () => 1700000000000 };
  const cleaned = stripUndefinedDeep({
    a: 1,
    b: undefined,
    createdAt: fakeTimestamp,
    nested: { ok: true, drop: undefined },
    arr: [1, undefined],
  });
  assert.deepEqual(cleaned, {
    a: 1,
    createdAt: fakeTimestamp,
    nested: { ok: true },
    arr: [1, null],
  });
  assert.equal(cleaned.createdAt, fakeTimestamp);
});

test('static Firestore room lifecycle supports create, join (max 4), kick vs ban, profile sync, battle round/mistake, and leave abort/close', () => {
  const makeMember = (id, tabKey, visitorId, name, extra = {}) =>
    buildStaticPartyMemberRecord(
      {
        clientId: id,
        tabProfileKey: tabKey,
        visitorId,
        username: name,
        equippedBalls: extra.equippedBalls || ['sponge_ball'],
        ownedBalls: extra.ownedBalls || ['sponge_ball'],
        pixels: Array(256).fill('#112233'),
      },
      BALL_CATALOG
    );

  const leader = makeMember('pc_leader', 'pt_leader', 'vis_leader', 'Aさん');
  let roomDoc = createStaticPartyRoomDoc({
    roomId: 'room_test_1',
    roomName: '静的部屋',
    leaderMember: leader,
    serverAuth: 'bt_srv_auth_test',
  });
  assert.equal(roomDoc.status, 'waiting');
  assert.equal(roomDoc.memberCount, 1);
  assert.deepEqual(roomDoc.battle, { status: 'none' });

  // Joiners B, C, D succeed; E fails at max 4
  const b = makeMember('pc_b', 'pt_b', 'vis_b', 'Bさん', {
    equippedBalls: ['laser_ball'],
    ownedBalls: ['sponge_ball', 'laser_ball'],
  });
  const c = makeMember('pc_c', 'pt_c', 'vis_c', 'Cさん');
  const d = makeMember('pc_d', 'pt_d', 'vis_d', 'Dさん');
  const e = makeMember('pc_e', 'pt_e', 'vis_e', 'Eさん');

  for (const m of [b, c, d]) {
    const res = applyStaticJoinPartyRoom(roomDoc, m);
    assert.equal(res.ok, true);
    roomDoc = res.nextDoc;
  }
  assert.equal(roomDoc.memberCount, 4);

  const fullRes = applyStaticJoinPartyRoom(roomDoc, e);
  assert.equal(fullRes.ok, false);
  assert.equal(fullRes.status, 409);

  // Kick D (can rejoin with a new memberId)
  const kickRes = applyStaticKickOrBanMember(roomDoc, {
    actorClientId: 'pc_leader',
    targetMemberId: 'pc_d',
    mode: 'kick',
  });
  assert.equal(kickRes.ok, true);
  roomDoc = kickRes.nextDoc;
  assert.equal(roomDoc.lastEvent.type, 'party_kicked');
  const rejoinAfterKick = applyStaticJoinPartyRoom(
    roomDoc,
    makeMember('pc_d2', 'pt_d', 'vis_d', 'Dさん')
  );
  assert.equal(rejoinAfterKick.ok, true);
  roomDoc = rejoinAfterKick.nextDoc;

  // Ban C (cannot rejoin even with new memberId or different tab with same visitorId)
  const banRes = applyStaticKickOrBanMember(roomDoc, {
    actorClientId: 'pc_leader',
    targetMemberId: 'pc_c',
    mode: 'ban',
  });
  assert.equal(banRes.ok, true);
  roomDoc = banRes.nextDoc;
  assert.equal(roomDoc.lastEvent.type, 'party_banned');
  const blockedJoin = applyStaticJoinPartyRoom(
    roomDoc,
    makeMember('pc_c2', 'pt_other', 'vis_c', 'Cさん')
  );
  assert.equal(blockedJoin.ok, false);
  assert.equal(blockedJoin.status, 403);

  // Profile sync updates leader equipped balls
  const syncRes = applyStaticSyncProfile(roomDoc, {
    clientId: 'pc_leader',
    memberPatch: makeMember('pc_leader', 'pt_leader', 'vis_leader', 'A改', {
      equippedBalls: ['rubber_ball'],
    }),
  });
  assert.equal(syncRes.ok, true);
  roomDoc = syncRes.nextDoc;
  assert.equal(roomDoc.leaderName, 'A改');

  // Start battle
  const startRes = applyStaticStartBattle(roomDoc, {
    actorClientId: 'pc_leader',
    battleId: 'pb_static_1',
    catalog: BALL_CATALOG,
    rng: () => 0,
  });
  assert.equal(startRes.ok, true);
  roomDoc = startRes.nextDoc;
  assert.equal(roomDoc.status, 'in_battle');
  assert.equal(roomDoc.lastEvent.type, 'party_battle_started');

  // Non-front member pc_b cannot submit round 0 (returns 403), while front member pc_leader succeeds
  const blockedRound0 = applyStaticBattleWord(roomDoc, {
    clientId: 'pc_b',
    battleId: 'pb_static_1',
    roundIndex: 0,
    typingMultiplier: 1.5,
    hadMistake: false,
    rng: () => 0.5,
  });
  assert.equal(blockedRound0.ok, false);
  assert.equal(blockedRound0.status, 403);

  const round0Res = applyStaticBattleWord(roomDoc, {
    clientId: 'pc_leader',
    battleId: 'pb_static_1',
    roundIndex: 0,
    typingMultiplier: 1.5,
    hadMistake: false,
    rng: () => 0.5,
  });
  assert.equal(round0Res.ok, true);
  assert.equal(round0Res.alreadyResolved, false);
  roomDoc = round0Res.nextDoc;

  const staleRes = applyStaticBattleWord(roomDoc, {
    clientId: 'pc_leader',
    battleId: 'pb_static_1',
    roundIndex: 0,
  });
  assert.equal(staleRes.alreadyResolved, true);

  // Mistake check executes cleanly for front owner (triggered false since sponge_ball != one_shot_ball) and rejects non-front
  const blockedMistake = applyStaticBattleMistake(roomDoc, {
    clientId: 'pc_b',
    battleId: 'pb_static_1',
    roundIndex: roomDoc.battle.roundIndex,
  });
  assert.equal(blockedMistake.ok, false);
  assert.equal(blockedMistake.status, 403);

  const mistakeRes = applyStaticBattleMistake(roomDoc, {
    clientId: 'pc_leader',
    battleId: 'pb_static_1',
    roundIndex: roomDoc.battle.roundIndex,
  });
  assert.equal(mistakeRes.ok, true);

  // Member D2 leaves during battle -> battle aborts immediately, room returns to waiting
  const leaveAbort = applyStaticLeavePartyRoom(roomDoc, {
    clientId: 'pc_d2',
    reason: 'reload',
  });
  assert.equal(leaveAbort.changed, true);
  assert.equal(leaveAbort.wasInBattle, true);
  roomDoc = leaveAbort.nextDoc;
  assert.equal(roomDoc.status, 'waiting');
  assert.equal(roomDoc.lastEvent.type, 'party_battle_aborted');

  // Leader leaves -> B promoted to leader; then B leaves -> room closes preserving valid leaderId/leaderName
  const leaderLeave = applyStaticLeavePartyRoom(roomDoc, { clientId: 'pc_leader' });
  roomDoc = leaderLeave.nextDoc;
  assert.equal(roomDoc.leaderId, 'pc_b');
  assert.equal(roomDoc.memberCount, 1);

  const normalizedMid = normalizeStaticPartyRoom(roomDoc);
  assert.equal(normalizedMid?.members[0].isLeader, true);

  const lastLeave = applyStaticLeavePartyRoom(roomDoc, { clientId: 'pc_b' });
  roomDoc = lastLeave.nextDoc;
  assert.equal(roomDoc.status, 'closed');
  assert.equal(roomDoc.lobbyScope, 'closed_party');
  assert.equal(roomDoc.memberCount, 0);
  assert.equal(roomDoc.leaderId, 'pc_b');
});

test('buildStaticPartyUnloadCommitBody and toFirestoreRestValue produce valid Firestore REST commit payload', () => {
  assert.deepEqual(toFirestoreRestValue(42), { integerValue: '42' });
  assert.deepEqual(toFirestoreRestValue(1.5), { doubleValue: 1.5 });
  assert.deepEqual(toFirestoreRestValue(true), { booleanValue: true });
  assert.deepEqual(toFirestoreRestValue(null), { nullValue: null });

  const leader = buildStaticPartyMemberRecord(
    {
      clientId: 'pc_1',
      tabProfileKey: 'pt_1',
      visitorId: 'vis_1',
      username: 'Aさん',
      equippedBalls: ['sponge_ball'],
    },
    BALL_CATALOG
  );
  const roomDoc = createStaticPartyRoomDoc({
    roomId: 'room_rest_1',
    roomName: 'RESTテスト',
    leaderMember: leader,
    serverAuth: 'bt_srv',
  });

  const commitBody = buildStaticPartyUnloadCommitBody({
    projectId: 'emergent-joy-52ts5',
    databaseId: 'ai-studio-db',
    roomDoc,
    clientId: 'pc_1',
    tabProfileKey: 'pt_1',
  });
  assert.ok(commitBody);
  assert.equal(commitBody.writes.length, 1);
  assert.equal(
    commitBody.writes[0].update.name,
    'projects/emergent-joy-52ts5/databases/ai-studio-db/documents/partyRooms/room_rest_1'
  );
  assert.equal(commitBody.writes[0].update.fields.status.stringValue, 'closed');
  assert.equal(commitBody.writes[0].updateTransforms[0].setToServerValue, 'REQUEST_TIME');
});

test('party VS mode matches enemy ball levels to player ball levels', () => {
  const battle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          equippedBalls: ['sponge_ball', 'rubber_ball'],
          ballLevels: { sponge_ball: 15, rubber_ball: 1 },
        },
      ],
    },
    BALL_CATALOG,
    'pb_levels',
    () => 0
  );
  assert.equal(battle.playerTeam[0].level, 15);
  assert.equal(battle.enemyTeam[0].level, 15);
  assert.equal(battle.playerTeam[1].level, 1);
  assert.equal(battle.enemyTeam[1].level, 1);
  assert.ok(battle.enemyTeam[0].hp > 10);
});

test('party endless mode scales enemy HP*x / ATK*(x/2), restores allies to full HP on wave clear, and handles Titan Drill swallow', () => {
  const battle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          equippedBalls: ['titan_drill_ball'],
          ballLevels: { titan_drill_ball: 1 },
        },
        {
          memberId: 'm2',
          username: 'B',
          equippedBalls: ['sponge_ball'],
          ballLevels: { sponge_ball: 1 },
        },
      ],
    },
    BALL_CATALOG,
    'pb_endless_1',
    () => 0,
    { mode: 'endless', wave: 1 }
  );

  assert.equal(battle.isEndless, true);
  assert.equal(battle.wave, 1);
  assert.equal(battle.enemyTeam.length, 4);
  // 2 party members -> common sponge_ball enemy has HP * 2 = 20, ATK * (2/2) = 1
  assert.equal(battle.enemyTeam[0].hp, 20);
  assert.equal(battle.enemyTeam[0].atk, 1);

  // Simulate 4 attacks, then 5th attack triggers Titan Drill swallow
  battle.enemyTeam[0].maxHp = 200;
  battle.enemyTeam[0].hp = 200;
  let sawEat = false;
  for (let i = 0; i < 5; i++) {
    const res = simulatePartyCombatRound(battle, {
      typingMultiplier: 1,
      hadMistake: false,
      actorName: 'A',
      rng: () => 0.99,
    });
    if (res.events.some((ev) => ev.type === 'titan_eat')) {
      sawEat = true;
    }
  }
  assert.equal(sawEat, true);
  // 5th attack sets eatenTurns=2, and end-of-round enemy team digest tick reduces it 2 -> 1
  assert.equal(battle.enemyTeam[0].eatenTurns, 1);

  // Damage player ally and defeat all enemies -> wave advances to 2 and player HP resets to full
  battle.playerTeam[0].hp = 5;
  for (let i = 0; i < battle.enemyTeam.length; i++) {
    if (i > 0) {
      battle.enemyTeam[i].hp = 0;
      battle.enemyTeam[i].dead = true;
    }
  }
  battle.enemyTeam[0].eatenTurns = 0;
  battle.enemyTeam[0].revived = true;
  battle.enemyTeam[0].hp = 1;
  const clearRes = simulatePartyCombatRound(battle, {
    typingMultiplier: 1,
    hadMistake: false,
    actorName: 'A',
    rng: () => 0.99,
  });
  assert.equal(clearRes.finished, false);
  assert.equal(clearRes.waveCleared, 1);
  assert.equal(clearRes.nextWave, 2);
  assert.equal(battle.wave, 2);
  assert.equal(battle.playerTeam[0].hp, battle.playerTeam[0].maxHp);
  assert.equal(battle.enemyTeam[0].level, 1);
});

test('getPartyHighestRarity honors persisted member.highestRarity when ownedBalls is omitted, and gates Legend < 6 when ownedBalls is provided', () => {
  const memberFromFirestore = {
    memberId: 'm1',
    username: 'A',
    equippedBalls: ['sponge_ball'],
    highestRarity: 'legend',
  };
  assert.equal(getPartyHighestRarity([memberFromFirestore], BALL_CATALOG), 'legend');

  const memberUnderSixLegends = {
    memberId: 'm2',
    username: 'B',
    ownedBalls: ['iron_ball', 'frost_ball'],
    ballCounts: { iron_ball: 2, frost_ball: 1 },
    equippedBalls: ['iron_ball'],
  };
  assert.equal(getPartyHighestRarity([memberUnderSixLegends], BALL_CATALOG), 'super_rare');

  const memberAtSixLegends = {
    memberId: 'm3',
    username: 'C',
    ownedBalls: ['iron_ball', 'iron_ball__clone'],
    ballCounts: { iron_ball: 4, iron_ball__clone: 2 },
    equippedBalls: ['iron_ball__clone'],
  };
  assert.equal(getPartyHighestRarity([memberAtSixLegends], BALL_CATALOG), 'legend');
});

test('Party VS never spawns unique or excludeFromVs balls even when members equip Titan Drill', () => {
  const members = [
    {
      memberId: 'm1',
      username: 'A',
      ownedBalls: ['titan_drill_ball'],
      ballCounts: { titan_drill_ball: 1 },
      equippedBalls: ['titan_drill_ball'],
    },
  ];
  const battle = createPartyBattleState({ members }, BALL_CATALOG, 'pb_no_unique', () => 0);
  assert.equal(battle.enemyTeam.some((e) => e.rarity === 'unique' || e.ballId === 'titan_drill_ball'), false);
  const direct = buildPartyEnemyTeamBalls(3, 'unique', BALL_CATALOG, () => 0);
  assert.equal(direct.some((b) => b.rarity === 'unique' || b.id === 'titan_drill_ball'), false);
});

test('static party battle finish transitions cleanly back to waiting and supports immediate rematch', () => {
  const leader = buildStaticPartyMemberRecord(
    {
      clientId: 'pc_rematch_leader',
      tabProfileKey: 'pt_rematch_1',
      visitorId: 'vis_rematch_1',
      username: 'Leader',
      equippedBalls: ['one_shot_ball'],
      ballLevels: { one_shot_ball: 50 },
    },
    BALL_CATALOG
  );
  let roomDoc = createStaticPartyRoomDoc({
    roomId: 'room_rematch_1',
    roomName: 'RematchRoom',
    leaderMember: leader,
    serverAuth: 'bt_srv',
  });

  const vsStart = applyStaticStartBattle(roomDoc, {
    actorClientId: 'pc_rematch_leader',
    battleId: 'pb_vs_1',
    catalog: BALL_CATALOG,
    mode: 'vs',
    rng: () => 0,
  });
  assert.equal(vsStart.ok, true);
  roomDoc = vsStart.nextDoc;
  assert.equal(roomDoc.status, 'in_battle');
  assert.equal(roomDoc.battle.isEndless, false);
  assert.equal(roomDoc.battle.isParty, true);

  let finished = false;
  for (let i = 0; i < 15 && !finished; i += 1) {
    const wordRes = applyStaticBattleWord(roomDoc, {
      clientId: 'pc_rematch_leader',
      battleId: 'pb_vs_1',
      roundIndex: roomDoc.battle.roundIndex,
      typingMultiplier: 5,
      hadMistake: false,
      rng: () => 0.5,
    });
    assert.equal(wordRes.ok, true);
    roomDoc = wordRes.nextDoc;
    finished = Boolean(wordRes.finished);
  }
  assert.equal(finished, true);
  assert.equal(roomDoc.status, 'waiting');
  assert.equal(roomDoc.battle.status, 'finished');
  assert.equal(roomDoc.lastEvent.type, 'party_round_resolved');

  // Leader can immediately start an Endless rematch in the same room
  const endlessStart = applyStaticStartBattle(roomDoc, {
    actorClientId: 'pc_rematch_leader',
    battleId: 'pb_endless_2',
    catalog: BALL_CATALOG,
    mode: 'endless',
    rng: () => 0,
  });
  assert.equal(endlessStart.ok, true);
  assert.equal(endlessStart.nextDoc.status, 'in_battle');
  assert.equal(endlessStart.nextDoc.battle.isEndless, true);
  assert.equal(endlessStart.nextDoc.battle.wave, 1);
  assert.equal(endlessStart.nextDoc.eventSeq, roomDoc.eventSeq + 1);
});

test('party mode supports cloned balls, Red+Yellow synergy, iron spikes, shield, axe, and frost freeze', () => {
  const battle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          ownedBalls: ['yellow_laser_ball', 'red_laser_ball__clone', 'shield_ball', 'iron_ball'],
          ballCounts: { yellow_laser_ball: 1, red_laser_ball__clone: 1, shield_ball: 1, iron_ball: 1 },
          equippedBalls: ['yellow_laser_ball', 'red_laser_ball__clone', 'shield_ball', 'iron_ball'],
        },
      ],
    },
    BALL_CATALOG,
    'pb_new_balls',
    () => 0
  );

  // Yellow Laser gets 1.5x HP and ATK when Red Laser (even cloned) is on the team
  const yellow = battle.playerTeam[0];
  assert.equal(yellow.yellowSynergyActive, true);
  assert.equal(yellow.maxHp, 35.25);
  assert.equal(yellow.atk, 4.35);
  assert.equal(battle.playerTeam[1].ballId, 'red_laser_ball__clone');
  assert.equal(battle.playerTeam[1].isCloned, true);

  // Iron Ball fires 8 spikes on turn 3 in party simulation
  const ironBattle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          equippedBalls: ['iron_ball', 'frost_ball'],
        },
      ],
    },
    BALL_CATALOG,
    'pb_iron_frost',
    () => 0
  );
  ironBattle.enemyTeam[0].maxHp = 300;
  ironBattle.enemyTeam[0].hp = 300;
  ironBattle.enemyTeam[0].atk = 0;
  ironBattle.enemyTeam[1].maxHp = 300;
  ironBattle.enemyTeam[1].hp = 300;
  ironBattle.enemyTeam[1].atk = 0;

  let sawSpikes = false;
  for (let i = 0; i < 3; i++) {
    const res = simulatePartyCombatRound(ironBattle, {
      typingMultiplier: 1,
      hadMistake: false,
      actorName: 'A',
      rng: () => 0.99,
    });
    if (res.events.some((ev) => ev.type === 'iron_spikes')) {
      sawSpikes = true;
    }
  }
  assert.equal(sawSpikes, true);

  // Frost Ball builds chill and freezes on 4th hit
  const frostBattle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          equippedBalls: ['frost_ball'],
        },
      ],
    },
    BALL_CATALOG,
    'pb_frost',
    () => 0
  );
  frostBattle.enemyTeam[0].maxHp = 300;
  frostBattle.enemyTeam[0].hp = 300;
  frostBattle.enemyTeam[0].atk = 1;

  for (let i = 0; i < 3; i++) {
    simulatePartyCombatRound(frostBattle, {
      typingMultiplier: 1,
      hadMistake: false,
      actorName: 'A',
      rng: () => 0.99,
    });
  }
  assert.equal(frostBattle.enemyTeam[0].chillGauge, 0.75);

  const fourth = simulatePartyCombatRound(frostBattle, {
    typingMultiplier: 1,
    hadMistake: false,
    actorName: 'A',
    rng: () => 0.99,
  });
  assert.equal(
    fourth.events.some((ev) => ev.type === 'attack_hit' && ev.chillRes?.frozeTriggered === true),
    true
  );
  // Enemy was frozen immediately on its turn in round 4 (skipped turn 1 of 2)
  assert.equal(
    fourth.events.some((ev) => ev.type === 'attack_hit' && !ev.isPlayerAttacker),
    false
  );
  assert.equal(frostBattle.enemyTeam[0].frostFreezeTurns, 1);

  // Round 5: enemy skips turn 2 of 2; chill remains 0 while frozen
  const fifth = simulatePartyCombatRound(frostBattle, {
    typingMultiplier: 1,
    hadMistake: false,
    actorName: 'A',
    rng: () => 0.99,
  });
  assert.equal(
    fifth.events.some((ev) => ev.type === 'attack_hit' && !ev.isPlayerAttacker),
    false
  );
  assert.equal(frostBattle.enemyTeam[0].frostFreezeTurns, 0);
  assert.equal(frostBattle.enemyTeam[0].chillGauge, 0);

  // sanitizeBallLevels caps at 40 keys and prioritizes equipped cloned/original IDs
  const manyLevels = {};
  for (const id of Object.keys(BALL_CATALOG)) {
    manyLevels[id] = 3;
    manyLevels[`${id}__clone`] = 5;
  }
  const sanitizedLevels = sanitizeBallLevels(manyLevels, BALL_CATALOG, ['iron_ball__clone']);
  assert.ok(Object.keys(sanitizedLevels).length <= 40);
  assert.equal(sanitizedLevels.iron_ball__clone, 5);
});

test('normalizePartyInviteDoc and filterInvitableOnlineUsers handle invites and exclude self/members/duplicates', () => {
  const invite = normalizePartyInviteDoc('inv_abc', {
    roomId: 'room_123',
    roomName: '  テスト部屋  ',
    inviterVisitorId: 'vis_host',
    inviterName: 'ホスト',
    targetVisitorId: 'vis_guest',
    targetName: 'ゲスト',
    status: 'pending',
    createdAt: { seconds: 1700000000, nanoseconds: 0 },
  });
  assert.equal(invite.inviteId, 'inv_abc');
  assert.equal(invite.roomId, 'room_123');
  assert.equal(invite.roomName, 'テスト部屋');
  assert.equal(invite.inviteScope, PARTY_INVITE_SCOPE);
  assert.equal(invite.createdAtMs, 1700000000000);

  const onlineUsers = [
    { visitorId: 'vis_host', username: 'ホスト' },
    { visitorId: 'vis_member2', username: 'メンバー2' },
    { visitorId: 'vis_guest1', username: 'ゲスト1' },
    { visitorId: 'vis_guest1', username: 'ゲスト1重複' },
    { visitorId: 'vis_guest2', username: 'ゲスト2' },
  ];
  const roomMembers = [
    { memberId: 'm1', visitorId: 'vis_host' },
    { memberId: 'm2', visitorId: 'vis_member2' },
  ];
  const filtered = filterInvitableOnlineUsers(onlineUsers, roomMembers, 'vis_host');
  assert.deepEqual(
    filtered.map((u) => u.visitorId),
    ['vis_guest1', 'vis_guest2']
  );
});

test('party mode maps mythic rarity to legend VS pool and forwards Blizzard Ball charge/storm actionMode', () => {
  const mythicRarity = getPartyHighestRarity(
    [
      {
        memberId: 'm_mythic',
        highestRarity: 'mythic',
        equippedBalls: ['christmas_tree_ball'],
      },
    ],
    BALL_CATALOG
  );
  assert.equal(mythicRarity, 'legend');
  const enemyPicks = buildPartyEnemyTeamBalls(3, mythicRarity, BALL_CATALOG, () => 0.5);
  assert.equal(enemyPicks.every((b) => b.rarity === 'legend' && !b.excludeFromVs), true);

  let roomDoc = createStaticPartyRoomDoc({
    roomId: 'room_blizzard_test',
    roomName: 'ブリザードテスト',
    leaderMember: buildStaticPartyMemberRecord(
      {
        clientId: 'pc_bliz',
        memberId: 'pc_bliz',
        username: 'ブリザード使い',
        equippedBalls: ['blizzard_ball'],
        ownedBalls: ['blizzard_ball', 'iron_ball', 'frost_ball', 'yellow_laser_ball', 'present_elf_ball', 'blizzard_ball'],
      },
      BALL_CATALOG
    ),
  });
  const startRes = applyStaticStartBattle(roomDoc, {
    actorClientId: 'pc_bliz',
    battleId: 'pb_bliz_1',
    catalog: BALL_CATALOG,
    rng: () => 0.5,
  });
  assert.equal(startRes.ok, true);
  roomDoc = startRes.nextDoc;
  roomDoc.battle.enemyTeam.forEach((e) => {
    e.maxHp = 200;
    e.hp = 200;
    e.atk = 0;
  });

  // Charge 4 turns
  for (let i = 1; i <= 4; i++) {
    const wordRes = applyStaticBattleWord(roomDoc, {
      clientId: 'pc_bliz',
      battleId: roomDoc.battle.battleId,
      roundIndex: roomDoc.battle.roundIndex,
      typingMultiplier: 1,
      hadMistake: false,
      actionMode: 'charge',
      rng: () => 0.5,
    });
    assert.equal(wordRes.ok, true);
    roomDoc = wordRes.nextDoc;
    assert.equal(roomDoc.battle.playerTeam[0].blizzardCharge, i);
  }

  // Next word auto-triggers Blizzard Storm and resets charge to 0
  const stormRes = applyStaticBattleWord(roomDoc, {
    clientId: 'pc_bliz',
    battleId: roomDoc.battle.battleId,
    roundIndex: roomDoc.battle.roundIndex,
    typingMultiplier: 1,
    hadMistake: false,
    actionMode: 'attack',
    rng: () => 0.5,
  });
  assert.equal(stormRes.ok, true);
  assert.equal(stormRes.nextDoc.battle.playerTeam[0].blizzardCharge, 0);
  assert.equal(
    stormRes.nextDoc.lastEvent.events.some((ev) => ev.type === 'blizzard_storm'),
    true
  );
});

test('party chat helpers sanitize/truncate messages, cap history, and Party Endless allows Wave 10/20/30/40 starts', () => {
  assert.equal(sanitizePartyChatMessage('   '), '');
  assert.equal(sanitizePartyChatMessage('  こんにちは\n世界  '), 'こんにちは世界');
  assert.equal(sanitizePartyChatMessage('a'.repeat(120)).length, PARTY_CHAT_MAX_LENGTH);

  let history = [];
  for (let i = 0; i < 60; i++) {
    history = appendPartyChatMessage(history, { msgId: `m_${i}`, text: `msg ${i}` });
  }
  assert.equal(history.length, PARTY_CHAT_HISTORY_LIMIT);
  assert.equal(history[0].msgId, 'm_10');
  assert.equal(history[history.length - 1].msgId, 'm_59');
  // Deduplicates existing msgId
  const deduped = appendPartyChatMessage(history, { msgId: 'm_59', text: 'dup' });
  assert.equal(deduped.length, PARTY_CHAT_HISTORY_LIMIT);

  assert.deepEqual(PARTY_ENDLESS_START_WAVES, [1, 10, 20, 30, 40]);
  assert.equal(isPartyEndlessWaveUnlocked(1, 0), true);
  assert.equal(isPartyEndlessWaveUnlocked(40, 39), false);
  assert.equal(isPartyEndlessWaveUnlocked(40, 40), true);

  const leader = buildStaticPartyMemberRecord(
    { clientId: 'pc_w40', memberId: 'pc_w40', username: 'W40', equippedBalls: ['sponge_ball'] },
    BALL_CATALOG
  );
  const roomDoc = createStaticPartyRoomDoc({
    roomId: 'room_w40',
    roomName: 'W40テスト',
    leaderMember: leader,
  });
  const startW40 = applyStaticStartBattle(roomDoc, {
    actorClientId: 'pc_w40',
    battleId: 'pb_w40',
    catalog: BALL_CATALOG,
    mode: 'endless',
    wave: 40,
    rng: () => 0.5,
  });
  assert.equal(startW40.ok, true);
  assert.equal(startW40.battle.isEndless, true);
  assert.equal(startW40.battle.wave, 40);
});

test('party combat executes Santa bench support, Present Ball pending reward recording, and Titan Present debuffs + clear on death', () => {
  // 1) Santa bench heals/buffs/stuns every 4 rounds
  const santaBattle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          equippedBalls: ['sponge_ball', 'santa_ball'],
        },
      ],
    },
    BALL_CATALOG,
    'pb_santa',
    () => 0
  );
  santaBattle.enemyTeam[0].maxHp = 200;
  santaBattle.enemyTeam[0].hp = 200;
  santaBattle.enemyTeam[0].atk = 0.5;

  let sawSantaSupport = false;
  for (let i = 0; i < 4; i++) {
    const res = simulatePartyCombatRound(santaBattle, {
      typingMultiplier: 1,
      hadMistake: false,
      actorName: 'A',
      rng: () => 0.1,
    });
    if (res.events.some((e) => e.type === 'santa_bench_support')) {
      sawSantaSupport = true;
    }
  }
  assert.equal(sawSantaSupport, true);

  // 2) Present Ball records pendingPresentRewards on death
  const presentBattle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          equippedBalls: ['present_ball', 'sponge_ball'],
        },
      ],
    },
    BALL_CATALOG,
    'pb_present',
    () => 0
  );
  presentBattle.playerTeam[0].hp = 1;
  presentBattle.enemyTeam[0].maxHp = 100;
  presentBattle.enemyTeam[0].hp = 100;
  presentBattle.enemyTeam[0].atk = 5;
  const pRound = simulatePartyCombatRound(presentBattle, {
    typingMultiplier: 1,
    hadMistake: false,
    actorName: 'A',
    rng: () => 0.1,
  });
  assert.equal(pRound.events.some((e) => e.type === 'present_ball_death'), true);
  assert.equal(presentBattle.pendingPresentRewards.length, 1);

  // 3) Upgraded Titan Present Ball applies debuff on turn 2 and clears all debuffs when defeated
  const titanBattle = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'A',
          equippedBalls: ['upgraded_titan_present_ball', 'sponge_ball'],
        },
      ],
    },
    BALL_CATALOG,
    'pb_titan_present',
    () => 0
  );
  titanBattle.enemyTeam[0].maxHp = 500;
  titanBattle.enemyTeam[0].hp = 500;
  titanBattle.enemyTeam[0].atk = 0;

  simulatePartyCombatRound(titanBattle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.1 });
  const r2 = simulatePartyCombatRound(titanBattle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.1 });
  const titanHit = r2.events.find((e) => e.type === 'attack_hit' && e.isTitanPresentBox);
  assert.ok(titanHit);
  assert.ok(
    titanBattle.enemyTeam[0].titanAtkDebuffPct > 0 ||
      titanBattle.enemyTeam[0].titanVulnPct > 0 ||
      titanBattle.enemyTeam[0].titanMissChancePct > 0
  );

  // Enemy kills Titan Present -> debuffs clear immediately
  titanBattle.playerTeam[0].hp = 1;
  titanBattle.enemyTeam[0].atk = 50;
  const r3 = simulatePartyCombatRound(titanBattle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.1 });
  assert.equal(r3.events.some((e) => e.type === 'titan_present_debuffs_cleared'), true);
  assert.equal(titanBattle.enemyTeam[0].titanAtkDebuffPct, 0);
  assert.equal(titanBattle.enemyTeam[0].titanVulnPct, 0);
  assert.equal(titanBattle.enemyTeam[0].titanMissChancePct, 0);
});

test('party front-player-only typing transfers activeTypingMemberId when front member balls fall', () => {
  const m1 = buildStaticPartyMemberRecord(
    { clientId: 'pc_m1', memberId: 'pc_m1', username: 'Aさん', equippedBalls: ['sponge_ball'] },
    BALL_CATALOG
  );
  const m2 = buildStaticPartyMemberRecord(
    { clientId: 'pc_m2', memberId: 'pc_m2', username: 'Bさん', equippedBalls: ['rubber_ball'] },
    BALL_CATALOG
  );
  let roomDoc = createStaticPartyRoomDoc({
    roomId: 'room_front_owner',
    roomName: '先頭交代テスト',
    leaderMember: m1,
  });
  roomDoc = applyStaticJoinPartyRoom(roomDoc, m2).nextDoc;
  roomDoc = applyStaticStartBattle(roomDoc, {
    actorClientId: 'pc_m1',
    battleId: 'pb_front_handoff',
    catalog: BALL_CATALOG,
    rng: () => 0,
  }).nextDoc;

  assert.equal(roomDoc.battle.activeTypingMemberId, 'pc_m1');
  assert.equal(roomDoc.battle.activeTypingMemberName, 'Aさん');

  // Make Aさん's ball die on enemy counterattack while Bさん survives
  roomDoc.battle.playerTeam[0].hp = 1;
  roomDoc.battle.playerTeam[0].revived = true;
  roomDoc.battle.enemyTeam[0].maxHp = 200;
  roomDoc.battle.enemyTeam[0].hp = 200;
  roomDoc.battle.enemyTeam[0].atk = 50;

  const r1 = applyStaticBattleWord(roomDoc, {
    clientId: 'pc_m1',
    battleId: 'pb_front_handoff',
    roundIndex: 0,
    typingMultiplier: 1,
    hadMistake: false,
    rng: () => 0.99,
  });
  assert.equal(r1.ok, true);
  roomDoc = r1.nextDoc;
  assert.equal(roomDoc.battle.playerTeam[0].dead, true);
  assert.equal(roomDoc.battle.activeTypingMemberId, 'pc_m2');
  assert.equal(roomDoc.battle.activeTypingMemberName, 'Bさん');

  // Now Aさん is blocked and Bさん can type
  const blockedM1 = applyStaticBattleWord(roomDoc, {
    clientId: 'pc_m1',
    battleId: 'pb_front_handoff',
    roundIndex: roomDoc.battle.roundIndex,
    typingMultiplier: 1,
  });
  assert.equal(blockedM1.ok, false);
  assert.equal(blockedM1.status, 403);

  const allowedM2 = applyStaticBattleWord(roomDoc, {
    clientId: 'pc_m2',
    battleId: 'pb_front_handoff',
    roundIndex: roomDoc.battle.roundIndex,
    typingMultiplier: 1,
    rng: () => 0.99,
  });
  assert.equal(allowedM2.ok, true);
});
