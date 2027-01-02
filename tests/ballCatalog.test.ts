import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BALL_CATALOG,
  CLONE_BALL_ID_SUFFIX,
  FLOWER_UNIT_SVG,
  PRESENT_BOX_SVGS,
  RARITY_ORDER,
  RARITY_STYLES,
  SEED_UNIT_SVG,
  SPROUT_UNIT_SVG,
  WOOD_WALL_SVG,
  getBaseBallId,
  getCatalogBallsByRarity,
  getPresentBoxSvg,
  getVsCatalogBallsByRarity,
  isBallAllowedInVs,
  isClonedBallId,
  resolveBallSpec,
  toClonedBallId,
} from '../assets/ballImages.js';
import { CRATE_SPECS } from '../lib/christmasEventHelpers.js';
import {
  DJ_BALL_BENCH_INTERVAL,
  DJ_BALL_CYCLE_LEN,
  DRAGON_GLIDER_DMG_MULT,
  DRAGON_GLIDER_INTERVAL,
  DRAGON_GLIDER_STUN_TURNS,
  MAGICIAN_SPELLS,
  MAGICIAN_SPELL_ORDER,
  advanceTreeBallGrowth,
  applyDjBallBenchBuff,
  applyDjBallFrontTurnAbility,
  applyDragonGliderDespairDebuff,
  applyGlitchDebuff,
  applyHealToUnit,
  applyOneShotMistake,
  applyOneShotPerfect,
  clearTreeGrowthOnDefeat,
  computeBandageAllyHeal,
  computeBandageSelfHeal,
  computeSpearDeathStrike,
  createGlitchCopyUnitData,
  doesFrontAbilitySkipAttack,
  getDjBallCyclePhase,
  getEffectiveIncomingDamageMultiplier,
  getEffectiveUnitAtk,
  getNextMagicianSpell,
  getRarityUpgradeChance,
  getTurnShotCountAndMult,
  processStartOfTurnStatuses,
  resolveEnemyTargetRarity,
  resolveParryOnDefender,
  roundStat,
  shouldTriggerDjBallBenchBuff,
  shouldTriggerDragonGlider,
  shouldTriggerGlitchAttack,
  shouldTriggerMagicianSpell,
} from '../lib/ballCombatHelpers.js';
import { createPartyBattleState, simulatePartyCombatRound } from '../lib/partyHelpers.js';

test('bandage_ball does NOT skip front attack on turn 4 heal turn (while stone/laser charge on turn 3)', () => {
  assert.equal(doesFrontAbilitySkipAttack('bandage_ball', 4), false);
  assert.equal(doesFrontAbilitySkipAttack('bandage_ball', 6), false);
  assert.equal(doesFrontAbilitySkipAttack('stone_ball', 3), true);
  assert.equal(doesFrontAbilitySkipAttack('laser_ball', 3), true);
  assert.equal(doesFrontAbilitySkipAttack('laser_ball', 4), false);
});

test('wood_ball is registered as uncommon with HP 9, ATK 1.1, and wall summon ability', () => {
  const wood = BALL_CATALOG.wood_ball;
  assert.ok(wood);
  assert.equal(wood.name, '木材ボール');
  assert.equal(wood.rarity, 'uncommon');
  assert.equal(wood.hp, 9);
  assert.equal(wood.atk, 1.1);
  assert.ok(wood.ability.includes('壁'));
  assert.ok(WOOD_WALL_SVG.includes('<svg'));

  const uncommons = getCatalogBallsByRarity('uncommon').map((b) => b.id);
  assert.ok(uncommons.includes('wood_ball'));
});

test('rare rarity style is light blue and laser_ball, sword_ball, bandage_ball are registered', () => {
  assert.equal(RARITY_STYLES.rare.label, 'レア');
  assert.equal(RARITY_STYLES.rare.cardBg, '#38BDF8');

  const laser = BALL_CATALOG.laser_ball;
  assert.equal(laser.name, 'ブルーレーザーボール');
  assert.equal(laser.rarity, 'rare');
  assert.equal(laser.hp, 15);
  assert.equal(laser.atk, 1.5);
  assert.deepEqual(laser.attributes, ['貫通']);
  assert.equal(laser.piercing, true);
  assert.equal(laser.isPhysical, false);

  const sword = BALL_CATALOG.sword_ball;
  assert.equal(sword.name, 'ソードボール');
  assert.equal(sword.rarity, 'rare');
  assert.equal(sword.hp, 12);
  assert.equal(sword.atk, 1.7);

  const bandage = BALL_CATALOG.bandage_ball;
  assert.equal(bandage.name, '絆創膏ボール');
  assert.equal(bandage.rarity, 'rare');
  assert.equal(bandage.hp, 16);
  assert.equal(bandage.atk, 0.9);

  const tree = BALL_CATALOG.tree_ball;
  assert.equal(tree.name, 'ツリーボール');
  assert.equal(tree.rarity, 'rare');
  assert.equal(tree.hp, 14);
  assert.equal(tree.atk, 0.9);
  assert.ok(SEED_UNIT_SVG.includes('<svg'));
  assert.ok(SPROUT_UNIT_SVG.includes('<svg'));
  assert.ok(FLOWER_UNIT_SVG.includes('<svg'));

  const spear = BALL_CATALOG.spear_ball;
  assert.equal(spear.name, '槍ボール');
  assert.equal(spear.rarity, 'rare');
  assert.equal(spear.hp, 15);
  assert.equal(spear.atk, 1.2);
  assert.ok(spear.svg.includes('<svg'));

  const rares = getCatalogBallsByRarity('rare').map((b) => b.id);
  assert.deepEqual(rares.sort(), [
    'bandage_ball',
    'kakizome_ball',
    'laser_ball',
    'snow_sponge_ball',
    'spear_ball',
    'sword_ball',
    'tree_ball',
  ]);
});

