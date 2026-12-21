import { getBaseBallId, MINI_PRESENT_SPEC } from '../assets/ballImages.js';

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
export const SANTA_BENCH_INTERVAL = 4;
export const SANTA_HEAL_RATIO = 0.1;
export const SANTA_ATK_BUFF_MULT = 1.4;
export const SANTA_ATK_BUFF_TURNS = 2;
export const SANTA_DEATH_MAX_HP_RATIO = 0.1;
export const SANTA_BENCH_CHOICES = Object.freeze(['heal', 'atk_buff', 'stun']);
export const PRESENT_BALL_DEATH_REWARDS = Object.freeze(['coins_1000', 'mini_coin_boost']);
export const TITAN_PRESENT_DEBUFF_INTERVAL = 2;
export const TITAN_PRESENT_ATK_DEBUFF_STEP = 0.1;
export const TITAN_PRESENT_ATK_DEBUFF_MAX = 0.5;
export const TITAN_PRESENT_VULN_STEP = 0.1;
export const TITAN_PRESENT_VULN_MAX = 0.5;
export const TITAN_PRESENT_MISS_INITIAL = 35;
export const TITAN_PRESENT_MISS_STEP = 5;
export const TITAN_PRESENT_MISS_MAX = 75;
export const TITAN_PRESENT_DEBUFF_TYPES = Object.freeze(['atk_down', 'vuln_up', 'miss_up']);

export function decodeInfinityToken(val, fallback = 0) {
  if (val === Infinity || val === 'Infinity') return Infinity;
  const n = Number(val);
  return Number.isNaN(n) ? fallback : n;
}

export function encodeInfinityToken(val) {
  const decoded = decodeInfinityToken(val, 0);
  if (decoded === Infinity) return 'Infinity';
  return roundStat(decoded);
}

