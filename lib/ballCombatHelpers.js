import { getBaseBallId } from '../assets/ballImages.js';

export const RARITY_UPGRADE_CHANCES = Object.freeze({
  common: 0.1, // 10% -> uncommon when >= 6 common owned
  uncommon: 0.025, // 2.5% -> rare when >= 6 uncommon owned
  rare: 0.0125, // 1.25% -> super_rare when >= 6 rare owned
  super_rare: 0.005, // 0.5% -> legend
});

export const SHIELD_BALL_GAIN = 5;
export const AXE_BUFF_MULTIPLIER = 1.75;
export const AXE_BUFF_TURNS = 2;
export const IRON_SPIKE_COUNT = 8;
export const FROST_CHILL_STEP = 0.25;
export const FROST_CHILL_MAX = 1;
export const FROST_FREEZE_TURNS = 2;
export const PRESENT_TYPING_SHIELD_GAIN = 3;
export const PRESENT_ATK_BUFF_MULTIPLIER = 1.5;
export const PRESENT_MAX_HP_RATIO = 0.1;
export const PRESENT_GIFT_TYPES = Object.freeze(['typing_shield', 'ally_atk_buff', 'max_hp_boost']);

export function roundStat(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatStat(num) {
  const rounded = roundStat(num);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

export function getAttackMultiHitCount(unitOrBall) {
  if (!unitOrBall || typeof unitOrBall !== 'object') return 1;
  const explicit = Number(unitOrBall.multiHitCount);
  if (Number.isFinite(explicit) && explicit >= 1) {
    return Math.floor(explicit);
  }
  const baseId = getBaseBallId(unitOrBall.ballId || unitOrBall.id || '');
  return baseId === 'present_elf_ball' ? 3 : 1;
}

export function formatAtkDisplay(atk, unitOrBall = null) {
  const hitCount = getAttackMultiHitCount(unitOrBall);
  const formattedAtk = formatStat(atk);
  return hitCount > 1 ? `${formattedAtk}×${hitCount}` : formattedAtk;
}

export function computeScaledStatsForLevel(baseHp, baseAtk, level) {
  const safeLv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  return {
    level: safeLv,
    hp: roundStat((Number(baseHp) || 1) * Math.pow(1.0185, safeLv - 1)),
    atk: roundStat((Number(baseAtk) || 0) * (1 + Math.floor((safeLv - 1) / 10) * 0.4)),
  };
}

export function getRarityUpgradeChance(baseRarity) {
  return RARITY_UPGRADE_CHANCES[baseRarity] || 0;
}

export function resolveEnemyTargetRarity(baseRarity, ownedOfBaseRarity, nextRarityExists, roll = Math.random()) {
  if (!nextRarityExists || ownedOfBaseRarity < 6) {
    return { upgraded: false, chance: 0 };
  }
  const chance = getRarityUpgradeChance(baseRarity);
  if (chance > 0 && roll < chance) {
    return { upgraded: true, chance };
  }
  return { upgraded: false, chance };
}

export function applyDamageWithShield(unit, rawDamage) {
  if (!unit || unit.dead) {
    return {
      shieldAbsorbed: 0,
      hpDamage: 0,
      totalDamage: 0,
      remainingShield: 0,
      hp: 0,
      died: Boolean(unit?.dead),
    };
  }
  const safeDmg = Math.max(0, roundStat(Number(rawDamage) || 0));
  if (safeDmg <= 0) {
    return {
      shieldAbsorbed: 0,
      hpDamage: 0,
      totalDamage: 0,
      remainingShield: roundStat(Math.max(0, Number(unit.shieldHp) || 0)),
      hp: roundStat(Math.max(0, Number(unit.hp) || 0)),
      died: Boolean(unit.dead),
    };
  }
  const prevShield = Math.max(0, Number(unit.shieldHp) || 0);
  const shieldAbsorbed = Math.min(prevShield, safeDmg);
  const remainingShield = roundStat(Math.max(0, prevShield - shieldAbsorbed));
  unit.shieldHp = remainingShield;

  const leftoverDamage = roundStat(Math.max(0, safeDmg - shieldAbsorbed));
  const prevHp = Math.max(0, Number(unit.hp) || 0);
  const nextHp = Math.max(0, roundStat(prevHp - leftoverDamage));
  const hpDamage = roundStat(prevHp - nextHp);
  unit.hp = nextHp;
  if (nextHp <= 0) {
    unit.hp = 0;
    unit.dead = true;
  }
  return {
    shieldAbsorbed: roundStat(shieldAbsorbed),
    hpDamage,
    totalDamage: roundStat(shieldAbsorbed + hpDamage),
    remainingShield,
    hp: unit.hp,
    died: Boolean(unit.dead),
  };
}

export function computeBandageSelfHeal(maxHp) {
  if (!Number.isFinite(maxHp) || maxHp <= 0) return 0;
  return Math.min(8, roundStat(maxHp * 0.18));
}

export function computeBandageAllyHeal(allyMaxHp) {
  if (!Number.isFinite(allyMaxHp) || allyMaxHp <= 0) return 0;
  return roundStat(allyMaxHp * 0.15);
}

export function applyHealToUnit(unit, rawHealAmount) {
  if (!unit || unit.dead || rawHealAmount <= 0) return 0;
  const nextHp = Math.min(unit.maxHp, roundStat(unit.hp + rawHealAmount));
  const healed = roundStat(nextHp - unit.hp);
  unit.hp = nextHp;
  return healed > 0 ? healed : 0;
}

export function resolveParryOnDefender(defender, incomingDamage, { isPhysical = true, isPiercing = false } = {}) {
  if (!defender || defender.dead || getBaseBallId(defender.ballId) !== 'sword_ball') {
    return { parried: false, parryAttempted: false, bypassedByPierce: false, reflectedDamage: 0 };
  }
  defender.parryCounter = (defender.parryCounter || 0) + 1;
  if (defender.parryCounter % 4 !== 0) {
    return { parried: false, parryAttempted: false, bypassedByPierce: false, reflectedDamage: 0 };
  }
  // 4th incoming attack triggers Parry attempt!
  if (!isPhysical || isPiercing) {
    return { parried: false, parryAttempted: true, bypassedByPierce: true, reflectedDamage: 0 };
  }
  return {
    parried: true,
    parryAttempted: true,
    bypassedByPierce: false,
    reflectedDamage: roundStat(incomingDamage * 0.5),
  };
}

export function doesFrontAbilitySkipAttack(ballId, turnCounter) {
  if (!Number.isFinite(turnCounter) || turnCounter <= 0) return false;
  const baseId = getBaseBallId(ballId);
  if (baseId === 'stone_ball' && turnCounter % 3 === 0) return true;
  if (baseId === 'laser_ball' && turnCounter % 3 === 0) return true;
  if (baseId === 'red_laser_ball' && turnCounter % 3 !== 0) return true;
  return false;
}

export function advanceTreeBallGrowth(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'tree_ball' || unit.flowerSpawned) {
    return {
      stage: unit?.growthStage || 'none',
      changed: false,
      shouldSpawnFlower: false,
    };
  }
  if (unit.turnCounter === 1) {
    unit.growthStage = 'seed';
    return { stage: 'seed', changed: true, shouldSpawnFlower: false };
  }
  if (unit.turnCounter === 2) {
    unit.growthStage = 'sprout';
    return { stage: 'sprout', changed: true, shouldSpawnFlower: false };
  }
  if (unit.turnCounter >= 3) {
    unit.growthStage = 'bloomed';
    unit.flowerSpawned = true;
    return { stage: 'bloomed', changed: true, shouldSpawnFlower: true };
  }
  return {
    stage: unit.growthStage || 'none',
    changed: false,
    shouldSpawnFlower: false,
  };
}

export function clearTreeGrowthOnDefeat(unit) {
  if (!unit || getBaseBallId(unit.ballId) !== 'tree_ball') return false;
  if (!unit.flowerSpawned && unit.growthStage && unit.growthStage !== 'none') {
    unit.growthStage = 'none';
    return true;
  }
  return false;
}

export function computeSpearDeathStrike(dyingUnit, opposingTeam) {
  if (!dyingUnit || getBaseBallId(dyingUnit.ballId) !== 'spear_ball' || dyingUnit.spearTriggered) {
    return [];
  }
  if (!Array.isArray(opposingTeam)) return [];
  const livingTargets = opposingTeam.filter((u) => u && !u.dead).slice(0, 2);
  if (livingTargets.length === 0) return [];
  dyingUnit.spearTriggered = true;
  const baseDamage = (Number(dyingUnit.atk) || 0) * 1.5;
  return livingTargets.map((target, idx) => {
    const rawDmg = target.isHardened ? baseDamage * 0.5 : baseDamage;
    return {
      target,
      position: idx === 0 ? 'front' : 'second',
      damage: roundStat(rawDmg),
      wasHalved: Boolean(target.isHardened),
    };
  });
}

export const MAGICIAN_SPELLS = Object.freeze({
  fire: {
    id: 'fire',
    label: '炎攻撃',
    atkMultiplier: 1.5,
    burnTurns: 2,
    iceTurns: 0,
    stunTurns: 0,
    summary: '攻撃力1.5倍 ＋ 2ターン火（毎ターン1ダメージ）',
  },
  ice: {
    id: 'ice',
    label: '氷攻撃',
    atkMultiplier: 1.0,
    burnTurns: 0,
    iceTurns: 3,
    stunTurns: 0,
    summary: '3ターン氷（毎ターン0.8ダメージ ＋ 35%で行動不能）',
  },
  thunder: {
    id: 'thunder',
    label: '雷攻撃',
    atkMultiplier: 1.3,
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 1,
    summary: '攻撃力1.3倍 ＋ 1ターンスタン（行動不能）',
  },
});

export const MAGICIAN_SPELL_ORDER = Object.freeze(['fire', 'ice', 'thunder']);

export function shouldTriggerMagicianSpell(attacker) {
  if (!attacker || attacker.dead || getBaseBallId(attacker.ballId) !== 'magician_ball') return false;
  return ((attacker.attacksMade || 0) + 1) % 5 === 0;
}

export function getNextMagicianSpell(attacker) {
  const triggerIndex = Math.floor(Math.max(0, Number(attacker?.attacksMade) || 0) / 5);
  return MAGICIAN_SPELL_ORDER[triggerIndex % MAGICIAN_SPELL_ORDER.length];
}

export function pickRandomMagicianSpell(roll = Math.random()) {
  const keys = MAGICIAN_SPELL_ORDER;
  const idx = Math.min(keys.length - 1, Math.max(0, Math.floor(roll * keys.length)));
  return keys[idx];
}

export function applyOneShotMistake(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'one_shot_ball') {
    return { triggered: false, damage: 0, died: false, lostAtkBoost: false };
  }
  const prevHp = Number(unit.hp) || 0;
  const nextHp = Math.max(0, roundStat(prevHp - 1));
  const actualDamage = roundStat(prevHp - nextHp);
  unit.hp = nextHp;

  let lostAtkBoost = false;
  if ((Number(unit.oneShotPerfectCount) || 0) > 0) {
    const baseAtk = Number(unit.baseAtk) > 0 ? Number(unit.baseAtk) : roundStat((Number(unit.atk) || 0) / 1.1);
    unit.baseAtk = baseAtk;
    unit.atk = roundStat(baseAtk);
    unit.oneShotPerfectCount = 0;
    lostAtkBoost = true;
  }

  if (nextHp <= 0) {
    unit.hp = 0;
    unit.dead = true;
  }
  return {
    triggered: true,
    damage: actualDamage,
    died: Boolean(unit.dead),
    lostAtkBoost,
  };
}