test('rare enemy spawn probability is 2.5% when owning 6+ uncommon balls', () => {
  assert.equal(getRarityUpgradeChance('common'), 0.1);
  assert.equal(getRarityUpgradeChance('uncommon'), 0.025);

  assert.equal(resolveEnemyTargetRarity('uncommon', 5, true, 0.01).upgraded, false);
  assert.equal(resolveEnemyTargetRarity('uncommon', 6, true, 0.0249).upgraded, true);
  assert.equal(resolveEnemyTargetRarity('uncommon', 6, true, 0.025).upgraded, false);
});

test('sword_ball parries every 4th physical attack and reflects half damage, but piercing/non-physical bypasses', () => {
  const sword = { ballId: 'sword_ball', dead: false, parryCounter: 0 };

  assert.equal(resolveParryOnDefender(sword, 2, { isPhysical: true, isPiercing: false }).parried, false);
  assert.equal(resolveParryOnDefender(sword, 2, { isPhysical: true, isPiercing: false }).parried, false);
  assert.equal(resolveParryOnDefender(sword, 2, { isPhysical: true, isPiercing: false }).parried, false);

  // 4th hit: physical -> parried with 50% reflection
  const fourth = resolveParryOnDefender(sword, 2.5, { isPhysical: true, isPiercing: false });
  assert.equal(fourth.parried, true);
  assert.equal(fourth.reflectedDamage, 1.25);

  // Advance another 3 hits to prepare next 4th hit
  resolveParryOnDefender(sword, 1, { isPhysical: true, isPiercing: false });
  resolveParryOnDefender(sword, 1, { isPhysical: true, isPiercing: false });
  resolveParryOnDefender(sword, 1, { isPhysical: true, isPiercing: false });

  // 8th hit is Laser (piercing + non-physical) -> bypasses parry!
  const eighth = resolveParryOnDefender(sword, 3.75, { isPhysical: false, isPiercing: true });
  assert.equal(eighth.parried, false);
  assert.equal(eighth.bypassedByPierce, true);
  assert.equal(eighth.reflectedDamage, 0);
});

test('bandage_ball self heal (18%, cap 8) and bench ally heal (15%) round to 2 decimal places', () => {
  assert.equal(roundStat(2.885), 2.89);
  assert.equal(roundStat(2.884), 2.88);
  assert.equal(computeBandageSelfHeal(16), 2.88);
  assert.equal(computeBandageSelfHeal(100), 8); // Capped at 8

  assert.equal(computeBandageAllyHeal(9), 1.35);
  assert.equal(computeBandageAllyHeal(15), 2.25);
  assert.equal(computeBandageAllyHeal(10), 1.5);

  const ally = { maxHp: 9, hp: 5, dead: false };
  const healed = applyHealToUnit(ally, computeBandageAllyHeal(ally.maxHp));
  assert.equal(healed, 1.35);
  assert.equal(ally.hp, 6.35);
});

test('tree_ball plants seed on turn 1, grows cotyledon on turn 2, blooms into flower on turn 3, and clears if defeated early', () => {
  const tree = {
    ballId: 'tree_ball',
    dead: false,
    turnCounter: 0,
    growthStage: 'none',
    flowerSpawned: false,
  };

  tree.turnCounter = 1;
  const t1 = advanceTreeBallGrowth(tree);
  assert.equal(t1.stage, 'seed');
  assert.equal(t1.shouldSpawnFlower, false);
  assert.equal(tree.growthStage, 'seed');

  tree.turnCounter = 2;
  const t2 = advanceTreeBallGrowth(tree);
  assert.equal(t2.stage, 'sprout');
  assert.equal(t2.shouldSpawnFlower, false);
  assert.equal(tree.growthStage, 'sprout');

  tree.turnCounter = 3;
  const t3 = advanceTreeBallGrowth(tree);
  assert.equal(t3.stage, 'bloomed');
  assert.equal(t3.shouldSpawnFlower, true);
  assert.equal(tree.flowerSpawned, true);

  // Turn 4 should not spawn another flower
  tree.turnCounter = 4;
  const t4 = advanceTreeBallGrowth(tree);
  assert.equal(t4.changed, false);
  assert.equal(t4.shouldSpawnFlower, false);

  // Dying before blooming clears the planted seed/sprout
  const earlyDyingTree = {
    ballId: 'tree_ball',
    dead: true,
    turnCounter: 2,
    growthStage: 'sprout',
    flowerSpawned: false,
  };
  assert.equal(clearTreeGrowthOnDefeat(earlyDyingTree), true);
  assert.equal(earlyDyingTree.growthStage, 'none');

  // Dying after already blooming keeps bloomed state (flower stays)
  tree.dead = true;
  assert.equal(clearTreeGrowthOnDefeat(tree), false);
  assert.equal(tree.growthStage, 'bloomed');
});

test('spear_ball on-death pierces opposing front and second unit for ATK * 1.5 once', () => {
  const spear = { ballId: 'spear_ball', atk: 1.2, dead: true, spearTriggered: false };
  const enemies = [
    { uid: 'e_dead', hp: 0, dead: true, isHardened: false },
    { uid: 'e_0', hp: 10, dead: false, isHardened: false },
    { uid: 'e_1', hp: 10, dead: false, isHardened: true },
    { uid: 'e_2', hp: 10, dead: false, isHardened: false },
  ];

  const strikes = computeSpearDeathStrike(spear, enemies);
  assert.equal(strikes.length, 2);
  assert.equal(strikes[0].target.uid, 'e_0');
  assert.equal(strikes[0].position, 'front');
  assert.equal(strikes[0].damage, 1.8);
  assert.equal(strikes[1].target.uid, 'e_1');
  assert.equal(strikes[1].position, 'second');
  assert.equal(strikes[1].damage, 0.9); // Halved due to Stone Ball hardened state
  assert.equal(strikes[1].wasHalved, true);
  assert.equal(spear.spearTriggered, true);

  // Triggering a second time on the same spear_ball returns empty
  assert.deepEqual(computeSpearDeathStrike(spear, enemies), []);

  // Single remaining enemy works cleanly
  const spear2 = { ballId: 'spear_ball', atk: 1.2, dead: true, spearTriggered: false };
  const singleEnemy = [{ uid: 'e_only', hp: 5, dead: false, isHardened: false }];
  const singleStrikes = computeSpearDeathStrike(spear2, singleEnemy);
  assert.equal(singleStrikes.length, 1);
  assert.equal(singleStrikes[0].target.uid, 'e_only');
  assert.equal(singleStrikes[0].damage, 1.8);
});