export function roundStat(num) {
  const n = decodeInfinityToken(num, 0);
  if (n === Infinity) return Infinity;
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatStat(num) {
  const decoded = decodeInfinityToken(num, 0);
  if (decoded === Infinity) return '∞';
  const rounded = roundStat(decoded);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

export function getAttackMultiHitCount(unitOrBall) {
  if (!unitOrBall || typeof unitOrBall !== 'object') return 1;
  const baseId = getBaseBallId(unitOrBall.ballId || unitOrBall.id || '');
  if (baseId === 'upgraded_banhammer_titan_admin_ball') {
    const lv = Math.max(1, Math.floor(Number(unitOrBall.level) || 1));
    return lv >= 50 ? 2 : 1;
  }
  if (baseId === 'led_light_ball') {
    return unitOrBall.isIlluminating ? 4 : 2;
  }
  const explicit = Number(unitOrBall.multiHitCount);
  if (Number.isFinite(explicit) && explicit >= 1) {
    return Math.floor(explicit);
  }
  return baseId === 'present_elf_ball' ? 3 : 1;
}

export function shouldTriggerFirstAttackAoe(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId || unit.id || '') === 'upgraded_banhammer_titan_admin_ball' && !unit.usedFirstAoeAttack;
}

export function formatAtkDisplay(atk, unitOrBall = null) {
  const hitCount = getAttackMultiHitCount(unitOrBall);
  const formattedAtk = formatStat(atk);
  return hitCount > 1 ? `${formattedAtk}×${hitCount}` : formattedAtk;
}

export function computeScaledStatsForLevel(baseHp, baseAtk, level) {
  const safeLv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  const rawHp = decodeInfinityToken(baseHp, 1);
  const rawAtk = decodeInfinityToken(baseAtk, 0);
  return {
    level: safeLv,
    hp: rawHp === Infinity ? Infinity : roundStat((rawHp || 1) * Math.pow(1.0185, safeLv - 1)),
    atk: rawAtk === Infinity ? Infinity : roundStat((rawAtk || 0) * (1 + Math.floor((safeLv - 1) / 10) * 0.4)),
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
  const decodedDmg = decodeInfinityToken(rawDamage, 0);
  const safeDmg = decodedDmg === Infinity ? Infinity : Math.max(0, roundStat(decodedDmg));
  const prevShield = Math.max(0, roundStat(decodeInfinityToken(unit.shieldHp, 0)));
  const prevHp = Math.max(0, decodeInfinityToken(unit.hp, 0));

  if (safeDmg <= 0) {
    return {
      shieldAbsorbed: 0,
      hpDamage: 0,
      totalDamage: 0,
      remainingShield: prevShield,
      hp: roundStat(prevHp),
      died: Boolean(unit.dead),
    };
  }

  if (safeDmg === Infinity) {
    unit.shieldHp = 0;
    unit.hp = 0;
    unit.dead = true;
    const presentPop = syncPresentStackAfterDamage(unit);
    return {
      shieldAbsorbed: prevShield,
      hpDamage: prevHp === Infinity ? Infinity : roundStat(prevHp),
      totalDamage: Infinity,
      remainingShield: 0,
      hp: 0,
      died: true,
      poppedPresentColors: presentPop.poppedColors,
    };
  }

  const shieldAbsorbed = Math.min(prevShield, safeDmg);
  const remainingShield = roundStat(Math.max(0, prevShield - shieldAbsorbed));
  unit.shieldHp = remainingShield;

  const leftoverDamage = roundStat(Math.max(0, safeDmg - shieldAbsorbed));
  if (prevHp === Infinity) {
    unit.hp = Infinity;
    return {
      shieldAbsorbed: roundStat(shieldAbsorbed),
      hpDamage: leftoverDamage,
      totalDamage: roundStat(shieldAbsorbed + leftoverDamage),
      remainingShield,
      hp: Infinity,
      died: false,
      poppedPresentColors: [],
    };
  }

  const nextHp = Math.max(0, roundStat(prevHp - leftoverDamage));
  const hpDamage = roundStat(prevHp - nextHp);
  unit.hp = nextHp;
  if (nextHp <= 0) {
    unit.hp = 0;
    unit.dead = true;
  }
  const presentPop = syncPresentStackAfterDamage(unit);
  return {
    shieldAbsorbed: roundStat(shieldAbsorbed),
    hpDamage,
    totalDamage: roundStat(shieldAbsorbed + hpDamage),
    remainingShield,
    hp: unit.hp,
    died: Boolean(unit.dead),
    poppedPresentColors: presentPop.poppedColors,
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
  const curHp = decodeInfinityToken(unit.hp, 0);
  const maxHp = decodeInfinityToken(unit.maxHp, 0);
  if (curHp === Infinity || maxHp === Infinity) return 0;
  const nextHp = Math.min(maxHp, roundStat(curHp + rawHealAmount));
  const healed = roundStat(nextHp - curHp);
  unit.hp = nextHp;
  return healed > 0 ? healed : 0;
}

export function resolveParryOnDefender(defender, incomingDamage, { isPhysical = true, isPiercing = false } = {}) {
  if (!defender || defender.dead) {
    return { parried: false, parryAttempted: false, bypassedByPierce: false, reflectedDamage: 0 };
  }
  const decodedIncoming = decodeInfinityToken(incomingDamage, 0);
  const reflected = decodedIncoming === Infinity ? Infinity : roundStat(decodedIncoming * 0.5);
  if ((Number(defender.parryTurns) || 0) > 0) {
    if (isPiercing) {
      return { parried: false, parryAttempted: true, bypassedByPierce: true, reflectedDamage: 0 };
    }
    return {
      parried: true,
      parryAttempted: true,
      bypassedByPierce: false,
      reflectedDamage: reflected,
    };
  }
  if (getBaseBallId(defender.ballId) !== 'sword_ball') {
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
    reflectedDamage: reflected,
  };
}

export function doesFrontAbilitySkipAttack(ballId, turnCounter) {
  if (!Number.isFinite(turnCounter) || turnCounter <= 0) return false;
  const baseId = getBaseBallId(ballId);
  if (baseId === 'stone_ball' && turnCounter % 3 === 0) return true;
  if (baseId === 'laser_ball' && turnCounter % 3 === 0) return true;
  if (baseId === 'red_laser_ball' && turnCounter % 3 !== 0) return true;
  if (baseId === 'present_titan_santa_ball' && turnCounter % 2 !== 0) return true;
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
  const rawAtk = decodeInfinityToken(dyingUnit.atk, 0);
  const baseDamage = rawAtk === Infinity ? Infinity : rawAtk * 1.5;
  return livingTargets.map((target, idx) => {
    if (baseDamage === Infinity) {
      return {
        target,
        position: idx === 0 ? 'front' : 'second',
        damage: Infinity,
        wasHalved: false,
      };
    }
    const hardenedDmg = target.isHardened ? baseDamage * 0.5 : baseDamage;
    const rawDmg = hardenedDmg * getEffectiveIncomingDamageMultiplier(target);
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
  const spikeBaseDamage =
    effectiveAtk === Infinity ? Infinity : roundStat((effectiveAtk / 3) * (Number(multiplier) || 1));
  const targetHitsMap = new Map();
  const strikes = [];
  let rrCursor = 0;

  for (let i = 0; i < IRON_SPIKE_COUNT; i += 1) {
    const living = opposingTeam.filter((u) => u && !u.dead);
    if (living.length === 0) break;
    const target = living[rrCursor % living.length];
    rrCursor += 1;
    const rawSpikeDmg =
      spikeBaseDamage === Infinity
        ? Infinity
        : roundStat(
            (target.isHardened ? roundStat(spikeBaseDamage * 0.5) : spikeBaseDamage) *
              getEffectiveIncomingDamageMultiplier(target)
          );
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
    entry.damage =
      entry.damage === Infinity || dmgRes.totalDamage === Infinity
        ? Infinity
        : roundStat(entry.damage + dmgRes.totalDamage);
    entry.hpDamage =
      entry.hpDamage === Infinity || dmgRes.hpDamage === Infinity
        ? Infinity
        : roundStat(entry.hpDamage + dmgRes.hpDamage);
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

export function processStartOfTurnStatuses(unit, iceFreezeRoll = Math.random(), heavyBurnRoll = Math.random()) {
  const result = {
    burnDamage: 0,
    burnShieldAbsorbed: 0,
    poisonDamage: 0,
    poisonShieldAbsorbed: 0,
    iceDamage: 0,
    iceShieldAbsorbed: 0,
    froze: false,
    frostFrozen: false,
    stunned: false,
    heavyBurnStunned: false,
    died: false,
    incapacitated: false,
  };
  if (!unit || unit.dead) return result;

  if ((unit.poisonStacks || 0) > 0) {
    const mult = POISON_MULTIPLIERS[Math.min(POISON_MULTIPLIERS.length - 1, unit.poisonStacks - 1)];
    const poisonDmg = roundStat((Number(unit.poisonHalfAtk) || 1) * mult);
    const poisonRes = applyDamageWithShield(unit, poisonDmg);
    result.poisonDamage = poisonRes.totalDamage;
    result.poisonShieldAbsorbed = poisonRes.shieldAbsorbed;
    if ((unit.poisonTurns || 0) > 0) {
      unit.poisonTurns -= 1;
      if (unit.poisonTurns === 0) {
        unit.poisonStacks = 0;
        unit.poisonHalfAtk = 0;
      }
    }
    if (poisonRes.died) {
      result.died = true;
      return result;
    }
  }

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

  const hadStunBefore = (unit.stunTurns || 0) > 0;
  if (hadStunBefore) {
    unit.stunTurns -= 1;
    result.stunned = true;
  } else if ((unit.heavyBurnChanceTurns || 0) > 0) {
    unit.heavyBurnChanceTurns -= 1;
    if (heavyBurnRoll < 0.5) {
      result.heavyBurnStunned = true;
    }
  }

  if ((unit.damageTakenVulnTurns || 0) > 0) {
    unit.damageTakenVulnTurns -= 1;
    if (unit.damageTakenVulnTurns === 0) {
      unit.damageTakenVulnMult = 1;
    }
  }
  if ((unit.sleighAtk75Turns || 0) > 0) {
    unit.sleighAtk75Turns -= 1;
  }
  if ((unit.glitchTurns || 0) > 0) {
    unit.glitchTurns -= 1;
    if (unit.glitchTurns === 0) {
      unit.glitchMult = 1;
    }
  }

  // Rio Dark Ball: clears all status ailments & debuffs after 1 turn
  if (getBaseBallId(unit.ballId) === 'rio_dark_ball') {
    clearAllStatusAilments(unit);
  }

  result.incapacitated = result.froze || result.frostFrozen || result.stunned || result.heavyBurnStunned;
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
    if (!ally.presentMaxHpBoosted && Number.isFinite(decodeInfinityToken(ally.maxHp, 1))) {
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

export function getEffectiveIncomingDamageMultiplier(unit) {
  if (!unit) return 1;
  const vulnPct = Math.min(TITAN_PRESENT_VULN_MAX, Math.max(0, Number(unit.titanVulnPct) || 0));
  let mult = 1 + vulnPct;
  if ((Number(unit.sleighBlueVulnTurns) || 0) > 0) {
    mult *= Number(unit.sleighBlueVulnMult) || 1.25;
  }
  if ((Number(unit.damageTakenVulnTurns) || 0) > 0) {
    mult *= Number(unit.damageTakenVulnMult) || 1.75;
  }
  if ((Number(unit.glitchTurns) || 0) > 0) {
    const gMult = Math.max(1, Number(unit.glitchMult) || 1);
    mult *= 1 + 0.25 * gMult;
  }
  const honeyStacks = Math.max(0, Number(unit.honeyStacks) || 0);
  if (getBaseBallId(unit.ballId) === 'honey_ball') {
    if (honeyStacks >= 9) {
      mult *= 1.4;
    } else if (honeyStacks >= 6) {
      mult *= 1.2;
    }
  }
  return roundStat(mult);
}

export function getEffectiveUnitAtk(unit) {
  if (!unit) return 0;
  let mult = (Number(unit.atkDebuffTurns) || 0) > 0 ? (Number(unit.atkMultiplier) || 1) : 1;
  if ((Number(unit.sleighAtk75Turns) || 0) > 0) {
    mult *= 0.75;
  }
  if ((Number(unit.glitchTurns) || 0) > 0) {
    const gMult = Math.max(1, Number(unit.glitchMult) || 1);
    mult *= Math.max(0.25, 1 - 0.25 * gMult);
  }
  if (getBaseBallId(unit.ballId) === 'honey_ball') {
    const honeyStacks = Math.max(0, Number(unit.honeyStacks) || 0);
    if (honeyStacks >= 9) {
      mult *= 0.5;
    } else if (honeyStacks >= 6) {
      mult *= 0.65;
    } else if (honeyStacks >= 3) {
      mult *= 0.75;
    }
  }
  if ((Number(unit.atkBuffTurns) || 0) > 0) {
    mult *= Number(unit.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER;
  }
  if (unit.presentAtkBuff) {
    mult *= PRESENT_ATK_BUFF_MULTIPLIER;
  }
  if ((Number(unit.eatenTurns) || 0) > 0) {
    mult *= 0.5;
  }
  const titanAtkDebuff = Math.min(
    TITAN_PRESENT_ATK_DEBUFF_MAX,
    Math.max(0, Number(unit.titanAtkDebuffPct) || 0)
  );
  if (titanAtkDebuff > 0) {
    mult *= Math.max(0.5, 1 - titanAtkDebuff);
  }
  const baseAtk = decodeInfinityToken(unit.atk, 0);
  if (baseAtk === Infinity) {
    return mult <= 0 ? 0 : Infinity;
  }
  return roundStat(baseAtk * mult);
}

export function shouldTriggerTitanEat(attacker) {
  if (!attacker || attacker.dead || getBaseBallId(attacker.ballId) !== 'titan_drill_ball') return false;
  return ((Number(attacker.attacksMade) || 0) + 1) % 5 === 0;
}

export function applySwallowToUnit(target, eater, turns = 2) {
  if (!target || target.dead) return { applied: false, digestDmg: 0, turns: 0 };
  const safeTurns = Math.max(1, Math.floor(Number(turns) || 2));
  const eaterAtk = decodeInfinityToken(eater?.atk, 4.2);
  const digestDmg = eaterAtk === Infinity ? Infinity : roundStat(Math.max(1, (eaterAtk || 4.2) * 0.5));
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

export function computeSnowBallRecoilDamage(maxHp) {
  return roundStat(Math.max(0.1, (Number(maxHp) || 0) * 0.25));
}

export function computeSnowSpongeReviveHp(maxHp) {
  return roundStat(Math.max(0.1, (Number(maxHp) || 1) * 0.25));
}

export function shouldTriggerSnowSpongeFreeze(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'snow_sponge_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 5 === 0;
}

export function applySnowSpongeFreeze(target, turns = 1) {
  if (!target || target.dead) return { applied: false, turns: 0 };
  const safeTurns = Math.max(1, Math.floor(Number(turns) || 1));
  target.frostFreezeTurns = Math.max(Number(target.frostFreezeTurns) || 0, safeTurns);
  return { applied: true, turns: target.frostFreezeTurns };
}

export const BLIZZARD_CHARGE_MAX = 4;
export const BLIZZARD_AOE_MULTIPLIER = 1.5;
export const BLIZZARD_FREEZE_TURNS = 2;

export function isFrontBlizzardBall(team) {
  const front = findFrontAttacker(team);
  return Boolean(front && !front.dead && getBaseBallId(front.ballId) === 'blizzard_ball');
}

export function shouldTriggerIcicleAttack(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'icicle_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 3 === 0;
}

export function applyIcicleAttackDebuffs(target) {
  if (!target || target.dead) return { applied: false };
  target.stunTurns = Math.max(Number(target.stunTurns) || 0, 1);
  target.atkDebuffTurns = 2;
  target.atkMultiplier = 0.75;
  return { applied: true, stunTurns: target.stunTurns, atkDebuffTurns: 2, atkMultiplier: 0.75 };
}

export function findFrontTwoTargets(team) {
  if (!Array.isArray(team)) return [];
  const livingNonEaten = team.filter((u) => u && !u.dead && !(Number(u.eatenTurns) > 0));
  if (livingNonEaten.length >= 2) {
    return livingNonEaten.slice(0, 2);
  }
  if (livingNonEaten.length === 1) {
    const rest = team.filter((u) => u && !u.dead && u.uid !== livingNonEaten[0].uid);
    return rest.length > 0 ? [livingNonEaten[0], rest[0]] : [livingNonEaten[0]];
  }
  return team.filter((u) => u && !u.dead).slice(0, 2);
}

export const PRESENT_UNIT_HP = 8;
export const PRESENT_UNIT_ATK = 1;
export const PRESENT_COLORS = Object.freeze(['red', 'blue', 'yellow']);

export function shouldTriggerChristmasTreePresent(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'christmas_tree_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 2 === 0;
}

export function pickRandomPresentColor(rng = Math.random) {
  const roll = typeof rng === 'function' ? rng() : Math.random();
  const safeRoll = Math.min(0.999999, Math.max(0, Number(roll) || 0));
  const idx = Math.floor(safeRoll * PRESENT_COLORS.length);
  return PRESENT_COLORS[idx] || 'red';
}

export function syncPresentStackAfterDamage(unit) {
  if (!unit || !unit.isPresentStack || !Array.isArray(unit.presentQueue)) {
    return { poppedColors: [] };
  }
  const poppedColors = [];
  if (unit.dead || unit.hp <= 0) {
    poppedColors.push(...unit.presentQueue);
    unit.presentQueue = [];
    unit.presentFrontTurnCounter = 0;
    unit.baseAtk = 0;
    unit.atk = 0;
    return { poppedColors };
  }
  while (
    unit.presentQueue.length > 0 &&
    unit.hp <= (unit.presentQueue.length - 1) * PRESENT_UNIT_HP
  ) {
    const popped = unit.presentQueue.shift();
    if (popped) poppedColors.push(popped);
    unit.presentFrontTurnCounter = 0;
  }
  const nextAtk = roundStat(unit.presentQueue.length * PRESENT_UNIT_ATK);
  unit.baseAtk = nextAtk;
  unit.atk = nextAtk;
  return { poppedColors };
}

export function createPresentStackUnitData(treeUnit, color = 'red') {
  const safeColor = PRESENT_COLORS.includes(color) ? color : 'red';
  const baseUid = `${treeUnit.uid}_present_stack_${Math.max(1, Number(treeUnit.turnCounter) || 1)}`;
  const ownerFields = treeUnit.ownerMemberId
    ? {
        ownerMemberId: treeUnit.ownerMemberId,
        ownerName: treeUnit.ownerName,
        ownerOrderIndex: treeUnit.ownerOrderIndex,
        isLeaderOwner: treeUnit.isLeaderOwner,
      }
    : {};
  return {
    uid: baseUid,
    ballId: 'present_stack',
    isCloned: false,
    name: 'プレゼントの塊',
    rarity: treeUnit.rarity || 'mythic',
    level: treeUnit.level || 1,
    maxHp: PRESENT_UNIT_HP,
    hp: PRESENT_UNIT_HP,
    baseAtk: PRESENT_UNIT_ATK,
    atk: PRESENT_UNIT_ATK,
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
    isFlower: false,
    isPresentStack: true,
    presentQueue: [safeColor],
    presentFrontTurnCounter: 0,
    spawnedByUid: String(treeUnit.uid || ''),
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
    ...ownerFields,
  };
}

export function addOrStackPresentBehindTree(treeUnit, ownTeam, color = 'red') {
  const safeColor = PRESENT_COLORS.includes(color) ? color : 'red';
  if (!treeUnit || !Array.isArray(ownTeam)) {
    return { stackUnit: null, stacked: false, color: safeColor };
  }
  const existing = ownTeam.find(
    (u) => u && !u.dead && u.isPresentStack && u.spawnedByUid === treeUnit.uid
  );
  if (existing) {
    if (!Array.isArray(existing.presentQueue)) existing.presentQueue = [];
    existing.presentQueue.push(safeColor);
    existing.maxHp = roundStat((Number(existing.maxHp) || 0) + PRESENT_UNIT_HP);
    existing.hp = roundStat((Number(existing.hp) || 0) + PRESENT_UNIT_HP);
    const nextAtk = roundStat(existing.presentQueue.length * PRESENT_UNIT_ATK);
    existing.baseAtk = nextAtk;
    existing.atk = nextAtk;
    return { stackUnit: existing, stacked: true, color: safeColor };
  }
  const stackUnit = createPresentStackUnitData(treeUnit, safeColor);
  const treeIdx = ownTeam.indexOf(treeUnit);
  ownTeam.splice(treeIdx >= 0 ? treeIdx + 1 : ownTeam.length, 0, stackUnit);
  return { stackUnit, stacked: false, color: safeColor };
}

export function shouldTriggerPresentColorSkill(unit) {
  if (!unit || unit.dead || !unit.isPresentStack || !Array.isArray(unit.presentQueue) || unit.presentQueue.length === 0) {
    return { triggered: false, color: null, effect: null, turns: 0, label: '' };
  }
  const frontColor = unit.presentQueue[0];
  const turn = Math.max(0, Number(unit.presentFrontTurnCounter) || 0);
  if (frontColor === 'red' && turn > 0 && turn % 3 === 0) {
    return { triggered: true, color: 'red', effect: 'burn', turns: 1, label: '赤プレゼント! 火(1T)' };
  }
  if (frontColor === 'blue' && turn > 0 && turn % 3 === 0) {
    return { triggered: true, color: 'blue', effect: 'freeze', turns: 1, label: '青プレゼント! 凍結(1T)' };
  }
  if (frontColor === 'yellow' && turn > 0 && turn % 4 === 0) {
    return { triggered: true, color: 'yellow', effect: 'stun', turns: 1, label: '黄プレゼント! スタン(1T)' };
  }
  return { triggered: false, color: frontColor, effect: null, turns: 0, label: '' };
}

export function applyPresentColorSkillToTarget(skillResult, target) {
  if (!skillResult?.triggered || !target || target.dead) return false;
  if (skillResult.effect === 'burn') {
    target.burnTurns = Math.max(Number(target.burnTurns) || 0, skillResult.turns || 1);
    return true;
  }
  if (skillResult.effect === 'freeze') {
    target.frostFreezeTurns = Math.max(Number(target.frostFreezeTurns) || 0, skillResult.turns || 1);
    return true;
  }
  if (skillResult.effect === 'stun') {
    target.stunTurns = Math.max(Number(target.stunTurns) || 0, skillResult.turns || 1);
    return true;
  }
  return false;
}

export function resolveSantaBenchTurn(
  santaUnit,
  ownTeam,
  opposingTeam,
  rng = Math.random,
  forcedChoice = null
) {
  if (!santaUnit || santaUnit.dead || getBaseBallId(santaUnit.ballId) !== 'santa_ball') {
    return { triggered: false };
  }
  santaUnit.benchTurnCounter = (Number(santaUnit.benchTurnCounter) || 0) + 1;
  if (santaUnit.benchTurnCounter % SANTA_BENCH_INTERVAL !== 0) {
    return { triggered: false, benchTurnCounter: santaUnit.benchTurnCounter };
  }

  let choice = SANTA_BENCH_CHOICES.includes(forcedChoice) ? forcedChoice : null;
  if (!choice) {
    const roll = typeof rng === 'function' ? rng() : Math.random();
    const safeRoll = Math.min(0.999999, Math.max(0, Number(roll) || 0));
    choice = SANTA_BENCH_CHOICES[Math.floor(safeRoll * SANTA_BENCH_CHOICES.length)] || 'heal';
  }

  const ownFront = findFrontAttacker(ownTeam);
  const enemyFront = findFrontTarget(opposingTeam);

  if (choice === 'stun') {
    if (!enemyFront || enemyFront.dead) {
      choice = 'heal';
    } else {
      enemyFront.stunTurns = Math.max(Number(enemyFront.stunTurns) || 0, 1);
      return {
        triggered: true,
        effect: 'stun',
        targetTeam: 'enemy',
        targetUid: enemyFront.uid,
        stunTurns: enemyFront.stunTurns,
        label: 'サンタ! 敵先頭スタン(1T)',
      };
    }
  }

  if (!ownFront || ownFront.dead) {
    return { triggered: false, benchTurnCounter: santaUnit.benchTurnCounter };
  }

  if (choice === 'atk_buff') {
    ownFront.atkBuffTurns = Math.max(Number(ownFront.atkBuffTurns) || 0, SANTA_ATK_BUFF_TURNS);
    ownFront.atkBuffMultiplier = Math.max(Number(ownFront.atkBuffMultiplier) || 1, SANTA_ATK_BUFF_MULT);
    return {
      triggered: true,
      effect: 'atk_buff',
      targetTeam: 'own',
      targetUid: ownFront.uid,
      atkBuffTurns: ownFront.atkBuffTurns,
      atkBuffMultiplier: ownFront.atkBuffMultiplier,
      label: `サンタ支援! 攻×${SANTA_ATK_BUFF_MULT} (${SANTA_ATK_BUFF_TURNS}T)`,
    };
  }

  const ownFrontMaxHp = decodeInfinityToken(ownFront.maxHp, 1);
  if (ownFrontMaxHp === Infinity) {
    return {
      triggered: true,
      effect: 'heal',
      targetTeam: 'own',
      targetUid: ownFront.uid,
      healed: 0,
      hp: ownFront.hp,
      label: 'サンタ支援! (HP∞)',
    };
  }
  const healRaw = roundStat(Math.max(0.1, ownFrontMaxHp * SANTA_HEAL_RATIO));
  const healed = applyHealToUnit(ownFront, healRaw);
  return {
    triggered: true,
    effect: 'heal',
    targetTeam: 'own',
    targetUid: ownFront.uid,
    healed,
    hp: ownFront.hp,
    label: healed > 0 ? `サンタ支援! +${formatStat(healed)}回復` : 'サンタ支援! (HP満タン)',
  };
}

export function wasFrontUnitAtDefeat(dyingUnit, ownTeam, wasEaten = false) {
  if (!dyingUnit || !Array.isArray(ownTeam) || dyingUnit.isWall || wasEaten) return false;
  const idx = ownTeam.indexOf(dyingUnit);
  if (idx === -1) return false;
  return !ownTeam
    .slice(0, idx)
    .some((u) => u && !u.dead && !u.isWall && !(Number(u.eatenTurns) > 0));
}

export function applySantaDeathMaxHpBoost(dyingUnit, ownTeam, { wasEaten = false } = {}) {
  if (!dyingUnit || getBaseBallId(dyingUnit.ballId) !== 'santa_ball') {
    return { triggered: false, updatedAllies: [] };
  }
  if (!wasFrontUnitAtDefeat(dyingUnit, ownTeam, wasEaten)) {
    return { triggered: false, updatedAllies: [] };
  }
  const updatedAllies = [];
  for (const ally of ownTeam) {
    if (!ally || ally.dead || ally.isWall || ally === dyingUnit) continue;
    if (!Number.isFinite(decodeInfinityToken(ally.maxHp, 1))) continue;
    const prevMax = Math.max(1, Number(ally.maxHp) || 1);
    const hpBonus = Math.max(0.1, roundStat(prevMax * SANTA_DEATH_MAX_HP_RATIO));
    ally.maxHp = roundStat(prevMax + hpBonus);
    ally.hp = Math.min(ally.maxHp, roundStat((Number(ally.hp) || 0) + hpBonus));
    updatedAllies.push({
      uid: ally.uid,
      maxHp: ally.maxHp,
      hp: ally.hp,
      hpBonus,
    });
  }
  return {
    triggered: updatedAllies.length > 0,
    updatedAllies,
  };
}

export function rollPresentBallDeathReward(rng = Math.random, forcedReward = null) {
  let rewardType = PRESENT_BALL_DEATH_REWARDS.includes(forcedReward) ? forcedReward : null;
  if (!rewardType) {
    const roll = typeof rng === 'function' ? rng() : Math.random();
    const safeRoll = Math.min(0.999999, Math.max(0, Number(roll) || 0));
    rewardType =
      PRESENT_BALL_DEATH_REWARDS[Math.floor(safeRoll * PRESENT_BALL_DEATH_REWARDS.length)] ||
      'coins_1000';
  }
  return rewardType === 'mini_coin_boost'
    ? { rewardType: 'mini_coin_boost', coins: 0, boostId: 'mini_coin_boost', label: '🎁 ミニコインブースト ×1 (勝ったら獲得)' }
    : { rewardType: 'coins_1000', coins: 1000, boostId: null, label: '🎁 1,000コイン (勝ったら獲得)' };
}

export function shouldTriggerTitanPresentDebuff(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'upgraded_titan_present_ball') {
    return false;
  }
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % TITAN_PRESENT_DEBUFF_INTERVAL === 0;
}

export function recomputeTitanPresentDebuffsOnUnit(target) {
  if (!target || typeof target !== 'object') {
    return { titanAtkDebuffPct: 0, titanVulnPct: 0, titanMissChancePct: 0 };
  }
  const sources =
    target.titanDebuffSources && typeof target.titanDebuffSources === 'object'
      ? target.titanDebuffSources
      : {};
  let totalAtkStacks = 0;
  let totalVulnStacks = 0;
  let totalMissStacks = 0;
  for (const entry of Object.values(sources)) {
    if (!entry || typeof entry !== 'object') continue;
    totalAtkStacks += Math.max(0, Math.floor(Number(entry.atkStacks) || 0));
    totalVulnStacks += Math.max(0, Math.floor(Number(entry.vulnStacks) || 0));
    totalMissStacks += Math.max(0, Math.floor(Number(entry.missStacks) || 0));
  }
  const titanAtkDebuffPct = Math.min(
    TITAN_PRESENT_ATK_DEBUFF_MAX,
    roundStat(totalAtkStacks * TITAN_PRESENT_ATK_DEBUFF_STEP)
  );
  const titanVulnPct = Math.min(
    TITAN_PRESENT_VULN_MAX,
    roundStat(totalVulnStacks * TITAN_PRESENT_VULN_STEP)
  );
  const titanMissChancePct =
    totalMissStacks > 0
      ? Math.min(
          TITAN_PRESENT_MISS_MAX,
          TITAN_PRESENT_MISS_INITIAL + (totalMissStacks - 1) * TITAN_PRESENT_MISS_STEP
        )
      : 0;
  target.titanAtkDebuffPct = titanAtkDebuffPct;
  target.titanVulnPct = titanVulnPct;
  target.titanMissChancePct = titanMissChancePct;
  return { titanAtkDebuffPct, titanVulnPct, titanMissChancePct };
}

export function applyTitanPresentDebuff(attacker, target, rng = Math.random, forcedType = null) {
  if (!attacker || !target || target.dead) {
    return { applied: false };
  }
  let debuffType = TITAN_PRESENT_DEBUFF_TYPES.includes(forcedType) ? forcedType : null;
  if (!debuffType) {
    const roll = typeof rng === 'function' ? rng() : Math.random();
    const safeRoll = Math.min(0.999999, Math.max(0, Number(roll) || 0));
    debuffType =
      TITAN_PRESENT_DEBUFF_TYPES[Math.floor(safeRoll * TITAN_PRESENT_DEBUFF_TYPES.length)] ||
      'atk_down';
  }
  if (!target.titanDebuffSources || typeof target.titanDebuffSources !== 'object') {
    target.titanDebuffSources = {};
  }
  const sourceUid = String(attacker.uid || 'titan_source');
  const prevEntry = target.titanDebuffSources[sourceUid] || {
    atkStacks: 0,
    vulnStacks: 0,
    missStacks: 0,
  };
  const nextEntry = {
    atkStacks: Math.max(0, Math.floor(Number(prevEntry.atkStacks) || 0)),
    vulnStacks: Math.max(0, Math.floor(Number(prevEntry.vulnStacks) || 0)),
    missStacks: Math.max(0, Math.floor(Number(prevEntry.missStacks) || 0)),
  };
  if (debuffType === 'atk_down') {
    nextEntry.atkStacks += 1;
  } else if (debuffType === 'vuln_up') {
    nextEntry.vulnStacks += 1;
  } else {
    nextEntry.missStacks += 1;
  }
  target.titanDebuffSources[sourceUid] = nextEntry;
  const stats = recomputeTitanPresentDebuffsOnUnit(target);
  const label =
    debuffType === 'atk_down'
      ? `🎁 攻-${Math.round(stats.titanAtkDebuffPct * 100)}%`
      : debuffType === 'vuln_up'
        ? `🎁 被ダメ+${Math.round(stats.titanVulnPct * 100)}%`
        : `🎁 ミス率${stats.titanMissChancePct}%`;
  return {
    applied: true,
    debuffType,
    sourceUid,
    label,
    ...stats,
  };
}

export function clearTitanPresentDebuffsBySource(sourceUid, opposingTeam) {
  if (!sourceUid || !Array.isArray(opposingTeam)) return [];
  const cleared = [];
  for (const unit of opposingTeam) {
    if (!unit || !unit.titanDebuffSources || typeof unit.titanDebuffSources !== 'object') continue;
    if (!Object.prototype.hasOwnProperty.call(unit.titanDebuffSources, sourceUid)) continue;
    delete unit.titanDebuffSources[sourceUid];
    const stats = recomputeTitanPresentDebuffsOnUnit(unit);
    cleared.push({
      unit,
      unitUid: unit.uid,
      ...stats,
    });
  }
  return cleared;
}

export function computeTitanSpongeReviveHp(maxHp) {
  return roundStat(Math.max(0.1, (Number(maxHp) || 1) * 0.25));
}

export function shouldTriggerFireBallSingle(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'fire_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 5 === 0;
}

export function shouldTriggerFireBallAll(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'fire_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 12 === 0;
}

export const POISON_MULTIPLIERS = Object.freeze([1, 1.5, 2, 2.5, 3]);

export function applyPurpleLaserPoison(attacker, target) {
  if (!attacker || !target || target.dead) return { applied: false, stacks: 0, damage: 0 };
  target.poisonStacks = Math.min(5, (Number(target.poisonStacks) || 0) + 1);
  const attackerAtk = decodeInfinityToken(attacker.atk ?? attacker.baseAtk, 2.2);
  const baseHalfAtk = attackerAtk === Infinity ? Infinity : roundStat((attackerAtk || 2.2) * 0.5);
  const prevHalf = decodeInfinityToken(target.poisonHalfAtk, 0);
  target.poisonHalfAtk = baseHalfAtk === Infinity || prevHalf === Infinity ? Infinity : Math.max(prevHalf, baseHalfAtk);
  const mult = POISON_MULTIPLIERS[Math.min(POISON_MULTIPLIERS.length - 1, target.poisonStacks - 1)];
  const damage = target.poisonHalfAtk === Infinity ? Infinity : roundStat(target.poisonHalfAtk * mult);
  return {
    applied: true,
    stacks: target.poisonStacks,
    multiplier: mult,
    damage,
  };
}

export const CLOCK_BALL_MAX_TICKS = 24;

export function advanceClockBallTick(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'clock_ball') {
    return { triggered: false, tick: 0 };
  }
  const current = Math.max(0, Number(unit.clockTick) || 0);
  const next = current + 1;
  if (next >= CLOCK_BALL_MAX_TICKS) {
    unit.clockTick = 0;
    return { triggered: true, tick: 0 };
  }
  unit.clockTick = next;
  return { triggered: false, tick: next };
}

export function applyClockAlarmDebuff(target) {
  if (!target || target.dead) return { applied: false };
  target.stunTurns = Math.max(Number(target.stunTurns) || 0, 1);
  target.atkDebuffTurns = Math.max(Number(target.atkDebuffTurns) || 0, 2);
  target.atkMultiplier = 0.6;
  return {
    applied: true,
    stunTurns: target.stunTurns,
    atkMultiplier: 0.6,
  };
}

export function computeRaidSpongeReviveHp(maxHp) {
  return roundStat(Math.max(0.1, (Number(maxHp) || 1) * 0.25));
}

export function shouldTriggerRaidLaserHyper(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'raid_laser_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 5 === 0;
}

export function shouldTriggerRaidMagicianGreatBurn(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'raid_magician_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 4 === 0;
}

export function applyRaidMagicianGreatBurn(target) {
  if (!target || target.dead) return { applied: false };
  target.stunTurns = Math.max(Number(target.stunTurns) || 0, 1);
  target.heavyBurnChanceTurns = Math.max(Number(target.heavyBurnChanceTurns) || 0, 1);
  target.burnTurns = Math.max(Number(target.burnTurns) || 0, 2);
  return {
    applied: true,
    stunTurns: target.stunTurns,
    heavyBurnChanceTurns: target.heavyBurnChanceTurns,
    burnTurns: target.burnTurns,
  };
}

export function shouldTriggerEvoTitanMinigun(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'evo_titan_raid_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 5 === 0;
}

export function shouldTriggerEvoMinionDoubleHit(unit) {
  if (!unit || unit.dead) return false;
  const baseId = getBaseBallId(unit.ballId);
  if (!unit.isMinion && baseId !== 'evo_titan_raid_minion') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 2 === 0;
}

export function shouldTriggerTitanRaidTripleAtk(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'titan_raid_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 3 === 0;
}

export function shouldTriggerTitanRaidPierce(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'titan_raid_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % 6 === 0;
}

export function getTurnShotCountAndMult(attacker) {
  if (!attacker) return { shotCount: 1, dmgMult: 1, mode: 'normal' };
  if (shouldTriggerEvoTitanMinigun(attacker)) {
    return { shotCount: 16, dmgMult: 0.25, mode: 'evo_minigun' };
  }
  if (shouldTriggerRaidLaserHyper(attacker)) {
    return { shotCount: 6, dmgMult: 0.5, mode: 'raid_hyper_laser' };
  }
  if (shouldTriggerEvoMinionDoubleHit(attacker)) {
    return { shotCount: 2, dmgMult: 1, mode: 'evo_minion_double' };
  }
  if (shouldTriggerLedLightIllumination(attacker) || attacker.isIlluminating) {
    return { shotCount: 4, dmgMult: 1, mode: 'led_illumination' };
  }
  if (shouldTriggerUpgradedSleighTitanRush(attacker) || attacker.isSleighRush) {
    return { shotCount: 1, dmgMult: 4, mode: 'sleigh_rush' };
  }
  return {
    shotCount: getAttackMultiHitCount(attacker),
    dmgMult: 1,
    mode: 'normal',
  };
}

export function consumeIncomingParryTurnAfterAttack(team) {
  if (!Array.isArray(team)) return [];
  const expired = [];
  for (const unit of team) {
    if (!unit) continue;
    if (unit.parryJustActivated) {
      unit.parryJustActivated = false;
      continue;
    }
    if ((Number(unit.parryTurns) || 0) > 0 && !unit.dead) {
      unit.parryTurns = Math.max(0, Number(unit.parryTurns) - 1);
      if (unit.parryTurns === 0) {
        expired.push(unit.uid);
      }
    }
  }
  return expired;
}

export function createEvoTitanMinionUnitsData(parentUnit) {
  if (!parentUnit || getBaseBallId(parentUnit.ballId) !== 'evo_titan_raid_ball') return [];
  const parentMaxHp = Math.max(1, decodeInfinityToken(parentUnit.maxHp, 45));
  const parentAtk = Math.max(0.1, decodeInfinityToken(parentUnit.baseAtk ?? parentUnit.atk, 3.2));
  const minionHp = roundStat(Math.max(0.5, parentMaxHp / 6));
  const minionAtk = roundStat(Math.max(0.1, parentAtk / 3));
  const ownerFields = parentUnit.ownerMemberId
    ? {
        ownerMemberId: parentUnit.ownerMemberId,
        ownerName: parentUnit.ownerName,
        ownerOrderIndex: parentUnit.ownerOrderIndex,
        isLeaderOwner: parentUnit.isLeaderOwner,
      }
    : {};

  return [1, 2].map((idx) => ({
    uid: `${parentUnit.uid}_minion_${idx}`,
    ballId: 'evo_titan_raid_minion',
    isCloned: false,
    name: `エボタイタン子分${idx}`,
    rarity: parentUnit.rarity || 'unique',
    level: parentUnit.level || 1,
    maxHp: minionHp,
    hp: minionHp,
    baseAtk: minionAtk,
    atk: minionAtk,
    multiHitCount: 1,
    sizeScale: 0.85,
    weaponType: '',
    attributes: ['2T毎2回連続攻撃'],
    piercing: false,
    isPhysical: true,
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: false,
    isMinion: true,
    spawnedMinions: false,
    parryTurns: 0,
    parryJustActivated: false,
    isPresentStack: false,
    presentQueue: [],
    presentFrontTurnCounter: 0,
    spawnedByUid: String(parentUnit.uid || ''),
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
    yellowSynergyActive: false,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    titanAtkDebuffPct: 0,
    titanVulnPct: 0,
    titanMissChancePct: 0,
    titanDebuffSources: {},
    burnTurns: 0,
    heavyBurnChanceTurns: 0,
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
    ...ownerFields,
  }));
}

export function checkAndSpawnEvoTitanMinions(unit, ownTeam = null) {
  if (!unit || getBaseBallId(unit.ballId) !== 'evo_titan_raid_ball' || unit.spawnedMinions) {
    return { triggered: false, minions: [] };
  }
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 45));
  const curHp = Math.max(0, decodeInfinityToken(unit.hp, 0));
  if (curHp > maxHp * 0.25) {
    return { triggered: false, minions: [] };
  }
  unit.spawnedMinions = true;
  const minions = createEvoTitanMinionUnitsData(unit);
  if (Array.isArray(ownTeam)) {
    const unitIdx = ownTeam.indexOf(unit);
    ownTeam.splice(unitIdx >= 0 ? unitIdx + 1 : ownTeam.length, 0, ...minions);
  }
  return { triggered: true, minions };
}

// Candy Cane Ball: When HP <= 50%, once per battle restores HP to max, ATK halved
export function shouldTriggerCandyCaneHeal(unit) {
  if (!unit || unit.dead || unit.usedCandyCaneHeal) return false;
  if (unit.isWall || unit.isFlower || unit.isPresentStack || unit.isMinion || unit.isMiniPresent) return false;
  if (getBaseBallId(unit.ballId) !== 'candy_cane_ball') return false;
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 11));
  const hp = Math.max(0, decodeInfinityToken(unit.hp, 0));
  return hp <= maxHp * 0.5;
}

export function applyCandyCaneHeal(unit) {
  if (!unit || unit.dead || unit.usedCandyCaneHeal) return { healed: 0, newAtk: unit?.atk || 0 };
  if (unit.isWall || unit.isFlower || unit.isPresentStack || unit.isMinion || unit.isMiniPresent) {
    return { healed: 0, newAtk: unit?.atk || 0 };
  }
  if (getBaseBallId(unit.ballId) !== 'candy_cane_ball') {
    return { healed: 0, newAtk: unit?.atk || 0 };
  }
  unit.usedCandyCaneHeal = true;
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 11));
  const healed = roundStat(maxHp - Math.max(0, decodeInfinityToken(unit.hp, 0)));
  unit.hp = maxHp;
  unit.atk = Math.max(0.1, roundStat(decodeInfinityToken(unit.atk, 2.1) * 0.5));
  return { healed, newAtk: unit.atk };
}

// LED Light Ball: Every 3 turns, shines on enemy and attacks 0.5 x 4
export function shouldTriggerLedLightIllumination(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId) === 'led_light_ball' && Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % 3 === 0;
}

// Sock Ball: Every 2 turns, summons a Mini Present (HP 5, ATK 0.5) that stacks
export function shouldTriggerSockMiniPresent(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId) === 'sock_ball' && Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % 2 === 0;
}

export function addOrStackMiniPresentBehindSock(sockUnit, ownTeam) {
  if (!sockUnit || !Array.isArray(ownTeam)) {
    return { stackUnit: null, miniUnit: null, stacked: false, stackCount: 0 };
  }
  const existing = ownTeam.find(
    (u) => u && !u.dead && u.ballId === 'mini_present' && u.ownerUid === sockUnit.uid
  );
  if (existing) {
    const unitHp = MINI_PRESENT_SPEC?.hp || 5;
    const nextStack = (Number(existing.stackCount) || 1) + 1;
    existing.name = 'ミニプレゼント';
    existing.stackCount = nextStack;
    existing.maxHp = roundStat(nextStack * unitHp);
    existing.hp = Math.min(existing.maxHp, roundStat((Number(existing.hp) || 0) + unitHp));
    existing.atk = roundStat(nextStack * (MINI_PRESENT_SPEC?.atk || 0.5));
    existing.baseAtk = existing.atk;
    if (!existing.svg && MINI_PRESENT_SPEC?.svg) {
      existing.svg = MINI_PRESENT_SPEC.svg;
    }
    return { stackUnit: existing, miniUnit: existing, stacked: true, stackCount: nextStack };
  }
  const miniUnit = {
    uid: `${sockUnit.uid}_mini_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    ballId: 'mini_present',
    name: MINI_PRESENT_SPEC?.name || 'ミニプレゼント',
    rarity: 'common',
    level: 1,
    hp: MINI_PRESENT_SPEC?.hp || 5,
    maxHp: MINI_PRESENT_SPEC?.hp || 5,
    baseAtk: MINI_PRESENT_SPEC?.atk || 0.5,
    atk: MINI_PRESENT_SPEC?.atk || 0.5,
    stackCount: 1,
    multiHitCount: 1,
    turnCounter: 0,
    dead: false,
    isMinion: true,
    isMiniPresent: true,
    svg: MINI_PRESENT_SPEC?.svg || '',
    ownerUid: sockUnit.uid,
    sizeScale: 0.85,
    burnTurns: 0,
    heavyBurnChanceTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    poisonStacks: 0,
    poisonHalfAtk: 0,
    glitchTurns: 0,
  };
  const sockIdx = ownTeam.indexOf(sockUnit);
  ownTeam.splice(sockIdx >= 0 ? sockIdx + 1 : ownTeam.length, 0, miniUnit);
  return { stackUnit: miniUnit, miniUnit, stacked: false, stackCount: 1 };
}

export function createMiniPresentUnitData(sockUnit, ownTeam = null) {
  const miniUid = `${sockUnit.uid}_mini_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const miniUnit = {
    uid: miniUid,
    ballId: 'mini_present',
    level: 1,
    hp: 5,
    maxHp: 5,
    atk: 0.5,
    multiHitCount: 1,
    turnCounter: 0,
    dead: false,
    isMinion: true,
    ownerUid: sockUnit.uid,
    burnTurns: 0,
    heavyBurnChanceTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    poisonStacks: 0,
    poisonHalfAtk: 0,
  };
  if (Array.isArray(ownTeam)) {
    const sockIdx = ownTeam.indexOf(sockUnit);
    ownTeam.splice(sockIdx >= 0 ? sockIdx + 1 : ownTeam.length, 0, miniUnit);
  }
  return miniUnit;
}

// Gingerbread Ball: Heals 15% every 6-8 turns; shoots piercing arrow every 3 turns
export function shouldTriggerGingerbreadHeal(unit) {
  if (!unit || unit.dead) return false;
  if (getBaseBallId(unit.ballId) !== 'gingerbread_ball') return false;
  const nextTurn = unit.nextGingerHealTurn || 7;
  return Number(unit.turnCounter) >= nextTurn;
}

export function applyGingerbreadHeal(unit, rng = Math.random) {
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 35));
  const healAmount = Math.max(1, Math.round(maxHp * 0.15));
  const healed = applyHealToUnit(unit, healAmount);
  const randStep = Math.floor((typeof rng === 'function' ? rng() : Math.random()) * 3) + 6;
  unit.nextGingerHealTurn = Number(unit.turnCounter) + randStep;
  return { healAmount: healed, nextGingerHealTurn: unit.nextGingerHealTurn };
}

