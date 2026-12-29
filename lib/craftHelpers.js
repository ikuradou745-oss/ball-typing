export const SPONGE_FRAGMENT_ID = 'sponge_fragment';
export const SPONGE_SPIRIT_ID = 'sponge_spirit';

export const SPONGE_FRAGMENT_BASE_DROP_CHANCE = 0.5;
export const SPONGE_FRAGMENT_SPIRIT_DROP_CHANCE = 1.0;
export const SPONGE_FRAGMENT_MIN_DROP = 1;
export const SPONGE_FRAGMENT_MAX_DROP = 3;

export const SPONGE_FAMILY_BALL_IDS = Object.freeze([
  'sponge_ball',
  'titan_sponge_ball',
  'upgraded_titan_sponge_ball',
  'snow_sponge_ball',
  'elite_sponge_ball',
  'lil_elite_sponge_ball',
]);

const SPONGE_FAMILY_SET = new Set(SPONGE_FAMILY_BALL_IDS);

export const MATERIAL_CATALOG = Object.freeze({
  [SPONGE_FRAGMENT_ID]: Object.freeze({
    id: SPONGE_FRAGMENT_ID,
    name: 'スポンジのかけら',
    shortName: 'スポンジ片',
    description: 'スポンジ系のボールを倒すとドロップするふかふかした素材。クラフトに使う。',
    sourceSummary: '対戦モードのスポンジ系ボール（スポンジ / タイタンスポンジ / アップグレードタイタンスポンジ）',
    dropMin: SPONGE_FRAGMENT_MIN_DROP,
    dropMax: SPONGE_FRAGMENT_MAX_DROP,
    baseChance: SPONGE_FRAGMENT_BASE_DROP_CHANCE,
    spiritBoostChance: SPONGE_FRAGMENT_SPIRIT_DROP_CHANCE,
  }),
});

export const MATERIAL_LIST = Object.freeze(Object.values(MATERIAL_CATALOG));

export const CRAFT_ITEMS = Object.freeze({
  [SPONGE_SPIRIT_ID]: Object.freeze({
    id: SPONGE_SPIRIT_ID,
    name: 'スポンジの精霊',
    category: 'item',
    badge: 'アイテム',
    effectSummary: 'スポンジのかけらドロップ率 50% → 100%',
    description:
      '所持しているだけで効果発動！対戦モードでスポンジ系のボールを倒したとき、50%ではなく100%で「スポンジのかけら」がドロップするようになる。',
    maxOwned: 1,
  }),
});

export const CRAFT_ITEM_LIST = Object.freeze(Object.values(CRAFT_ITEMS));

export const CRAFT_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'all', label: 'すべて' }),
  Object.freeze({ id: 'item', label: 'アイテム' }),
  Object.freeze({ id: 'ball', label: 'ボール' }),
  Object.freeze({ id: 'crate', label: 'クレート' }),
]);

export const CRAFT_RECIPES = Object.freeze([
  Object.freeze({
    id: SPONGE_SPIRIT_ID,
    outputType: 'item',
    outputId: SPONGE_SPIRIT_ID,
    outputAmount: 1,
    category: 'item',
    categoryLabel: 'アイテム',
    name: 'スポンジの精霊',
    badge: 'パッシブ効果',
    effectSummary: 'スポンジ系の「スポンジのかけら」ドロップ率 50% → 100%',
    description:
      'スポンジのかけらを10個集めて生み出す精霊。所持すると対戦モードでスポンジ系のボールを倒したときの「スポンジのかけら」ドロップ率が50%から100%になる！',
    ingredients: Object.freeze({
      [SPONGE_FRAGMENT_ID]: 10,
    }),
    maxOwned: 1,
  }),
]);

export function stripCloneSuffix(ballId) {
  const raw = String(ballId || '').trim();
  return raw.endsWith('__clone') ? raw.slice(0, -'__clone'.length) : raw;
}

export function isSpongeFamilyBall(ballId) {
  const baseId = stripCloneSuffix(ballId);
  return SPONGE_FAMILY_SET.has(baseId);
}

