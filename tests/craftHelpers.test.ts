import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CRAFT_CATEGORIES,
  CRAFT_RECIPES,
  SPONGE_FRAGMENT_BASE_DROP_CHANCE,
  SPONGE_FRAGMENT_ID,
  SPONGE_FRAGMENT_SPIRIT_DROP_CHANCE,
  SPONGE_SPIRIT_ID,
  canCraftRecipe,
  filterCraftRecipesByCategory,
  getSpongeFragmentDropChance,
  grantMaterials,
  hasSpongeSpiritItem,
  isSpongeFamilyBall,
  normalizeCraftItems,
  normalizeMaterials,
  performCraftRecipe,
  rollVsEnemyMaterialDrops,
} from '../lib/craftHelpers.js';

function seqRng(values) {
  let idx = 0;
  return () => {
    const val = values[Math.min(idx, values.length - 1)];
    idx += 1;
    return val;
  };
}

test('isSpongeFamilyBall detects all sponge variants and ignores clones suffix', () => {
  assert.equal(isSpongeFamilyBall('sponge_ball'), true);
  assert.equal(isSpongeFamilyBall('sponge_ball__clone'), true);
  assert.equal(isSpongeFamilyBall('titan_sponge_ball'), true);
  assert.equal(isSpongeFamilyBall('upgraded_titan_sponge_ball'), true);
  assert.equal(isSpongeFamilyBall('snow_sponge_ball'), true);
  assert.equal(isSpongeFamilyBall('elite_sponge_ball'), true);
  assert.equal(isSpongeFamilyBall('lil_elite_sponge_ball'), true);
  assert.equal(isSpongeFamilyBall('rubber_ball'), false);
  assert.equal(isSpongeFamilyBall('medic_ball'), false);
});

test('rollVsEnemyMaterialDrops drops 1-3 sponge fragments at 50% normally and 100% with sponge_spirit', () => {
  const nonSponge = rollVsEnemyMaterialDrops({}, 'rubber_ball', { rng: () => 0 });
  assert.equal(nonSponge.dropped, false);
  assert.equal(nonSponge.amount, 0);

  assert.equal(getSpongeFragmentDropChance({}), SPONGE_FRAGMENT_BASE_DROP_CHANCE);
  assert.equal(hasSpongeSpiritItem({}), false);

  const missed = rollVsEnemyMaterialDrops({}, 'sponge_ball', { rng: seqRng([0.5, 0.2]) });
  assert.equal(missed.dropped, false);
  assert.equal(missed.chance, 0.5);

  const hitMin = rollVsEnemyMaterialDrops({}, 'sponge_ball', { rng: seqRng([0.49, 0.0]) });
  assert.equal(hitMin.dropped, true);
  assert.equal(hitMin.materialId, SPONGE_FRAGMENT_ID);
  assert.equal(hitMin.amount, 1);

  const hitMax = rollVsEnemyMaterialDrops({}, 'titan_sponge_ball', { rng: seqRng([0.1, 0.99]) });
  assert.equal(hitMax.dropped, true);
  assert.equal(hitMax.amount, 3);

  const withSpiritProfile = { craftItems: { [SPONGE_SPIRIT_ID]: 1 } };
  assert.equal(hasSpongeSpiritItem(withSpiritProfile), true);
  assert.equal(getSpongeFragmentDropChance(withSpiritProfile), SPONGE_FRAGMENT_SPIRIT_DROP_CHANCE);

  const guaranteed = rollVsEnemyMaterialDrops(withSpiritProfile, 'upgraded_titan_sponge_ball', {
    rng: seqRng([0.99, 0.4]),
  });
  assert.equal(guaranteed.dropped, true);
  assert.equal(guaranteed.chance, 1.0);
  assert.equal(guaranteed.spiritBoosted, true);
  assert.equal(guaranteed.amount, 2);
});

test('performCraftRecipe validates fragments, deducts 10 sponge fragments, and blocks duplicates', () => {
  const notEnough = canCraftRecipe({ materials: { [SPONGE_FRAGMENT_ID]: 9 } }, SPONGE_SPIRIT_ID);
  assert.equal(notEnough.canCraft, false);
  assert.equal(notEnough.reason, 'insufficient_materials');
  assert.equal(notEnough.missing[SPONGE_FRAGMENT_ID], 1);

  const failedCraft = performCraftRecipe({ materials: { [SPONGE_FRAGMENT_ID]: 9 } }, SPONGE_SPIRIT_ID);
  assert.equal(failedCraft.ok, false);

  const exactCraft = performCraftRecipe(
    {
      materials: { [SPONGE_FRAGMENT_ID]: 13 },
      craftItems: {},
      ownedBalls: ['sponge_ball'],
      ballCounts: { sponge_ball: 1 },
      ballLevels: { sponge_ball: 1 },
    },
    SPONGE_SPIRIT_ID
  );
  assert.equal(exactCraft.ok, true);
  assert.equal(exactCraft.materials[SPONGE_FRAGMENT_ID], 3);
  assert.equal(exactCraft.craftItems[SPONGE_SPIRIT_ID], 1);
  assert.equal(hasSpongeSpiritItem(exactCraft.nextProfile), true);

  const duplicateCheck = canCraftRecipe(exactCraft.nextProfile, SPONGE_SPIRIT_ID);
  assert.equal(duplicateCheck.canCraft, false);
  assert.equal(duplicateCheck.alreadyOwned, true);
  assert.equal(duplicateCheck.reason, 'already_owned');
});

test('craft catalog categories and material helpers normalize safely', () => {
  assert.deepEqual(
    CRAFT_CATEGORIES.map((c) => c.id),
    ['all', 'item', 'ball', 'crate']
  );
  assert.equal(CRAFT_RECIPES.length, 1);
  assert.equal(filterCraftRecipesByCategory('all').length, 1);
  assert.equal(filterCraftRecipesByCategory('item').length, 1);
  assert.equal(filterCraftRecipesByCategory('ball').length, 0);
  assert.equal(filterCraftRecipesByCategory('crate').length, 0);

  const mats = normalizeMaterials({ [SPONGE_FRAGMENT_ID]: -5 });
  assert.equal(mats[SPONGE_FRAGMENT_ID], 0);
  const granted = grantMaterials({ materials: mats }, SPONGE_FRAGMENT_ID, 3);
  assert.equal(granted.totalCount, 3);

  const items = normalizeCraftItems({ [SPONGE_SPIRIT_ID]: 9 });
  assert.equal(items[SPONGE_SPIRIT_ID], 1);
});