test('super_rare rarity follows rare in yellow-green and registers red_laser_ball, one_shot_ball, magician_ball', () => {
  assert.deepEqual(RARITY_ORDER, ['common', 'uncommon', 'rare', 'super_rare', 'legend']);
  assert.equal(RARITY_STYLES.super_rare.label, 'スーパーレア');
  assert.equal(RARITY_STYLES.super_rare.cardBg, '#A3E635');
  assert.equal(RARITY_STYLES.super_rare.tier, 3);
  assert.equal(RARITY_STYLES.legend.tier, 4);

  const redLaser = BALL_CATALOG.red_laser_ball;
  assert.equal(redLaser.name, 'レッドレーザーボール');
  assert.equal(redLaser.rarity, 'super_rare');
  assert.equal(redLaser.hp, 18);
  assert.equal(redLaser.atk, 5);
  assert.equal(redLaser.piercing, true);
  assert.equal(redLaser.isPhysical, false);

  const oneShot = BALL_CATALOG.one_shot_ball;
  assert.equal(oneShot.name, '一発ボール');
  assert.equal(oneShot.rarity, 'super_rare');
  assert.equal(oneShot.hp, 21);
  assert.equal(oneShot.atk, 2);

  const magician = BALL_CATALOG.magician_ball;
  assert.equal(magician.name, 'マジシャンボール');
  assert.equal(magician.rarity, 'super_rare');
  assert.equal(magician.hp, 24);
  assert.equal(magician.atk, 1.9);

  const superRares = getCatalogBallsByRarity('super_rare').map((b) => b.id).sort();
  assert.deepEqual(superRares, [
    'axe_ball',
    'dragon_glider_ball',
    'honey_ball',
    'icicle_ball',
    'lamb_meat_ball',
    'magician_ball',
    'moyomoto_cube',
    'one_shot_ball',
    'radio_fanbot_ball',
    'red_laser_ball',
    'shield_ball',
    'shrine_ball',
  ]);

  // Rare -> Super Rare upgrade probability is 1.25% when owning 6+ rare balls
  assert.equal(getRarityUpgradeChance('rare'), 0.0125);
  assert.equal(resolveEnemyTargetRarity('rare', 5, true, 0.005).upgraded, false);
  assert.equal(resolveEnemyTargetRarity('rare', 6, true, 0.0124).upgraded, true);
  assert.equal(resolveEnemyTargetRarity('rare', 6, true, 0.0125).upgraded, false);
});

test('red_laser_ball can only attack once every 3 turns', () => {
  assert.equal(doesFrontAbilitySkipAttack('red_laser_ball', 1), true);
  assert.equal(doesFrontAbilitySkipAttack('red_laser_ball', 2), true);
  assert.equal(doesFrontAbilitySkipAttack('red_laser_ball', 3), false);
  assert.equal(doesFrontAbilitySkipAttack('red_laser_ball', 4), true);
  assert.equal(doesFrontAbilitySkipAttack('red_laser_ball', 6), false);
});

test('one_shot_ball loses 1 HP per typing mistake, resets x1.1 ATK boost on mistake, and does not stack x1.1 ATK', () => {
  const unit = {
    ballId: 'one_shot_ball',
    maxHp: 21,
    hp: 21,
    baseAtk: 2,
    atk: 2,
    oneShotPerfectCount: 0,
    dead: false,
  };

  // Mistake deducts 1 HP (no boost active yet)
  const m1 = applyOneShotMistake(unit);
  assert.equal(m1.triggered, true);
  assert.equal(m1.damage, 1);
  assert.equal(m1.died, false);
  assert.equal(m1.lostAtkBoost, false);
  assert.equal(unit.hp, 20);
  assert.equal(unit.atk, 2);

  // First perfect word heals +0.5 HP and applies x1.1 ATK (2 -> 2.2)
  const p1 = applyOneShotPerfect(unit);
  assert.equal(p1.triggered, true);
  assert.equal(p1.healed, 0.5);
  assert.equal(p1.atkBoostApplied, true);
  assert.equal(unit.hp, 20.5);
  assert.equal(unit.atk, 2.2);
  assert.equal(unit.oneShotPerfectCount, 1);

  // Second perfect word still heals +0.5 HP (capped at 21) but does NOT stack x1.1 ATK
  const p2 = applyOneShotPerfect(unit);
  assert.equal(p2.healed, 0.5);
  assert.equal(p2.atkBoostApplied, false);
  assert.equal(unit.hp, 21);
  assert.equal(unit.atk, 2.2);
  assert.equal(unit.oneShotPerfectCount, 1);

  // Mistake removes the x1.1 ATK boost back to base ATK (2.2 -> 2)
  const m2 = applyOneShotMistake(unit);
  assert.equal(m2.triggered, true);
  assert.equal(m2.damage, 1);
  assert.equal(m2.lostAtkBoost, true);
  assert.equal(unit.hp, 20);
  assert.equal(unit.atk, 2);
  assert.equal(unit.oneShotPerfectCount, 0);

  // Re-earning perfect restores x1.1 ATK again
  const p3 = applyOneShotPerfect(unit);
  assert.equal(p3.atkBoostApplied, true);
  assert.equal(unit.atk, 2.2);
  assert.equal(unit.oneShotPerfectCount, 1);

  // Lethal mistake at 1 HP kills the unit and clears boost
  unit.hp = 1;
  const lethal = applyOneShotMistake(unit);
  assert.equal(lethal.died, true);
  assert.equal(lethal.lostAtkBoost, true);
  assert.equal(unit.hp, 0);
  assert.equal(unit.atk, 2);
  assert.equal(unit.oneShotPerfectCount, 0);
  assert.equal(unit.dead, true);
});

