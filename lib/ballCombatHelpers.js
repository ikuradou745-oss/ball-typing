import { getBaseBallId, ELF_MINION_SPEC } from '../assets/ballImages.js';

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
  if (baseId === 'elf_minion' || unitOrBall.isElfMinion) {
    return ELF_MINION_MULTI_HIT;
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

export function computeScaledStatsForLevel(baseHp, baseAtk, level, maxLevel = 50) {
  const cap = Math.max(50, Math.min(999, Math.floor(Number(maxLevel) || 50)));
  const safeLv = Math.max(1, Math.min(cap, Math.floor(Number(level) || 1)));
  const rawHp = decodeInfinityToken(baseHp, 1);
  const rawAtk = decodeInfinityToken(baseAtk, 0);
  return {
    level: safeLv,
    hp: rawHp === Infinity ? Infinity : roundStat((rawHp || 1) * Math.pow(1.0185, safeLv - 1)),
    atk: rawAtk === Infinity ? Infinity : roundStat((rawAtk || 0) * (1 + Math.floor((safeLv - 1) / 10) * 0.4)),
  };
}

export function getRarityUpgradeChance(baseRarity, luckMultiplier = 1) {
  const base = RARITY_UPGRADE_CHANCES[baseRarity] || 0;
  if (base <= 0) return 0;
  const mult = Math.max(1, Number(luckMultiplier) || 1);
  return Math.min(0.95, base * mult);
}

export function resolveEnemyTargetRarity(baseRarity, ownedOfBaseRarity, nextRarityExists, roll = Math.random(), luckMultiplier = 1) {
  if (!nextRarityExists || ownedOfBaseRarity < 6) {
    return { upgraded: false, chance: 0 };
  }
  const chance = getRarityUpgradeChance(baseRarity, luckMultiplier);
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
  const plasticBoxActive = (Number(unit.plasticBoxTurns) || 0) > 0;
  const scaledDmg =
    decodedDmg === Infinity
      ? Infinity
      : plasticBoxActive
        ? decodedDmg * 0.25
        : decodedDmg;
  const safeDmg = scaledDmg === Infinity ? Infinity : Math.max(0, roundStat(scaledDmg));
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
  const active = team.find((u) => u && !u.dead && !u.isWithered && !(Number(u.eatenTurns) > 0));
  if (active) return active;
  const nonWithered = team.find((u) => u && !u.dead && !u.isWithered);
  if (nonWithered) return nonWithered;
  return null;
}

export function findFrontAttacker(team) {
  if (!Array.isArray(team)) return null;
  const active = team.find((u) => u && !u.dead && !u.isWall && !u.isWithered && !(Number(u.eatenTurns) > 0));
  if (active) return active;
  return team.find((u) => u && !u.dead && !u.isWall && !u.isWithered) || null;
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
  const frostDjAtkBonus = Math.min(
    FROST_DJ_ATK_MAX_BONUS,
    Math.max(0, Number(unit.frostDjAtkBonusPct) || 0)
  );
  if (frostDjAtkBonus > 0) {
    mult *= 1 + frostDjAtkBonus;
  }
  const djBallDmgBonus = Math.min(
    DJ_BALL_DMG_MAX_BONUS,
    Math.max(0, Number(unit.djBallDmgBonusPct) || 0)
  );
  if (djBallDmgBonus > 0) {
    mult *= 1 + djBallDmgBonus;
  }
  const djBallAtkMult = Number(unit.djBallAtkMult);
  if (Number.isFinite(djBallAtkMult) && djBallAtkMult > 0 && djBallAtkMult < 1) {
    mult *= Math.max(DJ_BALL_SHOCKWAVE_MIN_MULT, djBallAtkMult);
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
  const fanbotAtkMult = Math.max(1, Number(unit.fanbotAtkMult) || 1);
  if (fanbotAtkMult > 1) {
    mult *= fanbotAtkMult;
  }
  if ((Number(unit.fanbotDjBoostTurns) || 0) > 0) {
    mult *= FANBOT_DJ_BOOST_MULT;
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

export const DRAGON_GLIDER_INTERVAL = 4;
export const DRAGON_GLIDER_DMG_MULT = 1.75;
export const DRAGON_GLIDER_STUN_TURNS = 1;

export function shouldTriggerDragonGlider(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'dragon_glider_ball') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % DRAGON_GLIDER_INTERVAL === 0;
}

export function applyDragonGliderDespairDebuff(target) {
  if (!target || target.dead) {
    return { applied: false, stunTurns: 0 };
  }
  target.stunTurns = Math.max(Number(target.stunTurns) || 0, DRAGON_GLIDER_STUN_TURNS);
  return {
    applied: true,
    stunTurns: target.stunTurns,
  };
}

export function getTurnShotCountAndMult(attacker) {
  if (!attacker) return { shotCount: 1, dmgMult: 1, mode: 'normal' };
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


// ===== Elf Camp Ball (Final Sale Unique) =====
export const ELF_CAMP_SPAWN_INTERVAL = 4;
export const ELF_MINION_BASE_HP = 23;
export const ELF_MINION_BASE_ATK = 0.8;
export const ELF_MINION_MULTI_HIT = 3;
export const ELF_MINION_HEAL_INTERVAL = 3;
export const ELF_MINION_HEAL_RATIO = 0.1;
export const ELF_CAMP_SHARED_DAMAGE_RATIO = 0.25;

export function getElfStatsForCampLevel(level = 1) {
  const safeLv = Math.max(1, Math.min(50, Math.floor(Number(level) || 1)));
  const scaled = computeScaledStatsForLevel(ELF_MINION_BASE_HP, ELF_MINION_BASE_ATK, safeLv);
  return {
    hp: Math.max(1, roundStat(scaled.hp)),
    atk: Math.max(0.1, roundStat(scaled.atk)),
  };
}

export function shouldTriggerElfCampSpawn(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'elf_camp_ball') return false;
  return (Number(unit.benchTurnCounter) || 0) > 0 && Number(unit.benchTurnCounter) % ELF_CAMP_SPAWN_INTERVAL === 0;
}

export function spawnOrStackElfForCamp(campUnit, ownTeam) {
  if (!campUnit || campUnit.dead || !Array.isArray(ownTeam)) {
    return { elfUnit: null, stacked: false, stackCount: 0 };
  }
  const elfStats = getElfStatsForCampLevel(campUnit.level || 1);
  const existing = ownTeam.find(
    (u) => u && !u.dead && (u.isElfMinion || u.ballId === 'elf_minion') && u.spawnedByUid === campUnit.uid
  );
  if (existing) {
    const nextStack = Math.max(1, Math.floor(Number(existing.stackCount) || 1)) + 1;
    existing.stackCount = nextStack;
    existing.maxHp = roundStat((Number(existing.maxHp) || elfStats.hp) + elfStats.hp);
    existing.hp = Math.min(existing.maxHp, roundStat((Number(existing.hp) || 0) + elfStats.hp));
    const nextAtk = roundStat(nextStack * elfStats.atk);
    existing.baseAtk = nextAtk;
    existing.atk = nextAtk;
    existing.multiHitCount = ELF_MINION_MULTI_HIT;
    if (!existing.svg && ELF_MINION_SPEC?.svg) {
      existing.svg = ELF_MINION_SPEC.svg;
    }
    return { elfUnit: existing, stacked: true, stackCount: nextStack };
  }

  const ownerFields = campUnit.ownerMemberId
    ? {
        ownerMemberId: campUnit.ownerMemberId,
        ownerName: campUnit.ownerName,
        ownerOrderIndex: campUnit.ownerOrderIndex,
        isLeaderOwner: campUnit.isLeaderOwner,
      }
    : {};

  const elfUnit = {
    uid: `${campUnit.uid}_elf_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    ballId: 'elf_minion',
    isCloned: false,
    name: ELF_MINION_SPEC?.name || 'エルフ',
    rarity: 'unique',
    level: Math.max(1, Math.floor(Number(campUnit.level) || 1)),
    maxHp: elfStats.hp,
    hp: elfStats.hp,
    baseAtk: elfStats.atk,
    atk: elfStats.atk,
    multiHitCount: ELF_MINION_MULTI_HIT,
    sizeScale: ELF_MINION_SPEC?.sizeScale || 0.92,
    weaponType: '',
    attributes: ['召喚エルフ', '3回攻撃', '3T毎HP10%回復'],
    piercing: false,
    isPhysical: true,
    svg: ELF_MINION_SPEC?.svg || '',
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: false,
    isMinion: true,
    isElfMinion: true,
    stackCount: 1,
    ownerUid: String(campUnit.uid || ''),
    spawnedByUid: String(campUnit.uid || ''),
    spawnedMinions: false,
    parryTurns: 0,
    parryJustActivated: false,
    isPresentStack: false,
    presentQueue: [],
    presentFrontTurnCounter: 0,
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
    poisonTurns: 0,
    damageTakenVulnTurns: 0,
    damageTakenVulnMult: 1,
    glitchTurns: 0,
    glitchMult: 1,
    honeyStacks: 0,
    honeySkipNextTurn: false,
    blackOreChips: 0,
    blackOreOrigMaxHp: 0,
    blackOreOrigAtk: 0,
    blackOreTimeStopUsed: false,
    lambCooked: false,
    hackerToolHits: 0,
    adminRamoHijacked: false,
    confusedTurns: 0,
    confusedTurnCounter: 0,
    oneShotPerfectCount: 0,
    dead: false,
    ...ownerFields,
  };

  // Spawn directly in front of the Elf Camp Ball
  const campIdx = ownTeam.indexOf(campUnit);
  ownTeam.splice(campIdx >= 0 ? campIdx : 0, 0, elfUnit);
  return { elfUnit, stacked: false, stackCount: 1 };
}

export function shouldTriggerElfPresentHeal(unit) {
  if (!unit || unit.dead) return false;
  if (!unit.isElfMinion && getBaseBallId(unit.ballId) !== 'elf_minion') return false;
  return (Number(unit.turnCounter) || 0) > 0 && Number(unit.turnCounter) % ELF_MINION_HEAL_INTERVAL === 0;
}

export function applyElfPresentHeal(unit) {
  if (!unit || unit.dead) return { healed: 0, hp: unit?.hp || 0 };
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, ELF_MINION_BASE_HP));
  const healAmt = Math.max(0.1, roundStat(maxHp * ELF_MINION_HEAL_RATIO));
  const healed = applyHealToUnit(unit, healAmt);
  return { healed, hp: unit.hp, maxHp };
}

export function applyElfSharedDamageToCamp(elfUnit, damageDealt, ownTeam) {
  if (!elfUnit || (!elfUnit.isElfMinion && getBaseBallId(elfUnit.ballId) !== 'elf_minion')) {
    return { applied: false, campUnit: null, damage: 0, died: false };
  }
  const dmg = Number(damageDealt) || 0;
  if (dmg <= 0 || !Array.isArray(ownTeam)) {
    return { applied: false, campUnit: null, damage: 0, died: false };
  }
  const campUid = String(elfUnit.spawnedByUid || elfUnit.ownerUid || '');
  const campUnit = ownTeam.find(
    (u) => u && !u.dead && u.uid === campUid && getBaseBallId(u.ballId) === 'elf_camp_ball'
  );
  if (!campUnit) {
    return { applied: false, campUnit: null, damage: 0, died: false };
  }
  const sharedRaw = Math.max(0.1, roundStat(dmg * ELF_CAMP_SHARED_DAMAGE_RATIO));
  const res = applyDamageWithShield(campUnit, sharedRaw);
  return {
    applied: true,
    campUnit,
    damage: res.totalDamage,
    died: Boolean(res.died),
  };
}

export function killElvesOwnedByCamp(campUnit, ownTeam) {
  if (!campUnit || getBaseBallId(campUnit.ballId) !== 'elf_camp_ball' || !Array.isArray(ownTeam)) {
    return [];
  }
  const killed = [];
  for (const unit of ownTeam) {
    if (!unit || unit.dead) continue;
    const isChildElf =
      (unit.isElfMinion || getBaseBallId(unit.ballId) === 'elf_minion') &&
      (unit.spawnedByUid === campUnit.uid || unit.ownerUid === campUnit.uid);
    if (isChildElf) {
      unit.hp = 0;
      unit.dead = true;
      killed.push(unit);
    }
  }
  return killed;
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
    isWall: false,
    isFlower: Boolean(source.isFlower),
    isMinion: Boolean(source.isMinion || source.isElfMinion),
    isElfMinion: Boolean(source.isElfMinion),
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
export const RIO_DARK_LIFESTEAL_RATIO = 0.25;
export const RIO_DARK_LIFESTEAL_INTERVAL = 2;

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

export function shouldTriggerRioDarkLifesteal(attacker) {
  if (!attacker || attacker.dead || getBaseBallId(attacker.ballId) !== 'rio_dark_ball') {
    return false;
  }
  const turns = Math.max(0, Math.floor(Number(attacker.turnCounter) || 0));
  return turns > 0 && turns % RIO_DARK_LIFESTEAL_INTERVAL === 0;
}

export function computeRioDarkLifesteal(attacker, dealtDamage, { ignoreTurnCheck = false } = {}) {
  if (!attacker || attacker.dead || getBaseBallId(attacker.ballId) !== 'rio_dark_ball') {
    return 0;
  }
  if (!ignoreTurnCheck && !shouldTriggerRioDarkLifesteal(attacker)) {
    return 0;
  }
  const dealt = Number(dealtDamage) || 0;
  if (dealt <= 0) return 0;
  return Math.max(0.1, roundStat(dealt * RIO_DARK_LIFESTEAL_RATIO));
}

// ===== Frost DJ Ball (Final Sale Unique) =====
export const FROST_DJ_BUFF_INTERVAL = 2;
export const FROST_DJ_ATK_STEP = 0.05;
export const FROST_DJ_ATK_MAX_BONUS = 0.5;
export const FROST_DJ_HP_STEP = 0.015;
export const FROST_DJ_HP_MAX_BONUS = 0.3;
export const FROST_DJ_DEATH_FREEZE_TURNS = 3;
export const FROST_DJ_DOUBLE_ACT_INTERVAL = 3;

export function shouldTriggerFrostDjMusic(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'frost_dj_ball') return false;
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  return turns > 0 && turns % FROST_DJ_BUFF_INTERVAL === 0;
}

export function applyFrostDjTeamBuff(djUnit, ownTeam) {
  if (!djUnit || djUnit.dead || !Array.isArray(ownTeam)) {
    return { applied: false, buffedCount: 0, atkPct: 0, hpPct: 0 };
  }
  let buffedCount = 0;
  let sampleAtkPct = 0;
  let sampleHpPct = 0;
  for (const ally of ownTeam) {
    if (!ally || ally.dead || ally.isWall) continue;
    const prevAtkBonus = Math.max(0, Math.min(FROST_DJ_ATK_MAX_BONUS, Number(ally.frostDjAtkBonusPct) || 0));
    const nextAtkBonus = Math.round(Math.min(FROST_DJ_ATK_MAX_BONUS, prevAtkBonus + FROST_DJ_ATK_STEP) * 1000) / 1000;
    const prevHpBonus = Math.max(0, Math.min(FROST_DJ_HP_MAX_BONUS, Number(ally.frostDjHpBonusPct) || 0));
    const nextHpBonus = Math.round(Math.min(FROST_DJ_HP_MAX_BONUS, prevHpBonus + FROST_DJ_HP_STEP) * 1000) / 1000;
    const hpStepApplied = Math.round((nextHpBonus - prevHpBonus) * 1000) / 1000;
    const atkStepApplied = Math.round((nextAtkBonus - prevAtkBonus) * 1000) / 1000;
    if (atkStepApplied <= 0 && hpStepApplied <= 0) continue;

    ally.frostDjAtkBonusPct = nextAtkBonus;
    ally.frostDjHpBonusPct = nextHpBonus;
    if (hpStepApplied > 0) {
      const baseMax = decodeInfinityToken(
        ally.frostDjBaseMaxHp != null && Number(ally.frostDjBaseMaxHp) > 0
          ? ally.frostDjBaseMaxHp
          : ally.maxHp,
        0
      );
      if (baseMax > 0 && Number.isFinite(baseMax)) {
        ally.frostDjBaseMaxHp = baseMax;
        const hpGain = roundStat(baseMax * hpStepApplied);
        if (hpGain > 0) {
          ally.maxHp = roundStat((Number(ally.maxHp) || baseMax) + hpGain);
          ally.hp = Math.min(ally.maxHp, roundStat((Number(ally.hp) || 0) + hpGain));
        }
      }
    }
    buffedCount += 1;
    sampleAtkPct = Math.round(nextAtkBonus * 100);
    sampleHpPct = Math.round(nextHpBonus * 1000) / 10;
  }
  return {
    applied: buffedCount > 0,
    buffedCount,
    atkPct: sampleAtkPct,
    hpPct: sampleHpPct,
  };
}

export function applyFrostDjDeathEffects(djUnit, ownTeam, opposingTeam) {
  let frozenTarget = null;
  if (Array.isArray(opposingTeam)) {
    const enemyTarget = opposingTeam.find((u) => u && !u.dead && !u.isWall) || opposingTeam.find((u) => u && !u.dead) || null;
    if (enemyTarget) {
      enemyTarget.frostFreezeTurns = Math.max(
        Number(enemyTarget.frostFreezeTurns) || 0,
        FROST_DJ_DEATH_FREEZE_TURNS
      );
      frozenTarget = enemyTarget;
    }
  }
  let buffedAlly = null;
  if (Array.isArray(ownTeam)) {
    const nextAlly = ownTeam.find(
      (u) => u && !u.dead && !u.isWall && (!djUnit || u.uid !== djUnit.uid)
    ) || null;
    if (nextAlly) {
      nextAlly.frostDjBuffActive = true;
      buffedAlly = nextAlly;
    }
  }
  return {
    frozenTarget,
    freezeTurns: frozenTarget ? FROST_DJ_DEATH_FREEZE_TURNS : 0,
    buffedAlly,
  };
}

// ===== DJ Ball (Legend) =====
export const DJ_BALL_CYCLE_LEN = 5;
export const DJ_BALL_DMG_STEP = 0.05;
export const DJ_BALL_DMG_MAX_BONUS = 0.25; // up to 1.25x
export const DJ_BALL_SHOCKWAVE_INITIAL_MULT = 0.75; // 75% enemy ATK on first wave
export const DJ_BALL_SHOCKWAVE_STEP = 0.05; // -5% per additional stack
export const DJ_BALL_SHOCKWAVE_MIN_MULT = 0.5; // floor 50%
export const DJ_BALL_ALLY_HP_BONUS_RATIO = 0.03; // +3% max HP to next ally
export const DJ_BALL_BENCH_INTERVAL = 6;
export const DJ_BALL_BENCH_ATK_MULT = 1.5;
export const DJ_BALL_BENCH_ATK_TURNS = 2;

export function getDjBallCyclePhase(turnCounter) {
  const t = Math.max(0, Math.floor(Number(turnCounter) || 0));
  if (t <= 0) return 0;
  return ((t - 1) % DJ_BALL_CYCLE_LEN) + 1;
}

export function applyDjBallFrontTurnAbility(djUnit, ownTeam, opposingTeam) {
  if (!djUnit || djUnit.dead || getBaseBallId(djUnit.ballId) !== 'dj_ball') {
    return { phase: 0, triggered: false, label: '' };
  }
  const phase = getDjBallCyclePhase(djUnit.turnCounter);

  // Turn 1: Ally damage 1.05x (stackable +0.05 up to 1.25x)
  if (phase === 1) {
    let buffedCount = 0;
    let displayMult = 1;
    if (Array.isArray(ownTeam)) {
      for (const ally of ownTeam) {
        if (!ally || ally.dead || ally.isWall) continue;
        const prev = Math.max(0, Math.min(DJ_BALL_DMG_MAX_BONUS, Number(ally.djBallDmgBonusPct) || 0));
        const next = Math.round(Math.min(DJ_BALL_DMG_MAX_BONUS, prev + DJ_BALL_DMG_STEP) * 1000) / 1000;
        if (next > prev) {
          ally.djBallDmgBonusPct = next;
          buffedCount += 1;
        }
        displayMult = Math.max(displayMult, Math.round((1 + next) * 100) / 100);
      }
    }
    return {
      phase: 1,
      triggered: buffedCount > 0,
      kind: 'dmg_buff',
      buffedCount,
      multiplier: displayMult,
      label: buffedCount > 0 ? `🎧 味方ダメ×${displayMult}!` : '🎧 味方ダメ最大(×1.25)',
    };
  }

  // Turn 2: Shockwave sets enemy ATK to 75% (stackable -5%, floor 50%)
  if (phase === 2) {
    let debuffedCount = 0;
    let displayPct = 100;
    if (Array.isArray(opposingTeam)) {
      for (const enemy of opposingTeam) {
        if (!enemy || enemy.dead || enemy.isWall) continue;
        const rawPrev = Number(enemy.djBallAtkMult);
        const hasPrev = Number.isFinite(rawPrev) && rawPrev > 0 && rawPrev < 1;
        const next = hasPrev
          ? Math.round(Math.max(DJ_BALL_SHOCKWAVE_MIN_MULT, rawPrev - DJ_BALL_SHOCKWAVE_STEP) * 1000) / 1000
          : DJ_BALL_SHOCKWAVE_INITIAL_MULT;
        if (!hasPrev || next < rawPrev) {
          enemy.djBallAtkMult = next;
          debuffedCount += 1;
        }
        displayPct = Math.min(displayPct, Math.round(next * 100));
      }
    }
    return {
      phase: 2,
      triggered: debuffedCount > 0,
      kind: 'shockwave',
      debuffedCount,
      enemyAtkPct: displayPct,
      label: debuffedCount > 0 ? `💥 衝撃波 敵攻${displayPct}%!` : '💥 衝撃波 敵攻最小(50%)',
    };
  }

  // Turn 3: Next ally behind front gets +3% max HP (and current HP)
  if (phase === 3) {
    let targetAlly = null;
    if (Array.isArray(ownTeam)) {
      const djIdx = ownTeam.indexOf(djUnit);
      if (djIdx >= 0) {
        for (let i = djIdx + 1; i < ownTeam.length; i++) {
          const candidate = ownTeam[i];
          if (candidate && !candidate.dead && !candidate.isWall) {
            targetAlly = candidate;
            break;
          }
        }
      }
      if (!targetAlly) {
        targetAlly = ownTeam.find((u) => u && !u.dead && !u.isWall && u.uid !== djUnit.uid) || null;
      }
    }
    if (!targetAlly) {
      return { phase: 3, triggered: false, kind: 'hp_boost', targetUid: '', hpGain: 0, label: '🎵 対象の味方なし' };
    }
    const baseMax = decodeInfinityToken(targetAlly.maxHp, 0);
    if (!Number.isFinite(baseMax) || baseMax <= 0) {
      return { phase: 3, triggered: false, kind: 'hp_boost', targetUid: targetAlly.uid, hpGain: 0, label: '' };
    }
    const hpGain = Math.max(0.1, roundStat(baseMax * DJ_BALL_ALLY_HP_BONUS_RATIO));
    targetAlly.maxHp = roundStat(baseMax + hpGain);
    targetAlly.hp = Math.min(targetAlly.maxHp, roundStat((Number(targetAlly.hp) || 0) + hpGain));
    return {
      phase: 3,
      triggered: true,
      kind: 'hp_boost',
      targetUid: targetAlly.uid,
      targetName: targetAlly.name || '',
      hpGain,
      label: `🎵 最大HP+3%(+${formatStat(hpGain)})`,
    };
  }

  // Turns 4 & 5: Rest
  return { phase, triggered: false, kind: 'rest', label: `🎧 DJ休憩 (${phase}/5)` };
}

export function shouldTriggerDjBallBenchBuff(benchUnit) {
  if (!benchUnit || benchUnit.dead || getBaseBallId(benchUnit.ballId) !== 'dj_ball') return false;
  const turns = Math.max(0, Math.floor(Number(benchUnit.benchTurnCounter) || 0));
  return turns > 0 && turns % DJ_BALL_BENCH_INTERVAL === 0;
}

export function applyDjBallBenchBuff(djUnit, ownTeam) {
  if (!djUnit || djUnit.dead || !Array.isArray(ownTeam)) {
    return { applied: false, targetUid: '', multiplier: DJ_BALL_BENCH_ATK_MULT, turns: DJ_BALL_BENCH_ATK_TURNS };
  }
  const frontAlly = ownTeam.find(
    (u) => u && !u.dead && !u.isWall && u.uid !== djUnit.uid
  );
  if (!frontAlly) {
    return { applied: false, targetUid: '', multiplier: DJ_BALL_BENCH_ATK_MULT, turns: DJ_BALL_BENCH_ATK_TURNS };
  }
  const prevMult = (Number(frontAlly.atkBuffTurns) || 0) > 0 ? (Number(frontAlly.atkBuffMultiplier) || 1) : 1;
  frontAlly.atkBuffMultiplier = Math.max(prevMult, DJ_BALL_BENCH_ATK_MULT);
  frontAlly.atkBuffTurns = Math.max(Number(frontAlly.atkBuffTurns) || 0, DJ_BALL_BENCH_ATK_TURNS);
  return {
    applied: true,
    targetUid: frontAlly.uid,
    targetName: frontAlly.name || '',
    multiplier: frontAlly.atkBuffMultiplier,
    turns: DJ_BALL_BENCH_ATK_TURNS,
  };
}

export function shouldTriggerFrostDjDoubleAction(unit) {
  if (!unit || unit.dead || !unit.frostDjBuffActive) return false;
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  return turns > 0 && turns % FROST_DJ_DOUBLE_ACT_INTERVAL === 0;
}

export const FANBOT_RADIO_ATK_MULT = 1.2;
export const FANBOT_ANNOUNCER_ATK_MULT = 1.15;
export const FANBOT_ANNOUNCER_HP_MULT = 1.15;
export const FANBOT_DJ_ATK_MULT = 1.4;
export const FANBOT_DJ_HP_MULT = 1.4;
export const FANBOT_DJ_BOOST_INTERVAL = 4;
export const FANBOT_DJ_BOOST_MULT = 1.8;
export const FANBOT_DJ_BOOST_TURNS = 1;

export function computeFanbotTeamAuraMultipliers(team) {
  let atkMult = 1;
  let hpMult = 1;
  let radioCount = 0;
  let announcerCount = 0;
  let djCount = 0;
  if (!Array.isArray(team)) {
    return { atkMult, hpMult, radioCount, announcerCount, djCount };
  }
  for (const unit of team) {
    if (!unit || unit.dead || unit.isWall) continue;
    const baseId = getBaseBallId(unit.ballId);
    if (baseId === 'radio_fanbot_ball') {
      radioCount += 1;
      atkMult *= FANBOT_RADIO_ATK_MULT;
    } else if (baseId === 'announcer_fanbot_ball') {
      announcerCount += 1;
      atkMult *= FANBOT_ANNOUNCER_ATK_MULT;
      hpMult *= FANBOT_ANNOUNCER_HP_MULT;
    } else if (baseId === 'dj_fanbot_ball') {
      djCount += 1;
      atkMult *= FANBOT_DJ_ATK_MULT;
      hpMult *= FANBOT_DJ_HP_MULT;
    }
  }
  return {
    atkMult: Math.round(atkMult * 10000) / 10000,
    hpMult: Math.round(hpMult * 10000) / 10000,
    radioCount,
    announcerCount,
    djCount,
  };
}

export function syncFanbotTeamAuras(team) {
  const aura = computeFanbotTeamAuraMultipliers(team);
  if (!Array.isArray(team)) return { ...aura, changed: false };
  const safeAtkMult = Number.isFinite(aura.atkMult) && aura.atkMult >= 1 ? aura.atkMult : 1;
  const safeHpMult = Number.isFinite(aura.hpMult) && aura.hpMult >= 1 ? aura.hpMult : 1;
  let changed = false;
  for (const unit of team) {
    if (!unit || unit.isWall) continue;
    const rawPrevAtk = Number(unit.fanbotAtkMult);
    const prevAtkMult = Number.isFinite(rawPrevAtk) && rawPrevAtk >= 1 ? rawPrevAtk : 1;
    if (Math.abs(safeAtkMult - prevAtkMult) > 0.0001) {
      unit.fanbotAtkMult = safeAtkMult;
      changed = true;
    } else if (unit.fanbotAtkMult == null || !Number.isFinite(rawPrevAtk)) {
      unit.fanbotAtkMult = safeAtkMult;
    }

    const rawPrevHp = Number(unit.fanbotAppliedHpMult);
    const prevHpMult = Number.isFinite(rawPrevHp) && rawPrevHp >= 1 ? rawPrevHp : 1;
    if (Math.abs(safeHpMult - prevHpMult) > 0.0001) {
      const oldMax = decodeInfinityToken(unit.maxHp, 1);
      const oldHp = decodeInfinityToken(unit.hp, 0);
      if (oldMax !== Infinity && Number.isFinite(oldMax) && oldMax > 0) {
        const ratio = safeHpMult / prevHpMult;
        const nextMax = Number.isFinite(ratio) && ratio > 0
          ? Math.max(1, roundStat(oldMax * ratio))
          : oldMax;
        if (safeHpMult > prevHpMult) {
          const delta = Math.max(0, roundStat(nextMax - oldMax));
          unit.maxHp = nextMax;
          if (!unit.dead && oldHp !== Infinity) {
            const safeOldHp = Number.isFinite(oldHp) && oldHp > 0 ? oldHp : 1;
            unit.hp = Math.min(nextMax, roundStat(safeOldHp + delta));
          }
        } else {
          unit.maxHp = nextMax;
          if (!unit.dead && oldHp !== Infinity) {
            const safeOldHp = Number.isFinite(oldHp) && oldHp > 0 ? oldHp : 1;
            unit.hp = Math.max(0.01, Math.min(nextMax, safeOldHp));
          } else if (oldHp !== Infinity) {
            unit.hp = Math.min(nextMax, Math.max(0, Number.isFinite(oldHp) ? oldHp : 0));
          }
        }
      }
      unit.fanbotAppliedHpMult = safeHpMult;
      changed = true;
    } else if (unit.fanbotAppliedHpMult == null || !Number.isFinite(rawPrevHp)) {
      unit.fanbotAppliedHpMult = safeHpMult;
    }
  }
  return { ...aura, atkMult: safeAtkMult, hpMult: safeHpMult, changed };
}

export function shouldTriggerFanbotDjBoost(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'dj_fanbot_ball') return false;
  const turns = Math.max(0, Math.floor(Number(unit.fanbotTurnCounter) || 0));
  return turns > 0 && turns % FANBOT_DJ_BOOST_INTERVAL === 0;
}

export function applyFanbotDjTeamBoost(djFanbotUnit, ownTeam) {
  if (!djFanbotUnit || djFanbotUnit.dead || !Array.isArray(ownTeam)) {
    return { applied: false, targetUids: [], multiplier: FANBOT_DJ_BOOST_MULT, turns: FANBOT_DJ_BOOST_TURNS };
  }
  const targetUids = [];
  for (const ally of ownTeam) {
    if (!ally || ally.dead || ally.isWall) continue;
    ally.fanbotDjBoostTurns = Math.max(Number(ally.fanbotDjBoostTurns) || 0, FANBOT_DJ_BOOST_TURNS);
    targetUids.push(ally.uid);
  }
  return {
    applied: targetUids.length > 0,
    targetUids,
    multiplier: FANBOT_DJ_BOOST_MULT,
    turns: FANBOT_DJ_BOOST_TURNS,
  };
}

// ===== Medic Ball (Legend) & Mythic Upgraded Titan Helpers =====
export const MEDIC_BALL_INITIAL_BANDAGES = 4;
export const MEDIC_FRONT_INTERVAL = 3;
export const MEDIC_BENCH_INTERVAL = 4;

export const TITAN_MEDIC_INITIAL_MEDKITS = 3;
export const TITAN_MEDIC_BENCH_INTERVAL = 5;
export const TITAN_MEDIC_SHARE_MAX_HP_PCT_PER_KIT = 0.075;

export const UPGRADED_TITAN_SPONGE_REVIVE_RATIO = 0.75;
export const UPGRADED_TITAN_RUBBER_BURST_INTERVAL = 4;
export const UPGRADED_TITAN_RUBBER_BURST_MULT = 1.5;
export const UPGRADED_TITAN_RUBBER_LOW_HP_MULT = 1.25;
export const UPGRADED_TITAN_PLASTIC_TRANSFORM_INTERVAL = 5;

export const UPGRADED_TITAN_PLASTIC_FORMS = Object.freeze({
  bottle: Object.freeze({
    form: 'bottle',
    label: 'プラスチックペットボトル',
    atkMult: 1.3,
    healPct: 0.03,
    boxDamageCut: false,
  }),
  bat: Object.freeze({
    form: 'bat',
    label: 'プラスチックバット',
    atkMult: 1.45,
    healPct: 0,
    boxDamageCut: false,
  }),
  box: Object.freeze({
    form: 'box',
    label: 'プラスチックボックス',
    atkMult: 1.0,
    healPct: 0,
    boxDamageCut: true,
  }),
});

export function computeMedicHealAmount(medicAtk, targetMaxHp) {
  const atk = decodeInfinityToken(medicAtk, 0);
  const maxHp = decodeInfinityToken(targetMaxHp, 0);
  if (atk === Infinity || maxHp === Infinity) return 0;
  if (!Number.isFinite(atk) || !Number.isFinite(maxHp) || atk <= 0 || maxHp <= 0) return 0;
  return roundStat(atk * 2.5 * (maxHp * 0.03));
}

export function computeTitanMedicHealAmount(titanMedicAtk, targetMaxHp) {
  const atk = decodeInfinityToken(titanMedicAtk, 0);
  const maxHp = decodeInfinityToken(targetMaxHp, 0);
  if (atk === Infinity || maxHp === Infinity) return 0;
  if (!Number.isFinite(atk) || !Number.isFinite(maxHp) || atk <= 0 || maxHp <= 0) return 0;
  return roundStat(atk * 2.5 * (maxHp * 0.1));
}

export function tryUseMedicHeal(medicUnit, targetUnit, { isFront = false } = {}) {
  if (!medicUnit || medicUnit.dead || getBaseBallId(medicUnit.ballId) !== 'medic_ball') {
    return { triggered: false, healed: 0, remainingBandages: 0 };
  }
  const bandages = Math.max(0, Math.floor(Number(medicUnit.medicBandages) || 0));
  if (bandages <= 0) {
    return { triggered: false, healed: 0, remainingBandages: 0 };
  }
  const counter = isFront
    ? Math.max(0, Math.floor(Number(medicUnit.turnCounter) || 0))
    : Math.max(0, Math.floor(Number(medicUnit.benchTurnCounter) || 0));
  const interval = isFront ? MEDIC_FRONT_INTERVAL : MEDIC_BENCH_INTERVAL;
  if (counter <= 0 || counter % interval !== 0 || !targetUnit || targetUnit.dead) {
    return { triggered: false, healed: 0, remainingBandages: bandages };
  }
  const healAmt = computeMedicHealAmount(getEffectiveUnitAtk(medicUnit), targetUnit.maxHp);
  const healed = applyHealToUnit(targetUnit, healAmt);
  medicUnit.medicBandages = bandages - 1;
  return {
    triggered: true,
    healed,
    targetUid: targetUnit.uid,
    remainingBandages: medicUnit.medicBandages,
  };
}

export function tryUseTitanMedicBenchHeal(titanMedicUnit, targetUnit) {
  if (
    !titanMedicUnit ||
    titanMedicUnit.dead ||
    getBaseBallId(titanMedicUnit.ballId) !== 'upgraded_titan_medic_ball'
  ) {
    return { triggered: false, healed: 0, remainingMedkits: 0 };
  }
  const kits = Math.max(0, Math.floor(Number(titanMedicUnit.medkitCount) || 0));
  if (kits <= 0) {
    return { triggered: false, healed: 0, remainingMedkits: 0 };
  }
  const counter = Math.max(0, Math.floor(Number(titanMedicUnit.benchTurnCounter) || 0));
  if (counter <= 0 || counter % TITAN_MEDIC_BENCH_INTERVAL !== 0 || !targetUnit || targetUnit.dead) {
    return { triggered: false, healed: 0, remainingMedkits: kits };
  }
  const healAmt = computeTitanMedicHealAmount(getEffectiveUnitAtk(titanMedicUnit), targetUnit.maxHp);
  const healed = applyHealToUnit(targetUnit, healAmt);
  titanMedicUnit.medkitCount = kits - 1;
  return {
    triggered: true,
    healed,
    targetUid: targetUnit.uid,
    remainingMedkits: titanMedicUnit.medkitCount,
  };
}

export function applyTitanMedicDeathMedkitShare(titanMedicUnit, ownTeam) {
  if (
    !titanMedicUnit ||
    getBaseBallId(titanMedicUnit.ballId) !== 'upgraded_titan_medic_ball' ||
    !Array.isArray(ownTeam)
  ) {
    return { triggered: false, kitsShared: 0, bonusPct: 0, updatedAllies: [] };
  }
  const kits = Math.max(0, Math.floor(Number(titanMedicUnit.medkitCount) || 0));
  if (kits <= 0) {
    return { triggered: false, kitsShared: 0, bonusPct: 0, updatedAllies: [] };
  }
  const bonusPct = roundStat(kits * TITAN_MEDIC_SHARE_MAX_HP_PCT_PER_KIT);
  const updatedAllies = [];
  for (const ally of ownTeam) {
    if (!ally || ally.dead || ally.isWall || ally.uid === titanMedicUnit.uid) continue;
    const oldMax = decodeInfinityToken(ally.maxHp, 1);
    const oldHp = decodeInfinityToken(ally.hp, 1);
    if (oldMax !== Infinity && Number.isFinite(oldMax) && oldMax > 0) {
      const hpBonus = roundStat(oldMax * bonusPct);
      const nextMax = roundStat(oldMax + hpBonus);
      ally.maxHp = nextMax;
      if (oldHp !== Infinity && Number.isFinite(oldHp)) {
        ally.hp = Math.min(nextMax, roundStat(Math.max(0, oldHp) + hpBonus));
      }
      updatedAllies.push({ uid: ally.uid, hpBonus, nextMax });
    }
  }
  titanMedicUnit.medkitCount = 0;
  return {
    triggered: updatedAllies.length > 0,
    kitsShared: kits,
    bonusPct,
    updatedAllies,
  };
}

export function computeUpgradedTitanSpongeReviveHp(maxHp) {
  const safeMax = decodeInfinityToken(maxHp, 1);
  if (safeMax === Infinity) return Infinity;
  return Math.max(1, roundStat(Math.max(1, Number(safeMax) || 1) * UPGRADED_TITAN_SPONGE_REVIVE_RATIO));
}

export function getUpgradedTitanRubberAtkMult(unit) {
  if (!unit || getBaseBallId(unit.ballId) !== 'upgraded_titan_rubber_ball') {
    return { mult: 1, isBurstTurn: false, isLowHp: false };
  }
  const turn = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  const isBurstTurn = turn > 0 && turn % UPGRADED_TITAN_RUBBER_BURST_INTERVAL === 0;
  const maxHp = decodeInfinityToken(unit.maxHp, 1);
  const hp = decodeInfinityToken(unit.hp, 1);
  const isLowHp =
    maxHp !== Infinity && hp !== Infinity && maxHp > 0 && hp <= maxHp * 0.5;
  const rawMult =
    (isBurstTurn ? UPGRADED_TITAN_RUBBER_BURST_MULT : 1) *
    (isLowHp ? UPGRADED_TITAN_RUBBER_LOW_HP_MULT : 1);
  const mult = Math.round(rawMult * 1000) / 1000;
  return { mult, isBurstTurn, isLowHp };
}

export function rollUpgradedTitanPlasticForm(unit, rng = Math.random) {
  if (!unit || getBaseBallId(unit.ballId) !== 'upgraded_titan_plastic_ball') {
    return null;
  }
  const turn = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  if (turn <= 0 || turn % UPGRADED_TITAN_PLASTIC_TRANSFORM_INTERVAL !== 0) {
    return null;
  }
  const keys = ['bottle', 'bat', 'box'];
  const raw = typeof rng === 'function' ? rng() : Math.random();
  const idx = Math.min(2, Math.max(0, Math.floor((Number(raw) || 0) * 3)));
  return UPGRADED_TITAN_PLASTIC_FORMS[keys[idx]];
}

export const TITAN_TREE_FLOWER_FIELD_TURNS = 8;
export const TITAN_TREE_FLOWER_FIELD_MAX_COUNT = 2;
export const TITAN_TREE_FLOWER_FIELD_HP_RATIO = 0.35;
export const TITAN_TREE_FLOWER_FIELD_ATK_RATIO = 0.75;
export const TITAN_TREE_WITHER_TURNS = 8;
export const TITAN_TREE_REVIVE_HP_RATIO = 0.5;

export function computeFlowerFieldStats(titanTreeUnit) {
  const maxHp = decodeInfinityToken(titanTreeUnit?.maxHp, 35);
  const atk = decodeInfinityToken(titanTreeUnit?.atk ?? titanTreeUnit?.baseAtk, 2);
  const fieldHp =
    maxHp === Infinity ? Infinity : Math.max(1, roundStat(Math.max(1, maxHp) * TITAN_TREE_FLOWER_FIELD_HP_RATIO));
  const fieldAtk =
    atk === Infinity ? Infinity : Math.max(0.1, roundStat(Math.max(0.1, atk) * TITAN_TREE_FLOWER_FIELD_ATK_RATIO));
  return { hp: fieldHp, maxHp: fieldHp, atk: fieldAtk };
}

export function advanceTitanTreeFlowerField(unit) {
  const spawnedCount = Math.max(0, Math.floor(Number(unit?.flowerFieldCount) || 0));
  if (
    !unit ||
    unit.dead ||
    unit.isWithered ||
    getBaseBallId(unit.ballId) !== 'titan_tree_ball'
  ) {
    return {
      changed: false,
      charge: Math.max(0, Math.floor(Number(unit?.titanTreeCharge) || 0)),
      maxCharge: TITAN_TREE_FLOWER_FIELD_TURNS,
      count: spawnedCount,
      maxCount: TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
      exhausted: spawnedCount >= TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
      shouldSpawnFlowerField: false,
    };
  }
  if (spawnedCount >= TITAN_TREE_FLOWER_FIELD_MAX_COUNT) {
    unit.titanTreeCharge = 0;
    return {
      changed: false,
      charge: 0,
      maxCharge: TITAN_TREE_FLOWER_FIELD_TURNS,
      count: spawnedCount,
      maxCount: TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
      exhausted: true,
      shouldSpawnFlowerField: false,
    };
  }
  const nextCharge = Math.max(0, Math.floor(Number(unit.titanTreeCharge) || 0)) + 1;
  if (nextCharge >= TITAN_TREE_FLOWER_FIELD_TURNS) {
    unit.titanTreeCharge = 0;
    unit.flowerFieldCount = spawnedCount + 1;
    return {
      changed: true,
      charge: TITAN_TREE_FLOWER_FIELD_TURNS,
      maxCharge: TITAN_TREE_FLOWER_FIELD_TURNS,
      count: unit.flowerFieldCount,
      maxCount: TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
      exhausted: unit.flowerFieldCount >= TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
      shouldSpawnFlowerField: true,
    };
  }
  unit.titanTreeCharge = nextCharge;
  return {
    changed: true,
    charge: nextCharge,
    maxCharge: TITAN_TREE_FLOWER_FIELD_TURNS,
    count: spawnedCount,
    maxCount: TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
    exhausted: false,
    shouldSpawnFlowerField: false,
  };
}

export function triggerTitanTreeWitherOnDeath(unit, ownTeam) {
  if (
    !unit ||
    getBaseBallId(unit.ballId) !== 'titan_tree_ball' ||
    unit.titanTreeWitherUsed
  ) {
    return { triggered: false, witheredTurns: 0 };
  }
  unit.titanTreeWitherUsed = true;
  unit.isWithered = true;
  unit.witheredTurns = TITAN_TREE_WITHER_TURNS;
  unit.dead = false;
  unit.hp = 0;
  unit.titanTreeCharge = 0;
  clearAllStatusAilments(unit);
  if (Array.isArray(ownTeam)) {
    const idx = ownTeam.indexOf(unit);
    if (idx !== -1 && idx < ownTeam.length - 1) {
      ownTeam.splice(idx, 1);
      ownTeam.push(unit);
    }
  }
  return { triggered: true, witheredTurns: TITAN_TREE_WITHER_TURNS };
}

export function tickWitheredTitanTrees(ownTeam) {
  if (!Array.isArray(ownTeam)) return [];
  const results = [];
  for (const unit of ownTeam) {
    if (!unit || unit.dead || !unit.isWithered) continue;
    const remaining = Math.max(0, Math.floor(Number(unit.witheredTurns) || 0) - 1);
    unit.witheredTurns = remaining;
    if (remaining <= 0) {
      unit.isWithered = false;
      const maxHp = decodeInfinityToken(unit.maxHp, 35);
      const reviveHp =
        maxHp === Infinity
          ? Infinity
          : Math.max(1, roundStat(Math.max(1, maxHp) * TITAN_TREE_REVIVE_HP_RATIO));
      unit.hp = reviveHp;
      unit.dead = false;
      results.push({ uid: unit.uid, revived: true, hp: reviveHp, remainingTurns: 0 });
    } else {
      results.push({ uid: unit.uid, revived: false, hp: 0, remainingTurns: remaining });
    }
  }
  return results;
}

export const ELITE_SPONGE_REVIVE_HP_RATIO = 0.5;
export const ELITE_SPONGE_REVIVE_ATK_MULT = 1.5;
export const ELITE_SPONGE_ABSORB_INTERVAL = 6;
export const ELITE_SPONGE_ABSORB_HEAL_RATIO = 0.25;
export const ELITE_SPONGE_ABSORB_HEAL_CAP = 15;

export function isEliteSpongeBall(ballId) {
  const baseId = getBaseBallId(ballId);
  return baseId === 'elite_sponge_ball' || baseId === 'lil_elite_sponge_ball';
}

export function triggerEliteSpongeRevive(unit) {
  if (!unit || !isEliteSpongeBall(unit.ballId) || unit.revived) {
    return { triggered: false, hp: unit?.hp ?? 0, atk: unit?.atk ?? 0 };
  }
  unit.revived = true;
  unit.dead = false;
  const maxHp = decodeInfinityToken(unit.maxHp, 1);
  const reviveHp =
    maxHp === Infinity ? Infinity : Math.max(1, roundStat(Math.max(1, maxHp) * ELITE_SPONGE_REVIVE_HP_RATIO));
  unit.hp = reviveHp;
  const baseAtk = decodeInfinityToken(unit.baseAtk ?? unit.atk, 0);
  const nextAtk = baseAtk === Infinity ? Infinity : roundStat(baseAtk * ELITE_SPONGE_REVIVE_ATK_MULT);
  unit.baseAtk = nextAtk;
  unit.atk = nextAtk;
  return { triggered: true, hp: reviveHp, atk: nextAtk };
}

export function advanceEliteSpongeAbsorbCharge(unit) {
  if (!unit || unit.dead || !isEliteSpongeBall(unit.ballId)) {
    return { activated: false, ready: Boolean(unit?.eliteAbsorbReady), turns: Math.max(0, Math.floor(Number(unit?.turnCounter) || 0)) };
  }
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  if (turns > 0 && turns % ELITE_SPONGE_ABSORB_INTERVAL === 0 && !unit.eliteAbsorbReady) {
    unit.eliteAbsorbReady = true;
    return { activated: true, ready: true, turns };
  }
  return { activated: false, ready: Boolean(unit.eliteAbsorbReady), turns };
}

export function consumeEliteSpongeAbsorb(unit, incomingDamage) {
  if (!unit || unit.dead || !isEliteSpongeBall(unit.ballId) || !unit.eliteAbsorbReady) {
    return { absorbed: false, absorbedDamage: 0, healed: 0 };
  }
  unit.eliteAbsorbReady = false;
  const rawDmg = decodeInfinityToken(incomingDamage, 0);
  const absorbedDamage = rawDmg === Infinity ? ELITE_SPONGE_ABSORB_HEAL_CAP / ELITE_SPONGE_ABSORB_HEAL_RATIO : Math.max(0, roundStat(rawDmg));
  const rawHeal = Math.min(ELITE_SPONGE_ABSORB_HEAL_CAP, roundStat(absorbedDamage * ELITE_SPONGE_ABSORB_HEAL_RATIO));
  const healed = applyHealToUnit(unit, rawHeal);
  return { absorbed: true, absorbedDamage, healed, rawHeal };
}

// ===== New Year Event Balls =====

// 1) Mochi Ball (Uncommon): every 4 turns stretches & wraps front enemy -> 1-turn stun (still attacks)
export const MOCHI_STUN_INTERVAL = 4;
export const MOCHI_STUN_TURNS = 1;

export function shouldTriggerMochiWrap(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'mochi_ball') return false;
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  return turns > 0 && turns % MOCHI_STUN_INTERVAL === 0;
}

export function applyMochiWrapStun(target) {
  if (!target || target.dead) return { applied: false, stunTurns: 0 };
  target.stunTurns = Math.max(Number(target.stunTurns) || 0, MOCHI_STUN_TURNS);
  return { applied: true, stunTurns: target.stunTurns };
}

// 2) Kakizome Ball (Rare): every 4 turns writes calligraphy on enemy -> enemy misses every 3rd attack (cleared if source dies)
export const KAKIZOME_INTERVAL = 4;
export const KAKIZOME_MISS_EVERY = 3;

export function shouldTriggerKakizome(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'kakizome_ball') return false;
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  return turns > 0 && turns % KAKIZOME_INTERVAL === 0;
}

export function applyKakizomeBlind(target, sourceUid) {
  if (!target || target.dead || !sourceUid) return { applied: false };
  const wasBlinded = Boolean(target.kakizomeBlindByUid);
  target.kakizomeBlindByUid = String(sourceUid);
  if (!wasBlinded) {
    target.kakizomeAttackCount = 0;
  }
  return { applied: true, sourceUid: target.kakizomeBlindByUid };
}

export function clearKakizomeBlindFromSource(team, sourceUid) {
  if (!Array.isArray(team) || !sourceUid) return [];
  const clearedUids = [];
  for (const unit of team) {
    if (unit && unit.kakizomeBlindByUid === String(sourceUid)) {
      unit.kakizomeBlindByUid = '';
      unit.kakizomeAttackCount = 0;
      clearedUids.push(unit.uid);
    }
  }
  return clearedUids;
}

export function consumeKakizomeBlindCheck(attacker) {
  if (!attacker || attacker.dead || !attacker.kakizomeBlindByUid) {
    return { blinded: false, missed: false, count: 0 };
  }
  const nextCount = (Math.floor(Number(attacker.kakizomeAttackCount) || 0)) + 1;
  attacker.kakizomeAttackCount = nextCount;
  const missed = nextCount % KAKIZOME_MISS_EVERY === 0;
  return { blinded: true, missed, count: nextCount };
}

// 3) Shrine Ball (Super Rare): every 3 turns grants team shield = atk * 1.5 (stackable, max 20)
export const SHRINE_INTERVAL = 3;
export const SHRINE_SHIELD_ATK_MULT = 1.5;
export const SHRINE_SHIELD_MAX = 20;

export function shouldTriggerShrineShield(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'shrine_ball') return false;
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  return turns > 0 && turns % SHRINE_INTERVAL === 0;
}

export function applyShrineTeamShield(shrineUnit, ownTeam) {
  if (!shrineUnit || shrineUnit.dead || !Array.isArray(ownTeam)) {
    return { triggered: false, amount: 0, updatedAllies: [] };
  }
  const baseAtk = decodeInfinityToken(shrineUnit.atk, 0);
  const amount =
    baseAtk === Infinity
      ? SHRINE_SHIELD_MAX
      : Math.max(1, roundStat(Math.max(0, baseAtk) * SHRINE_SHIELD_ATK_MULT));
  const updatedAllies = [];
  for (const ally of ownTeam) {
    if (!ally || ally.dead) continue;
    const prev = Math.max(0, Number(ally.shieldHp) || 0);
    if (prev >= SHRINE_SHIELD_MAX) continue;
    const next = Math.min(SHRINE_SHIELD_MAX, roundStat(prev + amount));
    const gained = roundStat(next - prev);
    if (gained > 0) {
      ally.shieldHp = next;
      updatedAllies.push({ uid: ally.uid, gained, shieldHp: next });
    }
  }
  return { triggered: true, amount, updatedAllies };
}

// 4) Otoshidama Ball (Legend): each attack adds +0.1x to coin reward multiplier (max 3.0x)
export const OTOSHIDAMA_STEP = 0.1;
export const OTOSHIDAMA_MAX_MULT = 3.0;

export function getOtoshidamaCoinMult(battleStateObj) {
  const raw = Number(battleStateObj?.otoshidamaCoinMult);
  if (!Number.isFinite(raw) || raw < 1) return 1.0;
  return Math.min(OTOSHIDAMA_MAX_MULT, Math.round(raw * 10) / 10);
}

export function incrementOtoshidamaCoinMult(battleStateObj) {
  if (!battleStateObj || typeof battleStateObj !== 'object') {
    return { mult: 1.0, increased: false };
  }
  const prev = getOtoshidamaCoinMult(battleStateObj);
  if (prev >= OTOSHIDAMA_MAX_MULT) {
    battleStateObj.otoshidamaCoinMult = OTOSHIDAMA_MAX_MULT;
    return { mult: OTOSHIDAMA_MAX_MULT, increased: false };
  }
  const next = Math.min(OTOSHIDAMA_MAX_MULT, Math.round((prev + OTOSHIDAMA_STEP) * 10) / 10);
  battleStateObj.otoshidamaCoinMult = next;
  return { mult: next, increased: next > prev };
}

// 5) Osechi Ball (Mythic): 3 tiers (HP 20×3 = 60 total)
// Tier 1 (Top / Attack): atk 4, every 4 turns 2x atk & self-dmg 15% maxHp
// Tier 2 (Middle / Defense): atk 3, every 4 turns shield +25% maxHp (cap 2x maxHp)
// Tier 3 (Bottom / Ability): atk 3.5, once at <=50% HP "和" 2.5x atk + heal 25% maxHp, and every 7 turns heal 15% maxHp
export const OSECHI_TOP_INTERVAL = 4;
export const OSECHI_TOP_ATK_MULT = 2;
export const OSECHI_TOP_SELF_DMG_RATIO = 0.15;
export const OSECHI_MID_INTERVAL = 4;
export const OSECHI_MID_SHIELD_RATIO = 0.25;
export const OSECHI_MID_SHIELD_CAP_MULT = 2;
export const OSECHI_BOT_WA_ATK_MULT = 2.5;
export const OSECHI_BOT_WA_HEAL_RATIO = 0.25;
export const OSECHI_BOT_HEAL_INTERVAL = 7;
export const OSECHI_BOT_HEAL_RATIO = 0.15;

export function getOsechiTier(unit) {
  if (!unit) return 1;
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 60));
  const hp = Math.max(0, decodeInfinityToken(unit.hp, 0));
  if (maxHp === Infinity) return 1;
  if (hp > (maxHp * 2) / 3) return 1;
  if (hp > maxHp / 3) return 2;
  return 3;
}

export function getOsechiTierLabel(tier) {
  if (tier === 1) return '一の重(攻)';
  if (tier === 2) return '二の重(防)';
  return '三の重(和)';
}

export function getOsechiEffectiveAtk(unit) {
  if (!unit) return 0;
  const baseAtk = decodeInfinityToken(unit.baseAtk ?? unit.atk, 4);
  if (baseAtk === Infinity) return Infinity;
  const scale = baseAtk > 0 ? baseAtk / 4 : 1;
  const tier = getOsechiTier(unit);
  const tierBase = tier === 1 ? 4 : tier === 2 ? 3 : 3.5;
  return roundStat(tierBase * scale);
}

export function shouldTriggerOsechiTopBurst(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'osechi_ball') return false;
  if (getOsechiTier(unit) !== 1) return false;
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  return turns > 0 && turns % OSECHI_TOP_INTERVAL === 0;
}

export function applyOsechiTopSelfDamage(unit) {
  if (!unit || unit.dead) return { selfDmg: 0, died: false };
  const maxHp = decodeInfinityToken(unit.maxHp, 60);
  if (maxHp === Infinity) return { selfDmg: 0, died: false };
  const rawSelfDmg = Math.max(0.1, roundStat(maxHp * OSECHI_TOP_SELF_DMG_RATIO));
  const res = applyDamageWithShield(unit, rawSelfDmg);
  return { selfDmg: res.totalDamage, died: res.died };
}

export function tryApplyOsechiMiddleShield(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'osechi_ball') {
    return { triggered: false, gained: 0, shieldHp: Number(unit?.shieldHp) || 0 };
  }
  if (getOsechiTier(unit) !== 2) {
    return { triggered: false, gained: 0, shieldHp: Number(unit.shieldHp) || 0 };
  }
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  if (!(turns > 0 && turns % OSECHI_MID_INTERVAL === 0)) {
    return { triggered: false, gained: 0, shieldHp: Number(unit.shieldHp) || 0 };
  }
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 60));
  const cap = maxHp === Infinity ? Infinity : roundStat(maxHp * OSECHI_MID_SHIELD_CAP_MULT);
  const prev = Math.max(0, Number(unit.shieldHp) || 0);
  if (cap !== Infinity && prev >= cap) {
    return { triggered: true, gained: 0, shieldHp: prev };
  }
  const add = maxHp === Infinity ? 100 : Math.max(1, roundStat(maxHp * OSECHI_MID_SHIELD_RATIO));
  const next = cap === Infinity ? roundStat(prev + add) : Math.min(cap, roundStat(prev + add));
  const gained = roundStat(next - prev);
  unit.shieldHp = next;
  return { triggered: true, gained, shieldHp: next };
}

export function tryTriggerOsechiBottomWaBurst(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'osechi_ball') {
    return { triggered: false, healed: 0, atkMult: 1 };
  }
  if (getOsechiTier(unit) !== 3 || unit.osechiWaUsed) {
    return { triggered: false, healed: 0, atkMult: 1 };
  }
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 60));
  const hp = Math.max(0, decodeInfinityToken(unit.hp, 0));
  if (maxHp === Infinity || hp > maxHp * 0.5) {
    return { triggered: false, healed: 0, atkMult: 1 };
  }
  unit.osechiWaUsed = true;
  const healAmt = Math.max(1, roundStat(maxHp * OSECHI_BOT_WA_HEAL_RATIO));
  const healed = applyHealToUnit(unit, healAmt);
  return { triggered: true, healed, atkMult: OSECHI_BOT_WA_ATK_MULT };
}

export function tryTriggerOsechiBottomAbsorbHeal(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'osechi_ball') {
    return { triggered: false, healed: 0 };
  }
  if (getOsechiTier(unit) !== 3) {
    return { triggered: false, healed: 0 };
  }
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  if (!(turns > 0 && turns % OSECHI_BOT_HEAL_INTERVAL === 0)) {
    return { triggered: false, healed: 0 };
  }
  const maxHp = Math.max(1, decodeInfinityToken(unit.maxHp, 60));
  const healAmt = maxHp === Infinity ? 0 : Math.max(1, roundStat(maxHp * OSECHI_BOT_HEAL_RATIO));
  const healed = applyHealToUnit(unit, healAmt);
  return { triggered: true, healed };
}

// 6) Hatsuhinode Ball (Unique):
// - Every 5 turns: Sunrise animation, hits ALL enemies (150%, 80%, 50%, 25%...)
// - Normal attack: burns enemy
// - On death: grants Hatsuhinode Buff to all living allies (maxHP * 1.25 + heals 10% maxHP every 10 turns)
export const HATSUHINODE_AOE_INTERVAL = 5;
export const HATSUHINODE_AOE_MULTS = Object.freeze([1.5, 0.8, 0.5, 0.25]);
export const HATSUHINODE_BURN_TURNS = 2;
export const HATSUHINODE_BUFF_MAX_HP_MULT = 1.25;
export const HATSUHINODE_BUFF_HEAL_INTERVAL = 10;
export const HATSUHINODE_BUFF_HEAL_RATIO = 0.1;

export function shouldTriggerHatsuhinodeSunrise(unit) {
  if (!unit || unit.dead || getBaseBallId(unit.ballId) !== 'hatsuhinode_ball') return false;
  const turns = Math.max(0, Math.floor(Number(unit.turnCounter) || 0));
  return turns > 0 && turns % HATSUHINODE_AOE_INTERVAL === 0;
}

export function getHatsuhinodeAoeMult(targetIndex = 0) {
  const idx = Math.max(0, Math.floor(Number(targetIndex) || 0));
  if (idx < HATSUHINODE_AOE_MULTS.length) {
    return HATSUHINODE_AOE_MULTS[idx];
  }
  return HATSUHINODE_AOE_MULTS[HATSUHINODE_AOE_MULTS.length - 1];
}

export function applyHatsuhinodeDeathBuff(deadUnit, ownTeam) {
  if (!deadUnit || !Array.isArray(ownTeam)) {
    return { triggered: false, updatedAllies: [] };
  }
  const updatedAllies = [];
  for (const ally of ownTeam) {
    if (!ally || ally.dead || ally.uid === deadUnit.uid || ally.hatsuhinodeBuff) continue;
    ally.hatsuhinodeBuff = true;
    ally.hatsuhinodeBuffTurns = 0;
    const prevMaxHp = decodeInfinityToken(ally.maxHp, 1);
    if (prevMaxHp !== Infinity) {
      const nextMaxHp = Math.max(prevMaxHp + 1, roundStat(prevMaxHp * HATSUHINODE_BUFF_MAX_HP_MULT));
      const bonus = roundStat(nextMaxHp - prevMaxHp);
      ally.maxHp = nextMaxHp;
      ally.hp = Math.min(nextMaxHp, roundStat((Number(ally.hp) || 0) + bonus));
      updatedAllies.push({ uid: ally.uid, bonus, maxHp: nextMaxHp });
    } else {
      updatedAllies.push({ uid: ally.uid, bonus: Infinity, maxHp: Infinity });
    }
  }
  return { triggered: updatedAllies.length > 0, updatedAllies };
}

export function tickHatsuhinodeBuffHeal(unit) {
  if (!unit || unit.dead || !unit.hatsuhinodeBuff) {
    return { healed: 0, turns: 0 };
  }
  const nextTurns = Math.max(0, Math.floor(Number(unit.hatsuhinodeBuffTurns) || 0)) + 1;
  unit.hatsuhinodeBuffTurns = nextTurns;
  if (nextTurns % HATSUHINODE_BUFF_HEAL_INTERVAL === 0) {
    const maxHp = decodeInfinityToken(unit.maxHp, 1);
    const healAmt = maxHp === Infinity ? 0 : Math.max(1, roundStat(maxHp * HATSUHINODE_BUFF_HEAL_RATIO));
    const healed = applyHealToUnit(unit, healAmt);
    return { healed, turns: nextTurns };
  }
  return { healed: 0, turns: nextTurns };
}


