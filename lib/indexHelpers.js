const CLONE_SUFFIX = '__clone';

function stripCloneSuffix(ballId) {
  const raw = String(ballId || '').trim();
  return raw.endsWith(CLONE_SUFFIX) ? raw.slice(0, -CLONE_SUFFIX.length) : raw;
}

export function getSortedIndexRarityKeys(rarityStyles) {
  if (!rarityStyles || typeof rarityStyles !== 'object') return [];
  return Object.entries(rarityStyles)
    .sort((a, b) => (Number(a[1]?.tier) ?? 999) - (Number(b[1]?.tier) ?? 999))
    .map(([key]) => key);
}

export function getOwnedBaseBallIdSet(ownedBalls) {
  const ownedSet = new Set();
  if (!Array.isArray(ownedBalls)) return ownedSet;
  for (const id of ownedBalls) {
    const baseId = stripCloneSuffix(id);
    if (baseId) ownedSet.add(baseId);
  }
  return ownedSet;
}

export function buildIndexSections(ballCatalog, rarityStyles, ownedBalls) {
  const catalog = ballCatalog && typeof ballCatalog === 'object' ? ballCatalog : {};
  const styles = rarityStyles && typeof rarityStyles === 'object' ? rarityStyles : {};
  const ownedBaseSet = getOwnedBaseBallIdSet(ownedBalls);
  const rarityKeys = getSortedIndexRarityKeys(styles);

  const grouped = new Map();
  for (const key of rarityKeys) {
    grouped.set(key, []);
  }

  for (const [id, spec] of Object.entries(catalog)) {
    if (!spec || typeof spec !== 'object') continue;
    const rarity = typeof spec.rarity === 'string' && styles[spec.rarity] ? spec.rarity : 'common';
    if (!grouped.has(rarity)) {
      grouped.set(rarity, []);
    }
    const isOwned = ownedBaseSet.has(id);
    grouped.get(rarity).push({
      id,
      spec,
      rarity,
      rarityLabel: styles[rarity]?.label || rarity,
      isOwned,
    });
  }

  const sections = [];
  let totalCount = 0;
  let ownedCount = 0;

  for (const [rarity, entries] of grouped.entries()) {
    if (entries.length === 0) continue;
    const sectionOwnedCount = entries.filter((e) => e.isOwned).length;
    totalCount += entries.length;
    ownedCount += sectionOwnedCount;
    sections.push({
      rarity,
      label: styles[rarity]?.label || rarity,
      cardBg: styles[rarity]?.cardBg || '#DDE2E7',
      tier: Number(styles[rarity]?.tier) ?? 999,
      entries,
      ownedCount: sectionOwnedCount,
      totalCount: entries.length,
    });
  }

  const completionPct = totalCount > 0 ? Math.round((ownedCount / totalCount) * 100) : 0;

  return {
    sections,
    totalCount,
    ownedCount,
    completionPct,
  };
}

export function filterIndexSections(sections, filterRarity = 'all') {
  if (!Array.isArray(sections)) return [];
  if (!filterRarity || filterRarity === 'all') return sections;
  return sections.filter((section) => section.rarity === filterRarity);
}
