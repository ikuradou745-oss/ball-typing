import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAPTER_1_SCENES,
  STORY_CHAPTERS,
  getStoryArchiveEntries,
  getStoryChapterById,
  getStoryScenesForChapter,
  hasWatchedStoryChapter,
  markStoryChapterWatched,
  normalizeWatchedStoryChapters,
  resolveStoryChapterClickAction,
} from '../lib/storyHelpers.js';

test('STORY_CHAPTERS exposes Chapters 1-4 with Chapter 1 available and Chapters 2-4 coming soon', () => {
  assert.equal(STORY_CHAPTERS.length, 4);
  assert.deepEqual(
    STORY_CHAPTERS.map((c) => [c.id, c.status]),
    [
      ['chapter_1', 'available'],
      ['chapter_2', 'coming_soon'],
      ['chapter_3', 'coming_soon'],
      ['chapter_4', 'coming_soon'],
    ]
  );
  assert.equal(getStoryChapterById('chapter_1')?.title, 'チャプター1');
  assert.equal(getStoryChapterById('unknown'), null);
});

test('CHAPTER_1_SCENES progresses from peaceful town and playing to enemy invasion, Sponge Ball battle, and preparation ending', () => {
  const scenes = getStoryScenesForChapter('chapter_1');
  assert.equal(scenes.length, CHAPTER_1_SCENES.length);
  assert.deepEqual(
    scenes.map((s) => s.phase),
    ['peace_town', 'playing_together', 'enemy_invasion', 'sponge_battle', 'to_be_continued']
  );
  assert.ok(scenes[0].cast.includes('sponge_ball'));
  assert.ok(scenes[2].cast.includes('rival_ball'));
  assert.ok(scenes[3].cast.includes('sponge_ball'));
  assert.ok(scenes[3].cast.includes('rival_ball'));
  assert.equal(scenes[4].durationMs, 0);
  assert.deepEqual(getStoryScenesForChapter('chapter_2'), []);
});

test('watched chapter state normalizes cleanly and drives first-click play vs repeat-click preparation prompt', () => {
  assert.deepEqual(normalizeWatchedStoryChapters(null), []);
  assert.deepEqual(
    normalizeWatchedStoryChapters(['chapter_1', 'chapter_1', 'invalid_id', 'chapter_2']),
    ['chapter_1', 'chapter_2']
  );

  // First click plays story automatically
  const firstAction = resolveStoryChapterClickAction('chapter_1', []);
  assert.equal(firstAction.action, 'play_story');
  assert.equal(firstAction.isFirstWatch, true);

  // Mark watched
  const updated = markStoryChapterWatched([], 'chapter_1');
  assert.equal(hasWatchedStoryChapter(updated, 'chapter_1'), true);
  assert.deepEqual(markStoryChapterWatched(updated, 'chapter_1'), ['chapter_1']);

  // Second click shows preparing screen
  const repeatAction = resolveStoryChapterClickAction('chapter_1', updated);
  assert.equal(repeatAction.action, 'show_preparing');
  assert.equal(repeatAction.isFirstWatch, false);

  // Chapters 2-4 return coming_soon
  assert.equal(resolveStoryChapterClickAction('chapter_2', updated).action, 'coming_soon');
});

test('getStoryArchiveEntries returns watchable state for Chapter 1 and coming-soon for Chapters 2-4', () => {
  const beforeEntries = getStoryArchiveEntries([]);
  assert.equal(beforeEntries[0].canWatchNow, true);
  assert.equal(beforeEntries[0].watched, false);
  assert.equal(beforeEntries[1].canWatchNow, false);

  const afterEntries = getStoryArchiveEntries(['chapter_1']);
  assert.equal(afterEntries[0].canWatchNow, true);
  assert.equal(afterEntries[0].watched, true);
  assert.equal(afterEntries[2].canWatchNow, false);
});