export function shouldTriggerGingerbreadArrow(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId) === 'gingerbread_ball' && Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % 3 === 0;
}

// Present Titan Santa Ball: Turn 1 takes out present, Turn 2 throws it
export const TITAN_SANTA_GIFT_TYPES = Object.freeze(['red', 'blue', 'yellow', 'black', 'white']);

export function shouldTriggerTitanSantaGiftThrow(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId) === 'present_titan_santa_ball' && Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % 2 === 0;
}

export function pickTitanSantaGiftType(rng = Math.random) {
  const roll = typeof rng === 'function' ? rng() : Math.random();
  const idx = Math.min(TITAN_SANTA_GIFT_TYPES.length - 1, Math.floor(roll * TITAN_SANTA_GIFT_TYPES.length));
  return TITAN_SANTA_GIFT_TYPES[idx];
}

export function resolveTitanSantaGift(attacker, target, rng = Math.random, forcedType = null) {
  const giftType = forcedType || pickTitanSantaGiftType(rng);
  const baseAtk = getEffectiveUnitAtk(attacker) || 6;
  const result = {
    giftType,
    damage: baseAtk,
    burnApplied: false,
    atkDebuffApplied: false,
    vulnApplied: false,
    stunApplied: false,
    poisonApplied: false,
    description: '',
  };

  if (giftType === 'red') {
    target.burnTurns = Math.max(Number(target.burnTurns) || 0, 2);
    result.burnApplied = true;
    result.description = '赤プレゼント！攻撃＆敵を2ターン火傷状態にした！';
  } else if (giftType === 'blue') {
    target.atkDebuffTurns = 1;
    target.atkMultiplier = 0.75;
    target.damageTakenVulnTurns = 3;
    target.damageTakenVulnMult = 1.75;
    result.atkDebuffApplied = true;
    result.vulnApplied = true;
    result.description = '青プレゼント！攻撃＆1ターン敵攻75%＆3ターン被ダメージ+75%！';
  } else if (giftType === 'yellow') {
    target.stunTurns = Math.max(Number(target.stunTurns) || 0, 1);
    result.stunApplied = true;
    result.description = '黄色プレゼント！攻撃＆敵を1ターンスタンさせた！';
  } else if (giftType === 'black') {
    result.damage = roundStat(baseAtk * 2);
    result.description = `黒プレゼント！攻撃力の2倍ダメージ(${result.damage})！`;
  } else if (giftType === 'white') {
    target.poisonStacks = Math.min(3, (Number(target.poisonStacks) || 0) + 1);
    target.poisonHalfAtk = Math.max(1, roundStat(baseAtk * 0.5));
    target.poisonTurns = 2;
    result.poisonApplied = true;
    result.description = '白プレゼントが飛び散った！攻撃＆敵を2ターン毒状態にした！';
  }

  return result;
}

