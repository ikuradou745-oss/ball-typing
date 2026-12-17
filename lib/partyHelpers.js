import {
  BALL_CATALOG,
  RARITY_ORDER,
  getBaseBallId,
  getCatalogBallsByRarity,
  resolveBallSpec,
} from '../assets/ballImages.js';
import {
  AXE_BUFF_MULTIPLIER,
  BLIZZARD_AOE_MULTIPLIER,
  BLIZZARD_CHARGE_MAX,
  BLIZZARD_FREEZE_TURNS,
  MAGICIAN_SPELLS,
  PRESENT_ATK_BUFF_MULTIPLIER,
  addOrStackPresentBehindTree,
  advanceTreeBallGrowth,
  applyDamageWithShield,
  applyFrostChillOnHit,
  applyHealToUnit,
  applyIcicleAttackDebuffs,
  applyOneShotMistake,
  applyOneShotPerfect,
  applyPresentColorSkillToTarget,
  applyPurpleLaserPoison,
  applySantaDeathMaxHpBoost,
  applySnowSpongeFreeze,
  applySwallowToUnit,
  applyTitanPresentDebuff,
  checkAndActivateMiniRaidBossParry,
  clearTitanPresentDebuffsBySource,
  clearTreeGrowthOnDefeat,
  computeBandageAllyHeal,
  computeBandageSelfHeal,
  computeIronSpikeStrikes,
  computeScaledStatsForLevel,
  computeSnowBallRecoilDamage,
  computeSnowSpongeReviveHp,
  computeSpearDeathStrike,
  computeTitanSpongeReviveHp,
  consumeIncomingParryTurnAfterAttack,
  consumePresentAtkBuff,
  createMiniRaidMinionUnitsData,
  decodeInfinityToken,
  doesFrontAbilitySkipAttack,
  encodeInfinityToken,
  findFrontAttacker,
  findFrontTarget,
  findFrontTwoTargets,
  getAttackMultiHitCount,
  getEffectiveIncomingDamageMultiplier,
  getNextMagicianSpell,
  hasRedLaserSynergyInTeam,
  pickRandomPresentColor,
  processStartOfTurnStatuses,
  resolveAxeBuffOnTurn,
  resolveEnemyTargetRarity,
  resolveParryOnDefender,
  resolvePresentBoxGift,
  resolveSantaBenchTurn,
  resolveShieldGainOnTurn,
  rollPresentBallDeathReward,
  roundStat,
  shouldTriggerChristmasLaser,
  shouldTriggerChristmasRaidBossAoe,
  shouldTriggerChristmasTreePresent,
  shouldTriggerFireBallAll,
  shouldTriggerFireBallSingle,
  shouldTriggerFirstAttackAoe,
  shouldTriggerIcicleAttack,
  shouldTriggerIronSpikes,
  shouldTriggerMagicianSpell,
  shouldTriggerMiniRaidBossAoe,
  shouldTriggerMinionPiercingLaser,
  shouldTriggerPresentBox,
  shouldTriggerPresentColorSkill,
  shouldTriggerSnowSpongeFreeze,
  shouldTriggerTitanEat,
  shouldTriggerTitanPresentDebuff,
  shouldTriggerYellowLaserStun,
  syncPresentStackAfterDamage,
  tickEatenUnitsInTeam,
  wasFrontUnitAtDefeat,
} from './ballCombatHelpers.js';
import {
  LEGEND_EVERY_MATCH_OWNED_THRESHOLD,
  countOwnedBallsByRarity,
  getHighestOwnedRarity,
} from './ballProgressHelpers.js';
import { getAttackFxSpec, getStartOfTurnStatusFxList } from './battleFxHelpers.js';
import { buildEndlessEnemySpecs, getEndlessWaveConfig } from './endlessHelpers.js';
import { TYPING_WORDS } from './typingComboHelpers.js';

export const PARTY_MAX_MEMBERS = 4;
export const PARTY_ROOM_NAME_MAX = 24;
export const PARTY_LOBBY_SCOPE = 'public_party';
export const PARTY_BANNED_LIMIT = 50;

export function sanitizePartyRoomName(rawName, leaderName = 'プレイヤー') {
  const clean = (typeof rawName === 'string' ? rawName.trim() : '')
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, PARTY_ROOM_NAME_MAX);
  if (clean) return clean;
  const fallbackLeader = (typeof leaderName === 'string' ? leaderName.trim() : '') || 'プレイヤー';
  return `${fallbackLeader}の部屋`.slice(0, PARTY_ROOM_NAME_MAX);
}

export function sanitizeEquippedBalls(rawEquipped, catalog, fallbackId = 'sponge_ball') {
  const validFallback = resolveBallSpec(fallbackId, catalog) ? fallbackId : Object.keys(catalog)[0];
  if (!Array.isArray(rawEquipped)) {
    return [validFallback];
  }
  const counts = {};
  const list = [];
  for (const id of rawEquipped) {
    if (typeof id !== 'string' || !resolveBallSpec(id, catalog)) continue;
    counts[id] = (counts[id] || 0) + 1;
    if (counts[id] > 2) continue;
    list.push(id);
    if (list.length >= 4) break;
  }
  return list.length > 0 ? list : [validFallback];
}

export function sanitizeBallLevels(rawBallLevels, catalog = BALL_CATALOG, equippedBalls = []) {
  const out = {};
  if (!rawBallLevels || typeof rawBallLevels !== 'object') return out;
  const priorityIds = Array.isArray(equippedBalls) ? equippedBalls : [];
  for (const id of priorityIds) {
    if (typeof id !== 'string' || !catalog || !resolveBallSpec(id, catalog)) continue;
    if (rawBallLevels[id] === undefined) continue;
    const lv = Math.max(1, Math.min(50, Math.floor(Number(rawBallLevels[id]) || 1)));
    out[id] = lv;
    if (Object.keys(out).length >= 40) return out;
  }
  for (const [id, rawLv] of Object.entries(rawBallLevels)) {
    if (out[id] !== undefined) continue;
    if (!catalog || !resolveBallSpec(id, catalog)) continue;
    const lv = Math.max(1, Math.min(50, Math.floor(Number(rawLv) || 1)));
    out[id] = lv;
    if (Object.keys(out).length >= 40) break;
  }
  return out;
}

export function resolveMemberHighestRarity(member, catalog) {
  const hasExplicitInventory = Array.isArray(member?.ownedBalls);
  const safeOwned = hasExplicitInventory
    ? member.ownedBalls.filter((id) => Boolean(resolveBallSpec(id, catalog)))
    : [];
  const safeEquipped = sanitizeEquippedBalls(member?.equippedBalls, catalog);
  const mergedOwned = Array.from(new Set([...safeOwned, ...safeEquipped]));
  const counts = countOwnedBallsByRarity(mergedOwned, member?.ballCounts || {}, catalog);
  const legendCount = counts.legend || 0;
  let highest = getHighestOwnedRarity(counts);

  let highestTier = RARITY_ORDER.indexOf(highest);
  for (const id of mergedOwned) {
    const ball = resolveBallSpec(id, catalog);
    if (ball) {
      const normalizedRarity =
        ball.rarity === 'unique' || ball.rarity === 'mythic'
          ? (ball.displaySlotRarity || 'legend')
          : ball.rarity;
      const t = RARITY_ORDER.indexOf(normalizedRarity);
      if (t > highestTier) {
        highestTier = t;
        highest = normalizedRarity;
      }
    }
  }
  if (typeof member?.highestRarity === 'string') {
    const mapped =
      member.highestRarity === 'unique' || member.highestRarity === 'mythic'
        ? 'legend'
        : member.highestRarity;
    const t = RARITY_ORDER.indexOf(mapped);
    if (t > highestTier) {
      highestTier = t;
      highest = mapped;
    }
  }
  // Legend enemies do NOT appear every match until owning >= 6 Legend balls.
  if (hasExplicitInventory && highest === 'legend' && legendCount < LEGEND_EVERY_MATCH_OWNED_THRESHOLD) {
    return 'super_rare';
  }
  return highest;
}

export function getPartyHighestRarity(members, catalog) {
  let maxTier = 0;
  for (const member of Array.isArray(members) ? members : []) {
    const memberHighest = resolveMemberHighestRarity(member, catalog);
    const tier = RARITY_ORDER.indexOf(memberHighest);
    if (tier > maxTier) {
      maxTier = tier;
    }
  }
  const allBalls = catalog && typeof catalog === 'object' ? Object.values(catalog) : [];
  for (let tier = maxTier; tier >= 0; tier -= 1) {
    const rarity = RARITY_ORDER[tier];
    const hasVsEligible = allBalls.some(
      (b) => b && b.rarity === rarity && b.rarity !== 'unique' && b.rarity !== 'mythic' && !b.excludeFromVs
    );
    if (hasVsEligible) {
      return rarity;
    }
  }
  return 'common';
}

export function buildPartyEnemyTeamBalls(playerTeamLength, partyHighestRarity, catalog, rng = Math.random) {
  const count = Math.max(1, Math.floor(Number(playerTeamLength) || 1));
  const allBalls = catalog && typeof catalog === 'object' ? Object.values(catalog) : [];
  const vsPoolForRarity = (rarity) =>
    rarity && rarity !== 'unique' && rarity !== 'mythic'
      ? allBalls.filter(
          (b) => b && b.rarity === rarity && b.rarity !== 'unique' && b.rarity !== 'mythic' && !b.excludeFromVs
        )
      : [];

  let pool = vsPoolForRarity(partyHighestRarity);
  if (pool.length === 0) {
    const startTier = Math.max(0, RARITY_ORDER.indexOf(partyHighestRarity));
    for (let t = startTier; t >= 0; t -= 1) {
      const candidate = vsPoolForRarity(RARITY_ORDER[t]);
      if (candidate.length > 0) {
        pool = candidate;
        break;
      }
    }
  }
  if (pool.length === 0) {
    pool = allBalls.filter((b) => b && b.rarity !== 'unique' && b.rarity !== 'mythic' && !b.excludeFromVs);
  }
  const picked = [];
  for (let i = 0; i < count; i += 1) {
    const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
    picked.push(pool[idx]);
  }
  return picked;
}

export function pickRandomPartyWord(prevRomaji = null, rng = Math.random) {
  const candidates = prevRomaji
    ? TYPING_WORDS.filter((w) => w.romaji !== prevRomaji)
    : TYPING_WORDS;
  const list = candidates.length > 0 ? candidates : TYPING_WORDS;
  const idx = Math.min(list.length - 1, Math.max(0, Math.floor(rng() * list.length)));
  return { kana: list[idx].kana, romaji: list[idx].romaji };
}

/**
 * Groups units into visual rows ordered bottom-to-top (row 0 = bottom).
 * - In party player team mode: each member gets their own row ordered by join order
 *   (index 0 Leader at bottom, index 1 2nd from bottom, etc.), wrapping chunks of 4 upwards if > 4.
 * - Otherwise (enemy team or solo with 5+ units): chunks of 4 from bottom upwards.
 */
export function groupUnitsIntoRows(units, { isPartyPlayerTeam = false } = {}) {
  if (!Array.isArray(units) || units.length === 0) return [];

  if (isPartyPlayerTeam) {
    const ownerBuckets = [];
    const byOwnerKey = new Map();
    for (const unit of units) {
      if (!unit) continue;
      const ownerIdx = Number.isFinite(unit.ownerOrderIndex) ? unit.ownerOrderIndex : 0;
      const key = `${ownerIdx}:${unit.ownerMemberId || ''}`;
      if (!byOwnerKey.has(key)) {
        const bucket = {
          ownerOrderIndex: ownerIdx,
          ownerName: unit.ownerName || 'プレイヤー',
          isLeaderOwner: ownerIdx === 0 || Boolean(unit.isLeaderOwner),
          units: [],
        };
        byOwnerKey.set(key, bucket);
        ownerBuckets.push(bucket);
      }
      byOwnerKey.get(key).units.push(unit);
    }
    ownerBuckets.sort((a, b) => a.ownerOrderIndex - b.ownerOrderIndex);

    const rows = [];
    for (const bucket of ownerBuckets) {
      for (let i = 0; i < bucket.units.length; i += 4) {
        rows.push({
          ownerOrderIndex: bucket.ownerOrderIndex,
          ownerName: i === 0 ? bucket.ownerName : `${bucket.ownerName} (増援)`,
          isLeaderOwner: bucket.isLeaderOwner,
          units: bucket.units.slice(i, i + 4),
        });
      }
    }
    return rows;
  }

  if (units.length <= 4) {
    return [{ ownerName: null, isLeaderOwner: false, units: [...units] }];
  }

  const rows = [];
  for (let i = 0; i < units.length; i += 4) {
    rows.push({
      ownerName: null,
      isLeaderOwner: false,
      units: units.slice(i, i + 4),
    });
  }
  return rows;
}

export function findPartyTypingOwnerUnit(playerTeam) {
  return findFrontAttacker(playerTeam);
}