export function applyOneShotPerfect(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'one_shot_ball') {
    return { triggered: false, healed: 0, newAtk: unit?.atk || 0, atkBoostApplied: false };
  }
  const healed = applyHealToUnit(unit, 0.5);
  const alreadyBoosted = (Number(unit.oneShotPerfectCount) || 0) >= 1;
  const baseAtk =
    Number(unit.baseAtk) > 0
      ? Number(unit.baseAtk)
      : alreadyBoosted
        ? roundStat((Number(unit.atk) || 0) / 1.1)
        : Number(unit.atk) || 0;
  unit.baseAtk = baseAtk;

  unit.atk = roundStat(baseAtk * 1.1);
  unit.oneShotPerfectCount = 1;

  return {
    triggered: true,
    healed,
    newAtk: unit.atk,
    atkBoostApplied: !alreadyBoosted,
  };
}

export function resolveShieldGainOnTurn(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'shield_ball') {
    return { gained: false, amount: 0, shieldHp: Math.max(0, Number(unit?.shieldHp) || 0) };
  }
  if ((Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 3 === 0) {
    unit.shieldHp = roundStat(Math.max(0, Number(unit.shieldHp) || 0) + SHIELD_BALL_GAIN);
    return { gained: true, amount: SHIELD_BALL_GAIN, shieldHp: unit.shieldHp };
  }
  return { gained: false, amount: 0, shieldHp: Math.max(0, Number(unit.shieldHp) || 0) };
}