// Upgraded Sleigh Titan Santa Ball
export function shouldTriggerUpgradedSleighTitanAoe(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId) === 'upgraded_sleigh_titan_santa_ball' && Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % 4 === 0;
}

export function shouldTriggerUpgradedSleighTitanRush(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId) === 'upgraded_sleigh_titan_santa_ball' && Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % 10 === 0;
}

// Sleigh Santa Boss
export const SLEIGH_SANTA_PRESENT_COLORS = Object.freeze(['red', 'blue', 'yellow']);

export function shouldTriggerSleighSantaPresent(unit) {
  if (!unit || unit.dead) return false;
  return getBaseBallId(unit.ballId || unit.id) === 'sleigh_santa' && Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % 3 === 0;
}

export function pickSleighSantaPresentColor(rng = Math.random) {
  const roll = typeof rng === 'function' ? rng() : Math.random();
  const idx = Math.min(SLEIGH_SANTA_PRESENT_COLORS.length - 1, Math.floor(roll * SLEIGH_SANTA_PRESENT_COLORS.length));
  return SLEIGH_SANTA_PRESENT_COLORS[idx];
}

export function resolveSleighSantaPresent(attacker, target, rng = Math.random, forcedColor = null) {
  const color = forcedColor || pickSleighSantaPresentColor(rng);
  const baseAtk = getEffectiveUnitAtk(attacker) || 6;
  let damageMult = 1.5;
  if (color === 'red') {
    damageMult = roundStat(1.5 * 1.5); // 2.25x
  }
  const rawDamage = roundStat(baseAtk * damageMult);

  let blueVulnApplied = false;
  let stunned = false;
  if (color === 'blue' && target) {
    target.sleighBlueVulnTurns = 1;
    target.sleighBlueVulnMult = 1.25;
    blueVulnApplied = true;
  } else if (color === 'yellow' && target) {
    target.stunTurns = Math.max(Number(target.stunTurns) || 0, 1);
    stunned = true;
  }

  return {
    color,
    rawDamage,
    damageMult,
    blueVulnApplied,
    stunned,
    description:
      color === 'red'
        ? `赤プレゼント投擲！1.5倍の特大ダメージ（${rawDamage}）！`
        : color === 'blue'
          ? `青プレゼント投擲（${rawDamage}ダメ）！1ターンの間、受けるダメージが25%増加！`
          : `黄色プレゼント投擲（${rawDamage}ダメ）！相手を1ターンスタンさせた！`,
  };
}

