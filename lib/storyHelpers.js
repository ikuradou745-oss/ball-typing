export const GRASSLAND_TOTAL_STAGES = 15;
export const GRASSLAND_COINS_PER_STAGE = 1000;

export const STORY_GRASSLAND_STAGES = Object.freeze([
  Object.freeze({
    stage: 1,
    area: 'grassland',
    title: 'ステージ1',
    isMiniBoss: false,
    available: true,
    rewardCoins: 1000,
    enemyLabel: 'スポンジボール ×4',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'sponge_ball', level: 1, count: 4 }),
    ]),
  }),
  Object.freeze({
    stage: 2,
    area: 'grassland',
    title: 'ステージ2',
    isMiniBoss: false,
    available: true,
    rewardCoins: 2000,
    enemyLabel: 'スポンジボール ×8',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'sponge_ball', level: 1, count: 8 }),
    ]),
  }),
  Object.freeze({
    stage: 3,
    area: 'grassland',
    title: 'ステージ3',
    isMiniBoss: false,
    available: true,
    rewardCoins: 3000,
    enemyLabel: 'スポンジボール Lv.25 ×4',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'sponge_ball', level: 25, count: 4 }),
    ]),
  }),
  Object.freeze({
    stage: 4,
    area: 'grassland',
    title: 'ステージ4',
    isMiniBoss: false,
    available: true,
    rewardCoins: 4000,
    enemyLabel: 'スポンジボール Lv.25 ×6',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'sponge_ball', level: 25, count: 6 }),
    ]),
  }),
  Object.freeze({
    stage: 5,
    area: 'grassland',
    title: 'ミニボス',
    isMiniBoss: true,
    available: true,
    rewardCoins: 5000,
    enemyLabel: 'タイタンスポンジ Lv.15 ×2',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'titan_sponge_ball', level: 15, count: 2 }),
    ]),
  }),
  Object.freeze({
    stage: 6,
    area: 'grassland',
    title: 'ステージ6',
    isMiniBoss: false,
    available: true,
    rewardCoins: 6000,
    enemyLabel: '草×4・石×4',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'grass_ball', level: 1, count: 4 }),
      Object.freeze({ ballId: 'stone_ball', level: 1, count: 4 }),
    ]),
  }),
  Object.freeze({
    stage: 7,
    area: 'grassland',
    title: 'ステージ7',
    isMiniBoss: false,
    available: true,
    rewardCoins: 7000,
    enemyLabel: '木材ボール ×8',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'wood_ball', level: 1, count: 8 }),
    ]),
  }),
  Object.freeze({
    stage: 8,
    area: 'grassland',
    title: 'ステージ8',
    isMiniBoss: false,
    available: true,
    rewardCoins: 8000,
    enemyLabel: 'Lv.25 草×2・石×2・木材×2',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'grass_ball', level: 25, count: 2 }),
      Object.freeze({ ballId: 'stone_ball', level: 25, count: 2 }),
      Object.freeze({ ballId: 'wood_ball', level: 25, count: 2 }),
    ]),
  }),
  Object.freeze({
    stage: 9,
    area: 'grassland',
    title: 'ステージ9',
    isMiniBoss: false,
    available: true,
    rewardCoins: 9000,
    enemyLabel: 'ツリーボール ×6',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'tree_ball', level: 1, count: 6 }),
    ]),
  }),
  Object.freeze({
    stage: 10,
    area: 'grassland',
    title: 'ミニボス',
    isMiniBoss: true,
    available: true,
    rewardCoins: 10000,
    enemyLabel: 'タイタンツリー Lv.25 ×2',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'titan_tree_ball', level: 25, count: 2 }),
    ]),
  }),
  Object.freeze({
    stage: 11,
    area: 'grassland',
    title: 'ステージ11',
    isMiniBoss: false,
    available: true,
    rewardCoins: 11000,
    battleBg: 'war',
    enemyLabel: 'Lv.15 ソード×4・盾×2',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'sword_ball', level: 15, count: 4 }),
      Object.freeze({ ballId: 'shield_ball', level: 15, count: 2 }),
    ]),
  }),
  Object.freeze({
    stage: 12,
    area: 'grassland',
    title: 'ステージ12',
    isMiniBoss: false,
    available: true,
    rewardCoins: 12000,
    battleBg: 'war',
    enemyLabel: 'マジシャン Lv.15 ×6',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'magician_ball', level: 15, count: 6 }),
    ]),
  }),
  Object.freeze({
    stage: 13,
    area: 'grassland',
    title: 'ステージ13',
    isMiniBoss: false,
    available: true,
    rewardCoins: 13000,
    battleBg: 'war',
    enemyLabel: 'Lv.15 鉄×4・Lv.25 槍×2',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'iron_ball', level: 15, count: 4 }),
      Object.freeze({ ballId: 'spear_ball', level: 25, count: 2 }),
    ]),
  }),
  Object.freeze({
    stage: 14,
    area: 'grassland',
    title: 'ステージ14',
    isMiniBoss: false,
    available: true,
    rewardCoins: 14000,
    battleBg: 'war',
    enemyLabel: 'Lv.100 スポンジ×4・Lv.15 DJ×1',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'sponge_ball', level: 100, count: 4 }),
      Object.freeze({ ballId: 'dj_ball', level: 15, count: 1 }),
    ]),
  }),
  Object.freeze({
    stage: 15,
    area: 'grassland',
    title: 'ボスバトル',
    isMiniBoss: true,
    isBoss: true,
    available: true,
    rewardCoins: 15000,
    battleBg: 'war',
    enemyLabel: 'エリートスポンジ ×1',
    enemies: Object.freeze([
      Object.freeze({ ballId: 'elite_sponge_ball', level: 1, count: 1 }),
    ]),
  }),
]);

