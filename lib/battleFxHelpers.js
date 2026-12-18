import { getBaseBallId } from '../assets/ballImages.js';

export function getPersistentStatusClasses(unit) {
  if (!unit || unit.dead) {
    return {
      classes: [],
      hasBurn: false,
      hasIce: false,
      hasFrostFreeze: false,
      hasStun: false,
      hasShield: false,
      hasAtkBuff: false,
      isBlueLaserCharged: false,
      isRedLaserCharging: false,
      isRedLaserReady: false,
      isParryReady: false,
      isEaten: false,
    };
  }

  const baseId = getBaseBallId(unit.ballId);
  const hasBurn = Number(unit.burnTurns || 0) > 0;
  const hasPoison = Number(unit.poisonStacks || 0) > 0;
  const hasFrostFreeze = Number(unit.frostFreezeTurns || 0) > 0;
  const hasIce = Number(unit.iceTurns || 0) > 0 || hasFrostFreeze;
  const hasStun = Number(unit.stunTurns || 0) > 0;
  const hasHeavyBurn = Number(unit.heavyBurnChanceTurns || 0) > 0;
  const hasShield = Number(unit.shieldHp || 0) > 0;
  const hasAtkBuff = Number(unit.atkBuffTurns || 0) > 0;
  const hasPresentAtkBuff = Boolean(unit.presentAtkBuff);
  const isBlueLaserCharged = Boolean(unit.laserCharged);
  const redCycle = Number(unit.turnCounter || 0) % 3;
  const isRedLaserCharging = baseId === 'red_laser_ball' && redCycle === 1;
  const isRedLaserReady = baseId === 'red_laser_ball' && redCycle === 2;
  const isPurpleLaser = baseId === 'purple_laser_ball';
  const isParryReady =
    Number(unit.parryTurns || 0) > 0 ||
    (baseId === 'sword_ball' && Number(unit.parryCounter || 0) % 4 === 3);
  const isEaten = Number(unit.eatenTurns || 0) > 0;
  const titanAtkDebuffPct = Number(unit.titanAtkDebuffPct || 0);
  const titanVulnPct = Number(unit.titanVulnPct || 0);
  const titanMissChancePct = Number(unit.titanMissChancePct || 0);
  const hasTitanDebuff = titanAtkDebuffPct > 0 || titanVulnPct > 0 || titanMissChancePct > 0;

  const classes = [];
  if (unit.isHardened) classes.push('battle-unit-hardened');
  if (hasShield) classes.push('battle-unit-shielded');
  if (hasAtkBuff) classes.push('battle-unit-atk-buffed');
  if (hasPresentAtkBuff) classes.push('battle-unit-present-atk-buffed');
  if (isBlueLaserCharged) classes.push('battle-unit-laser-charged');
  if (isRedLaserCharging) classes.push('battle-unit-red-laser-charging');
  if (isRedLaserReady) classes.push('battle-unit-red-laser-ready');
  if (isParryReady) classes.push('battle-unit-parry-ready');
  if (hasBurn) classes.push('battle-unit-burning');
  if (hasPoison) classes.push('battle-unit-poisoned');
  if (hasIce) classes.push('battle-unit-frozen');
  if (hasStun) classes.push('battle-unit-stunned');
  if (isEaten) classes.push('battle-unit-eaten');
  if (hasTitanDebuff) classes.push('battle-unit-titan-debuffed');

  return {
    classes,
    hasBurn,
    hasHeavyBurn,
    hasPoison,
    hasIce,
    hasFrostFreeze,
    hasStun,
    hasShield,
    hasAtkBuff,
    hasPresentAtkBuff,
    isBlueLaserCharged,
    isRedLaserCharging,
    isRedLaserReady,
    isPurpleLaser,
    isParryReady,
    isEaten,
    hasTitanDebuff,
    titanAtkDebuffPct,
    titanVulnPct,
    titanMissChancePct,
  };
}