// Glitch Ball (Command-only Legend: HP 40, ATK 3.5)
export const GLITCH_ATTACK_INTERVAL = 3;
export const GLITCH_DEBUFF_TURNS = 2;

export function shouldTriggerGlitchAttack(unit) {
  if (!unit || unit.dead) return false;
  return (
    getBaseBallId(unit.ballId) === 'glitch_ball' &&
    Number(unit.turnCounter) > 0 &&
    Number(unit.turnCounter) % GLITCH_ATTACK_INTERVAL === 0
  );
}

export function applyGlitchDebuff(target, turns = GLITCH_DEBUFF_TURNS) {
  if (!target || target.dead) return { applied: false, glitchTurns: 0 };
  const nextTurns = Math.max(Number(target.glitchTurns) || 0, Math.max(1, Math.floor(Number(turns) || GLITCH_DEBUFF_TURNS)));
  target.glitchTurns = nextTurns;
  return {
    applied: true,
    glitchTurns: nextTurns,
    label: `バグ状態(${nextTurns}T)! 攻-25%/被+25%`,
  };
}

export function createGlitchCopyUnitData(dyingGlitchUnit, opposingTeam, rng = Math.random) {
  if (!dyingGlitchUnit || !Array.isArray(opposingTeam)) return null;
  if (getBaseBallId(dyingGlitchUnit.ballId) !== 'glitch_ball') return null;
  const livingEnemies = opposingTeam.filter((u) => u && !u.dead && !u.isWall);
  const fallbackEnemies = opposingTeam.filter((u) => u && !u.isWall);
  const pool = livingEnemies.length > 0 ? livingEnemies : fallbackEnemies;
  if (pool.length === 0) return null;

  const roll = typeof rng === 'function' ? rng() : Math.random();
  const safeRoll = Math.min(0.999999, Math.max(0, Number(roll) || 0));
  const source = pool[Math.floor(safeRoll * pool.length)] || pool[0];

  const srcMaxHp = decodeInfinityToken(source.maxHp, 10);
  const copyMaxHp = srcMaxHp === Infinity ? Infinity : roundStat(Math.max(1, srcMaxHp * 0.1));
  const srcBaseAtk = decodeInfinityToken(source.baseAtk ?? source.atk, 1);
  const copyAtk = srcBaseAtk === Infinity ? Infinity : roundStat(Math.max(0.1, srcBaseAtk * 0.5));
  const copyUid = `${dyingGlitchUnit.uid}_copy_${Date.now()}_${Math.floor(safeRoll * 10000)}`;

  return {
    uid: copyUid,
    ballId: String(source.ballId || 'sponge_ball'),
    isCloned: true,
    glitchCopied: true,
    name: `${source.name || 'コピー'} (バグ複製)`,
    rarity: source.rarity || 'common',
    level: Math.max(1, Number(source.level) || 1),
    maxHp: copyMaxHp,
    hp: copyMaxHp,
    baseAtk: copyAtk,
    atk: copyAtk,
    multiHitCount: Math.max(1, Number(source.multiHitCount) || 1),
    sizeScale: Number(source.sizeScale) || 1,
    weaponType: typeof source.weaponType === 'string' ? source.weaponType : '',
    attributes: Array.isArray(source.attributes) ? [...source.attributes] : [],
    piercing: Boolean(source.piercing),
    isPhysical: source.isPhysical !== false,
    svg: source.svg || '',
    revived: true,
    exploded: true,
    summonedWall: true,
    spearTriggered: true,
    usedCandyCaneHeal: true,
    isWall: false,
    isFlower: Boolean(source.isFlower),
    isMinion: Boolean(source.isMinion),
    isMiniPresent: Boolean(source.isMiniPresent),
    spawnedMinions: true,
    parryTurns: 0,
    parryJustActivated: false,
    isPresentStack: false,
    presentQueue: [],
    presentFrontTurnCounter: 0,
    spawnedByUid: String(dyingGlitchUnit.uid || ''),
    blizzardCharge: 0,
    growthStage: 'none',
    flowerSpawned: true,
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
    titanAtkDebuffPct: 0,
    titanVulnPct: 0,
    titanMissChancePct: 0,
    titanDebuffSources: {},
    burnTurns: 0,
    heavyBurnChanceTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    clockTick: 0,
    poisonStacks: 0,
    poisonHalfAtk: 0,
    poisonTurns: 0,
    damageTakenVulnTurns: 0,
    damageTakenVulnMult: 1,
    sleighBlueVulnTurns: 0,
    sleighBlueVulnMult: 1,
    sleighAtk75Turns: 0,
    glitchTurns: 0,
    glitchMult: 1,
    oneShotPerfectCount: 0,
    dead: false,
    ...(dyingGlitchUnit.ownerMemberId
      ? {
          ownerMemberId: dyingGlitchUnit.ownerMemberId,
          ownerName: dyingGlitchUnit.ownerName,
          ownerOrderIndex: dyingGlitchUnit.ownerOrderIndex,
          isLeaderOwner: dyingGlitchUnit.isLeaderOwner,
        }
      : {}),
  };
}