export function createBattleUnitData(ball, uid, ownerMeta = null) {
  const level = Math.max(1, Math.min(50, Math.floor(Number(ball.level) || 1)));
  const maxHp = roundStat(decodeInfinityToken(ball.maxHp ?? ball.hp, 1) || 1);
  const hp = roundStat(decodeInfinityToken(ball.hp ?? maxHp, maxHp));
  const baseAtk = roundStat(decodeInfinityToken(ball.baseAtk ?? ball.atk, 0));
  const atk = roundStat(decodeInfinityToken(ball.atk ?? baseAtk, baseAtk));
  return {
    uid,
    ballId: ball.id,
    isCloned: Boolean(ball.isCloned),
    name: ball.name,
    rarity: ball.rarity,
    level,
    maxHp,
    hp,
    baseAtk,
    atk,
    multiHitCount: getAttackMultiHitCount({ ...ball, level }),
    usedFirstAoeAttack: false,
    sizeScale: Number(ball.sizeScale) || 1,
    weaponType: typeof ball.weaponType === 'string' ? ball.weaponType : '',
    attributes: Array.isArray(ball.attributes) ? [...ball.attributes] : [],
    piercing: Boolean(ball.piercing),
    isPhysical: ball.isPhysical !== false,
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: false,
    isMinion: Boolean(ball.isMinion),
    spawnedMinions: Boolean(ball.spawnedMinions),
    miniBossParryUsed: Boolean(ball.miniBossParryUsed),
    parryTurns: Math.max(0, Number(ball.parryTurns) || 0),
    parryJustActivated: Boolean(ball.parryJustActivated),
    isPresentStack: false,
    presentQueue: [],
    presentFrontTurnCounter: 0,
    spawnedByUid: '',
    blizzardCharge: 0,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    shieldHp: roundStat(Math.max(0, Number(ball.shieldHp) || 0)),
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    presentAtkBuff: false,
    presentMaxHpBoosted: false,
    chillGauge: 0,
    frostFreezeTurns: 0,
    yellowSynergyActive: Boolean(ball.yellowSynergyActive),
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    titanAtkDebuffPct: 0,
    titanVulnPct: 0,
    titanMissChancePct: 0,
    titanDebuffSources: {},
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    clockTick: 0,
    poisonStacks: 0,
    poisonHalfAtk: 0,
    oneShotPerfectCount: 0,
    dead: false,
    ...(ownerMeta
      ? {
          ownerMemberId: ownerMeta.memberId,
          ownerName: ownerMeta.username,
          ownerOrderIndex: ownerMeta.orderIndex,
          isLeaderOwner: ownerMeta.orderIndex === 0,
        }
      : {}),
  };
}

function createPartyWoodWallUnit(summonerUnit) {
  const wallHp = roundStat(summonerUnit.maxHp / 2);
  return {
    uid: `${summonerUnit.uid}_wall`,
    ballId: 'wood_wall',
    isCloned: false,
    name: '木の壁',
    rarity: summonerUnit.rarity,
    level: summonerUnit.level,
    maxHp: wallHp,
    hp: wallHp,
    baseAtk: 0,
    atk: 0,
    multiHitCount: 1,
    weaponType: '',
    attributes: [],
    piercing: false,
    isPhysical: false,
    revived: false,
    exploded: false,
    summonedWall: true,
    spearTriggered: false,
    isWall: true,
    isFlower: false,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    shieldHp: 0,
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    presentAtkBuff: false,
    presentMaxHpBoosted: false,
    chillGauge: 0,
    frostFreezeTurns: 0,
    yellowSynergyActive: false,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    oneShotPerfectCount: 0,
    dead: false,
    ...(summonerUnit.ownerMemberId
      ? {
          ownerMemberId: summonerUnit.ownerMemberId,
          ownerName: summonerUnit.ownerName,
          ownerOrderIndex: summonerUnit.ownerOrderIndex,
          isLeaderOwner: summonerUnit.isLeaderOwner,
        }
      : {}),
  };
}

function createPartyFlowerUnit(summonerUnit) {
  return {
    uid: `${summonerUnit.uid}_flower`,
    ballId: 'flower',
    isCloned: false,
    name: '花',
    rarity: summonerUnit.rarity,
    level: summonerUnit.level,
    maxHp: 10,
    hp: 10,
    baseAtk: 1,
    atk: 1,
    multiHitCount: 1,
    weaponType: '',
    attributes: [],
    piercing: false,
    isPhysical: true,
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: true,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    shieldHp: 0,
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    presentAtkBuff: false,
    presentMaxHpBoosted: false,
    chillGauge: 0,
    frostFreezeTurns: 0,
    yellowSynergyActive: false,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    oneShotPerfectCount: 0,
    dead: false,
    ...(summonerUnit.ownerMemberId
      ? {
          ownerMemberId: summonerUnit.ownerMemberId,
          ownerName: summonerUnit.ownerName,
          ownerOrderIndex: summonerUnit.ownerOrderIndex,
          isLeaderOwner: summonerUnit.isLeaderOwner,
        }
      : {}),
  };
}

function applyYellowLaserSynergyToTeam(team) {
  if (!Array.isArray(team) || !hasRedLaserSynergyInTeam(team)) return;
  for (const unit of team) {
    if (!unit || unit.isWall || unit.isFlower || unit.isPresentStack) continue;
    if (getBaseBallId(unit.ballId) === 'yellow_laser_ball' && !unit.yellowSynergyActive) {
      unit.maxHp = roundStat(unit.maxHp * 1.5);
      unit.hp = unit.maxHp;
      unit.baseAtk = roundStat((unit.baseAtk || unit.atk) * 1.5);
      unit.atk = unit.baseAtk;
      unit.yellowSynergyActive = true;
    }
  }
}

function buildFreshPlayerRosterUnits(roster, catalog) {
  const units = (Array.isArray(roster) ? roster : []).map((entry, idx) => {
    const baseBall =
      resolveBallSpec(entry.ballId, catalog) ||
      resolveBallSpec('sponge_ball', catalog) ||
      Object.values(catalog)[0];
    const scaled = computeScaledStatsForLevel(baseBall.hp, baseBall.atk, entry.level || 1);
    return createBattleUnitData(
      {
        ...baseBall,
        level: scaled.level,
        hp: scaled.hp,
        maxHp: scaled.hp,
        atk: scaled.atk,
        baseAtk: scaled.atk,
      },
      entry.uid || `pp_${idx}`,
      entry.ownerMeta || null
    );
  });
  applyYellowLaserSynergyToTeam(units);
  return units;
}

export function createPartyBattleState(room, catalog, battleId, rng = Math.random, options = {}) {
  const members = Array.isArray(room?.members) ? room.members : [];
  const isEndless = options?.mode === 'endless';
  const wave = isEndless ? Math.max(1, Math.floor(Number(options?.wave) || 1)) : 1;
  const partyMemberCount = Math.max(1, members.length);

  const initialPlayerRoster = [];
  members.forEach((member, memberIdx) => {
    const equipped = sanitizeEquippedBalls(member.equippedBalls, catalog);
    const memberLevels = member.ballLevels && typeof member.ballLevels === 'object' ? member.ballLevels : {};
    equipped.forEach((ballId, ballSlotIdx) => {
      const lv = Math.max(1, Math.min(50, Math.floor(Number(memberLevels[ballId]) || 1)));
      initialPlayerRoster.push({
        uid: `pp_${memberIdx}_${ballSlotIdx}`,
        ballId,
        level: lv,
        ownerMeta: {
          memberId: member.memberId,
          username: member.username,
          orderIndex: memberIdx,
        },
      });
    });
  });

  const playerTeam = buildFreshPlayerRosterUnits(initialPlayerRoster, catalog);

  let enemyRarity;
  let enemyTeam;
  if (isEndless) {
    const waveConf = getEndlessWaveConfig(wave, catalog);
    enemyRarity = waveConf.rarity;
    const specs = buildEndlessEnemySpecs(wave, catalog, { partySize: partyMemberCount, rng });
    enemyTeam = specs.map((spec, idx) => createBattleUnitData(spec, `pe_w${wave}_${idx}`, null));
  } else {
    enemyRarity = getPartyHighestRarity(members, catalog);
    if (enemyRarity === 'super_rare') {
      const maxSuperRareOwned = members.reduce((maxVal, m) => {
        if (!Array.isArray(m?.ownedBalls)) return maxVal;
        const c = countOwnedBallsByRarity(m.ownedBalls, m.ballCounts || {}, catalog);
        return Math.max(maxVal, c.super_rare || 0);
      }, 0);
      const hasLegendPool = getCatalogBallsByRarity('legend').some((b) => !b.excludeFromVs);
      const upgradeRes = resolveEnemyTargetRarity('super_rare', maxSuperRareOwned, hasLegendPool, rng());
      if (upgradeRes.upgraded) {
        enemyRarity = 'legend';
      }
    }
    const enemyBalls = buildPartyEnemyTeamBalls(playerTeam.length, enemyRarity, catalog, rng);
    enemyTeam = enemyBalls.map((ball, idx) => {
      const refPlayer = playerTeam[idx] || playerTeam[idx % Math.max(1, playerTeam.length)];
      const matchLevel = refPlayer ? refPlayer.level : 1;
      const scaled = computeScaledStatsForLevel(ball.hp, ball.atk, matchLevel);
      return createBattleUnitData(
        {
          ...ball,
          level: scaled.level,
          hp: scaled.hp,
          maxHp: scaled.hp,
          atk: scaled.atk,
          baseAtk: scaled.atk,
        },
        `pe_${idx}`,
        null
      );
    });
    applyYellowLaserSynergyToTeam(enemyTeam);
  }

  const firstTypingOwner = findFrontAttacker(playerTeam);

  return {
    battleId,
    isParty: true,
    isEndless,
    wave,
    partyMemberCount,
    initialPlayerRoster: isEndless ? initialPlayerRoster : [],
    status: 'active',
    roundIndex: 0,
    turn: 'player',
    activeTypingMemberId: firstTypingOwner?.ownerMemberId || '',
    activeTypingMemberName: firstTypingOwner?.ownerName || '',
    enemyRarity,
    playerTeam,
    enemyTeam,
    currentWord: pickRandomPartyWord(null, rng),
    wordsCompleted: 0,
    perfectWordsCount: 0,
    maxMultiplierReached: 1,
    pendingPresentRewards: [],
    winner: null,
    abortedReason: null,
    leftMemberName: null,
  };
}

function handlePartyUnitDefeat(unit, opposingTeam, ownTeam, events, battle = null, rng = Math.random) {
  if (!unit || !unit.dead) return;
  const wasEatenBeforeDeath = Number(unit.eatenTurns) > 0;
  unit.isHardened = false;
  unit.shieldHp = 0;
  unit.atkBuffTurns = 0;
  unit.atkBuffMultiplier = 1;
  unit.chillGauge = 0;
  unit.frostFreezeTurns = 0;
  unit.atkDebuffTurns = 0;
  unit.atkMultiplier = 1;
  unit.missDebuffTurns = 0;
  unit.titanAtkDebuffPct = 0;
  unit.titanVulnPct = 0;
  unit.titanMissChancePct = 0;
  unit.titanDebuffSources = {};
  unit.burnTurns = 0;
  unit.iceTurns = 0;
  unit.stunTurns = 0;
  unit.eatenTurns = 0;
  unit.eatenByUid = '';
  unit.eatenDigestDmg = 0;
  unit.clockTick = 0;
  unit.poisonStacks = 0;
  unit.poisonHalfAtk = 0;
  unit.parryTurns = 0;
  unit.parryJustActivated = false;

  if (unit.isPresentStack) {
    syncPresentStackAfterDamage(unit);
  }
  if (unit.isWall || unit.isPresentStack) return;

  const baseId = getBaseBallId(unit.ballId);
  const prevGrowthStage = unit.growthStage;
  if (clearTreeGrowthOnDefeat(unit)) {
    events.push({
      type: 'tree_clear',
      unitUid: unit.uid,
      prevGrowthStage,
    });
  }

  if (baseId === 'upgraded_titan_present_ball') {
    const clearedDebuffs = clearTitanPresentDebuffsBySource(unit.uid, opposingTeam);
    if (clearedDebuffs.length > 0) {
      events.push({
        type: 'titan_present_debuffs_cleared',
        sourceUid: unit.uid,
        clearedUnits: clearedDebuffs.map((c) => ({
          unitUid: c.unitUid,
          titanAtkDebuffPct: c.titanAtkDebuffPct,
          titanVulnPct: c.titanVulnPct,
          titanMissChancePct: c.titanMissChancePct,
        })),
      });
    }
  }

  if (baseId === 'sponge_ball' && !unit.revived) {
    unit.revived = true;
    unit.dead = false;
    unit.hp = roundStat(unit.maxHp / 2);
    events.push({
      type: 'sponge_revive',
      unitUid: unit.uid,
      hp: unit.hp,
      maxHp: unit.maxHp,
    });
    return;
  }

  if (baseId === 'snow_sponge_ball' && !unit.revived) {
    unit.revived = true;
    unit.dead = false;
    unit.hp = computeSnowSpongeReviveHp(unit.maxHp);
    events.push({
      type: 'snow_sponge_revive',
      unitUid: unit.uid,
      hp: unit.hp,
      maxHp: unit.maxHp,
    });
    return;
  }

  if (baseId === 'titan_sponge_ball' && !unit.revived) {
    unit.revived = true;
    unit.dead = false;
    unit.hp = computeTitanSpongeReviveHp(unit.maxHp);
    events.push({
      type: 'titan_sponge_revive',
      unitUid: unit.uid,
      hp: unit.hp,
      maxHp: unit.maxHp,
    });
    return;
  }

  if (baseId === 'santa_ball' && wasFrontUnitAtDefeat(unit, ownTeam, wasEatenBeforeDeath)) {
    const santaRes = applySantaDeathMaxHpBoost(unit, ownTeam, { wasEaten: wasEatenBeforeDeath });
    if (santaRes.triggered) {
      events.push({
        type: 'santa_death_hp_boost',
        unitUid: unit.uid,
        updatedAllies: santaRes.updatedAllies,
      });
    }
  }

  if (baseId === 'present_ball') {
    const isPlayerUnit = Boolean(battle && ownTeam === battle.playerTeam);
    const reward = rollPresentBallDeathReward(rng);
    if (isPlayerUnit && battle) {
      if (!Array.isArray(battle.pendingPresentRewards)) {
        battle.pendingPresentRewards = [];
      }
      battle.pendingPresentRewards.push(reward);
    }
    events.push({
      type: 'present_ball_death',
      unitUid: unit.uid,
      isPlayerUnit,
      reward,
    });
  }

  if (baseId === 'christmas_mini_raid_boss' && !unit.spawnedMinions) {
    unit.spawnedMinions = true;
    const minions = createMiniRaidMinionUnitsData(unit);
    const unitIdx = ownTeam.indexOf(unit);
    ownTeam.splice(unitIdx >= 0 ? unitIdx + 1 : ownTeam.length, 0, ...minions);
    events.push({
      type: 'mini_boss_minions_spawn',
      parentUid: unit.uid,
      minions: minions.map((m) => structuredClone(m)),
    });
    return;
  }

  if (baseId === 'wood_ball' && !unit.summonedWall) {
    unit.summonedWall = true;
    const wallUnit = createPartyWoodWallUnit(unit);
    const unitIdx = ownTeam.indexOf(unit);
    ownTeam.splice(unitIdx >= 0 ? unitIdx + 1 : 0, 0, wallUnit);
    events.push({
      type: 'wood_wall_summon',
      summonerUid: unit.uid,
      wallUnit: structuredClone(wallUnit),
    });
    return;
  }

  if (baseId === 'spear_ball' && !unit.spearTriggered) {
    const strikes = computeSpearDeathStrike(unit, opposingTeam);
    if (strikes.length > 0) {
      const defeatedTargets = [];
      const strikeEvents = [];
      for (const strike of strikes) {
        const target = strike.target;
        const dmgRes = applyDamageWithShield(target, strike.damage);
        if (dmgRes.died) {
          defeatedTargets.push(target);
        }
        strikeEvents.push({
          targetUid: target.uid,
          damage: dmgRes.totalDamage,
          hpDamage: dmgRes.hpDamage,
          shieldAbsorbed: dmgRes.shieldAbsorbed,
          remainingShield: dmgRes.remainingShield,
          wasHalved: strike.wasHalved,
          targetHp: target.hp,
          targetDead: target.dead,
          poppedPresentColors: dmgRes.poppedPresentColors || [],
          ...(target.isPresentStack
            ? {
                targetPresentQueue: [...target.presentQueue],
                targetAtk: target.atk,
                targetPresentFrontTurnCounter: target.presentFrontTurnCounter,
              }
            : {}),
        });
      }
      events.push({
        type: 'spear_death_strike',
        unitUid: unit.uid,
        strikes: strikeEvents,
      });
      for (const deadTarget of defeatedTargets) {
        handlePartyUnitDefeat(deadTarget, ownTeam, opposingTeam, events, battle, rng);
      }
      return;
    }
  }

  if (baseId === 'plastic_ball' && !unit.exploded) {
    unit.exploded = true;
    const blastTarget = findFrontTarget(opposingTeam);
    if (blastTarget) {
      let boomDmg = unit.atk * 3 * getEffectiveIncomingDamageMultiplier(blastTarget);
      if (blastTarget.isHardened) {
        boomDmg *= 0.5;
      }
      boomDmg = roundStat(boomDmg);
      const parryCheck = resolveParryOnDefender(blastTarget, boomDmg, {
        isPhysical: false,
        isPiercing: false,
      });
      const blastRes = applyDamageWithShield(blastTarget, boomDmg);
      events.push({
        type: 'plastic_explosion',
        unitUid: unit.uid,
        targetUid: blastTarget.uid,
        damage: blastRes.totalDamage,
        hpDamage: blastRes.hpDamage,
        shieldAbsorbed: blastRes.shieldAbsorbed,
        remainingShield: blastRes.remainingShield,
        targetHp: blastTarget.hp,
        targetDead: blastTarget.dead,
        bypassedParry: Boolean(parryCheck.bypassedByPierce && !blastTarget.dead),
        poppedPresentColors: blastRes.poppedPresentColors || [],
        ...(blastTarget.isPresentStack
          ? {
              targetPresentQueue: [...blastTarget.presentQueue],
              targetAtk: blastTarget.atk,
              targetPresentFrontTurnCounter: blastTarget.presentFrontTurnCounter,
            }
          : {}),
      });
      if (blastTarget.dead) {
        handlePartyUnitDefeat(blastTarget, ownTeam, opposingTeam, events, battle, rng);
      }
    }
  }
}

