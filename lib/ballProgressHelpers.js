import {
  ELF_MINION_SPEC,
  EVO_TITAN_RAID_MINION_SVG,
  FLOWER_FIELD_UNIT_SVG,
  RARITY_ORDER,
  RARITY_STYLES,
  TITAN_RAID_BOSS_SPEC,
  getBaseBallId,
  getCatalogBallsByRarity,
  getVsMythicCatalogBalls,
  isBallAllowedInVs,
  getNextRarity,
  getPresentBoxSvg,
  resolveBallSpec,
} from '../assets/ballImages.js';
import {
  computeScaledStatsForLevel,
  decodeInfinityToken,
  encodeInfinityToken,
  getAttackMultiHitCount,
  getRarityUpgradeChance,
  resolveEnemyTargetRarity,
} from './ballCombatHelpers.js';
import { TYPING_SHIELD_ABSOLUTE_MAX, getPerfectMultiplier } from './typingComboHelpers.js';

export const RARE_GUARANTEED_BASE_WINS = 10;
export const RARITY_WIN_SCALE_FACTOR = 5;
export const LEGEND_EVERY_MATCH_OWNED_THRESHOLD = 6;
export const MYTHIC_REQUIRED_LEGEND_COUNT = 20;
export const MYTHIC_GUARANTEED_WINS = 500;
export const MYTHIC_VS_DROP_CHANCE = 0.0005;
export const ACTIVE_BATTLE_STORAGE_KEY = 'ball_typing_active_battle_v1';

/**
 * Guaranteed win requirement starts from 'rare' (tier 2):
 * rare -> 10 wins, super_rare -> 50 wins, legend -> 250 wins (x5 per tier).
 * common / uncommon return null (no win countdown).
 */
export function getRequiredWinsForRarity(rarity) {
  const style = RARITY_STYLES[rarity];
  if (!style || typeof style.tier !== 'number') return null;
  if (style.tier < 2) return null;
  return RARE_GUARANTEED_BASE_WINS * Math.pow(RARITY_WIN_SCALE_FACTOR, style.tier - 2);
}

export function normalizePityWins(rawPityWins) {
  const result = {};
  for (const rarity of RARITY_ORDER) {
    if (getRequiredWinsForRarity(rarity) !== null) {
      const val = rawPityWins && typeof rawPityWins[rarity] === 'number' ? Math.floor(rawPityWins[rarity]) : 0;
      result[rarity] = Math.max(0, val);
    }
  }
  const mythicVal = rawPityWins && typeof rawPityWins.mythic === 'number' ? Math.floor(rawPityWins.mythic) : 0;
  result.mythic = Math.max(0, mythicVal);
  return result;
}

export function countOwnedBallsByRarity(ownedBalls, ballCounts, catalog) {
  const counts = {};
  for (const rarity of RARITY_ORDER) {
    counts[rarity] = 0;
  }
  if (!Array.isArray(ownedBalls) || !catalog) return counts;
  for (const id of ownedBalls) {
    const ball = resolveBallSpec(id, catalog);
    if (!ball) continue;
    const n = ballCounts && typeof ballCounts[id] === 'number' ? Math.max(1, Math.floor(ballCounts[id])) : 1;
    counts[ball.rarity] = (counts[ball.rarity] || 0) + n;
  }
  return counts;
}

export function getHighestOwnedRarity(rarityCounts) {
  let highest = 'common';
  for (const rarity of RARITY_ORDER) {
    if ((rarityCounts[rarity] || 0) > 0) {
      highest = rarity;
    }
  }
  return highest;
}

export function resolveNextProgressionTarget(rarityCounts) {
  const highestOwnedRarity = getHighestOwnedRarity(rarityCounts);
  const legendOwnedCount = Number(rarityCounts?.legend) || 0;
  if (highestOwnedRarity === 'legend' && legendOwnedCount < LEGEND_EVERY_MATCH_OWNED_THRESHOLD) {
    return {
      highestOwnedRarity,
      sourceRarity: 'super_rare',
      nextRarity: 'legend',
      legendOwnedCount,
      legendEveryMatchUnlocked: false,
    };
  }
  return {
    highestOwnedRarity,
    sourceRarity: highestOwnedRarity,
    nextRarity: getNextRarity(highestOwnedRarity),
    legendOwnedCount,
    legendEveryMatchUnlocked: legendOwnedCount >= LEGEND_EVERY_MATCH_OWNED_THRESHOLD,
  };
}