test('magician_ball triggers fire -> ice -> thunder sequentially every 5th attack and processes statuses', () => {
  assert.deepEqual(MAGICIAN_SPELL_ORDER, ['fire', 'ice', 'thunder']);

  const mage = { ballId: 'magician_ball', dead: false, attacksMade: 0 };
  for (let i = 0; i < 4; i++) {
    assert.equal(shouldTriggerMagicianSpell(mage), false);
    mage.attacksMade += 1;
  }
  // 5th attack (attacksMade=4) -> fire
  assert.equal(shouldTriggerMagicianSpell(mage), true);
  assert.equal(getNextMagicianSpell(mage), 'fire');

  // 10th attack (attacksMade=9) -> ice
  mage.attacksMade = 9;
  assert.equal(shouldTriggerMagicianSpell(mage), true);
  assert.equal(getNextMagicianSpell(mage), 'ice');

  // 15th attack (attacksMade=14) -> thunder
  mage.attacksMade = 14;
  assert.equal(shouldTriggerMagicianSpell(mage), true);
  assert.equal(getNextMagicianSpell(mage), 'thunder');

  // 20th attack (attacksMade=19) -> wraps back to fire
  mage.attacksMade = 19;
  assert.equal(shouldTriggerMagicianSpell(mage), true);
  assert.equal(getNextMagicianSpell(mage), 'fire');

  assert.equal(MAGICIAN_SPELLS.fire.atkMultiplier, 1.5);
  assert.equal(MAGICIAN_SPELLS.fire.burnTurns, 2);
  assert.equal(MAGICIAN_SPELLS.ice.atkMultiplier, 1.0);
  assert.equal(MAGICIAN_SPELLS.ice.iceTurns, 3);
  assert.equal(MAGICIAN_SPELLS.thunder.atkMultiplier, 1.3);
  assert.equal(MAGICIAN_SPELLS.thunder.stunTurns, 1);

  // Burn deals 1 damage/turn for 2 turns
  const burned = { hp: 10, maxHp: 10, burnTurns: 2, iceTurns: 0, stunTurns: 0, dead: false };
  const b1 = processStartOfTurnStatuses(burned);
  assert.equal(b1.burnDamage, 1);
  assert.equal(burned.hp, 9);
  assert.equal(burned.burnTurns, 1);
  assert.equal(b1.incapacitated, false);

  // Ice deals 0.8 damage/turn and incapacitates when roll < 0.35
  const iced = { hp: 10, maxHp: 10, burnTurns: 0, iceTurns: 3, stunTurns: 0, dead: false };
  const i1 = processStartOfTurnStatuses(iced, 0.34);
  assert.equal(i1.iceDamage, 0.8);
  assert.equal(iced.hp, 9.2);
  assert.equal(iced.iceTurns, 2);
  assert.equal(i1.froze, true);
  assert.equal(i1.incapacitated, true);

  const i2 = processStartOfTurnStatuses(iced, 0.35);
  assert.equal(i2.iceDamage, 0.8);
  assert.equal(iced.hp, 8.4);
  assert.equal(i2.froze, false);
  assert.equal(i2.incapacitated, false);

  // Stun incapacitates for 1 turn
  const stunned = { hp: 10, maxHp: 10, burnTurns: 0, iceTurns: 0, stunTurns: 1, dead: false };
  const s1 = processStartOfTurnStatuses(stunned);
  assert.equal(s1.stunned, true);
  assert.equal(s1.incapacitated, true);
  assert.equal(stunned.stunTurns, 0);

  // Fatal burn marks unit dead cleanly
  const dying = { hp: 0.9, maxHp: 10, burnTurns: 1, iceTurns: 2, stunTurns: 0, dead: false };
  const d1 = processStartOfTurnStatuses(dying, 0.1);
  assert.equal(d1.died, true);
  assert.equal(dying.dead, true);
  assert.equal(dying.hp, 0);
});

test('titan_drill_ball has unique rarity, Legend display slot, HP 45, ATK 4.2, and is excluded from RARITY_ORDER', () => {
  const titan = BALL_CATALOG.titan_drill_ball;
  assert.ok(titan);
  assert.equal(titan.name, 'タイタンドリルボール');
  assert.equal(titan.rarity, 'unique');
  assert.equal(titan.displaySlotRarity, 'legend');
  assert.equal(titan.hp, 45);
  assert.equal(titan.atk, 4.2);
  assert.equal(RARITY_ORDER.includes('unique'), false);
  assert.equal(RARITY_STYLES.unique.label, 'ユニーク');
  assert.ok(RARITY_STYLES.unique.cardBg.includes('linear-gradient'));
  assert.ok(titan.svg.includes('<svg'));
});

test('shield_ball and axe_ball are registered as super_rare with exact stats', () => {
  const shield = BALL_CATALOG.shield_ball;
  assert.ok(shield);
  assert.equal(shield.name, '盾ボール');
  assert.equal(shield.rarity, 'super_rare');
  assert.equal(shield.hp, 24);
  assert.equal(shield.atk, 1.5);
  assert.ok(shield.svg.includes('<svg'));

  const axe = BALL_CATALOG.axe_ball;
  assert.ok(axe);
  assert.equal(axe.name, '斧ボール');
  assert.equal(axe.rarity, 'super_rare');
  assert.equal(axe.hp, 21);
  assert.equal(axe.atk, 2.1);
  assert.ok(axe.svg.includes('<svg'));
});