export function normalizeMaterials(rawMaterials) {
  const normalized = {};
  for (const mat of MATERIAL_LIST) {
    normalized[mat.id] = 0;
  }
  if (!rawMaterials || typeof rawMaterials !== 'object') {
    return normalized;
  }
  for (const mat of MATERIAL_LIST) {
    const val = Math.floor(Number(rawMaterials[mat.id]) || 0);
    normalized[mat.id] = Math.max(0, Math.min(999999, val));
  }
  return normalized;
}

export function normalizeCraftItems(rawCraftItems) {
  const normalized = {};
  for (const item of CRAFT_ITEM_LIST) {
    normalized[item.id] = 0;
  }
  if (!rawCraftItems || typeof rawCraftItems !== 'object') {
    return normalized;
  }
  for (const item of CRAFT_ITEM_LIST) {
    const rawVal = Math.floor(Number(rawCraftItems[item.id]) || 0);
    const clamped = Math.max(0, rawVal);
    normalized[item.id] = item.maxOwned ? Math.min(item.maxOwned, clamped) : clamped;
  }
  return normalized;
}

export function getMaterialCount(profileState, materialId = SPONGE_FRAGMENT_ID) {
  const materials = normalizeMaterials(profileState?.materials);
  return materials[materialId] || 0;
}

export function hasSpongeSpiritItem(profileState) {
  const craftItems = normalizeCraftItems(profileState?.craftItems);
  return (craftItems[SPONGE_SPIRIT_ID] || 0) >= 1;
}

export function getSpongeFragmentDropChance(profileState) {
  return hasSpongeSpiritItem(profileState)
    ? SPONGE_FRAGMENT_SPIRIT_DROP_CHANCE
    : SPONGE_FRAGMENT_BASE_DROP_CHANCE;
}

export function rollVsEnemyMaterialDrops(profileState, enemyBallId, { rng = Math.random } = {}) {
  if (!isSpongeFamilyBall(enemyBallId)) {
    return {
      dropped: false,
      materialId: null,
      amount: 0,
      chance: 0,
      spiritBoosted: false,
    };
  }
  const spiritBoosted = hasSpongeSpiritItem(profileState);
  const chance = spiritBoosted
    ? SPONGE_FRAGMENT_SPIRIT_DROP_CHANCE
    : SPONGE_FRAGMENT_BASE_DROP_CHANCE;
  const roll = typeof rng === 'function' ? rng() : Math.random();
  if (!(roll < chance)) {
    return {
      dropped: false,
      materialId: SPONGE_FRAGMENT_ID,
      amount: 0,
      chance,
      spiritBoosted,
    };
  }
  const countRoll = typeof rng === 'function' ? rng() : Math.random();
  const span = SPONGE_FRAGMENT_MAX_DROP - SPONGE_FRAGMENT_MIN_DROP + 1;
  const amount = Math.min(
    SPONGE_FRAGMENT_MAX_DROP,
    SPONGE_FRAGMENT_MIN_DROP + Math.floor(Math.max(0, Math.min(0.999999, countRoll)) * span)
  );
  return {
    dropped: true,
    materialId: SPONGE_FRAGMENT_ID,
    materialName: MATERIAL_CATALOG[SPONGE_FRAGMENT_ID].name,
    amount,
    chance,
    spiritBoosted,
  };
}

export function grantMaterials(profileState, materialId, amount) {
  const addQty = Math.max(0, Math.floor(Number(amount) || 0));
  const nextMaterials = normalizeMaterials(profileState?.materials);
  if (addQty > 0 && MATERIAL_CATALOG[materialId]) {
    nextMaterials[materialId] = Math.min(999999, (nextMaterials[materialId] || 0) + addQty);
  }
  return {
    materials: nextMaterials,
    totalCount: nextMaterials[materialId] || 0,
  };
}

export function filterCraftRecipesByCategory(category = 'all') {
  if (!category || category === 'all') {
    return [...CRAFT_RECIPES];
  }
  return CRAFT_RECIPES.filter((recipe) => recipe.category === category);
}

export function getCraftRecipeById(recipeId) {
  return CRAFT_RECIPES.find((r) => r.id === recipeId) || null;
}