export function getNextBallGuideSummary(ownedBalls, ballCounts, pityWins, catalog) {
  const rarityCounts = countOwnedBallsByRarity(ownedBalls, ballCounts, catalog);
  const {
    highestOwnedRarity,
    sourceRarity: prevRarity,
    nextRarity,
    legendOwnedCount,
    legendEveryMatchUnlocked,
  } = resolveNextProgressionTarget(rarityCounts);

  const prevLabel = RARITY_STYLES[prevRarity]?.label || prevRarity;
  const nextLabel = nextRarity ? (RARITY_STYLES[nextRarity]?.label || nextRarity) : null;
  const prevOwnedCount = rarityCounts[prevRarity] || 0;
  const baseChance = nextRarity ? getRarityUpgradeChance(prevRarity) : 0;
  const nextCatalogBalls = nextRarity ? getCatalogBallsByRarity(nextRarity) : [];
  const isRarityImplemented = nextCatalogBalls.length > 0;
  const isChanceUnlocked = Boolean(nextRarity && prevOwnedCount >= 6 && baseChance > 0);
  const activeChance = isChanceUnlocked ? baseChance : 0;

  const requiredWins = nextRarity ? getRequiredWinsForRarity(nextRarity) : null;
  const normalizedPity = normalizePityWins(pityWins);
  const currentWins = nextRarity && requiredWins !== null ? (normalizedPity[nextRarity] || 0) : 0;
  const remainingWins = requiredWins !== null ? Math.max(0, requiredWins - currentWins) : null;

  const tiers = RARITY_ORDER.slice(1).map((targetRarity, idx) => {
    const sourceRarity = RARITY_ORDER[idx];
    const sourceLabel = RARITY_STYLES[sourceRarity]?.label || sourceRarity;
    const targetLabel = RARITY_STYLES[targetRarity]?.label || targetRarity;
    const sourceCount = rarityCounts[sourceRarity] || 0;
    const chance = getRarityUpgradeChance(sourceRarity);
    const reqWins = getRequiredWinsForRarity(targetRarity);
    const wins = reqWins !== null ? (normalizedPity[targetRarity] || 0) : null;
    const remWins = reqWins !== null ? Math.max(0, reqWins - wins) : null;
    const implemented = getCatalogBallsByRarity(targetRarity).length > 0;
    return {
      sourceRarity,
      sourceLabel,
      targetRarity,
      targetLabel,
      sourceCount,
      unlockNeed: 6,
      unlocked: sourceCount >= 6,
      chancePercent: Math.round(chance * 10000) / 100,
      requiredWins: reqWins,
      currentWins: wins,
      remainingWins: remWins,
      implemented,
    };
  });

  const mythicCurrentWins = normalizedPity.mythic || 0;
  const mythicUnlocked = legendOwnedCount >= MYTHIC_REQUIRED_LEGEND_COUNT;
  const mythic = {
    requiredLegendCount: MYTHIC_REQUIRED_LEGEND_COUNT,
    legendOwnedCount,
    unlocked: mythicUnlocked,
    dropChancePercent: Math.round(MYTHIC_VS_DROP_CHANCE * 10000) / 100,
    requiredWins: MYTHIC_GUARANTEED_WINS,
    currentWins: mythicCurrentWins,
    remainingWins: Math.max(0, MYTHIC_GUARANTEED_WINS - mythicCurrentWins),
    everyMatch: false,
  };

  return {
    rarityCounts,
    highestOwnedRarity,
    legendOwnedCount,
    legendEveryMatchThreshold: LEGEND_EVERY_MATCH_OWNED_THRESHOLD,
    legendEveryMatchUnlocked,
    nextRarity,
    nextLabel,
    prevRarity,
    prevLabel,
    prevOwnedCount,
    activeChancePercent: Math.round(activeChance * 10000) / 100,
    baseChancePercent: Math.round(baseChance * 10000) / 100,
    isChanceUnlocked,
    isRarityImplemented,
    requiredWins,
    currentWins,
    remainingWins,
    mythic,
    tiers,
  };
}

export function advancePityOnBattleWin(profile, enemyTeam, catalog, { ignoreSawTarget = false } = {}) {
  const pityWins = normalizePityWins(profile.pityWins);
  const rarityCounts = countOwnedBallsByRarity(profile.ownedBalls, profile.ballCounts, catalog);
  const nextPity = { ...pityWins };

  // Mythic pity (always requires 20+ Legends, 500 wins guaranteed OR 0.05% chance; resets if a Mythic appeared)
  if ((rarityCounts.legend || 0) >= MYTHIC_REQUIRED_LEGEND_COUNT) {
    const sawMythic =
      !ignoreSawTarget &&
      Array.isArray(enemyTeam) &&
      enemyTeam.some((u) => u && u.rarity === 'mythic' && !u.isWall && !u.isFlower && !u.isPresentStack);
    nextPity.mythic = sawMythic
      ? 0
      : Math.min(MYTHIC_GUARANTEED_WINS, (nextPity.mythic || 0) + 1);
  }

  const { sourceRarity, nextRarity } = resolveNextProgressionTarget(rarityCounts);
  const requiredWins = nextRarity ? getRequiredWinsForRarity(nextRarity) : null;

  if (!nextRarity || requiredWins === null) {
    return nextPity;
  }

  // Both low-probability drops and guaranteed win countdown require 6+ balls of the source rarity
  if ((rarityCounts[sourceRarity] || 0) < 6) {
    return nextPity;
  }

  // If the target rarity exists in the catalog and already appeared in this winning battle,
  // reset its pity counter back to 0 (player had an opportunity via probability or guarantee).
  const targetCatalog = getCatalogBallsByRarity(nextRarity);
  const sawTargetInEnemy =
    !ignoreSawTarget &&
    targetCatalog.length > 0 &&
    Array.isArray(enemyTeam) &&
    enemyTeam.some((u) => u && u.rarity === nextRarity && !u.isWall && !u.isFlower);

  if (sawTargetInEnemy) {
    return {
      ...nextPity,
      [nextRarity]: 0,
    };
  }

  const nextVal = Math.min(requiredWins, (nextPity[nextRarity] || 0) + 1);
  return {
    ...nextPity,
    [nextRarity]: nextVal,
  };
}

/**
 * Mythic VS spawn check:
 * Requires >= 20 owned Legend balls. Even if the player owns many Mythics,
 * Mythics never spawn every match — only at 500 wins pity OR 0.05% chance.
 */
export function rollVsMythicEnemy(
  profile,
  catalog,
  { rng = Math.random, luckMultiplier = 1 } = {}
) {
  const pool = catalog && typeof catalog === 'object'
    ? Object.values(catalog).filter(
        (b) =>
          b &&
          b.rarity === 'mythic' &&
          !b.excludeFromVs &&
          !b.adminOnly &&
          !b.isEventBall &&
          !b.isCrateBall &&
          !b.isFruitBall
      )
    : getVsMythicCatalogBalls();
  if (pool.length === 0) return { ball: null, guaranteed: false, triggered: false };

  const rarityCounts = countOwnedBallsByRarity(profile?.ownedBalls, profile?.ballCounts, catalog);
  if ((rarityCounts.legend || 0) < MYTHIC_REQUIRED_LEGEND_COUNT) {
    return { ball: null, guaranteed: false, triggered: false };
  }

  const pityWins = normalizePityWins(profile?.pityWins);
  const isGuaranteed = (pityWins.mythic || 0) >= MYTHIC_GUARANTEED_WINS;
  const roll = typeof rng === 'function' ? rng() : Math.random();
  const chance = Math.min(0.95, MYTHIC_VS_DROP_CHANCE * Math.max(1, Number(luckMultiplier) || 1));

  if (!isGuaranteed && !(roll < chance)) {
    return { ball: null, guaranteed: false, triggered: false };
  }

  const pickRoll = typeof rng === 'function' ? rng() : Math.random();
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(pickRoll * pool.length)));
  return { ball: pool[idx], guaranteed: isGuaranteed, triggered: true };
}