test('legend rarity registers iron_ball, yellow_laser_ball, and frost_ball with exact stats', () => {
  const iron = BALL_CATALOG.iron_ball;
  assert.ok(iron);
  assert.equal(iron.name, '鉄ボール');
  assert.equal(iron.rarity, 'legend');
  assert.equal(iron.hp, 25);
  assert.equal(iron.atk, 3);
  assert.ok(iron.svg.includes('<svg'));

  const yellowLaser = BALL_CATALOG.yellow_laser_ball;
  assert.ok(yellowLaser);
  assert.equal(yellowLaser.name, 'イエローレーザーボール');
  assert.equal(yellowLaser.rarity, 'legend');
  assert.equal(yellowLaser.hp, 23.5);
  assert.equal(yellowLaser.atk, 2.9);
  assert.deepEqual(yellowLaser.attributes, ['貫通']);
  assert.equal(yellowLaser.piercing, true);
  assert.equal(yellowLaser.isPhysical, false);
  assert.ok(yellowLaser.svg.includes('<svg'));

  const frost = BALL_CATALOG.frost_ball;
  assert.ok(frost);
  assert.equal(frost.name, 'フロストボール');
  assert.equal(frost.rarity, 'legend');
  assert.equal(frost.hp, 26);
  assert.equal(frost.atk, 2.2);
  assert.ok(frost.svg.includes('<svg'));

  const legends = getCatalogBallsByRarity('legend').map((b) => b.id).sort();
  assert.deepEqual(legends, [
    'announcer_fanbot_ball',
    'blizzard_ball',
    'clock_ball',
    'dj_ball',
    'fire_ball',
    'frost_ball',
    'glitch_ball',
    'iron_ball',
    'medic_ball',
    'otoshidama_ball',
    'present_elf_ball',
    'purple_laser_ball',
    'santa_ball',
    'titan_sponge_ball',
    'titan_tree_ball',
    'yellow_laser_ball',
  ]);
});

test('medic_ball, titan_tree_ball, and 4 upgraded titan mythic balls have exact stats, SVGs, and VS flags', () => {
  const medic = BALL_CATALOG.medic_ball;
  assert.ok(medic);
  assert.equal(medic.rarity, 'legend');
  assert.equal(medic.hp, 32);
  assert.equal(medic.atk, 1.2);
  assert.equal(Boolean(medic.excludeFromVs), false);
  assert.ok(medic.svg.includes('<svg'));

  const titanTree = BALL_CATALOG.titan_tree_ball;
  assert.ok(titanTree);
  assert.equal(titanTree.name, 'タイタンツリーボール');
  assert.equal(titanTree.rarity, 'legend');
  assert.equal(titanTree.hp, 35);
  assert.equal(titanTree.atk, 2);
  assert.equal(Boolean(titanTree.excludeFromVs), false);
  assert.ok(titanTree.svg.includes('<svg'));

  const expectedMythics = [
    ['upgraded_titan_sponge_ball', 'アップグレードタイタンスポンジボール', 45, 3],
    ['upgraded_titan_rubber_ball', 'アップグレードタイタンゴムボール', 40, 4],
    ['upgraded_titan_plastic_ball', 'アップグレードタイタンプラスチックボール', 46.5, 2.8],
    ['upgraded_titan_medic_ball', 'アップグレードタイタンメディックボール', 45, 2.2],
  ] as const;

  for (const [id, name, hp, atk] of expectedMythics) {
    const ball = BALL_CATALOG[id];
    assert.ok(ball, `missing ${id}`);
    assert.equal(ball.name, name);
    assert.equal(ball.rarity, 'mythic');
    assert.equal(ball.hp, hp);
    assert.equal(ball.atk, atk);
    assert.equal(Boolean(ball.excludeFromVs), false);
    assert.ok(ball.svg.includes('<svg'));
  }
});

test('clone variant helpers separate cloned balls from original catalog entries', () => {
  assert.equal(CLONE_BALL_ID_SUFFIX, '__clone');
  assert.equal(isClonedBallId('sponge_ball'), false);
  assert.equal(isClonedBallId('sponge_ball__clone'), true);
  assert.equal(toClonedBallId('sponge_ball'), 'sponge_ball__clone');
  assert.equal(toClonedBallId('sponge_ball__clone'), 'sponge_ball__clone');
  assert.equal(getBaseBallId('sponge_ball__clone'), 'sponge_ball');
  assert.equal(getBaseBallId('sponge_ball'), 'sponge_ball');

  const clonedSpec = resolveBallSpec('iron_ball__clone', BALL_CATALOG);
  assert.ok(clonedSpec);
  assert.equal(clonedSpec.id, 'iron_ball__clone');
  assert.equal(clonedSpec.baseBallId, 'iron_ball');
  assert.equal(clonedSpec.isCloned, true);
  assert.equal(clonedSpec.name, BALL_CATALOG.iron_ball.name);
  assert.equal(clonedSpec.rarity, 'legend');

  const origSpec = resolveBallSpec('iron_ball', BALL_CATALOG);
  assert.equal(origSpec.id, 'iron_ball');
  assert.equal(origSpec.isCloned, false);
  assert.equal(resolveBallSpec('unknown_ball__clone', BALL_CATALOG), null);
});

