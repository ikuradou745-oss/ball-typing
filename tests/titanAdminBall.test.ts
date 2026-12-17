import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BALL_CATALOG,
  FLOWER_UNIT_SVG,
  WOOD_WALL_SVG,
  getVsCatalogBallsByRarity,
  resolveBallSpec,
  toClonedBallId,
} from '../assets/ballImages.js';
import {
  applyDamageWithShield,
  applyHealToUnit,
  computeScaledStatsForLevel,
  decodeInfinityToken,
  encodeInfinityToken,
  formatAtkDisplay,
  formatStat,
  getAttackMultiHitCount,
  getEffectiveUnitAtk,
  resolveParryOnDefender,
  roundStat,
  shouldTriggerFirstAttackAoe,
} from '../lib/ballCombatHelpers.js';
import { parseAdminCommandScript } from '../lib/adminCommandHelpers.js';
import {
  deserializeBattleState,
  pickVsEnemyBallForUnit,
  serializeBattleState,
} from '../lib/ballProgressHelpers.js';
import { buildEndlessEnemySpecs } from '../lib/endlessHelpers.js';
import {
  applyPartyBattleSelfDestruct,
  applyStaticBattleSelfDestruct,
  createPartyBattleState,
  rehydrateBattleInfinityStats,
  simulatePartyCombatRound,
  stripUndefinedDeep,
} from '../lib/partyHelpers.js';

const ADMIN_BALL_ID = 'upgraded_banhammer_titan_admin_ball';
const ADMIN_BALL_NAME = 'バンハンマーをアップグレードしたタイタンアドミンボール';

test('Titan Admin Ball catalog definition & admin-only VS/Endless exclusions', () => {
  const spec = BALL_CATALOG[ADMIN_BALL_ID];
  assert.ok(spec, 'upgraded_banhammer_titan_admin_ball must exist in BALL_CATALOG');
  assert.equal(spec.name, ADMIN_BALL_NAME);
  assert.equal(spec.rarity, 'unique');
  assert.equal(spec.hp, Infinity);
  assert.equal(spec.atk, Infinity);
  assert.equal(spec.adminOnly, true);
  assert.equal(spec.excludeFromVs, true);
  assert.ok(spec.svg.includes('<svg'));

  // Never in VS pools (unique/legend/fallback)
  for (const r of ['common', 'uncommon', 'rare', 'super_rare', 'legend', 'mythic', 'unique']) {
    const vsPool = getVsCatalogBallsByRarity(r);
    assert.equal(
      vsPool.some((b) => b.id === ADMIN_BALL_ID),
      false,
      `Must be excluded from VS rarity pool: ${r}`
    );
  }

  // pickVsEnemyBallForUnit never selects Titan Admin Ball even when player fights with it
  const profileWithAdmin = {
    ownedBalls: [ADMIN_BALL_ID, 'sponge_ball'],
    ballCounts: { [ADMIN_BALL_ID]: 1, sponge_ball: 1 },
  };
  for (let i = 0; i < 15; i += 1) {
    const picked = pickVsEnemyBallForUnit(
      { rarity: 'unique', ballId: ADMIN_BALL_ID },
      profileWithAdmin,
      BALL_CATALOG,
      { rng: () => i / 15 }
    );
    assert.ok(picked);
    assert.notEqual(picked.id, ADMIN_BALL_ID);
  }

  // Never appears in Endless enemy specs across high waves
  for (const w of [1, 10, 25, 45, 50, 100]) {
    const waveSpecs = buildEndlessEnemySpecs(w, BALL_CATALOG, { partySize: 4, rng: () => 0.5 });
    assert.equal(
      waveSpecs.some((b) => b.id === ADMIN_BALL_ID),
      false,
      `Must not spawn in endless wave ${w}`
    );
  }
});

test('/giveball command parses バンハンマーをアップグレードしたタイタンアドミンボール correctly', () => {
  const parsed = parseAdminCommandScript(
    `/start true\n/tag add ope\n/giveball @m ${ADMIN_BALL_NAME}`,
    BALL_CATALOG
  );
  assert.equal(parsed.ok, true);
  assert.equal(parsed.commands.some((c) => c.type === 'giveball' && c.ballId === ADMIN_BALL_ID && c.ballName === ADMIN_BALL_NAME), true);
});

