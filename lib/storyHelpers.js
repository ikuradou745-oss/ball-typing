export const STORY_CHAPTERS = Object.freeze([
  Object.freeze({
    id: 'chapter_1',
    number: 1,
    title: 'チャプター1',
    subtitle: '平和な街と突然の襲来',
    summary: 'スポンジボールたちが楽しく暮らす街に、ある日突然、敵の軍団が押し寄せてくる！',
    status: 'available',
    comingSoonAfterStory: true,
    hasAnimation: true,
  }),
  Object.freeze({
    id: 'chapter_2',
    number: 2,
    title: 'チャプター2',
    subtitle: '準備中',
    summary: '新たな冒険の舞台を準備中です。今後のアップデートをお楽しみに！',
    status: 'coming_soon',
    comingSoonAfterStory: true,
    hasAnimation: false,
  }),
  Object.freeze({
    id: 'chapter_3',
    number: 3,
    title: 'チャプター3',
    subtitle: '準備中',
    summary: 'さらなる強敵との戦いを準備中です。今後のアップデートをお楽しみに！',
    status: 'coming_soon',
    comingSoonAfterStory: true,
    hasAnimation: false,
  }),
  Object.freeze({
    id: 'chapter_4',
    number: 4,
    title: 'チャプター4',
    subtitle: '準備中',
    summary: '物語のクライマックスを準備中です。今後のアップデートをお楽しみに！',
    status: 'coming_soon',
    comingSoonAfterStory: true,
    hasAnimation: false,
  }),
]);

export const CHAPTER_1_SCENES = Object.freeze([
  Object.freeze({
    id: 'ch1_scene_1',
    phase: 'peace_town',
    durationMs: 4200,
    badge: 'Scene 1 / 平和な街',
    speaker: 'ナレーション',
    title: 'のどかな街の毎日',
    text: 'ある晴れた日、緑豊かな街の広場でスポンジボールやゴムボール、いしボールたちが楽しく暮らしていました。',
    cast: ['sponge_ball', 'rubber_ball', 'stone_ball'],
  }),
  Object.freeze({
    id: 'ch1_scene_2',
    phase: 'playing_together',
    durationMs: 4200,
    badge: 'Scene 2 / みんなで遊び',
    speaker: 'スポンジボール',
    title: '笑顔あふれる遊び時間',
    text: '「今日もみんなで競争しようよ！」ボールたちは跳ねたり転がったり、いつも通り笑いながら街で遊んでいました。',
    cast: ['sponge_ball', 'rubber_ball', 'ninja_ball'],
  }),
  Object.freeze({
    id: 'ch1_scene_3',
    phase: 'enemy_invasion',
    durationMs: 4500,
    badge: 'Scene 3 / 敵の襲来',
    speaker: 'ナレーション',
    title: '突然の異変！敵軍団が押し寄せる',
    text: 'ところが突然、空が暗くなり地響きが！街の向こうからライバルボール率いる敵の大群が次々と押し寄せてきたのです！',
    cast: ['sponge_ball', 'rival_ball'],
  }),
  Object.freeze({
    id: 'ch1_scene_4',
    phase: 'sponge_battle',
    durationMs: 4800,
    badge: 'Scene 4 / 防衛戦',
    speaker: 'スポンジボール',
    title: 'スポンジボール、立ち上がる！',
    text: '「みんなの街は絶対に守る！」スポンジボールが勇気を振り絞って先頭に立ち、押し寄せる敵に立ち向かいます！',
    cast: ['sponge_ball', 'rival_ball'],
  }),
  Object.freeze({
    id: 'ch1_scene_5',
    phase: 'to_be_continued',
    durationMs: 0,
    badge: 'To Be Continued',
    speaker: 'ナレーション',
    title: 'チャプター1・つづく',
    text: '激しい戦いの幕が上がった――！この後のバトルと物語の続きは、現在準備中です。今後のアップデートをお待ちください！',
    cast: ['sponge_ball'],
  }),
]);

const VALID_CHAPTER_IDS = new Set(STORY_CHAPTERS.map((c) => c.id));

export function normalizeWatchedStoryChapters(raw) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const id of raw) {
    if (typeof id !== 'string') continue;
    const clean = id.trim();
    if (!VALID_CHAPTER_IDS.has(clean) || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

export function hasWatchedStoryChapter(watchedChapters, chapterId) {
  if (!chapterId) return false;
  return normalizeWatchedStoryChapters(watchedChapters).includes(chapterId);
}

export function markStoryChapterWatched(watchedChapters, chapterId) {
  const current = normalizeWatchedStoryChapters(watchedChapters);
  if (!VALID_CHAPTER_IDS.has(chapterId)) return current;
  if (current.includes(chapterId)) return current;
  return [...current, chapterId];
}

export function getStoryChapterById(chapterId) {
  return STORY_CHAPTERS.find((c) => c.id === chapterId) || null;
}

export function getStoryScenesForChapter(chapterId) {
  if (chapterId === 'chapter_1') {
    return CHAPTER_1_SCENES;
  }
  return [];
}

/**
 * First click on Chapter 1 automatically plays the story animation;
 * subsequent clicks show the "after story is in preparation" notice with replay option.
 */
export function resolveStoryChapterClickAction(chapterId, watchedChapters) {
  const chapter = getStoryChapterById(chapterId);
  if (!chapter || chapter.status !== 'available') {
    return { action: 'coming_soon', chapter };
  }
  if (!hasWatchedStoryChapter(watchedChapters, chapterId)) {
    return { action: 'play_story', chapter, isFirstWatch: true };
  }
  return { action: 'show_preparing', chapter, isFirstWatch: false };
}

export function getStoryArchiveEntries(watchedChapters) {
  const watched = normalizeWatchedStoryChapters(watchedChapters);
  return STORY_CHAPTERS.map((chapter) => ({
    ...chapter,
    watched: watched.includes(chapter.id),
    canWatchNow: chapter.status === 'available' && chapter.hasAnimation,
  }));
}