test('icicle_ball, blizzard_ball, and christmas_tree_ball (mythic) have exact stats, SVGs, and VS exclusions', () => {
  assert.equal(RARITY_STYLES.mythic.label, 'ミシック');
  assert.equal(RARITY_STYLES.mythic.isMythic, true);
  assert.ok(RARITY_STYLES.mythic.cardBg.includes('#EF4444'));
  assert.equal(RARITY_ORDER.includes('mythic'), false);

  const icicle = BALL_CATALOG.icicle_ball;
  assert.equal(icicle.name, 'ツララボール');
  assert.equal(icicle.rarity, 'super_rare');
  assert.equal(icicle.hp, 19);
  assert.equal(icicle.atk, 3.1);
  assert.equal(icicle.excludeFromVs, true);
  assert.ok(icicle.svg.includes('<svg'));

  const blizzard = BALL_CATALOG.blizzard_ball;
  assert.equal(blizzard.name, 'ブリザードボール');
  assert.equal(blizzard.rarity, 'legend');
  assert.equal(blizzard.hp, 26);
  assert.equal(blizzard.atk, 2.1);
  assert.equal(blizzard.excludeFromVs, true);
  assert.ok(blizzard.svg.includes('<svg'));

  const tree = BALL_CATALOG.christmas_tree_ball;
  assert.equal(tree.name, 'クリスマスツリーボール');
  assert.equal(tree.rarity, 'mythic');
  assert.equal(tree.displaySlotRarity, 'legend');
  assert.equal(tree.hp, 32);
  assert.equal(tree.atk, 3.2);
  assert.equal(tree.excludeFromVs, true);
  assert.ok(tree.svg.includes('<svg'));

  const santa = BALL_CATALOG.santa_ball;
  assert.equal(santa.name, 'サンタボール');
  assert.equal(santa.rarity, 'legend');
  assert.equal(santa.hp, 28);
  assert.equal(santa.atk, 0.6);
  assert.equal(santa.excludeFromVs, true);
  assert.ok(santa.svg.includes('<svg'));

  // All 3 winter balls + snow/present_elf/titan are excluded from VS normal enemy pool
  const vsSuperRares = getVsCatalogBallsByRarity('super_rare').map((b) => b.id);
  const vsLegends = getVsCatalogBallsByRarity('legend').map((b) => b.id);
  assert.equal(vsSuperRares.includes('icicle_ball'), false);
  assert.equal(vsLegends.includes('blizzard_ball'), false);
  assert.equal(vsLegends.includes('present_elf_ball'), false);
  assert.equal(vsLegends.includes('santa_ball'), false);
  assert.deepEqual(getVsCatalogBallsByRarity('mythic'), []);

  // Present box SVGs exist for red, blue, yellow
  for (const color of ['red', 'blue', 'yellow']) {
    assert.ok(PRESENT_BOX_SVGS[color].includes('<svg'));
    assert.equal(getPresentBoxSvg(color), PRESENT_BOX_SVGS[color]);
  }
});

test('present_ball (uncommon) and upgraded_titan_present_ball (mythic) have exact stats and VS exclusions', () => {
  const presentBall = BALL_CATALOG.present_ball;
  assert.ok(presentBall);
  assert.equal(presentBall.name, 'プレゼントボール');
  assert.equal(presentBall.rarity, 'uncommon');
  assert.equal(presentBall.hp, 12);
  assert.equal(presentBall.atk, 1.2);
  assert.equal(presentBall.excludeFromVs, true);
  assert.ok(presentBall.svg.includes('<svg'));

  const titanPresent = BALL_CATALOG.upgraded_titan_present_ball;
  assert.ok(titanPresent);
  assert.equal(titanPresent.name, 'アップグレードタイタンプレゼントボール');
  assert.equal(titanPresent.rarity, 'mythic');
  assert.equal(titanPresent.displaySlotRarity, 'legend');
  assert.equal(titanPresent.hp, 38);
  assert.equal(titanPresent.atk, 3.4);
  assert.equal(titanPresent.excludeFromVs, true);
  assert.ok(titanPresent.svg.includes('<svg'));

  const vsUncommon = getVsCatalogBallsByRarity('uncommon').map((b) => b.id);
  assert.equal(vsUncommon.includes('present_ball'), false);
});

test('Raid entities are removed and dragon_glider_ball triggers 4T cutscene, 1.75x dmg, and 1T stun', () => {
  // All Raid balls & crate must be completely removed
  assert.equal(BALL_CATALOG.christmas_raid_laser_ball, undefined);
  assert.equal(BALL_CATALOG.christmas_mini_raid_boss, undefined);
  assert.equal(BALL_CATALOG.christmas_raid_boss, undefined);
  assert.equal(BALL_CATALOG.titan_raid_ball, undefined);
  assert.equal(BALL_CATALOG.evo_titan_raid_ball, undefined);
  assert.equal(BALL_CATALOG.evo_titan_raid_minion, undefined);
  assert.equal(BALL_CATALOG.raid_sponge_ball, undefined);
  assert.equal(BALL_CATALOG.raid_laser_ball, undefined);
  assert.equal(BALL_CATALOG.raid_magician_ball, undefined);
  assert.equal(CRATE_SPECS.raid_crate, undefined);

  // Dragon Glider Ball catalog specs & VS exclusion
  const dg = BALL_CATALOG.dragon_glider_ball;
  assert.ok(dg);
  assert.equal(dg.name, 'ドラゴングライダーボール');
  assert.equal(dg.rarity, 'super_rare');
  assert.equal(dg.hp, 25);
  assert.equal(dg.atk, 2.8);
  assert.equal(dg.isShopBall, true);
  assert.equal(dg.excludeFromVs, true);
  assert.ok(Array.isArray(dg.attributes) && dg.attributes.includes('SASUKE'));
  assert.equal(isBallAllowedInVs(dg), false);
  assert.equal(getVsCatalogBallsByRarity('super_rare').some((b) => b.id === 'dragon_glider_ball'), false);

  // Combat helper rules: every 4th turn -> 1.75x damage + 1T stun
  assert.equal(DRAGON_GLIDER_INTERVAL, 4);
  assert.equal(DRAGON_GLIDER_DMG_MULT, 1.75);
  assert.equal(DRAGON_GLIDER_STUN_TURNS, 1);
  assert.equal(shouldTriggerDragonGlider({ ballId: 'dragon_glider_ball', turnCounter: 0, dead: false }), false);
  assert.equal(shouldTriggerDragonGlider({ ballId: 'dragon_glider_ball', turnCounter: 1, dead: false }), false);
  assert.equal(shouldTriggerDragonGlider({ ballId: 'dragon_glider_ball', turnCounter: 3, dead: false }), false);
  assert.equal(shouldTriggerDragonGlider({ ballId: 'dragon_glider_ball', turnCounter: 4, dead: false }), true);
  assert.equal(shouldTriggerDragonGlider({ ballId: 'dragon_glider_ball', turnCounter: 8, dead: false }), true);
  assert.equal(shouldTriggerDragonGlider({ ballId: 'dragon_glider_ball', turnCounter: 4, dead: true }), false);

  const victim = { hp: 30, maxHp: 30, stunTurns: 0, dead: false };
  const debuffRes = applyDragonGliderDespairDebuff(victim);
  assert.equal(debuffRes.applied, true);
  assert.equal(victim.stunTurns, 1);
  const statusOutcome = processStartOfTurnStatuses(victim, 0.99, 0.99);
  assert.equal(statusOutcome.stunned, true);
  assert.equal(statusOutcome.incapacitated, true);

  // Party simulation verifies Turn 4 Dragon Glider event, 1.75x damage, and 1T stun skipping enemy attack
  const battle = createPartyBattleState(
    { members: [{ memberId: 'm1', username: 'P1', equippedBalls: ['dragon_glider_ball'] }] },
    BALL_CATALOG,
    'pb_dragon_glider',
    () => 0
  );
  battle.enemyTeam[0].maxHp = 200;
  battle.enemyTeam[0].hp = 200;
  battle.enemyTeam[0].atk = 1;

  for (let i = 1; i <= 3; i += 1) {
    const r = simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.99 });
    assert.equal(r.events.some((e) => e.type === 'attack_hit' && e.isDragonGlider), false);
  }
  const hpBeforeTurn4 = battle.enemyTeam[0].hp;
  const r4 = simulatePartyCombatRound(battle, { typingMultiplier: 1, hadMistake: false, rng: () => 0.99 });
  const dgHit = r4.events.find((e) => e.type === 'attack_hit' && e.isDragonGlider);
  assert.ok(dgHit);
  assert.equal(dgHit.dragonGliderApplied, true);
  assert.equal(roundStat(hpBeforeTurn4 - battle.enemyTeam[0].hp), roundStat(2.8 * 1.75));
  // Enemy stunned on turn 4 so it skipped attacking back
  assert.equal(r4.events.some((e) => e.type === 'attack_hit' && !e.isPlayerAttacker), false);
});