test('Infinity stats, formatting, Lv.50 2-hit scaling, and combat math never turn into NaN', () => {
  assert.equal(formatStat(Infinity), '∞');
  assert.equal(formatStat('Infinity'), '∞');
  assert.equal(roundStat(Infinity), Infinity);
  assert.equal(decodeInfinityToken('Infinity', 0), Infinity);
  assert.equal(encodeInfinityToken(Infinity), 'Infinity');

  const lv1 = computeScaledStatsForLevel(Infinity, Infinity, 1);
  assert.equal(lv1.hp, Infinity);
  assert.equal(lv1.atk, Infinity);

  const lv50 = computeScaledStatsForLevel(Infinity, Infinity, 50);
  assert.equal(lv50.hp, Infinity);
  assert.equal(lv50.atk, Infinity);

  assert.equal(getAttackMultiHitCount({ ballId: ADMIN_BALL_ID, level: 1 }), 1);
  assert.equal(getAttackMultiHitCount({ ballId: ADMIN_BALL_ID, level: 49 }), 1);
  assert.equal(getAttackMultiHitCount({ ballId: ADMIN_BALL_ID, level: 50 }), 2);
  assert.equal(getAttackMultiHitCount({ ballId: toClonedBallId(ADMIN_BALL_ID), level: 50 }), 2);

  assert.equal(formatAtkDisplay(Infinity, { ballId: ADMIN_BALL_ID, level: 1 }), '∞');
  assert.equal(formatAtkDisplay(Infinity, { ballId: ADMIN_BALL_ID, level: 50 }), '∞×2');

  // Infinity attacker hits finite defender (with and without shield) -> finite kills cleanly
  const finiteUnit = { uid: 'f1', hp: 50, maxHp: 50, shieldHp: 20, dead: false };
  const infHitRes = applyDamageWithShield(finiteUnit, Infinity);
  assert.equal(infHitRes.died, true);
  assert.equal(finiteUnit.dead, true);
  assert.equal(finiteUnit.hp, 0);
  assert.equal(finiteUnit.shieldHp, 0);
  assert.equal(infHitRes.totalDamage, Infinity);

  // Finite attacker hits Infinity defender -> Infinity unit remains Infinity HP (no NaN)
  const infDefender = { uid: 'inf1', ballId: ADMIN_BALL_ID, hp: Infinity, maxHp: Infinity, shieldHp: 0, dead: false };
  const scratchRes = applyDamageWithShield(infDefender, 9999);
  assert.equal(scratchRes.died, false);
  assert.equal(infDefender.hp, Infinity);
  assert.equal(infDefender.dead, false);

  // Infinity attacker hits Infinity defender -> defeats it cleanly without Infinity - Infinity = NaN
  const infVsInf = applyDamageWithShield(infDefender, Infinity);
  assert.equal(infVsInf.died, true);
  assert.equal(infDefender.hp, 0);
  assert.equal(infDefender.dead, true);

  // Healing an Infinity unit keeps HP at Infinity (returns 0 delta)
  const healUnit = { uid: 'inf2', hp: Infinity, maxHp: Infinity, dead: false };
  const healedDelta = applyHealToUnit(healUnit, 10);
  assert.equal(healedDelta, 0);
  assert.equal(healUnit.hp, Infinity);

  // Effective ATK stays Infinity
  const effAtk = getEffectiveUnitAtk({ ballId: ADMIN_BALL_ID, atk: Infinity, atkDebuffTurns: 1, atkMultiplier: 0.75 });
  assert.equal(effAtk, Infinity);

  // Reflected parry of Infinity damage does not produce NaN
  const parryOut = resolveParryOnDefender(
    { parryCounter: 3, parryTurns: 1, atk: 5, dead: false },
    Infinity,
    { isPhysical: true, isPiercing: false }
  );
  assert.equal(parryOut.parried, true);
  assert.equal(parryOut.reflectedDamage, Infinity);
});