// ===== Admin Crate Balls (Kotaro / Ramo / Dragon) =====

export const HONEY_MAX_STACKS = 9;
export const BLACK_ORE_CHIP_INTERVAL = 7;
export const BLACK_ORE_MAX_CHIPS = 2;
export const ADMIN_RAMO_HACKER_INTERVAL = 4;
export const RIO_DARK_LIFESTEAL_RATIO = 0.33;

export function clearAllStatusAilments(unit) {
  if (!unit) return;
  unit.burnTurns = 0;
  unit.heavyBurnChanceTurns = 0;
  unit.poisonStacks = 0;
  unit.poisonHalfAtk = 0;
  unit.poisonTurns = 0;
  unit.iceTurns = 0;
  unit.frostFreezeTurns = 0;
  unit.chillGauge = 0;
  unit.stunTurns = 0;
  unit.atkDebuffTurns = 0;
  unit.atkMultiplier = 1;
  unit.missDebuffTurns = 0;
  unit.damageTakenVulnTurns = 0;
  unit.damageTakenVulnMult = 1;
  unit.sleighBlueVulnTurns = 0;
  unit.sleighBlueVulnMult = 1;
  unit.sleighAtk75Turns = 0;
  unit.glitchTurns = 0;
  unit.glitchMult = 1;
  unit.confusedTurns = 0;
}

