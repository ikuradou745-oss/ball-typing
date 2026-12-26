import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRASSLAND_COINS_PER_STAGE,
  GRASSLAND_TOTAL_STAGES,
  STORY_GRASSLAND_STAGES,
  canPlayStoryStage,
  expandStoryStageEnemies,
  getStoryStageRewardCoins,
  getStoryStageSpec,
  getStoryStageStatus,
  markStoryStageCleared,
  normalizeClearedStoryStages,
  resolveStoryChapterClickAction,
} from '../lib/storyHelpers.js';

test('Grassland Map exposes 15 stages with stages 1-5 playable and 6-15 coming soon', () => {
  assert.equal(GRASSLAND_TOTAL_STAGES, 15);
  assert.equal(GRASSLAND_COINS_PER_STAGE, 1000);
  assert.equal(STORY_GRASSLAND_STAGES.length, 15);

  for (let i = 1; i <= 5; i += 1) {
    const spec = getStoryStageSpec(i);
    assert.ok(spec);
    assert.equal(spec.available, true);
    assert.equal(spec.rewardCoins, i * 1000);
    assert.equal(getStoryStageRewardCoins(i), i * 1000);
  }
  assert.equal(getStoryStageSpec(5)?.isMiniBoss, true);

  for (let i = 6; i <= 15; i += 1) {
    const spec = getStoryStageSpec(i);
    assert.ok(spec);
    assert.equal(spec.available, false);
    assert.equal(spec.rewardCoins, i * 1000);
  }

  assert.equal(resolveStoryChapterClickAction('chapter_1', []).action, 'open_map');
});

test('Grassland stages 1-5 expand to the exact requested enemies and levels', () => {
  const s1 = expandStoryStageEnemies(1);
  assert.equal(s1.length, 4);
  assert.ok(s1.every((e) => e.ballId === 'sponge_ball' && e.level === 1));

  const s2 = expandStoryStageEnemies(2);
  assert.equal(s2.length, 8);
  assert.ok(s2.every((e) => e.ballId === 'sponge_ball' && e.level === 1));

  const s3 = expandStoryStageEnemies(3);
  assert.equal(s3.length, 4);
  assert.ok(s3.every((e) => e.ballId === 'sponge_ball' && e.level === 25));

  const s4 = expandStoryStageEnemies(4);
  assert.equal(s4.length, 6);
  assert.ok(s4.every((e) => e.ballId === 'sponge_ball' && e.level === 25));

  const s5 = expandStoryStageEnemies(5);
  assert.equal(s5.length, 2);
  assert.ok(s5.every((e) => e.ballId === 'titan_sponge_ball' && e.level === 15));

  assert.deepEqual(expandStoryStageEnemies(6), []);
});

test('Story stages unlock sequentially and cannot be replayed after clearing', () => {
  assert.deepEqual(normalizeClearedStoryStages([3, 1, 1, 99, 'bad', 0]), [1, 3]);

  assert.equal(getStoryStageStatus(1, []), 'available');
  assert.equal(getStoryStageStatus(2, []), 'locked');
  assert.equal(getStoryStageStatus(6, []), 'coming_soon');
  assert.equal(canPlayStoryStage(1, []), true);
  assert.equal(canPlayStoryStage(2, []), false);

  const after1 = markStoryStageCleared([], 1);
  assert.deepEqual(after1, [1]);
  assert.equal(getStoryStageStatus(1, after1), 'cleared');
  assert.equal(canPlayStoryStage(1, after1), false);
  assert.equal(getStoryStageStatus(2, after1), 'available');
  assert.equal(canPlayStoryStage(2, after1), true);

  // Clearing coming_soon stage is ignored
  assert.deepEqual(markStoryStageCleared(after1, 6), [1]);
});
