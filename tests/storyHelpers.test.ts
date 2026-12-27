import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRASSLAND_AVAILABLE_STAGES,
  GRASSLAND_COINS_PER_STAGE,
  GRASSLAND_TOTAL_STAGES,
  STORY_CH1_HARD_REWARD_BALL_ID,
  STORY_GRASSLAND_STAGES,
  STORY_HARD_ATK_MULT,
  STORY_HARD_HP_MULT,
  canPlayStoryStage,
  expandStoryStageEnemies,
  getNextPlayableStoryStage,
  getStoryStageBattleTheme,
  getStoryStageRewardCoins,
  getStoryStageSpec,
  getStoryStageStatus,
  isStoryChapter2Unlocked,
  isStoryHardModeUnlocked,
  markStoryStageCleared,
  normalizeClearedStoryStages,
  resolveStoryChapterClickAction,
} from '../lib/storyHelpers.js';

test('Grassland Map exposes all 15 playable stages with exact rewards and boss markers', () => {
  assert.equal(GRASSLAND_TOTAL_STAGES, 15);
  assert.equal(GRASSLAND_AVAILABLE_STAGES, 15);
  assert.equal(GRASSLAND_COINS_PER_STAGE, 1000);
  assert.equal(STORY_GRASSLAND_STAGES.length, 15);
  assert.equal(STORY_HARD_HP_MULT, 1.5);
  assert.equal(STORY_HARD_ATK_MULT, 1.25);
  assert.equal(STORY_CH1_HARD_REWARD_BALL_ID, 'lil_elite_sponge_ball');

  for (let i = 1; i <= 15; i += 1) {
    const spec = getStoryStageSpec(i);
    assert.ok(spec);
    assert.equal(spec.available, true);
    assert.equal(spec.rewardCoins, i * 1000);
    assert.equal(getStoryStageRewardCoins(i), i * 1000);
  }
  assert.equal(getStoryStageSpec(5)?.isMiniBoss, true);
  assert.equal(getStoryStageSpec(10)?.isMiniBoss, true);
  assert.equal(getStoryStageSpec(15)?.isBoss, true);

  for (let i = 1; i <= 10; i += 1) {
    assert.equal(getStoryStageBattleTheme(i, 'normal'), 'normal');
    assert.equal(getStoryStageBattleTheme(i, 'hard'), 'hard_war');
  }
  for (let i = 11; i <= 15; i += 1) {
    assert.equal(getStoryStageBattleTheme(i, 'normal'), 'war');
    assert.equal(getStoryStageBattleTheme(i, 'hard'), 'hard_war');
  }

  assert.equal(resolveStoryChapterClickAction('chapter_1', []).action, 'open_map');
});

test('Grassland stages 1-15 expand to the exact requested enemies and levels', () => {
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

  const s6 = expandStoryStageEnemies(6);
  assert.equal(s6.length, 8);
  assert.equal(s6.filter((e) => e.ballId === 'grass_ball' && e.level === 1).length, 4);
  assert.equal(s6.filter((e) => e.ballId === 'stone_ball' && e.level === 1).length, 4);

  const s7 = expandStoryStageEnemies(7);
  assert.equal(s7.length, 8);
  assert.ok(s7.every((e) => e.ballId === 'wood_ball' && e.level === 1));

  const s8 = expandStoryStageEnemies(8);
  assert.equal(s8.length, 6);
  assert.equal(s8.filter((e) => e.ballId === 'grass_ball' && e.level === 25).length, 2);
  assert.equal(s8.filter((e) => e.ballId === 'stone_ball' && e.level === 25).length, 2);
  assert.equal(s8.filter((e) => e.ballId === 'wood_ball' && e.level === 25).length, 2);

  const s9 = expandStoryStageEnemies(9);
  assert.equal(s9.length, 6);
  assert.ok(s9.every((e) => e.ballId === 'tree_ball' && e.level === 1));

  const s10 = expandStoryStageEnemies(10);
  assert.equal(s10.length, 2);
  assert.ok(s10.every((e) => e.ballId === 'titan_tree_ball' && e.level === 25));

  const s11 = expandStoryStageEnemies(11);
  assert.equal(s11.length, 6);
  assert.equal(s11.filter((e) => e.ballId === 'sword_ball' && e.level === 15).length, 4);
  assert.equal(s11.filter((e) => e.ballId === 'shield_ball' && e.level === 15).length, 2);

  const s12 = expandStoryStageEnemies(12);
  assert.equal(s12.length, 6);
  assert.ok(s12.every((e) => e.ballId === 'magician_ball' && e.level === 15));

  const s13 = expandStoryStageEnemies(13);
  assert.equal(s13.length, 6);
  assert.equal(s13.filter((e) => e.ballId === 'iron_ball' && e.level === 15).length, 4);
  assert.equal(s13.filter((e) => e.ballId === 'spear_ball' && e.level === 25).length, 2);

  const s14 = expandStoryStageEnemies(14);
  assert.equal(s14.length, 5);
  assert.equal(s14.filter((e) => e.ballId === 'sponge_ball' && e.level === 100).length, 4);
  assert.equal(s14.filter((e) => e.ballId === 'dj_ball' && e.level === 15).length, 1);

  const s15 = expandStoryStageEnemies(15);
  assert.equal(s15.length, 1);
  assert.equal(s15[0].ballId, 'elite_sponge_ball');
  assert.equal(s15[0].level, 1);
});

test('Story stages unlock sequentially, unlock Hard Mode & Chapter 2 at stage 15, and resolve Next stage', () => {
  assert.deepEqual(normalizeClearedStoryStages([3, 1, 1, 99, 'bad', 0]), [1, 3]);

  assert.equal(getStoryStageStatus(1, []), 'available');
  assert.equal(getStoryStageStatus(2, []), 'locked');
  assert.equal(getStoryStageStatus(11, []), 'locked');
  assert.equal(canPlayStoryStage(1, []), true);
  assert.equal(canPlayStoryStage(2, []), false);
  assert.equal(isStoryHardModeUnlocked([]), false);
  assert.equal(isStoryChapter2Unlocked([]), false);

  const after1 = markStoryStageCleared([], 1);
  assert.deepEqual(after1, [1]);
  assert.equal(getStoryStageStatus(1, after1), 'cleared');
  assert.equal(canPlayStoryStage(1, after1), false);
  assert.equal(getStoryStageStatus(2, after1), 'available');
  assert.equal(canPlayStoryStage(2, after1), true);
  assert.equal(getNextPlayableStoryStage(1, after1), 2);

  const through10 = Array.from({ length: 10 }, (_, idx) => idx + 1);
  assert.equal(getStoryStageStatus(11, through10), 'available');
  assert.equal(canPlayStoryStage(11, through10), true);
  assert.equal(isStoryHardModeUnlocked(through10), false);
  assert.equal(isStoryChapter2Unlocked(through10), false);

  const through15 = Array.from({ length: 15 }, (_, idx) => idx + 1);
  assert.equal(isStoryHardModeUnlocked(through15), true);
  assert.equal(isStoryChapter2Unlocked(through15), true);
  assert.equal(getNextPlayableStoryStage(15, through15), null);
});