export function getVsPoolByRarity(rarity, catalog) {
  if (!rarity || rarity === 'unique' || rarity === 'mythic' || rarity === 'godly' || rarity === 'admin' || !catalog || typeof catalog !== 'object') {
    return [];
  }
  return Object.values(catalog).filter(
    (ball) => ball && ball.rarity === rarity && isBallAllowedInVs(ball)
  );
}

export function pickVsEnemyBallForUnit(
  playerUnit,
  profile,
  catalog,
  { countOwnedByRarityFn = null, rng = Math.random, luckMultiplier = 1 } = {}
) {
  const safeCatalog = catalog && typeof catalog === 'object' ? catalog : {};
  const rawRarity = playerUnit?.rarity || 'common';
  const normalizedBaseRarity =
    rawRarity === 'unique' || rawRarity === 'mythic' || !RARITY_ORDER.includes(rawRarity)
      ? playerUnit?.displaySlotRarity && RARITY_ORDER.includes(playerUnit.displaySlotRarity)
        ? playerUnit.displaySlotRarity
        : 'legend'
      : rawRarity;

  const ownedLegendCount =
    typeof countOwnedByRarityFn === 'function'
      ? countOwnedByRarityFn('legend')
      : countOwnedOwnedFallback(profile, 'legend', safeCatalog);

  // Legend enemies do NOT appear every match until the player owns >= 6 Legend balls.
  const effectiveBaseRarity =
    normalizedBaseRarity === 'legend' && ownedLegendCount < LEGEND_EVERY_MATCH_OWNED_THRESHOLD
      ? 'super_rare'
      : normalizedBaseRarity;

  const ownedCount =
    typeof countOwnedByRarityFn === 'function'
      ? countOwnedByRarityFn(effectiveBaseRarity)
      : countOwnedOwnedFallback(profile, effectiveBaseRarity, safeCatalog);

  let targetRarity = effectiveBaseRarity;
  if (rawRarity !== 'unique' && rawRarity !== 'mythic') {
    const nextRarity = getNextRarity(effectiveBaseRarity);
    const nextVsCandidates = nextRarity ? getVsPoolByRarity(nextRarity, safeCatalog) : [];
    const upgradeRoll = typeof rng === 'function' ? rng() : Math.random();
    const { upgraded } = resolveEnemyTargetRarity(
      effectiveBaseRarity,
      ownedCount,
      Boolean(nextRarity && nextVsCandidates.length > 0),
      upgradeRoll,
      luckMultiplier
    );
    if (upgraded && nextRarity) {
      targetRarity = nextRarity;
    }
  }

  let pool = getVsPoolByRarity(targetRarity, safeCatalog);
  if (pool.length === 0) {
    const startIdx = Math.max(0, RARITY_ORDER.indexOf(effectiveBaseRarity));
    for (let idx = startIdx; idx >= 0; idx -= 1) {
      const candidate = getVsPoolByRarity(RARITY_ORDER[idx], safeCatalog);
      if (candidate.length > 0) {
        pool = candidate;
        break;
      }
    }
  }
  if (pool.length === 0) {
    pool = Object.values(safeCatalog).filter((ball) => isBallAllowedInVs(ball));
  }
  if (pool.length === 0) return null;
  const roll = typeof rng === 'function' ? rng() : Math.random();
  const pickedIdx = Math.min(pool.length - 1, Math.max(0, Math.floor(roll * pool.length)));
  return pool[pickedIdx];
}

function countOwnedOwnedFallback(profile, rarity, catalog) {
  if (!profile || !Array.isArray(profile.ownedBalls)) return 0;
  return profile.ownedBalls.reduce((sum, id) => {
    const ball = resolveBallSpec(id, catalog);
    if (ball && ball.rarity === rarity) {
      return sum + (profile.ballCounts && profile.ballCounts[id] ? profile.ballCounts[id] : 1);
    }
    return sum;
  }, 0);
}

export function getGuaranteedPityRarity(profile, catalog) {
  const pityWins = normalizePityWins(profile.pityWins);
  const rarityCounts = countOwnedBallsByRarity(profile.ownedBalls, profile.ballCounts, catalog);
  const { sourceRarity, nextRarity } = resolveNextProgressionTarget(rarityCounts);
  if (!nextRarity) return null;
  if ((rarityCounts[sourceRarity] || 0) < 6) return null;
  const requiredWins = getRequiredWinsForRarity(nextRarity);
  if (requiredWins === null) return null;
  if (getVsPoolByRarity(nextRarity, catalog).length === 0) return null;
  return (pityWins[nextRarity] || 0) >= requiredWins ? nextRarity : null;
}

function roundStat2(num) {
  const decoded = decodeInfinityToken(num, 0);
  if (decoded === Infinity) return Infinity;
  if (!Number.isFinite(decoded)) return 0;
  return Math.round((decoded + Number.EPSILON) * 100) / 100;
}