export function getHoneyModifiers(unit) {
  const stacks = Math.max(0, Math.min(HONEY_MAX_STACKS, Math.floor(Number(unit?.honeyStacks) || 0)));
  if (stacks >= 9) {
    return { stacks, atkMult: 0.5, incomingVulnMult: 1.4, actEveryTwoTurns: true };
  }
  if (stacks >= 6) {
    return { stacks, atkMult: 0.65, incomingVulnMult: 1.2, actEveryTwoTurns: false };
  }
  if (stacks >= 3) {
    return { stacks, atkMult: 0.75, incomingVulnMult: 1, actEveryTwoTurns: false };
  }
  return { stacks, atkMult: 1, incomingVulnMult: 1, actEveryTwoTurns: false };
}

export function accumulateHoneyOnAttack(unit) {
  if (!unit || getBaseBallId(unit.ballId) !== 'honey_ball') {
    return { stacks: 0, increased: false, tierChanged: false };
  }
  const prev = Math.max(0, Math.min(HONEY_MAX_STACKS, Math.floor(Number(unit.honeyStacks) || 0)));
  const next = Math.min(HONEY_MAX_STACKS, prev + 1);
  unit.honeyStacks = next;
  const tierOf = (s) => (s >= 9 ? 3 : s >= 6 ? 2 : s >= 3 ? 1 : 0);
  return {
    stacks: next,
    increased: next > prev,
    tierChanged: tierOf(next) > tierOf(prev),
    ...getHoneyModifiers(unit),
  };
}