function runPartyBenchBandageHealing(team, activeFrontUnit, events) {
  const benchBandages = team.filter(
    (u) => !u.dead && getBaseBallId(u.ballId) === 'bandage_ball' && (!activeFrontUnit || u.uid !== activeFrontUnit.uid)
  );
  for (const bandageUnit of benchBandages) {
    bandageUnit.benchTurnCounter += 1;
    if (bandageUnit.benchTurnCounter % 6 !== 0) continue;

    const livingAllies = team.filter((u) => !u.dead && !u.isWall && u.uid !== bandageUnit.uid);
    if (livingAllies.length === 0) continue;

    const healedAllies = [];
    for (const ally of livingAllies) {
      const healAmt = computeBandageAllyHeal(ally.maxHp);
      const actual = applyHealToUnit(ally, healAmt);
      if (actual > 0) {
        healedAllies.push({ uid: ally.uid, healed: actual, hp: ally.hp });
      }
    }
    events.push({
      type: 'bench_bandage_heal',
      bandageUid: bandageUnit.uid,
      healedAllies,
    });
  }
}

function runPartyBenchSantaSupport(team, opposingTeam, activeFrontUnit, isPlayerTeam, events, rng = Math.random) {
  const benchSantas = team.filter(
    (u) => !u.dead && getBaseBallId(u.ballId) === 'santa_ball' && (!activeFrontUnit || u.uid !== activeFrontUnit.uid)
  );
  for (const santaUnit of benchSantas) {
    const res = resolveSantaBenchTurn(santaUnit, team, opposingTeam, rng);
    if (!res.triggered) continue;
    events.push({
      type: 'santa_bench_support',
      santaUid: santaUnit.uid,
      isPlayerTeam,
      effect: res.effect,
      targetTeam: res.targetTeam,
      targetUid: res.targetUid,
      label: res.label,
      healed: res.healed || 0,
      hp: res.hp ?? null,
      atkBuffTurns: res.atkBuffTurns || 0,
      atkBuffMultiplier: res.atkBuffMultiplier || 1,
      stunTurns: res.stunTurns || 0,
    });
  }
}