function serializeUnit(unit) {
  return {
    uid: String(unit.uid || ''),
    ballId: String(unit.ballId || ''),
    isCloned: Boolean(unit.isCloned),
    name: String(unit.name || ''),
    rarity: String(unit.rarity || 'common'),
    level: Number(unit.level) || 1,
    maxHp: encodeInfinityToken(unit.maxHp ?? 1),
    hp: encodeInfinityToken(unit.hp ?? 0),
    atk: encodeInfinityToken(unit.atk ?? 0),
    multiHitCount: getAttackMultiHitCount(unit),
    usedFirstAoeAttack: Boolean(unit.usedFirstAoeAttack),
    weaponType: typeof unit.weaponType === 'string' ? unit.weaponType : '',
    attributes: Array.isArray(unit.attributes) ? [...unit.attributes] : [],
    sizeScale: Number(unit.sizeScale) || 1,
    piercing: Boolean(unit.piercing),
    isPhysical: unit.isPhysical !== false,
    revived: Boolean(unit.revived),
    exploded: Boolean(unit.exploded),
    summonedWall: Boolean(unit.summonedWall),
    spearTriggered: Boolean(unit.spearTriggered),
    isWall: Boolean(unit.isWall),
    isFlower: Boolean(unit.isFlower),
    isMinion: Boolean(unit.isMinion),
    isElfMinion: Boolean(unit.isElfMinion || unit.ballId === 'elf_minion'),
    stackCount: Number(unit.stackCount) || 1,
    ownerUid: String(unit.ownerUid || ''),
    spawnedMinions: Boolean(unit.spawnedMinions),
    parryTurns: Math.max(0, Number(unit.parryTurns) || 0),
    parryJustActivated: Boolean(unit.parryJustActivated),
    isPresentStack: Boolean(unit.isPresentStack),
    presentQueue: Array.isArray(unit.presentQueue) ? [...unit.presentQueue] : [],
    presentFrontTurnCounter: Math.max(0, Number(unit.presentFrontTurnCounter) || 0),
    spawnedByUid: String(unit.spawnedByUid || ''),
    blizzardCharge: Math.max(0, Math.min(4, Number(unit.blizzardCharge) || 0)),
    growthStage: typeof unit.growthStage === 'string' ? unit.growthStage : 'none',
    flowerSpawned: Boolean(unit.flowerSpawned),
    attacksMade: Number(unit.attacksMade) || 0,
    turnCounter: Number(unit.turnCounter) || 0,
    benchTurnCounter: Number(unit.benchTurnCounter) || 0,
    parryCounter: Number(unit.parryCounter) || 0,
    laserCharged: Boolean(unit.laserCharged),
    isHardened: Boolean(unit.isHardened),
    shieldHp: roundStat2(Math.max(0, Number(unit.shieldHp) || 0)),
    atkBuffTurns: Math.max(0, Number(unit.atkBuffTurns) || 0),
    atkBuffMultiplier: Number(unit.atkBuffMultiplier) || 1,
    presentAtkBuff: Boolean(unit.presentAtkBuff),
    presentMaxHpBoosted: Boolean(unit.presentMaxHpBoosted),
    chillGauge: roundStat2(Math.max(0, Math.min(1, Number(unit.chillGauge) || 0))),
    frostFreezeTurns: Math.max(0, Number(unit.frostFreezeTurns) || 0),
    yellowSynergyActive: Boolean(unit.yellowSynergyActive),
    atkDebuffTurns: Number(unit.atkDebuffTurns) || 0,
    atkMultiplier: Number(unit.atkMultiplier) || 1,
    missDebuffTurns: Number(unit.missDebuffTurns) || 0,
    burnTurns: Number(unit.burnTurns) || 0,
    heavyBurnChanceTurns: Number(unit.heavyBurnChanceTurns) || 0,
    iceTurns: Number(unit.iceTurns) || 0,
    stunTurns: Number(unit.stunTurns) || 0,
    eatenTurns: Number(unit.eatenTurns) || 0,
    eatenByUid: String(unit.eatenByUid || ''),
    eatenDigestDmg: encodeInfinityToken(unit.eatenDigestDmg ?? 0),
    titanAtkDebuffPct: roundStat2(Math.max(0, Math.min(0.5, Number(unit.titanAtkDebuffPct) || 0))),
    titanVulnPct: roundStat2(Math.max(0, Math.min(0.5, Number(unit.titanVulnPct) || 0))),
    titanMissChancePct: Math.max(0, Math.min(75, Math.floor(Number(unit.titanMissChancePct) || 0))),
    titanDebuffSources:
      unit.titanDebuffSources && typeof unit.titanDebuffSources === 'object'
        ? JSON.parse(JSON.stringify(unit.titanDebuffSources))
        : {},
    clockTick: Math.max(0, Math.min(24, Number(unit.clockTick) || 0)),
    poisonStacks: Math.max(0, Math.min(5, Number(unit.poisonStacks) || 0)),
    poisonHalfAtk: encodeInfinityToken(Math.max(0, decodeInfinityToken(unit.poisonHalfAtk, 0))),
    poisonTurns: Math.max(0, Number(unit.poisonTurns) || 0),
    oneShotPerfectCount: Math.min(1, Math.max(0, Number(unit.oneShotPerfectCount) || 0)),
    damageTakenVulnTurns: Math.max(0, Number(unit.damageTakenVulnTurns) || 0),
    damageTakenVulnMult: Number(unit.damageTakenVulnMult) || 1,
    glitchTurns: Math.max(0, Number(unit.glitchTurns) || 0),
    glitchMult: Math.max(1, Number(unit.glitchMult) || 1),
    glitchCopied: Boolean(unit.glitchCopied),
    honeyStacks: Math.max(0, Math.min(9, Math.floor(Number(unit.honeyStacks) || 0))),
    honeySkipNextTurn: Boolean(unit.honeySkipNextTurn),
    blackOreChips: Math.max(0, Math.min(2, Math.floor(Number(unit.blackOreChips) || 0))),
    blackOreOrigMaxHp: Number(unit.blackOreOrigMaxHp) || 0,
    blackOreOrigAtk: Number(unit.blackOreOrigAtk) || 0,
    blackOreTimeStopUsed: Boolean(unit.blackOreTimeStopUsed),
    lambCooked: Boolean(unit.lambCooked),
    hackerToolHits: Math.max(0, Math.floor(Number(unit.hackerToolHits) || 0)),
    adminRamoHijacked: Boolean(unit.adminRamoHijacked),
    confusedTurns: Math.max(0, Math.floor(Number(unit.confusedTurns) || 0)),
    confusedTurnCounter: Math.max(0, Math.floor(Number(unit.confusedTurnCounter) || 0)),
    frostDjAtkBonusPct: Math.max(0, Math.min(0.5, Number(unit.frostDjAtkBonusPct) || 0)),
    frostDjHpBonusPct: Math.max(0, Math.min(0.3, Number(unit.frostDjHpBonusPct) || 0)),
    frostDjBaseMaxHp: encodeInfinityToken(unit.frostDjBaseMaxHp ?? 0),
    frostDjBuffActive: Boolean(unit.frostDjBuffActive),
    fanbotAtkMult: Math.max(1, Number(unit.fanbotAtkMult) || 1),
    fanbotAppliedHpMult: Math.max(1, Number(unit.fanbotAppliedHpMult) || 1),
    fanbotTurnCounter: Math.max(0, Math.floor(Number(unit.fanbotTurnCounter) || 0)),
    fanbotDjBoostTurns: Math.max(0, Math.floor(Number(unit.fanbotDjBoostTurns) || 0)),
    medicBandages: Math.max(0, Math.floor(Number(unit.medicBandages) || 0)),
    titanTreeCharge: Math.max(0, Math.floor(Number(unit.titanTreeCharge) || 0)),
    titanTreeWitherUsed: Boolean(unit.titanTreeWitherUsed),
    isWithered: Boolean(unit.isWithered),
    witheredTurns: Math.max(0, Math.floor(Number(unit.witheredTurns) || 0)),
    isFlowerField: Boolean(unit.isFlowerField),
    flowerFieldCount: Math.max(0, Math.floor(Number(unit.flowerFieldCount) || 0)),
    eliteAbsorbReady: Boolean(unit.eliteAbsorbReady),
    medkitCount: Math.max(0, Math.floor(Number(unit.medkitCount) || 0)),
    plasticBoxTurns: Math.max(0, Math.floor(Number(unit.plasticBoxTurns) || 0)),
    plasticTransformForm: typeof unit.plasticTransformForm === 'string' ? unit.plasticTransformForm : '',
    dead: Boolean(unit.dead),
  };
}