export function getAttackFxSpec({
  ballId,
  isLaserShot,
  isRedLaserShot,
  isYellowLaserShot,
  isYellowThunderLaser,
  isRaidLaserHyper,
  isRaidMagicianGreatBurn,
  isEvoTitanMinigun,
  isTitanRaidPierce,
  isTitanRaidTriple,
  isFrostShot,
  isIcicleAttack,
  isBlizzardStorm,
  isTitanPresentBox,
  isBanhammerAoe,
  chosenSpell,
  isSuperJump,
  isTitanEat,
}) {
  const baseId = getBaseBallId(ballId);
  if (isBanhammerAoe || baseId === 'upgraded_banhammer_titan_admin_ball') {
    return {
      kind: 'projectile',
      spellId: null,
      projectileVariant: 'banhammer',
      useThunderBolt: Boolean(isBanhammerAoe),
      beamVariant: null,
      burstVariant: 'banhammer',
      castDelayMs: 260,
    };
  }
  if (isTitanPresentBox) {
    return {
      kind: 'projectile',
      spellId: null,
      projectileVariant: 'present-box',
      useThunderBolt: false,
      beamVariant: null,
      burstVariant: 'present-box',
      castDelayMs: 260,
    };
  }
  if (isTitanEat) {
    return {
      kind: 'titan_eat',
      spellId: null,
      projectileVariant: null,
      useThunderBolt: false,
      beamVariant: null,
      burstVariant: 'titan-eat',
      castDelayMs: 560,
    };
  }

  if (chosenSpell && chosenSpell.id) {
    const spellId = chosenSpell.id;
    return {
      kind: 'magic_spell',
      spellId,
      projectileVariant: spellId === 'thunder' ? null : spellId,
      useThunderBolt: spellId === 'thunder',
      beamVariant: null,
      burstVariant: spellId,
      castDelayMs: 280,
    };
  }

  if (isYellowThunderLaser) {
    return {
      kind: 'laser_beam',
      spellId: null,
      projectileVariant: null,
      useThunderBolt: true,
      beamVariant: 'thunder',
      burstVariant: 'thunder',
      castDelayMs: 280,
    };
  }

  if (isYellowLaserShot || baseId === 'yellow_laser_ball') {
    return {
      kind: 'laser_beam',
      spellId: null,
      projectileVariant: null,
      useThunderBolt: false,
      beamVariant: 'yellow',
      burstVariant: 'yellow-laser',
      castDelayMs: 240,
    };
  }

  if (isLaserShot) {
    return {
      kind: 'laser_beam',
      spellId: null,
      projectileVariant: null,
      useThunderBolt: false,
      beamVariant: 'blue',
      burstVariant: 'laser',
      castDelayMs: 240,
    };
  }

  if (isRedLaserShot || baseId === 'red_laser_ball') {
    return {
      kind: 'laser_beam',
      spellId: null,
      projectileVariant: null,
      useThunderBolt: false,
      beamVariant: 'red',
      burstVariant: 'red-laser',
      castDelayMs: 250,
    };
  }

  if (baseId === 'purple_laser_ball') {
    return {
      kind: 'laser_beam',
      spellId: null,
      projectileVariant: null,
      useThunderBolt: false,
      beamVariant: 'purple',
      burstVariant: 'purple-laser',
      castDelayMs: 240,
    };
  }

  if (isEvoTitanMinigun) {
    return {
      kind: 'assault_rifle',
      spellId: null,
      projectileVariant: 'assault_rifle',
      useThunderBolt: false,
      beamVariant: null,
      burstVariant: 'minigun',
      castDelayMs: 65,
    };
  }

  if (isRaidLaserHyper || baseId === 'raid_laser_ball') {
    return {
      kind: 'laser_beam',
      spellId: null,
      projectileVariant: null,
      useThunderBolt: isRaidLaserHyper,
      beamVariant: 'blue',
      burstVariant: 'hyper-laser',
      castDelayMs: isRaidLaserHyper ? 95 : 230,
    };
  }

  if (isRaidMagicianGreatBurn || baseId === 'raid_magician_ball') {
    return {
      kind: 'magic_spell',
      spellId: 'fire',
      projectileVariant: 'fire',
      useThunderBolt: Boolean(isRaidMagicianGreatBurn),
      beamVariant: null,
      burstVariant: isRaidMagicianGreatBurn ? 'great-burn' : 'fire',
      castDelayMs: 250,
    };
  }

  if (isTitanRaidPierce || isTitanRaidTriple || baseId === 'titan_raid_ball') {
    return {
      kind: 'projectile',
      spellId: null,
      projectileVariant: 'titan-raid',
      useThunderBolt: Boolean(isTitanRaidTriple || isTitanRaidPierce),
      beamVariant: null,
      burstVariant: 'titan-raid',
      castDelayMs: 260,
    };
  }

  if (isBlizzardStorm) {
    return {
      kind: 'projectile',
      spellId: null,
      projectileVariant: 'ice',
      useThunderBolt: false,
      beamVariant: null,
      burstVariant: 'blizzard-storm',
      castDelayMs: 260,
    };
  }

  if (isFrostShot || isIcicleAttack || baseId === 'frost_ball' || baseId === 'icicle_ball' || baseId === 'blizzard_ball') {
    return {
      kind: 'projectile',
      spellId: null,
      projectileVariant: 'ice',
      useThunderBolt: false,
      beamVariant: null,
      burstVariant: 'ice',
      castDelayMs: 220,
    };
  }

  if (baseId === 'present_elf_ball') {
    return {
      kind: 'assault_rifle',
      spellId: null,
      projectileVariant: 'assault_rifle',
      useThunderBolt: false,
      beamVariant: null,
      burstVariant: 'assault-rifle',
      castDelayMs: 120,
    };
  }

  return {
    kind: 'projectile',
    spellId: null,
    projectileVariant: 'normal',
    useThunderBolt: false,
    beamVariant: null,
    burstVariant: 'normal',
    castDelayMs: isSuperJump ? 260 : 210,
  };
}