function executePartyUnitTurn(
  attacker,
  ownTeam,
  defenderTeam,
  isPlayerAttacker,
  typingMultiplier,
  events,
  rng,
  { actionMode = 'attack', battle = null } = {}
) {
  attacker.isHardened = false;

  if (
    (attacker.burnTurns || 0) > 0 ||
    (attacker.poisonStacks || 0) > 0 ||
    (attacker.iceTurns || 0) > 0 ||
    (attacker.frostFreezeTurns || 0) > 0 ||
    (attacker.stunTurns || 0) > 0
  ) {
    const statusOutcome = processStartOfTurnStatuses(attacker, rng());
    const statusFxList = getStartOfTurnStatusFxList(statusOutcome);
    if (statusOutcome.burnDamage > 0 || statusOutcome.poisonDamage > 0 || statusOutcome.iceDamage > 0 || statusOutcome.incapacitated) {
      events.push({
        type: 'status_tick',
        unitUid: attacker.uid,
        statusOutcome,
        statusFxList,
        hp: attacker.hp,
        shieldHp: attacker.shieldHp || 0,
        frostFreezeTurns: attacker.frostFreezeTurns || 0,
        dead: attacker.dead,
      });
    }
    if (statusOutcome.died) {
      handlePartyUnitDefeat(attacker, defenderTeam, ownTeam, events, battle, rng);
      if (attacker.dead) return;
    }
    if (statusOutcome.incapacitated) {
      return;
    }
  }

  attacker.turnCounter += 1;
  const baseId = getBaseBallId(attacker.ballId);

  if (baseId === 'fire_ball') {
    if (shouldTriggerFireBallAll(attacker)) {
      const livingEnemies = defenderTeam.filter((u) => !u.dead);
      if (livingEnemies.length > 0) {
        for (const enemy of livingEnemies) {
          enemy.burnTurns = Math.max(Number(enemy.burnTurns) || 0, 2);
        }
        events.push({
          type: 'fire_ball_all_burn',
          attackerUid: attacker.uid,
          targetUids: livingEnemies.map((u) => u.uid),
          turns: 2,
        });
      }
    } else if (shouldTriggerFireBallSingle(attacker)) {
      const target = findFrontTarget(defenderTeam);
      if (target && !target.dead) {
        target.burnTurns = Math.max(Number(target.burnTurns) || 0, 2);
        events.push({
          type: 'fire_ball_single_burn',
          attackerUid: attacker.uid,
          targetUid: target.uid,
          turns: 2,
        });
      }
    }
  }

  if (baseId === 'stone_ball' && attacker.turnCounter % 3 === 0) {
    attacker.isHardened = true;
    events.push({ type: 'stone_harden', unitUid: attacker.uid });
    if (doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) return;
  }

  if (baseId === 'laser_ball' && attacker.turnCounter % 3 === 0) {
    attacker.laserCharged = true;
    events.push({ type: 'laser_charge', unitUid: attacker.uid, variant: 'blue' });
    if (doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) return;
  }

  if (baseId === 'red_laser_ball' && doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) {
    events.push({
      type: 'red_laser_charge',
      unitUid: attacker.uid,
      cycleStep: attacker.turnCounter % 3,
    });
    return;
  }

  if (
    baseId === 'christmas_raid_laser_ball' &&
    doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)
  ) {
    events.push({
      type: 'christmas_raid_laser_charge',
      unitUid: attacker.uid,
      turnCounter: attacker.turnCounter,
    });
    return;
  }

  if (baseId === 'bandage_ball' && attacker.turnCounter % 4 === 0) {
    const selfHeal = computeBandageSelfHeal(attacker.maxHp);
    const actualSelfHeal = applyHealToUnit(attacker, selfHeal);
    events.push({
      type: 'bandage_self_heal',
      unitUid: attacker.uid,
      healed: actualSelfHeal,
      hp: attacker.hp,
    });
  }

  if (baseId === 'shield_ball') {
    const shieldRes = resolveShieldGainOnTurn(attacker);
    if (shieldRes.gained) {
      events.push({
        type: 'shield_gain',
        unitUid: attacker.uid,
        amount: shieldRes.amount,
        shieldHp: shieldRes.shieldHp,
      });
    }
  }

  if (baseId === 'axe_ball') {
    const axeRes = resolveAxeBuffOnTurn(attacker);
    if (axeRes.applied) {
      events.push({
        type: 'axe_buff',
        unitUid: attacker.uid,
        multiplier: axeRes.multiplier,
        turns: axeRes.turns,
      });
    }
  }

  if (shouldTriggerSnowSpongeFreeze(attacker)) {
    const freezeTarget = findFrontTarget(defenderTeam);
    if (freezeTarget && !freezeTarget.dead) {
      const freezeRes = applySnowSpongeFreeze(freezeTarget, 1);
      events.push({
        type: 'snow_sponge_freeze',
        attackerUid: attacker.uid,
        defenderUid: freezeTarget.uid,
        turns: freezeRes.turns,
      });
    }
  }

  if (baseId === 'tree_ball' && !attacker.flowerSpawned) {
    const growth = advanceTreeBallGrowth(attacker);
    if (growth.changed) {
      if (growth.shouldSpawnFlower) {
        const flowerUnit = createPartyFlowerUnit(attacker);
        const unitIdx = ownTeam.indexOf(attacker);
        ownTeam.splice(unitIdx >= 0 ? unitIdx + 1 : ownTeam.length, 0, flowerUnit);
        events.push({
          type: 'tree_bloom',
          unitUid: attacker.uid,
          flowerUnit: structuredClone(flowerUnit),
        });
      } else {
        events.push({
          type: 'tree_grow',
          unitUid: attacker.uid,
          stage: growth.stage,
        });
      }
    }
  }

  if (shouldTriggerIronSpikes(attacker)) {
    const spikeRes = computeIronSpikeStrikes(
      attacker,
      defenderTeam,
      isPlayerAttacker ? typingMultiplier : 1
    );
    if (spikeRes.triggered) {
      events.push({
        type: 'iron_spikes',
        attackerUid: attacker.uid,
        isPlayerAttacker,
        spikeBaseDamage: spikeRes.spikeBaseDamage,
        totalSpikes: spikeRes.totalSpikes,
        targetHits: spikeRes.targetHits.map((h) => ({
          targetUid: h.targetUid,
          hitCount: h.hitCount,
          damage: h.damage,
          hpDamage: h.hpDamage,
          shieldAbsorbed: h.shieldAbsorbed,
          remainingShield: h.remainingShield,
          hp: h.hp,
          died: h.died,
          wasHalved: h.wasHalved,
          poppedPresentColors: h.poppedPresentColors || [],
          ...(h.target?.isPresentStack
            ? {
                targetPresentQueue: [...h.target.presentQueue],
                targetAtk: h.target.atk,
                targetPresentFrontTurnCounter: h.target.presentFrontTurnCounter,
              }
            : {}),
        })),
      });
      for (const hit of spikeRes.targetHits) {
        if (hit.died) {
          handlePartyUnitDefeat(hit.target, ownTeam, defenderTeam, events, battle, rng);
        }
      }
    }
  }

  if (shouldTriggerPresentBox(attacker)) {
    const giftRes = resolvePresentBoxGift(attacker, ownTeam, {
      isPlayerAttacker,
      rng,
    });
    events.push({
      type: 'present_box_gift',
      attackerUid: attacker.uid,
      isPlayerAttacker,
      giftKind: giftRes.giftKind,
      label: giftRes.label,
      shieldGain: giftRes.shieldGain,
      updatedAllies: giftRes.updatedAllies,
    });
  }

  if (shouldTriggerChristmasTreePresent(attacker)) {
    const color = pickRandomPresentColor(rng);
    const spawnRes = addOrStackPresentBehindTree(attacker, ownTeam, color);
    if (spawnRes.stackUnit) {
      events.push({
        type: 'christmas_present_spawn',
        treeUid: attacker.uid,
        stackUnit: structuredClone(spawnRes.stackUnit),
        stacked: spawnRes.stacked,
        color: spawnRes.color,
      });
    }
  }

  if (attacker.isPresentStack) {
    attacker.presentFrontTurnCounter = (Number(attacker.presentFrontTurnCounter) || 0) + 1;
    const presentSkill = shouldTriggerPresentColorSkill(attacker);
    if (presentSkill.triggered) {
      const skillTarget = findFrontTarget(defenderTeam);
      if (skillTarget && !skillTarget.dead) {
        applyPresentColorSkillToTarget(presentSkill, skillTarget);
        events.push({
          type: 'present_stack_skill',
          unitUid: attacker.uid,
          targetUid: skillTarget.uid,
          color: presentSkill.color,
          effect: presentSkill.effect,
          label: presentSkill.label,
          frontTurnCounter: attacker.presentFrontTurnCounter,
          targetBurnTurns: skillTarget.burnTurns || 0,
          targetFrostFreezeTurns: skillTarget.frostFreezeTurns || 0,
          targetStunTurns: skillTarget.stunTurns || 0,
        });
      }
    }
  }

  const initialDefender = findFrontTarget(defenderTeam);
  if (!initialDefender) return;

  if (
    baseId === 'blizzard_ball' &&
    isPlayerAttacker &&
    actionMode === 'charge' &&
    (Number(attacker.blizzardCharge) || 0) < BLIZZARD_CHARGE_MAX
  ) {
    attacker.blizzardCharge = Math.min(BLIZZARD_CHARGE_MAX, (Number(attacker.blizzardCharge) || 0) + 1);
    events.push({
      type: 'blizzard_charge',
      unitUid: attacker.uid,
      charge: attacker.blizzardCharge,
      maxCharge: BLIZZARD_CHARGE_MAX,
    });
    return;
  }

  let missedAttack = false;
  if (attacker.missDebuffTurns > 0) {
    attacker.missDebuffTurns -= 1;
    if (rng() < 0.5) missedAttack = true;
  }
  if (!missedAttack && (Number(attacker.titanMissChancePct) || 0) > 0) {
    if (rng() < Math.min(1, Number(attacker.titanMissChancePct) / 100)) {
      missedAttack = true;
    }
  }
  if (missedAttack) {
    if (attacker.atkDebuffTurns > 0) {
      attacker.atkDebuffTurns -= 1;
      if (attacker.atkDebuffTurns === 0) attacker.atkMultiplier = 1;
    }
    if ((attacker.atkBuffTurns || 0) > 0) {
      attacker.atkBuffTurns -= 1;
      if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
    }
    consumePresentAtkBuff(attacker);
    events.push({
      type: 'attack_miss',
      attackerUid: attacker.uid,
      defenderUid: initialDefender.uid,
      isPlayerAttacker,
    });
    return;
  }

  const titanAtkDebuffMult = Math.max(0.5, 1 - Math.min(0.5, Number(attacker.titanAtkDebuffPct) || 0));

  const willCastBlizzardStorm =
    baseId === 'blizzard_ball' && (Number(attacker.blizzardCharge) || 0) >= BLIZZARD_CHARGE_MAX;

  if (willCastBlizzardStorm) {
    attacker.blizzardCharge = 0;
    attacker.attacksMade += 1;
    const eatenMult = (attacker.eatenTurns || 0) > 0 ? 0.5 : 1;
    const hadAtkDebuff = attacker.atkDebuffTurns > 0;
    const turnAtkDebuffMult = hadAtkDebuff ? attacker.atkMultiplier : 1;
    const hadAtkBuff = (attacker.atkBuffTurns || 0) > 0;
    const turnAtkBuffMult = hadAtkBuff ? Number(attacker.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER : 1;
    const hadPresentAtkBuff = Boolean(attacker.presentAtkBuff);
    const turnPresentAtkMult = hadPresentAtkBuff ? PRESENT_ATK_BUFF_MULTIPLIER : 1;

    if (hadAtkDebuff) {
      attacker.atkDebuffTurns -= 1;
      if (attacker.atkDebuffTurns === 0) attacker.atkMultiplier = 1;
    }
    if (hadAtkBuff) {
      attacker.atkBuffTurns -= 1;
      if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
    }
    if (hadPresentAtkBuff) {
      consumePresentAtkBuff(attacker);
    }

    const stormFxSpec = getAttackFxSpec({
      ballId: attacker.ballId,
      isBlizzardStorm: true,
    });
    const stormTargets = findFrontTwoTargets(defenderTeam);
    const stormHits = [];
    const defeatedStormTargets = [];

    for (let tIdx = 0; tIdx < stormTargets.length; tIdx += 1) {
      const target = stormTargets[tIdx];
      let dmg =
        attacker.atk *
        (isPlayerAttacker ? typingMultiplier : 1) *
        eatenMult *
        titanAtkDebuffMult *
        turnAtkDebuffMult *
        turnAtkBuffMult *
        turnPresentAtkMult *
        BLIZZARD_AOE_MULTIPLIER *
        getEffectiveIncomingDamageMultiplier(target);
      let wasHalved = false;
      if (target.isHardened) {
        dmg *= 0.5;
        wasHalved = true;
      }
      dmg = roundStat(dmg);
      resolveParryOnDefender(target, dmg, { isPhysical: false, isPiercing: false });
      const hitDmgRes = applyDamageWithShield(target, dmg);
      let freezeApplied = false;
      if (tIdx === 0 && !hitDmgRes.died) {
        target.frostFreezeTurns = Math.max(Number(target.frostFreezeTurns) || 0, BLIZZARD_FREEZE_TURNS);
        freezeApplied = true;
      }
      if (hitDmgRes.died) {
        defeatedStormTargets.push(target);
      }
      stormHits.push({
        targetUid: target.uid,
        isFront: tIdx === 0,
        dmg: hitDmgRes.totalDamage,
        hpDamage: hitDmgRes.hpDamage,
        shieldAbsorbed: hitDmgRes.shieldAbsorbed,
        defenderShieldHp: hitDmgRes.remainingShield,
        wasHalved,
        defenderHp: target.hp,
        defenderDead: target.dead,
        freezeApplied,
        defenderFrostFreezeTurns: target.frostFreezeTurns || 0,
        poppedPresentColors: hitDmgRes.poppedPresentColors || [],
        ...(target.isPresentStack
          ? {
              defenderPresentQueue: [...target.presentQueue],
              defenderAtk: target.atk,
              defenderPresentFrontTurnCounter: target.presentFrontTurnCounter,
            }
          : {}),
      });
    }

    events.push({
      type: 'blizzard_storm',
      attackerUid: attacker.uid,
      isPlayerAttacker,
      fxSpec: stormFxSpec,
      charge: 0,
      typingMultiplier: isPlayerAttacker ? typingMultiplier : 1,
      hits: stormHits,
    });

    for (const deadTarget of defeatedStormTargets) {
      handlePartyUnitDefeat(deadTarget, ownTeam, defenderTeam, events, battle, rng);
    }
    return;
  }

  const willTriggerRaidBossAoe = shouldTriggerChristmasRaidBossAoe(attacker);
  const willTriggerMiniBossAoe = shouldTriggerMiniRaidBossAoe(attacker);
  if (willTriggerRaidBossAoe || willTriggerMiniBossAoe) {
    attacker.attacksMade += 1;
    const eatenMult = (attacker.eatenTurns || 0) > 0 ? 0.5 : 1;
    const hadAtkDebuff = attacker.atkDebuffTurns > 0;
    const turnAtkDebuffMult = hadAtkDebuff ? attacker.atkMultiplier : 1;
    const hadAtkBuff = (attacker.atkBuffTurns || 0) > 0;
    const turnAtkBuffMult = hadAtkBuff ? Number(attacker.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER : 1;
    const hadPresentAtkBuff = Boolean(attacker.presentAtkBuff);
    const turnPresentAtkMult = hadPresentAtkBuff ? PRESENT_ATK_BUFF_MULTIPLIER : 1;

    if (hadAtkDebuff) {
      attacker.atkDebuffTurns -= 1;
      if (attacker.atkDebuffTurns === 0) attacker.atkMultiplier = 1;
    }
    if (hadAtkBuff) {
      attacker.atkBuffTurns -= 1;
      if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
    }
    if (hadPresentAtkBuff) {
      consumePresentAtkBuff(attacker);
    }

    const livingTargets = defenderTeam.filter((u) => !u.dead);
    const hits = [];
    const defeatedTargets = [];
    const baseAoePower = willTriggerRaidBossAoe ? 5 : attacker.atk;

    for (const target of livingTargets) {
      if (attacker.dead) break;
      let dmg =
        baseAoePower *
        (isPlayerAttacker && !willTriggerRaidBossAoe ? typingMultiplier : 1) *
        (willTriggerRaidBossAoe
          ? 1
          : eatenMult * titanAtkDebuffMult * turnAtkDebuffMult * turnAtkBuffMult * turnPresentAtkMult) *
        getEffectiveIncomingDamageMultiplier(target);
      let wasHalved = false;
      if (target.isHardened) {
        dmg *= 0.5;
        wasHalved = true;
      }
      dmg = roundStat(dmg);

      const parryResult = resolveParryOnDefender(target, dmg, {
        isPhysical: attacker.isPhysical !== false,
        isPiercing: Boolean(attacker.piercing),
      });
      if (parryResult.parried) {
        const reflectRes = applyDamageWithShield(attacker, parryResult.reflectedDamage);
        hits.push({
          targetUid: target.uid,
          parried: true,
          reflectedDmg: reflectRes.totalDamage,
          attackerShieldHp: reflectRes.remainingShield,
          attackerHp: attacker.hp,
          attackerDead: attacker.dead,
        });
        if (attacker.dead) {
          break;
        }
        continue;
      }

      const hitRes = applyDamageWithShield(target, dmg);
      const miniParryRes = !hitRes.died ? checkAndActivateMiniRaidBossParry(target) : { activated: false };
      if (hitRes.died) {
        defeatedTargets.push(target);
      }
      hits.push({
        targetUid: target.uid,
        parried: false,
        dmg: hitRes.totalDamage,
        hpDamage: hitRes.hpDamage,
        shieldAbsorbed: hitRes.shieldAbsorbed,
        defenderShieldHp: hitRes.remainingShield,
        wasHalved,
        defenderHp: target.hp,
        defenderDead: target.dead,
        miniBossParryActivated: Boolean(miniParryRes.activated),
        poppedPresentColors: hitRes.poppedPresentColors || [],
        ...(target.isPresentStack
          ? {
              defenderPresentQueue: [...target.presentQueue],
              defenderAtk: target.atk,
              defenderPresentFrontTurnCounter: target.presentFrontTurnCounter,
            }
          : {}),
      });
    }

    events.push({
      type: 'boss_aoe_attack',
      attackerUid: attacker.uid,
      isPlayerAttacker,
      isRaidBoss: willTriggerRaidBossAoe,
      attackerDead: attacker.dead,
      hits,
    });

    if (attacker.dead) {
      handlePartyUnitDefeat(attacker, defenderTeam, ownTeam, events, battle, rng);
    }
    for (const deadTarget of defeatedTargets) {
      handlePartyUnitDefeat(deadTarget, ownTeam, defenderTeam, events, battle, rng);
    }
    return;
  }

  if (shouldTriggerFirstAttackAoe(attacker)) {
    attacker.usedFirstAoeAttack = true;
    attacker.attacksMade += 1;
    const eatenMult = (attacker.eatenTurns || 0) > 0 ? 0.5 : 1;
    const hadAtkDebuff = attacker.atkDebuffTurns > 0;
    const turnAtkDebuffMult = hadAtkDebuff ? attacker.atkMultiplier : 1;
    const hadAtkBuff = (attacker.atkBuffTurns || 0) > 0;
    const turnAtkBuffMult = hadAtkBuff ? Number(attacker.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER : 1;
    const hadPresentAtkBuff = Boolean(attacker.presentAtkBuff);
    const turnPresentAtkMult = hadPresentAtkBuff ? PRESENT_ATK_BUFF_MULTIPLIER : 1;

    if (hadAtkDebuff) {
      attacker.atkDebuffTurns -= 1;
      if (attacker.atkDebuffTurns === 0) {
        attacker.atkMultiplier = 1;
      }
    }
    if (hadAtkBuff) {
      attacker.atkBuffTurns -= 1;
      if (attacker.atkBuffTurns === 0) {
        attacker.atkBuffMultiplier = 1;
      }
    }
    if (hadPresentAtkBuff) {
      consumePresentAtkBuff(attacker);
    }

    const fxSpec = getAttackFxSpec({
      ballId: attacker.ballId,
      isBanhammerAoe: true,
    });
    const attackIsPhysical = attacker.isPhysical !== false;
    const attackIsPiercing = Boolean(attacker.piercing);
    const multiHitCount = getAttackMultiHitCount(attacker);
    const rawBaseAtk = decodeInfinityToken(attacker.atk, 0);

    for (let shotIndex = 0; shotIndex < multiHitCount; shotIndex += 1) {
      if (attacker.dead) break;
      const livingTargets = defenderTeam.filter((u) => u && !u.dead);
      if (livingTargets.length === 0) break;

      const hits = [];
      const defeatedTargets = [];
      for (const target of livingTargets) {
        if (!target || target.dead) continue;
        let dmg =
          rawBaseAtk === Infinity
            ? Infinity
            : rawBaseAtk *
              (isPlayerAttacker ? typingMultiplier : 1) *
              eatenMult *
              titanAtkDebuffMult *
              turnAtkDebuffMult *
              turnAtkBuffMult *
              turnPresentAtkMult *
              getEffectiveIncomingDamageMultiplier(target);

        let wasHalved = false;
        if (dmg !== Infinity && target.isHardened) {
          dmg *= 0.5;
          wasHalved = true;
        }
        dmg = roundStat(dmg);

        const parryResult = resolveParryOnDefender(target, dmg, {
          isPhysical: attackIsPhysical,
          isPiercing: attackIsPiercing,
        });
        if (parryResult.parried) {
          const reflectRes = applyDamageWithShield(attacker, parryResult.reflectedDamage);
          hits.push({
            targetUid: target.uid,
            parried: true,
            reflectedDmg: reflectRes.totalDamage,
            shieldAbsorbed: reflectRes.shieldAbsorbed,
            attackerShieldHp: reflectRes.remainingShield,
            attackerHp: attacker.hp,
            attackerDead: attacker.dead,
            defenderHp: target.hp,
            defenderDead: target.dead,
            defenderShieldHp: target.shieldHp || 0,
            poppedPresentColors: reflectRes.poppedPresentColors || [],
          });
          if (attacker.dead) break;
          continue;
        }

        const hitRes = applyDamageWithShield(target, dmg);
        let miniParryRes = null;
        if (!hitRes.died) {
          miniParryRes = checkAndActivateMiniRaidBossParry(target);
        } else {
          defeatedTargets.push(target);
        }
        hits.push({
          targetUid: target.uid,
          parried: false,
          dmg: hitRes.totalDamage,
          hpDamage: hitRes.hpDamage,
          shieldAbsorbed: hitRes.shieldAbsorbed,
          defenderShieldHp: hitRes.remainingShield,
          wasHalved,
          bypassedByPierce: Boolean(parryResult.bypassedByPierce),
          defenderHp: target.hp,
          defenderDead: target.dead,
          miniBossParryActivated: Boolean(miniParryRes?.activated),
          poppedPresentColors: hitRes.poppedPresentColors || [],
          ...(target.isPresentStack
            ? {
                defenderPresentQueue: [...target.presentQueue],
                defenderAtk: target.atk,
                defenderPresentFrontTurnCounter: target.presentFrontTurnCounter,
              }
            : {}),
        });
      }

      events.push({
        type: 'titan_admin_first_aoe',
        attackerUid: attacker.uid,
        isPlayerAttacker,
        shotIndex,
        totalShots: multiHitCount,
        fxSpec,
        attackerDead: attacker.dead,
        hits,
      });

      if (attacker.dead) {
        handlePartyUnitDefeat(attacker, defenderTeam, ownTeam, events, battle, rng);
        break;
      }
      for (const deadTarget of defeatedTargets) {
        handlePartyUnitDefeat(deadTarget, ownTeam, defenderTeam, events, battle, rng);
      }
    }
    return;
  }

  const willCastMagicianSpell = shouldTriggerMagicianSpell(attacker);
  let chosenSpell = null;
  if (willCastMagicianSpell) {
    const spellKey = getNextMagicianSpell(attacker);
    chosenSpell = MAGICIAN_SPELLS[spellKey] || MAGICIAN_SPELLS.fire;
    events.push({
      type: 'magician_cast',
      attackerUid: attacker.uid,
      spell: chosenSpell,
    });
  }

  const willTitanEat = shouldTriggerTitanEat(attacker);
  const isIcicleAttack = shouldTriggerIcicleAttack(attacker);
  const isTitanPresentBox = shouldTriggerTitanPresentDebuff(attacker);
  const isChristmasLaserShot = shouldTriggerChristmasLaser(attacker);
  const isMinionLaserShot = shouldTriggerMinionPiercingLaser(attacker);

  attacker.attacksMade += 1;
  const eatenMult = (attacker.eatenTurns || 0) > 0 ? 0.5 : 1;
  const hadAtkDebuff = attacker.atkDebuffTurns > 0;
  const turnAtkDebuffMult = hadAtkDebuff ? attacker.atkMultiplier : 1;
  const hadAtkBuff = (attacker.atkBuffTurns || 0) > 0;
  const turnAtkBuffMult = hadAtkBuff ? Number(attacker.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER : 1;
  const hadPresentAtkBuff = Boolean(attacker.presentAtkBuff);
  const turnPresentAtkMult = hadPresentAtkBuff ? PRESENT_ATK_BUFF_MULTIPLIER : 1;

  let isLaserShot = false;
  if (baseId === 'laser_ball' && attacker.laserCharged) {
    attacker.laserCharged = false;
    isLaserShot = true;
  }
  const laserMult = isLaserShot ? 2.5 : 1;
  const christmasLaserMult = isChristmasLaserShot ? 1.5 : 1;
  const minionLaserMult = isMinionLaserShot ? 1.2 : 1;
  const isRedLaserShot = baseId === 'red_laser_ball';
  const isYellowLaserShot = baseId === 'yellow_laser_ball';
  const isYellowThunderLaser = shouldTriggerYellowLaserStun(attacker);
  const isFrostShot = baseId === 'frost_ball';
  const isAssaultRifle = baseId === 'present_elf_ball' || attacker.weaponType === 'assault_rifle';

  let isRubberCrit = false;
  if (baseId === 'rubber_ball' && attacker.attacksMade % 2 === 0) {
    isRubberCrit = true;
  }
  const rubberMult = isRubberCrit ? 1.5 : 1;
  const spellMult = chosenSpell ? chosenSpell.atkMultiplier : 1;
  const isSuperJump = baseId === 'super_ball' && attacker.attacksMade % 3 === 0;
  const isBushAttack = baseId === 'grass_ball' && attacker.turnCounter % 4 === 0;

  if (hadAtkDebuff) {
    attacker.atkDebuffTurns -= 1;
    if (attacker.atkDebuffTurns === 0) {
      attacker.atkMultiplier = 1;
    }
  }
  if (hadAtkBuff) {
    attacker.atkBuffTurns -= 1;
    if (attacker.atkBuffTurns === 0) {
      attacker.atkBuffMultiplier = 1;
    }
  }
  if (hadPresentAtkBuff) {
    consumePresentAtkBuff(attacker);
  }

  const fxSpec = getAttackFxSpec({
    ballId: attacker.ballId,
    isLaserShot,
    isRedLaserShot,
    isYellowLaserShot,
    isYellowThunderLaser,
    isChristmasLaserShot,
    isMinionLaserShot,
    isFrostShot,
    isIcicleAttack,
    isTitanPresentBox,
    chosenSpell,
    isSuperJump,
    isTitanEat: willTitanEat,
  });

  const attackIsPhysical =
    chosenSpell || isChristmasLaserShot || isMinionLaserShot
      ? false
      : attacker.isPhysical !== false;
  const attackIsPiercing = Boolean(attacker.piercing || isMinionLaserShot);
  const multiHitCount = getAttackMultiHitCount(attacker);
  const rawAttackerAtk = decodeInfinityToken(attacker.atk, 0);

  for (let shotIndex = 0; shotIndex < multiHitCount; shotIndex += 1) {
    if (attacker.dead) break;
    const defender = findFrontTarget(defenderTeam);
    if (!defender) break;

    let dmg =
      rawAttackerAtk === Infinity
        ? Infinity
        : rawAttackerAtk *
          (isPlayerAttacker ? typingMultiplier : 1) *
          eatenMult *
          titanAtkDebuffMult *
          turnAtkDebuffMult *
          turnAtkBuffMult *
          turnPresentAtkMult *
          laserMult *
          christmasLaserMult *
          minionLaserMult *
          rubberMult *
          spellMult *
          getEffectiveIncomingDamageMultiplier(defender);

    let wasHalved = false;
    if (dmg !== Infinity && defender.isHardened) {
      dmg *= 0.5;
      wasHalved = true;
    }
    dmg = roundStat(dmg);

    const parryResult = resolveParryOnDefender(defender, dmg, {
      isPhysical: attackIsPhysical,
      isPiercing: attackIsPiercing,
    });

    if (parryResult.parried) {
      const reflectedDmg = parryResult.reflectedDamage;
      const reflectRes = applyDamageWithShield(attacker, reflectedDmg);
      events.push({
        type: 'attack_parried',
        attackerUid: attacker.uid,
        defenderUid: defender.uid,
        isPlayerAttacker,
        fxSpec,
        shotIndex,
        totalShots: multiHitCount,
        reflectedDmg: reflectRes.totalDamage,
        shieldAbsorbed: reflectRes.shieldAbsorbed,
        attackerShieldHp: reflectRes.remainingShield,
        attackerHp: attacker.hp,
        attackerDead: attacker.dead,
        poppedPresentColors: reflectRes.poppedPresentColors || [],
        ...(attacker.isPresentStack
          ? {
              attackerPresentQueue: [...attacker.presentQueue],
              attackerAtk: attacker.atk,
              attackerPresentFrontTurnCounter: attacker.presentFrontTurnCounter,
            }
          : {}),
      });
      if (attacker.dead) {
        handlePartyUnitDefeat(attacker, defenderTeam, ownTeam, events, battle, rng);
        break;
      }
      continue;
    }

    const hitDmgRes = applyDamageWithShield(defender, dmg);
    let chillRes = null;
    let titanDebuffRes = null;
    let poisonRes = null;
    let miniParryRes = null;
    if (!hitDmgRes.died) {
      if (isSuperJump) {
        defender.atkDebuffTurns = 2;
        defender.atkMultiplier = 0.75;
      }
      if (isIcicleAttack) {
        applyIcicleAttackDebuffs(defender);
      }
      if (isBushAttack) {
        defender.missDebuffTurns = 2;
      }
      if (chosenSpell) {
        if (chosenSpell.burnTurns > 0) defender.burnTurns = chosenSpell.burnTurns;
        if (chosenSpell.iceTurns > 0) defender.iceTurns = chosenSpell.iceTurns;
        if (chosenSpell.stunTurns > 0) defender.stunTurns = chosenSpell.stunTurns;
      }
      if (isYellowThunderLaser) {
        defender.stunTurns = Math.max(defender.stunTurns || 0, 1);
      }
      if (isChristmasLaserShot) {
        defender.frostFreezeTurns = Math.max(Number(defender.frostFreezeTurns) || 0, 2);
      }
      if (isFrostShot) {
        chillRes = applyFrostChillOnHit(defender);
      }
      if (isTitanPresentBox && shotIndex === 0) {
        titanDebuffRes = applyTitanPresentDebuff(attacker, defender, rng);
      }
      if (baseId === 'purple_laser_ball' && shotIndex === 0) {
        poisonRes = applyPurpleLaserPoison(attacker, defender);
      }
      miniParryRes = checkAndActivateMiniRaidBossParry(defender);
    }

    events.push({
      type: 'attack_hit',
      attackerUid: attacker.uid,
      defenderUid: defender.uid,
      isPlayerAttacker,
      fxSpec,
      shotIndex,
      totalShots: multiHitCount,
      isAssaultRifle,
      dmg: hitDmgRes.totalDamage,
      hpDamage: hitDmgRes.hpDamage,
      shieldAbsorbed: hitDmgRes.shieldAbsorbed,
      defenderShieldHp: hitDmgRes.remainingShield,
      typingMultiplier: isPlayerAttacker ? typingMultiplier : 1,
      isLaserShot,
      isChristmasLaserShot,
      isMinionLaserShot,
      miniBossParryActivated: Boolean(miniParryRes?.activated),
      isRedLaserShot,
      isYellowLaserShot,
      isYellowThunderLaser,
      isFrostShot,
      isIcicleAttack,
      isTitanPresentBox: Boolean(isTitanPresentBox && shotIndex === 0),
      titanDebuffRes,
      poisonRes,
      defenderPoisonStacks: defender.poisonStacks || 0,
      defenderPoisonHalfAtk: defender.poisonHalfAtk || 0,
      defenderTitanAtkDebuffPct: defender.titanAtkDebuffPct || 0,
      defenderTitanVulnPct: defender.titanVulnPct || 0,
      defenderTitanMissChancePct: defender.titanMissChancePct || 0,
      chillRes,
      defenderChillGauge: defender.chillGauge || 0,
      defenderFrostFreezeTurns: defender.frostFreezeTurns || 0,
      chosenSpell,
      isRubberCrit,
      isSuperJump,
      isBushAttack,
      isTitanEat: willTitanEat,
      wasHalved,
      bypassedByPierce: parryResult.bypassedByPierce,
      defenderHp: defender.hp,
      defenderDead: defender.dead,
      poppedPresentColors: hitDmgRes.poppedPresentColors || [],
      ...(defender.isPresentStack
        ? {
            defenderPresentQueue: [...defender.presentQueue],
            defenderAtk: defender.atk,
            defenderPresentFrontTurnCounter: defender.presentFrontTurnCounter,
          }
        : {}),
    });

    if (defender.dead) {
      handlePartyUnitDefeat(defender, ownTeam, defenderTeam, events, battle, rng);
    } else if (willTitanEat) {
      const swallowRes = applySwallowToUnit(defender, attacker, 2);
      if (swallowRes.applied) {
        events.push({
          type: 'titan_eat',
          attackerUid: attacker.uid,
          targetUid: defender.uid,
          turns: swallowRes.turns,
          digestDmg: swallowRes.digestDmg,
        });
      }
    }
  }

  if (baseId === 'snow_ball' && !attacker.dead) {
    const recoilDmg = computeSnowBallRecoilDamage(attacker.maxHp);
    const recoilRes = applyDamageWithShield(attacker, recoilDmg);
    events.push({
      type: 'snow_ball_recoil',
      unitUid: attacker.uid,
      damage: recoilRes.totalDamage,
      hpDamage: recoilRes.hpDamage,
      shieldAbsorbed: recoilRes.shieldAbsorbed,
      remainingShield: recoilRes.remainingShield,
      hp: attacker.hp,
      dead: attacker.dead,
    });
    if (attacker.dead) {
      handlePartyUnitDefeat(attacker, defenderTeam, ownTeam, events, battle, rng);
    }
  }
}

export function applyPartyBattleMistake(battle) {
  if (!battle || battle.status !== 'active') {
    return { triggered: false, penalty: null, ended: false };
  }
  const frontPlayer = battle.playerTeam.find((u) => !u.dead && !u.isWall);
  const penalty = applyOneShotMistake(frontPlayer);
  if (!penalty.triggered) {
    return { triggered: false, penalty, ended: false };
  }

  const events = [
    {
      type: 'oneshot_mistake',
      unitUid: frontPlayer.uid,
      penalty,
      hp: frontPlayer.hp,
      dead: frontPlayer.dead,
    },
  ];
  if (penalty.died) {
    handlePartyUnitDefeat(frontPlayer, battle.enemyTeam, battle.playerTeam, events, battle);
  }

  const nextOwner = findFrontAttacker(battle.playerTeam);
  battle.activeTypingMemberId = nextOwner?.ownerMemberId || '';
  battle.activeTypingMemberName = nextOwner?.ownerName || '';

  const allEnemiesDead = battle.enemyTeam.every((u) => u.dead);
  const allPlayersDead = battle.playerTeam.every((u) => u.dead || u.isWall);
  if (allEnemiesDead || allPlayersDead) {
    battle.status = 'finished';
    battle.turn = 'finished';
    battle.winner = allEnemiesDead ? 'player' : 'enemy';
    events.push({ type: 'battle_end', winner: battle.winner });
    return { triggered: true, penalty, ended: true, winner: battle.winner, events };
  }

  return { triggered: true, penalty, ended: false, events };
}

export function applyPartyBattleSelfDestruct(battle) {
  if (!battle || battle.status !== 'active') {
    return { ok: false, error: 'バトル中ではありません。', ended: false, events: [] };
  }
  const frontPlayer = findFrontAttacker(battle.playerTeam);
  if (!frontPlayer || getBaseBallId(frontPlayer.ballId) !== 'upgraded_banhammer_titan_admin_ball') {
    return {
      ok: false,
      error: '先頭がバンハンマーをアップグレードしたタイタンアドミンボールのときのみ自滅できます。',
      ended: false,
      events: [],
    };
  }

  frontPlayer.hp = 0;
  frontPlayer.shieldHp = 0;
  frontPlayer.dead = true;
  const events = [
    {
      type: 'unit_self_destruct',
      unitUid: frontPlayer.uid,
      unitName: frontPlayer.name,
      hp: 0,
      dead: true,
    },
  ];

  handlePartyUnitDefeat(frontPlayer, battle.enemyTeam, battle.playerTeam, events, battle);

  const nextOwner = findFrontAttacker(battle.playerTeam);
  battle.activeTypingMemberId = nextOwner?.ownerMemberId || '';
  battle.activeTypingMemberName = nextOwner?.ownerName || '';

  const allPlayersDead = battle.playerTeam.every((u) => u.dead || u.isWall);
  if (allPlayersDead) {
    battle.status = 'finished';
    battle.turn = 'finished';
    battle.winner = 'enemy';
    battle.roundIndex += 1;
    events.push({ type: 'battle_end', winner: 'enemy' });
    return { ok: true, ended: true, winner: 'enemy', events };
  }

  battle.roundIndex += 1;
  battle.turn = 'player';
  battle.currentWord = pickRandomPartyWord(battle.currentWord?.romaji || null);
  events.push({ type: 'next_word', currentWord: battle.currentWord, roundIndex: battle.roundIndex });
  return { ok: true, ended: false, winner: null, events };
}

function processPartyEatenTeamTicks(team, opposingTeam, events, battle = null, rng = Math.random) {
  const outcomes = tickEatenUnitsInTeam(team);
  for (const o of outcomes) {
    events.push({
      type: 'titan_digest_tick',
      unitUid: o.unitUid,
      damage: o.damage,
      hpDamage: o.hpDamage,
      shieldAbsorbed: o.shieldAbsorbed,
      remainingShield: o.remainingShield,
      hp: o.hp,
      dead: o.dead,
      remainingTurns: o.remainingTurns,
      released: o.released,
    });
    if (o.dead) {
      handlePartyUnitDefeat(o.unit, opposingTeam, team, events, battle, rng);
    }
  }
}

function advancePartyEndlessWave(battle, catalog, rng, events) {
  const clearedWave = Math.max(1, Math.floor(Number(battle.wave) || 1));
  const nextWave = clearedWave + 1;
  battle.wave = nextWave;
  if (Array.isArray(battle.initialPlayerRoster) && battle.initialPlayerRoster.length > 0) {
    battle.playerTeam = buildFreshPlayerRosterUnits(battle.initialPlayerRoster, catalog);
  } else {
    battle.playerTeam = battle.playerTeam
      .filter((u) => u && !u.isWall && !u.isFlower && !u.isPresentStack)
      .map((u) => ({
        ...u,
        hp: u.maxHp,
        atk: u.baseAtk || u.atk,
        dead: false,
        revived: false,
        exploded: false,
        summonedWall: false,
        spearTriggered: false,
        blizzardCharge: 0,
        growthStage: 'none',
        flowerSpawned: false,
        attacksMade: 0,
        turnCounter: 0,
        benchTurnCounter: 0,
        parryCounter: 0,
        laserCharged: false,
        isHardened: false,
        shieldHp: 0,
        atkBuffTurns: 0,
        atkBuffMultiplier: 1,
        presentAtkBuff: false,
        presentMaxHpBoosted: false,
        chillGauge: 0,
        frostFreezeTurns: 0,
        atkDebuffTurns: 0,
        atkMultiplier: 1,
        missDebuffTurns: 0,
        titanAtkDebuffPct: 0,
        titanVulnPct: 0,
        titanMissChancePct: 0,
        titanDebuffSources: {},
        burnTurns: 0,
        iceTurns: 0,
        stunTurns: 0,
        eatenTurns: 0,
        eatenByUid: '',
        eatenDigestDmg: 0,
        oneShotPerfectCount: 0,
        spawnedMinions: false,
        miniBossParryUsed: false,
        parryTurns: 0,
        parryJustActivated: false,
        usedFirstAoeAttack: false,
      }));
    applyYellowLaserSynergyToTeam(battle.playerTeam);
  }

  const waveConf = getEndlessWaveConfig(nextWave, catalog);
  battle.enemyRarity = waveConf.rarity;
  const partySize = Math.max(1, Number(battle.partyMemberCount) || 1);
  const specs = buildEndlessEnemySpecs(nextWave, catalog, { partySize, rng });
  battle.enemyTeam = specs.map((spec, idx) => createBattleUnitData(spec, `pe_w${nextWave}_${idx}`, null));
  applyYellowLaserSynergyToTeam(battle.enemyTeam);
  battle.roundIndex += 1;
  battle.turn = 'player';
  const nextOwner = findFrontAttacker(battle.playerTeam);
  battle.activeTypingMemberId = nextOwner?.ownerMemberId || '';
  battle.activeTypingMemberName = nextOwner?.ownerName || '';
  battle.currentWord = pickRandomPartyWord(battle.currentWord?.romaji || null, rng);

  events.push({
    type: 'endless_wave_clear',
    clearedWave,
    nextWave,
    enemyRarity: battle.enemyRarity,
    currentWord: battle.currentWord,
    roundIndex: battle.roundIndex,
  });
  return { clearedWave, nextWave };
}

export function simulatePartyCombatRound(
  battle,
  {
    typingMultiplier = 1,
    hadMistake = false,
    actionMode = 'attack',
    actorName = 'プレイヤー',
    rng = Math.random,
    catalog = BALL_CATALOG,
  } = {}
) {
  if (!battle || battle.status !== 'active') {
    return { ok: false, events: [] };
  }

  const safeMult = Math.min(5, Math.max(1, Number(typingMultiplier) || 1));
  battle.wordsCompleted += 1;
  if (!hadMistake) {
    battle.perfectWordsCount += 1;
  }
  battle.maxMultiplierReached = Math.max(battle.maxMultiplierReached || 1, safeMult);

  const events = [];

  if (!hadMistake) {
    const frontPlayer = findFrontAttacker(battle.playerTeam);
    const oneShotRes = applyOneShotPerfect(frontPlayer);
    if (oneShotRes.triggered) {
      events.push({
        type: 'oneshot_perfect',
        unitUid: frontPlayer.uid,
        result: oneShotRes,
        hp: frontPlayer.hp,
        atk: frontPlayer.atk,
      });
    }
  }

  const playerFront = findFrontAttacker(battle.playerTeam);
  if (playerFront && battle.enemyTeam.some((u) => !u.dead)) {
    executePartyUnitTurn(
      playerFront,
      battle.playerTeam,
      battle.enemyTeam,
      true,
      safeMult,
      events,
      rng,
      { actionMode: actionMode === 'charge' ? 'charge' : 'attack', battle }
    );
    runPartyBenchBandageHealing(battle.playerTeam, playerFront, events);
    runPartyBenchSantaSupport(battle.playerTeam, battle.enemyTeam, playerFront, true, events, rng);
  }
  processPartyEatenTeamTicks(battle.playerTeam, battle.enemyTeam, events, battle, rng);
  const expiredEnemyParries = consumeIncomingParryTurnAfterAttack(battle.enemyTeam);
  if (expiredEnemyParries.length > 0) {
    events.push({ type: 'parry_expired', unitUids: expiredEnemyParries });
  }

  if (battle.enemyTeam.every((u) => u.dead)) {
    if (battle.isEndless) {
      const waveRes = advancePartyEndlessWave(battle, catalog, rng, events);
      return { ok: true, finished: false, winner: null, waveCleared: waveRes.clearedWave, nextWave: waveRes.nextWave, actorName, events };
    }
    battle.status = 'finished';
    battle.turn = 'finished';
    battle.winner = 'player';
    battle.roundIndex += 1;
    events.push({ type: 'battle_end', winner: 'player' });
    return { ok: true, finished: true, winner: 'player', actorName, events };
  }

  if (battle.playerTeam.every((u) => u.dead || u.isWall)) {
    battle.status = 'finished';
    battle.turn = 'finished';
    battle.winner = 'enemy';
    battle.roundIndex += 1;
    events.push({ type: 'battle_end', winner: 'enemy' });
    return { ok: true, finished: true, winner: 'enemy', actorName, events };
  }

  events.push({ type: 'enemy_turn_start' });

  const activeEnemy = findFrontAttacker(battle.enemyTeam);
  if (activeEnemy && battle.playerTeam.some((u) => !u.dead)) {
    executePartyUnitTurn(
      activeEnemy,
      battle.enemyTeam,
      battle.playerTeam,
      false,
      1,
      events,
      rng,
      { battle }
    );
    runPartyBenchBandageHealing(battle.enemyTeam, activeEnemy, events);
    runPartyBenchSantaSupport(battle.enemyTeam, battle.playerTeam, activeEnemy, false, events, rng);
  }
  processPartyEatenTeamTicks(battle.enemyTeam, battle.playerTeam, events, battle, rng);
  const expiredPlayerParries = consumeIncomingParryTurnAfterAttack(battle.playerTeam);
  if (expiredPlayerParries.length > 0) {
    events.push({ type: 'parry_expired', unitUids: expiredPlayerParries });
  }

  const nextTypingOwner = findFrontAttacker(battle.playerTeam);
  battle.activeTypingMemberId = nextTypingOwner?.ownerMemberId || '';
  battle.activeTypingMemberName = nextTypingOwner?.ownerName || '';

  if (battle.enemyTeam.every((u) => u.dead)) {
    if (battle.isEndless) {
      const waveRes = advancePartyEndlessWave(battle, catalog, rng, events);
      return { ok: true, finished: false, winner: null, waveCleared: waveRes.clearedWave, nextWave: waveRes.nextWave, actorName, events };
    }
    battle.status = 'finished';
    battle.turn = 'finished';
    battle.winner = 'player';
    battle.roundIndex += 1;
    events.push({ type: 'battle_end', winner: 'player' });
    return { ok: true, finished: true, winner: 'player', actorName, events };
  }

  if (battle.playerTeam.every((u) => u.dead || u.isWall)) {
    battle.status = 'finished';
    battle.turn = 'finished';
    battle.winner = 'enemy';
    battle.roundIndex += 1;
    events.push({ type: 'battle_end', winner: 'enemy' });
    return { ok: true, finished: true, winner: 'enemy', actorName, events };
  }

  battle.roundIndex += 1;
  battle.turn = 'player';
  battle.currentWord = pickRandomPartyWord(battle.currentWord?.romaji || null, rng);
  events.push({ type: 'next_word', currentWord: battle.currentWord, roundIndex: battle.roundIndex });

  return { ok: true, finished: false, winner: null, actorName, events };
}

// =========================================================================
// Static Host (GitHub Pages) Firestore Native Map/List Helpers
// =========================================================================
export function sanitizePartyTokenId(raw) {
  if (typeof raw !== 'string') return '';
  const clean = raw.trim();
  return /^[a-zA-Z0-9_\-]{1,128}$/.test(clean) ? clean : '';
}

export function sanitizePartyDisplayName(rawName, fallback = 'プレイヤー') {
  const clean = (typeof rawName === 'string' ? rawName.trim() : '')
    .replace(/[\r\n\t]+/g, ' ')
    .slice(0, 20);
  return clean || fallback;
}

export function encodeAvatarHex(pixels) {
  if (!Array.isArray(pixels) || pixels.length !== 256) return '';
  let out = '';
  for (let i = 0; i < 256; i += 1) {
    const raw = typeof pixels[i] === 'string' ? pixels[i].trim() : '';
    const m6 = /^#?([0-9a-fA-F]{6})$/.exec(raw);
    if (m6) {
      out += m6[1].toUpperCase();
      continue;
    }
    const m3 = /^#?([0-9a-fA-F]{3})$/.exec(raw);
    if (m3) {
      const [r, g, b] = m3[1].toUpperCase();
      out += `${r}${r}${g}${g}${b}${b}`;
      continue;
    }
    out += 'FFFFFF';
  }
  return out;
}

export function decodeAvatarHex(avatarHex) {
  if (typeof avatarHex !== 'string' || avatarHex.length !== 1536) return null;
  if (!/^[0-9a-fA-F]{1536}$/.test(avatarHex)) return null;
  const pixels = new Array(256);
  for (let i = 0; i < 256; i += 1) {
    pixels[i] = `#${avatarHex.slice(i * 6, i * 6 + 6).toUpperCase()}`;
  }
  return pixels;
}

const INFINITY_STAT_FIELD_KEYS = new Set([
  'hp',
  'maxHp',
  'atk',
  'baseAtk',
  'dmg',
  'damage',
  'hpDamage',
  'reflectedDmg',
  'shieldAbsorbed',
  'totalDamage',
  'eatenDigestDmg',
  'poisonHalfAtk',
  'shieldHp',
  'remainingShield',
  'attackerHp',
  'defenderHp',
  'targetHp',
  'hpBonus',
]);

export function rehydrateBattleInfinityStats(val) {
  if (val === null || val === undefined || typeof val !== 'object') return val;
  if (Array.isArray(val)) {
    return val.map((item) => rehydrateBattleInfinityStats(item));
  }
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    if (v === 'Infinity' && INFINITY_STAT_FIELD_KEYS.has(k)) {
      out[k] = Infinity;
    } else if (v && typeof v === 'object') {
      out[k] = rehydrateBattleInfinityStats(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export function stripUndefinedDeep(val) {
  if (val === undefined) return null;
  if (val === Infinity) return 'Infinity';
  if (typeof val === 'number' && Number.isNaN(val)) return 0;
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) {
    return val.map((item) => (item === undefined ? null : stripUndefinedDeep(item)));
  }
  if (
    val instanceof Date ||
    typeof val.toMillis === 'function' ||
    (val.constructor && val.constructor !== Object)
  ) {
    return val;
  }
  const out = {};
  for (const [k, v] of Object.entries(val)) {
    if (v !== undefined) {
      out[k] = stripUndefinedDeep(v);
    }
  }
  return out;
}

export function buildStaticPartyMemberRecord(payload = {}, catalog = {}) {
  const equippedBalls = sanitizeEquippedBalls(payload.equippedBalls, catalog);
  const highestRarity = resolveMemberHighestRarity(
    {
      ownedBalls: payload.ownedBalls,
      ballCounts: payload.ballCounts,
      equippedBalls,
    },
    catalog
  );
  const avatarHex = Array.isArray(payload.pixels)
    ? encodeAvatarHex(payload.pixels)
    : typeof payload.avatarHex === 'string' && payload.avatarHex.length <= 1600
      ? payload.avatarHex
      : '';
  const ballLevels = sanitizeBallLevels(payload.ballLevels, catalog, equippedBalls);
  return {
    memberId: sanitizePartyTokenId(payload.clientId || payload.memberId),
    tabProfileKey: sanitizePartyTokenId(payload.tabProfileKey) || sanitizePartyTokenId(payload.clientId || payload.memberId),
    visitorId: sanitizePartyTokenId(payload.visitorId) || '',
    username: sanitizePartyDisplayName(payload.username, 'プレイヤー'),
    isAdminVerified: Boolean(payload.isAdminVerified),
    avatarHex,
    equippedBalls,
    ballLevels,
    highestRarity,
    lastActiveAtMs: Math.floor(Number(payload.lastActiveAtMs) || Date.now()),
  };
}

export function normalizeStaticPartyMember(member, idx, leaderId) {
  const safe = member && typeof member === 'object' ? member : {};
  const pixels = Array.isArray(safe.pixels)
    ? safe.pixels
    : decodeAvatarHex(safe.avatarHex);
  return {
    memberId: String(safe.memberId || ''),
    tabProfileKey: String(safe.tabProfileKey || ''),
    visitorId: String(safe.visitorId || ''),
    username: sanitizePartyDisplayName(safe.username, 'プレイヤー'),
    isAdminVerified: Boolean(safe.isAdminVerified),
    pixels: pixels || null,
    equippedBalls: Array.isArray(safe.equippedBalls) ? [...safe.equippedBalls] : ['sponge_ball'],
    ballLevels: safe.ballLevels && typeof safe.ballLevels === 'object' ? { ...safe.ballLevels } : {},
    highestRarity: typeof safe.highestRarity === 'string' ? safe.highestRarity : 'common',
    orderIndex: idx,
    isLeader: idx === 0 || safe.memberId === leaderId,
  };
}

function parseTimestampMs(rawTs) {
  if (!rawTs) return 0;
  if (typeof rawTs === 'number' && Number.isFinite(rawTs)) return rawTs;
  if (typeof rawTs.toMillis === 'function') return rawTs.toMillis();
  if (typeof rawTs.seconds === 'number') return rawTs.seconds * 1000;
  const parsed = Date.parse(String(rawTs));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function normalizeStaticPartyRoom(rawDoc, { includeBattle = true } = {}) {
  if (!rawDoc || typeof rawDoc !== 'object') return null;
  const leaderId = String(rawDoc.leaderId || '');
  const rawMembers = Array.isArray(rawDoc.members) ? rawDoc.members : [];
  const members = rawMembers.map((m, idx) => normalizeStaticPartyMember(m, idx, leaderId));
  const rawBattle = rawDoc.battle && typeof rawDoc.battle === 'object' ? rawDoc.battle : null;
  const battle =
    includeBattle && rawBattle && rawBattle.status && rawBattle.status !== 'none'
      ? rehydrateBattleInfinityStats(rawBattle)
      : null;

  return {
    roomId: String(rawDoc.roomId || ''),
    roomName: String(rawDoc.roomName || '部屋'),
    leaderId,
    leaderName: sanitizePartyDisplayName(rawDoc.leaderName, 'プレイヤー'),
    maxMembers: Number(rawDoc.maxMembers) || PARTY_MAX_MEMBERS,
    memberCount: members.length,
    bannedIds: Array.isArray(rawDoc.bannedIds) ? [...rawDoc.bannedIds] : [],
    status: String(rawDoc.status || 'waiting'),
    lobbyScope: String(rawDoc.lobbyScope || PARTY_LOBBY_SCOPE),
    members,
    eventSeq: Number(rawDoc.eventSeq) || 0,
    lastEvent:
      rawDoc.lastEvent && typeof rawDoc.lastEvent === 'object'
        ? rehydrateBattleInfinityStats(rawDoc.lastEvent)
        : null,
    createdAtMs: parseTimestampMs(rawDoc.createdAt),
    updatedAtMs: parseTimestampMs(rawDoc.updatedAt),
    ...(battle ? { battle } : {}),
  };
}

export function createStaticPartyRoomDoc({ roomId, roomName, leaderMember, serverAuth }) {
  const cleanRoomId = sanitizePartyTokenId(roomId);
  const cleanRoomName = sanitizePartyRoomName(roomName, leaderMember.username);
  return stripUndefinedDeep({
    roomId: cleanRoomId,
    roomName: cleanRoomName,
    leaderId: leaderMember.memberId,
    leaderName: leaderMember.username,
    maxMembers: PARTY_MAX_MEMBERS,
    memberCount: 1,
    memberNames: [leaderMember.username],
    members: [leaderMember],
    bannedIds: [],
    status: 'waiting',
    lobbyScope: PARTY_LOBBY_SCOPE,
    battle: { status: 'none' },
    eventSeq: 0,
    lastEvent: { seq: 0, type: 'none' },
    serverAuth,
  });
}

export function applyStaticJoinPartyRoom(rawDoc, memberRecord) {
  if (!rawDoc || rawDoc.status === 'closed') {
    return { ok: false, status: 404, error: '指定された部屋が見つかりません。' };
  }
  const members = Array.isArray(rawDoc.members) ? rawDoc.members.map((m) => ({ ...m })) : [];
  const bannedIds = Array.isArray(rawDoc.bannedIds) ? [...rawDoc.bannedIds] : [];
  const leaderVisitorId = members[0]?.visitorId || '';

  if (
    bannedIds.includes(memberRecord.tabProfileKey) ||
    (memberRecord.visitorId &&
      memberRecord.visitorId !== leaderVisitorId &&
      bannedIds.includes(memberRecord.visitorId))
  ) {
    return { ok: false, status: 403, error: 'この部屋からはバンされているため入れません。' };
  }

  const existingIdx = members.findIndex((m) => m.memberId === memberRecord.memberId);
  if (existingIdx !== -1) {
    return { ok: true, alreadyJoined: true, nextDoc: rawDoc };
  }

  if (rawDoc.status !== 'waiting') {
    return { ok: false, status: 409, error: 'バトル中のため入室できません。' };
  }

  if (members.length >= PARTY_MAX_MEMBERS) {
    return { ok: false, status: 409, error: 'この部屋は満員（最大4人）です。' };
  }

  members.push(memberRecord);
  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;
  return {
    ok: true,
    alreadyJoined: false,
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      memberCount: members.length,
      memberNames: members.map((m) => m.username),
      members,
      lobbyScope: PARTY_LOBBY_SCOPE,
      eventSeq: nextSeq,
      lastEvent: {
        seq: nextSeq,
        type: 'party_room_update',
        event: 'member_joined',
        memberName: memberRecord.username,
      },
    }),
  };
}

export function applyStaticLeavePartyRoom(rawDoc, { clientId = '', tabProfileKey = '', reason = 'left' } = {}) {
  if (!rawDoc || rawDoc.status === 'closed') {
    return { changed: false, nextDoc: rawDoc };
  }
  const members = Array.isArray(rawDoc.members) ? rawDoc.members.map((m) => ({ ...m })) : [];
  const idx = members.findIndex(
    (m) =>
      (clientId && m.memberId === clientId) ||
      (!clientId && tabProfileKey && m.tabProfileKey === tabProfileKey)
  );
  if (idx === -1) {
    return { changed: false, nextDoc: rawDoc };
  }

  const [removed] = members.splice(idx, 1);
  const wasInBattle =
    rawDoc.status === 'in_battle' &&
    rawDoc.battle &&
    rawDoc.battle.status === 'active';
  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;

  if (members.length === 0) {
    return {
      changed: true,
      removedMember: removed,
      wasInBattle,
      closed: true,
      nextDoc: stripUndefinedDeep({
        ...rawDoc,
        memberCount: 0,
        memberNames: [],
        members: [],
        status: 'closed',
        lobbyScope: 'closed_party',
        battle: { status: 'none' },
        eventSeq: nextSeq,
        lastEvent: wasInBattle
          ? {
              seq: nextSeq,
              type: 'party_battle_aborted',
              reason,
              leftMemberName: removed.username,
            }
          : {
              seq: nextSeq,
              type: 'party_room_update',
              event: 'member_left',
              memberName: removed.username,
            },
      }),
    };
  }

  const nextLeader = members[0];
  return {
    changed: true,
    removedMember: removed,
    wasInBattle,
    closed: false,
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      leaderId: nextLeader.memberId,
      leaderName: nextLeader.username,
      memberCount: members.length,
      memberNames: members.map((m) => m.username),
      members,
      status: 'waiting',
      lobbyScope: PARTY_LOBBY_SCOPE,
      battle: wasInBattle ? { status: 'none' } : (rawDoc.battle || { status: 'none' }),
      eventSeq: nextSeq,
      lastEvent: wasInBattle
        ? {
            seq: nextSeq,
            type: 'party_battle_aborted',
            reason,
            leftMemberName: removed.username,
          }
        : {
            seq: nextSeq,
            type: 'party_room_update',
            event: 'member_left',
            memberName: removed.username,
          },
    }),
  };
}

export function applyStaticKickOrBanMember(rawDoc, { actorClientId, targetMemberId, mode = 'kick' } = {}) {
  if (!rawDoc || rawDoc.status === 'closed') {
    return { ok: false, status: 404, error: '部屋が見つかりません。' };
  }
  if (rawDoc.leaderId !== actorClientId) {
    return { ok: false, status: 403, error: 'リーダーのみ操作できます。' };
  }
  if (!targetMemberId || targetMemberId === actorClientId) {
    return { ok: false, status: 400, error: '対象メンバーが不正です。' };
  }
  if (rawDoc.status !== 'waiting') {
    return {
      ok: false,
      status: 409,
      error: mode === 'ban' ? 'バトル中はバンできません。' : 'バトル中はキックできません。',
    };
  }

  const members = Array.isArray(rawDoc.members) ? rawDoc.members.map((m) => ({ ...m })) : [];
  const idx = members.findIndex((m) => m.memberId === targetMemberId);
  if (idx === -1) {
    return { ok: false, status: 404, error: 'メンバーが見つかりません。' };
  }

  const [removed] = members.splice(idx, 1);
  const bannedSet = new Set(Array.isArray(rawDoc.bannedIds) ? rawDoc.bannedIds : []);
  if (mode === 'ban') {
    if (removed.tabProfileKey) bannedSet.add(removed.tabProfileKey);
    const leaderVisitorId = members[0]?.visitorId || '';
    if (removed.visitorId && removed.visitorId !== leaderVisitorId) {
      bannedSet.add(removed.visitorId);
    }
  }
  const bannedIds = Array.from(bannedSet).slice(0, PARTY_BANNED_LIMIT);
  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;

  return {
    ok: true,
    removedMember: removed,
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      memberCount: members.length,
      memberNames: members.map((m) => m.username),
      members,
      bannedIds,
      eventSeq: nextSeq,
      lastEvent: {
        seq: nextSeq,
        type: mode === 'ban' ? 'party_banned' : 'party_kicked',
        targetMemberId,
        memberName: removed.username,
        roomName: rawDoc.roomName,
      },
    }),
  };
}