export function serializeBattleState(battleState, battleSpeedIndex = 0) {
  if (!battleState || battleState.turn === 'finished') return null;
  if (battleState.isRaid || battleState.battleMode === 'raid') return null;
  if (!Array.isArray(battleState.playerTeam) || !Array.isArray(battleState.enemyTeam)) return null;

  const hasAlivePlayer = battleState.playerTeam.some((u) => u && !u.dead && !u.isWall);
  const hasAliveEnemy = battleState.enemyTeam.some((u) => u && !u.dead);
  if (!hasAlivePlayer || !hasAliveEnemy) return null;

  return {
    version: 1,
    savedAt: Date.now(),
    battleSpeedIndex: Number(battleSpeedIndex) === 1 ? 1 : 0,
    isEndless: Boolean(battleState.isEndless),
    battleMode: String(battleState.battleMode || (battleState.isEndless ? 'endless' : 'vs')),
    isChristmasBattle: Boolean(
      battleState.isChristmasBattle ||
      (battleState.battleMode && String(battleState.battleMode).startsWith('xmas_'))
    ),
    blizzardActionMode: battleState.blizzardActionMode === 'charge' ? 'charge' : 'attack',
    blackOreTimeStopTurns: Math.max(0, Math.floor(Number(battleState.blackOreTimeStopTurns) || 0)),
    wave: Math.max(1, Math.floor(Number(battleState.wave) || 1)),
    startWave: Math.max(1, Math.floor(Number(battleState.startWave) || 1)),
    storyStage: Math.max(0, Math.floor(Number(battleState.storyStage) || 0)),
    storyDifficulty: battleState.storyDifficulty === 'hard' ? 'hard' : 'normal',
    initialPlayerRoster: Array.isArray(battleState.initialPlayerRoster)
      ? battleState.initialPlayerRoster.map((r) => ({ ballId: String(r.ballId || ''), level: Number(r.level) || 1 }))
      : [],
    playerTeam: battleState.playerTeam.map(serializeUnit),
    enemyTeam: battleState.enemyTeam.map(serializeUnit),
    currentWord: battleState.currentWord
      ? {
          kana: String(battleState.currentWord.kana || ''),
          romaji: String(battleState.currentWord.romaji || ''),
        }
      : null,
    typedIndex: Math.max(0, Number(battleState.typedIndex) || 0),
    perfectStreak: Math.max(0, Number(battleState.perfectStreak) || 0),
    comboShield: Math.max(0, Math.min(TYPING_SHIELD_ABSOLUTE_MAX, Number(battleState.comboShield) || 0)),
    wordHadMistake: Boolean(battleState.wordHadMistake),
    wordsCompleted: Math.max(0, Number(battleState.wordsCompleted) || 0),
    perfectWordsCount: Math.max(0, Number(battleState.perfectWordsCount) || 0),
    maxMultiplierReached: Number(battleState.maxMultiplierReached) || 1,
    pendingPresentRewards: Array.isArray(battleState.pendingPresentRewards)
      ? battleState.pendingPresentRewards.filter(Boolean)
      : [],
    turn: battleState.turn === 'enemy' ? 'enemy' : 'player',
  };
}