test('glitch_ball is command-only legend (HP 40, ATK 3.5), applies glitch debuff every 3T, and copies enemy on death', () => {
  const glitch = BALL_CATALOG.glitch_ball;
  assert.ok(glitch);
  assert.equal(glitch.name, 'グリッチボール');
  assert.equal(glitch.rarity, 'legend');
  assert.equal(glitch.hp, 40);
  assert.equal(glitch.atk, 3.5);
  assert.equal(glitch.excludeFromVs, true);
  assert.equal(glitch.adminOnly, true);
  assert.equal(glitch.commandOnly, true);
  assert.ok(glitch.svg.includes('<svg'));

  const vsLegends = getVsCatalogBallsByRarity('legend').map((b) => b.id);
  assert.equal(vsLegends.includes('glitch_ball'), false);

  assert.equal(shouldTriggerGlitchAttack({ ballId: 'glitch_ball', turnCounter: 2, dead: false }), false);
  assert.equal(shouldTriggerGlitchAttack({ ballId: 'glitch_ball', turnCounter: 3, dead: false }), true);

  const victim = { hp: 30, maxHp: 30, atk: 4, baseAtk: 4, glitchTurns: 0, dead: false };
  const debuffRes = applyGlitchDebuff(victim);
  assert.equal(debuffRes.applied, true);
  assert.equal(victim.glitchTurns, 2);
  assert.equal(getEffectiveUnitAtk(victim), 3); // -25%
  assert.equal(getEffectiveIncomingDamageMultiplier(victim), 1.25); // +25%
  processStartOfTurnStatuses(victim);
  assert.equal(victim.glitchTurns, 1);
  processStartOfTurnStatuses(victim);
  assert.equal(victim.glitchTurns, 0);
  assert.equal(getEffectiveUnitAtk(victim), 4);
  assert.equal(getEffectiveIncomingDamageMultiplier(victim), 1);

  // On death copies 1 enemy with 10% max HP and 50% ATK
  const copy = createGlitchCopyUnitData(
    { uid: 'g_1', ballId: 'glitch_ball', dead: true },
    [{ uid: 'e_1', ballId: 'sponge_ball', name: 'スポンジボール', maxHp: 50, baseAtk: 4, atk: 4, svg: '<svg/>', dead: false }],
    () => 0
  );
  assert.ok(copy);
  assert.equal(copy.maxHp, 5);
  assert.equal(copy.hp, 5);
  assert.equal(copy.baseAtk, 2);
  assert.equal(copy.atk, 2);
  assert.equal(copy.glitchCopied, true);
});