export function applyStaticSyncProfile(rawDoc, { clientId, memberPatch }) {
  if (!rawDoc || rawDoc.status === 'closed') {
    return { ok: false, status: 404, error: '部屋が見つかりません。' };
  }
  const members = Array.isArray(rawDoc.members) ? rawDoc.members.map((m) => ({ ...m })) : [];
  const idx = members.findIndex((m) => m.memberId === clientId);
  if (idx === -1) {
    return { ok: false, status: 403, error: '部屋に参加していません。' };
  }

  const prev = members[idx];
  const updated = {
    ...prev,
    username: memberPatch.username || prev.username,
    isAdminVerified:
      typeof memberPatch.isAdminVerified === 'boolean'
        ? memberPatch.isAdminVerified
        : Boolean(prev.isAdminVerified),
    avatarHex: memberPatch.avatarHex || prev.avatarHex || '',
    equippedBalls: Array.isArray(memberPatch.equippedBalls)
      ? memberPatch.equippedBalls
      : prev.equippedBalls,
    ballLevels:
      memberPatch.ballLevels && typeof memberPatch.ballLevels === 'object'
        ? memberPatch.ballLevels
        : (prev.ballLevels || {}),
    highestRarity: memberPatch.highestRarity || prev.highestRarity,
    lastActiveAtMs: Math.floor(Number(memberPatch.lastActiveAtMs) || Date.now()),
  };
  members[idx] = updated;
  const nextLeader = members[0];
  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;

  return {
    ok: true,
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      leaderId: nextLeader.memberId,
      leaderName: nextLeader.username,
      memberNames: members.map((m) => m.username),
      members,
      eventSeq: nextSeq,
      lastEvent: {
        seq: nextSeq,
        type: 'party_room_update',
        event: 'profile_updated',
      },
    }),
  };
}

