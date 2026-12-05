import {
  RARITY_ORDER,
  getCatalogBallsByRarity,
} from '../assets/ballImages.js';
import {
  MAGICIAN_SPELLS,
  advanceTreeBallGrowth,
  applyHealToUnit,
  applyOneShotMistake,
  applyOneShotPerfect,
  clearTreeGrowthOnDefeat,
  computeBandageAllyHeal,
  computeBandageSelfHeal,
  computeSpearDeathStrike,
  doesFrontAbilitySkipAttack,
  getNextMagicianSpell,
  processStartOfTurnStatuses,
  resolveParryOnDefender,
  roundStat,
  shouldTriggerMagicianSpell,
} from './ballCombatHelpers.js';
import {
  countOwnedBallsByRarity,
  getHighestOwnedRarity,
} from './ballProgressHelpers.js';
import { getAttackFxSpec, getStartOfTurnStatusFxList } from './battleFxHelpers.js';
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
  const validFallback = catalog[fallbackId] ? fallbackId : Object.keys(catalog)[0];
  if (!Array.isArray(rawEquipped)) {
    return [validFallback];
  }
  const counts = {};
  const list = [];
  for (const id of rawEquipped) {
    if (typeof id !== 'string' || !catalog[id]) continue;
    counts[id] = (counts[id] || 0) + 1;
    if (counts[id] > 2) continue;
    list.push(id);
    if (list.length >= 4) break;
  }
  return list.length > 0 ? list : [validFallback];
}