export function getStartOfTurnStatusFxList(statusOutcome) {
  if (!statusOutcome) return [];
  const fx = [];
  if (Number(statusOutcome.burnDamage || 0) > 0) {
    fx.push({
      kind: 'burn_tick',
      burstVariant: 'fire',
      overlayKind: 'burn-burst',
      useThunderBolt: false,
    });
  }
  if (Number(statusOutcome.poisonDamage || 0) > 0) {
    fx.push({
      kind: 'poison_tick',
      burstVariant: 'poison',
      overlayKind: 'burn-burst',
      useThunderBolt: false,
    });
  }
  if (Number(statusOutcome.iceDamage || 0) > 0) {
    fx.push({
      kind: 'ice_tick',
      burstVariant: 'ice',
      overlayKind: 'ice-burst',
      useThunderBolt: false,
    });
  }
  if (statusOutcome.incapacitated) {
    if (statusOutcome.stunned || statusOutcome.heavyBurnStunned) {
      fx.push({
        kind: statusOutcome.heavyBurnStunned ? 'heavy_burn_lock' : 'stun_lock',
        burstVariant: statusOutcome.heavyBurnStunned ? 'great-burn' : 'thunder',
        overlayKind: statusOutcome.heavyBurnStunned ? 'burn-burst' : 'thunder-burst',
        useThunderBolt: true,
      });
    } else {
      fx.push({
        kind: 'ice_freeze',
        burstVariant: 'ice',
        overlayKind: 'ice-freeze',
        useThunderBolt: false,
      });
    }
  }
  return fx;
}

const BURST_COLOR_SPECS = {
  fire: {
    outerFill: '#F97316',
    innerFill: '#FEF08A',
    burstClass: 'battle-impact-burst-fire',
  },
  ice: {
    outerFill: '#38BDF8',
    innerFill: '#E0F2FE',
    burstClass: 'battle-impact-burst-ice',
  },
  thunder: {
    outerFill: '#FACC15',
    innerFill: '#FFFFFF',
    burstClass: 'battle-impact-burst-thunder',
  },
  laser: {
    outerFill: '#22D3EE',
    innerFill: '#FFFFFF',
    burstClass: 'battle-impact-burst-laser',
  },
  'red-laser': {
    outerFill: '#EF4444',
    innerFill: '#FEF08A',
    burstClass: 'battle-impact-burst-red-laser',
  },
  'yellow-laser': {
    outerFill: '#FACC15',
    innerFill: '#FEF9C3',
    burstClass: 'battle-impact-burst-yellow-laser',
  },
  parry: {
    outerFill: '#FDE047',
    innerFill: '#FFFFFF',
    burstClass: 'battle-impact-burst-parry',
  },
  'titan-eat': {
    outerFill: '#EF4444',
    innerFill: '#FEF08A',
    burstClass: 'battle-impact-burst-titan-eat',
  },
  'assault-rifle': {
    outerFill: '#22C55E',
    innerFill: '#FEF08A',
    burstClass: 'battle-impact-burst-assault-rifle',
  },
  'present-box': {
    outerFill: '#EF4444',
    innerFill: '#22C55E',
    burstClass: 'battle-impact-burst-present-box',
  },
  'blizzard-storm': {
    outerFill: '#0284C7',
    innerFill: '#E0F2FE',
    burstClass: 'battle-impact-burst-ice',
  },
  'purple-laser': {
    outerFill: '#A855F7',
    innerFill: '#F3E8FF',
    burstClass: 'battle-impact-burst-purple-laser',
  },
  poison: {
    outerFill: '#9333EA',
    innerFill: '#D8B4FE',
    burstClass: 'battle-impact-burst-poison',
  },
  banhammer: {
    outerFill: '#EC4899',
    innerFill: '#FACC15',
    burstClass: 'battle-impact-burst-banhammer',
  },
  minigun: {
    outerFill: '#A855F7',
    innerFill: '#FACC15',
    burstClass: 'battle-impact-burst-assault-rifle',
  },
  'hyper-laser': {
    outerFill: '#22D3EE',
    innerFill: '#FEF08A',
    burstClass: 'battle-impact-burst-laser',
  },
  'great-burn': {
    outerFill: '#DC2626',
    innerFill: '#FACC15',
    burstClass: 'battle-impact-burst-fire',
  },
  'titan-raid': {
    outerFill: '#9333EA',
    innerFill: '#FEF08A',
    burstClass: 'battle-impact-burst-banhammer',
  },
  normal: {
    outerFill: '#FACC15',
    innerFill: '#FFFFFF',
    burstClass: '',
  },
};

export function getBurstColorSpec(variant = 'normal') {
  return BURST_COLOR_SPECS[variant] || BURST_COLOR_SPECS.normal;
}