export function resolveAxeBuffOnTurn(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'axe_ball') {
    return { applied: false, multiplier: 1, turns: 0 };
  }
  if ((Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 4 === 0) {
    unit.atkBuffTurns = AXE_BUFF_TURNS;
    unit.atkBuffMultiplier = AXE_BUFF_MULTIPLIER;
    return { applied: true, multiplier: AXE_BUFF_MULTIPLIER, turns: AXE_BUFF_TURNS };
  }
  return {
    applied: false,
    multiplier: Number(unit.atkBuffMultiplier) || 1,
    turns: Number(unit.atkBuffTurns) || 0,
  };
}

export function shouldTriggerIronSpikes(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'iron_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 3 === 0;
}

export function computeIronSpikeStrikes(attacker, opposingTeam, multiplier = 1) {
  if (!attacker || attacker.dead || !Array.isArray(opposingTeam)) {
    return { triggered: false, spikeBaseDamage: 0, totalSpikes: 0, targetHits: [], strikes: [] };
  }
  const effectiveAtk = getEffectiveUnitAtk(attacker);
  const spikeBaseDamage = roundStat((effectiveAtk / 3) * (Number(multiplier) || 1));
  const targetHitsMap = new Map();
  const strikes = [];
  let rrCursor = 0;

  for (let i = 0; i < IRON_SPIKE_COUNT; i += 1) {
    const living = opposingTeam.filter((u) => u && !u.dead);
    if (living.length === 0) break;
    const target = living[rrCursor % living.length];
    rrCursor += 1;
    const rawSpikeDmg = target.isHardened ? roundStat(spikeBaseDamage * 0.5) : spikeBaseDamage;
    const dmgRes = applyDamageWithShield(target, rawSpikeDmg);
    strikes.push({
      spikeIndex: i,
      target,
      targetUid: target.uid,
      damage: dmgRes.totalDamage,
      hpDamage: dmgRes.hpDamage,
      shieldAbsorbed: dmgRes.shieldAbsorbed,
      remainingShield: dmgRes.remainingShield,
      hp: target.hp,
      died: dmgRes.died,
      wasHalved: Boolean(target.isHardened),
    });
    if (!targetHitsMap.has(target)) {
      targetHitsMap.set(target, {
        target,
        targetUid: target.uid,
        hitCount: 0,
        damage: 0,
        hpDamage: 0,
        shieldAbsorbed: 0,
        remainingShield: target.shieldHp || 0,
        hp: target.hp,
        died: false,
        wasHalved: Boolean(target.isHardened),
      });
    }
    const entry = targetHitsMap.get(target);
    entry.hitCount += 1;
    entry.damage = roundStat(entry.damage + dmgRes.totalDamage);
    entry.hpDamage = roundStat(entry.hpDamage + dmgRes.hpDamage);
    entry.shieldAbsorbed = roundStat(entry.shieldAbsorbed + dmgRes.shieldAbsorbed);
    entry.remainingShield = dmgRes.remainingShield;
    entry.hp = target.hp;
    entry.died = entry.died || dmgRes.died;
  }

  return {
    triggered: strikes.length > 0,
    spikeBaseDamage,
    totalSpikes: IRON_SPIKE_COUNT,
    targetHits: Array.from(targetHitsMap.values()),
    strikes,
  };
}