test('Serialization & Firestore wire encoding preserve Infinity & usedFirstAoeAttack', () => {
  const adminSpec = resolveBallSpec(toClonedBallId(ADMIN_BALL_ID), BALL_CATALOG)!;
  const serialized = serializeBattleState({
    mode: 'vs',
    wave: 1,
    enemyRarity: 'unique',
    playerTeam: [
      {
        uid: 'p_0',
        ballId: adminSpec.id,
        isCloned: true,
        name: adminSpec.name,
        rarity: 'unique',
        level: 50,
        maxHp: Infinity,
        hp: Infinity,
        atk: Infinity,
        multiHitCount: 2,
        usedFirstAoeAttack: false,
        dead: false,
      },
    ],
    enemyTeam: [
      {
        uid: 'e_0',
        ballId: 'sponge_ball',
        name: 'スポンジボール',
        rarity: 'common',
        level: 1,
        maxHp: 5,
        hp: 5,
        atk: 1,
        dead: false,
      },
    ],
    currentWord: { kana: 'りんご', romaji: 'ringo' },
    typedIndex: 2,
  });

  const restoredWrapper = deserializeBattleState(
    JSON.parse(JSON.stringify(serialized)),
    BALL_CATALOG,
    WOOD_WALL_SVG,
    'sponge_ball',
    () => ({ kana: 'あか', romaji: 'aka' }),
    FLOWER_UNIT_SVG
  )!;
  assert.ok(restoredWrapper && restoredWrapper.battleState);
  const restored = restoredWrapper.battleState;
  assert.equal(restored.playerTeam[0].hp, Infinity);
  assert.equal(restored.playerTeam[0].maxHp, Infinity);
  assert.equal(restored.playerTeam[0].atk, Infinity);
  assert.equal(restored.playerTeam[0].multiHitCount, 2);
  assert.equal(restored.playerTeam[0].usedFirstAoeAttack, false);

  // Party wire helpers: stripUndefinedDeep encodes Infinity -> 'Infinity' and rehydrateBattleInfinityStats decodes back
  const encoded = stripUndefinedDeep({
    hp: Infinity,
    nested: { maxHp: Infinity, atk: Infinity, dmg: Infinity, count: 3, bad: NaN },
  });
  assert.equal(encoded.hp, 'Infinity');
  assert.equal(encoded.nested.atk, 'Infinity');
  assert.equal(encoded.nested.bad, 0);

  const rehydrated = rehydrateBattleInfinityStats(JSON.parse(JSON.stringify(encoded)));
  assert.equal(rehydrated.hp, Infinity);
  assert.equal(rehydrated.nested.atk, Infinity);
  assert.equal(rehydrated.nested.count, 3);
});