export function canCraftRecipe(profileState, recipeId) {
  const recipe = getCraftRecipeById(recipeId);
  if (!recipe) {
    return {
      canCraft: false,
      reason: 'unknown_recipe',
      alreadyOwned: false,
      missing: {},
      message: '不明なレシピです。',
    };
  }
  const materials = normalizeMaterials(profileState?.materials);
  const craftItems = normalizeCraftItems(profileState?.craftItems);

  if (recipe.outputType === 'item' && recipe.maxOwned) {
    const ownedQty = craftItems[recipe.outputId] || 0;
    if (ownedQty >= recipe.maxOwned) {
      return {
        canCraft: false,
        reason: 'already_owned',
        alreadyOwned: true,
        missing: {},
        message: `「${recipe.name}」はすでに所持しています。`,
      };
    }
  }

  const missing = {};
  let missingTotal = 0;
  for (const [matId, needed] of Object.entries(recipe.ingredients || {})) {
    const have = materials[matId] || 0;
    if (have < needed) {
      const diff = needed - have;
      missing[matId] = diff;
      missingTotal += diff;
    }
  }

  if (missingTotal > 0) {
    const firstMissingId = Object.keys(missing)[0];
    const matName = MATERIAL_CATALOG[firstMissingId]?.name || firstMissingId;
    return {
      canCraft: false,
      reason: 'insufficient_materials',
      alreadyOwned: false,
      missing,
      message: `素材が足りません（${matName} あと${missing[firstMissingId]}個）。`,
    };
  }

  return {
    canCraft: true,
    reason: 'ok',
    alreadyOwned: false,
    missing: {},
    message: 'クラフト可能です。',
  };
}

export function performCraftRecipe(profileState, recipeId) {
  const recipe = getCraftRecipeById(recipeId);
  const check = canCraftRecipe(profileState, recipeId);
  if (!check.canCraft || !recipe) {
    return {
      ok: false,
      reason: check.reason,
      message: check.message,
    };
  }

  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const nextMaterials = normalizeMaterials(baseProfile.materials);
  const nextCraftItems = normalizeCraftItems(baseProfile.craftItems);
  let nextOwnedBalls = Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [];
  const nextBallCounts = { ...(baseProfile.ballCounts || {}) };
  const nextBallLevels = { ...(baseProfile.ballLevels || {}) };
  const nextCrates = { ...(baseProfile.crates || {}) };

  for (const [matId, cost] of Object.entries(recipe.ingredients || {})) {
    nextMaterials[matId] = Math.max(0, (nextMaterials[matId] || 0) - cost);
  }

  if (recipe.outputType === 'item') {
    const cur = nextCraftItems[recipe.outputId] || 0;
    const sum = cur + (recipe.outputAmount || 1);
    nextCraftItems[recipe.outputId] = recipe.maxOwned ? Math.min(recipe.maxOwned, sum) : sum;
  } else if (recipe.outputType === 'ball') {
    if (!nextOwnedBalls.includes(recipe.outputId)) {
      nextOwnedBalls.push(recipe.outputId);
    }
    nextBallCounts[recipe.outputId] = Math.max(0, Math.floor(Number(nextBallCounts[recipe.outputId]) || 0)) + (recipe.outputAmount || 1);
    if (!(Number(nextBallLevels[recipe.outputId]) >= 1)) {
      nextBallLevels[recipe.outputId] = 1;
    }
  } else if (recipe.outputType === 'crate') {
    nextCrates[recipe.outputId] = Math.max(0, Math.floor(Number(nextCrates[recipe.outputId]) || 0)) + (recipe.outputAmount || 1);
  }

  const nextProfile = {
    ...baseProfile,
    materials: nextMaterials,
    craftItems: nextCraftItems,
    ownedBalls: nextOwnedBalls,
    ballCounts: nextBallCounts,
    ballLevels: nextBallLevels,
    crates: nextCrates,
  };

  return {
    ok: true,
    recipe,
    materials: nextMaterials,
    craftItems: nextCraftItems,
    nextProfile,
    message: `「${recipe.name}」をクラフトしました！`,
  };
}