export function shouldTriggerYellowLaserStun(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'yellow_laser_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 6 === 0;
}

export function hasRedLaserSynergyInTeam(team) {
  if (!Array.isArray(team)) return false;
  return team.some(
    (u) => u && !u.isWall && !u.isFlower && getBaseBallId(u.ballId || u.id) === 'red_laser_ball'
  );
}

export function applyFrostChillOnHit(target) {
  if (!target || target.dead) {
    return { applied: false, blockedByFreeze: false, chillGauge: 0, frozeTriggered: false, freezeTurns: 0 };
  }
  if ((Number(target.frostFreezeTurns) || 0) > 0) {
    return {
      applied: false,
      blockedByFreeze: true,
      chillGauge: roundStat(Math.max(0, Number(target.chillGauge) || 0)),
      frozeTriggered: false,
      freezeTurns: Number(target.frostFreezeTurns) || 0,
    };
  }
  const nextChill = Math.min(FROST_CHILL_MAX, roundStat((Number(target.chillGauge) || 0) + FROST_CHILL_STEP));
  if (nextChill >= FROST_CHILL_MAX) {
    target.chillGauge = 0;
    target.frostFreezeTurns = FROST_FREEZE_TURNS;
    return {
      applied: true,
      blockedByFreeze: false,
      chillGauge: 0,
      frozeTriggered: true,
      freezeTurns: FROST_FREEZE_TURNS,
    };
  }
  target.chillGauge = nextChill;
  return {
    applied: true,
    blockedByFreeze: false,
    chillGauge: nextChill,
    frozeTriggered: false,
    freezeTurns: 0,
  };
}