export function resolveMemberHighestRarity(member, catalog) {
  const safeOwned = Array.isArray(member?.ownedBalls) ? member.ownedBalls.filter((id) => Boolean(catalog[id])) : [];
  const safeEquipped = sanitizeEquippedBalls(member?.equippedBalls, catalog);
  const mergedOwned = Array.from(new Set([...safeOwned, ...safeEquipped]));
  const counts = countOwnedBallsByRarity(mergedOwned, member?.ballCounts || {}, catalog);
  let highest = getHighestOwnedRarity(counts);

  // Also check explicit highestRarity hint only if supported by owned/equipped, or accept valid rarity if member owns catalog ball
  const highestTier = RARITY_ORDER.indexOf(highest);
  for (const id of safeEquipped) {
    const ball = catalog[id];
    if (ball) {
      const t = RARITY_ORDER.indexOf(ball.rarity);
      if (t > highestTier) {
        highest = ball.rarity;
      }
    }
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
  for (let tier = maxTier; tier >= 0; tier -= 1) {
    const rarity = RARITY_ORDER[tier];
    if (getCatalogBallsByRarity(rarity).length > 0) {
      return rarity;
    }
  }
  return 'common';
}

export function buildPartyEnemyTeamBalls(playerTeamLength, partyHighestRarity, catalog, rng = Math.random) {
  const count = Math.max(1, Math.floor(Number(playerTeamLength) || 1));
  let pool = getCatalogBallsByRarity(partyHighestRarity);
  if (pool.length === 0) {
    const startTier = Math.max(0, RARITY_ORDER.indexOf(partyHighestRarity));
    for (let t = startTier; t >= 0; t -= 1) {
      const candidate = getCatalogBallsByRarity(RARITY_ORDER[t]);
      if (candidate.length > 0) {
        pool = candidate;
        break;
      }
    }
  }
  if (pool.length === 0) {
    pool = Object.values(catalog);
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

export function createBattleUnitData(ball, uid, ownerMeta = null) {
  return {
    uid,
    ballId: ball.id,
    name: ball.name,
    rarity: ball.rarity,
    level: ball.level,
    maxHp: ball.hp,
    hp: ball.hp,
    baseAtk: ball.atk,
    atk: ball.atk,
    attributes: Array.isArray(ball.attributes) ? [...ball.attributes] : [],
    piercing: Boolean(ball.piercing),
    isPhysical: ball.isPhysical !== false,
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: false,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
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
    name: '木の壁',
    rarity: summonerUnit.rarity,
    level: summonerUnit.level,
    maxHp: wallHp,
    hp: wallHp,
    baseAtk: 0,
    atk: 0,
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
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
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
    name: '花',
    rarity: summonerUnit.rarity,
    level: summonerUnit.level,
    maxHp: 10,
    hp: 10,
    baseAtk: 1,
    atk: 1,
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
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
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

export function createPartyBattleState(room, catalog, battleId, rng = Math.random) {
  const members = Array.isArray(room?.members) ? room.members : [];
  const playerTeam = [];
  members.forEach((member, memberIdx) => {
    const equipped = sanitizeEquippedBalls(member.equippedBalls, catalog);
    equipped.forEach((ballId, ballSlotIdx) => {
      const ball = catalog[ballId] || catalog.sponge_ball || Object.values(catalog)[0];
      playerTeam.push(
        createBattleUnitData(ball, `pp_${memberIdx}_${ballSlotIdx}`, {
          memberId: member.memberId,
          username: member.username,
          orderIndex: memberIdx,
        })
      );
    });
  });

  const enemyRarity = getPartyHighestRarity(members, catalog);
  const enemyBalls = buildPartyEnemyTeamBalls(playerTeam.length, enemyRarity, catalog, rng);
  const enemyTeam = enemyBalls.map((ball, idx) => createBattleUnitData(ball, `pe_${idx}`, null));

  return {
    battleId,
    isParty: true,
    status: 'active',
    roundIndex: 0,
    turn: 'player',
    enemyRarity,
    playerTeam,
    enemyTeam,
    currentWord: pickRandomPartyWord(null, rng),
    wordsCompleted: 0,
    perfectWordsCount: 0,
    maxMultiplierReached: 1,
    winner: null,
    abortedReason: null,
    leftMemberName: null,
  };
}

function handlePartyUnitDefeat(unit, opposingTeam, ownTeam, events) {
  if (!unit || !unit.dead) return;
  unit.isHardened = false;
  unit.atkDebuffTurns = 0;
  unit.atkMultiplier = 1;
  unit.missDebuffTurns = 0;
  unit.burnTurns = 0;
  unit.iceTurns = 0;
  unit.stunTurns = 0;

  if (unit.isWall) return;

  const prevGrowthStage = unit.growthStage;
  if (clearTreeGrowthOnDefeat(unit)) {
    events.push({
      type: 'tree_clear',
      unitUid: unit.uid,
      prevGrowthStage,
    });
  }

  if (unit.ballId === 'sponge_ball' && !unit.revived) {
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

  if (unit.ballId === 'wood_ball' && !unit.summonedWall) {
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

  if (unit.ballId === 'spear_ball' && !unit.spearTriggered) {
    const strikes = computeSpearDeathStrike(unit, opposingTeam);
    if (strikes.length > 0) {
      const defeatedTargets = [];
      const strikeEvents = [];
      for (const strike of strikes) {
        const target = strike.target;
        target.hp = Math.max(0, roundStat(target.hp - strike.damage));
        if (target.hp <= 0) {
          target.hp = 0;
          target.dead = true;
          defeatedTargets.push(target);
        }
        strikeEvents.push({
          targetUid: target.uid,
          damage: strike.damage,
          wasHalved: strike.wasHalved,
          targetHp: target.hp,
          targetDead: target.dead,
        });
      }
      events.push({
        type: 'spear_death_strike',
        unitUid: unit.uid,
        strikes: strikeEvents,
      });
      for (const deadTarget of defeatedTargets) {
        handlePartyUnitDefeat(deadTarget, ownTeam, opposingTeam, events);
      }
      return;
    }
  }

  if (unit.ballId === 'plastic_ball' && !unit.exploded) {
    unit.exploded = true;
    const blastTarget = opposingTeam.find((u) => !u.dead);
    if (blastTarget) {
      let boomDmg = unit.atk * 3;
      if (blastTarget.isHardened) {
        boomDmg *= 0.5;
      }
      boomDmg = roundStat(boomDmg);
      const parryCheck = resolveParryOnDefender(blastTarget, boomDmg, {
        isPhysical: false,
        isPiercing: false,
      });
      blastTarget.hp = Math.max(0, roundStat(blastTarget.hp - boomDmg));
      if (blastTarget.hp <= 0) {
        blastTarget.hp = 0;
        blastTarget.dead = true;
      }
      events.push({
        type: 'plastic_explosion',
        unitUid: unit.uid,
        targetUid: blastTarget.uid,
        damage: boomDmg,
        targetHp: blastTarget.hp,
        targetDead: blastTarget.dead,
        bypassedParry: Boolean(parryCheck.bypassedByPierce && !blastTarget.dead),
      });
      if (blastTarget.dead) {
        handlePartyUnitDefeat(blastTarget, ownTeam, opposingTeam, events);
      }
    }
  }
}

function runPartyBenchBandageHealing(team, activeFrontUnit, events) {
  const benchBandages = team.filter(
    (u) => !u.dead && u.ballId === 'bandage_ball' && (!activeFrontUnit || u.uid !== activeFrontUnit.uid)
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

function executePartyUnitTurn(attacker, ownTeam, defenderTeam, isPlayerAttacker, typingMultiplier, events, rng) {
  attacker.isHardened = false;

  if ((attacker.burnTurns || 0) > 0 || (attacker.iceTurns || 0) > 0 || (attacker.stunTurns || 0) > 0) {
    const statusOutcome = processStartOfTurnStatuses(attacker, rng());
    const statusFxList = getStartOfTurnStatusFxList(statusOutcome);
    if (statusOutcome.burnDamage > 0 || statusOutcome.iceDamage > 0 || statusOutcome.incapacitated) {
      events.push({
        type: 'status_tick',
        unitUid: attacker.uid,
        statusOutcome,
        statusFxList,
        hp: attacker.hp,
        dead: attacker.dead,
      });
    }
    if (statusOutcome.died) {
      handlePartyUnitDefeat(attacker, defenderTeam, ownTeam, events);
      return;
    }
    if (statusOutcome.incapacitated) {
      return;
    }
  }

  attacker.turnCounter += 1;

  if (attacker.ballId === 'stone_ball' && attacker.turnCounter % 3 === 0) {
    attacker.isHardened = true;
    events.push({ type: 'stone_harden', unitUid: attacker.uid });
    if (doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) return;
  }

  if (attacker.ballId === 'laser_ball' && attacker.turnCounter % 3 === 0) {
    attacker.laserCharged = true;
    events.push({ type: 'laser_charge', unitUid: attacker.uid, variant: 'blue' });
    if (doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) return;
  }

  if (attacker.ballId === 'red_laser_ball' && doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) {
    events.push({
      type: 'red_laser_charge',
      unitUid: attacker.uid,
      cycleStep: attacker.turnCounter % 3,
    });
    return;
  }

  if (attacker.ballId === 'bandage_ball' && attacker.turnCounter % 4 === 0) {
    const selfHeal = computeBandageSelfHeal(attacker.maxHp);
    const actualSelfHeal = applyHealToUnit(attacker, selfHeal);
    events.push({
      type: 'bandage_self_heal',
      unitUid: attacker.uid,
      healed: actualSelfHeal,
      hp: attacker.hp,
    });
  }

  if (attacker.ballId === 'tree_ball' && !attacker.flowerSpawned) {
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

  const defender = defenderTeam.find((u) => !u.dead);
  if (!defender) return;

  if (attacker.missDebuffTurns > 0) {
    attacker.missDebuffTurns -= 1;
    if (rng() < 0.5) {
      if (attacker.atkDebuffTurns > 0) {
        attacker.atkDebuffTurns -= 1;
        if (attacker.atkDebuffTurns === 0) attacker.atkMultiplier = 1;
      }
      events.push({
        type: 'attack_miss',
        attackerUid: attacker.uid,
        defenderUid: defender.uid,
        isPlayerAttacker,
      });
      return;
    }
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

  attacker.attacksMade += 1;
  let dmg = attacker.atk * (isPlayerAttacker ? typingMultiplier : 1);

  if (attacker.atkDebuffTurns > 0) {
    dmg *= attacker.atkMultiplier;
    attacker.atkDebuffTurns -= 1;
    if (attacker.atkDebuffTurns === 0) {
      attacker.atkMultiplier = 1;
    }
  }

  let isLaserShot = false;
  if (attacker.ballId === 'laser_ball' && attacker.laserCharged) {
    attacker.laserCharged = false;
    dmg *= 2.5;
    isLaserShot = true;
  }
  const isRedLaserShot = attacker.ballId === 'red_laser_ball';

  let isRubberCrit = false;
  if (attacker.ballId === 'rubber_ball' && attacker.attacksMade % 2 === 0) {
    dmg *= 1.5;
    isRubberCrit = true;
  }

  if (chosenSpell) {
    dmg *= chosenSpell.atkMultiplier;
  }

  const isSuperJump = attacker.ballId === 'super_ball' && attacker.attacksMade % 3 === 0;
  const isBushAttack = attacker.ballId === 'grass_ball' && attacker.turnCounter % 4 === 0;

  let wasHalved = false;
  if (defender.isHardened) {
    dmg *= 0.5;
    wasHalved = true;
  }
  dmg = roundStat(dmg);

  const fxSpec = getAttackFxSpec({
    ballId: attacker.ballId,
    isLaserShot,
    isRedLaserShot,
    chosenSpell,
    isSuperJump,
  });

  const attackIsPhysical = chosenSpell ? false : attacker.isPhysical !== false;
  const parryResult = resolveParryOnDefender(defender, dmg, {
    isPhysical: attackIsPhysical,
    isPiercing: Boolean(attacker.piercing),
  });

  if (parryResult.parried) {
    const reflectedDmg = parryResult.reflectedDamage;
    attacker.hp = Math.max(0, roundStat(attacker.hp - reflectedDmg));
    if (attacker.hp <= 0) {
      attacker.hp = 0;
      attacker.dead = true;
    }
    events.push({
      type: 'attack_parried',
      attackerUid: attacker.uid,
      defenderUid: defender.uid,
      isPlayerAttacker,
      fxSpec,
      reflectedDmg,
      attackerHp: attacker.hp,
      attackerDead: attacker.dead,
    });
    if (attacker.dead) {
      handlePartyUnitDefeat(attacker, defenderTeam, ownTeam, events);
    }
    return;
  }

  defender.hp = Math.max(0, roundStat(defender.hp - dmg));
  if (defender.hp <= 0) {
    defender.hp = 0;
    defender.dead = true;
  } else {
    if (isSuperJump) {
      defender.atkDebuffTurns = 2;
      defender.atkMultiplier = 0.75;
    }
    if (isBushAttack) {
      defender.missDebuffTurns = 2;
    }
    if (chosenSpell) {
      if (chosenSpell.burnTurns > 0) defender.burnTurns = chosenSpell.burnTurns;
      if (chosenSpell.iceTurns > 0) defender.iceTurns = chosenSpell.iceTurns;
      if (chosenSpell.stunTurns > 0) defender.stunTurns = chosenSpell.stunTurns;
    }
  }

  events.push({
    type: 'attack_hit',
    attackerUid: attacker.uid,
    defenderUid: defender.uid,
    isPlayerAttacker,
    fxSpec,
    dmg,
    typingMultiplier: isPlayerAttacker ? typingMultiplier : 1,
    isLaserShot,
    isRedLaserShot,
    chosenSpell,
    isRubberCrit,
    isSuperJump,
    isBushAttack,
    wasHalved,
    bypassedByPierce: parryResult.bypassedByPierce,
    defenderHp: defender.hp,
    defenderDead: defender.dead,
  });

  if (defender.dead) {
    handlePartyUnitDefeat(defender, ownTeam, defenderTeam, events);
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
    handlePartyUnitDefeat(frontPlayer, battle.enemyTeam, battle.playerTeam, events);
  }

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

export function simulatePartyCombatRound(
  battle,
  {
    typingMultiplier = 1,
    hadMistake = false,
    actorName = 'プレイヤー',
    rng = Math.random,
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
    const frontPlayer = battle.playerTeam.find((u) => !u.dead && !u.isWall);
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

  const playerFront = battle.playerTeam.find((u) => !u.dead && !u.isWall);
  if (playerFront && battle.enemyTeam.some((u) => !u.dead)) {
    executePartyUnitTurn(
      playerFront,
      battle.playerTeam,
      battle.enemyTeam,
      true,
      safeMult,
      events,
      rng
    );
    runPartyBenchBandageHealing(battle.playerTeam, playerFront, events);
  }

  if (battle.enemyTeam.every((u) => u.dead)) {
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

  const activeEnemy = battle.enemyTeam.find((u) => !u.dead && !u.isWall);
  if (activeEnemy && battle.playerTeam.some((u) => !u.dead)) {
    executePartyUnitTurn(
      activeEnemy,
      battle.enemyTeam,
      battle.playerTeam,
      false,
      1,
      events,
      rng
    );
    runPartyBenchBandageHealing(battle.enemyTeam, activeEnemy, events);
  }

  if (battle.enemyTeam.every((u) => u.dead)) {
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
