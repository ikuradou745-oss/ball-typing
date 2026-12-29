import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL_CATALOG, RARITY_STYLES } from '../assets/ballImages.js';
import {
  buildIndexSections,
  filterIndexSections,
  getOwnedBaseBallIdSet,
  getSortedIndexRarityKeys,
} from '../lib/indexHelpers.js';

test('getSortedIndexRarityKeys returns rarities in ascending tier order', () => {
  const keys = getSortedIndexRarityKeys(RARITY_STYLES);
  assert.equal(keys[0], 'common');
  assert.equal(keys[1], 'uncommon');
  assert.equal(keys[2], 'rare');
  assert.equal(keys[3], 'super_rare');
  assert.equal(keys[4], 'legend');
  assert.equal(keys[keys.length - 1], 'boss');
  for (let i = 1; i < keys.length; i++) {
    assert.ok(RARITY_STYLES[keys[i]].tier >= RARITY_STYLES[keys[i - 1]].tier);
  }
});

test('getOwnedBaseBallIdSet strips clone suffix and deduplicates', () => {
  const set = getOwnedBaseBallIdSet(['sponge_ball', 'sponge_ball__clone', 'dj_ball__clone', '']);
  assert.equal(set.size, 2);
  assert.equal(set.has('sponge_ball'), true);
  assert.equal(set.has('dj_ball'), true);
  assert.equal(set.has('rubber_ball'), false);
});

test('buildIndexSections groups all catalog balls by rarity order and tracks ownership', () => {
  const res = buildIndexSections(BALL_CATALOG, RARITY_STYLES, ['sponge_ball', 'dj_ball__clone']);
  const catalogCount = Object.keys(BALL_CATALOG).length;
  assert.equal(res.totalCount, catalogCount);
  assert.equal(res.ownedCount, 2);
  assert.ok(res.sections.length >= 8);
  assert.equal(res.sections[0].rarity, 'common');
  assert.equal(res.sections[res.sections.length - 1].rarity, 'boss');

  // Empty rarities like godly should be omitted
  assert.equal(res.sections.some((s) => s.entries.length === 0), false);

  const common = res.sections.find((s) => s.rarity === 'common');
  assert.ok(common);
  const sponge = common.entries.find((e) => e.id === 'sponge_ball');
  const rubber = common.entries.find((e) => e.id === 'rubber_ball');
  assert.equal(sponge?.isOwned, true);
  assert.equal(rubber?.isOwned, false);

  const legend = res.sections.find((s) => s.rarity === 'legend');
  assert.ok(legend);
  const dj = legend.entries.find((e) => e.id === 'dj_ball');
  assert.equal(dj?.isOwned, true);

  assert.equal(res.completionPct, Math.round((2 / catalogCount) * 100));
});

test('filterIndexSections returns all or only selected rarity', () => {
  const { sections } = buildIndexSections(BALL_CATALOG, RARITY_STYLES, ['sponge_ball']);
  assert.equal(filterIndexSections(sections, 'all').length, sections.length);
  const mythicOnly = filterIndexSections(sections, 'mythic');
  assert.equal(mythicOnly.length, 1);
  assert.equal(mythicOnly[0].rarity, 'mythic');
  assert.equal(filterIndexSections(sections, 'nonexistent').length, 0);
});