test('dj_ball is legend (HP 35, ATK 2.8) with 5-turn frontline cycle and 6-turn bench ATK buff', () => {
  const dj = BALL_CATALOG.dj_ball;
  assert.ok(dj);
  assert.equal(dj.name, 'DJボール');
  assert.equal(dj.rarity, 'legend');
  assert.equal(dj.hp, 35);
  assert.equal(dj.atk, 2.8);
  assert.equal(Boolean(dj.excludeFromVs), false);
  assert.ok(dj.svg.includes('<svg'));

  const vsLegends = getVsCatalogBallsByRarity('legend').map((b) => b.id);
  assert.equal(vsLegends.includes('dj_ball'), true);

  assert.equal(DJ_BALL_CYCLE_LEN, 5);
  assert.equal(DJ_BALL_BENCH_INTERVAL, 6);
  assert.equal(getDjBallCyclePhase(0), 0);
  assert.equal(getDjBallCyclePhase(1), 1);
  assert.equal(getDjBallCyclePhase(2), 2);
  assert.equal(getDjBallCyclePhase(3), 3);
  assert.equal(getDjBallCyclePhase(4), 4);
  assert.equal(getDjBallCyclePhase(5), 5);
  assert.equal(getDjBallCyclePhase(6), 1);

  const djUnit: any = { uid: 'dj_1', ballId: 'dj_ball', name: 'DJボール', hp: 35, maxHp: 35, atk: 2.8, baseAtk: 2.8, turnCounter: 0, dead: false };
  const allyNext: any = { uid: 'a_2', ballId: 'sponge_ball', name: 'スポンジボール', hp: 20, maxHp: 20, atk: 4, baseAtk: 4, dead: false };
  const enemy: any = { uid: 'e_1', ballId: 'sponge_ball', name: '敵', hp: 30, maxHp: 30, atk: 4, baseAtk: 4, dead: false };

  // Turn 1: ally damage 1.05x, stacks +0.05 up to 1.25x cap
  djUnit.turnCounter = 1;
  const t1 = applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  assert.equal(t1.phase, 1);
  assert.equal(t1.triggered, true);
  assert.equal(t1.multiplier, 1.05);
  assert.equal(getEffectiveUnitAtk(allyNext), 4.2);

  // Stack 5 more times to verify 1.25x cap
  for (let i = 0; i < 5; i++) {
    djUnit.turnCounter = 1;
    applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  }
  assert.equal(allyNext.djBallDmgBonusPct, 0.25);
  assert.equal(getEffectiveUnitAtk(allyNext), 5); // 4 * 1.25

  // Turn 2: shockwave 75%, stacks -5% down to 50% floor
  djUnit.turnCounter = 2;
  const t2 = applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  assert.equal(t2.phase, 2);
  assert.equal(t2.triggered, true);
  assert.equal(t2.enemyAtkPct, 75);
  assert.equal(getEffectiveUnitAtk(enemy), 3); // 4 * 0.75

  djUnit.turnCounter = 2;
  const t2b = applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  assert.equal(t2b.enemyAtkPct, 70);
  assert.equal(getEffectiveUnitAtk(enemy), 2.8);

  for (let i = 0; i < 6; i++) {
    djUnit.turnCounter = 2;
    applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  }
  assert.equal(enemy.djBallAtkMult, 0.5);
  assert.equal(getEffectiveUnitAtk(enemy), 2); // 4 * 0.5

  // Turn 3: next ally +3% max HP (and current HP)
  djUnit.turnCounter = 3;
  const t3 = applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  assert.equal(t3.phase, 3);
  assert.equal(t3.triggered, true);
  assert.equal(allyNext.maxHp, 20.6);
  assert.equal(allyNext.hp, 20.6);

  // Turns 4 & 5: rest
  djUnit.turnCounter = 4;
  const t4 = applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  assert.equal(t4.phase, 4);
  assert.equal(t4.triggered, false);
  assert.equal(t4.kind, 'rest');

  djUnit.turnCounter = 5;
  const t5 = applyDjBallFrontTurnAbility(djUnit, [djUnit, allyNext], [enemy]);
  assert.equal(t5.phase, 5);
  assert.equal(t5.triggered, false);
  assert.equal(t5.kind, 'rest');

  // Bench buff every 6 turns: front ally gets 1.5x ATK for 2 turns
  const benchDj: any = { uid: 'dj_bench', ballId: 'dj_ball', benchTurnCounter: 5, dead: false };
  const frontAlly: any = { uid: 'front_1', ballId: 'sponge_ball', name: '前衛', hp: 20, maxHp: 20, atk: 4, baseAtk: 4, atkBuffMultiplier: 1, atkBuffTurns: 0, dead: false };
  assert.equal(shouldTriggerDjBallBenchBuff(benchDj), false);
  benchDj.benchTurnCounter = 6;
  assert.equal(shouldTriggerDjBallBenchBuff(benchDj), true);
  const benchRes = applyDjBallBenchBuff(benchDj, [frontAlly, benchDj]);
  assert.equal(benchRes.applied, true);
  assert.equal(benchRes.multiplier, 1.5);
  assert.equal(benchRes.turns, 2);
  assert.equal(frontAlly.atkBuffMultiplier, 1.5);
  assert.equal(frontAlly.atkBuffTurns, 2);
});

test('boss rarity style and elite_sponge_ball / lil_elite_sponge_ball are registered and excluded from VS', () => {
  assert.equal(RARITY_ORDER.includes('boss'), false);
  assert.ok(RARITY_STYLES.boss);
  assert.equal(RARITY_STYLES.boss.label, 'ボス');
  assert.equal(RARITY_STYLES.boss.isBoss, true);
  assert.ok(RARITY_STYLES.boss.cardBg.includes('linear-gradient'));

  const elite = BALL_CATALOG.elite_sponge_ball;
  assert.ok(elite);
  assert.equal(elite.name, 'エリートスポンジボール');
  assert.equal(elite.rarity, 'boss');
  assert.equal(elite.hp, 120);
  assert.equal(elite.atk, 4);
  assert.equal(elite.excludeFromVs, true);
  assert.ok(elite.svg.includes('<svg'));

  const lil = BALL_CATALOG.lil_elite_sponge_ball;
  assert.ok(lil);
  assert.equal(lil.name, 'リル・エリートスポンジボール');
  assert.equal(lil.rarity, 'boss');
  assert.equal(lil.hp, 40);
  assert.equal(lil.atk, 3.5);
  assert.equal(lil.excludeFromVs, true);
  assert.ok(lil.svg.includes('<svg'));
});

test('all ball catalog SVGs avoid duplicate-prone <defs>/url(#) gradients', () => {
  for (const [id, ball] of Object.entries(BALL_CATALOG)) {
    const svg = String(ball.svg || '');
    assert.ok(svg.includes('<svg'), `${id} should have an SVG`);
    assert.equal(svg.includes('<defs'), false, `${id} SVG must not contain <defs>`);
    assert.equal(svg.includes('url(#'), false, `${id} SVG must not contain url(#...)`);
  }
});