export function shouldSkipHoneyTurn(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'honey_ball') return false;
  const stacks = Math.max(0, Number(unit.honeyStacks) || 0);
  if (stacks < 9) return false;
  const nextSkip = !Boolean(unit.honeySkipNextTurn);
  unit.honeySkipNextTurn = nextSkip;
  return nextSkip;
}

export function shouldTriggerBlackOreChip(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'black_ore_ball') return false;
  const chips = Math.max(0, Number(unit.blackOreChips) || 0);
  return (
    chips < BLACK_ORE_MAX_CHIPS &&
    Number(unit.turnCounter) > 0 &&
    Number(unit.turnCounter) % BLACK_ORE_CHIP_INTERVAL === 0
  );
}

export function applyBlackOrePickaxeChip(unit) {
  if (!unit || getBaseBallId(unit.ballId) !== 'black_ore_ball') {
    return { chipped: false, chips: 0 };
  }
  const currentChips = Math.max(0, Math.floor(Number(unit.blackOreChips) || 0));
  if (currentChips >= BLACK_ORE_MAX_CHIPS) {
    return { chipped: false, chips: currentChips };
  }
  const origMaxHp =
    Number(unit.blackOreOrigMaxHp) > 0
      ? Number(unit.blackOreOrigMaxHp)
      : decodeInfinityToken(unit.maxHp, 45);
  const origAtk =
    Number(unit.blackOreOrigAtk) > 0
      ? Number(unit.blackOreOrigAtk)
      : decodeInfinityToken(unit.baseAtk ?? unit.atk, 4.5);
  unit.blackOreOrigMaxHp = origMaxHp;
  unit.blackOreOrigAtk = origAtk;

  const nextChips = Math.min(BLACK_ORE_MAX_CHIPS, currentChips + 1);
  unit.blackOreChips = nextChips;
  const remainingFactor = Math.max(0.5, 1 - nextChips * 0.25);

  if (Number.isFinite(origMaxHp)) {
    const newMaxHp = Math.max(1, roundStat(origMaxHp * remainingFactor));
    unit.maxHp = newMaxHp;
    unit.hp = Math.min(newMaxHp, Math.max(1, roundStat(Math.min(Number(unit.hp) || newMaxHp, newMaxHp))));
  }
  if (Number.isFinite(origAtk)) {
    const newAtk = Math.max(0.1, roundStat(origAtk * remainingFactor));
    unit.baseAtk = newAtk;
    unit.atk = newAtk;
  }
  return {
    chipped: true,
    chips: nextChips,
    remainingFactor,
    maxHp: unit.maxHp,
    atk: unit.atk,
  };
}

export function canActivateBlackOreTimeStop(battleState) {
  if (!battleState || battleState.turn === 'finished' || !Array.isArray(battleState.playerTeam)) {
    return null;
  }
  if ((Number(battleState.blackOreTimeStopTurns) || 0) > 0) {
    return null;
  }
  return (
    battleState.playerTeam.find(
      (u) =>
        u &&
        !u.dead &&
        getBaseBallId(u.ballId) === 'black_ore_ball' &&
        !u.blackOreTimeStopUsed
    ) || null
  );
}

export function checkAndTriggerLambMeatCook(unit, ownTeam) {
  if (!unit || getBaseBallId(unit.ballId) !== 'lamb_meat_ball' || unit.lambCooked) {
    return { triggered: false, boostedAllies: [] };
  }
  const maxHp = decodeInfinityToken(unit.maxHp, 36);
  const curHp = decodeInfinityToken(unit.hp, 0);
  if (!Number.isFinite(maxHp) || curHp > maxHp * 0.5) {
    return { triggered: false, boostedAllies: [] };
  }
  unit.lambCooked = true;
  unit.hp = 0;
  unit.dead = true;
  const boostedAllies = [];
  if (Array.isArray(ownTeam)) {
    for (const ally of ownTeam) {
      if (!ally || ally.dead || ally.isWall || ally.uid === unit.uid) continue;
      const allyMax = decodeInfinityToken(ally.maxHp, 1);
      if (!Number.isFinite(allyMax)) continue;
      const bonus = Math.max(0.1, roundStat(allyMax * 0.1));
      ally.maxHp = roundStat(allyMax + bonus);
      ally.hp = Math.min(ally.maxHp, roundStat((Number(ally.hp) || 0) + bonus));
      boostedAllies.push({ uid: ally.uid, bonus, maxHp: ally.maxHp, hp: ally.hp });
    }
  }
  return { triggered: true, boostedAllies };
}

export function shouldTriggerAdminRamoHackerTool(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'admin_ramo_ball') return false;
  return Number(unit.turnCounter) > 0 && Number(unit.turnCounter) % ADMIN_RAMO_HACKER_INTERVAL === 0;
}

export function applyAdminRamoHackerTool(target) {
  if (!target || target.dead) {
    return { hits: 0, mode: 'none', glitchMult: 1, damageMult: 1, label: '' };
  }
  const hits = Math.max(0, Math.floor(Number(target.hackerToolHits) || 0)) + 1;
  target.hackerToolHits = hits;
  if (hits === 1) {
    target.glitchTurns = Math.max(Number(target.glitchTurns) || 0, 2);
    target.glitchMult = Math.max(Number(target.glitchMult) || 1, 1);
    return { hits, mode: 'glitch', glitchMult: 1, damageMult: 1, label: 'ハッカーツール! バグ付与(2T)' };
  }
  if (hits === 2) {
    target.glitchTurns = Math.max(Number(target.glitchTurns) || 0, 2);
    target.glitchMult = 2;
    return { hits, mode: 'double_glitch', glitchMult: 2, damageMult: 1, label: 'ハッカーツール2回目! バグ効果2倍!' };
  }
  return {
    hits,
    mode: 'triple_damage',
    glitchMult: Math.max(Number(target.glitchMult) || 1, 2),
    damageMult: 3,
    label: 'ハッカーツール3回目! 3倍ダメージ!',
  };
}

export function applyAdminRamoDeathHijack(dyingUnit, opposingTeam) {
  if (!dyingUnit || getBaseBallId(dyingUnit.ballId) !== 'admin_ramo_ball' || dyingUnit.adminRamoHijacked) {
    return { hijacked: false, targetUid: '' };
  }
  if (!Array.isArray(opposingTeam)) return { hijacked: false, targetUid: '' };
  const target = opposingTeam.find((u) => u && !u.dead && !u.isWall) || opposingTeam.find((u) => u && !u.dead);
  if (!target) return { hijacked: false, targetUid: '' };
  dyingUnit.adminRamoHijacked = true;
  target.confusedTurns = Math.max(Number(target.confusedTurns) || 0, 99);
  target.confusedTurnCounter = 0;
  return { hijacked: true, targetUid: target.uid, targetName: target.name };
}

export function shouldTriggerConfusionSelfAttack(unit) {
  if (!unit || unit.dead || (Number(unit.confusedTurns) || 0) <= 0) return false;
  unit.confusedTurnCounter = (Number(unit.confusedTurnCounter) || 0) + 1;
  unit.confusedTurns = Math.max(0, (Number(unit.confusedTurns) || 0) - 1);
  return unit.confusedTurnCounter % 2 === 1;
}

export function roundToHalf(value) {
  const num = decodeInfinityToken(value, 0);
  if (num === Infinity) return Infinity;
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.max(0.5, Math.round(num * 2) / 2);
}

export function applyMoyomotoCubeRounding(dmg, attacker, defender) {
  if (dmg === Infinity || !Number.isFinite(dmg) || dmg <= 0) return dmg;
  const attIsCube = attacker && getBaseBallId(attacker.ballId) === 'moyomoto_cube';
  const defIsCube = defender && getBaseBallId(defender.ballId) === 'moyomoto_cube';
  if (attIsCube || defIsCube) {
    return roundToHalf(dmg);
  }
  return dmg;
}

export function computeRioDarkLifesteal(attacker, dealtDamage) {
  if (!attacker || attacker.dead || getBaseBallId(attacker.ballId) !== 'rio_dark_ball') {
    return 0;
  }
  const dealt = Number(dealtDamage) || 0;
  if (dealt <= 0) return 0;
  return Math.max(0.1, roundStat(dealt * RIO_DARK_LIFESTEAL_RATIO));
}