export function applyStaticStartBattle(rawDoc, { actorClientId, battleId, catalog, mode = 'vs', wave = 1, rng = Math.random }) {
  if (!rawDoc || rawDoc.status === 'closed') {
    return { ok: false, status: 404, error: '部屋が見つかりません。' };
  }
  if (rawDoc.leaderId !== actorClientId) {
    return { ok: false, status: 403, error: '対戦を開始できるのはリーダーのみです。' };
  }
  if (rawDoc.status !== 'waiting') {
    return { ok: false, status: 409, error: 'すでに対戦中です。' };
  }
  const members = Array.isArray(rawDoc.members) ? rawDoc.members : [];
  if (members.length === 0) {
    return { ok: false, status: 400, error: 'メンバーがいません。' };
  }

  const reqWave = Number(wave) || 1;
  const startWave = mode === 'endless' && [10, 20, 30, 40].includes(reqWave) ? reqWave : 1;
  const battle = stripUndefinedDeep(createPartyBattleState(rawDoc, catalog, battleId, rng, { mode, wave: startWave }));
  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;

  return {
    ok: true,
    battle,
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      status: 'in_battle',
      battle,
      eventSeq: nextSeq,
      lastEvent: {
        seq: nextSeq,
        type: 'party_battle_started',
        battleId,
      },
    }),
  };
}