export const GRASSLAND_AVAILABLE_STAGES = 15;
export const STORY_HARD_HP_MULT = 1.5;
export const STORY_HARD_ATK_MULT = 1.25;
export const STORY_CH1_HARD_REWARD_BALL_ID = 'lil_elite_sponge_ball';

export function getStoryStageRewardCoins(stageNumber) {
  const n = Math.floor(Number(stageNumber) || 0);
  if (n < 1 || n > GRASSLAND_TOTAL_STAGES) return 0;
  return n * GRASSLAND_COINS_PER_STAGE;
}

export function getStoryStageSpec(stageNumber) {
  const n = Math.floor(Number(stageNumber) || 0);
  return STORY_GRASSLAND_STAGES.find((s) => s.stage === n) || null;
}

export function getStoryStageBattleTheme(stageNumber, difficulty = 'normal') {
  if (difficulty === 'hard') return 'hard_war';
  const n = Math.floor(Number(stageNumber) || 0);
  if (n >= 11) return 'war';
  return 'normal';
}

export function isStoryHardModeUnlocked(normalClearedStages) {
  return normalizeClearedStoryStages(normalClearedStages).includes(GRASSLAND_TOTAL_STAGES);
}

export function isStoryChapter2Unlocked(normalClearedStages) {
  return normalizeClearedStoryStages(normalClearedStages).includes(GRASSLAND_TOTAL_STAGES);
}

export function getNextPlayableStoryStage(stageNumber, clearedStages) {
  const cur = Math.floor(Number(stageNumber) || 0);
  const next = cur + 1;
  if (next < 1 || next > GRASSLAND_TOTAL_STAGES) return null;
  const spec = getStoryStageSpec(next);
  if (!spec || !spec.available) return null;
  if (!canPlayStoryStage(next, clearedStages)) return null;
  return next;
}

export function normalizeClearedStoryStages(raw) {
  if (!Array.isArray(raw)) return [];
  const set = new Set();
  for (const val of raw) {
    const n = Math.floor(Number(val));
    if (Number.isFinite(n) && n >= 1 && n <= GRASSLAND_TOTAL_STAGES) {
      set.add(n);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function markStoryStageCleared(clearedStages, stageNumber) {
  const spec = getStoryStageSpec(stageNumber);
  const current = normalizeClearedStoryStages(clearedStages);
  if (!spec || !spec.available) return current;
  if (current.includes(spec.stage)) return current;
  return [...current, spec.stage].sort((a, b) => a - b);
}

export function getStoryStageStatus(stageNumber, clearedStages) {
  const spec = getStoryStageSpec(stageNumber);
  if (!spec) return 'locked';
  const cleared = normalizeClearedStoryStages(clearedStages);
  if (cleared.includes(spec.stage)) return 'cleared';
  if (!spec.available) return 'coming_soon';
  if (spec.stage === 1 || cleared.includes(spec.stage - 1)) return 'available';
  return 'locked';
}

export function canPlayStoryStage(stageNumber, clearedStages) {
  return getStoryStageStatus(stageNumber, clearedStages) === 'available';
}

export function expandStoryStageEnemies(stageNumber) {
  const spec = getStoryStageSpec(stageNumber);
  if (!spec || !spec.available || !Array.isArray(spec.enemies)) return [];
  const list = [];
  for (const entry of spec.enemies) {
    const count = Math.max(1, Math.floor(Number(entry.count) || 1));
    const level = Math.max(1, Math.floor(Number(entry.level) || 1));
    for (let i = 0; i < count; i += 1) {
      list.push({ ballId: entry.ballId, level });
    }
  }
  return list;
}

// Legacy exports kept for backwards compatibility with profile normalization/tests
export const STORY_CHAPTERS = Object.freeze([
  Object.freeze({
    id: 'chapter_1',
    number: 1,
    title: '草原マップ',
    subtitle: 'ステージ1〜15',
    summary: '草原エリアのステージに挑戦してコインを集めよう！',
    status: 'available',
    comingSoonAfterStory: false,
    hasAnimation: false,
  }),
]);

export const CHAPTER_1_SCENES = Object.freeze([]);
const VALID_CHAPTER_IDS = new Set(['chapter_1', 'chapter_2', 'chapter_3', 'chapter_4']);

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

export function getStoryScenesForChapter(_chapterId) {
  return [];
}

export function resolveStoryChapterClickAction(chapterId, _watchedChapters) {
  const chapter = getStoryChapterById(chapterId);
  if (!chapter || chapter.status !== 'available') {
    return { action: 'coming_soon', chapter };
  }
  return { action: 'open_map', chapter, isFirstWatch: false };
}

export function getStoryArchiveEntries(watchedChapters) {
  const watched = normalizeWatchedStoryChapters(watchedChapters);
  return STORY_CHAPTERS.map((chapter) => ({
    ...chapter,
    watched: watched.includes(chapter.id),
    canWatchNow: false,
  }));
}