export function processStartOfTurnStatuses(unit, iceFreezeRoll = Math.random()) {
  const result = {
    burnDamage: 0,
    burnShieldAbsorbed: 0,
    iceDamage: 0,
    iceShieldAbsorbed: 0,
    froze: false,
    frostFrozen: false,
    stunned: false,
    died: false,
    incapacitated: false,
  };
  if (!unit || unit.dead) return result;

  if ((unit.burnTurns || 0) > 0) {
    unit.burnTurns -= 1;
    const burnRes = applyDamageWithShield(unit, 1);
    result.burnDamage = burnRes.totalDamage;
    result.burnShieldAbsorbed = burnRes.shieldAbsorbed;
    if (burnRes.died) {
      result.died = true;
      return result;
    }
  }

  if ((unit.iceTurns || 0) > 0) {
    unit.iceTurns -= 1;
    const iceRes = applyDamageWithShield(unit, 0.8);
    result.iceDamage = iceRes.totalDamage;
    result.iceShieldAbsorbed = iceRes.shieldAbsorbed;
    if (iceRes.died) {
      result.died = true;
      return result;
    }
    if (iceFreezeRoll < 0.35) {
      result.froze = true;
    }
  }

  if ((unit.frostFreezeTurns || 0) > 0) {
    unit.frostFreezeTurns -= 1;
    result.frostFrozen = true;
  }

  if ((unit.stunTurns || 0) > 0) {
    unit.stunTurns -= 1;
    result.stunned = true;
  }

  result.incapacitated = result.froze || result.frostFrozen || result.stunned;
  return result;
}

export function findFrontTarget(team) {
  if (!Array.isArray(team)) return null;
  const nonEaten = team.find((u) => u && !u.dead && !(Number(u.eatenTurns) > 0));
  if (nonEaten) return nonEaten;
  return team.find((u) => u && !u.dead) || null;
}

export function findFrontAttacker(team) {
  if (!Array.isArray(team)) return null;
  const nonEaten = team.find((u) => u && !u.dead && !u.isWall && !(Number(u.eatenTurns) > 0));
  if (nonEaten) return nonEaten;
  return team.find((u) => u && !u.dead && !u.isWall) || null;
}

export function shouldTriggerPresentBox(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'present_elf_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 3 === 0;
}

export function consumePresentAtkBuff(unit) {
  if (!unit || !unit.presentAtkBuff) return false;
  unit.presentAtkBuff = false;
  return true;
}