function deserializeUnit(raw, catalog, wallSvg, fallbackBallId, flowerSvg = '') {
  if (!raw || typeof raw !== 'object') return null;
  const isWall = Boolean(raw.isWall);
  const isFlowerField = !isWall && (Boolean(raw.isFlowerField) || raw.ballId === 'flower_field');
  const isFlower = !isWall && !isFlowerField && (Boolean(raw.isFlower) || raw.ballId === 'flower');
  const isPresentStack = !isWall && !isFlowerField && !isFlower && (Boolean(raw.isPresentStack) || raw.ballId === 'present_stack');
  const isElfMinion = !isWall && !isFlowerField && !isFlower && !isPresentStack && (Boolean(raw.isElfMinion) || raw.ballId === 'elf_minion');
  const isMinion = !isWall && !isFlowerField && !isFlower && !isPresentStack && !isElfMinion && (Boolean(raw.isMinion) || raw.ballId === 'evo_titan_raid_minion');
  const isRaidBoss = !isWall && !isFlowerField && !isFlower && !isPresentStack && !isMinion && !isElfMinion && raw.ballId === 'titan_raid_ball';
  const isSummonedToken = isWall || isFlowerField || isFlower || isPresentStack || isMinion || isElfMinion;
  const catalogBall = isSummonedToken
    ? null
    : isRaidBoss
      ? TITAN_RAID_BOSS_SPEC
      : resolveBallSpec(raw.ballId, catalog) || resolveBallSpec(fallbackBallId, catalog);
  if (!isSummonedToken && !catalogBall) return null;

  const baseId = !isSummonedToken ? (catalogBall.baseBallId || getBaseBallId(catalogBall.id)) : '';
  const unitLevel = Math.max(1, Math.min(60, Math.floor(Number(raw.level) || 1)));
  const presentQueue = isPresentStack && Array.isArray(raw.presentQueue)
    ? raw.presentQueue.filter((c) => c === 'red' || c === 'blue' || c === 'yellow')
    : [];
  const scaled = isSummonedToken
    ? {
        hp: isFlowerField ? Math.max(1, Number(raw.maxHp) || 12.25) : isFlower ? 10 : isPresentStack ? Math.max(8, presentQueue.length * 8) : isMinion ? Math.max(0.5, Number(raw.maxHp) || 9.17) : isElfMinion ? Math.max(1, Number(raw.maxHp) || 23) : 1,
        atk: isWall ? 0 : isFlowerField ? Math.max(0.1, Number(raw.atk) || 1.5) : isPresentStack ? Math.max(0, presentQueue.length) : isMinion ? Math.max(0.1, Number(raw.atk) || 1.4) : isElfMinion ? Math.max(0.1, Number(raw.atk) || 0.8) : 1,
      }
    : computeScaledStatsForLevel(catalogBall.hp, catalogBall.atk, unitLevel);
  const rawHp = decodeInfinityToken(raw.hp, 0);
  const rawMaxHp = decodeInfinityToken(raw.maxHp, 0);
  const hp = rawHp === Infinity ? Infinity : Math.max(0, rawHp);
  const maxHp = rawMaxHp === Infinity ? Infinity : Math.max(1, rawMaxHp || scaled.hp);
  const yellowSynergyActive = Boolean(!isSummonedToken && baseId === 'yellow_laser_ball' && raw.yellowSynergyActive);
  const oneShotBoost =
    !isSummonedToken && baseId === 'one_shot_ball'
      ? Math.min(1, Math.max(0, Number(raw.oneShotPerfectCount) || 0))
      : 0;
  const baseAtk = isWall
    ? 0
    : isFlowerField
      ? Math.max(0.1, Number(raw.atk) || scaled.atk)
      : isFlower
        ? 1
        : isPresentStack
          ? Math.max(0, presentQueue.length)
          : isMinion || isElfMinion
            ? Math.max(0.1, Number(raw.atk) || scaled.atk)
            : scaled.atk === Infinity
              ? Infinity
              : yellowSynergyActive
                ? roundStat2(scaled.atk * 1.5)
                : scaled.atk;
  return {
    uid: String(raw.uid || ''),
    ballId: isWall ? 'wood_wall' : isFlowerField ? 'flower_field' : isFlower ? 'flower' : isPresentStack ? 'present_stack' : isMinion ? 'evo_titan_raid_minion' : isElfMinion ? 'elf_minion' : catalogBall.id,
    isCloned: Boolean(!isSummonedToken && (raw.isCloned || catalogBall.isCloned)),
    name: isWall ? String(raw.name || '木の壁') : isFlowerField ? String(raw.name || '花畑') : isFlower ? String(raw.name || '花') : isPresentStack ? String(raw.name || 'プレゼントの塊') : isMinion ? String(raw.name || 'エボタイタン子分') : isElfMinion ? String(raw.name || 'エルフ') : catalogBall.name,
    rarity: isSummonedToken ? String(raw.rarity || (isFlowerField ? 'legend' : isFlower ? 'rare' : isPresentStack ? 'mythic' : isMinion ? 'unique' : isElfMinion ? 'unique' : 'uncommon')) : catalogBall.rarity,
    level: unitLevel,
    maxHp,
    hp,
    baseAtk,
    atk: isWall
      ? 0
      : isFlowerField
        ? baseAtk
        : isFlower
          ? 1
          : isPresentStack
            ? Math.max(0, presentQueue.length)
            : isMinion || isElfMinion
              ? baseAtk
              : baseAtk === Infinity
                ? Infinity
                : baseId === 'one_shot_ball'
                  ? Math.round(baseAtk * (oneShotBoost > 0 ? 1.1 : 1) * 100) / 100
                  : baseAtk,
    multiHitCount: isElfMinion
      ? 3
      : isSummonedToken
        ? 1
        : getAttackMultiHitCount({ ...raw, ballId: catalogBall.id, level: unitLevel }),
    stackCount: Number(raw.stackCount) || 1,
    ownerUid: String(raw.ownerUid || ''),
    usedFirstAoeAttack: Boolean(raw.usedFirstAoeAttack),
    sizeScale: Number(raw.sizeScale ?? catalogBall?.sizeScale) || 1,
    weaponType: isSummonedToken
      ? ''
      : String(raw.weaponType ?? catalogBall?.weaponType ?? ''),
    attributes: isSummonedToken ? (isMinion ? ['2T毎2回連続攻撃'] : isElfMinion ? ['召喚エルフ', '3回攻撃', '3T毎HP10%回復'] : isFlowerField ? ['花畑'] : []) : Array.isArray(catalogBall.attributes) ? [...catalogBall.attributes] : [],
    piercing: isSummonedToken ? false : Boolean(catalogBall.piercing),
    isPhysical: isWall ? false : isFlowerField || isFlower || isPresentStack || isMinion || isElfMinion ? true : catalogBall.isPhysical !== false,
    svg: isWall ? wallSvg : isFlowerField ? FLOWER_FIELD_UNIT_SVG : isFlower ? (flowerSvg || wallSvg) : isPresentStack ? getPresentBoxSvg(presentQueue[0] || 'red') : isMinion ? EVO_TITAN_RAID_MINION_SVG : isElfMinion ? (ELF_MINION_SPEC?.svg || '') : catalogBall.svg,
    revived: Boolean(raw.revived),
    exploded: Boolean(raw.exploded),
    summonedWall: Boolean(raw.summonedWall),
    spearTriggered: Boolean(raw.spearTriggered),
    isWall,
    isFlowerField,
    isFlower,
    isMinion: Boolean(isMinion || isElfMinion),
    isElfMinion,
    spawnedMinions: Boolean(raw.spawnedMinions),
    parryTurns: Math.max(0, Number(raw.parryTurns) || 0),
    parryJustActivated: Boolean(raw.parryJustActivated),
    isPresentStack,
    presentQueue,
    presentFrontTurnCounter: Math.max(0, Number(raw.presentFrontTurnCounter) || 0),
    spawnedByUid: String(raw.spawnedByUid || ''),
    blizzardCharge: Math.max(0, Math.min(4, Number(raw.blizzardCharge) || 0)),
    growthStage: typeof raw.growthStage === 'string' ? raw.growthStage : 'none',
    flowerSpawned: Boolean(raw.flowerSpawned),
    attacksMade: Math.max(0, Number(raw.attacksMade) || 0),
    turnCounter: Math.max(0, Number(raw.turnCounter) || 0),
    benchTurnCounter: Math.max(0, Number(raw.benchTurnCounter) || 0),
    parryCounter: Math.max(0, Number(raw.parryCounter) || 0),
    laserCharged: Boolean(raw.laserCharged),
    isHardened: Boolean(raw.isHardened),
    shieldHp: roundStat2(Math.max(0, Number(raw.shieldHp) || 0)),
    atkBuffTurns: Math.max(0, Number(raw.atkBuffTurns) || 0),
    atkBuffMultiplier: Number(raw.atkBuffMultiplier) || 1,
    presentAtkBuff: Boolean(raw.presentAtkBuff),
    presentMaxHpBoosted: Boolean(raw.presentMaxHpBoosted),
    chillGauge: roundStat2(Math.max(0, Math.min(1, Number(raw.chillGauge) || 0))),
    frostFreezeTurns: Math.max(0, Number(raw.frostFreezeTurns) || 0),
    yellowSynergyActive,
    atkDebuffTurns: Math.max(0, Number(raw.atkDebuffTurns) || 0),
    atkMultiplier: Number(raw.atkMultiplier) || 1,
    missDebuffTurns: Math.max(0, Number(raw.missDebuffTurns) || 0),
    burnTurns: Math.max(0, Number(raw.burnTurns) || 0),
    heavyBurnChanceTurns: Math.max(0, Number(raw.heavyBurnChanceTurns) || 0),
    iceTurns: Math.max(0, Number(raw.iceTurns) || 0),
    stunTurns: Math.max(0, Number(raw.stunTurns) || 0),
    eatenTurns: Math.max(0, Number(raw.eatenTurns) || 0),
    eatenByUid: String(raw.eatenByUid || ''),
    eatenDigestDmg: Math.max(0, decodeInfinityToken(raw.eatenDigestDmg, 0)),
    titanAtkDebuffPct: roundStat2(Math.max(0, Math.min(0.5, Number(raw.titanAtkDebuffPct) || 0))),
    titanVulnPct: roundStat2(Math.max(0, Math.min(0.5, Number(raw.titanVulnPct) || 0))),
    titanMissChancePct: Math.max(0, Math.min(75, Math.floor(Number(raw.titanMissChancePct) || 0))),
    titanDebuffSources:
      raw.titanDebuffSources && typeof raw.titanDebuffSources === 'object'
        ? JSON.parse(JSON.stringify(raw.titanDebuffSources))
        : {},
    clockTick: Math.max(0, Math.min(24, Number(raw.clockTick) || 0)),
    poisonStacks: Math.max(0, Math.min(5, Number(raw.poisonStacks) || 0)),
    poisonHalfAtk: Math.max(0, decodeInfinityToken(raw.poisonHalfAtk, 0)),
    poisonTurns: Math.max(0, Number(raw.poisonTurns) || 0),
    oneShotPerfectCount: oneShotBoost,
    damageTakenVulnTurns: Math.max(0, Number(raw.damageTakenVulnTurns) || 0),
    damageTakenVulnMult: Number(raw.damageTakenVulnMult) || 1,
    glitchTurns: Math.max(0, Number(raw.glitchTurns) || 0),
    glitchMult: Math.max(1, Number(raw.glitchMult) || 1),
    glitchCopied: Boolean(raw.glitchCopied),
    honeyStacks: Math.max(0, Math.min(9, Math.floor(Number(raw.honeyStacks) || 0))),
    honeySkipNextTurn: Boolean(raw.honeySkipNextTurn),
    blackOreChips: Math.max(0, Math.min(2, Math.floor(Number(raw.blackOreChips) || 0))),
    blackOreOrigMaxHp: Number(raw.blackOreOrigMaxHp) || 0,
    blackOreOrigAtk: Number(raw.blackOreOrigAtk) || 0,
    blackOreTimeStopUsed: Boolean(raw.blackOreTimeStopUsed),
    lambCooked: Boolean(raw.lambCooked),
    hackerToolHits: Math.max(0, Math.floor(Number(raw.hackerToolHits) || 0)),
    adminRamoHijacked: Boolean(raw.adminRamoHijacked),
    confusedTurns: Math.max(0, Math.floor(Number(raw.confusedTurns) || 0)),
    confusedTurnCounter: Math.max(0, Math.floor(Number(raw.confusedTurnCounter) || 0)),
    frostDjAtkBonusPct: Math.max(0, Math.min(0.5, Number(raw.frostDjAtkBonusPct) || 0)),
    frostDjHpBonusPct: Math.max(0, Math.min(0.3, Number(raw.frostDjHpBonusPct) || 0)),
    frostDjBaseMaxHp: Math.max(0, decodeInfinityToken(raw.frostDjBaseMaxHp, 0)),
    frostDjBuffActive: Boolean(raw.frostDjBuffActive),
    fanbotAtkMult: Math.max(1, Number(raw.fanbotAtkMult) || 1),
    fanbotAppliedHpMult: Math.max(1, Number(raw.fanbotAppliedHpMult) || 1),
    fanbotTurnCounter: Math.max(0, Math.floor(Number(raw.fanbotTurnCounter) || 0)),
    fanbotDjBoostTurns: Math.max(0, Math.floor(Number(raw.fanbotDjBoostTurns) || 0)),
    medicBandages: Math.max(0, Math.floor(Number(raw.medicBandages) || 0)),
    titanTreeCharge: Math.max(0, Math.floor(Number(raw.titanTreeCharge) || 0)),
    titanTreeWitherUsed: Boolean(raw.titanTreeWitherUsed),
    isWithered: Boolean(raw.isWithered),
    witheredTurns: Math.max(0, Math.floor(Number(raw.witheredTurns) || 0)),
    flowerFieldCount: Math.max(0, Math.floor(Number(raw.flowerFieldCount) || 0)),
    eliteAbsorbReady: Boolean(raw.eliteAbsorbReady),
    medkitCount: Math.max(0, Math.floor(Number(raw.medkitCount) || 0)),
    plasticBoxTurns: Math.max(0, Math.floor(Number(raw.plasticBoxTurns) || 0)),
    plasticTransformForm: typeof raw.plasticTransformForm === 'string' ? raw.plasticTransformForm : '',
    dead: Boolean(raw.dead) || hp <= 0,
  };
}