export function applyStaticBattleWord(
  rawDoc,
  {
    clientId,
    battleId,
    roundIndex,
    typingMultiplier = 1,
    hadMistake = false,
    actionMode = 'attack',
    rng = Math.random,
  }
) {
  if (!rawDoc || rawDoc.status !== 'in_battle' || !rawDoc.battle || rawDoc.battle.status !== 'active') {
    return { ok: false, status: 409, alreadyResolved: true };
  }
  const members = Array.isArray(rawDoc.members) ? rawDoc.members : [];
  const member = members.find((m) => m.memberId === clientId);
  if (!member) {
    return { ok: false, status: 403, error: 'パーティーメンバーではありません。' };
  }
  const frontOwner = findFrontAttacker(rawDoc.battle.playerTeam);
  if (frontOwner?.ownerMemberId && frontOwner.ownerMemberId !== clientId) {
    return { ok: false, status: 403, error: '現在は先頭ボールのプレイヤーのみ入力できます。' };
  }
  if (rawDoc.battle.battleId !== battleId || Number(rawDoc.battle.roundIndex) !== Number(roundIndex)) {
    return { ok: true, alreadyResolved: true, battle: rawDoc.battle };
  }

  const battle = rehydrateBattleInfinityStats(structuredClone(rawDoc.battle));
  const roundResult = simulatePartyCombatRound(battle, {
    typingMultiplier,
    hadMistake,
    actionMode: actionMode === 'charge' ? 'charge' : 'attack',
    actorName: member.username,
    rng,
  });

  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;
  return {
    ok: true,
    alreadyResolved: false,
    finished: Boolean(roundResult.finished),
    winner: roundResult.winner || null,
    battle: stripUndefinedDeep(battle),
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      status: roundResult.finished ? 'waiting' : 'in_battle',
      battle,
      eventSeq: nextSeq,
      lastEvent: {
        seq: nextSeq,
        type: 'party_round_resolved',
        battleId: battle.battleId,
        roundIndex: battle.roundIndex,
        actorMemberId: member.memberId,
        actorName: member.username,
        events: roundResult.events,
        finished: Boolean(roundResult.finished),
        winner: roundResult.winner || '',
      },
    }),
  };
}