export function resolvePresentBoxGift(
  unit,
  ownTeam,
  { isPlayerAttacker = true, rng = Math.random, forcedGift = null } = {}
) {
  const candidates = isPlayerAttacker
    ? PRESENT_GIFT_TYPES
    : ['ally_atk_buff', 'max_hp_boost'];
  let giftKind = forcedGift && candidates.includes(forcedGift) ? forcedGift : null;
  if (!giftKind) {
    const roll = typeof rng === 'function' ? rng() : Math.random();
    const idx = Math.min(candidates.length - 1, Math.max(0, Math.floor(roll * candidates.length)));
    giftKind = candidates[idx];
  }

  const livingAllies = Array.isArray(ownTeam)
    ? ownTeam.filter((u) => u && !u.dead && !u.isWall)
    : [];

  if (giftKind === 'typing_shield') {
    return {
      giftKind: 'typing_shield',
      label: `タイピングシールド +${PRESENT_TYPING_SHIELD_GAIN}!`,
      shieldGain: PRESENT_TYPING_SHIELD_GAIN,
      updatedAllies: [],
    };
  }

  if (giftKind === 'ally_atk_buff') {
    const updatedAllies = [];
    for (const ally of livingAllies) {
      ally.presentAtkBuff = true;
      updatedAllies.push({
        uid: ally.uid,
        presentAtkBuff: true,
        maxHp: ally.maxHp,
        hp: ally.hp,
      });
    }
    return {
      giftKind: 'ally_atk_buff',
      label: 'プレゼント! 味方攻撃1.5倍(1T)',
      shieldGain: 0,
      updatedAllies,
    };
  }

  const updatedAllies = [];
  let boostedCount = 0;
  for (const ally of livingAllies) {
    if (!ally.presentMaxHpBoosted) {
      const prevMax = Math.max(1, Number(ally.maxHp) || 1);
      const hpBonus = Math.max(0.1, roundStat(prevMax * PRESENT_MAX_HP_RATIO));
      ally.maxHp = roundStat(prevMax + hpBonus);
      ally.hp = Math.min(ally.maxHp, roundStat((Number(ally.hp) || 0) + hpBonus));
      ally.presentMaxHpBoosted = true;
      boostedCount += 1;
      updatedAllies.push({
        uid: ally.uid,
        maxHp: ally.maxHp,
        hp: ally.hp,
        hpBonus,
        presentMaxHpBoosted: true,
      });
    }
  }
  return {
    giftKind: 'max_hp_boost',
    label: boostedCount > 0 ? 'プレゼント! 最大HP +10%' : 'プレゼント! 最大HP+10%(適用済み)',
    shieldGain: 0,
    updatedAllies,
  };
}

export function getEffectiveUnitAtk(unit) {
  if (!unit) return 0;
  let mult = (Number(unit.atkDebuffTurns) || 0) > 0 ? (Number(unit.atkMultiplier) || 1) : 1;
  if ((Number(unit.atkBuffTurns) || 0) > 0) {
    mult *= Number(unit.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER;
  }
  if (unit.presentAtkBuff) {
    mult *= PRESENT_ATK_BUFF_MULTIPLIER;
  }
  if ((Number(unit.eatenTurns) || 0) > 0) {
    mult *= 0.5;
  }
  return roundStat((Number(unit.atk) || 0) * mult);
}

export function shouldTriggerTitanEat(attacker) {
  if (!attacker || attacker.dead || getBaseBallId(attacker.ballId) !== 'titan_drill_ball') return false;
  return ((Number(attacker.attacksMade) || 0) + 1) % 5 === 0;
}

export function applySwallowToUnit(target, eater, turns = 2) {
  if (!target || target.dead) return { applied: false, digestDmg: 0, turns: 0 };
  const safeTurns = Math.max(1, Math.floor(Number(turns) || 2));
  const digestDmg = roundStat(Math.max(1, (Number(eater?.atk) || 4.2) * 0.5));
  target.eatenTurns = safeTurns;
  target.eatenByUid = String(eater?.uid || '');
  target.eatenDigestDmg = digestDmg;
  return { applied: true, digestDmg, turns: safeTurns };
}

export function tickEatenUnitsInTeam(team) {
  if (!Array.isArray(team)) return [];
  const outcomes = [];
  for (const unit of team) {
    if (!unit || unit.dead) continue;
    const rem = Math.max(0, Math.floor(Number(unit.eatenTurns) || 0));
    if (rem <= 0) continue;
    const rawDmg = Number(unit.eatenDigestDmg) > 0 ? Number(unit.eatenDigestDmg) : 1;
    const dmgRes = applyDamageWithShield(unit, rawDmg);
    const nextTurns = rem - 1;
    unit.eatenTurns = nextTurns;
    if (dmgRes.died) {
      unit.eatenTurns = 0;
      unit.eatenByUid = '';
      unit.eatenDigestDmg = 0;
    } else if (nextTurns <= 0) {
      unit.eatenByUid = '';
      unit.eatenDigestDmg = 0;
    }
    outcomes.push({
      unit,
      unitUid: unit.uid,
      damage: dmgRes.totalDamage,
      hpDamage: dmgRes.hpDamage,
      shieldAbsorbed: dmgRes.shieldAbsorbed,
      remainingShield: dmgRes.remainingShield,
      hp: unit.hp,
      dead: Boolean(unit.dead),
      remainingTurns: unit.eatenTurns,
      released: !unit.dead && unit.eatenTurns === 0,
    });
  }
  return outcomes;
}