export function deserializeBattleState(snapshot, catalog, wallSvg, fallbackBallId, pickFallbackWord, flowerSvg = '') {
  if (!snapshot || typeof snapshot !== 'object') return null;
  if (!Array.isArray(snapshot.playerTeam) || !Array.isArray(snapshot.enemyTeam)) return null;
  if (snapshot.playerTeam.length === 0 || snapshot.enemyTeam.length === 0) return null;

  const playerTeam = snapshot.playerTeam
    .map((u) => deserializeUnit(u, catalog, wallSvg, fallbackBallId, flowerSvg))
    .filter(Boolean);
  const enemyTeam = snapshot.enemyTeam
    .map((u) => deserializeUnit(u, catalog, wallSvg, fallbackBallId, flowerSvg))
    .filter(Boolean);

  if (playerTeam.length === 0 || enemyTeam.length === 0) return null;
  const hasAlivePlayer = playerTeam.some((u) => !u.dead && !u.isWall);
  const hasAliveEnemy = enemyTeam.some((u) => !u.dead);
  if (!hasAlivePlayer || !hasAliveEnemy) return null;

  let currentWord =
    snapshot.currentWord &&
    typeof snapshot.currentWord.kana === 'string' &&
    typeof snapshot.currentWord.romaji === 'string' &&
    snapshot.currentWord.romaji.length > 0
      ? { kana: snapshot.currentWord.kana, romaji: snapshot.currentWord.romaji }
      : null;

  let typedIndex = Math.max(0, Math.floor(Number(snapshot.typedIndex) || 0));
  let wordHadMistake = Boolean(snapshot.wordHadMistake);

  if (!currentWord || typedIndex >= currentWord.romaji.length) {
    currentWord = typeof pickFallbackWord === 'function' ? pickFallbackWord(currentWord?.romaji || null) : currentWord;
    if (!currentWord || !currentWord.romaji) return null;
    typedIndex = 0;
    wordHadMistake = false;
  }

  const perfectStreak = Math.max(0, Math.floor(Number(snapshot.perfectStreak) || 0));
  const comboShield =
    perfectStreak > 0
      ? Math.max(1, Math.min(TYPING_SHIELD_ABSOLUTE_MAX, Math.floor(Number(snapshot.comboShield) || 0)))
      : 0;

  return {
    battleSpeedIndex: Number(snapshot.battleSpeedIndex) === 1 ? 1 : 0,
    battleState: {
      isEndless: Boolean(snapshot.isEndless),
      battleMode: snapshot.battleMode || (snapshot.isEndless ? 'endless' : 'vs'),
      isChristmasBattle:
        Boolean(snapshot.isChristmasBattle) ||
        (Boolean(snapshot.battleMode) && String(snapshot.battleMode).startsWith('xmas_')),
      blizzardActionMode: snapshot.blizzardActionMode === 'charge' ? 'charge' : 'attack',
      blackOreTimeStopTurns: Math.max(0, Math.floor(Number(snapshot.blackOreTimeStopTurns) || 0)),
      wave: Math.max(1, Math.floor(Number(snapshot.wave) || 1)),
      startWave: Math.max(1, Math.floor(Number(snapshot.startWave) || 1)),
      storyStage: Math.max(0, Math.floor(Number(snapshot.storyStage) || 0)),
      storyDifficulty: snapshot.storyDifficulty === 'hard' ? 'hard' : 'normal',
      initialPlayerRoster: Array.isArray(snapshot.initialPlayerRoster)
        ? snapshot.initialPlayerRoster.map((r) => ({ ballId: String(r.ballId || ''), level: Number(r.level) || 1 }))
        : [],
      playerTeam,
      enemyTeam,
      currentWord,
      typedIndex,
      perfectStreak,
      comboShield,
      wordHadMistake,
      wordsCompleted: Math.max(0, Math.floor(Number(snapshot.wordsCompleted) || 0)),
      perfectWordsCount: Math.max(0, Math.floor(Number(snapshot.perfectWordsCount) || 0)),
      maxMultiplierReached: Math.max(
        1,
        Number(snapshot.maxMultiplierReached) || getPerfectMultiplier(perfectStreak)
      ),
      pendingPresentRewards: Array.isArray(snapshot.pendingPresentRewards)
        ? snapshot.pendingPresentRewards.filter(Boolean)
        : [],
      turn: 'player',
      isResolvingTurn: false,
      rewardClaimed: false,
    },
  };
}