export function applyStaticBattleMistake(rawDoc, { clientId, battleId, roundIndex }) {
  if (!rawDoc || rawDoc.status !== 'in_battle' || !rawDoc.battle || rawDoc.battle.status !== 'active') {
    return { ok: true, triggered: false };
  }
  const members = Array.isArray(rawDoc.members) ? rawDoc.members : [];
  const member = members.find((m) => m.memberId === clientId);
  if (!member) {
    return { ok: false, status: 403, error: 'パーティーメンバーではありません。' };
  }
  const frontOwner = findFrontAttacker(rawDoc.battle.playerTeam);
  if (frontOwner?.ownerMemberId && frontOwner.ownerMemberId !== clientId) {
    return { ok: false, status: 403, error: '現在は先頭ボールのプレイヤーのみ入力できます。' };
  }
  if (rawDoc.battle.battleId !== battleId || Number(rawDoc.battle.roundIndex) !== Number(roundIndex)) {
    return { ok: true, triggered: false };
  }

  const battle = rehydrateBattleInfinityStats(structuredClone(rawDoc.battle));
  const penaltyRes = applyPartyBattleMistake(battle);
  if (!penaltyRes.triggered) {
    return { ok: true, triggered: false };
  }

  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;
  return {
    ok: true,
    triggered: true,
    ended: Boolean(penaltyRes.ended),
    winner: penaltyRes.winner || null,
    battle: stripUndefinedDeep(battle),
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      status: penaltyRes.ended ? 'waiting' : 'in_battle',
      battle,
      eventSeq: nextSeq,
      lastEvent: {
        seq: nextSeq,
        type: 'party_battle_mistake',
        battleId: battle.battleId,
        roundIndex: battle.roundIndex,
        actorMemberId: member.memberId,
        actorName: member.username,
        events: penaltyRes.events,
        ended: Boolean(penaltyRes.ended),
        winner: penaltyRes.winner || '',
      },
    }),
  };
}

export function applyStaticBattleSelfDestruct(rawDoc, { clientId, battleId, roundIndex }) {
  if (!rawDoc || rawDoc.status !== 'in_battle' || !rawDoc.battle || rawDoc.battle.status !== 'active') {
    return { ok: false, status: 409, error: '戦闘中ではありません。' };
  }
  const members = Array.isArray(rawDoc.members) ? rawDoc.members : [];
  const member = members.find((m) => m.memberId === clientId);
  if (!member) {
    return { ok: false, status: 403, error: 'パーティーメンバーではありません。' };
  }
  const frontOwner = findFrontAttacker(rawDoc.battle.playerTeam);
  if (frontOwner?.ownerMemberId && frontOwner.ownerMemberId !== clientId) {
    return { ok: false, status: 403, error: '現在は先頭ボールのプレイヤーのみ入力できます。' };
  }
  if (rawDoc.battle.battleId !== battleId || Number(rawDoc.battle.roundIndex) !== Number(roundIndex)) {
    return { ok: true, alreadyResolved: true, battle: stripUndefinedDeep(rawDoc.battle) };
  }

  const battle = rehydrateBattleInfinityStats(structuredClone(rawDoc.battle));
  const selfRes = applyPartyBattleSelfDestruct(battle);
  if (!selfRes.ok) {
    return { ok: false, status: 400, error: selfRes.error || '自滅できません。' };
  }

  const nextSeq = (Number(rawDoc.eventSeq) || 0) + 1;
  return {
    ok: true,
    alreadyResolved: false,
    ended: Boolean(selfRes.ended),
    winner: selfRes.winner || null,
    battle: stripUndefinedDeep(battle),
    nextDoc: stripUndefinedDeep({
      ...rawDoc,
      status: selfRes.ended ? 'waiting' : 'in_battle',
      battle,
      eventSeq: nextSeq,
      lastEvent: {
        seq: nextSeq,
        type: 'party_self_destruct',
        battleId: battle.battleId,
        roundIndex: battle.roundIndex,
        actorMemberId: member.memberId,
        actorName: member.username,
        events: selfRes.events,
        ended: Boolean(selfRes.ended),
        winner: selfRes.winner || '',
      },
    }),
  };
}

export function toFirestoreRestValue(val) {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreRestValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        fields[k] = toFirestoreRestValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function buildStaticPartyUnloadCommitBody({
  projectId,
  databaseId = '(default)',
  roomDoc,
  clientId,
  tabProfileKey,
}) {
  if (!projectId || !roomDoc || !roomDoc.roomId) return null;
  const leaveRes = applyStaticLeavePartyRoom(roomDoc, {
    clientId,
    tabProfileKey,
    reason: 'unload',
  });
  if (!leaveRes.changed || !leaveRes.nextDoc) return null;

  const next = leaveRes.nextDoc;
  const updateFieldNames = [
    'leaderId',
    'leaderName',
    'memberCount',
    'memberNames',
    'members',
    'status',
    'lobbyScope',
    'battle',
    'eventSeq',
    'lastEvent',
  ];
  const fields = {};
  for (const key of updateFieldNames) {
    fields[key] = toFirestoreRestValue(next[key]);
  }
  const dbName = databaseId || '(default)';
  const docPath = `projects/${projectId}/databases/${dbName}/documents/partyRooms/${next.roomId}`;
  return {
    writes: [
      {
        update: {
          name: docPath,
          fields,
        },
        updateMask: {
          fieldPaths: [...updateFieldNames, 'updatedAt'],
        },
        updateTransforms: [
          {
            fieldPath: 'updatedAt',
            setToServerValue: 'REQUEST_TIME',
          },
        ],
        currentDocument: {
          exists: true,
        },
      },
    ],
  };
}

export const PARTY_INVITE_SCOPE = 'public_invite';
export const PARTY_INVITE_TTL_MS = 5 * 60 * 1000;

function parseInviteTimestampMs(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val && typeof val.toMillis === 'function') return val.toMillis();
  if (val && typeof val.seconds === 'number') return val.seconds * 1000;
  if (typeof val === 'string') {
    const ms = Date.parse(val);
    return Number.isFinite(ms) ? ms : 0;
  }
  return 0;
}

export function normalizePartyInviteDoc(id, raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const inviteId = sanitizePartyTokenId(data.inviteId || id);
  const roomId = sanitizePartyTokenId(data.roomId);
  const inviterVisitorId = sanitizePartyTokenId(data.inviterVisitorId);
  const targetVisitorId = sanitizePartyTokenId(data.targetVisitorId);
  const roomName = typeof data.roomName === 'string' ? data.roomName.trim().slice(0, PARTY_ROOM_NAME_MAX) : 'パーティー部屋';
  const inviterName = typeof data.inviterName === 'string' ? data.inviterName.trim().slice(0, 20) : 'プレイヤー';
  const targetName = typeof data.targetName === 'string' ? data.targetName.trim().slice(0, 20) : 'プレイヤー';
  const status =
    data.status === 'accepted' || data.status === 'declined' || data.status === 'pending'
      ? data.status
      : 'pending';
  const createdAtMs = parseInviteTimestampMs(data.createdAtMs ?? data.createdAt);
  const updatedAtMs = parseInviteTimestampMs(data.updatedAtMs ?? data.updatedAt);

  return {
    inviteId,
    roomId,
    roomName: roomName || 'パーティー部屋',
    inviterVisitorId,
    inviterName: inviterName || 'プレイヤー',
    targetVisitorId,
    targetName: targetName || 'プレイヤー',
    status,
    inviteScope: typeof data.inviteScope === 'string' ? data.inviteScope : PARTY_INVITE_SCOPE,
    createdAtMs,
    updatedAtMs,
  };
}

export function filterInvitableOnlineUsers(onlineUsers, roomMembers, selfVisitorId) {
  const membersList = Array.isArray(roomMembers) ? roomMembers : [];
  const memberVisitorIds = new Set(
    membersList.map((m) => (m && typeof m.visitorId === 'string' ? m.visitorId : '')).filter(Boolean)
  );
  const seenVisitorIds = new Set();
  const list = [];
  for (const user of Array.isArray(onlineUsers) ? onlineUsers : []) {
    if (!user || !user.visitorId) continue;
    const vid = String(user.visitorId);
    if (selfVisitorId && vid === selfVisitorId) continue;
    if (memberVisitorIds.has(vid)) continue;
    if (seenVisitorIds.has(vid)) continue;
    seenVisitorIds.add(vid);
    list.push(user);
  }
  return list;
}

export const PARTY_CHAT_MAX_LENGTH = 80;
export const PARTY_CHAT_HISTORY_LIMIT = 50;
export const PARTY_ENDLESS_START_WAVES = Object.freeze([1, 10, 20, 30, 40]);

export function sanitizePartyChatMessage(text, maxLength = PARTY_CHAT_MAX_LENGTH) {
  if (typeof text !== 'string') return '';
  const clean = text.replace(/[\u0000-\u001F\u007F-\u009F]/g, '').trim();
  return clean.slice(0, maxLength);
}

export function appendPartyChatMessage(messagesList, newMsg, maxLimit = PARTY_CHAT_HISTORY_LIMIT) {
  if (!newMsg || typeof newMsg !== 'object') return Array.isArray(messagesList) ? messagesList : [];
  const list = Array.isArray(messagesList) ? [...messagesList] : [];
  if (list.some((m) => m && m.msgId === newMsg.msgId)) {
    return list;
  }
  list.push(newMsg);
  return list.length > maxLimit ? list.slice(list.length - maxLimit) : list;
}

export function isPartyEndlessWaveUnlocked(wave, endlessBestWave = 0) {
  const targetWave = Math.floor(Number(wave) || 1);
  if (targetWave <= 1) return true;
  if (!PARTY_ENDLESS_START_WAVES.includes(targetWave)) return false;
  const best = Math.max(0, Math.floor(Number(endlessBestWave) || 0));
  return best >= targetWave;
}