test('Party simulation: first attack is AoE hitting all enemies, subsequent attack single target, Lv.50 hits twice', () => {
  const room = {
    members: [
      {
        memberId: 'm1',
        username: 'AdminHost',
        equippedBalls: [ADMIN_BALL_ID, 'sponge_ball'],
        ballLevels: { [ADMIN_BALL_ID]: 50, sponge_ball: 1 },
      },
    ],
  };
  const battle = createPartyBattleState(room, BALL_CATALOG, 'pb_titan_aoe', () => 0);
  // Make sure player front is Lv.50 Titan Admin Ball and there are 3 living enemies
  assert.equal(battle.playerTeam[0].hp, Infinity);
  assert.equal(battle.playerTeam[0].atk, Infinity);
  assert.equal(battle.playerTeam[0].multiHitCount, 2);
  assert.equal(shouldTriggerFirstAttackAoe(battle.playerTeam[0]), true);

  battle.enemyTeam = [
    { ...battle.enemyTeam[0], uid: 'e_0', ballId: 'rock_ball', hp: 5, maxHp: 5, atk: 1, dead: false },
    { ...battle.enemyTeam[0], uid: 'e_1', ballId: 'sponge_ball', hp: 10, maxHp: 10, atk: 1, dead: false, revived: false },
    { ...battle.enemyTeam[0], uid: 'e_2', ballId: 'paper_ball', hp: 8, maxHp: 8, atk: 1, dead: false },
  ];

  const roundRes = simulatePartyCombatRound(battle, {
    typingMultiplier: 1,
    hadMistake: false,
    rng: () => 0.99,
  });

  // First attack AoE triggered 2 waves because Lv.50:
  // Shot 1 kills e_0, e_1 (revives once at 5 HP), and e_2.
  // Shot 2 kills revived e_1! All 3 enemies are dead.
  const aoeEvents = roundRes.events.filter((ev) => ev.type === 'titan_admin_first_aoe');
  assert.equal(aoeEvents.length, 2);
  assert.equal(battle.playerTeam[0].usedFirstAoeAttack, true);
  assert.equal(shouldTriggerFirstAttackAoe(battle.playerTeam[0]), false);
  assert.equal(battle.enemyTeam.every((u) => u.dead), true);
  assert.equal(roundRes.finished, true);
  assert.equal(roundRes.winner, 'player');

  // Also test subsequent 2nd attack when enemies survive/spawn after 1st turn -> single-target (not AoE)
  const battle2 = createPartyBattleState(
    {
      members: [
        {
          memberId: 'm1',
          username: 'AdminHost',
          equippedBalls: [ADMIN_BALL_ID],
          ballLevels: { [ADMIN_BALL_ID]: 1 },
        },
      ],
    },
    BALL_CATALOG,
    'pb_titan_2nd',
    () => 0
  );
  battle2.playerTeam[0].usedFirstAoeAttack = true;
  battle2.enemyTeam = [
    { ...battle2.enemyTeam[0], uid: 'e_0', ballId: 'rock_ball', hp: 5, maxHp: 5, atk: 1, dead: false },
    { ...battle2.enemyTeam[0], uid: 'e_1', ballId: 'paper_ball', hp: 5, maxHp: 5, atk: 1, dead: false },
  ];
  const r2 = simulatePartyCombatRound(battle2, { typingMultiplier: 1, hadMistake: false, rng: () => 0.99 });
  assert.equal(r2.events.some((e) => e.type === 'titan_admin_first_aoe'), false);
  assert.equal(battle2.enemyTeam[0].dead, true);
  assert.equal(battle2.enemyTeam[1].dead, false);
});

test('Party self-destruct defeats Titan Admin front unit cleanly and falls back or ends battle', () => {
  const room = {
    roomId: 'room_sd',
    members: [
      {
        memberId: 'm1',
        username: 'AdminHost',
        equippedBalls: [ADMIN_BALL_ID, 'sponge_ball'],
      },
    ],
    activeBattle: null as any,
  };
  const battle = createPartyBattleState(room, BALL_CATALOG, 'pb_sd', () => 0);
  room.activeBattle = battle;

  // First self-destruct sacrifices Titan Admin Ball, leaves backup sponge_ball alive
  const sd1 = applyPartyBattleSelfDestruct(battle);
  assert.equal(sd1.ok, true);
  assert.equal(sd1.ended, false);
  assert.equal(battle.playerTeam[0].dead, true);
  assert.equal(battle.playerTeam[0].hp, 0);
  assert.equal(battle.playerTeam[1].dead, false);

  // Attempting self-destruct when front unit is sponge_ball should be rejected
  const sdInvalid = applyPartyBattleSelfDestruct(battle);
  assert.equal(sdInvalid.ok, false);

  // Static Firestore transaction helper: single Titan Admin Ball self-destructs -> ends battle as enemy win
  const soloAdminBattle = createPartyBattleState(
    {
      roomId: 'room_sd2',
      members: [{ memberId: 'm1', username: 'SoloAdmin', equippedBalls: [ADMIN_BALL_ID] }],
    },
    BALL_CATALOG,
    'pb_sd2',
    () => 0
  );
  const rawDoc = stripUndefinedDeep({
    roomId: 'room_sd2',
    status: 'in_battle',
    members: [{ memberId: 'm1', username: 'SoloAdmin', equippedBalls: [ADMIN_BALL_ID] }],
    battle: soloAdminBattle,
  });
  const staticRes = applyStaticBattleSelfDestruct(rawDoc, {
    clientId: 'm1',
    battleId: 'pb_sd2',
    roundIndex: 0,
  });
  assert.equal(staticRes.ok, true);
  assert.equal(staticRes.ended, true);
  assert.equal(staticRes.winner, 'enemy');
  assert.equal(staticRes.nextDoc.status, 'waiting');
});
