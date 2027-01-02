import './lib/consoleGuard.js';
import {
  BALL_CATALOG,
  CLONE_BALL_ID_SUFFIX,
  FLOWER_FIELD_UNIT_SVG,
  FLOWER_UNIT_SVG,
  NPC_ENEMY_BALLS,
  RARITY_ORDER,
  RARITY_STYLES,
  SEED_UNIT_SVG,
  ELF_MINION_SPEC,
  SPROUT_UNIT_SVG,
  WOOD_WALL_SVG,
  createBlackOreBallSvg,
  getBaseBallId,
  getCatalogBallsByRarity,
  getCrateSvg,
  getNextRarity,
  getPresentBoxSvg,
  getVsCatalogBallsByRarity,
  isClonedBallId,
  resolveBallSpec,
  toClonedBallId,
} from './assets/ballImages.js';
import {
  PRESENCE_HEARTBEAT_INTERVAL_MS,
  SURVEY_CONTENT_MAX,
  SURVEY_DAILY_LIMIT,
  banPartyMember,
  buyMarketListing,
  cancelMarketListing,
  claimMarketSaleProceeds,
  cleanupStaleStaticPartyOnBoot,
  connectPartyStream,
  createMarketListing,
  createNewsPost,
  createPartyRoom,
  deleteNewsPost,
  ensureFirebase,
  ensureAdminFirestoreRecord,
  fetchAdminStatus,
  fetchAdminSurveys,
  fetchAllEndlessScores,
  fetchMarketListings,
  fetchNewsFeed,
  fetchPartyRoomState,
  fetchPartyRooms,
  fetchPresenceSnapshot,
  fetchTradeOnlinePlayers,
  fetchWebKeyProfileBackup,
  getAdminCommandActorId,
  getJstDateParts,
  getMsUntilNextJstMidnight,
  getPartyClientId,
  getSelfVisitorId,
  getSyncedNowMs,
  getTodaySurveyQuota,
  joinPartyRoom,
  kickPartyMember,
  leavePartyRoom,
  logoutAdminSession,
  registerActiveTab,
  removeEndlessLeaderboardEntry,
  respondPartyInvite,
  respondTradeRequest,
  sendPartyInvite,
  sendPartyChatMessage,
  sendPartyUnloadLeave,
  sendPresenceHeartbeat,
  sendPresenceLeave,
  sendTradeRequest,
  splitPresenceRecords,
  startPartyBattle,
  submitAdminCommandDocs,
  submitAdminPostDocs,
  submitEndlessScore,
  submitPartyMistake,
  submitPartySelfDestruct,
  submitPartyWordComplete,
  submitSurveyFeedback,
  subscribeAdminCommands,
  subscribeAdminPosts,
  subscribeAdminSurveys,
  subscribeEndlessLeaderboard,
  subscribeMarketListings,
  subscribeNewsFeed,
  subscribePartyInvites,
  subscribePresence,
  subscribeTradeLifecycle,
  subscribeTradeOnlinePlayers,
  syncPartyProfile,
  syncTradeClientMeta,
  submitPartyClockAlarm,
  saveWebKeyProfileBackup,
  toggleNewsReaction,
  unregisterActiveTab,
  updateAdminPostMessage,
  updateTradeOffer,
  cancelTradeSession,
  completeTradeSession,
  verifyAdminCodeOnServer,
  subscribeLiveEvent,
  fetchLiveEventState,
  startLiveEvent,
  endLiveEvent,
  setLiveEventRamoAdminEffect,
  subscribeEventFeed,
  fetchEventFeed,
  createEventPost,
  deleteEventPost,
  toggleEventReaction,
  syncPlayerInventory,
  fetchAllPlayerInventories,
  fetchAllTradeDirectoryPlayers,
  subscribePlayerInventories,
  recordPermanentBan,
  fetchPermanentBan,
  unlockPermanentBanInAiStudio,
} from './firebaseClient.js';
import {
  POST_MESSAGE_MAX,
  TITLE_DURATION_DEFAULT_SEC,
  TITLE_DURATION_MAX_SEC,
  TITLE_DURATION_MIN_SEC,
  buildAdminCommandDoc,
  buildAdminPostDoc,
  inspectAdminScriptState,
  normalizeAdminPostDoc,
  parseAdminCommandScript,
  resolveSelectorTargets,
  sanitizePostMessage,
  shouldProcessAdminCommand,
  shouldReceiveAdminPost,
} from './lib/adminCommandHelpers.js';
import {
  ADVENT_CALENDAR_REWARDS,
  CHRISTMAS_CRATE_DROPS,
  CHRISTMAS_CRATE_ID,
  CHRISTMAS_CRATE_PRICE,
  CRATE_SPECS,
  FINAL_SALE_ELF_CAMP_BALL_ID,
  FINAL_SALE_ELF_CAMP_PRICE,
  FINAL_SALE_FROST_DJ_BALL_ID,
  FINAL_SALE_FROST_DJ_PRICE,
  FROST_HEAL_CRATE_DROPS,
  FROST_HEAL_CRATE_ID,
  FROST_HEAL_CRATE_PRICE,
  claimAdventCalendarDay,
  formatAdventRewardDisplay,
  getCrateSpec,
  getOwnedEquipItemEntries,
  isAdventDayUnlocked,
  normalizeAdventClaimedDays,
  normalizeCrates,
  normalizeOwnedItems,
  normalizeEquippedItems,
  openCratesById,
  purchaseCrate,
  purchaseFinalSaleElfCampBall,
  purchaseFinalSaleFrostDjBall,
  hasEquippedItem,
  toggleEquipItem,
  splitChristmasNameChars,
  XMAS_EASY_CLEAR_PRESENTS,
  XMAS_EASY_ENEMY_BALL_IDS,
  FANBOT_CRATE_DROPS,
  FANBOT_CRATE_ID,
  FANBOT_CRATE_PRICE,
  purchaseFanbotCrate,
  XMAS_NORMAL_CLEAR_PRESENTS,
  XMAS_HARD_CLEAR_PRESENTS,
  XMAS_HARD_ENEMIES,
  XMAS_NIGHTMARE_CLEAR_PRESENTS,
  XMAS_NIGHTMARE_ENEMIES,
  NEWYEAR_CRATE_ID,
  NEWYEAR_CRATE_PRICE,
  NEWYEAR_CRATE_DROPS,
  purchaseNewYearCrate,
} from './lib/christmasEventHelpers.js';
import {
  applyPartialInventoryRecovery,
  isLikelyEmptyProfile,
  sanitizeWebKey,
} from './lib/webKeyBackupHelpers.js';
import {
  buildIndexSections,
  filterIndexSections,
} from './lib/indexHelpers.js';
import {
  SHOWCASE_REELS,
  UPDATE_ENTRIES_RAW,
  buildUpdateLog,
  computeBattleDemoFrame,
  filterUpdateLog,
  getCurrentAppVersion,
  getShowcaseReelById,
} from './lib/updateLogHelpers.js?v=1.91';
import {
  PERM_BAN_BACKUP_KEY,
  PERM_BAN_IDB_KEY,
  PERM_BAN_IDB_NAME,
  PERM_BAN_IDB_STORE,
  PERM_BAN_STORAGE_KEY,
  isGoogleAiStudioContext,
  normalizePermanentBanRecord,
  shouldTriggerNewYearPermBan,
  stripForbiddenNewYearBallsFromProfile,
} from './lib/antiCheatHelpers.js?v=1.91';
import {
  STORY_MOVIES,
  getStoryMovieById,
  getStoryMovieFrame,
} from './lib/storyMovieHelpers.js?v=1.91';
import {
  TYPING_SHIELD_MAX,
  TYPING_WORDS,
  applyTypingMistake,
  completeTypingWord,
  createInitialTypingComboState,
  getPerfectMultiplier,
  prepareNextTypingWord,
  resetTypingComboForNewWave,
} from './lib/typingComboHelpers.js';
import {
  AXE_BUFF_MULTIPLIER,
  BLIZZARD_AOE_MULTIPLIER,
  BLIZZARD_CHARGE_MAX,
  BLIZZARD_FREEZE_TURNS,
  MAGICIAN_SPELLS,
  PRESENT_ATK_BUFF_MULTIPLIER,
  SHIELD_BALL_GAIN,
  addOrStackPresentBehindTree,
  advanceTreeBallGrowth,
  applyDamageWithShield,
  applyFrostChillOnHit,
  applyHealToUnit,
  applyIcicleAttackDebuffs,
  applyOneShotMistake,
  applyOneShotPerfect,
  applyPresentColorSkillToTarget,
  applySantaDeathMaxHpBoost,
  applySwallowToUnit,
  applyTitanPresentDebuff,
  clearTitanPresentDebuffsBySource,
  clearTreeGrowthOnDefeat,
  computeBandageAllyHeal,
  computeBandageSelfHeal,
  computeIronSpikeStrikes,
  computeScaledStatsForLevel,
  computeSnowBallRecoilDamage,
  computeSnowSpongeReviveHp,
  computeSpearDeathStrike,
  consumeIncomingParryTurnAfterAttack,
  consumePresentAtkBuff,
  doesFrontAbilitySkipAttack,
  decodeInfinityToken,
  findFrontAttacker,
  findFrontTarget,
  findFrontTwoTargets,
  formatAtkDisplay,
  formatStat,
  getAttackMultiHitCount,
  getEffectiveIncomingDamageMultiplier,
  getEffectiveUnitAtk,
  getNextMagicianSpell,
  getTurnShotCountAndMult,
  hasRedLaserSynergyInTeam,
  isFrontBlizzardBall,
  pickRandomPresentColor,
  processStartOfTurnStatuses,
  resolveAxeBuffOnTurn,
  resolveEnemyTargetRarity,
  resolveParryOnDefender,
  resolvePresentBoxGift,
  resolveSantaBenchTurn,
  resolveShieldGainOnTurn,
  rollPresentBallDeathReward,
  roundStat,
  CLOCK_BALL_MAX_TICKS,
  POISON_MULTIPLIERS,
  advanceClockBallTick,
  applyClockAlarmDebuff,
  applyElfPresentHeal,
  applyElfSharedDamageToCamp,
  applyGlitchDebuff,
  applyPurpleLaserPoison,
  computeTitanSpongeReviveHp,
  createGlitchCopyUnitData,
  killElvesOwnedByCamp,
  shouldTriggerElfCampSpawn,
  shouldTriggerElfPresentHeal,
  shouldTriggerFireBallAll,
  shouldTriggerFireBallSingle,
  shouldTriggerGlitchAttack,
  applySnowSpongeFreeze,
  shouldTriggerChristmasTreePresent,
  shouldTriggerFirstAttackAoe,
  shouldTriggerIcicleAttack,
  shouldTriggerIronSpikes,
  shouldTriggerMagicianSpell,
  shouldTriggerPresentBox,
  shouldTriggerPresentColorSkill,
  shouldTriggerSnowSpongeFreeze,
  shouldTriggerTitanEat,
  shouldTriggerTitanPresentDebuff,
  DRAGON_GLIDER_INTERVAL,
  DRAGON_GLIDER_DMG_MULT,
  DRAGON_GLIDER_STUN_TURNS,
  shouldTriggerDragonGlider,
  applyDragonGliderDespairDebuff,
  accumulateHoneyOnAttack,
  applyAdminRamoDeathHijack,
  applyAdminRamoHackerTool,
  applyBlackOrePickaxeChip,
  applyMoyomotoCubeRounding,
  canActivateBlackOreTimeStop,
  checkAndTriggerLambMeatCook,
  computeRioDarkLifesteal,
  ELF_CAMP_SPAWN_INTERVAL,
  FROST_DJ_BUFF_INTERVAL,
  FROST_DJ_DOUBLE_ACT_INTERVAL,
  applyFrostDjDeathEffects,
  applyFrostDjTeamBuff,
  DJ_BALL_BENCH_INTERVAL,
  DJ_BALL_CYCLE_LEN,
  applyDjBallBenchBuff,
  applyDjBallFrontTurnAbility,
  shouldTriggerDjBallBenchBuff,
  shouldSkipHoneyTurn,
  shouldTriggerAdminRamoHackerTool,
  shouldTriggerBlackOreChip,
  shouldTriggerConfusionSelfAttack,
  shouldTriggerFrostDjDoubleAction,
  shouldTriggerFrostDjMusic,
  shouldTriggerRioDarkLifesteal,
  shouldTriggerYellowLaserStun,
  spawnOrStackElfForCamp,
  syncPresentStackAfterDamage,
  tickEatenUnitsInTeam,
  wasFrontUnitAtDefeat,
  FANBOT_DJ_BOOST_INTERVAL,
  FANBOT_DJ_BOOST_MULT,
  applyFanbotDjTeamBoost,
  shouldTriggerFanbotDjBoost,
  syncFanbotTeamAuras,
  MEDIC_BALL_INITIAL_BANDAGES,
  TITAN_MEDIC_INITIAL_MEDKITS,
  tryUseMedicHeal,
  tryUseTitanMedicBenchHeal,
  applyTitanMedicDeathMedkitShare,
  computeUpgradedTitanSpongeReviveHp,
  getUpgradedTitanRubberAtkMult,
  rollUpgradedTitanPlasticForm,
  computeFlowerFieldStats,
  TITAN_TREE_FLOWER_FIELD_TURNS,
  TITAN_TREE_FLOWER_FIELD_MAX_COUNT,
  advanceTitanTreeFlowerField,
  triggerTitanTreeWitherOnDeath,
  tickWitheredTitanTrees,
  ELITE_SPONGE_ABSORB_INTERVAL,
  isEliteSpongeBall,
  triggerEliteSpongeRevive,
  advanceEliteSpongeAbsorbCharge,
  consumeEliteSpongeAbsorb,
  MOCHI_STUN_INTERVAL,
  shouldTriggerMochiWrap,
  applyMochiWrapStun,
  KAKIZOME_INTERVAL,
  KAKIZOME_MISS_EVERY,
  shouldTriggerKakizome,
  applyKakizomeBlind,
  clearKakizomeBlindFromSource,
  consumeKakizomeBlindCheck,
  SHRINE_INTERVAL,
  shouldTriggerShrineShield,
  applyShrineTeamShield,
  getOtoshidamaCoinMult,
  incrementOtoshidamaCoinMult,
  OSECHI_TOP_ATK_MULT,
  OSECHI_BOT_WA_ATK_MULT,
  getOsechiTier,
  getOsechiTierLabel,
  getOsechiEffectiveAtk,
  shouldTriggerOsechiTopBurst,
  applyOsechiTopSelfDamage,
  tryApplyOsechiMiddleShield,
  tryTriggerOsechiBottomWaBurst,
  tryTriggerOsechiBottomAbsorbHeal,
  HATSUHINODE_AOE_INTERVAL,
  HATSUHINODE_BURN_TURNS,
  shouldTriggerHatsuhinodeSunrise,
  getHatsuhinodeAoeMult,
  applyHatsuhinodeDeathBuff,
  tickHatsuhinodeBuffHeal,
} from './lib/ballCombatHelpers.js';
import {
  MAX_MARKET_LISTINGS_PER_PLAYER,
  MAX_TRADE_BALLS,
  MIN_MARKET_PRICE,
  RARITY_RANK,
  addMuteTradeSender,
  applyMarketCancelForSeller,
  applyMarketPurchaseForBuyer,
  applyTradeSwapForSelf,
  canBuyerPurchaseMarketListing,
  countActiveSellerListings,
  deductBallForMarketSale,
  deductCrateForMarketSale,
  filterAndSortMarketListings,
  formatMarketCoinShort,
  getAllRarityCounts,
  getClaimableSoldMarketListings,
  getMarketPricePresetsForMin,
  getMinMarketPrice,
  getPlayerHighestRarity,
  getRequiredMarketCopiesForRarity,
  getRequiredTradeCopiesForRarity,
  isMarketCrateId,
  isTradeBlockedForSender,
  sanitizeTradeCratesMap,
  validateBallForMarketSale,
  validateCrateForMarketSale,
  validateCrateForTrade,
  validateMarketPrice,
} from './lib/tradeHelpers.js';
import {
  ACTIVE_BATTLE_STORAGE_KEY,
  advancePityOnBattleWin,
  deserializeBattleState,
  getGuaranteedPityRarity,
  getNextBallGuideSummary,
  normalizePityWins,
  pickVsEnemyBallForUnit,
  rollVsMythicEnemy,
  serializeBattleState,
} from './lib/ballProgressHelpers.js';
import {
  getAttackFxSpec,
  getBurstColorSpec,
  getPersistentStatusClasses,
  getStartOfTurnStatusFxList,
} from './lib/battleFxHelpers.js';
import {
  PARTY_CHAT_MAX_LENGTH,
  PARTY_ENDLESS_START_WAVES,
  appendPartyChatMessage,
  filterInvitableOnlineUsers,
  getPartyHighestRarity,
  groupUnitsIntoRows,
  isPartyEndlessWaveUnlocked,
  rehydrateBattleInfinityStats,
  resolveMemberHighestRarity,
  sanitizePartyChatMessage,
} from './lib/partyHelpers.js';
import {
  ENDLESS_FIRST_PLACE_BALL_ID,
  ENDLESS_FIRST_PLACE_COINS,
  buildEndlessEnemySpecs,
  computeUnclaimedEndlessRewards,
  findEndlessRemovalTarget,
  getEndlessRewardForRank,
  getEndlessWaveConfig,
  getJstSaturdayWeekKey,
  getUnlockedEndlessCheckpoints,
  normalizeEndlessStartWave,
  rankEndlessLeaderboard,
} from './lib/endlessHelpers.js';
import {
  DEFAULT_BG_THEME,
  DEFAULT_SCREEN_SCALE,
  DRAGON_GLIDER_BALL_ID,
  PRESENT_BOOST_ITEMS,
  SHOP_BALL_LIST,
  SHOP_BOOST_ITEMS,
  SHOP_BOOST_LIST,
  activateBoostItem,
  activateLuckBoostItem,
  activatePresentBoostItem,
  applyCoinBoostMultiplier,
  applyPresentBoostMultiplier,
  clampScreenScale,
  formatBoostRemainingTime,
  normalizeActiveCoinBoost,
  normalizeActiveLuckBoost,
  normalizeActivePresentBoost,
  normalizeBgTheme,
  normalizeBoostInventory,
  purchaseShopBall,
  purchaseShopBoost,
  sanitizeOperatorClonedBalls,
  tickActiveCoinBoost,
  tickActivePresentBoost,
} from './lib/shopBoostHelpers.js';
import {
  BASE_MAX_EQUIPPED_SLOTS,
  UPGRADE_DEFS,
  UPGRADE_IDS,
  awardPlayerXp,
  computeVsBattleXp,
  createDefaultUpgrades,
  formatUpgradeEffect,
  getCoinUpgradeMultiplier,
  getEnemySlotScalingMultiplier,
  getLuckMultiplier,
  getMaxBallLevel,
  getMaxEquippedSlots,
  getPlayerAtkMultiplier,
  getPlayerHpMultiplier,
  getPointUpgradeMultiplier,
  getUpgradeLevel,
  getUpgradeNextCost,
  getXpRequiredForNextLevel,
  isUpgradeUnlocked,
  normalizePlayerLevel,
  normalizePlayerXp,
  normalizeUpgradeCores,
  normalizeUpgrades,
  purchaseUpgrade,
} from './lib/upgradeHelpers.js';
import {
  NEWS_BODY_MAX,
  NEWS_REACTIONS,
  NEWS_REACTION_META,
  NEWS_TITLE_MAX,
  formatNewsJstTimestamp,
} from './lib/newsHelpers.js';
import {
  EVENT_NAME_MAX,
  EVENT_POST_BODY_MAX,
  EVENT_POST_TITLE_MAX,
  EVENT_REACTIONS,
  EVENT_REACTION_META,
  RAMO_ADMIN_COIN_MULT,
  aggregateEventReactionsForPosts,
  applyRamoAdminCoinMultiplier,
  applyRamoMutationStats,
  buildEventCrateCommandDrafts,
  createInactiveLiveEvent,
  filterAndSortEventPostsForSession,
  formatEventJstTimestamp,
  hasMutatedBall,
  isEventActive,
  isRamoAdminEffectActive,
  normalizeMutatedBallCounts,
  resolveOnlineEventParticipants,
  serializeCompactInventory,
  shouldApplyRamoMutation,
  validateCrateDistributionInput,
} from './lib/eventHelpers.js';
import {
  GRASSLAND_AVAILABLE_STAGES,
  GRASSLAND_TOTAL_STAGES,
  STORY_GRASSLAND_STAGES,
  STORY_HARD_HP_MULT,
  STORY_HARD_ATK_MULT,
  STORY_CH1_HARD_REWARD_BALL_ID,
  canPlayStoryStage,
  expandStoryStageEnemies,
  getNextPlayableStoryStage,
  getStoryArchiveEntries,
  getStoryChapterById,
  getStoryScenesForChapter,
  getStoryStageBattleTheme,
  getStoryStageRewardCoins,
  getStoryStageStatus,
  hasWatchedStoryChapter,
  isStoryChapter2Unlocked,
  isStoryHardModeUnlocked,
  markStoryChapterWatched,
  markStoryStageCleared,
  normalizeClearedStoryStages,
  normalizeWatchedStoryChapters,
  resolveStoryChapterClickAction,
} from './lib/storyHelpers.js';
import {
  CRAFT_CATEGORIES,
  MATERIAL_CATALOG,
  MATERIAL_LIST,
  SPONGE_FRAGMENT_ID,
  SPONGE_SPIRIT_ID,
  canCraftRecipe,
  filterCraftRecipesByCategory,
  getMaterialCount,
  getSpongeFragmentDropChance,
  grantMaterials,
  hasSpongeSpiritItem,
  normalizeCraftItems,
  normalizeMaterials,
  performCraftRecipe,
  rollVsEnemyMaterialDrops,
} from './lib/craftHelpers.js';

const GRID_SIZE = 16;
const TOTAL_PIXELS = GRID_SIZE * GRID_SIZE;
const DEFAULT_PIXEL_COLOR = '#FFFFFF';
const DEFAULT_USERNAME = 'プレイヤー1';
const DEFAULT_VOLUME = 70;
const MIN_USERNAME_LENGTH = 2;
const MAX_USERNAME_LENGTH = 12;
const MIN_EQUIPPED_BALLS = 1;
const MAX_EQUIPPED_BALLS = 4;
const MAX_SAME_BALL_EQUIP = 2;
const DEFAULT_BALL_ID = 'sponge_ball';
const STORAGE_KEY = 'ball_typing_profile_v1';
const WEBKEY_PROFILE_PREFIX = 'ball_typing_profile_webkey_';
const OPERATOR_SESSION_KEY = 'ball_typing_ope_mode_v2';
let isOperatorMode = false;
try {
  isOperatorMode = sessionStorage.getItem(OPERATOR_SESSION_KEY) === 'true';
} catch {}

const PALETTE_COLORS = [
  { name: '黒', hex: '#111827' },
  { name: '白', hex: '#FFFFFF' },
  { name: '赤', hex: '#EF4444' },
  { name: 'オレンジ', hex: '#F97316' },
  { name: 'ゴールド', hex: '#F6C116' },
  { name: 'レモン', hex: '#FDE047' },
  { name: 'ライム', hex: '#84CC16' },
  { name: 'エメラルド', hex: '#28C76F' },
  { name: 'シアン', hex: '#06B6D4' },
  { name: 'スカイブルー', hex: '#3196E2' },
  { name: 'ブルー', hex: '#2563EB' },
  { name: 'パープル', hex: '#7C3AED' },
  { name: 'ピンク', hex: '#EC4899' },
  { name: 'ローズ', hex: '#FB7185' },
  { name: 'ブラウン', hex: '#92400E' },
  { name: 'ベージュ', hex: '#FDBA74' },
  { name: 'ライトグレー', hex: '#CBD5E1' },
  { name: 'ダークグレー', hex: '#475569' },
];

const DEFAULT_BALL_ROWS = [
  '................',
  '.....KKKKKK.....',
  '...KKLLLLLLKK...',
  '..KLLWWBBBBBBK..',
  '.KLWWBBBBBBBBBK.',
  '.KLWBBBBYBBBBBK.',
  'KBBBBBBYYYBBBBBK',
  'KBBBBYYYYYYBBBBK',
  'KBBBBYYYYYYBBBBK',
  'KBBBBBBYYYBBBBBK',
  '.KBBBBBBYBBBBDK.',
  '.KBBBBBBBBBBDDK.',
  '..KBBBBBBBBDDK..',
  '...KKDDDDDDKK...',
  '.....KKKKKK.....',
  '................',
];

const DEFAULT_BALL_COLOR_MAP = {
  '.': '#FFFFFF',
  K: '#111827',
  B: '#3196E2',
  L: '#7DD3FC',
  D: '#1D4ED8',
  Y: '#F6C116',
  W: '#FFFFFF',
};

function createDefaultPixels() {
  const result = [];
  for (let r = 0; r < GRID_SIZE; r++) {
    const row = DEFAULT_BALL_ROWS[r] || '................';
    for (let c = 0; c < GRID_SIZE; c++) {
      const ch = row[c] || '.';
      result.push(DEFAULT_BALL_COLOR_MAP[ch] || DEFAULT_PIXEL_COLOR);
    }
  }
  return result;
}

function createEmptyGrid(fillColor = DEFAULT_PIXEL_COLOR) {
  return Array.from({ length: TOTAL_PIXELS }, () => fillColor);
}

function isValidUsername(name) {
  const trimmed = name.trim();
  return trimmed.length >= MIN_USERNAME_LENGTH && trimmed.length <= MAX_USERNAME_LENGTH;
}

function clampVolume(value) {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function normalizeOwnedBalls(owned) {
  const valid = Array.isArray(owned)
    ? owned.filter((id) => typeof id === 'string' && Boolean(resolveBallSpec(id, BALL_CATALOG)))
    : [];
  if (!valid.includes(DEFAULT_BALL_ID)) {
    valid.unshift(DEFAULT_BALL_ID);
  }
  return Array.from(new Set(valid));
}

function normalizeBallCounts(rawCounts, ownedBalls) {
  const result = {};
  ownedBalls.forEach((id) => {
    const n = rawCounts && typeof rawCounts[id] === 'number' ? Math.floor(rawCounts[id]) : 1;
    result[id] = Math.max(1, n);
  });
  return result;
}

function normalizeEquippedBalls(equipped, ownedBalls, ballCounts, maxSlots = BASE_MAX_EQUIPPED_SLOTS) {
  const ownedSet = new Set(ownedBalls);
  const used = {};
  const valid = [];
  const safeMaxSlots = Math.max(MIN_EQUIPPED_BALLS, Math.floor(Number(maxSlots) || MAX_EQUIPPED_BALLS));
  if (Array.isArray(equipped)) {
    for (const id of equipped) {
      if (typeof id !== 'string' || !ownedSet.has(id)) continue;
      const limit = Math.min(MAX_SAME_BALL_EQUIP, ballCounts[id] || 1);
      const current = used[id] || 0;
      if (current < limit && valid.length < safeMaxSlots) {
        valid.push(id);
        used[id] = current + 1;
      }
    }
  }
  if (valid.length < MIN_EQUIPPED_BALLS) {
    return [ownedBalls[0] || DEFAULT_BALL_ID];
  }
  return valid;
}

function getProfileWebKeyStorageKey(visitorId = '') {
  const cleanId = String(visitorId || getSelfVisitorId() || '').trim();
  return cleanId ? `${WEBKEY_PROFILE_PREFIX}${cleanId}` : '';
}

function normalizeParsedProfile(raw) {
  if (!raw || typeof raw !== 'object') {
    return {
      username: DEFAULT_USERNAME,
      pixels: createDefaultPixels(),
      volume: DEFAULT_VOLUME,
      buttonKeyboard: false,
      partyInvitesEnabled: true,
      tradeRequestsEnabled: true,
      screenScale: DEFAULT_SCREEN_SCALE,
      bgTheme: DEFAULT_BG_THEME,
      boostInventory: normalizeBoostInventory({}),
      activeCoinBoost: null,
      activePresentBoost: null,
      activeLuckBoost: null,
      presents: 0,
      pochibukuro: 0,
      crates: normalizeCrates(null),
      ownedItems: normalizeOwnedItems({}),
      equippedItems: [],
      adventClaimedDays: [],
      ownedBalls: [DEFAULT_BALL_ID],
      ballCounts: { [DEFAULT_BALL_ID]: 1 },
      equippedBalls: [DEFAULT_BALL_ID],
      pityWins: normalizePityWins({}),
      coins: 0,
      ballLevels: { [DEFAULT_BALL_ID]: 1 },
      mutatedBallCounts: {},
      clonedBalls: {},
      endlessBestWave: 0,
      claimedEndlessWeeks: [],
      claimedAdminPostIds: [],
      storyWatchedChapters: [],
      storyClearedStages: [],
      storyHardClearedStages: [],
      playerLevel: 1,
      playerXp: 0,
      upgradeCores: 0,
      upgrades: createDefaultUpgrades(),
      materials: normalizeMaterials({}),
      craftItems: normalizeCraftItems({}),
    };
  }
  const parsed = raw;
  const username =
    typeof parsed.username === 'string' && isValidUsername(parsed.username)
      ? parsed.username.trim()
      : DEFAULT_USERNAME;
  const pixels =
    Array.isArray(parsed.pixels) &&
    parsed.pixels.length === TOTAL_PIXELS &&
    parsed.pixels.every((p) => typeof p === 'string' && /^#[0-9a-fA-F]{6}$/.test(p))
      ? parsed.pixels
      : createDefaultPixels();
  const volume =
    typeof parsed.volume === 'number' ? clampVolume(parsed.volume) : DEFAULT_VOLUME;
  const buttonKeyboard = Boolean(parsed.buttonKeyboard);
  const partyInvitesEnabled = parsed.partyInvitesEnabled !== false;
  const tradeRequestsEnabled = parsed.tradeRequestsEnabled !== false;
  const screenScale = clampScreenScale(parsed.screenScale);
  const bgTheme = DEFAULT_BG_THEME;
  const boostInventory = normalizeBoostInventory(parsed.boostInventory);
  const activeCoinBoost = normalizeActiveCoinBoost(parsed.activeCoinBoost);
  const activePresentBoost = normalizeActivePresentBoost(parsed.activePresentBoost);
  const activeLuckBoost = normalizeActiveLuckBoost(parsed.activeLuckBoost);
  const presents = typeof parsed.presents === 'number' ? Math.max(0, Math.floor(parsed.presents)) : 0;
  const pochibukuro = typeof parsed.pochibukuro === 'number' ? Math.max(0, Math.floor(parsed.pochibukuro)) : 0;
  const crates = normalizeCrates(parsed.crates);
  const ownedItems = normalizeOwnedItems(parsed.ownedItems);
  const equippedItems = normalizeEquippedItems(parsed.equippedItems, ownedItems);
  const adventClaimedDays = normalizeAdventClaimedDays(parsed.adventClaimedDays);
  const upgrades = normalizeUpgrades(parsed.upgrades);
  const maxEquippedSlots = getMaxEquippedSlots({ upgrades });
  const playerLevel = normalizePlayerLevel(parsed.playerLevel);
  const playerXp = normalizePlayerXp(parsed.playerXp);
  const upgradeCores = normalizeUpgradeCores(parsed.upgradeCores);
  const materials = normalizeMaterials(parsed.materials);
  const craftItems = normalizeCraftItems(parsed.craftItems);
  const LEGACY_REMOVED_BALL_IDS = new Set([
    'raid_sponge_ball',
    'raid_laser_ball',
    'raid_magician_ball',
    'evo_titan_raid_ball',
    'evo_titan_raid_minion',
    'titan_raid_ball',
  ]);
  const filterRemovedBalls = (arr) =>
    Array.isArray(arr) ? arr.filter((id) => !LEGACY_REMOVED_BALL_IDS.has(getBaseBallId(id))) : arr;
  let ownedBalls = normalizeOwnedBalls(filterRemovedBalls(parsed.ownedBalls));
  if (ownedBalls.length === 0) ownedBalls = [DEFAULT_BALL_ID];
  let ballCounts = normalizeBallCounts(parsed.ballCounts, ownedBalls);
  let equippedBalls = normalizeEquippedBalls(
    filterRemovedBalls(parsed.equippedBalls),
    ownedBalls,
    ballCounts,
    maxEquippedSlots
  );
  if (equippedBalls.length === 0) equippedBalls = [ownedBalls[0] || DEFAULT_BALL_ID];
  const pityWins = normalizePityWins(parsed.pityWins);
  const coins = typeof parsed.coins === 'number' ? Math.max(0, Math.floor(parsed.coins)) : 0;
  const ballLevels = parsed.ballLevels && typeof parsed.ballLevels === 'object' ? { ...parsed.ballLevels } : {};
  LEGACY_REMOVED_BALL_IDS.forEach((removedId) => {
    delete ballLevels[removedId];
    delete ballLevels[toClonedBallId(removedId)];
  });

  // Migrate legacy clonedBalls map into distinct `${ballId}__clone` IDs so originals & clones stay separate
  if (parsed.clonedBalls && typeof parsed.clonedBalls === 'object') {
    for (const id of Object.keys(parsed.clonedBalls)) {
      if (parsed.clonedBalls[id] !== true || isClonedBallId(id)) continue;
      if (!resolveBallSpec(id, BALL_CATALOG) || !ownedBalls.includes(id)) continue;
      const cloneId = toClonedBallId(id);
      const origCount = ballCounts[id] || 1;
      if (!ownedBalls.includes(cloneId)) {
        ownedBalls.push(cloneId);
      }
      ballCounts[cloneId] = (ballCounts[cloneId] || 0) + 1;
      if (origCount > 1) {
        ballCounts[id] = origCount - 1;
      } else if (id !== DEFAULT_BALL_ID) {
        ownedBalls = ownedBalls.filter((entryId) => entryId !== id);
        delete ballCounts[id];
        const eqIdx = equippedBalls.indexOf(id);
        if (eqIdx !== -1) {
          equippedBalls = [...equippedBalls];
          equippedBalls[eqIdx] = cloneId;
        }
      }
      if (typeof ballLevels[cloneId] !== 'number' || ballLevels[cloneId] < 1) {
        ballLevels[cloneId] = Math.max(1, Math.min(60, Math.floor(Number(ballLevels[id]) || 1)));
      }
    }
    ownedBalls = normalizeOwnedBalls(ownedBalls);
    ballCounts = normalizeBallCounts(ballCounts, ownedBalls);
    equippedBalls = normalizeEquippedBalls(equippedBalls, ownedBalls, ballCounts, maxEquippedSlots);
  }

  ownedBalls.forEach((id) => {
    if (typeof ballLevels[id] !== 'number' || ballLevels[id] < 1) {
      ballLevels[id] = 1;
    }
  });
  const clonedBalls = {};
  const endlessBestWave =
    typeof parsed.endlessBestWave === 'number'
      ? Math.max(0, Math.floor(parsed.endlessBestWave))
      : 0;
  const claimedEndlessWeeks = Array.isArray(parsed.claimedEndlessWeeks)
    ? Array.from(
        new Set(
          parsed.claimedEndlessWeeks.filter(
            (w) => typeof w === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(w)
          )
        )
      )
    : [];
  const claimedAdminPostIds = Array.isArray(parsed.claimedAdminPostIds)
    ? Array.from(
        new Set(
          parsed.claimedAdminPostIds.filter((id) => typeof id === 'string' && id.trim().length > 0)
        )
      ).slice(-300)
    : [];
  const storyWatchedChapters = normalizeWatchedStoryChapters(parsed.storyWatchedChapters);
  const storyClearedStages = normalizeClearedStoryStages(parsed.storyClearedStages);
  const storyHardClearedStages = normalizeClearedStoryStages(parsed.storyHardClearedStages);
  const mutatedBallCounts = normalizeMutatedBallCounts(parsed.mutatedBallCounts);

  const cleanProfile = {
    username,
    pixels,
    volume,
    buttonKeyboard,
    partyInvitesEnabled,
    tradeRequestsEnabled,
    screenScale,
    bgTheme,
    boostInventory,
    activeCoinBoost,
    activePresentBoost,
    activeLuckBoost,
    presents,
    pochibukuro,
    crates,
    ownedItems,
    equippedItems,
    adventClaimedDays,
    ownedBalls,
    ballCounts,
    equippedBalls,
    pityWins,
    coins,
    ballLevels,
    mutatedBallCounts,
    clonedBalls,
    endlessBestWave,
    claimedEndlessWeeks,
    claimedAdminPostIds,
    storyWatchedChapters,
    storyClearedStages,
    storyHardClearedStages,
    playerLevel,
    playerXp,
    upgradeCores,
    upgrades,
    materials,
    craftItems,
  };
  return sanitizeOperatorClonedBalls(cleanProfile, {
    isOperator: isOperatorMode,
    isClonedFn: isClonedBallId,
    defaultBallId: DEFAULT_BALL_ID,
  }).profile;
}

function hasAnyClonedBallRef(raw) {
  if (!raw || typeof raw !== 'object') return false;
  if (Array.isArray(raw.ownedBalls) && raw.ownedBalls.some(isClonedBallId)) return true;
  if (Array.isArray(raw.equippedBalls) && raw.equippedBalls.some(isClonedBallId)) return true;
  if (raw.ballCounts && typeof raw.ballCounts === 'object' && Object.keys(raw.ballCounts).some(isClonedBallId)) return true;
  if (raw.ballLevels && typeof raw.ballLevels === 'object' && Object.keys(raw.ballLevels).some(isClonedBallId)) return true;
  return false;
}

let activePermanentBanRecord = null;
let permBanEnforcementInFlight = false;
let permBanReady = false;

function loadProfile() {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const wkKey = getProfileWebKeyStorageKey();
      if (wkKey) {
        raw = localStorage.getItem(wkKey);
      }
    }
    if (!raw) {
      return normalizeParsedProfile(null);
    }
    const rawParsed = JSON.parse(raw);
    const normalized = normalizeParsedProfile(rawParsed);
    lastKnownStorageProfileJson = raw;
    if (!isOperatorMode && hasAnyClonedBallRef(rawParsed)) {
      saveProfile(normalized);
    }
    return normalized;
  } catch {
    return normalizeParsedProfile(null);
  }
}

let webKeyBackupTimer = null;
let lastWebKeyBackupAtMs = 0;

function flushWebKeyBackupNow(nextProfile, { force = false } = {}) {
  if (typeof saveWebKeyProfileBackup !== 'function') return Promise.resolve({ ok: false });
  if (!force && isLikelyEmptyProfile(nextProfile)) {
    return Promise.resolve({ ok: true, skipped: true });
  }
  const wk = typeof getSelfVisitorId === 'function' ? sanitizeWebKey(getSelfVisitorId()) : '';
  if (!wk) return Promise.resolve({ ok: false });
  lastWebKeyBackupAtMs = Date.now();
  return saveWebKeyProfileBackup(wk, nextProfile, { force }).catch(() => ({ ok: false }));
}

function scheduleWebKeyBackup(nextProfile, delayMs = 1500) {
  if (typeof saveWebKeyProfileBackup !== 'function') return;
  if (isLikelyEmptyProfile(nextProfile)) return;
  if (webKeyBackupTimer) clearTimeout(webKeyBackupTimer);
  const effectiveDelay = Date.now() - lastWebKeyBackupAtMs > 12000 ? Math.min(delayMs, 400) : delayMs;
  webKeyBackupTimer = setTimeout(() => {
    webKeyBackupTimer = null;
    flushWebKeyBackupNow(nextProfile);
  }, effectiveDelay);
}

let lastKnownStorageProfileJson = '';

function saveProfile(nextProfile) {
  try {
    const serialized = JSON.stringify(nextProfile);
    localStorage.setItem(STORAGE_KEY, serialized);
    lastKnownStorageProfileJson = serialized;
    const wkKey = getProfileWebKeyStorageKey();
    if (wkKey) {
      localStorage.setItem(wkKey, serialized);
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof schedulePlayerInventorySync === 'function') {
    schedulePlayerInventorySync(nextProfile);
  }
  scheduleWebKeyBackup(nextProfile);
  if (permBanReady && typeof triggerPermanentBanIfViolated === 'function') {
    triggerPermanentBanIfViolated(nextProfile);
  }
}

function saveProfileOnBackground(nextProfile) {
  try {
    const serialized = JSON.stringify(nextProfile);
    const currentRaw = localStorage.getItem(STORAGE_KEY);
    // Avoid overwriting a newer profile written by another tab/restore while this tab was open
    if (currentRaw && lastKnownStorageProfileJson && currentRaw !== lastKnownStorageProfileJson) {
      return false;
    }
    if (currentRaw && isLikelyEmptyProfile(nextProfile)) {
      try {
        const currentParsed = normalizeParsedProfile(JSON.parse(currentRaw));
        if (!isLikelyEmptyProfile(currentParsed)) {
          return false;
        }
      } catch {
        // Ignore parse error on currentRaw
      }
    }
    if (currentRaw === serialized) {
      return false;
    }
  } catch {
    // Ignore storage read errors
  }
  saveProfile(nextProfile);
  return true;
}

function enforceNonOperatorCloneCleanup({ save = true, notify = false } = {}) {
  const res = sanitizeOperatorClonedBalls(profile, {
    isOperator: isOperatorMode,
    isClonedFn: isClonedBallId,
    defaultBallId: DEFAULT_BALL_ID,
  });
  if (!res.changed) return false;
  profile = res.profile;
  if (save) {
    saveProfile(profile);
  }
  if (typeof renderHud === 'function') renderHud();
  if (typeof currentScreen !== 'undefined' && currentScreen === 'equip' && typeof renderEquipScreen === 'function') {
    renderEquipScreen();
  }
  if (typeof currentPartyRoom !== 'undefined' && currentPartyRoom && typeof syncCurrentPartyMemberProfile === 'function') {
    syncCurrentPartyMemberProfile();
  }
  if (notify && typeof showAdminGrantToast === 'function') {
    showAdminGrantToast('オペレーター権限がないため、複製ボールを削除しました。');
  }
  return true;
}

// Web Audio API Sound Effects
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playClickSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.1 * scale, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  } catch {
    // Optional audio
  }
}

function playOpenSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.09);
    gain.gain.setValueAtTime(0.1 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  } catch {
    // Optional audio
  }
}

function playSaveSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);
      gain.gain.setValueAtTime(0.09 * scale, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.13);
    });
  } catch {
    // Optional audio
  }
}

function playClockAlarmSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.08, 0.16, 0.24, 0.32].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(920, now + delay);
      osc.frequency.setValueAtTime(1240, now + delay + 0.035);
      gain.gain.setValueAtTime(0.18 * scale, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + 0.075);
    });
  } catch {
    // Optional audio
  }
}

function playErrorSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(145, now + 0.12);
    gain.gain.setValueAtTime(0.08 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  } catch {
    // Optional audio
  }
}

function playAttackHitSound(vol, isStrong) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isStrong ? 'square' : 'triangle';
    osc.frequency.setValueAtTime(isStrong ? 380 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.11);
    gain.gain.setValueAtTime((isStrong ? 0.13 : 0.1) * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } catch {
    // Optional audio
  }
}

function playTitanEatSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Mechanical drill whirr
    const drillOsc = ctx.createOscillator();
    const drillGain = ctx.createGain();
    drillOsc.type = 'sawtooth';
    drillOsc.frequency.setValueAtTime(140, now);
    drillOsc.frequency.linearRampToValueAtTime(240, now + 0.14);
    drillOsc.frequency.exponentialRampToValueAtTime(75, now + 0.28);
    drillGain.gain.setValueAtTime(0.08 * scale, now);
    drillGain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
    drillOsc.connect(drillGain);
    drillGain.connect(ctx.destination);
    drillOsc.start(now);
    drillOsc.stop(now + 0.3);

    // Chomp snap
    const biteOsc = ctx.createOscillator();
    const biteGain = ctx.createGain();
    biteOsc.type = 'square';
    biteOsc.frequency.setValueAtTime(220, now + 0.09);
    biteOsc.frequency.exponentialRampToValueAtTime(62, now + 0.24);
    biteGain.gain.setValueAtTime(0.11 * scale, now + 0.09);
    biteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    biteOsc.connect(biteGain);
    biteGain.connect(ctx.destination);
    biteOsc.start(now + 0.09);
    biteOsc.stop(now + 0.26);
  } catch {
    // Optional audio
  }
}

function playHealSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.09 * scale, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.15);
    });
  } catch {
    // Optional audio
  }
}

function playKnockoutSound(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.22);
    gain.gain.setValueAtTime(0.11 * scale, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch {
    // Optional audio
  }
}

function playVictoryFanfare(vol) {
  try {
    const scale = clampVolume(vol) / 100;
    if (scale <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.1 * scale, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.19);
    });
  } catch {
    // Optional audio
  }
}

function renderAvatarCanvas(canvas, pixels) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, GRID_SIZE, GRID_SIZE);
  for (let i = 0; i < TOTAL_PIXELS; i++) {
    const x = i % GRID_SIZE;
    const y = Math.floor(i / GRID_SIZE);
    ctx.fillStyle = pixels[i] || DEFAULT_PIXEL_COLOR;
    ctx.fillRect(x, y, 1, 1);
  }
}

const BATTLE_SPEEDS = [1, 3];

function pickNextWord(prevRomaji) {
  const candidates = prevRomaji
    ? TYPING_WORDS.filter((w) => w.romaji !== prevRomaji)
    : TYPING_WORDS;
  return candidates[Math.floor(Math.random() * candidates.length)] || TYPING_WORDS[0];
}

// App State
let profile = loadProfile();
let currentScreen = 'home';
let isMatchmaking = false;
let battleSpeedIndex = 0;
let battleSessionCounter = 0;
let battleState = null;
let pendingResumeBattle = null;
let typingErrorTimer = null;
let equipMode = 'equip';
let ballSearchQuery = '';
let equipFeedbackTimer = null;
let shopTab = 'boost';
let shopFeedbackTimer = null;
let draftVolume = profile.volume;
let draftButtonKeyboard = Boolean(profile.buttonKeyboard);
let draftPartyInvitesEnabled = profile.partyInvitesEnabled !== false;
let draftTradeRequestsEnabled = profile.tradeRequestsEnabled !== false;
let draftScreenScale = clampScreenScale(profile.screenScale);
let draftBgTheme = normalizeBgTheme(profile.bgTheme);
let draftUsername = profile.username;
let draftPixels = [...profile.pixels];
let history = [];
let activeTab = 'settings';
let selectedColor = '#111827';
let currentTool = 'pen';
let mirrorX = false;
let isDrawing = false;
let strokeSnapshot = null;
let isAdminAuthenticated = false;
let surveyQuota = { used: 0, remaining: SURVEY_DAILY_LIMIT, limit: SURVEY_DAILY_LIMIT };
let surveySubView = 'form';
let isSurveyBusy = false;
let currentPartyRoom = null;
let partyRoomsList = [];
let partyChatMessages = [];
let isPartyChatHidden = false;
let unreadPartyChatCount = 0;
let isSendingPartyChat = false;
let isPartyActionBusy = false;
let partyFeedbackTimer = null;
let partyAnimQueue = Promise.resolve();
let lastHandledPartyRoundKey = '';
let lastHandledPartyMistakeKey = '';
let lastHandledPartySelfDestructKey = '';
let partyTurnWatchdogTimer = null;
let disconnectPartySse = null;
let allEndlessScores = [];
let unsubscribeEndlessLb = null;
let unclaimedGiftRewards = [];
let selectedUpgradeId = 'slot_add';
let upgradeInspectorFeedback = '';
let newsPosts = [];
let newsReactionSummary = {};
let unsubscribeNewsSub = null;
let isNewsPosting = false;
let isNewsReacting = false;
let liveEventState = createInactiveLiveEvent();
let eventRawPosts = [];
let eventRawReactions = [];
let eventPosts = [];
let eventReactionSummary = {};
let unsubscribeLiveEventSub = null;
let unsubscribeEventFeedSub = null;
let isEventStarting = false;
let isEventEnding = false;
let isEventConfirmingEnd = false;
let isEventPosting = false;
let isEventReacting = false;
let isEventDistributingCrate = false;
let eventLastActiveSessionId = '';
let giftFeedbackTimer = null;
let lastBoostTickAt = Date.now();
let lastBoostSaveAt = 0;

// Real-Time Trade & Offline Plaza State
const TRADE_MUTES_STORAGE_KEY = 'ball_typing_trade_mutes_v1';
let tradePlazaMode = 'online';
let tradeOnlinePlayers = [];
let pendingTradeRequest = null;
let tradeRequestTimerInterval = null;
let activeTradeSession = null;
let tradeCountdownInterval = null;
let tradeCoinInputDebounceTimer = null;
let tradeFeedbackTimer = null;
let isTradeRequestBusy = false;
let unsubscribeTradeOnline = null;
let unsubscribeTradeLifecycle = null;
let marketListings = [];
let unclaimedMarketSales = [];
let unsubscribeMarket = null;
let marketSellMode = 'ball';
let selectedMarketSellItemType = 'ball';
let selectedMarketSellBallId = '';
let tradePickerMode = 'balls';
let pendingMarketBuyListing = null;
let isMarketActionBusy = false;
let tradeMuteMap = (() => {
  try {
    const raw = localStorage.getItem(TRADE_MUTES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
})();

// DOM Elements
const screenScaleViewport = document.getElementById('screen-scale-viewport');
const appShellEl = document.getElementById('app-shell');
const topHudEl = document.querySelector('.top-hud');
const homeTopLeftActions = document.getElementById('home-top-left-actions');
const renamePromptBar = document.getElementById('rename-prompt-bar');
const renamePromptBtn = document.getElementById('rename-prompt-btn');
const openEnemyGuideBtn = document.getElementById('open-enemy-guide-btn');
const openAdminCrownBtn = document.getElementById('open-admin-crown-btn');
const openPresenceBtn = document.getElementById('open-presence-btn');
const openSurveyBtn = document.getElementById('open-survey-btn');
const openNewsBtn = document.getElementById('open-news-btn');
const openEventBtn = document.getElementById('open-event-btn');
const eventLiveDot = document.getElementById('event-live-dot');
const liveEventBanner = document.getElementById('live-event-banner');
const liveEventBannerBtn = document.getElementById('live-event-banner-btn');
const liveEventBannerName = document.getElementById('live-event-banner-name');
const liveEventBannerMeta = document.getElementById('live-event-banner-meta');
const homeScreenEl = document.getElementById('home-screen');
const modeScreenEl = document.getElementById('mode-screen');
const endlessScreenEl = document.getElementById('endless-screen');
const storyScreenEl = document.getElementById('story-screen');
const partyScreenEl = document.getElementById('party-screen');
const shopScreenEl = document.getElementById('shop-screen');
const equipScreenEl = document.getElementById('equip-screen');
const tradeScreenEl = document.getElementById('trade-screen');
const battleScreenEl = document.getElementById('battle-screen');
const equipBackBtn = document.getElementById('equip-back-btn');
const openPlayBtn = document.getElementById('open-play-btn');
const openShopBtn = document.getElementById('open-shop-btn');
const openUpgradeBtn = document.getElementById('open-upgrade-btn');
const upgradeScreenEl = document.getElementById('upgrade-screen');
const openIndexBtn = document.getElementById('open-index-btn');
const openUpdatesBtn = document.getElementById('open-updates-btn');
const openStoryMoviesBtn = document.getElementById('open-story-movies-btn');
const homeMoreMenuBtn = document.getElementById('home-more-menu-btn');
const homeMoreMenuPanel = document.getElementById('home-more-menu-panel');
const indexScreenEl = document.getElementById('index-screen');
const indexProgressTextEl = document.getElementById('index-progress-text');
const indexProgressBarEl = document.getElementById('index-progress-bar');
const indexFilterBarEl = document.getElementById('index-filter-bar');
const indexStatusMsgEl = document.getElementById('index-status-msg');
const indexSectionsEl = document.getElementById('index-sections');
const updatesScreenEl = document.getElementById('updates-screen');
const updatesCurrentVersionEl = document.getElementById('updates-current-version');
const updatesReelTabsEl = document.getElementById('updates-reel-tabs');
const updatesStageScreenEl = document.getElementById('updates-stage-screen');
const updatesReelBadgeEl = document.getElementById('updates-reel-badge');
const updatesSceneCounterEl = document.getElementById('updates-scene-counter');
const updatesStageBodyEl = document.getElementById('updates-stage-body');
const updatesCaptionTextEl = document.getElementById('updates-caption-text');
const updatesPrevSceneBtn = document.getElementById('updates-prev-scene-btn');
const updatesPlayPauseBtn = document.getElementById('updates-play-pause-btn');
const updatesNextSceneBtn = document.getElementById('updates-next-scene-btn');
const updatesTimelineTrackEl = document.getElementById('updates-timeline-track');
const updatesTimelineFillEl = document.getElementById('updates-timeline-fill');
const updatesSceneDotsEl = document.getElementById('updates-scene-dots');
const updatesFilterBarEl = document.getElementById('updates-filter-bar');
const updatesHistoryListEl = document.getElementById('updates-history-list');
const storyMoviesScreenEl = document.getElementById('story-movies-screen');
const storyMoviesEpTabsEl = document.getElementById('story-movies-ep-tabs');
const storyMovieStageLabelEl = document.getElementById('story-movie-stage-label');
const storyMovieEpTitleEl = document.getElementById('story-movie-ep-title');
const storyMovieSceneCounterEl = document.getElementById('story-movie-scene-counter');
const storyMovieViewportEl = document.getElementById('story-movie-viewport');
const storyMovieNarrationEl = document.getElementById('story-movie-narration');
const storyMovieLeftTeamEl = document.getElementById('story-movie-left-team');
const storyMovieRightTeamEl = document.getElementById('story-movie-right-team');
const storyMovieFxLayerEl = document.getElementById('story-movie-fx-layer');
const storyMovieDialogueWrapEl = document.getElementById('story-movie-dialogue-wrap');
const storyMovieDialogueBubbleEl = document.getElementById('story-movie-dialogue-bubble');
const storyMovieDialogueSpeakerEl = document.getElementById('story-movie-dialogue-speaker');
const storyMovieDialogueTextEl = document.getElementById('story-movie-dialogue-text');
const storyMovieTypingBarEl = document.getElementById('story-movie-typing-bar');
const storyMovieTypingBadgeEl = document.getElementById('story-movie-typing-badge');
const storyMovieTypingComboEl = document.getElementById('story-movie-typing-combo');
const storyMovieTypingKanaEl = document.getElementById('story-movie-typing-kana');
const storyMovieRomajiTypedEl = document.getElementById('story-movie-romaji-typed');
const storyMovieRomajiRestEl = document.getElementById('story-movie-romaji-rest');
const storyMovieTypingFillEl = document.getElementById('story-movie-typing-fill');
const storyMovieCaptionTextEl = document.getElementById('story-movie-caption-text');
const smRestartBtn = document.getElementById('sm-restart-btn');
const smPrevBtn = document.getElementById('sm-prev-btn');
const smPlayPauseBtn = document.getElementById('sm-play-pause-btn');
const smNextBtn = document.getElementById('sm-next-btn');
const smSpeedBtn = document.getElementById('sm-speed-btn');
const smTimelineTrackEl = document.getElementById('sm-timeline-track');
const smTimelineFillEl = document.getElementById('sm-timeline-fill');
const smSceneDotsEl = document.getElementById('sm-scene-dots');
const openTradeBtn = document.getElementById('open-trade-btn');
const openCraftBtn = document.getElementById('open-craft-btn');
const openEquipBtn = document.getElementById('open-equip-btn');
const craftScreenEl = document.getElementById('craft-screen');
const craftMaterialsBar = document.getElementById('craft-materials-bar');
const craftStatusMsg = document.getElementById('craft-status-msg');
const craftRecipeGrid = document.getElementById('craft-recipe-grid');
const craftTabButtons = Array.from(document.querySelectorAll('[data-craft-cat]'));
const tradeBackBtn = document.getElementById('trade-back-btn');
const tradeGuideBtn = document.getElementById('trade-guide-btn');
const tradeRefreshBtn = document.getElementById('trade-refresh-btn');
const tradePlazaSubtitleEl = document.getElementById('trade-plaza-subtitle');
const tradeTabOnlineBtn = document.getElementById('trade-tab-online-btn');
const tradeTabOfflineBtn = document.getElementById('trade-tab-offline-btn');
const tradeOnlinePanelEl = document.getElementById('trade-online-panel');
const tradeOfflinePanelEl = document.getElementById('trade-offline-panel');
const tradeStatusMsg = document.getElementById('trade-status-msg');
const tradeOnlineCountEl = document.getElementById('trade-online-count');
const tradeOnlineList = document.getElementById('trade-online-list');
const marketMyCountEl = document.getElementById('market-my-count');
const marketClaimGiftBtn = document.getElementById('market-claim-gift-btn');
const marketClaimableCountEl = document.getElementById('market-claimable-count');
const marketOpenSellBtn = document.getElementById('market-open-sell-btn');
const marketRarityFilterEl = document.getElementById('market-rarity-filter');
const marketPriceRangeEl = document.getElementById('market-price-range');
const marketPriceSortEl = document.getElementById('market-price-sort');
const marketMineOnlyToggle = document.getElementById('market-mine-only-toggle');
const marketListingCountEl = document.getElementById('market-listing-count');
const marketListingsGrid = document.getElementById('market-listings-grid');
const marketSellModal = document.getElementById('market-sell-modal');
const marketSellCloseBtn = document.getElementById('market-sell-close-btn');
const marketSellTabBallsBtn = document.getElementById('market-sell-tab-balls');
const marketSellTabCratesBtn = document.getElementById('market-sell-tab-crates');
const marketSellBallGrid = document.getElementById('market-sell-ball-grid');
const marketSellSelectedPreview = document.getElementById('market-sell-selected-preview');
const marketSellPriceInput = document.getElementById('market-sell-price-input');
const marketSellMinBadgeEl = document.getElementById('market-sell-min-badge');
const marketSellPresetsEl = document.getElementById('market-sell-presets');
const marketSellErrorEl = document.getElementById('market-sell-error');
const marketSellCancelBtn = document.getElementById('market-sell-cancel-btn');
const marketSellSubmitBtn = document.getElementById('market-sell-submit-btn');
const marketBuyConfirmModal = document.getElementById('market-buy-confirm-modal');
const marketBuyCloseBtn = document.getElementById('market-buy-close-btn');
const marketBuyPreview = document.getElementById('market-buy-preview');
const marketBuyBalanceInfo = document.getElementById('market-buy-balance-info');
const marketBuyErrorEl = document.getElementById('market-buy-error');
const marketBuyCancelBtn = document.getElementById('market-buy-cancel-btn');
const marketBuyConfirmBtn = document.getElementById('market-buy-confirm-btn');
const tradeGuideModal = document.getElementById('trade-guide-modal');
const tradeGuideCloseBtn = document.getElementById('trade-guide-close-btn');
const tradeGuideOkBtn = document.getElementById('trade-guide-ok-btn');
const marketCrateDetailModal = document.getElementById('market-crate-detail-modal');
const marketCrateDetailCloseBtn = document.getElementById('market-crate-detail-close-btn');
const marketCrateDetailOkBtn = document.getElementById('market-crate-detail-ok-btn');
const marketCrateDetailNameEl = document.getElementById('market-crate-detail-name');
const marketCrateDetailSvgEl = document.getElementById('market-crate-detail-svg');
const marketCrateDetailDescEl = document.getElementById('market-crate-detail-desc');
const marketCrateDetailDropsEl = document.getElementById('market-crate-detail-drops');
const tradeRequestBanner = document.getElementById('trade-request-banner');
const tradeRequestTimerEl = document.getElementById('trade-request-timer');
const tradeRequestSenderNameEl = document.getElementById('trade-request-sender-name');
const tradeRequestAcceptBtn = document.getElementById('trade-request-accept-btn');
const tradeRequestDeclineBtn = document.getElementById('trade-request-decline-btn');
const tradeRequestBlock5mBtn = document.getElementById('trade-request-block5m-btn');
const tradeRoomModal = document.getElementById('trade-room-modal');
const tradeRoomSessionStatus = document.getElementById('trade-room-session-status');
const tradeCountdownBanner = document.getElementById('trade-countdown-banner');
const tradeCountdownSecondsEl = document.getElementById('trade-countdown-seconds');
const tradePartnerNameEl = document.getElementById('trade-partner-name');
const tradePartnerRarityPill = document.getElementById('trade-partner-rarity-pill');
const tradePartnerBubbleEl = document.getElementById('trade-partner-bubble');
const tradePartnerSlotsEl = document.getElementById('trade-partner-slots');
const tradePartnerCratesEl = document.getElementById('trade-partner-crates');
const tradePartnerCoinsValEl = document.getElementById('trade-partner-coins-val');
const tradePartnerReadyBadge = document.getElementById('trade-partner-ready-badge');
const tradeSelfNameEl = document.getElementById('trade-self-name');
const tradeSelfRarityPill = document.getElementById('trade-self-rarity-pill');
const tradeSelfBubbleEl = document.getElementById('trade-self-bubble');
const tradeSelfSlotsEl = document.getElementById('trade-self-slots');
const tradeSelfCratesEl = document.getElementById('trade-self-crates');
const tradeAddCrateBtn = document.getElementById('trade-add-crate-btn');
const tradeSelfCoinsInput = document.getElementById('trade-self-coins-input');
const tradeSelfCoinBalanceEl = document.getElementById('trade-self-coin-balance');
const tradeSelfReadyBadge = document.getElementById('trade-self-ready-badge');
const tradePresetButtons = Array.from(document.querySelectorAll('[data-trade-preset]'));
const tradePresetWantBtn = document.getElementById('trade-preset-want-btn');
const tradeDeclineBtn = document.getElementById('trade-decline-btn');
const tradeAcceptBtn = document.getElementById('trade-accept-btn');
const tradeBallPickerModal = document.getElementById('trade-ball-picker-modal');
const tradeBallPickerCloseBtn = document.getElementById('trade-ball-picker-close-btn');
const tradePickTabBallsBtn = document.getElementById('trade-pick-tab-balls');
const tradePickTabCratesBtn = document.getElementById('trade-pick-tab-crates');
const tradePickerNoticeEl = document.getElementById('trade-picker-notice');
const tradeBallPickerGrid = document.getElementById('trade-ball-picker-grid');
const tradeWantPickerModal = document.getElementById('trade-want-picker-modal');
const tradeWantPickerCloseBtn = document.getElementById('trade-want-picker-close-btn');
const tradeWantPickerGrid = document.getElementById('trade-want-picker-grid');
const modeVsBtn = document.getElementById('mode-vs-btn');
const modeStoryBtn = document.getElementById('mode-story-btn');
const modeEndlessBtn = document.getElementById('mode-endless-btn');
const modePartyBtn = document.getElementById('mode-party-btn');

const storyScreenTitleEl = document.getElementById('story-screen-title');
const storyDiffNormalBtn = document.getElementById('story-diff-normal-btn');
const storyDiffHardBtn = document.getElementById('story-diff-hard-btn');
const storyChapter2BannerEl = document.getElementById('story-chapter2-banner');
const storyProgressSummaryEl = document.getElementById('story-progress-summary');
const storyMapBoardEl = document.getElementById('story-map-board');
const storyMapViewportEl = document.getElementById('story-map-viewport');
const storyMapScrollLeftBtn = document.getElementById('story-map-scroll-left');
const storyMapScrollRightBtn = document.getElementById('story-map-scroll-right');
const storyChapter1Btn = document.getElementById('story-chapter-1-btn');
const storyCh1StatusLabelEl = document.getElementById('story-ch1-status-label');
const storyCh1CtaEl = document.getElementById('story-ch1-cta');
const storyWatchBtn = document.getElementById('story-watch-btn');
const storyPlayerModal = document.getElementById('story-player-modal');
const storyPlayerTitleEl = document.getElementById('story-player-title');
const storyXBtn = document.getElementById('story-x-btn');
const storyCinemaStageEl = document.getElementById('story-cinema-stage');
const storySceneBadgeEl = document.getElementById('story-scene-badge');
const storySceneStepTextEl = document.getElementById('story-scene-step-text');
const storyStageActorsEl = document.getElementById('story-stage-actors');
const storyClashFxEl = document.getElementById('story-clash-fx');
const storyEndedBannerEl = document.getElementById('story-ended-banner');
const storyProgressFillEl = document.getElementById('story-progress-fill');
const storySpeakerNameEl = document.getElementById('story-speaker-name');
const storySceneTitleEl = document.getElementById('story-scene-title');
const storySceneTextEl = document.getElementById('story-scene-text');
const storyPrevBtn = document.getElementById('story-prev-btn');
const storyPlayPauseBtn = document.getElementById('story-playpause-btn');
const storyNextBtn = document.getElementById('story-next-btn');
const storyReplayBtn = document.getElementById('story-replay-btn');
const storyCloseBtn = document.getElementById('story-close-btn');
const storyPrepModal = document.getElementById('story-prep-modal');
const storyPrepXBtn = document.getElementById('story-prep-x-btn');
const storyPrepRewatchBtn = document.getElementById('story-prep-rewatch-btn');
const storyPrepCloseBtn = document.getElementById('story-prep-close-btn');
const storyArchiveModal = document.getElementById('story-archive-modal');
const storyArchiveXBtn = document.getElementById('story-archive-x-btn');
const storyArchiveListEl = document.getElementById('story-archive-list');
const storyArchiveCloseBtn = document.getElementById('story-archive-close-btn');
let activeStoryChapterId = '';
let activeStoryScenes = [];
let activeStorySceneIndex = 0;
let isStoryAutoPlaying = true;
let storySceneTimer = null;
const openNextBallGuideBtn = document.getElementById('open-next-ball-guide-btn');
const matchmakingOverlay = document.getElementById('matchmaking-overlay');
const matchmakingTextEl = matchmakingOverlay ? matchmakingOverlay.querySelector('.matchmaking-text') : null;

const openChristmasEventBtn = document.getElementById('open-christmas-event-btn');
const christmasEventScreenEl = document.getElementById('christmas-event-screen');
const xmasPlayBtn = document.getElementById('xmas-play-btn');
const xmasAdventBtn = document.getElementById('xmas-advent-btn');
const xmasShopBtn = document.getElementById('xmas-shop-btn');
const xmasFinalSaleBtn = document.getElementById('xmas-final-sale-btn');
const xmasComingSoonModal = document.getElementById('xmas-coming-soon-modal');
const xmasComingSoonXBtn = document.getElementById('xmas-coming-soon-x-btn');
const xmasComingSoonCloseBtn = document.getElementById('xmas-coming-soon-close-btn');

const openNewYearEventBtn = document.getElementById('open-newyear-event-btn');
const newYearEventScreenEl = document.getElementById('newyear-event-screen');
const newYearPlayBtn = document.getElementById('newyear-play-btn');
const newYearShopBtn = document.getElementById('newyear-shop-btn');
const newYearTaskBtn = document.getElementById('newyear-task-btn');
const newYearPrepModal = document.getElementById('newyear-prep-modal');
const newYearPrepTitleEl = document.getElementById('newyear-prep-title');
const newYearPrepLeadEl = document.getElementById('newyear-prep-lead');
const newYearPrepDescEl = document.getElementById('newyear-prep-desc');
const newYearPrepXBtn = document.getElementById('newyear-prep-x-btn');
const newYearPrepCloseBtn = document.getElementById('newyear-prep-close-btn');
const newYearShopScreenEl = document.getElementById('newyear-shop-screen');
const newYearShopPochibukuroBalanceEl = document.getElementById('newyear-shop-pochibukuro-balance');
const newYearShopStatusMsg = document.getElementById('newyear-shop-status-msg');
const newYearShopGrid = document.getElementById('newyear-shop-grid');

const christmasFinalSaleScreenEl = document.getElementById('christmas-final-sale-screen');
const finalSalePresentBalanceEl = document.getElementById('final-sale-present-balance');
const finalSaleStatusMsg = document.getElementById('final-sale-status-msg');
const finalSaleElfCampOwnedEl = document.getElementById('final-sale-elf-camp-owned');
const finalSaleElfCampIconEl = document.getElementById('final-sale-elf-camp-icon');
const finalSaleBuyElfCampBtn = document.getElementById('final-sale-buy-elf-camp-btn');
const finalSaleFrostDjOwnedEl = document.getElementById('final-sale-frost-dj-owned');
const finalSaleFrostDjIconEl = document.getElementById('final-sale-frost-dj-icon');
const finalSaleBuyFrostDjBtn = document.getElementById('final-sale-buy-frost-dj-btn');
let finalSaleFeedbackTimer = null;

const xmasDifficultyModal = document.getElementById('xmas-difficulty-modal');
const xmasDiffEasyBtn = document.getElementById('xmas-diff-easy-btn');
const xmasDiffNormalBtn = document.getElementById('xmas-diff-normal-btn');
const xmasDiffHardBtn = document.getElementById('xmas-diff-hard-btn');
const xmasDiffNightmareBtn = document.getElementById('xmas-diff-nightmare-btn');
const xmasDifficultyCloseBtn = document.getElementById('xmas-difficulty-close-btn');

const adventCalendarScreenEl = document.getElementById('advent-calendar-screen');
const adventPresentBalanceEl = document.getElementById('advent-present-balance');
const adventStatusMsg = document.getElementById('advent-status-msg');
const adventCalendarGrid = document.getElementById('advent-calendar-grid');

const christmasShopScreenEl = document.getElementById('christmas-shop-screen');
const xmasShopPresentBalanceEl = document.getElementById('xmas-shop-present-balance');
const xmasShopStatusMsg = document.getElementById('xmas-shop-status-msg');
const xmasShopGrid = document.getElementById('xmas-shop-grid');

const hudPlayerLevelEl = document.getElementById('hud-player-level');
const hudXpBarBtn = document.getElementById('hud-xp-bar-btn');
const hudXpFillEl = document.getElementById('hud-xp-fill');
const hudXpDetailEl = document.getElementById('hud-xp-detail');
const upgradePlayerLevelValEl = document.getElementById('upgrade-player-level-val');
const upgradePlayerXpValEl = document.getElementById('upgrade-player-xp-val');
const upgradeCoreCountValEl = document.getElementById('upgrade-core-count-val');
const upgradeHubCoreValEl = document.getElementById('upgrade-hub-core-val');
const upgradeNodesLayerEl = document.getElementById('upgrade-nodes-layer');
const upgradeInspIconEl = document.getElementById('upgrade-insp-icon');
const upgradeInspNameEl = document.getElementById('upgrade-insp-name');
const upgradeInspBranchEl = document.getElementById('upgrade-insp-branch');
const upgradeInspDescEl = document.getElementById('upgrade-insp-desc');
const upgradeInspLevelEl = document.getElementById('upgrade-insp-level');
const upgradeInspCurrentEl = document.getElementById('upgrade-insp-current');
const upgradeInspNextEl = document.getElementById('upgrade-insp-next');
const upgradeInspCostEl = document.getElementById('upgrade-insp-cost');
const upgradeInspFeedbackEl = document.getElementById('upgrade-insp-feedback');
const upgradeBuyBtnEl = document.getElementById('upgrade-buy-btn');

const boostPresentRow = document.getElementById('boost-present-row');
const boostPresentMult = document.getElementById('boost-present-mult');
const boostPresentName = document.getElementById('boost-present-name');
const boostPresentClock = document.getElementById('boost-present-clock');
const boostPresentState = document.getElementById('boost-present-state');
const boostLuckRow = document.getElementById('boost-luck-row');
const boostLuckMult = document.getElementById('boost-luck-mult');
const boostLuckName = document.getElementById('boost-luck-name');
const boostLuckCount = document.getElementById('boost-luck-count');
const boostLuckState = document.getElementById('boost-luck-state');

const endlessBestWaveEl = document.getElementById('endless-best-wave');
const endlessChallengeBtn = document.getElementById('endless-challenge-btn');
const endlessPartyBtn = document.getElementById('endless-party-btn');
const endlessCheckpointButtons = Array.from(document.querySelectorAll('[data-endless-start-wave]'));
const endlessWeekLabel = document.getElementById('endless-week-label');
const endlessLeaderboardList = document.getElementById('endless-leaderboard-list');
const endlessSelfRankNote = document.getElementById('endless-self-rank-note');
const endlessRewardRank1ArtEl = document.getElementById('endless-reward-rank1-art');

const newsModal = document.getElementById('news-modal');
const newsXBtn = document.getElementById('news-x-btn');
const newsAdminComposer = document.getElementById('news-admin-composer');
const newsTitleInput = document.getElementById('news-title-input');
const newsTitleCounter = document.getElementById('news-title-counter');
const newsContentInput = document.getElementById('news-content-input');
const newsContentCounter = document.getElementById('news-content-counter');
const newsWebOnlyToggle = document.getElementById('news-web-only-toggle');
const newsComposerFeedback = document.getElementById('news-composer-feedback');
const newsPostBtn = document.getElementById('news-post-btn');
const newsFeedFeedback = document.getElementById('news-feed-feedback');
const newsPostsList = document.getElementById('news-posts-list');

const eventModal = document.getElementById('event-modal');
const eventStatusBadge = document.getElementById('event-status-badge');
const eventXBtn = document.getElementById('event-x-btn');
const eventInactivePanel = document.getElementById('event-inactive-panel');
const eventStartForm = document.getElementById('event-start-form');
const eventNameInput = document.getElementById('event-name-input');
const eventNameCounter = document.getElementById('event-name-counter');
const eventStartFeedback = document.getElementById('event-start-feedback');
const eventStartBtn = document.getElementById('event-start-btn');
const eventInactiveEmpty = document.getElementById('event-inactive-empty');
const eventActivePanel = document.getElementById('event-active-panel');
const eventActiveName = document.getElementById('event-active-name');
const eventActiveMeta = document.getElementById('event-active-meta');
const eventEndControls = document.getElementById('event-end-controls');
const eventEndBtn = document.getElementById('event-end-btn');
const eventEndConfirmRow = document.getElementById('event-end-confirm-row');
const eventEndConfirmBtn = document.getElementById('event-end-confirm-btn');
const eventEndCancelBtn = document.getElementById('event-end-cancel-btn');
const eventParticipantsCount = document.getElementById('event-participants-count');
const eventParticipantsList = document.getElementById('event-participants-list');
const eventCrateForm = document.getElementById('event-crate-form');
const eventCrateSelect = document.getElementById('event-crate-select');
const eventCrateCountInput = document.getElementById('event-crate-count-input');
const eventCrateTargetMode = document.getElementById('event-crate-target-mode');
const eventCratePlayerWrap = document.getElementById('event-crate-player-wrap');
const eventCratePlayerSelect = document.getElementById('event-crate-player-select');
const eventCrateFeedback = document.getElementById('event-crate-feedback');
const eventCrateRefreshBtn = document.getElementById('event-crate-refresh-btn');
const eventCrateSendBtn = document.getElementById('event-crate-send-btn');
const eventPostComposer = document.getElementById('event-post-composer');
const eventPostTitleInput = document.getElementById('event-post-title-input');
const eventPostTitleCounter = document.getElementById('event-post-title-counter');
const eventPostContentInput = document.getElementById('event-post-content-input');
const eventPostContentCounter = document.getElementById('event-post-content-counter');
const eventPostFeedback = document.getElementById('event-post-feedback');
const eventPostSubmitBtn = document.getElementById('event-post-submit-btn');
const eventFeedFeedback = document.getElementById('event-feed-feedback');
const eventPostsList = document.getElementById('event-posts-list');
const eventEffectsPanel = document.getElementById('event-effects-panel');
const eventEffectRamoStatus = document.getElementById('event-effect-ramo-status');
const eventEffectRamoToggleBtn = document.getElementById('event-effect-ramo-toggle-btn');
const eventEffectFeedback = document.getElementById('event-effect-feedback');
const ramoAdminEffectFab = document.getElementById('ramo-admin-effect-fab');
const ramoAdminEffectModal = document.getElementById('ramo-admin-effect-modal');
const ramoAdminEffectXBtn = document.getElementById('ramo-admin-effect-x-btn');
const ramoAdminEffectCloseBtn = document.getElementById('ramo-admin-effect-close-btn');
const adminRemoveListModal = document.getElementById('admin-remove-list-modal');
const adminRemoveListXBtn = document.getElementById('admin-remove-list-x-btn');
const adminRemoveListFeedback = document.getElementById('admin-remove-list-feedback');
const adminRemovePlayersView = document.getElementById('admin-remove-players-view');
const adminRemovePlayerSearch = document.getElementById('admin-remove-player-search');
const adminRemoveRefreshBtn = document.getElementById('admin-remove-refresh-btn');
const adminRemovePlayersList = document.getElementById('admin-remove-players-list');
const adminRemoveBallsView = document.getElementById('admin-remove-balls-view');
const adminRemoveBackBtn = document.getElementById('admin-remove-back-btn');
const adminRemoveTargetName = document.getElementById('admin-remove-target-name');
const adminRemoveTargetSummary = document.getElementById('admin-remove-target-summary');
const adminRemoveUnsyncedPanel = document.getElementById('admin-remove-unsynced-panel');
const adminRemoveManualBallSelect = document.getElementById('admin-remove-manual-ball-select');
const adminRemoveManualPickBtn = document.getElementById('admin-remove-manual-pick-btn');
const adminRemoveBallsGrid = document.getElementById('admin-remove-balls-grid');
const adminRemoveConfirmPanel = document.getElementById('admin-remove-confirm-panel');
const adminRemoveSelectedName = document.getElementById('admin-remove-selected-name');
const adminRemoveSelectedOwned = document.getElementById('admin-remove-selected-owned');
const adminRemoveDecBtn = document.getElementById('admin-remove-dec-btn');
const adminRemoveCountInput = document.getElementById('admin-remove-count-input');
const adminRemoveIncBtn = document.getElementById('admin-remove-inc-btn');
const adminRemoveAllBtn = document.getElementById('admin-remove-all-btn');
const adminRemoveCancelBtn = document.getElementById('admin-remove-cancel-btn');
const adminRemoveExecBtn = document.getElementById('admin-remove-exec-btn');

const partyFeedbackMsg = document.getElementById('party-feedback-msg');
const partyHubView = document.getElementById('party-hub-view');
const partyRoomView = document.getElementById('party-room-view');
const partyRoomNameInput = document.getElementById('party-room-name-input');
const partyCreateBtn = document.getElementById('party-create-btn');
const partyRefreshRoomsBtn = document.getElementById('party-refresh-rooms-btn');
const partyRoomList = document.getElementById('party-room-list');
const partyCurrentRoomName = document.getElementById('party-current-room-name');
const partyMemberCountBadge = document.getElementById('party-member-count-badge');
const partyHighestRarityBadge = document.getElementById('party-highest-rarity-badge');
const partyLeaveRoomBtn = document.getElementById('party-leave-room-btn');
const partyInviteOpenBtn = document.getElementById('party-invite-open-btn');
const partyMembersList = document.getElementById('party-members-list');
const partyStartVsBtn = document.getElementById('party-start-vs-btn');
const partyStartEndlessBtn = document.getElementById('party-start-endless-btn');
const partyWaitingLeaderMsg = document.getElementById('party-waiting-leader-msg');

const partyChatUnreadBadge = document.getElementById('party-chat-unread-badge');
const partyChatToggleBtn = document.getElementById('party-chat-toggle-btn');
const partyChatBody = document.getElementById('party-chat-body');
const partyChatMessagesEl = document.getElementById('party-chat-messages');
const partyChatForm = document.getElementById('party-chat-form');
const partyChatInput = document.getElementById('party-chat-input');
const partyChatSendBtn = document.getElementById('party-chat-send-btn');

const battlePartyChatPanel = document.getElementById('battle-party-chat-panel');
const battlePartyChatUnreadBadge = document.getElementById('battle-party-chat-unread');
const battlePartyChatToggleBtn = document.getElementById('battle-party-chat-toggle');
const battlePartyChatBody = document.getElementById('battle-party-chat-body');
const battlePartyChatMsgs = document.getElementById('battle-party-chat-msgs');
const battlePartyChatForm = document.getElementById('battle-party-chat-form');
const battlePartyChatInput = document.getElementById('battle-party-chat-input');

const partyEndlessStartModal = document.getElementById('party-endless-start-modal');
const partyEndlessStartXBtn = document.getElementById('party-endless-start-x-btn');
const partyEndlessStartCloseBtn = document.getElementById('party-endless-start-close-btn');
const partyEndlessCheckpointButtons = Array.from(document.querySelectorAll('[data-party-start-wave]'));

const partyInviteToastStack = document.getElementById('party-invite-toast-stack');
const partyInviteModal = document.getElementById('party-invite-modal');
const partyInviteXBtn = document.getElementById('party-invite-x-btn');
const partyInviteCloseBtn = document.getElementById('party-invite-close-btn');
const partyInviteRefreshBtn = document.getElementById('party-invite-refresh-btn');
const partyInviteFeedback = document.getElementById('party-invite-feedback');
const partyInviteUserList = document.getElementById('party-invite-user-list');

const battleSpeedBtn = document.getElementById('battle-speed-btn');
const battleTypingBox = document.getElementById('battle-typing-box');
const blizzardModePanel = document.getElementById('blizzard-mode-panel');
const blizzardChargePill = document.getElementById('blizzard-charge-pill');
const blizzardModeBtns = document.getElementById('blizzard-mode-btns');
const blizzardModeAttackBtn = document.getElementById('blizzard-mode-attack-btn');
const blizzardModeChargeBtn = document.getElementById('blizzard-mode-charge-btn');
const blizzardStormReadyNote = document.getElementById('blizzard-storm-ready-note');
const titanAdminSelfDestructPanel = document.getElementById('titan-admin-self-destruct-panel');
const titanAdminSelfDestructBtn = document.getElementById('titan-admin-self-destruct-btn');
const blackOreTimeStopPanel = document.getElementById('black-ore-timestop-panel');
const blackOreTimeStopBtn = document.getElementById('black-ore-timestop-btn');
const battleWaveBadge = document.getElementById('battle-wave-badge');
const battleTurnBadge = document.getElementById('battle-turn-badge');
const typingComboBadge = document.getElementById('typing-combo-badge');
const typingShieldEmblem = document.getElementById('typing-shield-emblem');
const typingShieldValue = document.getElementById('typing-shield-value');
const typingKanaEl = document.getElementById('typing-kana');
const typingRomajiEl = document.getElementById('typing-romaji');
const mobileTypingInput = document.getElementById('mobile-typing-input');
const battleFxLayer = document.getElementById('battle-fx-layer');
const enemyTerritoryEl = document.getElementById('enemy-territory');
const playerTerritoryEl = document.getElementById('player-territory');
const battleButtonKeyboard = document.getElementById('battle-button-keyboard');
const kbKeyButtons = Array.from(document.querySelectorAll('[data-kb-key]'));

const boostTimerWidget = document.getElementById('boost-timer-widget');
const boostCoinRow = document.getElementById('boost-coin-row');
const boostTimerMult = document.getElementById('boost-timer-mult');
const boostTimerName = document.getElementById('boost-timer-name');
const boostTimerClock = document.getElementById('boost-timer-clock');
const boostTimerState = document.getElementById('boost-timer-state');

const shopTabBoostBtn = document.getElementById('shop-tab-boost');
const shopTabCrateBtn = document.getElementById('shop-tab-crate');
const shopTabBallBtn = document.getElementById('shop-tab-ball');
const shopTabItemBtn = document.getElementById('shop-tab-item');
const shopPanelBoost = document.getElementById('shop-panel-boost');
const shopPanelCrate = document.getElementById('shop-panel-crate');
const shopPanelBall = document.getElementById('shop-panel-ball');
const shopPanelItem = document.getElementById('shop-panel-item');
const shopBoostGrid = document.getElementById('shop-boost-grid');
const shopCrateGrid = document.getElementById('shop-crate-grid');
const shopBallGrid = document.getElementById('shop-ball-grid');
const shopStatusMsg = document.getElementById('shop-status-msg');

const battleResultModal = document.getElementById('battle-result-modal');
const battleResultHeader = document.getElementById('battle-result-header');
const battleResultTitle = document.getElementById('battle-result-title');
const battleResultSummary = document.getElementById('battle-result-summary');
const battleRewardSection = document.getElementById('battle-reward-section');
const battleRewardGrid = document.getElementById('battle-reward-grid');
const battleRewardClaimedMsg = document.getElementById('battle-reward-claimed-msg');
const battleArenaEl = document.querySelector('.battle-arena');
const dragonGliderCutsceneEl = document.getElementById('dragon-glider-cutscene');
const dragonGliderActorLabelEl = document.getElementById('dragon-glider-actor-label');
const hatsuhinodeCutsceneEl = document.getElementById('hatsuhinode-cutscene');
const hatsuhinodeActorLabelEl = document.getElementById('hatsuhinode-actor-label');
const battleRetryBtn = document.getElementById('battle-retry-btn');
const battleResultNextBtn = document.getElementById('battle-result-next-btn');
const battleResultPartyRoomBtn = document.getElementById('battle-result-party-room-btn');
const battleResultEquipBtn = document.getElementById('battle-result-equip-btn');
const battleResultHomeBtn = document.getElementById('battle-result-home-btn');

const equipModeEquipBtn = document.getElementById('equip-mode-equip-btn');
const equipModeInfoBtn = document.getElementById('equip-mode-info-btn');
const equipModeLevelupBtn = document.getElementById('equip-mode-levelup-btn');
const equipModeItemsBtn = document.getElementById('equip-mode-items-btn');
const equipSectionTop = document.getElementById('equip-section-top');
const equipSectionBottom = document.getElementById('equip-section-bottom');
const equipItemsPanel = document.getElementById('equip-items-panel');
const equipActiveBoostBanner = document.getElementById('equip-active-boost-banner');
const equipBoostGrid = document.getElementById('equip-boost-grid');
const equipItemDetailModal = document.getElementById('equip-item-detail-modal');
const equipItemDetailName = document.getElementById('equip-item-detail-name');
const equipItemDetailXBtn = document.getElementById('equip-item-detail-x-btn');
const equipItemDetailCloseBtn = document.getElementById('equip-item-detail-close-btn');
const equipItemDetailIcon = document.getElementById('equip-item-detail-icon');
const equipItemDetailBadges = document.getElementById('equip-item-detail-badges');
const equipItemDetailOwned = document.getElementById('equip-item-detail-owned');
const equipItemDetailDesc = document.getElementById('equip-item-detail-desc');
const equipItemDetailSub = document.getElementById('equip-item-detail-sub');
const equipItemDetailFeedback = document.getElementById('equip-item-detail-feedback');
const equipItemDetailActionBtn = document.getElementById('equip-item-detail-action-btn');
const equipItemDetailUse10Btn = document.getElementById('equip-item-detail-use-10-btn');
const equipItemDetailUse100Btn = document.getElementById('equip-item-detail-use-100-btn');
let activeEquipItemDetailId = null;

const crateOpenModal = document.getElementById('crate-open-modal');
const crateOpenTitle = document.getElementById('crate-open-title');
const crateOpenXBtn = document.getElementById('crate-open-x-btn');
const crateOpenCloseBtn = document.getElementById('crate-open-close-btn');
const crateOpenHeroIcon = document.getElementById('crate-open-hero-icon');
const crateOpenOwnedPill = document.getElementById('crate-open-owned-pill');
const crateOpenHeroDesc = document.getElementById('crate-open-hero-desc');
const crateOpen1Btn = document.getElementById('crate-open-1-btn');
const crateOpen3Btn = document.getElementById('crate-open-3-btn');
const crateOpenAllBtn = document.getElementById('crate-open-all-btn');
const crateOpenFeedback = document.getElementById('crate-open-feedback');
const crateResultSection = document.getElementById('crate-result-section');
const crateResultGrid = document.getElementById('crate-result-grid');
let activeCrateId = CHRISTMAS_CRATE_ID;
const equipTopHint = document.getElementById('equip-top-hint');
const equipBottomHint = document.getElementById('equip-bottom-hint');
const equipStatusMsg = document.getElementById('equip-status-msg');
const equippedCountText = document.getElementById('equipped-count-text');
const ownedCountText = document.getElementById('owned-count-text');
const equippedSlotsGrid = document.getElementById('equipped-slots-grid');
const ownedBallsGrid = document.getElementById('owned-balls-grid');
const ballSearchInput = document.getElementById('ball-search-input');

const ballDetailModal = document.getElementById('ball-detail-modal');
const ballDetailName = document.getElementById('ball-detail-name');
const ballDetailXBtn = document.getElementById('ball-detail-x-btn');
const ballDetailCloseBtn = document.getElementById('ball-detail-close-btn');
const ballDetailAdminDeleteBtn = document.getElementById('ball-detail-admin-delete-btn');
const ballDetailHero = document.getElementById('ball-detail-hero');
const ballDetailSprite = document.getElementById('ball-detail-sprite');
const ballDetailRarity = document.getElementById('ball-detail-rarity');
const ballDetailLevel = document.getElementById('ball-detail-level');
const ballDetailCloneTag = document.getElementById('ball-detail-clone-tag');
const ballDetailOwnership = document.getElementById('ball-detail-ownership');
const ballDetailAttribute = document.getElementById('ball-detail-attribute');
const ballDetailCreatorTag = document.getElementById('ball-detail-creator-tag');
const ballDetailHp = document.getElementById('ball-detail-hp');
const ballDetailAtk = document.getElementById('ball-detail-atk');
const ballDetailAbilityTitle = document.getElementById('ball-detail-ability-title');
const ballDetailAbilityDesc = document.getElementById('ball-detail-ability-desc');

const adminDeleteConfirmModal = document.getElementById('admin-delete-confirm-modal');
const adminDeleteXBtn = document.getElementById('admin-delete-x-btn');
const adminDeleteCancelBtn = document.getElementById('admin-delete-cancel-btn');
const adminDeleteConfirmBtn = document.getElementById('admin-delete-confirm-btn');
const adminDeleteConfirmText = document.getElementById('admin-delete-confirm-text');
let activeBallDetailTarget = null;

const ballLevelupModal = document.getElementById('ball-levelup-modal');
const ballLevelupName = document.getElementById('ball-levelup-name');
const ballLevelupXBtn = document.getElementById('ball-levelup-x-btn');
const ballLevelupCloseBtn = document.getElementById('ball-levelup-close-btn');
const ballLevelupHero = document.getElementById('ball-levelup-hero');
const ballLevelupSprite = document.getElementById('ball-levelup-sprite');
const ballLevelupRarity = document.getElementById('ball-levelup-rarity');
const ballLevelupLevel = document.getElementById('ball-levelup-level');
const ballLevelupCloneTag = document.getElementById('ball-levelup-clone-tag');
const ballLevelupHp = document.getElementById('ball-levelup-hp');
const ballLevelupAtk = document.getElementById('ball-levelup-atk');
const ballLevelupCost = document.getElementById('ball-levelup-cost');
const ballLevelupFeedback = document.getElementById('ball-levelup-feedback');
const ballLevelupActionBtn = document.getElementById('ball-levelup-action-btn');

const hudGiftBtn = document.getElementById('hud-gift-btn');
const hudGiftBadge = document.getElementById('hud-gift-badge');
const giftModal = document.getElementById('gift-modal');
const giftXBtn = document.getElementById('gift-x-btn');
const giftCloseBtn = document.getElementById('gift-close-btn');
const giftListEl = document.getElementById('gift-list');
const giftEmptyMsg = document.getElementById('gift-empty-msg');
const giftFeedbackMsg = document.getElementById('gift-feedback-msg');
const giftAdminPostsSection = document.getElementById('gift-admin-posts-section');
const giftAdminPostsList = document.getElementById('gift-admin-posts-list');

const hudAvatarCanvas = document.getElementById('hud-avatar-canvas');
const hudUsernameEl = document.getElementById('hud-username');
const hudVerifiedBadge = document.getElementById('hud-verified-badge');
const openSettingsBtn = document.getElementById('open-settings-btn');

const noticeModal = document.getElementById('notice-modal');
const noticeCloseBtn = document.getElementById('notice-close-btn');

const settingsModal = document.getElementById('settings-modal');
const settingsXBtn = document.getElementById('settings-x-btn');
const settingsCancelBtn = document.getElementById('settings-cancel-btn');
const settingsSaveBtn = document.getElementById('settings-save-btn');

const tabBtnSettings = document.getElementById('tab-btn-settings');
const tabBtnProfile = document.getElementById('tab-btn-profile');
const tabLabelProfile = document.getElementById('tab-label-profile');
const panelSettings = document.getElementById('panel-settings');
const panelProfile = document.getElementById('panel-profile');

const volumeIconWrap = document.getElementById('volume-icon-wrap');
const volumeBadge = document.getElementById('volume-badge');
const volumeSlider = document.getElementById('volume-slider');
const buttonKeyboardToggle = document.getElementById('button-keyboard-toggle');
const partyInvitesToggle = document.getElementById('party-invites-toggle');
const tradeRequestsToggle = document.getElementById('trade-requests-toggle');
const screenScaleSlider = document.getElementById('screen-scale-slider');
const screenScaleBadge = document.getElementById('screen-scale-badge');
const themeClassicBtn = document.getElementById('theme-classic-btn');

const previewAvatarCanvas = document.getElementById('preview-avatar-canvas');
const previewUsernameEl = document.getElementById('preview-username');
const previewVerifiedBadge = document.getElementById('preview-verified-badge');
const usernameInput = document.getElementById('username-input');
const usernameCounter = document.getElementById('username-counter');
const usernameHint = document.getElementById('username-hint');
const webkeyDisplayInput = document.getElementById('webkey-display-input');
const webkeySaveBtn = document.getElementById('webkey-save-btn');
const webkeyCopyBtn = document.getElementById('webkey-copy-btn');
const webkeyRestoreInput = document.getElementById('webkey-restore-input');
const webkeyRestoreBtn = document.getElementById('webkey-restore-btn');
const webkeyFeedback = document.getElementById('webkey-feedback');

const mirrorBtn = document.getElementById('mirror-btn');
const undoBtn = document.getElementById('undo-btn');
const clearBtn = document.getElementById('clear-btn');
const toolButtons = Array.from(document.querySelectorAll('[data-tool]'));
const pixelGridEl = document.getElementById('pixel-grid');
const freeColorInput = document.getElementById('free-color-input');
const freeColorHex = document.getElementById('free-color-hex');
const colorSwatchesEl = document.getElementById('color-swatches');

const enemyGuideModal = document.getElementById('enemy-guide-modal');
const enemyGuideXBtn = document.getElementById('enemy-guide-x-btn');
const enemyGuideCloseBtn = document.getElementById('enemy-guide-close-btn');

const surveyModal = document.getElementById('survey-modal');
const surveyXBtn = document.getElementById('survey-x-btn');
const surveyQuotaBadge = document.getElementById('survey-quota-badge');
const surveyForm = document.getElementById('survey-form');
const surveyContentInput = document.getElementById('survey-content-input');
const surveyContentCounter = document.getElementById('survey-content-counter');
const surveyFeedbackMsg = document.getElementById('survey-feedback-msg');
const surveySubmitBtn = document.getElementById('survey-submit-btn');
const openAdminSurveyBtn = document.getElementById('open-admin-survey-btn');
const adminListPanel = document.getElementById('admin-list-panel');
const adminRefreshBtn = document.getElementById('admin-refresh-btn');
const adminListStatus = document.getElementById('admin-list-status');
const adminSurveyList = document.getElementById('admin-survey-list');
const adminBackFromListBtn = document.getElementById('admin-back-from-list-btn');

const adminCrownModal = document.getElementById('admin-crown-modal');
const adminCrownXBtn = document.getElementById('admin-crown-x-btn');
const crownUnverifiedView = document.getElementById('crown-unverified-view');
const crownVerifiedView = document.getElementById('crown-verified-view');
const crownCodeInput = document.getElementById('crown-code-input');
const crownCodeError = document.getElementById('crown-code-error');
const crownCancelBtn = document.getElementById('crown-cancel-btn');
const crownCodeSubmitBtn = document.getElementById('crown-code-submit-btn');
const crownLogoutBtn = document.getElementById('crown-logout-btn');
const crownDoneBtn = document.getElementById('crown-done-btn');
const openAdminCommandBtn = document.getElementById('open-admin-command-btn');

const adminCommandModal = document.getElementById('admin-command-modal');
const adminCommandXBtn = document.getElementById('admin-command-x-btn');
const adminCommandCloseBtn = document.getElementById('admin-command-close-btn');
const adminCmdScriptInput = document.getElementById('admin-cmd-script-input');
const adminCmdModeStatus = document.getElementById('admin-cmd-mode-status');
const adminCmdFeedback = document.getElementById('admin-cmd-feedback');
const adminCmdExecBtn = document.getElementById('admin-cmd-exec-btn');
const adminCmdBallList = document.getElementById('admin-cmd-ball-list');
const adminCmdPlayerPickerBtn = document.getElementById('admin-cmd-player-picker-btn');
const adminCmdEndlessPickerBtn = document.getElementById('admin-cmd-endless-picker-btn');
const adminCmdPlayerPicker = document.getElementById('admin-cmd-player-picker');
const adminCmdPlayerList = document.getElementById('admin-cmd-player-list');
const adminCmdEndlessPicker = document.getElementById('admin-cmd-endless-picker');
const adminCmdEndlessList = document.getElementById('admin-cmd-endless-list');
const adminTitleBanner = document.getElementById('admin-title-banner');
const adminTitleBannerText = document.getElementById('admin-title-banner-text');
const adminTitleBannerMeta = document.getElementById('admin-title-banner-meta');
const adminGrantToast = document.getElementById('admin-grant-toast');

const christmasProgressBar = document.getElementById('christmas-progress-bar');
const christmasProgressText = document.getElementById('christmas-progress-text');
const christmasProgressWrap = document.getElementById('christmas-progress-wrap');
const christmasAchievedBadge = document.getElementById('christmas-achieved-badge');

const adminLinkOverlay = document.getElementById('admin-link-overlay');
const adminLinkCard = document.getElementById('admin-link-card');
const adminLinkTitle = document.getElementById('admin-link-title');
const adminLinkBody = document.getElementById('admin-link-body');
const adminLinkDismissBtn = document.getElementById('admin-link-dismiss-btn');

const presenceModal = document.getElementById('presence-modal');
const presenceXBtn = document.getElementById('presence-x-btn');
const presenceCloseBtn = document.getElementById('presence-close-btn');
const presenceDayBadge = document.getElementById('presence-day-badge');
const presenceOnlineCount = document.getElementById('presence-online-count');
const presenceOnlineList = document.getElementById('presence-online-list');
const presenceTodayCount = document.getElementById('presence-today-count');
const presenceTodayList = document.getElementById('presence-today-list');

const nextBallGuideModal = document.getElementById('next-ball-guide-modal');
const nextBallGuideXBtn = document.getElementById('next-ball-guide-x-btn');
const nextBallGuideCloseBtn = document.getElementById('next-ball-guide-close-btn');
const nextBallTargetBanner = document.getElementById('next-ball-target-banner');
const nextBallProbCard = document.getElementById('next-ball-prob-card');
const nextBallWinsCard = document.getElementById('next-ball-wins-card');
const nextBallRuleNote = document.getElementById('next-ball-rule-note');

const openMaterialGuideBtn = document.getElementById('open-material-guide-btn');
const materialGuideModal = document.getElementById('material-guide-modal');
const materialGuideXBtn = document.getElementById('material-guide-x-btn');
const materialGuideCloseBtn = document.getElementById('material-guide-close-btn');
const materialGuideBoostBanner = document.getElementById('material-guide-boost-banner');
const materialGuideList = document.getElementById('material-guide-list');

const battleResumeModal = document.getElementById('battle-resume-modal');
const battleResumeSummary = document.getElementById('battle-resume-summary');
const battleResumeContinueBtn = document.getElementById('battle-resume-continue-btn');
const battleResumeHomeBtn = document.getElementById('battle-resume-home-btn');

const magicianChoiceModal = document.getElementById('magician-choice-modal');
const magicianSpellButtons = Array.from(document.querySelectorAll('[data-magician-spell]'));
let pendingMagicianResolver = null;

const pixelCells = [];
const swatchButtons = [];

function applyBgTheme(theme) {
  const normalized = normalizeBgTheme(theme);
  if (appShellEl) {
    appShellEl.dataset.theme = normalized;
  }
}

function applyScreenScale(scalePercent) {
  const clamped = clampScreenScale(scalePercent);
  const ratio = clamped / 100;
  if (screenScaleViewport) {
    screenScaleViewport.classList.toggle('is-screen-scaled', clamped < 100);
    screenScaleViewport.style.setProperty('--screen-scale', String(ratio));
  }
  if (currentScreen === 'battle' && battleState) {
    positionEatenUnitsAtEaterMouth();
  }
}

function isMatchBoostRunning() {
  return (
    currentScreen === 'battle' &&
    !isMatchmaking &&
    Boolean(battleState) &&
    battleState.turn !== 'finished' &&
    battleResultModal.classList.contains('hidden') &&
    battleResumeModal.classList.contains('hidden') &&
    document.visibilityState !== 'hidden'
  );
}

function renderBoostTimerWidget() {
  if (!boostTimerWidget) return;
  const activeCoin = normalizeActiveCoinBoost(profile.activeCoinBoost);
  const activeLuck = normalizeActiveLuckBoost(profile.activeLuckBoost);
  if (boostPresentRow) boostPresentRow.classList.add('hidden');
  if (!activeCoin && !activeLuck) {
    boostTimerWidget.classList.add('hidden');
    boostTimerWidget.classList.remove('is-running');
    if (boostCoinRow) boostCoinRow.classList.add('hidden');
    if (boostLuckRow) boostLuckRow.classList.add('hidden');
    return;
  }
  const running = isMatchBoostRunning();
  boostTimerWidget.classList.remove('hidden');
  boostTimerWidget.classList.toggle('is-running', Boolean(activeCoin && running));

  if (boostCoinRow) {
    boostCoinRow.classList.toggle('hidden', !activeCoin);
  }
  if (activeCoin) {
    if (boostTimerMult) boostTimerMult.textContent = `×${activeCoin.multiplier}`;
    if (boostTimerName) boostTimerName.textContent = activeCoin.name;
    if (boostTimerClock) boostTimerClock.textContent = formatBoostRemainingTime(activeCoin.remainingMs);
    if (boostTimerState) boostTimerState.textContent = running ? '試合中' : '待機中';
  }

  if (boostLuckRow) {
    boostLuckRow.classList.toggle('hidden', !activeLuck);
  }
  if (activeLuck) {
    if (boostLuckMult) boostLuckMult.textContent = `🍀 ×${activeLuck.multiplier}`;
    if (boostLuckName) boostLuckName.textContent = activeLuck.name;
    if (boostLuckCount) boostLuckCount.textContent = `残り${activeLuck.remainingCrates}個`;
    if (boostLuckState) boostLuckState.textContent = '低レアUP';
  }
}

function renderBattleKeyboardVisibility() {
  const showKeyboard = Boolean(profile.buttonKeyboard) && currentScreen === 'battle';
  if (battleButtonKeyboard) {
    battleButtonKeyboard.classList.toggle('hidden', !showKeyboard);
  }
  if (appShellEl) {
    appShellEl.classList.toggle('has-button-keyboard-battle', showKeyboard);
  }
}

function updateRenamePromptVisibility() {
  if (!renamePromptBar) return;
  const shouldShow = profile.username === DEFAULT_USERNAME && currentScreen !== 'battle';
  renamePromptBar.classList.toggle('hidden', !shouldShow);
}

function renderHud() {
  applyFormattedUsername(hudUsernameEl, profile.username);
  hudVerifiedBadge.classList.toggle('hidden', !isAdminAuthenticated);
  previewVerifiedBadge.classList.toggle('hidden', !isAdminAuthenticated);
  openAdminCrownBtn.classList.toggle('hud-crown-btn-verified', isAdminAuthenticated);
  if (battleResumeHomeBtn) {
    battleResumeHomeBtn.classList.toggle('hidden', !isAdminAuthenticated);
  }
  const hudCoinText = document.getElementById('hud-coin-text');
  if (hudCoinText) {
    hudCoinText.textContent = (profile.coins || 0).toLocaleString();
  }
  const pLevel = normalizePlayerLevel(profile.playerLevel);
  const pXp = normalizePlayerXp(profile.playerXp);
  const pReq = getXpRequiredForNextLevel(pLevel);
  const pCores = normalizeUpgradeCores(profile.upgradeCores);
  const pPct = Math.max(0, Math.min(100, (pXp / Math.max(1, pReq)) * 100));
  if (hudPlayerLevelEl) {
    hudPlayerLevelEl.textContent = `Lv.${pLevel}`;
  }
  if (hudXpFillEl) {
    hudXpFillEl.style.width = `${pPct.toFixed(1)}%`;
  }
  if (hudXpDetailEl) {
    hudXpDetailEl.textContent = `XP ${pXp.toLocaleString()} / ${pReq.toLocaleString()} · コア ${pCores.toLocaleString()}`;
  }
  if (hudXpBarBtn) {
    hudXpBarBtn.setAttribute(
      'aria-label',
      `レベル${pLevel} 経験値 ${pXp} / ${pReq} アップグレードコア ${pCores}個`
    );
  }
  if (finalSalePresentBalanceEl) {
    finalSalePresentBalanceEl.textContent = (profile.presents || 0).toLocaleString();
  }
  renderAvatarCanvas(hudAvatarCanvas, profile.pixels);
  hudAvatarCanvas.setAttribute('aria-label', `${profile.username}のアイコン`);
  updateRenamePromptVisibility();
  renderBoostTimerWidget();
  renderNewsComposerVisibility();
  renderLiveEventUI();
  if (currentScreen === 'upgrade') {
    renderUpgradeScreen();
  }
}

function getBallCardRarityClass(rarity) {
  if (rarity === 'boss') return 'ball-card-boss';
  if (rarity === 'mythic') return 'ball-card-mythic';
  if (rarity === 'godly') return 'ball-card-godly';
  if (rarity === 'admin') return 'ball-card-admin';
  return '';
}

function showFinalSaleFeedback(message) {
  if (!finalSaleStatusMsg) return;
  if (!message) {
    finalSaleStatusMsg.textContent = '';
    finalSaleStatusMsg.classList.add('hidden');
    return;
  }
  finalSaleStatusMsg.textContent = message;
  finalSaleStatusMsg.classList.remove('hidden');
  if (finalSaleFeedbackTimer) clearTimeout(finalSaleFeedbackTimer);
  finalSaleFeedbackTimer = setTimeout(() => {
    finalSaleStatusMsg.classList.add('hidden');
  }, 3400);
}

function renderFinalSaleScreen() {
  const presentBalance = Math.max(0, Math.floor(Number(profile.presents) || 0));
  const ownedCount = Math.max(0, Math.floor(Number(profile.ballCounts?.[FINAL_SALE_ELF_CAMP_BALL_ID]) || 0));
  const djOwnedCount = Math.max(0, Math.floor(Number(profile.ballCounts?.[FINAL_SALE_FROST_DJ_BALL_ID]) || 0));
  if (finalSalePresentBalanceEl) {
    finalSalePresentBalanceEl.textContent = presentBalance.toLocaleString();
  }
  if (finalSaleElfCampOwnedEl) {
    finalSaleElfCampOwnedEl.textContent = `所持: ${ownedCount}`;
  }
  if (finalSaleElfCampIconEl && !finalSaleElfCampIconEl.dataset.svgInjected) {
    finalSaleElfCampIconEl.innerHTML = BALL_CATALOG[FINAL_SALE_ELF_CAMP_BALL_ID]?.svg || '';
    finalSaleElfCampIconEl.dataset.svgInjected = '1';
  }
  if (finalSaleBuyElfCampBtn) {
    finalSaleBuyElfCampBtn.disabled = presentBalance < FINAL_SALE_ELF_CAMP_PRICE;
  }
  if (finalSaleFrostDjOwnedEl) {
    finalSaleFrostDjOwnedEl.textContent = `所持: ${djOwnedCount}`;
  }
  if (finalSaleFrostDjIconEl && !finalSaleFrostDjIconEl.dataset.svgInjected) {
    finalSaleFrostDjIconEl.innerHTML = BALL_CATALOG[FINAL_SALE_FROST_DJ_BALL_ID]?.svg || '';
    finalSaleFrostDjIconEl.dataset.svgInjected = '1';
  }
  if (finalSaleBuyFrostDjBtn) {
    finalSaleBuyFrostDjBtn.disabled = presentBalance < FINAL_SALE_FROST_DJ_PRICE;
  }
}

function showEquipFeedback(message) {
  equipStatusMsg.textContent = message;
  equipStatusMsg.classList.remove('hidden');
  if (equipFeedbackTimer) clearTimeout(equipFeedbackTimer);
  equipFeedbackTimer = setTimeout(() => {
    equipStatusMsg.classList.add('hidden');
  }, 2400);
}

function triggerShake(el) {
  if (!el) return;
  el.classList.remove('is-shaking');
  void el.offsetWidth;
  el.classList.add('is-shaking');
}

function unequipBallAtSlot(slotIndex, triggerEl) {
  if (profile.equippedBalls.length <= MIN_EQUIPPED_BALLS) {
    playErrorSound(profile.volume);
    triggerShake(triggerEl);
    showEquipFeedback('最低1つはボールを装備する必要があります');
    return;
  }
  playClickSound(profile.volume);
  const next = [...profile.equippedBalls];
  next.splice(slotIndex, 1);
  profile.equippedBalls = next;
  equipStatusMsg.classList.add('hidden');
  saveProfile(profile);
  renderEquipScreen();
}

function toggleEquipBall(ballId, triggerEl) {
  const ownedCount = profile.ballCounts[ballId] || 1;
  const maxAllowed = Math.min(MAX_SAME_BALL_EQUIP, ownedCount);
  const equippedCount = profile.equippedBalls.filter((id) => id === ballId).length;

  if (equippedCount < maxAllowed) {
    const maxSlots = getMaxEquippedSlots(profile);
    if (profile.equippedBalls.length >= maxSlots) {
      playErrorSound(profile.volume);
      triggerShake(triggerEl);
      showEquipFeedback(`装備できるボールは最大${maxSlots}つまでです`);
      return;
    }
    playOpenSound(profile.volume);
    profile.equippedBalls = [...profile.equippedBalls, ballId];
  } else if (ownedCount > MAX_SAME_BALL_EQUIP && equippedCount >= MAX_SAME_BALL_EQUIP) {
    playErrorSound(profile.volume);
    triggerShake(triggerEl);
    showEquipFeedback('同じボールは2体まで装備できます');
    return;
  } else {
    if (profile.equippedBalls.length <= MIN_EQUIPPED_BALLS) {
      playErrorSound(profile.volume);
      triggerShake(triggerEl);
      showEquipFeedback('最低1つはボールを装備する必要があります');
      return;
    }
    playClickSound(profile.volume);
    const removeIdx = profile.equippedBalls.lastIndexOf(ballId);
    if (removeIdx !== -1) {
      const next = [...profile.equippedBalls];
      next.splice(removeIdx, 1);
      profile.equippedBalls = next;
    }
  }

  equipStatusMsg.classList.add('hidden');
  saveProfile(profile);
  renderEquipScreen();
}

function createBallCardHTML(ball, footerLabel, options = {}) {
  const rarityInfo = RARITY_STYLES[ball.rarity] || RARITY_STYLES.common;
  const attrBadge =
    Array.isArray(ball.attributes) && ball.attributes.length > 0
      ? `<span class="ball-tag ball-tag-attr">${ball.attributes[0]}</span>`
      : '';
  const isCloned = Boolean(options.isCloned ?? ball.isCloned ?? isClonedBallId(ball.id));
  const showOriginalBadge = options.showOriginalBadge !== false;
  const variantBadge = isCloned
    ? '<span class="ball-tag ball-clone-tag">複製</span>'
    : showOriginalBadge
      ? '<span class="ball-tag ball-original-tag">純正</span>'
      : '';
  const isRamoMutated = Boolean(options.ramoMutated ?? ball.ramoMutated);
  const mutatedBadge = isRamoMutated
    ? '<span class="ball-tag ramo-mutated-badge">らも変異</span>'
    : '';
  const creatorBadge = ball.creatorTag
    ? `<span class="ball-tag ball-creator-tag">${ball.creatorTag}</span>`
    : '';
  return {
    bg: rarityInfo.cardBg,
    isRamoMutated,
    html: `
      <span class="ball-card-top">
        <span class="ball-tag">${rarityInfo.label}</span>
        ${mutatedBadge}
        ${attrBadge}
        ${creatorBadge}
        ${variantBadge}
        <span class="ball-tag ball-level-tag">Lv.${ball.level}</span>
      </span>
      <span class="ball-sprite-wrap">
        ${ball.svg}
      </span>
      <span class="ball-nameplate">${footerLabel}</span>
    `,
  };
}

function openBallDetailModal(ball) {
  playOpenSound(profile.volume);
  const isMarketPreview = Boolean(ball._forceDisplaySpec);
  const isOwned = !isMarketPreview && profile.ownedBalls.includes(ball.id);
  const displayBall = isMarketPreview ? ball : isOwned ? getBallWithCurrentLevel(ball) : ball;
  activeBallDetailTarget = displayBall;
  const rarityInfo = RARITY_STYLES[displayBall.rarity] || RARITY_STYLES.common;
  const isEquipped = !isMarketPreview && profile.equippedBalls.includes(displayBall.id);
  const isCloned = Boolean(displayBall.isCloned || isClonedBallId(displayBall.id));

  const isRamoMutated = Boolean(displayBall.ramoMutated);
  ballDetailName.textContent = `${isCloned ? `${displayBall.name}（複製）` : displayBall.name}${isRamoMutated ? '［らも変異］' : ''}`;
  ballDetailHero.style.background = rarityInfo.cardBg;
  ballDetailSprite.innerHTML = displayBall.svg;
  ballDetailSprite.classList.toggle('ramo-mutated-sprite', isRamoMutated);
  ballDetailRarity.textContent = rarityInfo.label;
  ballDetailLevel.textContent = `Lv.${displayBall.level}`;
  if (ballDetailCloneTag) {
    ballDetailCloneTag.classList.remove('ball-clone-tag', 'ball-original-tag');
    if (isOwned || isCloned || isMarketPreview) {
      ballDetailCloneTag.textContent = isCloned ? '複製' : '純正';
      ballDetailCloneTag.classList.add(isCloned ? 'ball-clone-tag' : 'ball-original-tag');
      ballDetailCloneTag.classList.remove('hidden');
    } else {
      ballDetailCloneTag.classList.add('hidden');
    }
  }
  ballDetailOwnership.textContent = isMarketPreview
    ? '出品中'
    : isEquipped
      ? '装備中'
      : isOwned
        ? '所持中'
        : '未所持';
  if (ballDetailAttribute) {
    if (Array.isArray(displayBall.attributes) && displayBall.attributes.length > 0) {
      ballDetailAttribute.textContent = `属性: ${displayBall.attributes.join('・')}`;
      ballDetailAttribute.classList.remove('hidden');
    } else {
      ballDetailAttribute.classList.add('hidden');
    }
  }
  if (ballDetailCreatorTag) {
    if (displayBall.creatorTag) {
      ballDetailCreatorTag.textContent = displayBall.creatorTag;
      ballDetailCreatorTag.classList.remove('hidden');
    } else {
      ballDetailCreatorTag.classList.add('hidden');
    }
  }
  ballDetailHp.textContent = formatStat(displayBall.hp);
  ballDetailAtk.textContent = formatAtkDisplay(displayBall.atk, displayBall);
  ballDetailAbilityTitle.textContent = displayBall.abilityTitle || '特殊能力';
  ballDetailAbilityDesc.textContent = displayBall.ability || '特殊能力なし';

  if (ballDetailAdminDeleteBtn) {
    ballDetailAdminDeleteBtn.classList.toggle('hidden', !(isAdminAuthenticated && isOwned));
  }

  ballDetailModal.classList.remove('hidden');
}

function closeBallDetailModal() {
  if (ballDetailModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  ballDetailModal.classList.add('hidden');
  activeBallDetailTarget = null;
}

function openAdminDeleteConfirmModal() {
  if (!isAdminAuthenticated || !activeBallDetailTarget || !adminDeleteConfirmModal) return;
  const targetId = activeBallDetailTarget.id;
  const totalInstances = Object.values(profile.ballCounts || {}).reduce(
    (sum, n) => sum + Math.max(0, Number(n) || 0),
    0
  );
  if (totalInstances <= 1) {
    playErrorSound(profile.volume);
    showEquipFeedback('最後の1体は削除できません');
    return;
  }
  const isCloned = Boolean(activeBallDetailTarget.isCloned || isClonedBallId(targetId));
  const label = `${activeBallDetailTarget.name}${isCloned ? '（複製）' : ''}`;
  const currentCount = profile.ballCounts?.[targetId] || 1;
  if (adminDeleteConfirmText) {
    adminDeleteConfirmText.textContent = `「${label}」（所持: ${currentCount}体）を1体削除しますか？`;
  }
  playOpenSound(profile.volume);
  adminDeleteConfirmModal.classList.remove('hidden');
}

function closeAdminDeleteConfirmModal() {
  if (!adminDeleteConfirmModal || adminDeleteConfirmModal.classList.contains('hidden')) return;
  adminDeleteConfirmModal.classList.add('hidden');
}

function executeAdminDeleteOneBall() {
  if (!isAdminAuthenticated || !activeBallDetailTarget) return;
  const targetId = activeBallDetailTarget.id;
  const totalInstances = Object.values(profile.ballCounts || {}).reduce(
    (sum, n) => sum + Math.max(0, Number(n) || 0),
    0
  );
  if (totalInstances <= 1) {
    playErrorSound(profile.volume);
    closeAdminDeleteConfirmModal();
    showEquipFeedback('最後の1体は削除できません');
    return;
  }

  const currentCount = Math.max(0, Number(profile.ballCounts?.[targetId]) || 0);
  if (currentCount <= 0) {
    closeAdminDeleteConfirmModal();
    return;
  }

  const isCloned = Boolean(activeBallDetailTarget.isCloned || isClonedBallId(targetId));
  const label = `${activeBallDetailTarget.name}${isCloned ? '（複製）' : ''}`;

  const nextCounts = { ...(profile.ballCounts || {}) };
  let nextOwned = [...profile.ownedBalls];
  let nextEquipped = [...profile.equippedBalls];
  const nextLevels = { ...(profile.ballLevels || {}) };

  if (currentCount > 1) {
    nextCounts[targetId] = currentCount - 1;
    const maxEquipForBall = Math.min(MAX_SAME_BALL_EQUIP, nextCounts[targetId]);
    let seen = 0;
    nextEquipped = nextEquipped.filter((id) => {
      if (id !== targetId) return true;
      seen += 1;
      return seen <= maxEquipForBall;
    });
  } else {
    delete nextCounts[targetId];
    nextOwned = nextOwned.filter((id) => id !== targetId);
    nextEquipped = nextEquipped.filter((id) => id !== targetId);
    delete nextLevels[targetId];
  }

  if (nextEquipped.length === 0 && nextOwned.length > 0) {
    nextEquipped = [nextOwned[0]];
  }

  profile = {
    ...profile,
    ownedBalls: nextOwned,
    ballCounts: nextCounts,
    equippedBalls: nextEquipped,
    ballLevels: nextLevels,
  };
  saveProfile(profile);
  playSaveSound(profile.volume);
  closeAdminDeleteConfirmModal();
  closeBallDetailModal();
  renderHud();
  if (currentScreen === 'equip') {
    renderEquipScreen();
  }
  showEquipFeedback(`管理者削除：「${label}」を1体削除しました`);
  if (currentPartyRoom) {
    syncCurrentPartyMemberProfile();
  }
}

let activeLevelUpBall = null;

function getBallWithCurrentLevel(ball) {
  if (!ball) return ball;
  const base = resolveBallSpec(ball.id, BALL_CATALOG) || ball;
  const currentLv =
    profile && profile.ballLevels ? (profile.ballLevels[base.id] || 1) : (base.level || 1);
  const scaled = computeScaledStatsForLevel(base.hp, base.atk, currentLv);
  const isMutated = Boolean(ball.ramoMutated) || hasMutatedBall(profile, base.id);
  const finalStats = isMutated
    ? applyRamoMutationStats(scaled.hp, scaled.atk)
    : { hp: scaled.hp, atk: scaled.atk };
  return {
    ...base,
    level: scaled.level,
    hp: finalStats.hp,
    atk: finalStats.atk,
    ramoMutated: isMutated,
  };
}

function openBallLevelUpModal(ball) {
  playOpenSound(profile.volume);
  const baseBall = resolveBallSpec(ball.id, BALL_CATALOG) || ball;
  const maxBallLv = getMaxBallLevel(profile);
  const leveledBall = getBallWithCurrentLevel(baseBall);
  activeLevelUpBall = baseBall;
  const currentLv = leveledBall.level;
  const isMax = currentLv >= maxBallLv;
  const cost = isMax ? 0 : 1000 * currentLv;
  const isCloned = Boolean(leveledBall.isCloned || isClonedBallId(leveledBall.id));

  const rarityInfo = RARITY_STYLES[leveledBall.rarity] || RARITY_STYLES.common;
  ballLevelupHero.style.background = rarityInfo.cardBg;
  ballLevelupSprite.innerHTML = leveledBall.svg;
  ballLevelupName.textContent = `${leveledBall.name}${isCloned ? '（複製）' : ''} レベルアップ`;
  ballLevelupRarity.textContent = rarityInfo.label;
  ballLevelupRarity.style.background = rarityInfo.cardBg;
  ballLevelupLevel.textContent = isMax ? `Lv.${currentLv} (MAX)` : `Lv.${currentLv} → Lv.${currentLv + 1}`;
  if (ballLevelupCloneTag) {
    ballLevelupCloneTag.classList.remove('ball-clone-tag', 'ball-original-tag', 'hidden');
    ballLevelupCloneTag.textContent = isCloned ? '複製' : '純正';
    ballLevelupCloneTag.classList.add(isCloned ? 'ball-clone-tag' : 'ball-original-tag');
  }

  if (isMax) {
    ballLevelupHp.textContent = formatStat(leveledBall.hp);
    ballLevelupAtk.textContent = formatAtkDisplay(leveledBall.atk, leveledBall);
  } else {
    const nextStats = computeScaledStatsForLevel(baseBall.hp, baseBall.atk, currentLv + 1, maxBallLv);
    const curHpText = formatStat(leveledBall.hp);
    const nextHpText = formatStat(nextStats.hp);
    const curAtkText = formatAtkDisplay(leveledBall.atk, leveledBall);
    const nextAtkText = formatAtkDisplay(nextStats.atk, { ...baseBall, level: nextStats.level });
    ballLevelupHp.textContent = nextHpText !== curHpText ? `${curHpText} → ${nextHpText}` : curHpText;
    ballLevelupAtk.textContent = nextAtkText !== curAtkText ? `${curAtkText} → ${nextAtkText}` : curAtkText;
  }
  ballLevelupCost.textContent = isMax ? `MAX (Lv.${maxBallLv})` : `${cost.toLocaleString()} 🪙 (所持: ${(profile.coins || 0).toLocaleString()})`;
  ballLevelupFeedback.classList.add('hidden');
  ballLevelupActionBtn.disabled = isMax;
  ballLevelupActionBtn.textContent = isMax ? '最大レベルです' : `レベルアップ (${cost.toLocaleString()} 🪙)`;

  ballLevelupModal.classList.remove('hidden');
}

function closeBallLevelUpModal() {
  if (ballLevelupModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  ballLevelupModal.classList.add('hidden');
  activeLevelUpBall = null;
}

function computeBattleWinCoins(enemyTeam) {
  if (!Array.isArray(enemyTeam) || enemyTeam.length === 0) return 100;
  const realEnemies = enemyTeam.filter(
    (enemy) => enemy && !enemy.isWall && !enemy.isFlower && !enemy.isPresentStack
  );
  const list = realEnemies.length > 0 ? realEnemies : enemyTeam;
  return list.reduce((sum, enemy) => {
    const tier = RARITY_STYLES[enemy.rarity]?.tier ?? 0;
    const rVal = tier + 1;
    return sum + 100 * rVal;
  }, 0);
}

function hasSantaBallInTeam(equippedBalls) {
  if (!Array.isArray(equippedBalls)) return false;
  return equippedBalls.some((id) => {
    const baseId = typeof getBaseBallId === 'function' ? getBaseBallId(id) : String(id).replace(/__clone$/, '');
    return baseId === 'santa_ball';
  });
}

function showShopFeedback(message) {
  if (!shopStatusMsg) return;
  if (!message) {
    shopStatusMsg.textContent = '';
    shopStatusMsg.classList.add('hidden');
    return;
  }
  shopStatusMsg.textContent = message;
  shopStatusMsg.classList.remove('hidden');
  if (shopFeedbackTimer) clearTimeout(shopFeedbackTimer);
  shopFeedbackTimer = setTimeout(() => {
    if (shopStatusMsg) shopStatusMsg.classList.add('hidden');
  }, 2600);
}

function applyFormattedUsername(el, name) {
  if (!el) return;
  const safeName = String(name || '');
  el.textContent = '';
  if (!hasEquippedItem(profile, 'eve_ticket')) {
    el.textContent = safeName;
    return;
  }
  const parts = splitChristmasNameChars(safeName);
  parts.forEach((p) => {
    if (p.color === 'space') {
      el.appendChild(document.createTextNode(p.char));
      return;
    }
    const span = document.createElement('span');
    span.className = p.color === 'red' ? 'xmas-name-red' : 'xmas-name-green';
    span.textContent = p.char;
    el.appendChild(span);
  });
}

function renderAdventCalendarScreen() {
  if (!adventCalendarGrid) return;
  if (adventPresentBalanceEl) {
    adventPresentBalanceEl.textContent = (profile.presents || 0).toLocaleString();
  }
  const nowMs = getSyncedNowMs();
  const claimedDays = normalizeAdventClaimedDays(profile.adventClaimedDays);

  adventCalendarGrid.innerHTML = ADVENT_CALENDAR_REWARDS.map((reward) => {
    const day = reward.day;
    const isUnlocked = isAdventDayUnlocked(day, nowMs);
    const isClaimed = claimedDays.includes(day);
    let statusLabel = '未開放';
    let btnClass = 'arcade-btn advent-card-btn advent-locked';
    let disabled = true;

    if (isClaimed) {
      statusLabel = '受取済';
      btnClass = 'arcade-btn advent-card-btn advent-claimed';
      disabled = true;
    } else if (isUnlocked) {
      statusLabel = '受取可能！';
      btnClass = 'arcade-btn advent-card-btn advent-claimable';
      disabled = false;
    }

    const display = formatAdventRewardDisplay(reward, isClaimed);

    return `
      <div class="arcade-card advent-card ${isClaimed ? 'is-claimed' : isUnlocked ? 'is-unlocked' : 'is-locked'}">
        <div class="advent-day-num">12/${day}</div>
        <div class="advent-reward-icon">${display.icon}</div>
        <div class="advent-reward-label">${display.label}</div>
        <button type="button" class="${btnClass}" data-advent-day="${day}" ${disabled ? 'disabled' : ''}>
          ${statusLabel}
        </button>
      </div>
    `;
  }).join('');

  adventCalendarGrid.querySelectorAll('[data-advent-day]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const day = Number(btn.dataset.adventDay);
      const res = claimAdventCalendarDay(profile, day, getSyncedNowMs());
      if (!res.ok) {
        playErrorSound(profile.volume);
        if (adventStatusMsg) {
          adventStatusMsg.textContent = res.message;
          adventStatusMsg.classList.remove('hidden');
        }
        return;
      }
      playSaveSound(profile.volume);
      profile = res.nextProfile;
      saveProfile(profile);
      renderHud();
      renderAdventCalendarScreen();
      if (adventStatusMsg) {
        adventStatusMsg.textContent = res.message;
        adventStatusMsg.classList.remove('hidden');
      }
    });
  });
}

function renderChristmasShopScreen() {
  if (xmasShopPresentBalanceEl) {
    xmasShopPresentBalanceEl.textContent = (profile.presents || 0).toLocaleString();
  }
  if (!xmasShopGrid) return;

  const cratesMap = normalizeCrates(profile.crates);
  const buildCrateRatesHtml = (drops) =>
    drops
      .map((drop) => {
        const dropBall = resolveBallSpec(drop.ballId, BALL_CATALOG);
        const rarityStyle = dropBall ? (RARITY_STYLES[dropBall.rarity] || RARITY_STYLES.common) : RARITY_STYLES.common;
        const name = dropBall ? dropBall.name : drop.ballId;
        const thumb = dropBall ? dropBall.svg : '⚽';
        return `<div class="xmas-crate-rate-tile" style="background: ${rarityStyle.cardBg}" title="${name} (${drop.label})"><span class="xmas-crate-rate-thumb">${thumb}</span><span class="xmas-crate-rate-pct">${drop.label}</span></div>`;
      })
      .join('');

  const presentBoostPrice = PRESENT_BOOST_ITEMS.normal_present_boost?.price || 750;
  const shopItems = [
    {
      id: CHRISTMAS_CRATE_ID,
      name: 'クリスマスクレート ×1',
      cost: CHRISTMAS_CRATE_PRICE,
      icon: '🎁',
      desc: 'スノーボール・スノースポンジ・ツララ・ブリザード・ミシック限定ボールが出現！（装備 → アイテム/ブースト で開封）',
      type: 'crate',
      ownedCount: cratesMap[CHRISTMAS_CRATE_ID] || 0,
      ratesHtml: buildCrateRatesHtml(CHRISTMAS_CRATE_DROPS),
    },
    {
      id: FROST_HEAL_CRATE_ID,
      name: 'フロストヒールクレート ×1',
      cost: FROST_HEAL_CRATE_PRICE,
      icon: '🧊',
      desc: 'プレゼントボール99% / アップグレードタイタンプレゼントボール1%！（装備 → アイテム/ブースト で開封）',
      type: 'crate',
      ownedCount: cratesMap[FROST_HEAL_CRATE_ID] || 0,
      ratesHtml: buildCrateRatesHtml(FROST_HEAL_CRATE_DROPS),
    },
    {
      id: 'normal_present_boost',
      name: 'ノーマルプレゼントブースト ×1',
      cost: presentBoostPrice,
      icon: '🎄',
      desc: '30分間プレゼント獲得量が2倍になります（ブースト庫に追加）',
      type: 'boost',
    },
    {
      id: 'santa_ball',
      name: 'サンタボール',
      cost: 7500,
      icon: '🎅',
      desc: 'レジェンドボール！先頭以外で4ターン毎にバフ付与、先頭死亡時に残りの最大HP+10%増、さらに装備しているだけでコインとプレゼントが20%増加！',
      type: 'ball',
    },
  ];

  xmasShopGrid.innerHTML = shopItems
    .map((item) => {
      const isCrate = item.type === 'crate';
      const isFrost = item.id === FROST_HEAL_CRATE_ID;
      return `
        <div class="arcade-card shop-item-card christmas-shop-card ${isCrate ? 'christmas-shop-card-crate' : ''} ${isFrost ? 'christmas-shop-card-frost' : ''}"${isCrate ? ' tabindex="0"' : ''}>
          <div class="shop-item-head">
            <div class="shop-item-title-group">
              <div class="shop-item-icon">${item.icon}</div>
              <div>
                <h2 class="shop-item-title">${item.name}</h2>
                ${isCrate ? `<span class="xmas-crate-owned-pill">所持: ${item.ownedCount}個</span>` : ''}
              </div>
            </div>
          </div>
          <div class="shop-item-desc">${item.desc}</div>
          ${isCrate ? '<div class="xmas-crate-hover-hint">🔍 カーソルを合わせて出現率を見る</div>' : ''}
          ${item.ratesHtml ? `<div class="xmas-crate-rates">${item.ratesHtml}</div>` : ''}
          <div class="shop-item-price-row">
            <span class="shop-item-price">🎁 ${item.cost.toLocaleString()} P</span>
            <button type="button" class="arcade-btn shop-buy-btn" data-xmas-buy="${item.id}" data-xmas-cost="${item.cost}">
              交換する
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  xmasShopGrid.querySelectorAll('[data-xmas-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.xmasBuy;
      const cost = Number(btn.dataset.xmasCost);

      if (itemId === CHRISTMAS_CRATE_ID || itemId === FROST_HEAL_CRATE_ID) {
        const res = purchaseCrate(profile, itemId, 1);
        if (!res.ok) {
          playErrorSound(profile.volume);
          if (xmasShopStatusMsg) {
            xmasShopStatusMsg.textContent = res.message;
            xmasShopStatusMsg.classList.remove('hidden');
          }
          return;
        }
        profile = {
          ...profile,
          presents: res.presents,
          crates: res.crates,
        };
        saveProfile(profile);
        renderHud();
        renderChristmasShopScreen();
        playSaveSound(profile.volume);
        if (xmasShopStatusMsg) {
          xmasShopStatusMsg.textContent = `${res.message}（装備 → アイテム/ブースト から開封できます）`;
          xmasShopStatusMsg.classList.remove('hidden');
        }
        return;
      }

      if ((profile.presents || 0) < cost) {
        playErrorSound(profile.volume);
        if (xmasShopStatusMsg) {
          xmasShopStatusMsg.textContent = `プレゼントが足りません（必要: ${cost} P）`;
          xmasShopStatusMsg.classList.remove('hidden');
        }
        return;
      }
      profile.presents -= cost;
      if (itemId === 'normal_present_boost') {
        profile.boostInventory = {
          ...profile.boostInventory,
          normal_present_boost: (profile.boostInventory.normal_present_boost || 0) + 1,
        };
      } else if (itemId === 'santa_ball') {
        if (!profile.ownedBalls.includes('santa_ball')) {
          profile.ownedBalls = [...profile.ownedBalls, 'santa_ball'];
        }
        profile.ballCounts = {
          ...profile.ballCounts,
          santa_ball: (profile.ballCounts.santa_ball || 0) + 1,
        };
        if (!profile.ballLevels['santa_ball']) {
          profile.ballLevels['santa_ball'] = 1;
        }
      }
      saveProfile(profile);
      renderHud();
      renderChristmasShopScreen();
      playSaveSound(profile.volume);
      if (xmasShopStatusMsg) {
        xmasShopStatusMsg.textContent = 'クリスマスショップでアイテムを交換しました！';
        xmasShopStatusMsg.classList.remove('hidden');
      }
    });
  });
}

function renderNewYearShopScreen() {
  if (newYearShopPochibukuroBalanceEl) {
    newYearShopPochibukuroBalanceEl.textContent = (profile.pochibukuro || 0).toLocaleString();
  }
  if (!newYearShopGrid) return;

  const cratesMap = normalizeCrates(profile.crates);
  const ownedCrates = cratesMap[NEWYEAR_CRATE_ID] || 0;

  const ratesHtml = NEWYEAR_CRATE_DROPS.map((drop) => {
    const ball = resolveBallSpec(drop.ballId, BALL_CATALOG);
    const rStyle = ball ? (RARITY_STYLES[ball.rarity] || RARITY_STYLES.common) : RARITY_STYLES.common;
    const isDark = ball && (ball.rarity === 'mythic' || ball.rarity === 'unique' || ball.rarity === 'godly' || ball.rarity === 'admin' || ball.rarity === 'boss');
    const name = ball ? ball.name : drop.ballId;
    const thumb = ball ? ball.svg : '🎍';
    const pctText = drop.label || `${(drop.chance * 100).toFixed(drop.chance < 0.01 ? 2 : drop.chance < 0.1 ? 1 : 0)}%`;
    return `
      <div class="newyear-rate-item ${isDark ? 'is-dark-rarity' : ''}" style="background: ${rStyle.cardBg}" title="${name} (${rStyle.label} / ${pctText})">
        <div class="newyear-rate-icon" aria-hidden="true">${thumb}</div>
        <div class="newyear-rate-meta">
          <div class="newyear-rate-name">${name}</div>
          <div class="newyear-rate-sub">${rStyle.label}・${pctText}</div>
        </div>
      </div>
    `;
  }).join('');

  newYearShopGrid.innerHTML = `
    <article class="newyear-crate-card">
      <div class="newyear-crate-hero">
        <div class="newyear-crate-icon-wrap" aria-hidden="true">${getCrateSvg(NEWYEAR_CRATE_ID)}</div>
        <div class="newyear-crate-info">
          <div class="newyear-crate-title-row">
            <h2 class="newyear-crate-title">正月クレート</h2>
            <span class="newyear-crate-owned tabular-nums">所持: ${ownedCrates.toLocaleString()}個</span>
          </div>
          <p class="newyear-crate-desc">1個 ${NEWYEAR_CRATE_PRICE.toLocaleString()} 🧧ポチ袋で、お餅・書き初め・神社・お年玉・おせち・初日の出の正月限定ボール6種が当たる！（10個・100個まとめ買い対応）</p>
        </div>
      </div>

      <div class="newyear-crate-buy-row">
        <button type="button" class="newyear-buy-btn newyear-buy-btn-1" data-ny-buy="1">
          <span class="newyear-buy-btn-qty">1個 購入</span>
          <span class="newyear-buy-btn-cost tabular-nums">🧧 ${NEWYEAR_CRATE_PRICE.toLocaleString()}</span>
        </button>
        <button type="button" class="newyear-buy-btn newyear-buy-btn-10" data-ny-buy="10">
          <span class="newyear-buy-btn-qty">10個 購入</span>
          <span class="newyear-buy-btn-cost tabular-nums">🧧 ${(NEWYEAR_CRATE_PRICE * 10).toLocaleString()}</span>
        </button>
        <button type="button" class="newyear-buy-btn newyear-buy-btn-100" data-ny-buy="100">
          <span class="newyear-buy-btn-qty">100個 購入</span>
          <span class="newyear-buy-btn-cost tabular-nums">🧧 ${(NEWYEAR_CRATE_PRICE * 100).toLocaleString()}</span>
        </button>
      </div>

      ${
        ownedCrates > 0
          ? `<div class="newyear-crate-open-row">
              <button id="newyear-open-crate-btn" type="button" class="arcade-btn arcade-btn-small">🎁 クレートを開封する（${ownedCrates.toLocaleString()}個）</button>
            </div>`
          : ''
      }

      <div class="newyear-rates-section">
        <h3 class="newyear-rates-heading">排出ラインナップ・確率</h3>
        <div class="newyear-rates-grid">${ratesHtml}</div>
      </div>
    </article>
  `;

  newYearShopGrid.querySelectorAll('[data-ny-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qty = Math.max(1, Number(btn.dataset.nyBuy) || 1);
      const res = purchaseNewYearCrate(profile, qty);
      if (!res.ok) {
        playErrorSound(profile.volume);
        if (newYearShopStatusMsg) {
          newYearShopStatusMsg.textContent = res.message;
          newYearShopStatusMsg.classList.remove('hidden');
        }
        return;
      }
      profile = {
        ...profile,
        pochibukuro: res.pochibukuro,
        crates: res.crates,
      };
      saveProfile(profile);
      renderHud();
      renderNewYearShopScreen();
      playSaveSound(profile.volume);
      if (newYearShopStatusMsg) {
        newYearShopStatusMsg.textContent = `${res.message}（下の「クレートを開封する」または装備画面から開封できます）`;
        newYearShopStatusMsg.classList.remove('hidden');
      }
    });
  });

  const openBtn = document.getElementById('newyear-open-crate-btn');
  if (openBtn) {
    openBtn.addEventListener('click', () => {
      openCrateOpenModal(NEWYEAR_CRATE_ID);
    });
  }
}

function renderShopScreen() {
  if (!shopScreenEl) return;
  const isBoost = shopTab === 'boost';
  const isCrate = shopTab === 'crate';
  const isBall = shopTab === 'ball';
  const isItem = shopTab === 'item';

  if (shopTabBoostBtn) {
    shopTabBoostBtn.setAttribute('aria-selected', String(isBoost));
    shopTabBoostBtn.classList.toggle('shop-tab-btn-active', isBoost);
  }
  if (shopTabCrateBtn) {
    shopTabCrateBtn.setAttribute('aria-selected', String(isCrate));
    shopTabCrateBtn.classList.toggle('shop-tab-btn-active', isCrate);
  }
  if (shopTabBallBtn) {
    shopTabBallBtn.setAttribute('aria-selected', String(isBall));
    shopTabBallBtn.classList.toggle('shop-tab-btn-active', isBall);
  }
  if (shopTabItemBtn) {
    shopTabItemBtn.setAttribute('aria-selected', String(isItem));
    shopTabItemBtn.classList.toggle('shop-tab-btn-active', isItem);
  }

  if (shopPanelBoost) shopPanelBoost.classList.toggle('hidden', !isBoost);
  if (shopPanelCrate) shopPanelCrate.classList.toggle('hidden', !isCrate);
  if (shopPanelBall) shopPanelBall.classList.toggle('hidden', !isBall);
  if (shopPanelItem) shopPanelItem.classList.toggle('hidden', !isItem);

  if (shopCrateGrid) {
    const ownedCrates = normalizeCrates(profile.crates);
    const fanbotSpec = getCrateSpec(FANBOT_CRATE_ID);
    const ownedFanbot = ownedCrates[FANBOT_CRATE_ID] || 0;
    shopCrateGrid.innerHTML = '';

    const card = document.createElement('div');
    card.className = 'shop-item-card shop-item-card-crate';
    const dropRows = FANBOT_CRATE_DROPS.map((drop) => {
      const ball = resolveBallSpec(drop.ballId, BALL_CATALOG);
      const name = ball ? ball.name : drop.ballId;
      const rInfo = ball ? (RARITY_STYLES[ball.rarity] || RARITY_STYLES.common) : RARITY_STYLES.common;
      const rBg = rInfo.cardBg || '#e2e8f0';
      const svg = ball ? ball.svg : '';
      return `
        <div class="shop-crate-rate-row">
          <span class="shop-crate-rate-thumb" style="background: ${rBg}" aria-hidden="true">${svg}</span>
          <div class="shop-crate-rate-info">
            <span class="shop-crate-rate-name">${name}</span>
            <span class="shop-crate-rate-rarity" style="background: ${rBg}">${rInfo.label}</span>
          </div>
          <span class="shop-crate-rate-pct">${drop.label}</span>
        </div>
      `;
    }).join('');

    card.innerHTML = `
      <div class="shop-item-head">
        <div class="shop-item-title-group">
          <span class="shop-crate-svg-thumb" aria-hidden="true">${getCrateSvg(FANBOT_CRATE_ID)}</span>
          <div>
            <h2 class="shop-item-name">${fanbotSpec.name}</h2>
          </div>
        </div>
        <span class="shop-item-owned">所持: ${ownedFanbot.toLocaleString()}個</span>
      </div>
      <p class="shop-item-desc">${fanbotSpec.description}（装備 → アイテム/ブースト で開封できます）</p>
      <div class="shop-crate-rates-list" role="list" aria-label="ファンボットクレート排出確率">
        <p class="shop-crate-rates-title">排出確率</p>
        ${dropRows}
      </div>
      <div class="shop-item-footer shop-crate-footer">
        <span class="shop-item-price">${FANBOT_CRATE_PRICE.toLocaleString()} 🪙 / 個</span>
        <div class="shop-crate-buy-actions">
          <button type="button" class="arcade-btn-sm btn-green shop-buy-crate-btn" data-qty="1">1個購入</button>
          <button type="button" class="arcade-btn-sm btn-yellow shop-buy-crate-btn" data-qty="10">10個購入</button>
          <button type="button" class="arcade-btn-sm btn-blue shop-buy-crate-btn" data-qty="100">100個購入</button>
        </div>
      </div>
    `;

    card.querySelectorAll('.shop-buy-crate-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qty = Math.max(1, Number(btn.getAttribute('data-qty')) || 1);
        const result = purchaseFanbotCrate(profile, qty);
        if (!result.ok) {
          playErrorSound(profile.volume);
          triggerShake(card);
          showShopFeedback(result.message);
          return;
        }
        profile = {
          ...profile,
          coins: result.coins,
          crates: result.crates,
        };
        saveProfile(profile);
        renderHud();
        renderShopScreen();
        playSaveSound(profile.volume);
        showShopFeedback(`${result.message}（装備 → アイテム/ブースト で開封できます）`);
      });
    });

    shopCrateGrid.appendChild(card);
  }

  if (shopBoostGrid) {
    const inventory = normalizeBoostInventory(profile.boostInventory);
    shopBoostGrid.innerHTML = '';
    SHOP_BOOST_LIST.forEach((item) => {
      const isLuckBoost = item.category === 'luck';
      const card = document.createElement('div');
      card.className = `shop-item-card ${item.id === 'normal_coin_boost' ? 'shop-item-card-normal' : isLuckBoost ? 'shop-item-card-luck' : ''}`.trim();
      const ownedCount = inventory[item.id] || 0;
      const iconChar = isLuckBoost ? '🍀' : '🪙';
      const multBadgeText = isLuckBoost ? `ラック${item.multiplierLabel}` : `コイン${item.multiplierLabel}`;

      card.innerHTML = `
        <div class="shop-item-head">
          <div class="shop-item-title-group">
            <span class="shop-item-icon" aria-hidden="true">${iconChar}</span>
            <div>
              <h2 class="shop-item-name">${item.name}</h2>
              <div class="shop-item-badges">
                <span class="shop-item-badge">${item.durationLabel}</span>
                <span class="shop-item-badge shop-item-badge-mult">${multBadgeText}</span>
              </div>
            </div>
          </div>
          <span class="shop-item-owned">所持: ${ownedCount}個</span>
        </div>
        <p class="shop-item-desc">${item.description}</p>
        <div class="shop-item-footer">
          <span class="shop-item-price">${item.price.toLocaleString()} 🪙</span>
          <button type="button" class="arcade-btn-sm btn-green shop-buy-btn">購入する</button>
        </div>
      `;

      const buyBtn = card.querySelector('.shop-buy-btn');
      buyBtn.addEventListener('click', () => {
        const result = purchaseShopBoost(profile, item.id);
        if (!result.ok) {
          playErrorSound(profile.volume);
          triggerShake(card);
          showShopFeedback(result.message);
          return;
        }
        profile = {
          ...profile,
          coins: result.coins,
          boostInventory: result.boostInventory,
        };
        saveProfile(profile);
        renderHud();
        renderShopScreen();
        playSaveSound(profile.volume);
        showShopFeedback(`「${item.name}」を購入しました！（装備 → アイテム/ブースト で使えます）`);
      });

      shopBoostGrid.appendChild(card);
    });
  }

  if (shopBallGrid) {
    shopBallGrid.innerHTML = '';
    const ownedCounts = normalizeBallCounts(profile.ballCounts, profile.ownedBalls);
    SHOP_BALL_LIST.forEach((item) => {
      const ballSpec = BALL_CATALOG[item.id];
      const svg = ballSpec ? ballSpec.svg : '';
      const rInfo = RARITY_STYLES[item.rarity] || RARITY_STYLES.super_rare;
      const rBg = rInfo.cardBg || '#60A5FA';
      const ownedCount = ownedCounts[item.id] || 0;
      const card = document.createElement('div');
      card.className = 'shop-item-card shop-item-card-ball';
      card.dataset.shopBallId = item.id;
      const tagBadges = (Array.isArray(item.tags) ? item.tags : [])
        .map((tag) => `<span class="shop-item-badge shop-item-badge-sasuke">${tag}</span>`)
        .join('');
      card.innerHTML = `
        <div class="shop-item-head">
          <div class="shop-item-title-group">
            <span class="shop-ball-svg-thumb" style="background: ${rBg}" aria-hidden="true">${svg}</span>
            <div>
              <h2 class="shop-item-name">${item.name}</h2>
              <div class="shop-item-badges">
                <span class="shop-item-badge shop-item-badge-super-rare">${item.rarityLabel || rInfo.label}</span>
                ${tagBadges}
                <span class="shop-item-badge">HP ${item.hp} / 攻撃 ${item.atk}</span>
              </div>
            </div>
          </div>
          <span class="shop-item-owned">所持: ${ownedCount.toLocaleString()}体</span>
        </div>
        <p class="shop-item-desc">${item.description}</p>
        <div class="shop-item-footer">
          <span class="shop-item-price">${item.price.toLocaleString()} 🪙</span>
          <button type="button" class="arcade-btn-sm btn-green shop-buy-ball-btn">購入する</button>
        </div>
      `;

      const buyBtn = card.querySelector('.shop-buy-ball-btn');
      if (buyBtn) {
        buyBtn.addEventListener('click', () => {
          const result = purchaseShopBall(profile, item.id);
          if (!result.ok) {
            playErrorSound(profile.volume);
            triggerShake(card);
            showShopFeedback(result.message);
            return;
          }
          profile = {
            ...profile,
            coins: result.coins,
            ownedBalls: result.ownedBalls,
            ballCounts: result.ballCounts,
            ballLevels: result.ballLevels,
          };
          saveProfile(profile);
          renderHud();
          renderShopScreen();
          playSaveSound(profile.volume);
          showShopFeedback(`${result.message}（装備画面から編成できます）`);
        });
      }

      shopBallGrid.appendChild(card);
    });
  }
}

function setEquipItemDetailFeedback(message) {
  if (!equipItemDetailFeedback) return;
  if (!message) {
    equipItemDetailFeedback.textContent = '';
    equipItemDetailFeedback.classList.add('hidden');
    return;
  }
  equipItemDetailFeedback.textContent = message;
  equipItemDetailFeedback.classList.remove('hidden');
}

function closeEquipItemDetailModal({ playSound = true } = {}) {
  if (!equipItemDetailModal || equipItemDetailModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  activeEquipItemDetailId = null;
  setEquipItemDetailFeedback('');
  equipItemDetailModal.classList.add('hidden');
}

function openEquipItemDetailModal(entry) {
  if (!equipItemDetailModal || !entry) return;
  playOpenSound(profile.volume);
  activeEquipItemDetailId = entry.id;
  setEquipItemDetailFeedback('');
  if (equipItemDetailName) equipItemDetailName.textContent = entry.name;
  if (equipItemDetailIcon) equipItemDetailIcon.textContent = entry.icon;
  if (equipItemDetailOwned) equipItemDetailOwned.textContent = `所持: ${entry.count}個`;
  if (equipItemDetailDesc) equipItemDetailDesc.textContent = entry.description;
  if (equipItemDetailSub) equipItemDetailSub.textContent = entry.subLabel || '';

  if (equipItemDetailBadges) {
    equipItemDetailBadges.innerHTML = '';
    (entry.badges || []).forEach((badgeText, idx) => {
      const span = document.createElement('span');
      span.className = 'shop-item-badge';
      if (entry.kind === 'boost' && idx === 1) {
        span.classList.add('shop-item-badge-mult');
      }
      if (entry.kind === 'item' && entry.isEquipped && idx === 1) {
        span.classList.add('equip-badge-active');
      }
      span.textContent = badgeText;
      equipItemDetailBadges.appendChild(span);
    });
  }

  if (equipItemDetailActionBtn) {
    equipItemDetailActionBtn.textContent = entry.actionLabel;
    equipItemDetailActionBtn.disabled = Boolean(entry.isPassive);
    equipItemDetailActionBtn.classList.remove('btn-green', 'btn-gold');
    if (entry.isPassive || entry.kind === 'item') {
      equipItemDetailActionBtn.classList.add(entry.isEquipped ? 'btn-gold' : 'btn-green');
    } else {
      equipItemDetailActionBtn.classList.add(
        entry.category === 'present' || entry.category === 'luck' ? 'btn-green' : 'btn-gold'
      );
    }
  }
  const showMultiUse = entry.kind === 'boost';
  if (equipItemDetailUse10Btn) {
    equipItemDetailUse10Btn.classList.toggle('hidden', !showMultiUse);
    equipItemDetailUse10Btn.disabled = !showMultiUse || (entry.count || 0) < 10;
  }
  if (equipItemDetailUse100Btn) {
    equipItemDetailUse100Btn.classList.toggle('hidden', !showMultiUse);
    equipItemDetailUse100Btn.disabled = !showMultiUse || (entry.count || 0) < 100;
  }

  equipItemDetailModal.classList.remove('hidden');
}

function setCrateOpenFeedback(message) {
  if (!crateOpenFeedback) return;
  if (!message) {
    crateOpenFeedback.textContent = '';
    crateOpenFeedback.classList.add('hidden');
    return;
  }
  crateOpenFeedback.textContent = message;
  crateOpenFeedback.classList.remove('hidden');
}

function refreshCrateOpenModalUI() {
  const spec = getCrateSpec(activeCrateId);
  const owned = normalizeCrates(profile.crates)[spec.id] || 0;
  if (crateOpenTitle) {
    crateOpenTitle.textContent = `${spec.icon} ${spec.name}`;
  }
  if (crateOpenHeroIcon) {
    crateOpenHeroIcon.textContent = spec.icon;
  }
  if (crateOpenHeroDesc) {
    const activeLuck = normalizeActiveLuckBoost(profile.activeLuckBoost);
    const luckNote = activeLuck
      ? `\n🍀 発動中: ${activeLuck.name}（ラック×${activeLuck.multiplier} / 残り${activeLuck.remainingCrates}個）`
      : '';
    crateOpenHeroDesc.textContent = `${spec.shortDesc || spec.description || ''}${luckNote}`;
  }
  if (crateOpenOwnedPill) {
    crateOpenOwnedPill.textContent = `所持: ${owned}個`;
  }
  if (crateOpen1Btn) crateOpen1Btn.disabled = owned < 1;
  if (crateOpen3Btn) crateOpen3Btn.disabled = owned < 3;
  if (crateOpenAllBtn) crateOpenAllBtn.disabled = owned < 1;
}

function closeCrateOpenModal({ playSound = true } = {}) {
  if (!crateOpenModal || crateOpenModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  setCrateOpenFeedback('');
  crateOpenModal.classList.add('hidden');
}

function openCrateOpenModal(crateId = CHRISTMAS_CRATE_ID) {
  if (!crateOpenModal) return;
  const spec = getCrateSpec(crateId);
  activeCrateId = spec.id;
  playOpenSound(profile.volume);
  setCrateOpenFeedback('');
  if (crateResultSection) crateResultSection.classList.add('hidden');
  if (crateResultGrid) crateResultGrid.innerHTML = '';
  refreshCrateOpenModalUI();
  crateOpenModal.classList.remove('hidden');
}

function handleOpenCrates(openRequest) {
  const res = openCratesById(profile, activeCrateId, openRequest);
  if (!res.ok) {
    playErrorSound(profile.volume);
    triggerShake(crateOpenModal?.querySelector('.modal-dialog'));
    setCrateOpenFeedback(res.message);
    refreshCrateOpenModalUI();
    return;
  }
  profile = res.nextProfile;
  saveProfile(profile);
  playVictoryFanfare(profile.volume);
  renderHud();
  renderEquipScreen();
  if (currentScreen === 'newyear_shop') {
    renderNewYearShopScreen();
  }
  refreshCrateOpenModalUI();
  setCrateOpenFeedback(res.message);

  if (crateResultSection && crateResultGrid) {
    crateResultSection.classList.remove('hidden');
    crateResultGrid.innerHTML = '';

    const entries =
      res.pulledBallIds.length <= 10
        ? res.pulledBallIds.map((ballId) => ({ ballId, count: 1 }))
        : Object.entries(res.summaryCounts).map(([ballId, count]) => ({ ballId, count }));

    entries.forEach(({ ballId, count }) => {
      const rawBall = resolveBallSpec(ballId, BALL_CATALOG);
      if (!rawBall) return;
      const ball = getBallWithCurrentLevel(rawBall);
      const footer = count > 1 ? `${ball.name} ×${count}` : ball.name;
      const cardBtn = document.createElement('button');
      const card = createBallCardHTML(ball, footer, { isCloned: false, showOriginalBadge: true });
      cardBtn.type = 'button';
      cardBtn.className = `ball-card ${getBallCardRarityClass(ball.rarity)}`.trim();
      cardBtn.style.background = card.bg;
      cardBtn.setAttribute('aria-label', `${footer}（詳細を見る）`);
      cardBtn.innerHTML = card.html;
      cardBtn.addEventListener('click', () => openBallDetailModal(ball));
      crateResultGrid.appendChild(cardBtn);
    });
  }
}

function handleEquipItemDetailAction(useCount = 1) {
  if (!activeEquipItemDetailId) return;
  const qty = Math.max(1, Math.floor(Number(useCount) || 1));
  const entries = getOwnedEquipItemEntries(profile);
  const entry = entries.find((item) => item.id === activeEquipItemDetailId);
  if (!entry) {
    closeEquipItemDetailModal({ playSound: false });
    renderEquipItemsPanel();
    return;
  }

  if (entry.isPassive) {
    setEquipItemDetailFeedback(entry.subLabel || '所持しているだけで自動的に効果が発動します。');
    return;
  }

  if (entry.kind === 'crate') {
    closeEquipItemDetailModal({ playSound: false });
    openCrateOpenModal(entry.id);
    return;
  }

  if (entry.kind === 'boost') {
    const isPresent = entry.category === 'present';
    const isLuck = entry.category === 'luck';
    const res = isPresent
      ? activatePresentBoostItem(profile, entry.id, qty)
      : isLuck
        ? activateLuckBoostItem(profile, entry.id, qty)
        : activateBoostItem(profile, entry.id, qty);
    if (!res.ok) {
      playErrorSound(profile.volume);
      triggerShake(equipItemDetailModal?.querySelector('.modal-dialog'));
      setEquipItemDetailFeedback(res.message);
      return;
    }
    profile = {
      ...profile,
      boostInventory: res.boostInventory,
      ...(isPresent
        ? { activePresentBoost: res.activePresentBoost }
        : isLuck
          ? { activeLuckBoost: res.activeLuckBoost }
          : { activeCoinBoost: res.activeCoinBoost }),
    };
    saveProfile(profile);
    playOpenSound(profile.volume);
    closeEquipItemDetailModal({ playSound: false });
    renderHud();
    renderEquipItemsPanel();
    const usedLabel = qty > 1 ? ` ×${qty}個` : '';
    if (isLuck) {
      const luckState = res.activeLuckBoost;
      showEquipFeedback(
        res.extended
          ? `「${entry.name}」${usedLabel}を重ねがけしました！（ラック×${luckState.multiplier} / 残り ${luckState.remainingCrates}個）`
          : `「${entry.name}」${usedLabel}を発動しました！（ラック×${luckState.multiplier} / 残り ${luckState.remainingCrates}個・低レアUP/高レアDOWN）`
      );
      return;
    }
    const activeState = isPresent ? res.activePresentBoost : res.activeCoinBoost;
    const rewardTarget = isPresent ? 'プレゼント' : 'コイン';
    const multText = entry.badges?.[1]?.replace(rewardTarget, '') || '';
    showEquipFeedback(
      res.extended
        ? `「${entry.name}」${usedLabel}の効果時間を延長しました！（残り ${formatBoostRemainingTime(activeState.remainingMs)}）`
        : `「${entry.name}」${usedLabel}を発動しました！試合中に${rewardTarget}が${multText}になります`
    );
    return;
  }

  const res = toggleEquipItem(profile, entry.id);
  if (!res.ok) {
    playErrorSound(profile.volume);
    triggerShake(equipItemDetailModal?.querySelector('.modal-dialog'));
    setEquipItemDetailFeedback(res.message);
    return;
  }
  profile = {
    ...profile,
    equippedItems: res.equippedItems,
  };
  saveProfile(profile);
  playOpenSound(profile.volume);
  closeEquipItemDetailModal({ playSound: false });
  renderHud();
  renderEquipItemsPanel();
  showEquipFeedback(res.message);
}

function renderEquipItemsPanel() {
  if (!equipItemsPanel || !equipBoostGrid) return;
  const activeCoin = normalizeActiveCoinBoost(profile.activeCoinBoost);
  const activePresent = normalizeActivePresentBoost(profile.activePresentBoost);
  const activeLuck = normalizeActiveLuckBoost(profile.activeLuckBoost);
  if (equipActiveBoostBanner) {
    equipActiveBoostBanner.innerHTML = '';
    const rows = [];
    if (activeCoin) {
      rows.push(`🔥 発動中(コイン): ${activeCoin.name}（×${activeCoin.multiplier} / 残り ${formatBoostRemainingTime(activeCoin.remainingMs)}）`);
    }
    if (activePresent) {
      rows.push(`🎄 発動中(プレゼント): ${activePresent.name}（×${activePresent.multiplier} / 残り ${formatBoostRemainingTime(activePresent.remainingMs)}）`);
    }
    if (activeLuck) {
      rows.push(`🍀 発動中(ラック): ${activeLuck.name}（×${activeLuck.multiplier} / 残り ${activeLuck.remainingCrates}個・低レアUP/高レアDOWN）`);
    }
    if (rows.length > 0) {
      equipActiveBoostBanner.classList.remove('hidden');
      rows.forEach((line, idx) => {
        if (idx > 0) equipActiveBoostBanner.appendChild(document.createElement('br'));
        const span = document.createElement('span');
        span.textContent = line;
        equipActiveBoostBanner.appendChild(span);
      });
    } else {
      equipActiveBoostBanner.classList.add('hidden');
    }
  }

  const ownedEntries = getOwnedEquipItemEntries(profile);
  equipBoostGrid.innerHTML = '';

  if (ownedEntries.length === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'equip-owned-empty';
    emptyEl.textContent = '現在所持しているアイテム・ブーストはありません。ショップやクリスマスイベントで手に入れよう！';
    equipBoostGrid.appendChild(emptyEl);
    return;
  }

  ownedEntries.forEach((entry) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = [
      'equip-owned-tile',
      entry.kind === 'crate' ? 'is-crate' : '',
      entry.category === 'present' ? 'is-present' : '',
      entry.isEquipped ? 'is-equipped' : '',
    ]
      .filter(Boolean)
      .join(' ');
    tile.dataset.equipItemId = entry.id;

    const iconEl = document.createElement('span');
    iconEl.className = 'equip-owned-tile-icon';
    iconEl.setAttribute('aria-hidden', 'true');
    iconEl.textContent = entry.icon;

    const infoEl = document.createElement('div');
    infoEl.className = 'equip-owned-tile-info';

    const nameEl = document.createElement('span');
    nameEl.className = 'equip-owned-tile-name';
    nameEl.textContent = entry.name;

    const metaEl = document.createElement('div');
    metaEl.className = 'equip-owned-tile-meta';

    const countTag = document.createElement('span');
    countTag.className = 'equip-owned-tile-count';
    countTag.textContent = `所持 ${entry.count}個`;
    metaEl.appendChild(countTag);

    if (entry.isEquipped) {
      const equippedTag = document.createElement('span');
      equippedTag.className = 'equip-owned-tile-status';
      equippedTag.textContent = '装備中';
      metaEl.appendChild(equippedTag);
    }

    infoEl.appendChild(nameEl);
    infoEl.appendChild(metaEl);
    tile.appendChild(iconEl);
    tile.appendChild(infoEl);

    tile.addEventListener('click', () => {
      if (entry.kind === 'crate') {
        openCrateOpenModal(entry.id);
      } else {
        openEquipItemDetailModal(entry);
      }
    });
    equipBoostGrid.appendChild(tile);
  });
}

function renderEquipScreen() {
  const isEquipMode = equipMode === 'equip';
  const isInfoMode = equipMode === 'info';
  const isLevelupMode = equipMode === 'levelup';
  const isItemsMode = equipMode === 'items';

  equipModeEquipBtn.setAttribute('aria-selected', String(isEquipMode));
  equipModeInfoBtn.setAttribute('aria-selected', String(isInfoMode));
  equipModeLevelupBtn.setAttribute('aria-selected', String(isLevelupMode));
  if (equipModeItemsBtn) {
    equipModeItemsBtn.setAttribute('aria-selected', String(isItemsMode));
    equipModeItemsBtn.classList.toggle('equip-mode-btn-active-items', isItemsMode);
  }

  equipModeEquipBtn.classList.toggle('equip-mode-btn-active-equip', isEquipMode);
  equipModeInfoBtn.classList.toggle('equip-mode-btn-active-info', isInfoMode);
  equipModeLevelupBtn.classList.toggle('equip-mode-btn-active-levelup', isLevelupMode);

  if (equipSectionTop) equipSectionTop.classList.toggle('hidden', isItemsMode);
  if (equipSectionBottom) equipSectionBottom.classList.toggle('hidden', isItemsMode);
  if (equipItemsPanel) equipItemsPanel.classList.toggle('hidden', !isItemsMode);

  if (isItemsMode) {
    renderEquipItemsPanel();
    return;
  }

  const maxSlots = getMaxEquippedSlots(profile);
  const maxBallLv = getMaxBallLevel(profile);
  if (isLevelupMode) {
    equipTopHint.textContent = 'タップしてレベルアップ';
    equipBottomHint.textContent = `タップしてボールをレベルアップ (最大Lv.${maxBallLv})`;
  } else if (isInfoMode) {
    equipTopHint.textContent = 'タップして能力を見る';
    equipBottomHint.textContent = 'タップして能力を見る';
  } else {
    equipTopHint.textContent = 'タップして外す';
    equipBottomHint.textContent = 'タップして装備 (同じボール最大2体)';
  }

  const totalOwnedCount = profile.ownedBalls.reduce(
    (sum, id) => sum + (profile.ballCounts[id] || 1),
    0
  );
  equippedCountText.textContent = `${profile.equippedBalls.length} / ${maxSlots}`;
  ownedCountText.textContent = `${totalOwnedCount}個`;

  // Upper: Equipped Balls (up to unlocked maxSlots)
  equippedSlotsGrid.innerHTML = '';
  for (let slotIndex = 0; slotIndex < maxSlots; slotIndex++) {
    const ballId = profile.equippedBalls[slotIndex];
    const rawBall = ballId ? resolveBallSpec(ballId, BALL_CATALOG) : null;
    const ball = rawBall ? getBallWithCurrentLevel(rawBall) : null;
    if (ball) {
      const slotBtn = document.createElement('button');
      const card = createBallCardHTML(ball, ball.name, {
        isCloned: Boolean(ball.isCloned || isClonedBallId(ball.id)),
      });
      slotBtn.type = 'button';
      slotBtn.className = `ball-card ${getBallCardRarityClass(ball.rarity)}`.trim();
      slotBtn.style.background = card.bg;
      slotBtn.setAttribute(
        'aria-label',
        isInfoMode
          ? `${ball.name}（タップして性能・能力を見る）`
          : isLevelupMode
            ? `${ball.name}（タップしてレベルアップ）`
            : `${ball.name}（装備中・タップで外す）`
      );
      slotBtn.innerHTML = card.html;
      slotBtn.addEventListener('click', () => {
        if (equipMode === 'info') {
          openBallDetailModal(ball);
        } else if (equipMode === 'levelup') {
          openBallLevelUpModal(ball);
        } else {
          unequipBallAtSlot(slotIndex, slotBtn);
        }
      });
      equippedSlotsGrid.appendChild(slotBtn);
    } else {
      const emptySlot = document.createElement('div');
      emptySlot.className = 'ball-slot-empty';
      emptySlot.innerHTML = `<span>空きスロット</span>`;
      equippedSlotsGrid.appendChild(emptySlot);
    }
  }

  // Lower: Owned Balls (always sorted strictly by actual rarity highest -> lowest)
  const query = ballSearchQuery.trim().toLowerCase();
  const filteredOwned = profile.ownedBalls
    .filter((ballId) => {
      const ball = resolveBallSpec(ballId, BALL_CATALOG);
      if (!ball) return false;
      if (!query) return true;
      return ball.name.toLowerCase().includes(query);
    })
    .sort((idA, idB) => {
      const bA = resolveBallSpec(idA, BALL_CATALOG);
      const bB = resolveBallSpec(idB, BALL_CATALOG);
      const tierA = RARITY_STYLES[bA?.rarity || 'common']?.tier ?? 0;
      const tierB = RARITY_STYLES[bB?.rarity || 'common']?.tier ?? 0;
      if (tierA !== tierB) return tierB - tierA;
      const nameCmp = String(bA?.name || idA).localeCompare(String(bB?.name || idB), 'ja');
      if (nameCmp !== 0) return nameCmp;
      return (bA?.isCloned ? 1 : 0) - (bB?.isCloned ? 1 : 0);
    });

  ownedBallsGrid.innerHTML = '';
  if (filteredOwned.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'ball-empty-msg';
    emptyMsg.textContent = `「${ballSearchQuery.trim()}」に一致する所持ボールが見つかりませんでした`;
    ownedBallsGrid.appendChild(emptyMsg);
  } else {
    filteredOwned.forEach((ballId) => {
      const rawBall = resolveBallSpec(ballId, BALL_CATALOG);
      if (!rawBall) return;
      const ball = getBallWithCurrentLevel(rawBall);
      const ownedCount = profile.ballCounts[ballId] || 1;
      const isEquipped = profile.equippedBalls.includes(ballId);
      const cardBtn = document.createElement('button');
      const card = createBallCardHTML(ball, `${ball.name} ×${ownedCount}`, {
        isCloned: Boolean(ball.isCloned || isClonedBallId(ballId)),
        ramoMutated: Boolean(ball.ramoMutated),
      });
      cardBtn.type = 'button';
      cardBtn.className = `ball-card ${getBallCardRarityClass(ball.rarity)} ${ball.ramoMutated ? 'ramo-mutated-card' : ''} ${isEquipped && !isLevelupMode ? 'ball-card-equipped-highlight' : ''}`.trim();
      cardBtn.style.background = card.bg;
      cardBtn.setAttribute('aria-pressed', String(isEquipped));
      cardBtn.setAttribute(
        'aria-label',
        isInfoMode
          ? `${ball.name}（タップして性能・能力を見る）`
          : isLevelupMode
            ? `${ball.name}（タップしてレベルアップ）`
            : `${ball.name}（所持${ownedCount}個）：${isEquipped ? '装備中' : '未装備'}`
      );
      cardBtn.innerHTML = card.html;
      cardBtn.addEventListener('click', () => {
        if (equipMode === 'info') {
          openBallDetailModal(ball);
        } else if (equipMode === 'levelup') {
          openBallLevelUpModal(ball);
        } else {
          toggleEquipBall(ball.id, cardBtn);
        }
      });
      ownedBallsGrid.appendChild(cardBtn);
    });
  }
}

function getBattleSpeed() {
  return BATTLE_SPEEDS[battleSpeedIndex] || 1;
}

function battleDelay(baseMs) {
  const speed = getBattleSpeed();
  return new Promise((resolve) => {
    setTimeout(resolve, Math.max(40, Math.round(baseMs / speed)));
  });
}

function countOwnedByRarity(rarity) {
  return profile.ownedBalls.reduce((sum, id) => {
    const ball = resolveBallSpec(id, BALL_CATALOG);
    if (ball && ball.rarity === rarity) {
      return sum + (profile.ballCounts[id] || 1);
    }
    return sum;
  }, 0);
}

function pickEnemyBallForPlayerUnit(playerUnit) {
  return pickVsEnemyBallForUnit(playerUnit, profile, BALL_CATALOG, {
    countOwnedByRarityFn: countOwnedByRarity,
    luckMultiplier: getLuckMultiplier(profile),
  });
}

function createUnitInstance(ball, uid) {
  const isEnemy = uid.startsWith('e_');
  const rawLevel = isEnemy
    ? (ball.level || 1)
    : (profile && profile.ballLevels ? (profile.ballLevels[ball.id] || 1) : (ball.level || 1));
  const scaled = computeScaledStatsForLevel(
    ball.hp,
    ball.atk,
    rawLevel,
    isEnemy ? 999 : getMaxBallLevel(profile)
  );
  const isRamoMutated = Boolean(ball.ramoMutated) || (!isEnemy && hasMutatedBall(profile, ball.id));
  const mutatedStats = isRamoMutated
    ? applyRamoMutationStats(scaled.hp, scaled.atk)
    : { hp: scaled.hp, atk: scaled.atk };
  const finalStats = isEnemy
    ? mutatedStats
    : {
        hp: roundStat(mutatedStats.hp * getPlayerHpMultiplier(profile)),
        atk: roundStat(mutatedStats.atk * getPlayerAtkMultiplier(profile)),
      };
  return {
    uid,
    ballId: ball.id,
    isCloned: Boolean(ball.isCloned || isClonedBallId(ball.id)),
    ramoMutated: isRamoMutated,
    name: ball.name,
    rarity: ball.rarity,
    level: scaled.level,
    maxHp: finalStats.hp,
    hp: finalStats.hp,
    baseAtk: finalStats.atk,
    atk: finalStats.atk,
    multiHitCount: getAttackMultiHitCount({ ...ball, level: scaled.level }),
    weaponType: typeof ball.weaponType === 'string' ? ball.weaponType : '',
    attributes: Array.isArray(ball.attributes) ? [...ball.attributes] : [],
    piercing: Boolean(ball.piercing),
    isPhysical: ball.isPhysical !== false,
    svg: ball.svg,
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: false,
    isPresentStack: false,
    presentQueue: [],
    presentFrontTurnCounter: 0,
    spawnedByUid: String(ball.spawnedByUid || ''),
    ownerUid: String(ball.ownerUid || ''),
    stackCount: Math.max(1, Number(ball.stackCount) || 1),
    blizzardCharge: 0,
    usedFirstAoeAttack: false,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    shieldHp: 0,
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    presentAtkBuff: false,
    presentMaxHpBoosted: false,
    chillGauge: 0,
    frostFreezeTurns: 0,
    yellowSynergyActive: Boolean(ball.yellowSynergyActive),
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    titanAtkDebuffPct: 0,
    titanVulnPct: 0,
    titanMissChancePct: 0,
    titanDebuffSources: {},
    burnTurns: 0,
    heavyBurnChanceTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    clockTick: 0,
    poisonStacks: 0,
    poisonHalfAtk: 0,
    poisonTurns: 0,
    damageTakenVulnTurns: 0,
    damageTakenVulnMult: 1,
    glitchTurns: 0,
    glitchMult: 1,
    glitchCopied: false,
    honeyStacks: 0,
    honeySkipNextTurn: false,
    blackOreChips: 0,
    blackOreOrigMaxHp: ball.hp,
    blackOreOrigAtk: ball.atk,
    blackOreTimeStopUsed: false,
    lambCooked: false,
    hackerToolHits: 0,
    adminRamoHijacked: false,
    confusedTurns: 0,
    confusedTurnCounter: 0,
    frostDjAtkBonusPct: 0,
    frostDjHpBonusPct: 0,
    frostDjBaseMaxHp: ball.hp,
    frostDjBuffActive: false,
    fanbotAtkMult: 1,
    fanbotAppliedHpMult: 1,
    fanbotTurnCounter: 0,
    fanbotDjBoostTurns: 0,
    medicBandages: getBaseBallId(ball.id) === 'medic_ball' ? MEDIC_BALL_INITIAL_BANDAGES : 0,
    titanTreeCharge: 0,
    titanTreeWitherUsed: false,
    isWithered: false,
    kakizomeBlindByUid: '',
    kakizomeAttackCount: 0,
    osechiWaUsed: false,
    hatsuhinodeBuff: false,
    hatsuhinodeBuffTurns: 0,
    witheredTurns: 0,
    isFlowerField: false,
    flowerFieldCount: 0,
    eliteAbsorbReady: false,
    medkitCount:
      getBaseBallId(ball.id) === 'upgraded_titan_medic_ball' ? TITAN_MEDIC_INITIAL_MEDKITS : 0,
    plasticBoxTurns: 0,
    plasticTransformForm: '',
    oneShotPerfectCount: 0,
    sizeScale: Number(ball.sizeScale) || 1,
    isMinion: Boolean(ball.isMinion || ball.isElfMinion || getBaseBallId(ball.id) === 'elf_minion'),
    isElfMinion: Boolean(ball.isElfMinion || getBaseBallId(ball.id) === 'elf_minion'),
    spawnedMinions: Boolean(ball.spawnedMinions),
    parryTurns: Math.max(0, Number(ball.parryTurns) || 0),
    parryJustActivated: Boolean(ball.parryJustActivated),
    dead: false,
  };
}

function createWoodWallUnit(summonerUnit) {
  const wallHp = roundStat(summonerUnit.maxHp / 2);
  return {
    uid: `${summonerUnit.uid}_wall`,
    ballId: 'wood_wall',
    name: '木の壁',
    rarity: summonerUnit.rarity,
    level: summonerUnit.level,
    maxHp: wallHp,
    hp: wallHp,
    baseAtk: 0,
    atk: 0,
    attributes: [],
    piercing: false,
    isPhysical: false,
    svg: WOOD_WALL_SVG,
    revived: false,
    exploded: false,
    summonedWall: true,
    spearTriggered: false,
    isWall: true,
    isFlower: false,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    shieldHp: 0,
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    chillGauge: 0,
    frostFreezeTurns: 0,
    yellowSynergyActive: false,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    titanAtkDebuffPct: 0,
    titanVulnPct: 0,
    titanMissChancePct: 0,
    titanDebuffSources: {},
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    oneShotPerfectCount: 0,
    dead: false,
  };
}

function createFlowerFieldUnit(summonerUnit) {
  const stats = computeFlowerFieldStats(summonerUnit);
  const nextCount = (Number(summonerUnit.flowerFieldCount) || 0) + 1;
  summonerUnit.flowerFieldCount = nextCount;
  return {
    uid: `${summonerUnit.uid}_field_${nextCount}`,
    ballId: 'flower_field',
    name: '花畑',
    rarity: summonerUnit.rarity,
    level: summonerUnit.level,
    maxHp: stats.maxHp,
    hp: stats.hp,
    baseAtk: stats.atk,
    atk: stats.atk,
    attributes: ['花畑'],
    piercing: false,
    isPhysical: true,
    svg: FLOWER_FIELD_UNIT_SVG,
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: false,
    isFlowerField: true,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    shieldHp: 0,
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    chillGauge: 0,
    frostFreezeTurns: 0,
    yellowSynergyActive: false,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    titanAtkDebuffPct: 0,
    titanVulnPct: 0,
    titanMissChancePct: 0,
    titanDebuffSources: {},
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    oneShotPerfectCount: 0,
    dead: false,
  };
}

function createFlowerUnit(summonerUnit) {
  return {
    uid: `${summonerUnit.uid}_flower`,
    ballId: 'flower',
    name: '花',
    rarity: summonerUnit.rarity,
    level: summonerUnit.level,
    maxHp: 10,
    hp: 10,
    baseAtk: 1,
    atk: 1,
    attributes: [],
    piercing: false,
    isPhysical: true,
    svg: FLOWER_UNIT_SVG,
    revived: false,
    exploded: false,
    summonedWall: false,
    spearTriggered: false,
    isWall: false,
    isFlower: true,
    growthStage: 'none',
    flowerSpawned: false,
    attacksMade: 0,
    turnCounter: 0,
    benchTurnCounter: 0,
    parryCounter: 0,
    laserCharged: false,
    isHardened: false,
    shieldHp: 0,
    atkBuffTurns: 0,
    atkBuffMultiplier: 1,
    chillGauge: 0,
    frostFreezeTurns: 0,
    yellowSynergyActive: false,
    atkDebuffTurns: 0,
    atkMultiplier: 1,
    missDebuffTurns: 0,
    titanAtkDebuffPct: 0,
    titanVulnPct: 0,
    titanMissChancePct: 0,
    titanDebuffSources: {},
    burnTurns: 0,
    iceTurns: 0,
    stunTurns: 0,
    eatenTurns: 0,
    eatenByUid: '',
    eatenDigestDmg: 0,
    oneShotPerfectCount: 0,
    dead: false,
  };
}

function saveActiveBattleSnapshot() {
  try {
    if (currentScreen !== 'battle' || !battleState || battleState.isParty) {
      return;
    }
    const snapshot = serializeBattleState(battleState, battleSpeedIndex);
    if (!snapshot) {
      localStorage.removeItem(ACTIVE_BATTLE_STORAGE_KEY);
      return;
    }
    localStorage.setItem(ACTIVE_BATTLE_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors
  }
}

function clearActiveBattleSnapshot() {
  try {
    localStorage.removeItem(ACTIVE_BATTLE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function loadActiveBattleSnapshot() {
  try {
    const raw = localStorage.getItem(ACTIVE_BATTLE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const restored = deserializeBattleState(
      parsed,
      BALL_CATALOG,
      WOOD_WALL_SVG,
      DEFAULT_BALL_ID,
      pickNextWord,
      FLOWER_UNIT_SVG
    );
    if (!restored) {
      clearActiveBattleSnapshot();
      return null;
    }
    return restored;
  } catch {
    clearActiveBattleSnapshot();
    return null;
  }
}

function applyYellowLaserSynergyToTeam(team) {
  if (!Array.isArray(team) || !hasRedLaserSynergyInTeam(team)) return;
  for (const unit of team) {
    if (!unit || unit.isWall || unit.isFlower || unit.isPresentStack) continue;
    if (getBaseBallId(unit.ballId) === 'yellow_laser_ball' && !unit.yellowSynergyActive) {
      unit.maxHp = roundStat(unit.maxHp * 1.5);
      unit.hp = unit.maxHp;
      unit.baseAtk = roundStat((unit.baseAtk || unit.atk) * 1.5);
      unit.atk = unit.baseAtk;
      unit.yellowSynergyActive = true;
    }
  }
}

function initBattleState(mode = 'vs', startWave = 1) {
  battleSessionCounter += 1;
  const isEndless = mode === 'endless';
  const resolvedStartWave = isEndless
    ? normalizeEndlessStartWave(startWave, profile.endlessBestWave)
    : 1;
  const initialPlayerRoster = profile.equippedBalls.map((ballId, idx) => {
    const ball = resolveBallSpec(ballId, BALL_CATALOG) || BALL_CATALOG[DEFAULT_BALL_ID];
    const level = profile.ballLevels ? (profile.ballLevels[ball.id] || 1) : 1;
    return { uid: `p_${idx}`, ballId: ball.id, level };
  });

  const playerTeam = initialPlayerRoster.map((entry) => {
    const ball = resolveBallSpec(entry.ballId, BALL_CATALOG) || BALL_CATALOG[DEFAULT_BALL_ID];
    return createUnitInstance(ball, entry.uid);
  });
  const isChristmasEasy = mode === 'xmas_easy';
  const isChristmasNormal = mode === 'xmas_normal';
  const isChristmasHard = mode === 'xmas_hard';
  const isChristmasNightmare = mode === 'xmas_nightmare';
  const isChristmasBattle = isChristmasEasy || isChristmasNormal || isChristmasHard || isChristmasNightmare;
  const isStory = mode === 'story';
  const storyStage = isStory ? Math.max(1, Math.min(GRASSLAND_TOTAL_STAGES, Math.floor(Number(startWave) || 1))) : 0;
  const storyDifficulty =
    isStory && pendingStoryDifficulty === 'hard' && isStoryHardModeUnlocked(profile.storyClearedStages)
      ? 'hard'
      : 'normal';

  applyYellowLaserSynergyToTeam(playerTeam);

  let enemyTeam;
  if (isStory) {
    const storySpecs = expandStoryStageEnemies(storyStage);
    enemyTeam = storySpecs.map((entry, idx) => {
      const spec = resolveBallSpec(entry.ballId, BALL_CATALOG) || BALL_CATALOG.sponge_ball;
      const unit = createUnitInstance({ ...spec, level: entry.level }, `e_story_${storyStage}_${idx}`);
      if (storyDifficulty === 'hard') {
        unit.maxHp = roundStat(unit.maxHp * STORY_HARD_HP_MULT);
        unit.hp = unit.maxHp;
        unit.baseAtk = roundStat(unit.baseAtk * STORY_HARD_ATK_MULT);
        unit.atk = unit.baseAtk;
      }
      return unit;
    });
  } else if (isEndless) {
    const waveSpecs = buildEndlessEnemySpecs(resolvedStartWave, BALL_CATALOG, { partySize: 1 });
    enemyTeam = waveSpecs.map((spec, idx) =>
      createUnitInstance(spec, `e_w${resolvedStartWave}_${idx}`)
    );
  } else if (isChristmasEasy) {
    const easySpecs = [
      ...Array(4).fill(BALL_CATALOG.snow_ball),
      ...Array(4).fill(BALL_CATALOG.snow_sponge_ball),
    ];
    enemyTeam = easySpecs.map((spec, idx) =>
      createUnitInstance({ ...spec, level: 1 }, `e_xmas_e_${idx}`)
    );
  } else if (isChristmasNormal) {
    const normalSpecs = [
      ...Array(6).fill({ ...BALL_CATALOG.snow_sponge_ball, level: 25 }),
      ...Array(2).fill({ ...BALL_CATALOG.icicle_ball, level: 15 }),
    ];
    enemyTeam = normalSpecs.map((spec, idx) =>
      createUnitInstance(spec, `e_xmas_n_${idx}`)
    );
  } else if (isChristmasHard) {
    const hardSpecs = Array(XMAS_HARD_ENEMIES.count).fill({
      ...BALL_CATALOG[XMAS_HARD_ENEMIES.ballId],
      level: XMAS_HARD_ENEMIES.level,
    });
    enemyTeam = hardSpecs.map((spec, idx) =>
      createUnitInstance(spec, `e_xmas_h_${idx}`)
    );
  } else if (isChristmasNightmare) {
    const nightmareSpecs = [
      ...Array(XMAS_NIGHTMARE_ENEMIES.count).fill({
        ...BALL_CATALOG[XMAS_NIGHTMARE_ENEMIES.ballId],
        level: XMAS_NIGHTMARE_ENEMIES.level,
      }),
      ...Array(XMAS_NIGHTMARE_ENEMIES.secondaryCount).fill({
        ...BALL_CATALOG[XMAS_NIGHTMARE_ENEMIES.secondaryBallId],
        level: XMAS_NIGHTMARE_ENEMIES.secondaryLevel,
      }),
    ];
    enemyTeam = nightmareSpecs.map((spec, idx) =>
      createUnitInstance(spec, `e_xmas_nm_${idx}`)
    );
  } else {
    enemyTeam = playerTeam.map((playerUnit, idx) => {
      const picked = pickEnemyBallForPlayerUnit(playerUnit);
      const isMutated = shouldApplyRamoMutation(liveEventState);
      return createUnitInstance({ ...picked, level: playerUnit.level, ramoMutated: isMutated }, `e_${idx}`);
    });

    // If the player has reached the guaranteed win threshold for Rare+, ensure at least 1 enemy spawns at that rarity (never unique)
    const guaranteedRarity = getGuaranteedPityRarity(profile, BALL_CATALOG);
    if (guaranteedRarity && !enemyTeam.some((u) => u.rarity === guaranteedRarity)) {
      const candidates = getVsCatalogBallsByRarity(guaranteedRarity);
      if (candidates.length > 0) {
        const slotIdx = Math.floor(Math.random() * enemyTeam.length);
        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        const matchLevel = playerTeam[slotIdx]?.level || 1;
        const isMutated = shouldApplyRamoMutation(liveEventState);
        enemyTeam[slotIdx] = createUnitInstance({ ...picked, level: matchLevel, ramoMutated: isMutated }, `e_${slotIdx}`);
      }
    }
    const mythicRoll = rollVsMythicEnemy(profile, BALL_CATALOG, {
      luckMultiplier: getLuckMultiplier(profile),
    });
    if (mythicRoll.triggered && mythicRoll.ball && enemyTeam.length > 0) {
      const slotIdx = Math.floor(Math.random() * enemyTeam.length);
      const matchLevel = playerTeam[slotIdx]?.level || 1;
      const isMutated = shouldApplyRamoMutation(liveEventState);
      enemyTeam[slotIdx] = createUnitInstance(
        { ...mythicRoll.ball, level: matchLevel, ramoMutated: isMutated },
        `e_${slotIdx}`
      );
    }
    applyYellowLaserSynergyToTeam(enemyTeam);
    const slotScale = getEnemySlotScalingMultiplier(playerTeam.length);
    if (slotScale > 1) {
      enemyTeam.forEach((enemyUnit) => {
        enemyUnit.maxHp = roundStat(enemyUnit.maxHp * slotScale);
        enemyUnit.hp = enemyUnit.maxHp;
        enemyUnit.baseAtk = roundStat(enemyUnit.baseAtk * slotScale);
        enemyUnit.atk = enemyUnit.baseAtk;
      });
    }
  }

  // Elf Camp Ball: starts battle with 1 Elf spawned directly in front of it
  const initialPlayerCamps = playerTeam.filter((u) => u && !u.dead && getBaseBallId(u.ballId) === 'elf_camp_ball');
  for (const campUnit of initialPlayerCamps) {
    spawnOrStackElfForCamp(campUnit, playerTeam);
  }
  const initialEnemyCamps = enemyTeam.filter((u) => u && !u.dead && getBaseBallId(u.ballId) === 'elf_camp_ball');
  for (const campUnit of initialEnemyCamps) {
    spawnOrStackElfForCamp(campUnit, enemyTeam);
  }
  syncFanbotTeamAuras(playerTeam);
  syncFanbotTeamAuras(enemyTeam);

  battleState = {
    sessionId: battleSessionCounter,
    battleMode: mode,
    isEndless,
    isStory,
    storyStage,
    storyDifficulty,
    isChristmasBattle,
    wave: resolvedStartWave,
    startWave: resolvedStartWave,
    initialPlayerRoster: isEndless ? initialPlayerRoster : [],
    playerTeam,
    enemyTeam,
    currentWord: pickNextWord(null),
    typedIndex: 0,
    ...createInitialTypingComboState(),
    turn: 'player',
    blizzardActionMode: 'attack',
    isResolvingTurn: false,
    rewardClaimed: false,
    pendingPresentRewards: [],
    earnedMaterials: {},
    otoshidamaCoinMult: 1.0,
  };
}

function createBattleUnitElement(unit, isEnemy, isFrontTank, isFrontAttacker) {
  const wrapper = document.createElement('div');
  wrapper.dataset.uid = unit.uid;
  const sizeScale = Math.max(0.5, Number(unit.sizeScale) || 1);
  if (sizeScale !== 1) {
    wrapper.style.setProperty('--unit-size-scale', String(sizeScale));
  }
  const statusFx = getPersistentStatusClasses(unit);
  const isParryReady = statusFx.isParryReady;
  wrapper.className = [
    'battle-unit',
    isEnemy ? 'battle-unit-enemy' : 'battle-unit-player',
    unit.dead ? 'battle-unit-dead' : '',
    unit.isWithered ? 'battle-unit-withered' : '',
    unit.isWall ? 'battle-unit-wall' : '',
    !unit.dead && (Number(unit.glitchTurns) || 0) > 0 ? 'battle-unit-glitched' : '',
    unit.ramoMutated ? 'ramo-mutated-unit' : '',
    !unit.dead && (isFrontTank || isFrontAttacker) ? 'battle-unit-active' : '',
    ...statusFx.classes,
  ]
    .filter(Boolean)
    .join(' ');

  const baseId = getBaseBallId(unit.ballId);
  const decodedUnitHp = decodeInfinityToken(unit.hp, 0);
  const decodedUnitMaxHp = decodeInfinityToken(unit.maxHp, 1);
  const hpPct =
    unit.dead || decodedUnitHp <= 0
      ? 0
      : decodedUnitHp === Infinity
        ? 100
        : Math.max(0, Math.min(100, (decodedUnitHp / (decodedUnitMaxHp || 1)) * 100));
  const shieldHpVal = Math.max(0, Number(unit.shieldHp) || 0);
  const chillVal = Math.max(0, Math.min(1, Number(unit.chillGauge) || 0));
  const chillPct = Math.round(chillVal * 100);
  const statusTag = unit.dead
    ? unit.isWall
      ? '破壊'
      : '撃破'
    : unit.isWall
      ? '壁'
      : isFrontAttacker
        ? '先頭'
        : '';

  const chips = [];
  if (!unit.dead) {
    if (unit.ramoMutated) {
      chips.push('<span class="battle-unit-status-chip battle-chip-ramo-mutated">👾 らも変異</span>');
    }
    if (unit.piercing) {
      chips.push('<span class="battle-unit-status-chip battle-chip-pierce">貫通</span>');
    }
    if (shieldHpVal > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-shield">🛡${formatStat(shieldHpVal)}</span>`);
    }
    if ((unit.atkBuffTurns || 0) > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-atk-buff">攻×${formatStat(unit.atkBuffMultiplier || AXE_BUFF_MULTIPLIER)}(${unit.atkBuffTurns})</span>`);
    }
    if (unit.laserCharged) {
      chips.push('<span class="battle-unit-status-chip battle-chip-laser">レーザー2.5倍</span>');
    }
    if (baseId === 'sword_ball') {
      chips.push(
        isParryReady
          ? '<span class="battle-unit-status-chip battle-chip-parry">パリィ待機</span>'
          : `<span class="battle-unit-status-chip battle-chip-parry">パリィ${unit.parryCounter % 4}/4</span>`
      );
    }
    if (baseId === 'shield_ball') {
      const sStep = unit.turnCounter % 3;
      chips.push(
        sStep === 2
          ? `<span class="battle-unit-status-chip battle-chip-shield">次 🛡+${SHIELD_BALL_GAIN}!</span>`
          : `<span class="battle-unit-status-chip battle-chip-shield">盾 ${sStep}/3</span>`
      );
    }
    if (baseId === 'axe_ball') {
      const aStep = unit.turnCounter % 4;
      chips.push(
        aStep === 3
          ? '<span class="battle-unit-status-chip battle-chip-atk-buff">次 斧バフ!</span>'
          : `<span class="battle-unit-status-chip battle-chip-atk-buff">斧 ${aStep}/4</span>`
      );
    }
    if (baseId === 'iron_ball') {
      const iStep = unit.turnCounter % 3;
      chips.push(
        iStep === 2
          ? '<span class="battle-unit-status-chip battle-chip-iron">次 鉄棘8方向!</span>'
          : `<span class="battle-unit-status-chip battle-chip-iron">鉄棘 ${iStep}/3</span>`
      );
    }
    if (baseId === 'yellow_laser_ball') {
      if (unit.yellowSynergyActive) {
        chips.push('<span class="battle-unit-status-chip battle-chip-synergy">赤連携×1.5</span>');
      }
      const yStep = unit.turnCounter % 6;
      chips.push(
        yStep === 5
          ? '<span class="battle-unit-status-chip battle-chip-stun">次 雷レーザー!</span>'
          : `<span class="battle-unit-status-chip battle-chip-stun">雷 ${yStep}/6</span>`
      );
    }
    if (baseId === 'tree_ball') {
      if (unit.growthStage === 'seed') {
        chips.push('<span class="battle-unit-status-chip battle-chip-tree-seed">種</span>');
      } else if (unit.growthStage === 'sprout') {
        chips.push('<span class="battle-unit-status-chip battle-chip-tree-sprout">子葉</span>');
      } else if (unit.growthStage === 'bloomed') {
        chips.push('<span class="battle-unit-status-chip battle-chip-tree-bloom">開花済み</span>');
      }
    }
    if (baseId === 'titan_tree_ball') {
      if (unit.isWithered) {
        chips.push(
          `<span class="battle-unit-status-chip battle-chip-withered">枯れ(残${unit.witheredTurns || 0}T)</span>`
        );
      } else if ((unit.flowerFieldCount || 0) >= TITAN_TREE_FLOWER_FIELD_MAX_COUNT) {
        chips.push(
          `<span class="battle-unit-status-chip battle-chip-tree-bloom">花畑完了(${TITAN_TREE_FLOWER_FIELD_MAX_COUNT}/${TITAN_TREE_FLOWER_FIELD_MAX_COUNT})</span>`
        );
      } else {
        chips.push(
          `<span class="battle-unit-status-chip battle-chip-tree-sprout">花畑 ${unit.titanTreeCharge || 0}/${TITAN_TREE_FLOWER_FIELD_TURNS} (${unit.flowerFieldCount || 0}/${TITAN_TREE_FLOWER_FIELD_MAX_COUNT})</span>`
        );
      }
    }
    if (isEliteSpongeBall(baseId)) {
      if (unit.eliteAbsorbReady) {
        chips.push('<span class="battle-unit-status-chip battle-chip-absorb-ready">吸収待機!</span>');
      } else {
        const abStep = (unit.turnCounter || 0) % ELITE_SPONGE_ABSORB_INTERVAL;
        chips.push(`<span class="battle-unit-status-chip battle-chip-absorb">吸収 ${abStep}/${ELITE_SPONGE_ABSORB_INTERVAL}</span>`);
      }
    }
    if (baseId === 'red_laser_ball') {
      const rem = unit.turnCounter % 3;
      if (rem === 2) {
        chips.push('<span class="battle-unit-status-chip battle-chip-red-laser-ready">次ターン発射!</span>');
      } else {
        chips.push(`<span class="battle-unit-status-chip battle-chip-red-laser">充填${rem}/3</span>`);
      }
    }
    if (baseId === 'one_shot_ball' && (unit.oneShotPerfectCount || 0) > 0) {
      chips.push('<span class="battle-unit-status-chip battle-chip-oneshot">攻×1.1</span>');
    }
    if (baseId === 'magician_ball') {
      const charge = unit.attacksMade % 5;
      const nextSpellKey = getNextMagicianSpell(unit);
      const nextSpell = MAGICIAN_SPELLS[nextSpellKey] || MAGICIAN_SPELLS.fire;
      chips.push(
        charge === 4
          ? `<span class="battle-unit-status-chip battle-chip-magician-ready">次 ${nextSpell.label}!</span>`
          : `<span class="battle-unit-status-chip battle-chip-magician">${nextSpell.label} ${charge}/5</span>`
      );
    }
    if (baseId === 'titan_drill_ball') {
      const eatCharge = (unit.attacksMade || 0) % 5;
      chips.push(
        eatCharge === 4
          ? '<span class="battle-unit-status-chip battle-chip-titan-ready">次 捕食!</span>'
          : `<span class="battle-unit-status-chip battle-chip-titan">捕食 ${eatCharge}/5</span>`
      );
    }
    if (baseId === 'icicle_ball') {
      const icicleStep = unit.turnCounter % 3;
      chips.push(
        icicleStep === 2
          ? '<span class="battle-unit-status-chip battle-chip-icicle">次 つらら!</span>'
          : `<span class="battle-unit-status-chip battle-chip-icicle">つらら ${icicleStep}/3</span>`
      );
    }
    if (baseId === 'blizzard_ball') {
      const bCharge = Math.max(0, Number(unit.blizzardCharge) || 0);
      chips.push(
        bCharge >= BLIZZARD_CHARGE_MAX
          ? '<span class="battle-unit-status-chip battle-chip-blizzard-ready">次 ふぶき!</span>'
          : `<span class="battle-unit-status-chip battle-chip-blizzard">吹雪 ${bCharge}/${BLIZZARD_CHARGE_MAX}</span>`
      );
    }
    if (baseId === 'christmas_tree_ball') {
      const pStep = unit.turnCounter % 2;
      chips.push(
        pStep === 1
          ? '<span class="battle-unit-status-chip battle-chip-tree-present">次 🎁出現!</span>'
          : `<span class="battle-unit-status-chip battle-chip-tree-present">🎁出現 ${pStep}/2</span>`
      );
    }
    if (baseId === 'present_elf_ball') {
      const gStep = unit.turnCounter % 3;
      chips.push(
        gStep === 2
          ? '<span class="battle-unit-status-chip battle-chip-tree-present">次 🎁!</span>'
          : `<span class="battle-unit-status-chip battle-chip-tree-present">🎁 ${gStep}/3</span>`
      );
    }
    if (baseId === 'santa_ball' && !isFrontAttacker) {
      const sStep = (Number(unit.benchTurnCounter) || 0) % 4;
      chips.push(
        sStep === 3
          ? '<span class="battle-unit-status-chip battle-chip-tree-present">次 サンタ支援!</span>'
          : `<span class="battle-unit-status-chip battle-chip-tree-present">サンタ ${sStep}/4</span>`
      );
    }
    if (baseId === 'upgraded_titan_present_ball') {
      const tStep = (Number(unit.turnCounter) || 0) % 2;
      chips.push(
        tStep === 1
          ? '<span class="battle-unit-status-chip battle-chip-titan-debuff">次 ボックス!</span>'
          : `<span class="battle-unit-status-chip battle-chip-titan-debuff">ボックス ${tStep}/2</span>`
      );
    }
    if (baseId === 'upgraded_banhammer_titan_admin_ball') {
      if (!unit.usedFirstAoeAttack) {
        chips.push('<span class="battle-unit-status-chip battle-chip-titan-aoe">初回全体攻撃</span>');
      }
      if ((Number(unit.level) || 1) >= 50) {
        chips.push('<span class="battle-unit-status-chip battle-chip-double-hit">2回攻撃</span>');
      }
    }
    if (unit.presentAtkBuff) {
      chips.push('<span class="battle-unit-status-chip battle-chip-atk-buff">🎁攻×1.35</span>');
    }
    if (unit.isPresentStack && Array.isArray(unit.presentQueue) && unit.presentQueue.length > 0) {
      const frontColor = unit.presentQueue[0];
      const fTurn = Math.max(0, Number(unit.presentFrontTurnCounter) || 0);
      if (frontColor === 'red') {
        chips.push(`<span class="battle-unit-status-chip battle-chip-burn">赤 火 ${fTurn % 3}/3</span>`);
      } else if (frontColor === 'blue') {
        chips.push(`<span class="battle-unit-status-chip battle-chip-ice">青 凍 ${fTurn % 3}/3</span>`);
      } else if (frontColor === 'yellow') {
        chips.push(`<span class="battle-unit-status-chip battle-chip-stun">黄 痺 ${fTurn % 4}/4</span>`);
      }
    }
    if (unit.isHardened) {
      chips.push('<span class="battle-unit-status-chip battle-chip-shield">固まる</span>');
    }
    if (chillPct > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-chill">寒気 ${chillPct}%</span>`);
    }
    if ((unit.frostFreezeTurns || 0) > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-ice">凍結(${unit.frostFreezeTurns})</span>`);
    }
    if ((unit.burnTurns || 0) > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-burn">火(${unit.burnTurns})</span>`);
    }
    if ((unit.iceTurns || 0) > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-ice">氷(${unit.iceTurns})</span>`);
    }
    if ((unit.stunTurns || 0) > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-stun">スタン(${unit.stunTurns})</span>`);
    }
    if ((unit.eatenTurns || 0) > 0) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-eaten">捕食(${unit.eatenTurns})</span>`);
    }
    if (unit.kakizomeBlindByUid) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-kakizome">書視界悪化(${(Number(unit.kakizomeAttackCount) || 0) % KAKIZOME_MISS_EVERY}/${KAKIZOME_MISS_EVERY})</span>`);
    }
    if (unit.hatsuhinodeBuff) {
      chips.push(`<span class="battle-unit-status-chip battle-chip-ny">初日の出バフ</span>`);
    }
    if (baseId === 'mochi_ball') {
      const mStep = (Number(unit.turnCounter) || 0) % MOCHI_STUN_INTERVAL;
      chips.push(
        mStep === MOCHI_STUN_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-ny">次 餅包み!</span>'
          : `<span class="battle-unit-status-chip battle-chip-ny">餅 ${mStep}/${MOCHI_STUN_INTERVAL}</span>`
      );
    }
    if (baseId === 'kakizome_ball') {
      const kStep = (Number(unit.turnCounter) || 0) % KAKIZOME_INTERVAL;
      chips.push(
        kStep === KAKIZOME_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-kakizome">次 書き初め!</span>'
          : `<span class="battle-unit-status-chip battle-chip-kakizome">書 ${kStep}/${KAKIZOME_INTERVAL}</span>`
      );
    }
    if (baseId === 'shrine_ball') {
      const shStep = (Number(unit.turnCounter) || 0) % SHRINE_INTERVAL;
      chips.push(
        shStep === SHRINE_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-ny">次 神社盾!</span>'
          : `<span class="battle-unit-status-chip battle-chip-ny">神社 ${shStep}/${SHRINE_INTERVAL}</span>`
      );
    }
    if (baseId === 'otoshidama_ball') {
      const otMult = getOtoshidamaCoinMult(battleState);
      chips.push(`<span class="battle-unit-status-chip battle-chip-ny">🧧×${otMult.toFixed(1)}</span>`);
    }
    if (baseId === 'osechi_ball') {
      const tier = getOsechiTier(unit);
      chips.push(`<span class="battle-unit-status-chip battle-chip-ny">${getOsechiTierLabel(tier)}</span>`);
    }
    if (baseId === 'hatsuhinode_ball') {
      const hStep = (Number(unit.turnCounter) || 0) % HATSUHINODE_AOE_INTERVAL;
      chips.push(
        hStep === HATSUHINODE_AOE_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-ny">次 初日の出!</span>'
          : `<span class="battle-unit-status-chip battle-chip-ny">日の出 ${hStep}/${HATSUHINODE_AOE_INTERVAL}</span>`
      );
    }
    if (unit.atkDebuffTurns > 0) {
      const atkPct = Math.round((Number(unit.atkMultiplier) || 0.75) * 100);
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-debuff">攻${atkPct}%(${unit.atkDebuffTurns})</span>`
      );
    }
    if (unit.missDebuffTurns > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-miss">命中50%(${unit.missDebuffTurns})</span>`
      );
    }
    if ((unit.titanAtkDebuffPct || 0) > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-titan-debuff">攻-${Math.round(unit.titanAtkDebuffPct * 100)}%</span>`
      );
    }
    if ((unit.titanVulnPct || 0) > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-titan-debuff">被ダメ+${Math.round(unit.titanVulnPct * 100)}%</span>`
      );
    }
    if ((unit.titanMissChancePct || 0) > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-titan-debuff">ミス${unit.titanMissChancePct}%</span>`
      );
    }
    if (baseId === 'clock_ball') {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-clock">⏰ ${Math.max(0, Number(unit.clockTick) || 0)}/${CLOCK_BALL_MAX_TICKS}</span>`
      );
    }
    if (baseId === 'fire_ball') {
      const fSingle = (Number(unit.turnCounter) || 0) % 5;
      const fAll = (Number(unit.turnCounter) || 0) % 12;
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-burn">🔥 ${fSingle}/5 全${fAll}/12</span>`
      );
    }
    if ((unit.poisonStacks || 0) > 0) {
      const pIdx = Math.min(POISON_MULTIPLIERS.length - 1, Math.max(0, (unit.poisonStacks || 1) - 1));
      const pMult = POISON_MULTIPLIERS[pIdx];
      const pDmg = roundStat((Number(unit.poisonHalfAtk) || 0) * pMult);
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-poison">☠️ 毒×${pMult} (${formatStat(pDmg)})</span>`
      );
    }
    if ((unit.heavyBurnChanceTurns || 0) > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-burn">🔥大火傷(${unit.heavyBurnChanceTurns})</span>`
      );
    }
    if (baseId === DRAGON_GLIDER_BALL_ID) {
      const dStep = (Number(unit.turnCounter) || 0) % DRAGON_GLIDER_INTERVAL;
      chips.push(
        dStep === DRAGON_GLIDER_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-thunder">次 ドラゴングライダー!</span>'
          : `<span class="battle-unit-status-chip battle-chip-laser">グライダー ${dStep}/${DRAGON_GLIDER_INTERVAL}</span>`
      );
    }
    if (baseId === 'elf_camp_ball') {
      const eStep = (Number(unit.benchTurnCounter) || 0) % ELF_CAMP_SPAWN_INTERVAL;
      chips.push(
        eStep === ELF_CAMP_SPAWN_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-elf">次 エルフ召喚!</span>'
          : `<span class="battle-unit-status-chip battle-chip-elf">召喚 ${eStep}/${ELF_CAMP_SPAWN_INTERVAL}</span>`
      );
    }
    if (unit.isElfMinion || baseId === 'elf_minion') {
      const stack = Math.max(1, Math.floor(Number(unit.stackCount) || 1));
      if (stack > 1) {
        chips.push(`<span class="battle-unit-status-chip battle-chip-elf">エルフ ×${stack}</span>`);
      }
      const hStep = (Number(unit.turnCounter) || 0) % 3;
      chips.push(
        hStep === 2
          ? '<span class="battle-unit-status-chip battle-chip-elf">次 🎁10%回復!</span>'
          : `<span class="battle-unit-status-chip battle-chip-elf">3連撃 / 回復 ${hStep}/3</span>`
      );
    }
    if (baseId === 'frost_dj_ball') {
      const djStep = (Number(unit.turnCounter) || 0) % FROST_DJ_BUFF_INTERVAL;
      chips.push(
        djStep === FROST_DJ_BUFF_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-frost-dj">次 🎵全体バフ!</span>'
          : `<span class="battle-unit-status-chip battle-chip-frost-dj">🎵 ${djStep}/${FROST_DJ_BUFF_INTERVAL}</span>`
      );
    }
    if (unit.frostDjBuffActive) {
      const daStep = (Number(unit.turnCounter) || 0) % FROST_DJ_DOUBLE_ACT_INTERVAL;
      chips.push(
        daStep === FROST_DJ_DOUBLE_ACT_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-dj-buff">次 🎧2回行動!</span>'
          : `<span class="battle-unit-status-chip battle-chip-dj-buff">🎧2回 ${daStep}/${FROST_DJ_DOUBLE_ACT_INTERVAL}</span>`
      );
    }
    const djAtkPct = Math.round((Number(unit.frostDjAtkBonusPct) || 0) * 100);
    const djHpPct = Math.round((Number(unit.frostDjHpBonusPct) || 0) * 1000) / 10;
    if (djAtkPct > 0 || djHpPct > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-frost-dj">🎵攻+${djAtkPct}% HP+${djHpPct}%</span>`
      );
    }
    if (baseId === 'dj_ball') {
      const djCyclePos = ((Number(unit.turnCounter) || 0) % DJ_BALL_CYCLE_LEN) + 1;
      const nextLabel =
        djCyclePos === 1
          ? '次 🎧ダメ×1.05'
          : djCyclePos === 2
            ? '次 💥衝撃波'
            : djCyclePos === 3
              ? '次 🎵HP+3%'
              : `次 休み(${djCyclePos}/5)`;
      const benchStep = (Number(unit.benchTurnCounter) || 0) % DJ_BALL_BENCH_INTERVAL;
      chips.push(`<span class="battle-unit-status-chip battle-chip-dj">${nextLabel} / 控${benchStep}/${DJ_BALL_BENCH_INTERVAL}</span>`);
    }
    const djDmgPct = Math.round((Number(unit.djBallDmgBonusPct) || 0) * 100);
    if (djDmgPct > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-dj">🎧ダメ+${djDmgPct}%</span>`
      );
    }
    if (baseId === 'dj_fanbot_ball') {
      const fbStep = (Number(unit.fanbotTurnCounter) || 0) % FANBOT_DJ_BOOST_INTERVAL;
      chips.push(
        fbStep === FANBOT_DJ_BOOST_INTERVAL - 1
          ? '<span class="battle-unit-status-chip battle-chip-dj">次 📻全体攻×1.8!</span>'
          : `<span class="battle-unit-status-chip battle-chip-dj">📻 ${fbStep}/${FANBOT_DJ_BOOST_INTERVAL}</span>`
      );
    }
    const fanbotAuraAtk = Math.max(1, Number(unit.fanbotAtkMult) || 1);
    const fanbotAuraHp = Math.max(1, Number(unit.fanbotAppliedHpMult) || 1);
    if (fanbotAuraAtk > 1.001 || fanbotAuraHp > 1.001) {
      const parts = [];
      if (fanbotAuraAtk > 1.001) parts.push(`攻×${formatStat(fanbotAuraAtk)}`);
      if (fanbotAuraHp > 1.001) parts.push(`HP×${formatStat(fanbotAuraHp)}`);
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-atk-buff">📻${parts.join(' ')}</span>`
      );
    }
    if ((Number(unit.fanbotDjBoostTurns) || 0) > 0) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-atk-buff">🎧攻×${FANBOT_DJ_BOOST_MULT}</span>`
      );
    }
    const djEnemyAtkMult = Number(unit.djBallAtkMult);
    if (Number.isFinite(djEnemyAtkMult) && djEnemyAtkMult > 0 && djEnemyAtkMult < 1) {
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-dj-shockwave">💥敵攻${Math.round(djEnemyAtkMult * 100)}%</span>`
      );
    }
    if ((Number(unit.damageTakenVulnTurns) || 0) > 0) {
      const vulnPct = Math.round(((Number(unit.damageTakenVulnMult) || 1.75) - 1) * 100);
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-titan-debuff">被ダメ+${vulnPct}%(${unit.damageTakenVulnTurns})</span>`
      );
    }
    if (baseId === 'glitch_ball') {
      const gStep = (Number(unit.turnCounter) || 0) % 3;
      chips.push(
        gStep === 2
          ? '<span class="battle-unit-status-chip battle-chip-glitch">次 グリッチ!</span>'
          : `<span class="battle-unit-status-chip battle-chip-glitch">グリッチ ${gStep}/3</span>`
      );
    }
    if ((Number(unit.glitchTurns) || 0) > 0) {
      const gMult = Math.max(1, Number(unit.glitchMult) || 1);
      chips.push(
        `<span class="battle-unit-status-chip battle-chip-glitch">バグ${gMult > 1 ? '×2' : ''}(${unit.glitchTurns})</span>`
      );
    }
    if (baseId === 'honey_ball') {
      const hStacks = Math.max(0, Math.min(9, Math.floor(Number(unit.honeyStacks) || 0)));
      chips.push(`<span class="battle-unit-status-chip battle-chip-honey">🍯 ${hStacks}/9</span>`);
    }
    if (baseId === 'black_ore_ball') {
      const chipsCount = Math.max(0, Math.floor(Number(unit.blackOreChips) || 0));
      const bStep = (Number(unit.turnCounter) || 0) % 7;
      if (chipsCount < 2) {
        chips.push(
          bStep === 6
            ? '<span class="battle-unit-status-chip battle-chip-admin">次 ⛏欠け!</span>'
            : `<span class="battle-unit-status-chip battle-chip-admin">⛏ ${bStep}/7</span>`
        );
      } else {
        chips.push('<span class="battle-unit-status-chip battle-chip-admin">欠けMAX</span>');
      }
    }
    if (baseId === 'admin_ramo_ball') {
      const rStep = (Number(unit.turnCounter) || 0) % 4;
      chips.push(
        rStep === 3
          ? '<span class="battle-unit-status-chip battle-chip-admin">次 ハッカー!</span>'
          : `<span class="battle-unit-status-chip battle-chip-admin">💻 ${rStep}/4</span>`
      );
    }
    if ((Number(unit.confusedTurns) || 0) > 0) {
      chips.push('<span class="battle-unit-status-chip battle-chip-confused">😵 混乱</span>');
    }
  }

  const persistentOverlays = [];
  if (statusFx.hasBurn) {
    persistentOverlays.push(`
      <div class="battle-fx-overlay battle-fx-flame-aura" aria-hidden="true">
        <svg viewBox="0 0 72 72" width="100%" height="100%">
          <path d="M12 58 C6 42 15 30 20 20 C20 30 26 32 28 24 C32 34 38 20 39 10 C47 22 50 30 55 24 C62 36 64 52 54 62 C44 68 22 68 12 58 Z" fill="rgba(249, 115, 22, 0.55)" stroke="#EA580C" stroke-width="2" stroke-linejoin="round" />
          <path d="M19 58 C17 47 23 39 27 33 C29 41 34 40 37 29 C42 38 47 41 49 54 C46 63 26 64 19 58 Z" fill="rgba(253, 224, 71, 0.72)" />
          <circle cx="15" cy="18" r="2.5" fill="#FDE047" />
          <circle cx="57" cy="15" r="2.2" fill="#FB923C" />
        </svg>
      </div>
    `);
  }
  if (statusFx.hasIce) {
    persistentOverlays.push(`
      <div class="battle-fx-overlay battle-fx-ice-shell" aria-hidden="true">
        <svg viewBox="0 0 72 72" width="100%" height="100%">
          <polygon points="10,48 6,24 22,10 50,10 66,24 62,48 48,64 24,64" fill="rgba(56, 189, 248, 0.24)" stroke="#38BDF8" stroke-width="2.5" stroke-linejoin="round" />
          <polygon points="18,14 26,6 32,16" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.5" />
          <polygon points="48,12 58,8 55,20" fill="#BAE6FD" stroke="#0284C7" stroke-width="1.5" />
          <line x1="18" y1="24" x2="29" y2="35" stroke="#E0F2FE" stroke-width="2" stroke-linecap="round" />
          <line x1="54" y1="42" x2="43" y2="52" stroke="#E0F2FE" stroke-width="2" stroke-linecap="round" />
        </svg>
      </div>
    `);
  }
  if (statusFx.hasStun) {
    persistentOverlays.push(`
      <div class="battle-fx-overlay battle-fx-stun-halo" aria-hidden="true">
        <svg viewBox="0 0 72 28" width="100%" height="100%">
          <ellipse cx="36" cy="16" rx="26" ry="7" fill="none" stroke="#FACC15" stroke-width="2.5" stroke-dasharray="6 4" />
          <polygon points="13,12 16,6 19,12 24,14 19,16 16,22 13,16 8,14" fill="#FEF08A" stroke="#000000" stroke-width="1.2" />
          <polygon points="56,9 59,4 61,9 66,11 61,13 59,18 56,13 51,11" fill="#FACC15" stroke="#000000" stroke-width="1.2" />
          <polygon points="36,2 39,9 34,9 37,16 32,9 37,9" fill="#FEF08A" />
        </svg>
      </div>
    `);
  }
  if (!unit.dead && (baseId === 'shield_ball' || shieldHpVal > 0)) {
    persistentOverlays.push(`
      <div class="battle-fx-overlay battle-fx-shield-barrier" aria-hidden="true">
        <svg viewBox="0 0 72 72" width="100%" height="100%">
          <circle cx="36" cy="36" r="31" fill="rgba(56, 189, 248, 0.16)" stroke="#38BDF8" stroke-width="2.8" />
          <path d="M16 24 A26 26 0 0 1 48 13" fill="none" stroke="#BAE6FD" stroke-width="2.4" stroke-linecap="round" />
          <path d="M56 48 A26 26 0 0 1 24 59" fill="none" stroke="#60A5FA" stroke-width="2.2" stroke-linecap="round" />
          <polygon points="36,8 59,21 59,51 36,64 13,51 13,21" fill="none" stroke="rgba(125, 211, 252, 0.45)" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
      </div>
    `);
  }
  if (statusFx.isEaten) {
    persistentOverlays.push(`
      <div class="battle-fx-overlay battle-fx-eaten-jaws" aria-hidden="true">
        <div class="battle-fx-eaten-jaw-top">
          <svg viewBox="0 0 76 38" width="100%" height="100%">
            <path d="M4 32 Q38 4 72 32 L64 32 L57 22 L50 33 L43 21 L38 34 L31 21 L24 33 L17 22 L10 32 Z" fill="#EF4444" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
            <polygon points="10,31 17,22 24,32 31,21 38,33 45,21 52,32 59,22 65,31 58,26 52,34 45,26 38,35 31,26 24,34 17,26" fill="#FFFFFF" stroke="#000000" stroke-width="1.2" stroke-linejoin="round" />
          </svg>
        </div>
        <div class="battle-fx-eaten-jaw-bottom">
          <svg viewBox="0 0 76 38" width="100%" height="100%">
            <path d="M4 6 Q38 34 72 6 L64 6 L57 16 L50 5 L43 17 L38 4 L31 17 L24 5 L17 16 L10 6 Z" fill="#991B1B" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
            <polygon points="10,7 17,16 24,6 31,17 38,5 45,17 52,6 59,16 65,7 58,12 52,4 45,12 38,3 31,12 24,4 17,12" fill="#FFFFFF" stroke="#000000" stroke-width="1.2" stroke-linejoin="round" />
          </svg>
        </div>
      </div>
    `);
  }

  if (!unit.dead && (Number(unit.glitchTurns) || 0) > 0) {
    persistentOverlays.push(`
      <div class="battle-fx-overlay battle-fx-glitch-overlay" aria-hidden="true">
        <svg viewBox="0 0 72 72" width="100%" height="100%">
          <rect x="4" y="16" width="64" height="4" fill="#06B6D4" opacity="0.7" />
          <rect x="0" y="34" width="52" height="5" fill="#EC4899" opacity="0.65" />
          <rect x="18" y="48" width="54" height="3.5" fill="#06B6D4" opacity="0.75" />
          <rect x="10" y="24" width="8" height="6" fill="#A855F7" opacity="0.8" />
          <rect x="50" y="54" width="7" height="7" fill="#EC4899" opacity="0.8" />
        </svg>
      </div>
    `);
  }

  const effectiveAtk = getEffectiveUnitAtk(unit);
  const presentQueueHtml =
    !unit.dead && unit.isPresentStack && Array.isArray(unit.presentQueue) && unit.presentQueue.length > 0
      ? `<div class="present-stack-queue-bar" aria-label="プレゼント塊 ${unit.presentQueue.length}個">${unit.presentQueue
          .map(
            (color, idx) =>
              `<span class="present-color-pip present-color-pip-${color} ${idx === 0 ? 'is-front' : ''}"></span>`
          )
          .join('')}<span class="present-stack-count">×${unit.presentQueue.length}</span></div>`
      : '';
  const unitSvgHtml =
    unit.isPresentStack && Array.isArray(unit.presentQueue)
      ? getPresentBoxSvg(unit.presentQueue[0] || 'red')
      : unit.isElfMinion || unit.ballId === 'elf_minion'
        ? ELF_MINION_SPEC.svg
        : getBaseBallId(unit.ballId) === 'black_ore_ball'
          ? createBlackOreBallSvg(unit.blackOreChips || 0)
          : unit.svg;

  const honeyPct =
    baseId === 'honey_ball'
      ? Math.max(0, Math.min(100, Math.round(((Number(unit.honeyStacks) || 0) / 9) * 100)))
      : 0;
  const honeyGaugeHtml =
    baseId === 'honey_ball' && !unit.dead
      ? `<div class="battle-honey-gauge ${Number(unit.honeyStacks) >= 9 ? 'is-max' : ''}" aria-label="ハチミツ蓄積 ${Number(unit.honeyStacks) || 0}/9"><div class="battle-honey-gauge-fill" style="width: ${honeyPct}%"></div></div>`
      : '';

  wrapper.innerHTML = `
    ${statusTag ? `<span class="battle-unit-front-tag">${statusTag}</span>` : ''}
    ${chips.length > 0 ? `<div class="battle-unit-status-row">${chips.join('')}</div>` : ''}
    ${presentQueueHtml}
    <div class="battle-unit-sprite-wrap" role="img" aria-label="${unit.name}">
      ${unitSvgHtml}
      ${persistentOverlays.join('')}
    </div>
    <div class="battle-stat-plate">
      <div class="battle-hp-bar-track" aria-hidden="true">
        <div class="battle-hp-bar-fill ${hpPct <= 35 ? 'battle-hp-bar-fill-low' : ''}" style="width: ${hpPct}%"></div>
      </div>
      ${honeyGaugeHtml}
      ${
        chillPct > 0 && !unit.dead
          ? `<div class="battle-chill-track" aria-hidden="true"><div class="battle-chill-fill" style="width: ${chillPct}%"></div></div>`
          : ''
      }
      <span class="battle-stat-lv">Lv.${unit.level}</span>
      <span class="battle-stat-nums">
        <span><span class="stat-heart">♥</span>${formatStat(unit.hp)}</span>
        ${shieldHpVal > 0 ? `<span class="battle-stat-shield">🛡${formatStat(shieldHpVal)}</span>` : ''}
        <span><span class="stat-sword">⚔</span>${formatStat(effectiveAtk)}</span>
      </span>
    </div>
  `;
  return wrapper;
}

function createTreePlantStageElement(treeUnit, isEnemy) {
  const isSeed = treeUnit.growthStage === 'seed';
  const stageLabel = isSeed ? '種' : '子葉';
  const stageSvg = isSeed ? SEED_UNIT_SVG : SPROUT_UNIT_SVG;
  const progressPct = isSeed ? 33 : 66;
  const subLabel = isSeed ? 'あと2ターン' : '次で開花!';

  const wrapper = document.createElement('div');
  wrapper.dataset.parentUid = treeUnit.uid;
  wrapper.dataset.plantStage = treeUnit.growthStage;
  wrapper.className = [
    'battle-unit',
    'battle-unit-plant-stage',
    isEnemy ? 'battle-unit-enemy' : 'battle-unit-player',
  ].join(' ');

  wrapper.innerHTML = `
    <span class="battle-unit-front-tag battle-plant-tag ${isSeed ? '' : 'battle-plant-tag-sprout'}">${stageLabel}</span>
    <div class="battle-unit-sprite-wrap" role="img" aria-label="ツリーボールの${stageLabel}">
      ${stageSvg}
    </div>
    <div class="battle-stat-plate battle-plant-plate">
      <div class="battle-plant-progress-track" aria-hidden="true">
        <div class="battle-plant-progress-fill" style="width: ${progressPct}%"></div>
      </div>
      <span class="battle-plant-stage-name">${subLabel}</span>
    </div>
  `;
  return wrapper;
}

function renderBattleTerritoryRows(
  territoryEl,
  units,
  rows,
  isEnemy,
  isParty,
  firstLiving,
  firstAttacker
) {
  territoryEl.innerHTML = '';
  const shouldStack = (isParty && rows.length >= 1) || rows.length > 1;
  territoryEl.classList.toggle('territory-side-stacked', shouldStack);

  const appendUnitAndStage = (container, unit) => {
    const isFrontTank = Boolean(firstLiving && firstLiving.uid === unit.uid);
    const isFrontAttacker = Boolean(firstAttacker && firstAttacker.uid === unit.uid);
    container.appendChild(createBattleUnitElement(unit, isEnemy, isFrontTank, isFrontAttacker));
    if (
      !unit.dead &&
      getBaseBallId(unit.ballId) === 'tree_ball' &&
      !unit.flowerSpawned &&
      (unit.growthStage === 'seed' || unit.growthStage === 'sprout')
    ) {
      container.appendChild(createTreePlantStageElement(unit, isEnemy));
    }
  };

  if (!shouldStack) {
    units.forEach((unit) => {
      appendUnitAndStage(territoryEl, unit);
    });
    return;
  }

  rows.forEach((row) => {
    const rowWrap = document.createElement('div');
    rowWrap.className = 'territory-row-wrap';
    if (isParty && !isEnemy && row.ownerName) {
      const ownerLabel = document.createElement('span');
      ownerLabel.className = `party-row-owner-label ${row.isLeaderOwner ? 'party-row-owner-leader' : ''}`.trim();
      ownerLabel.textContent = row.isLeaderOwner ? `👑 ${row.ownerName}` : row.ownerName;
      rowWrap.appendChild(ownerLabel);
    }
    const rowEl = document.createElement('div');
    rowEl.className = 'territory-row';
    row.units.forEach((unit) => {
      appendUnitAndStage(rowEl, unit);
    });
    rowWrap.appendChild(rowEl);
    territoryEl.appendChild(rowWrap);
  });
}

function renderBattleUnits() {
  if (!battleState) return;
  const isParty = Boolean(battleState.isParty);
  const firstLivingEnemy = findFrontTarget(battleState.enemyTeam);
  const firstAttackerEnemy = findFrontAttacker(battleState.enemyTeam);
  const firstLivingPlayer = findFrontTarget(battleState.playerTeam);
  const firstAttackerPlayer = findFrontAttacker(battleState.playerTeam);

  const enemyRows = groupUnitsIntoRows(battleState.enemyTeam, { isPartyPlayerTeam: false });
  const playerRows = groupUnitsIntoRows(battleState.playerTeam, { isPartyPlayerTeam: isParty });
  const maxRows = Math.max(enemyRows.length, playerRows.length);

  if (battleScreenEl) {
    battleScreenEl.classList.toggle('battle-screen-stacked', isParty || maxRows >= 2);
    battleScreenEl.classList.toggle('battle-screen-stacked-dense', maxRows >= 3);
    battleScreenEl.classList.toggle('is-black-ore-timestop', (Number(battleState.blackOreTimeStopTurns) || 0) > 0);
  }

  renderBattleTerritoryRows(
    enemyTerritoryEl,
    battleState.enemyTeam,
    enemyRows,
    true,
    isParty,
    firstLivingEnemy,
    firstAttackerEnemy
  );
  renderBattleTerritoryRows(
    playerTerritoryEl,
    battleState.playerTeam,
    playerRows,
    false,
    isParty,
    firstLivingPlayer,
    firstAttackerPlayer
  );
  positionEatenUnitsAtEaterMouth();
}

function positionEatenUnitsAtEaterMouth() {
  if (!battleScreenEl || !battleState) return;
  battleScreenEl.querySelectorAll('.battle-unit').forEach((el) => {
    el.classList.remove('battle-unit-eaten-docked', 'battle-unit-eating-active');
    el.style.removeProperty('--eaten-dx');
    el.style.removeProperty('--eaten-dy');
  });

  const playerUnits = Array.isArray(battleState.playerTeam) ? battleState.playerTeam : [];
  const enemyUnits = Array.isArray(battleState.enemyTeam) ? battleState.enemyTeam : [];
  const allUnits = [...playerUnits, ...enemyUnits];
  const unitByUid = new Map();
  const isPlayerByUid = new Map();
  playerUnits.forEach((u) => {
    if (!u || !u.uid) return;
    unitByUid.set(u.uid, u);
    isPlayerByUid.set(u.uid, true);
  });
  enemyUnits.forEach((u) => {
    if (!u || !u.uid) return;
    unitByUid.set(u.uid, u);
    isPlayerByUid.set(u.uid, false);
  });

  for (const unit of allUnits) {
    if (!unit || unit.dead || !(Number(unit.eatenTurns) > 0) || !unit.eatenByUid) continue;
    const eater = unitByUid.get(unit.eatenByUid);
    if (!eater || eater.dead) continue;

    const preyEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${unit.uid}"]`);
    const eaterEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${eater.uid}"]`);
    if (!preyEl || !eaterEl) continue;

    const preyPos = getUnitSpriteCenterInFxLayer(unit.uid);
    const eaterPos = getUnitSpriteCenterInFxLayer(eater.uid);
    if (!preyPos || !eaterPos) continue;

    const isPlayerEater = Boolean(isPlayerByUid.get(eater.uid));
    const mouthOffsetX = isPlayerEater ? -30 : 30;
    const mouthOffsetY = 4;
    const dx = eaterPos.x + mouthOffsetX - preyPos.x;
    const dy = eaterPos.y + mouthOffsetY - preyPos.y;

    preyEl.style.setProperty('--eaten-dx', `${dx}px`);
    preyEl.style.setProperty('--eaten-dy', `${dy}px`);
    preyEl.classList.add('battle-unit-eaten-docked');
    eaterEl.classList.add('battle-unit-eating-active');
  }
}

function renderBattleSpeed() {
  const speed = getBattleSpeed();
  battleSpeedBtn.textContent = `${speed}倍速`;
  battleSpeedBtn.classList.toggle('battle-speed-btn-1x', speed === 1);
  battleSpeedBtn.classList.toggle('battle-speed-btn-3x', speed === 3);
  battleScreenEl.style.setProperty('--battle-speed', String(speed));
}

function renderBattleHudStrip() {
  if (!battleState) return;
  if (battleArenaEl) {
    const bgTheme = battleState.isStory
      ? getStoryStageBattleTheme(battleState.storyStage, battleState.storyDifficulty)
      : 'normal';
    battleArenaEl.classList.toggle('battle-bg-war', bgTheme === 'war' || bgTheme === 'hard_war');
    battleArenaEl.classList.toggle('battle-bg-hard-war', bgTheme === 'hard_war');
  }
  if (battleWaveBadge) {
    const isEndless = Boolean(battleState.isEndless);
    const isStory = Boolean(battleState.isStory);
    battleWaveBadge.classList.toggle('hidden', !isEndless && !isStory);
    if (isStory) {
      const st = Math.max(1, Number(battleState.storyStage) || 1);
      const isHard = battleState.storyDifficulty === 'hard';
      battleWaveBadge.textContent = isHard ? `ハード 草原 ステージ${st}` : `草原 ステージ${st}`;
    } else if (isEndless) {
      battleWaveBadge.textContent = `Wave ${Math.max(1, Number(battleState.wave) || 1)}`;
    }
  }
  const mult = getPerfectMultiplier(battleState.perfectStreak);
  if (battleState.turn === 'enemy') {
    battleTurnBadge.textContent = '敵のターン';
    battleTurnBadge.classList.add('battle-turn-badge-enemy');
  } else if (battleState.turn === 'finished') {
    battleTurnBadge.textContent = 'バトル終了';
    battleTurnBadge.classList.remove('battle-turn-badge-enemy');
  } else {
    battleTurnBadge.textContent = 'あなたのターン';
    battleTurnBadge.classList.remove('battle-turn-badge-enemy');
  }

  typingComboBadge.textContent =
    battleState.perfectStreak > 0
      ? `PERFECT ×${mult.toFixed(1)} (${battleState.perfectStreak}連続)`
      : `攻撃倍率 ×${mult.toFixed(1)}`;
  typingComboBadge.classList.toggle('typing-combo-badge-active', battleState.perfectStreak > 0);

  if (typingShieldEmblem && typingShieldValue) {
    const isActive = battleState.perfectStreak > 0 && battleState.comboShield > 0;
    const shieldNum = isActive ? battleState.comboShield : 0;
    typingShieldValue.textContent = String(shieldNum);
    typingShieldEmblem.setAttribute(
      'aria-label',
      isActive ? `コンボシールド耐久 ${shieldNum} / ${TYPING_SHIELD_MAX}` : 'コンボシールド未発動'
    );
    typingShieldEmblem.classList.toggle('typing-shield-emblem-inactive', !isActive);
    typingShieldEmblem.classList.toggle('typing-shield-emblem-low', isActive && shieldNum === 2);
    typingShieldEmblem.classList.toggle(
      'typing-shield-emblem-critical',
      isActive && shieldNum === 1
    );
  }

  const frontPlayerAttacker = findFrontAttacker(battleState.playerTeam);

  if (blizzardModePanel) {
    const showBlizzard =
      currentScreen === 'battle' &&
      battleState.turn !== 'finished' &&
      isFrontBlizzardBall(battleState.playerTeam);
    blizzardModePanel.classList.toggle('hidden', !showBlizzard);
    if (showBlizzard && frontPlayerAttacker) {
      const charge = Math.max(
        0,
        Math.min(BLIZZARD_CHARGE_MAX, Number(frontPlayerAttacker.blizzardCharge) || 0)
      );
      const isReady = charge >= BLIZZARD_CHARGE_MAX;
      if (battleState.blizzardActionMode !== 'charge') {
        battleState.blizzardActionMode = 'attack';
      }
      const mode = battleState.blizzardActionMode;
      blizzardModePanel.classList.toggle('is-storm-ready', isReady);
      if (blizzardChargePill) {
        blizzardChargePill.textContent = `${charge}/${BLIZZARD_CHARGE_MAX}`;
        blizzardChargePill.classList.toggle('is-ready', isReady);
      }
      if (blizzardModeBtns) {
        blizzardModeBtns.classList.toggle('hidden', isReady);
      }
      if (blizzardStormReadyNote) {
        blizzardStormReadyNote.classList.toggle('hidden', !isReady);
      }
      if (blizzardModeAttackBtn) {
        blizzardModeAttackBtn.classList.toggle('is-active-attack', mode === 'attack');
        blizzardModeAttackBtn.setAttribute('aria-pressed', String(mode === 'attack'));
        blizzardModeAttackBtn.disabled = isReady;
      }
      if (blizzardModeChargeBtn) {
        blizzardModeChargeBtn.classList.toggle('is-active-charge', mode === 'charge');
        blizzardModeChargeBtn.setAttribute('aria-pressed', String(mode === 'charge'));
        blizzardModeChargeBtn.disabled = isReady;
      }
    }
  }

  if (titanAdminSelfDestructPanel) {
    const isFrontTitanAdmin = Boolean(
      frontPlayerAttacker &&
        !frontPlayerAttacker.dead &&
        getBaseBallId(frontPlayerAttacker.ballId) === 'upgraded_banhammer_titan_admin_ball'
    );
    const localClientId = typeof getPartyClientId === 'function' ? getPartyClientId() : '';
    const isOwnedLocalUnit =
      !battleState.isParty ||
      !frontPlayerAttacker?.ownerMemberId ||
      frontPlayerAttacker.ownerMemberId === localClientId;
    const showSelfDestruct =
      currentScreen === 'battle' &&
      battleState.turn !== 'finished' &&
      isFrontTitanAdmin &&
      isOwnedLocalUnit;
    titanAdminSelfDestructPanel.classList.toggle('hidden', !showSelfDestruct);
    if (titanAdminSelfDestructBtn) {
      titanAdminSelfDestructBtn.disabled = Boolean(
        !showSelfDestruct || battleState.isResolvingTurn || battleState.turn !== 'player'
      );
    }
  }

  if (blackOreTimeStopPanel) {
    const usableUnit = canActivateBlackOreTimeStop(battleState);
    const hasLivingBlackOre =
      Array.isArray(battleState.playerTeam) &&
      battleState.playerTeam.some(
        (u) => u && !u.dead && getBaseBallId(u.ballId) === 'black_ore_ball'
      );
    const showTimeStop =
      currentScreen === 'battle' &&
      battleState.turn !== 'finished' &&
      hasLivingBlackOre &&
      (Boolean(usableUnit) || (Number(battleState.blackOreTimeStopTurns) || 0) > 0);
    blackOreTimeStopPanel.classList.toggle('hidden', !showTimeStop);
    if (blackOreTimeStopBtn) {
      blackOreTimeStopBtn.disabled = !usableUnit;
      blackOreTimeStopBtn.textContent =
        (Number(battleState.blackOreTimeStopTurns) || 0) > 0 ? '⏸ 時止め発動中' : '⏸ 黒鉱時止め';
    }
  }
}

function renderBattleTyping() {
  if (!battleState) return;
  renderBattleHudStrip();
  const word = battleState.currentWord;
  typingKanaEl.textContent = word.kana;
  typingRomajiEl.innerHTML = '';
  for (let i = 0; i < word.romaji.length; i++) {
    const span = document.createElement('span');
    span.textContent = word.romaji[i];
    if (i < battleState.typedIndex) {
      span.className = 'typing-char-done';
    } else if (i === battleState.typedIndex) {
      span.className = 'typing-char-next';
    } else {
      span.className = 'typing-char-rest';
    }
    typingRomajiEl.appendChild(span);
  }
}

function getUnitSpriteCenterInFxLayer(uid) {
  if (!battleFxLayer || !battleScreenEl || !uid) return null;
  const target =
    battleScreenEl.querySelector(`.battle-unit[data-uid="${uid}"] .battle-unit-sprite-wrap`) ||
    battleScreenEl.querySelector(`.battle-unit[data-uid="${uid}"]`);
  if (!target) return null;
  const layerRect = battleFxLayer.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  if (layerRect.width <= 0 || targetRect.width <= 0) return null;
  const scaleX = battleFxLayer.offsetWidth > 0 ? layerRect.width / battleFxLayer.offsetWidth : 1;
  const scaleY = battleFxLayer.offsetHeight > 0 ? layerRect.height / battleFxLayer.offsetHeight : 1;
  return {
    x: (targetRect.left - layerRect.left + targetRect.width / 2) / scaleX,
    y: (targetRect.top - layerRect.top + targetRect.height / 2) / scaleY,
  };
}

function spawnProjectileFx(fromPlayer, variant = 'normal', fromUid = null, toUid = null) {
  if (!battleFxLayer) return;
  const fromPos = fromUid ? getUnitSpriteCenterInFxLayer(fromUid) : null;
  const toPos = toUid ? getUnitSpriteCenterInFxLayer(toUid) : null;

  if (!fromPos || !toPos) {
    const orb = document.createElement('div');
    orb.className = `battle-projectile ${fromPlayer ? 'battle-projectile-player' : 'battle-projectile-enemy'}`;
    battleFxLayer.appendChild(orb);
    setTimeout(() => {
      orb.remove();
    }, Math.max(80, Math.round(280 / getBattleSpeed())));
    return;
  }

  const dx = toPos.x - fromPos.x;
  const dy = toPos.y - fromPos.y;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  const proj = document.createElement('div');
  proj.className = `battle-projectile-targeted battle-projectile-${variant}`;
  proj.style.setProperty('--fx-start-x', `${fromPos.x}px`);
  proj.style.setProperty('--fx-start-y', `${fromPos.y}px`);
  proj.style.setProperty('--fx-dx', `${dx}px`);
  proj.style.setProperty('--fx-dy', `${dy}px`);
  proj.style.setProperty('--fx-angle', `${angleDeg}deg`);

  if (variant === 'fire') {
    proj.innerHTML = `
      <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
        <path d="M4 20 C12 8 22 6 35 20 C22 34 12 32 4 20 Z" fill="#EA580C" stroke="#000000" stroke-width="2.5" />
        <circle cx="25" cy="20" r="8" fill="#FACC15" />
        <circle cx="27" cy="20" r="4" fill="#FFFFFF" />
      </svg>
    `;
  } else if (variant === 'ice') {
    proj.innerHTML = `
      <svg viewBox="0 0 44 28" width="100%" height="100%" aria-hidden="true">
        <polygon points="2,14 18,4 42,14 18,24" fill="#38BDF8" stroke="#082F49" stroke-width="2.5" stroke-linejoin="round" />
        <polygon points="10,14 20,9 36,14 20,19" fill="#E0F2FE" />
      </svg>
    `;
  } else if (variant === 'parry') {
    proj.innerHTML = `
      <svg viewBox="0 0 38 38" width="100%" height="100%" aria-hidden="true">
        <path d="M12 4 C28 10 34 20 12 34 C22 24 22 14 12 4 Z" fill="#FDE047" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
        <path d="M16 9 C26 14 28 22 16 29" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" />
      </svg>
    `;
  } else if (variant === 'present-box') {
    proj.innerHTML = getPresentBoxSvg('red');
  } else if (variant === 'banhammer') {
    proj.innerHTML = `
      <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
        <rect x="6" y="8" width="24" height="16" rx="4" fill="#DC2626" stroke="#000000" stroke-width="3" />
        <rect x="10" y="11" width="16" height="4" rx="2" fill="#FACC15" />
        <rect x="15" y="24" width="6" height="18" rx="2" fill="#FACC15" stroke="#000000" stroke-width="2.5" />
        <polygon points="36,4 40,14 48,14 41,20 44,30 36,24 28,30 31,20 24,14 32,14" fill="#FACC15" stroke="#000000" stroke-width="2" />
      </svg>
    `;
  } else if (variant === 'dragon-glider') {
    proj.innerHTML = `
      <svg viewBox="0 0 42 42" width="100%" height="100%" aria-hidden="true">
        <circle cx="21" cy="21" r="15" fill="#0284c7" stroke="#000000" stroke-width="2.8" />
        <circle cx="21" cy="21" r="9" fill="#f43f5e" />
        <path d="M12 15 Q21 9 30 15" fill="none" stroke="#bae6fd" stroke-width="2.5" stroke-linecap="round" />
      </svg>
    `;
  } else {
    const fill = fromPlayer ? '#F6C116' : '#EF4444';
    proj.innerHTML = `
      <svg viewBox="0 0 30 30" width="100%" height="100%" aria-hidden="true">
        <circle cx="15" cy="15" r="11" fill="${fill}" stroke="#000000" stroke-width="3" />
        <circle cx="18" cy="12" r="3.5" fill="#FFFFFF" />
      </svg>
    `;
  }

  battleFxLayer.appendChild(proj);
  setTimeout(() => {
    proj.remove();
  }, Math.max(90, Math.round(270 / getBattleSpeed())));
}

function hideDragonGliderCutscene() {
  if (!dragonGliderCutsceneEl) return;
  dragonGliderCutsceneEl.classList.remove('is-playing');
  dragonGliderCutsceneEl.classList.add('hidden');
}

async function playDragonGliderCutscene(attacker, sessionId) {
  if (!dragonGliderCutsceneEl) return;
  if (dragonGliderActorLabelEl) {
    dragonGliderActorLabelEl.textContent = `${attacker?.name || 'ドラゴングライダーボール'} — ドラゴングライダー発動！`;
  }
  playOpenSound(profile.volume);
  dragonGliderCutsceneEl.classList.remove('is-playing', 'hidden');
  void dragonGliderCutsceneEl.offsetWidth;
  dragonGliderCutsceneEl.classList.add('is-playing');
  try {
    await battleDelay(1550);
  } finally {
    if (!battleState || battleState.sessionId === sessionId) {
      hideDragonGliderCutscene();
    } else {
      hideDragonGliderCutscene();
    }
  }
}

function hideHatsuhinodeCutscene() {
  if (!hatsuhinodeCutsceneEl) return;
  hatsuhinodeCutsceneEl.classList.remove('is-playing');
  hatsuhinodeCutsceneEl.classList.add('hidden');
}

async function playHatsuhinodeCutscene(attacker, sessionId) {
  if (!hatsuhinodeCutsceneEl) return;
  if (hatsuhinodeActorLabelEl) {
    hatsuhinodeActorLabelEl.textContent = `${attacker?.name || '初日の出ボール'} — 初日の出の輝き！`;
  }
  playOpenSound(profile.volume);
  hatsuhinodeCutsceneEl.classList.remove('is-playing', 'hidden');
  void hatsuhinodeCutsceneEl.offsetWidth;
  hatsuhinodeCutsceneEl.classList.add('is-playing');
  try {
    await battleDelay(1650);
  } finally {
    if (!battleState || battleState.sessionId === sessionId) {
      hideHatsuhinodeCutscene();
    } else {
      hideHatsuhinodeCutscene();
    }
  }
}

function spawnLaserBeamFx(fromUid, toUid, beamVariant = 'blue') {
  if (!battleFxLayer) return;
  const fromPos = getUnitSpriteCenterInFxLayer(fromUid);
  const toPos = getUnitSpriteCenterInFxLayer(toUid);
  if (!fromPos || !toPos) return;

  const dx = toPos.x - fromPos.x;
  const dy = toPos.y - fromPos.y;
  const dist = Math.max(40, Math.hypot(dx, dy));
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  const muzzle = document.createElement('div');
  muzzle.className = 'battle-laser-muzzle';
  muzzle.style.setProperty('--fx-start-x', `${fromPos.x}px`);
  muzzle.style.setProperty('--fx-start-y', `${fromPos.y}px`);
  const muzzleOuter =
    beamVariant === 'red'
      ? '#EF4444'
      : beamVariant === 'yellow' || beamVariant === 'thunder'
        ? '#FACC15'
        : '#22D3EE';
  const muzzleInner = beamVariant === 'red' ? '#FEF08A' : '#FFFFFF';
  muzzle.innerHTML = `
    <svg viewBox="0 0 56 56" width="100%" height="100%" aria-hidden="true">
      <polygon points="28,2 34,20 54,18 38,30 50,48 31,37 22,54 21,35 2,33 19,23" fill="${muzzleOuter}" stroke="#000000" stroke-width="2.5" />
      <circle cx="28" cy="28" r="10" fill="${muzzleInner}" />
    </svg>
  `;

  const beam = document.createElement('div');
  beam.className = `battle-laser-beam battle-laser-beam-${beamVariant}`;
  beam.style.setProperty('--fx-start-x', `${fromPos.x}px`);
  beam.style.setProperty('--fx-start-y', `${fromPos.y}px`);
  beam.style.setProperty('--fx-dist', `${dist}px`);
  beam.style.setProperty('--fx-angle', `${angleDeg}deg`);
  beam.innerHTML = '<div class="battle-laser-beam-core"></div>';

  battleFxLayer.appendChild(beam);
  battleFxLayer.appendChild(muzzle);

  const ttl = Math.max(120, Math.round(370 / getBattleSpeed()));
  setTimeout(() => {
    beam.remove();
    muzzle.remove();
  }, ttl);
}

function spawnIronSpikesFx(attackerUid, targetHits = []) {
  if (!battleFxLayer || !attackerUid) return;
  const fromPos = getUnitSpriteCenterInFxLayer(attackerUid);
  if (!fromPos) return;

  const spikeSvg = `
    <svg viewBox="0 0 36 18" width="100%" height="100%" aria-hidden="true">
      <polygon points="2,9 14,3 34,9 14,15" fill="#94A3B8" stroke="#0F172A" stroke-width="2" stroke-linejoin="round" />
      <polygon points="10,9 17,6 30,9 17,12" fill="#F8FAFC" />
    </svg>
  `;

  for (let i = 0; i < 8; i += 1) {
    const rad = (i * Math.PI) / 4;
    const deg = i * 45;
    const dx = Math.round(Math.cos(rad) * 86);
    const dy = Math.round(Math.sin(rad) * 86);
    const spike = document.createElement('div');
    spike.className = 'battle-projectile-targeted battle-iron-spike-fx';
    spike.style.setProperty('--fx-start-x', `${fromPos.x}px`);
    spike.style.setProperty('--fx-start-y', `${fromPos.y}px`);
    spike.style.setProperty('--fx-dx', `${dx}px`);
    spike.style.setProperty('--fx-dy', `${dy}px`);
    spike.style.setProperty('--fx-angle', `${deg}deg`);
    spike.innerHTML = spikeSvg;
    battleFxLayer.appendChild(spike);
    setTimeout(() => {
      spike.remove();
    }, Math.max(110, Math.round(300 / getBattleSpeed())));
  }

  for (const hit of targetHits) {
    const toPos = getUnitSpriteCenterInFxLayer(hit.targetUid);
    if (!toPos) continue;
    const dx = toPos.x - fromPos.x;
    const dy = toPos.y - fromPos.y;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const spike = document.createElement('div');
    spike.className = 'battle-projectile-targeted battle-iron-spike-fx';
    spike.style.setProperty('--fx-start-x', `${fromPos.x}px`);
    spike.style.setProperty('--fx-start-y', `${fromPos.y}px`);
    spike.style.setProperty('--fx-dx', `${dx}px`);
    spike.style.setProperty('--fx-dy', `${dy}px`);
    spike.style.setProperty('--fx-angle', `${deg}deg`);
    spike.innerHTML = spikeSvg;
    battleFxLayer.appendChild(spike);
    setTimeout(() => {
      spike.remove();
    }, Math.max(110, Math.round(290 / getBattleSpeed())));
  }
}

function spawnThunderBoltFx(targetUid) {
  if (!battleFxLayer) return;
  const targetPos = getUnitSpriteCenterInFxLayer(targetUid);
  if (!targetPos) return;

  const bolt = document.createElement('div');
  bolt.className = 'battle-thunder-bolt';
  bolt.style.setProperty('--fx-target-x', `${targetPos.x}px`);
  bolt.style.setProperty('--fx-target-y', `${targetPos.y}px`);
  bolt.innerHTML = `
    <svg viewBox="0 0 64 180" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true">
      <polygon points="38,0 14,76 32,76 16,136 28,136 24,180 54,114 35,114 52,58 34,58" fill="#FACC15" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
      <polygon points="36,12 21,72 35,72 23,130 33,130 29,166 47,118 33,118 46,62 32,62" fill="#FFFFFF" />
    </svg>
  `;
  battleFxLayer.appendChild(bolt);
  setTimeout(() => {
    bolt.remove();
  }, Math.max(130, Math.round(390 / getBattleSpeed())));
}

function spawnTitanDrillBiteFx(targetUid, isPlayerAttacker) {
  if (!battleFxLayer || !targetUid) return;
  const targetPos = getUnitSpriteCenterInFxLayer(targetUid);
  if (!targetPos) return;

  const bite = document.createElement('div');
  bite.className = `battle-titan-bite-fx ${isPlayerAttacker ? 'battle-titan-bite-from-right' : 'battle-titan-bite-from-left'}`;
  bite.style.setProperty('--fx-target-x', `${targetPos.x}px`);
  bite.style.setProperty('--fx-target-y', `${targetPos.y}px`);
  bite.innerHTML = `
    <div class="battle-titan-jaw-top" aria-hidden="true">
      <svg viewBox="0 0 84 42" width="100%" height="100%">
        <path d="M4 34 Q42 2 80 34 L72 34 L64 24 L56 35 L48 23 L42 36 L34 23 L26 35 L18 24 L10 34 Z" fill="#EF4444" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
        <polygon points="10,33 18,24 25,34 33,23 41,35 49,23 57,34 65,24 72,33 65,28 57,37 49,28 41,38 33,28 25,37 18,28" fill="#FFFFFF" stroke="#000000" stroke-width="1.4" stroke-linejoin="round" />
      </svg>
    </div>
    <div class="battle-titan-jaw-bottom" aria-hidden="true">
      <svg viewBox="0 0 84 42" width="100%" height="100%">
        <path d="M4 8 Q42 40 80 8 L72 8 L64 18 L56 7 L48 19 L42 6 L34 19 L26 7 L18 18 L10 8 Z" fill="#991B1B" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
        <polygon points="10,9 18,18 25,8 33,19 41,7 49,19 57,8 65,18 72,9 65,14 57,5 49,14 41,4 33,14 25,5 18,14" fill="#FFFFFF" stroke="#000000" stroke-width="1.4" stroke-linejoin="round" />
      </svg>
    </div>
    <div class="battle-titan-drill-sparks" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="100%" height="100%">
        <polygon points="32,2 38,22 60,16 44,32 58,50 36,42 26,62 24,40 4,38 22,26" fill="#FACC15" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="32" cy="32" r="9" fill="#EF4444" stroke="#FFFFFF" stroke-width="2" />
      </svg>
    </div>
  `;
  battleFxLayer.appendChild(bite);
  setTimeout(() => {
    bite.remove();
  }, Math.max(150, Math.round(360 / getBattleSpeed())));
}

async function playTitanDrillEatFx(attackerUid, defenderUid, isPlayerAttacker, sessionId) {
  const attackerEl = battleScreenEl?.querySelector(`.battle-unit[data-uid="${attackerUid}"]`);
  const defenderEl = battleScreenEl?.querySelector(`.battle-unit[data-uid="${defenderUid}"]`);
  const fromPos = getUnitSpriteCenterInFxLayer(attackerUid);
  const toPos = getUnitSpriteCenterInFxLayer(defenderUid);

  if (!attackerEl || !fromPos || !toPos) {
    await battleDelay(260);
    return;
  }

  const stopOffset = isPlayerAttacker ? 28 : -28;
  const dx = toPos.x - fromPos.x + stopOffset;
  const dy = toPos.y - fromPos.y;

  attackerEl.style.setProperty('--titan-dx', `${dx}px`);
  attackerEl.style.setProperty('--titan-dy', `${dy}px`);
  attackerEl.classList.add('battle-unit-titan-charging');

  await battleDelay(220);
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

  attackerEl.classList.add('battle-unit-titan-drilling');
  if (defenderEl) defenderEl.classList.add('battle-unit-titan-bitten');
  spawnTitanDrillBiteFx(defenderUid, isPlayerAttacker);
  playTitanEatSound(profile.volume);

  await battleDelay(260);
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
    attackerEl.classList.remove('battle-unit-titan-drilling', 'battle-unit-titan-charging', 'battle-unit-eating-active');
    attackerEl.style.removeProperty('--titan-dx');
    attackerEl.style.removeProperty('--titan-dy');
    if (defenderEl) {
      defenderEl.classList.remove('battle-unit-titan-bitten', 'battle-unit-titan-dragged');
      defenderEl.style.removeProperty('--eaten-dx');
      defenderEl.style.removeProperty('--eaten-dy');
    }
    return;
  }

  attackerEl.classList.remove('battle-unit-titan-drilling', 'battle-unit-titan-charging');
  attackerEl.style.removeProperty('--titan-dx');
  attackerEl.style.removeProperty('--titan-dy');

  if (defenderEl) {
    const mouthOffsetX = isPlayerAttacker ? -30 : 30;
    const mouthOffsetY = 4;
    const dragDx = fromPos.x + mouthOffsetX - toPos.x;
    const dragDy = fromPos.y + mouthOffsetY - toPos.y;
    defenderEl.classList.remove('battle-unit-titan-bitten');
    defenderEl.style.setProperty('--eaten-dx', `${dragDx}px`);
    defenderEl.style.setProperty('--eaten-dy', `${dragDy}px`);
    defenderEl.classList.add('battle-unit-titan-dragged');
    attackerEl.classList.add('battle-unit-eating-active');
  }

  await battleDelay(230);
}

function spawnHealWaveFx(fromUid, toUid) {
  if (!battleFxLayer) return;
  const fromPos = getUnitSpriteCenterInFxLayer(fromUid);
  const toPos = getUnitSpriteCenterInFxLayer(toUid);
  if (!fromPos || !toPos) return;

  const wave = document.createElement('div');
  wave.className = 'battle-heal-wave';
  wave.style.setProperty('--fx-start-x', `${fromPos.x}px`);
  wave.style.setProperty('--fx-start-y', `${fromPos.y}px`);
  wave.style.setProperty('--fx-dx', `${toPos.x - fromPos.x}px`);
  wave.style.setProperty('--fx-dy', `${toPos.y - fromPos.y}px`);
  wave.innerHTML = `
    <svg viewBox="0 0 28 28" width="100%" height="100%" aria-hidden="true">
      <circle cx="14" cy="14" r="11" fill="#4ADE80" stroke="#000000" stroke-width="2.5" />
      <path d="M14 7 V21 M7 14 H21" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" />
    </svg>
  `;
  battleFxLayer.appendChild(wave);
  setTimeout(() => {
    wave.remove();
  }, Math.max(110, Math.round(350 / getBattleSpeed())));
}

function spawnUnitFxOverlay(uid, overlayKind, variant = '') {
  if (!battleScreenEl || !uid) return;
  const unitEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${uid}"]`);
  if (!unitEl) return;
  const spriteWrap = unitEl.querySelector('.battle-unit-sprite-wrap') || unitEl;

  const overlay = document.createElement('div');
  let durationMs = 420;

  if (overlayKind === 'magic-circle') {
    const spellColor =
      variant === 'ice' ? '#38BDF8' : variant === 'thunder' ? '#FACC15' : '#F97316';
    const spellCore =
      variant === 'ice' ? '#E0F2FE' : variant === 'thunder' ? '#FEF9C3' : '#FDE047';
    overlay.className = `battle-fx-overlay battle-fx-magic-circle battle-fx-magic-circle-${variant || 'fire'}`;
    overlay.innerHTML = `
      <svg viewBox="0 0 88 88" width="100%" height="100%" aria-hidden="true">
        <circle cx="44" cy="44" r="38" fill="none" stroke="${spellColor}" stroke-width="3.5" stroke-dasharray="10 5" />
        <circle cx="44" cy="44" r="28" fill="none" stroke="${spellCore}" stroke-width="2.5" />
        <polygon points="44,8 55,66 13,30 75,30 33,66" fill="none" stroke="${spellColor}" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="44" cy="44" r="7" fill="${spellCore}" />
      </svg>
    `;
    durationMs = 460;
  } else if (overlayKind === 'parry-slash') {
    overlay.className = 'battle-fx-overlay battle-fx-parry-slash';
    overlay.innerHTML = `
      <svg viewBox="0 0 84 84" width="100%" height="100%" aria-hidden="true">
        <circle cx="42" cy="42" r="30" fill="rgba(253, 224, 71, 0.25)" stroke="#FACC15" stroke-width="3.5" />
        <path d="M14 14 L70 70 M70 14 L14 70" stroke="#000000" stroke-width="8" stroke-linecap="round" />
        <path d="M14 14 L70 70 M70 14 L14 70" stroke="#FEF08A" stroke-width="4.5" stroke-linecap="round" />
        <polygon points="42,4 47,20 42,26 37,20" fill="#FFFFFF" />
      </svg>
    `;
    unitEl.classList.remove('battle-unit-parry-clang');
    void unitEl.offsetWidth;
    unitEl.classList.add('battle-unit-parry-clang');
    durationMs = 380;
  } else if (overlayKind === 'parry-pierce') {
    overlay.className = 'battle-fx-overlay battle-fx-parry-pierce';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <path d="M20 14 L60 14 L60 44 C60 58 40 68 40 68 C40 68 20 58 20 44 Z" fill="rgba(14, 165, 233, 0.25)" stroke="#38BDF8" stroke-width="3" />
        <path d="M40 12 L34 34 L46 42 L36 68" fill="none" stroke="#FFFFFF" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
    durationMs = 360;
  } else if (overlayKind === 'heal') {
    overlay.className = 'battle-fx-overlay battle-fx-heal-aura';
    overlay.innerHTML = `
      <svg viewBox="0 0 84 84" width="100%" height="100%" aria-hidden="true">
        <circle cx="42" cy="46" r="30" fill="rgba(74, 222, 128, 0.34)" stroke="#15803D" stroke-width="3.5" />
        <path d="M20 20 V32 M14 26 H26" stroke="#000000" stroke-width="7" stroke-linecap="round" />
        <path d="M20 20 V32 M14 26 H26" stroke="#4ADE80" stroke-width="4" stroke-linecap="round" />
        <path d="M64 16 V28 M58 22 H70" stroke="#000000" stroke-width="7" stroke-linecap="round" />
        <path d="M64 16 V28 M58 22 H70" stroke="#4ADE80" stroke-width="4" stroke-linecap="round" />
        <path d="M42 5 V19 M35 12 H49" stroke="#000000" stroke-width="7.5" stroke-linecap="round" />
        <path d="M42 5 V19 M35 12 H49" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" />
      </svg>
    `;
    unitEl.classList.remove('battle-unit-healing');
    void unitEl.offsetWidth;
    unitEl.classList.add('battle-unit-healing');
    durationMs = 540;
  } else if (overlayKind === 'charge-flare') {
    const ringColor = variant === 'red' ? '#EF4444' : '#22D3EE';
    const coreColor = variant === 'red' ? '#FEF08A' : '#E0F2FE';
    overlay.className = 'battle-fx-overlay battle-fx-charge-flare';
    overlay.innerHTML = `
      <svg viewBox="0 0 84 84" width="100%" height="100%" aria-hidden="true">
        <circle cx="42" cy="42" r="34" fill="none" stroke="${ringColor}" stroke-width="4" stroke-dasharray="14 6" />
        <circle cx="42" cy="42" r="20" fill="none" stroke="${coreColor}" stroke-width="3" />
      </svg>
    `;
    durationMs = 440;
  } else if (overlayKind === 'burn-burst') {
    overlay.className = 'battle-fx-overlay battle-fx-status-burst';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <path d="M14 58 C8 40 18 24 28 14 C30 26 38 24 42 8 C54 22 66 36 60 58 C48 68 24 68 14 58 Z" fill="rgba(249, 115, 22, 0.72)" stroke="#000000" stroke-width="2.5" />
        <path d="M25 56 C23 44 30 34 38 26 C42 36 52 40 50 56 C44 62 31 62 25 56 Z" fill="#FDE047" />
      </svg>
    `;
    durationMs = 400;
  } else if (overlayKind === 'ice-burst' || overlayKind === 'ice-freeze') {
    overlay.className = 'battle-fx-overlay battle-fx-status-burst';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <polygon points="12,50 8,24 28,10 52,10 72,24 68,50 48,68 32,68" fill="rgba(56, 189, 248, 0.52)" stroke="#0284C7" stroke-width="3" />
        <path d="M40 12 V68 M14 28 L66 52 M66 28 L14 52" stroke="#E0F2FE" stroke-width="3" stroke-linecap="round" />
      </svg>
    `;
    durationMs = 400;
  } else if (overlayKind === 'thunder-burst') {
    overlay.className = 'battle-fx-overlay battle-fx-status-burst';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <circle cx="40" cy="40" r="30" fill="rgba(250, 204, 21, 0.25)" stroke="#FACC15" stroke-width="3.5" stroke-dasharray="8 6" />
        <polygon points="44,10 24,42 39,42 33,70 56,36 41,36" fill="#FDE047" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
      </svg>
    `;
    durationMs = 400;
  } else if (overlayKind === 'shield-up') {
    overlay.className = 'battle-fx-overlay battle-fx-heal-aura';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <path d="M40 8 L64 18 V40 C64 56 40 70 40 70 C40 70 16 56 16 40 V18 Z" fill="rgba(56, 189, 248, 0.34)" stroke="#0284C7" stroke-width="3.5" />
        <path d="M40 16 L56 23 V40 C56 51 40 61 40 61" fill="none" stroke="#BAE6FD" stroke-width="2.5" stroke-linecap="round" />
      </svg>
    `;
    durationMs = 440;
  } else if (overlayKind === 'atk-buff') {
    overlay.className = 'battle-fx-overlay battle-fx-status-burst';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <circle cx="40" cy="40" r="30" fill="rgba(239, 68, 68, 0.26)" stroke="#F97316" stroke-width="3.5" stroke-dasharray="10 5" />
        <path d="M40 14 L52 34 H44 V64 H36 V34 H28 Z" fill="#FACC15" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
      </svg>
    `;
    durationMs = 420;
  } else if (overlayKind === 'frost-chill') {
    overlay.className = 'battle-fx-overlay battle-fx-status-burst';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <path d="M40 12 V68 M16 26 L64 54 M64 26 L16 54" stroke="#38BDF8" stroke-width="3.5" stroke-linecap="round" />
        <circle cx="40" cy="40" r="10" fill="rgba(224, 242, 254, 0.72)" stroke="#0284C7" stroke-width="2" />
      </svg>
    `;
    durationMs = 380;
  } else if (overlayKind === 'poison-burst') {
    overlay.className = 'battle-fx-overlay battle-fx-status-burst';
    overlay.innerHTML = `
      <svg viewBox="0 0 80 80" width="100%" height="100%" aria-hidden="true">
        <circle cx="40" cy="40" r="30" fill="rgba(168, 85, 247, 0.35)" stroke="#7E22CE" stroke-width="3" />
        <circle cx="28" cy="30" r="7" fill="#C084FC" stroke="#581C87" stroke-width="2" />
        <circle cx="52" cy="36" r="5" fill="#E9D5FF" stroke="#581C87" stroke-width="2" />
        <circle cx="38" cy="54" r="6" fill="#A855F7" stroke="#581C87" stroke-width="2" />
      </svg>
    `;
    durationMs = 420;
  } else if (overlayKind === 'alarm-ring') {
    overlay.className = 'battle-fx-overlay battle-fx-charge-flare';
    overlay.innerHTML = `
      <svg viewBox="0 0 84 84" width="100%" height="100%" aria-hidden="true">
        <circle cx="42" cy="42" r="35" fill="rgba(250, 204, 21, 0.25)" stroke="#EAB308" stroke-width="4" stroke-dasharray="10 5" />
        <circle cx="42" cy="42" r="24" fill="none" stroke="#FEF08A" stroke-width="3" />
        <path d="M42 22 V42 L54 50" stroke="#B45309" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
    durationMs = 520;
  } else {
    return;
  }

  spriteWrap.appendChild(overlay);
  setTimeout(() => {
    overlay.remove();
    unitEl.classList.remove('battle-unit-parry-clang', 'battle-unit-healing');
  }, Math.max(120, Math.round(durationMs / getBattleSpeed())));
}

function showUnitImpactAndPopup(uid, label, popupType, showBurst, burstVariant = 'normal') {
  const unitEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${uid}"]`);
  if (!unitEl) return;

  if (showBurst) {
    unitEl.classList.remove('battle-unit-hit');
    void unitEl.offsetWidth;
    unitEl.classList.add('battle-unit-hit');

    const burstSpec = getBurstColorSpec(burstVariant);
    const burst = document.createElement('div');
    burst.className = `battle-impact-burst ${burstSpec.burstClass}`.trim();
    burst.innerHTML = `
      <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">
        <polygon points="32,2 40,22 62,18 46,34 58,54 36,44 24,62 22,40 2,36 20,24" fill="${burstSpec.outerFill}" stroke="#000000" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="32,14 37,26 50,24 41,34 48,46 35,40 28,50 27,37 14,35 25,27" fill="${burstSpec.innerFill}" />
      </svg>
    `;
    unitEl.appendChild(burst);
    setTimeout(() => {
      burst.remove();
      unitEl.classList.remove('battle-unit-hit');
    }, Math.max(110, Math.round(360 / getBattleSpeed())));
  }

  const popup = document.createElement('div');
  popup.className = `battle-float-popup ${popupType}`;
  popup.textContent = label;
  unitEl.appendChild(popup);
  setTimeout(() => {
    popup.remove();
  }, Math.max(220, Math.round(700 / getBattleSpeed())));
}

function updateLocalBestEndlessWave(achievedWave) {
  const safeWave = Math.max(1, Math.floor(Number(achievedWave) || 1));
  if (safeWave > (profile.endlessBestWave || 0)) {
    profile = {
      ...profile,
      endlessBestWave: safeWave,
    };
    saveProfile(profile);
  }
  return safeWave;
}

function recordAndSubmitEndlessWave(achievedWave) {
  const safeWave = updateLocalBestEndlessWave(achievedWave);
  const weekId = getJstSaturdayWeekKey(getSyncedNowMs());
  submitEndlessScore({
    weekId,
    bestWave: safeWave,
    username: profile.username,
    visitorId: getSelfVisitorId(),
  })
    .then(() => refreshEndlessLeaderboardFromServer())
    .catch(() => {});
  return safeWave;
}

function claimPendingPresentRewardsOnWin() {
  const pending = Array.isArray(battleState?.pendingPresentRewards)
    ? battleState.pendingPresentRewards
    : [];
  let totalCoins = 0;
  let miniBoosts = 0;
  if (pending.length > 0) {
    const inv = normalizeBoostInventory(profile.boostInventory);
    for (const item of pending) {
      if (!item) continue;
      if (item.rewardType === 'mini_coin_boost' || item.boostId === 'mini_coin_boost') {
        inv.mini_coin_boost = (inv.mini_coin_boost || 0) + 1;
        miniBoosts += 1;
      } else if (Number(item.coins) > 0) {
        totalCoins += Math.floor(Number(item.coins) || 0);
      }
    }
    if (totalCoins > 0) {
      profile.coins = (profile.coins || 0) + totalCoins;
    }
    if (miniBoosts > 0) {
      profile.boostInventory = inv;
    }
  }
  if (battleState) {
    battleState.pendingPresentRewards = [];
  }
  return { totalCoins, miniBoosts, count: pending.length };
}

function formatPresentRewardSummary(res) {
  if (!res) return '';
  const parts = [];
  if (res.totalCoins > 0) parts.push(`+${res.totalCoins.toLocaleString()} コイン`);
  if (res.miniBoosts > 0) parts.push(`ミニコインブースト ×${res.miniBoosts}`);
  return parts.length > 0 ? ` / 🎁プレゼント報酬: ${parts.join('・')}` : '';
}

function openPartyBattleResultModal(didWin) {
  if (!battleState || battleState.turn === 'finished') return;
  const isEndless = Boolean(battleState.isEndless);
  const achievedWave = isEndless ? Math.max(1, Number(battleState.wave) || 1) : 1;
  battleState.turn = 'finished';
  battleState.isResolvingTurn = true;
  clearActiveBattleSnapshot();
  renderBattleHudStrip();

  battleResultHeader.classList.toggle('battle-result-header-win', !isEndless && didWin);
  battleResultHeader.classList.toggle('battle-result-header-lose', isEndless || !didWin);
  battleResultTitle.textContent = isEndless ? 'エンドレス終了' : didWin ? '勝利！' : '敗北...';

  let earnedCoins = 0;
  let boostMultiplierUsed = 1;
  let coinUpgradeMultUsed = 1;
  let earnedXp = 0;
  let xpLevelUpNotice = '';
  let presentRewardSummary = '';
  if (isEndless) {
    battleState.pendingPresentRewards = [];
    recordAndSubmitEndlessWave(achievedWave);
    playKnockoutSound(profile.volume);
  } else if (didWin) {
    profile = {
      ...profile,
      pityWins: advancePityOnBattleWin(profile, battleState.enemyTeam, BALL_CATALOG, {
        ignoreSawTarget: true,
      }),
    };
    if (battleState.enemyTeam) {
      const baseCoins = computeBattleWinCoins(battleState.enemyTeam);
      const boosted = applyCoinBoostMultiplier(baseCoins, profile.activeCoinBoost);
      earnedCoins = boosted.totalCoins;
      boostMultiplierUsed = boosted.multiplier;
      coinUpgradeMultUsed = getCoinUpgradeMultiplier(profile);
      if (coinUpgradeMultUsed > 1) {
        earnedCoins = Math.round(earnedCoins * coinUpgradeMultUsed);
      }
      if (hasSantaBallInTeam(profile.equippedBalls)) {
        earnedCoins = Math.round(earnedCoins * 1.2);
      }
      const otoshidamaMultParty = getOtoshidamaCoinMult(battleState);
      if (otoshidamaMultParty > 1) {
        earnedCoins = Math.round(earnedCoins * otoshidamaMultParty);
      }
      if (isRamoAdminEffectActive(liveEventState)) {
        earnedCoins = applyRamoAdminCoinMultiplier(earnedCoins, liveEventState);
      }
      profile.coins = (profile.coins || 0) + earnedCoins;

      earnedXp = computeVsBattleXp(battleState.enemyTeam, RARITY_STYLES);
      const xpRes = awardPlayerXp(profile, earnedXp);
      profile.playerLevel = xpRes.playerLevel;
      profile.playerXp = xpRes.playerXp;
      profile.upgradeCores = xpRes.upgradeCores;
      if (xpRes.levelsGained > 0) {
        xpLevelUpNotice = ` 🎉 Lv.${xpRes.startLevel}→Lv.${xpRes.playerLevel} (コア+${xpRes.levelsGained})`;
      }
    }
    const presentRes = claimPendingPresentRewardsOnWin();
    presentRewardSummary = formatPresentRewardSummary(presentRes);
    saveProfile(profile);
    renderHud();
    playVictoryFanfare(profile.volume);
  } else {
    battleState.pendingPresentRewards = [];
    saveProfile(profile);
    renderBoostTimerWidget();
    playKnockoutSound(profile.volume);
  }

  const ramoCoinNoteParty = isRamoAdminEffectActive(liveEventState) ? ` (らもAdmin ×${RAMO_ADMIN_COIN_MULT})` : '';
  const upCoinNoteParty = coinUpgradeMultUsed > 1 ? ` (強化×${coinUpgradeMultUsed.toFixed(2)})` : '';
  const otoshidamaMultPartyNote = getOtoshidamaCoinMult(battleState) > 1 ? ` (お年玉×${getOtoshidamaCoinMult(battleState).toFixed(1)})` : '';
  battleResultSummary.textContent = isEndless
    ? `到達Wave: Wave ${achievedWave} / 自己ベスト: Wave ${profile.endlessBestWave || achievedWave} / 入力単語数: ${battleState.wordsCompleted}語`
    : `入力単語数: ${battleState.wordsCompleted}語 / パーフェクト: ${battleState.perfectWordsCount}回 / 最大倍率: ×${(battleState.maxMultiplierReached || 1).toFixed(1)}${didWin ? `（パーティー戦）${earnedCoins > 0 ? ` / 獲得コイン: +${earnedCoins.toLocaleString()} 🪙${boostMultiplierUsed > 1 ? ` (×${boostMultiplierUsed})` : ''}${upCoinNoteParty}${otoshidamaMultPartyNote}${ramoCoinNoteParty}` : ''}${earnedXp > 0 ? ` / +${earnedXp.toLocaleString()} XP${xpLevelUpNotice}` : ''}${presentRewardSummary}` : ''}`;

  battleRewardSection.classList.add('hidden');
  battleRewardGrid.innerHTML = '';
  battleRewardClaimedMsg.classList.add('hidden');

  battleRetryBtn.classList.add('hidden');
  if (battleResultNextBtn) battleResultNextBtn.classList.add('hidden');
  battleResultEquipBtn.classList.add('hidden');
  if (battleResultPartyRoomBtn) {
    battleResultPartyRoomBtn.classList.toggle('hidden', !currentPartyRoom);
  }
  battleResultHomeBtn.classList.remove('hidden');
  battleResultModal.classList.remove('hidden');
  renderBoostTimerWidget();
}

function openPartyAbortedResultModal(leftMemberName) {
  if (!battleState) return;
  battleState.turn = 'finished';
  battleState.isResolvingTurn = true;
  battleState.pendingPresentRewards = [];
  clearActiveBattleSnapshot();
  renderBattleHudStrip();
  saveProfile(profile);
  renderBoostTimerWidget();

  playKnockoutSound(profile.volume);
  battleResultHeader.classList.remove('battle-result-header-win');
  battleResultHeader.classList.add('battle-result-header-lose');
  battleResultTitle.textContent = 'バトル終了';
  battleResultSummary.textContent = `${leftMemberName || 'メンバー'}さんが退出（再読み込み）したため、バトルが終了しました。`;

  battleRewardSection.classList.add('hidden');
  battleRewardGrid.innerHTML = '';
  battleRewardClaimedMsg.classList.add('hidden');
  battleRetryBtn.classList.add('hidden');
  if (battleResultNextBtn) battleResultNextBtn.classList.add('hidden');
  battleResultEquipBtn.classList.add('hidden');
  if (battleResultPartyRoomBtn) {
    battleResultPartyRoomBtn.classList.toggle('hidden', !currentPartyRoom);
  }
  battleResultHomeBtn.classList.remove('hidden');
  battleResultModal.classList.remove('hidden');
}

function applyDamageWithDefenseChecks(target, damage) {
  const absorbRes = consumeEliteSpongeAbsorb(target, damage);
  if (absorbRes.absorbed) {
    playHealSound(profile.volume);
    spawnUnitFxOverlay(target.uid, 'heal');
    showUnitImpactAndPopup(
      target.uid,
      `吸収! +${formatStat(absorbRes.healed)} HP`,
      'battle-float-heal',
      false
    );
    return { shieldAbsorbed: 0, hpDamage: 0, totalDamage: 0, died: false, absorbed: true, healed: absorbRes.healed };
  }
  return applyDamageWithShield(target, damage);
}

async function triggerElfSharedDamageIfNeeded(target, damageDealt, targetTeam, opposingTeam, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  if (!target || (!target.isElfMinion && getBaseBallId(target.ballId) !== 'elf_minion')) return;
  const shared = applyElfSharedDamageToCamp(target, damageDealt, targetTeam);
  if (!shared.applied || !shared.campUnit) return;
  renderBattleUnits();
  showUnitImpactAndPopup(
    shared.campUnit.uid,
    `-${formatStat(shared.damage)} (エルフ共有25%)`,
    'battle-float-dmg',
    true
  );
  if (shared.died) {
    playKnockoutSound(profile.volume);
    await handleUnitDefeat(shared.campUnit, opposingTeam, targetTeam, sessionId);
  }
}

function openBattleResultModal(didWin) {
  if (!battleState || battleState.turn === 'finished') return;
  if (battleState.isParty) {
    openPartyBattleResultModal(didWin);
    return;
  }
  const xmasDiff = battleState.battleMode || 'xmas_easy';
  const isChristmasBattle = Boolean(battleState.isChristmasBattle || xmasDiff.startsWith('xmas_'));
  const isEndless = Boolean(battleState.isEndless);
  const isStory = Boolean(battleState.isStory);
  const storyStageNum = isStory ? Math.max(1, Number(battleState.storyStage) || 1) : 0;
  const storyDifficulty = isStory && battleState.storyDifficulty === 'hard' ? 'hard' : 'normal';
  const isStoryHard = isStory && storyDifficulty === 'hard';
  const achievedWave = isEndless ? Math.max(1, Number(battleState.wave) || 1) : 1;
  battleState.turn = 'finished';
  battleState.isResolvingTurn = true;
  clearActiveBattleSnapshot();
  renderBattleHudStrip();
  if (battleResultPartyRoomBtn) {
    battleResultPartyRoomBtn.classList.add('hidden');
  }
  if (battleResultNextBtn) {
    battleResultNextBtn.classList.add('hidden');
  }
  if (battleResultHomeBtn) {
    battleResultHomeBtn.textContent = isStory ? 'マップへ戻る' : 'ホームへ';
  }

  battleResultHeader.classList.toggle('battle-result-header-win', !isEndless && didWin);
  battleResultHeader.classList.toggle('battle-result-header-lose', isEndless || !didWin);
  battleResultTitle.textContent = isEndless
    ? 'エンドレス終了'
    : isStory
      ? didWin
        ? `ステージ${storyStageNum} クリア！`
        : `ステージ${storyStageNum} 敗北...`
      : didWin
        ? '勝利！'
        : '敗北...';

  let earnedCoins = 0;
  let boostMultiplierUsed = 1;
  let coinUpgradeMultUsed = 1;
  let earnedXp = 0;
  let xpLevelUpNotice = '';
  let earnedPresents = 0;
  let presentBoostMultUsed = 1;
  let presentRewardSummary = '';
  let unlockedHardNow = false;
  let unlockedChapter2Now = false;
  let awardedLilEliteNow = false;
  if (isEndless) {
    battleState.pendingPresentRewards = [];
    recordAndSubmitEndlessWave(achievedWave);
    saveProfile(profile);
    playKnockoutSound(profile.volume);
  } else if (isStory) {
    battleState.pendingPresentRewards = [];
    if (didWin) {
      if (isStoryHard) {
        const hardClearedBefore = normalizeClearedStoryStages(profile.storyHardClearedStages);
        const alreadyCleared = hardClearedBefore.includes(storyStageNum);
        profile.storyHardClearedStages = markStoryStageCleared(hardClearedBefore, storyStageNum);
        if (!alreadyCleared) {
          earnedCoins = getStoryStageRewardCoins(storyStageNum);
          profile.coins = (profile.coins || 0) + earnedCoins;
          if (storyStageNum === GRASSLAND_TOTAL_STAGES) {
            const rewardId = STORY_CH1_HARD_REWARD_BALL_ID;
            if (!profile.ownedBalls.includes(rewardId)) {
              profile.ownedBalls = [...profile.ownedBalls, rewardId];
            }
            profile.ballCounts = {
              ...profile.ballCounts,
              [rewardId]: (profile.ballCounts[rewardId] || 0) + 1,
            };
            profile.ballLevels = {
              ...(profile.ballLevels || {}),
              [rewardId]: Math.max(1, Number(profile.ballLevels?.[rewardId]) || 1),
            };
            awardedLilEliteNow = true;
          }
        }
      } else {
        const normalClearedBefore = normalizeClearedStoryStages(profile.storyClearedStages);
        const alreadyCleared = normalClearedBefore.includes(storyStageNum);
        const hadHardUnlocked = isStoryHardModeUnlocked(normalClearedBefore);
        profile.storyClearedStages = markStoryStageCleared(normalClearedBefore, storyStageNum);
        if (!alreadyCleared) {
          earnedCoins = getStoryStageRewardCoins(storyStageNum);
          profile.coins = (profile.coins || 0) + earnedCoins;
        }
        if (!hadHardUnlocked && isStoryHardModeUnlocked(profile.storyClearedStages)) {
          unlockedHardNow = true;
          unlockedChapter2Now = isStoryChapter2Unlocked(profile.storyClearedStages);
        }
      }
      saveProfile(profile);
      renderHud();
      playVictoryFanfare(profile.volume);
    } else {
      saveProfile(profile);
      playKnockoutSound(profile.volume);
    }
  } else if (isChristmasBattle) {
    if (didWin) {
      let basePresents = XMAS_EASY_CLEAR_PRESENTS;
      if (xmasDiff === 'xmas_normal') basePresents = XMAS_NORMAL_CLEAR_PRESENTS;
      if (xmasDiff === 'xmas_hard') basePresents = XMAS_HARD_CLEAR_PRESENTS;
      if (xmasDiff === 'xmas_nightmare') basePresents = XMAS_NIGHTMARE_CLEAR_PRESENTS;

      const boosted = applyPresentBoostMultiplier(basePresents, profile.activePresentBoost);
      earnedPresents = boosted.totalPresents;
      presentBoostMultUsed = boosted.multiplier;
      const pointUpgradeMult = getPointUpgradeMultiplier(profile);
      if (pointUpgradeMult > 1) {
        earnedPresents = Math.round(earnedPresents * pointUpgradeMult);
      }
      if (hasSantaBallInTeam(profile.equippedBalls)) {
        earnedPresents = Math.round(earnedPresents * 1.2);
      }
      profile.presents = (profile.presents || 0) + earnedPresents;
      const presentRes = claimPendingPresentRewardsOnWin();
      presentRewardSummary = formatPresentRewardSummary(presentRes);
      saveProfile(profile);
      renderHud();
      playVictoryFanfare(profile.volume);
    } else {
      battleState.pendingPresentRewards = [];
      saveProfile(profile);
      playKnockoutSound(profile.volume);
    }
  } else if (didWin) {
    profile = {
      ...profile,
      pityWins: advancePityOnBattleWin(profile, battleState.enemyTeam, BALL_CATALOG),
    };
    if (battleState.enemyTeam) {
      const baseCoins = computeBattleWinCoins(battleState.enemyTeam);
      const boosted = applyCoinBoostMultiplier(baseCoins, profile.activeCoinBoost);
      earnedCoins = boosted.totalCoins;
      boostMultiplierUsed = boosted.multiplier;
      coinUpgradeMultUsed = getCoinUpgradeMultiplier(profile);
      if (coinUpgradeMultUsed > 1) {
        earnedCoins = Math.round(earnedCoins * coinUpgradeMultUsed);
      }
      if (hasSantaBallInTeam(profile.equippedBalls)) {
        earnedCoins = Math.round(earnedCoins * 1.2);
      }
      const otoshidamaMultSolo = getOtoshidamaCoinMult(battleState);
      if (otoshidamaMultSolo > 1) {
        earnedCoins = Math.round(earnedCoins * otoshidamaMultSolo);
      }
      if (isRamoAdminEffectActive(liveEventState)) {
        earnedCoins = applyRamoAdminCoinMultiplier(earnedCoins, liveEventState);
      }
      profile.coins = (profile.coins || 0) + earnedCoins;

      earnedXp = computeVsBattleXp(battleState.enemyTeam, RARITY_STYLES);
      const xpRes = awardPlayerXp(profile, earnedXp);
      profile.playerLevel = xpRes.playerLevel;
      profile.playerXp = xpRes.playerXp;
      profile.upgradeCores = xpRes.upgradeCores;
      if (xpRes.levelsGained > 0) {
        xpLevelUpNotice = ` 🎉 Lv.${xpRes.startLevel}→Lv.${xpRes.playerLevel} (コア+${xpRes.levelsGained})`;
      }
    }
    const presentRes = claimPendingPresentRewardsOnWin();
    presentRewardSummary = formatPresentRewardSummary(presentRes);
    saveProfile(profile);
    renderHud();
    playVictoryFanfare(profile.volume);
  } else {
    battleState.pendingPresentRewards = [];
    saveProfile(profile);
    playKnockoutSound(profile.volume);
  }

  const diffLabel =
    xmasDiff === 'xmas_nightmare'
      ? 'ナイトメア'
      : xmasDiff === 'xmas_hard'
        ? 'ハード'
        : xmasDiff === 'xmas_normal'
          ? 'ノーマル'
          : 'イージー';
  const ramoCoinNoteSolo = isRamoAdminEffectActive(liveEventState) ? ` (らもAdmin ×${RAMO_ADMIN_COIN_MULT})` : '';
  const upCoinNoteSolo = coinUpgradeMultUsed > 1 ? ` (強化×${coinUpgradeMultUsed.toFixed(2)})` : '';
  const otoshidamaMultSoloNote = getOtoshidamaCoinMult(battleState) > 1 ? ` (お年玉×${getOtoshidamaCoinMult(battleState).toFixed(1)})` : '';
  const earnedMaterialEntries = Object.entries(battleState.earnedMaterials || {}).filter(([, qty]) => qty > 0);
  const earnedMaterialNote =
    earnedMaterialEntries.length > 0
      ? ` / 獲得素材: ${earnedMaterialEntries
          .map(([matId, qty]) => `${MATERIAL_CATALOG[matId]?.name || matId} ×${qty}`)
          .join('・')}`
      : '';
  battleResultSummary.textContent = isEndless
    ? `到達Wave: Wave ${achievedWave} / 自己ベスト: Wave ${profile.endlessBestWave || achievedWave} / 入力単語数: ${battleState.wordsCompleted}語`
    : isStory
      ? didWin
        ? `${isStoryHard ? 'ハード ' : ''}草原ステージ${storyStageNum} クリア！${earnedCoins > 0 ? ` / 獲得コイン: +${earnedCoins.toLocaleString()} 🪙` : ''}${awardedLilEliteNow ? ' / 報酬獲得:「リル・エリートスポンジボール」!' : ''}${unlockedHardNow ? ' / 🔓 ハードモード解放!' : ''}${unlockedChapter2Now ? ' / 🔓 チャプター2解放!' : ''} / 入力単語数: ${battleState.wordsCompleted}語`
        : `${isStoryHard ? 'ハード ' : ''}草原ステージ${storyStageNum} 敗北... 編成を見直して再挑戦しよう！ / 入力単語数: ${battleState.wordsCompleted}語`
      : isChristmasBattle
        ? didWin
          ? `クリスマスバトル（${diffLabel}）勝利！ / 獲得プレゼント: +${earnedPresents.toLocaleString()} 🎁${presentBoostMultUsed > 1 ? ` (×${presentBoostMultUsed})` : ''}${presentRewardSummary} / 入力単語数: ${battleState.wordsCompleted}語`
          : `クリスマスバトル（${diffLabel}）敗北... もう一度挑戦してみよう！ / 入力単語数: ${battleState.wordsCompleted}語`
        : `入力単語数: ${battleState.wordsCompleted}語 / パーフェクト: ${battleState.perfectWordsCount}回 / 最大倍率: ×${battleState.maxMultiplierReached.toFixed(1)}${didWin && earnedCoins > 0 ? ` / 獲得コイン: +${earnedCoins.toLocaleString()} 🪙${boostMultiplierUsed > 1 ? ` (×${boostMultiplierUsed})` : ''}${upCoinNoteSolo}${otoshidamaMultSoloNote}${ramoCoinNoteSolo}` : ''}${didWin && earnedXp > 0 ? ` / +${earnedXp.toLocaleString()} XP${xpLevelUpNotice}` : ''}${didWin ? presentRewardSummary : ''}${earnedMaterialNote}`;
  renderBoostTimerWidget();

  if (!isEndless && !isChristmasBattle && !isStory && didWin) {
    battleRewardSection.classList.remove('hidden');
    battleRewardClaimedMsg.classList.add('hidden');
    battleRetryBtn.classList.add('hidden');
    battleResultEquipBtn.classList.add('hidden');
    battleResultHomeBtn.classList.add('hidden');
    battleRewardGrid.innerHTML = '';

    battleState.enemyTeam.forEach((enemyUnit) => {
      const ball = resolveBallSpec(getBaseBallId(enemyUnit.ballId), BALL_CATALOG);
      if (!ball) return;
      const isRewardMutated = Boolean(enemyUnit.ramoMutated);
      const btn = document.createElement('button');
      const card = createBallCardHTML(ball, isRewardMutated ? `${ball.name}［変異］` : ball.name, {
        isCloned: false,
        showOriginalBadge: true,
        ramoMutated: isRewardMutated,
      });
      btn.type = 'button';
      btn.className = `ball-card ${getBallCardRarityClass(ball.rarity)} ${isRewardMutated ? 'ramo-mutated-card' : ''}`.trim();
      btn.style.background = card.bg;
      btn.setAttribute('aria-label', `${ball.name}${isRewardMutated ? '（らも変異）' : ''}を受け取る`);
      btn.innerHTML = card.html;
      btn.addEventListener('click', () => {
        if (!battleState || battleState.rewardClaimed) return;
        battleState.rewardClaimed = true;
        playSaveSound(profile.volume);

        if (!profile.ownedBalls.includes(ball.id)) {
          profile.ownedBalls = [...profile.ownedBalls, ball.id];
        }
        profile.ballCounts = {
          ...profile.ballCounts,
          [ball.id]: (profile.ballCounts[ball.id] || 0) + 1,
        };
        if (isRewardMutated) {
          profile.mutatedBallCounts = {
            ...normalizeMutatedBallCounts(profile.mutatedBallCounts),
            [ball.id]: (normalizeMutatedBallCounts(profile.mutatedBallCounts)[ball.id] || 0) + 1,
          };
        }
        if (!profile.ballLevels || typeof profile.ballLevels !== 'object') {
          profile.ballLevels = {};
        }
        if (!profile.ballLevels[ball.id] || profile.ballLevels[ball.id] < 1) {
          profile.ballLevels[ball.id] = 1;
        }
        saveProfile(profile);

        Array.from(battleRewardGrid.querySelectorAll('button')).forEach((b) => {
          b.disabled = true;
        });
        btn.disabled = false;
        btn.classList.add('battle-reward-card-picked');

        battleRewardClaimedMsg.textContent = `${ball.name}${isRewardMutated ? '（らも変異・HP/攻撃1.5倍）' : '（純正）'}を手に入れた！（所持数: ×${profile.ballCounts[ball.id]}）`;
        battleRewardClaimedMsg.classList.remove('hidden');
        battleRetryBtn.classList.remove('hidden');
        battleResultEquipBtn.classList.remove('hidden');
        battleResultHomeBtn.classList.remove('hidden');
      });
      battleRewardGrid.appendChild(btn);
    });
  } else {
    battleRewardSection.classList.add('hidden');
    battleRewardGrid.innerHTML = '';
    battleRewardClaimedMsg.classList.add('hidden');
    if (isStory && didWin) {
      battleRetryBtn.classList.add('hidden');
    } else {
      battleRetryBtn.textContent =
        isEndless || isChristmasBattle || isStory ? 'もう一度挑戦' : 'もう一度戦う';
      battleRetryBtn.classList.remove('hidden');
    }
    if (battleResultNextBtn) {
      const activeClearedList = isStoryHard ? profile.storyHardClearedStages : profile.storyClearedStages;
      const nextStage = isStory && didWin ? getNextPlayableStoryStage(storyStageNum, activeClearedList) : null;
      if (nextStage !== null) {
        battleResultNextBtn.dataset.nextStage = String(nextStage);
        battleResultNextBtn.dataset.nextDifficulty = storyDifficulty;
        battleResultNextBtn.textContent = `次へ（ステージ${nextStage}）`;
        battleResultNextBtn.classList.remove('hidden');
      } else {
        battleResultNextBtn.classList.add('hidden');
      }
    }
    battleResultEquipBtn.classList.add('hidden');
    battleResultHomeBtn.classList.remove('hidden');
    battleResultHomeBtn.textContent = isStory ? 'マップへ戻る' : 'ホームへ';
  }

  battleResultModal.classList.remove('hidden');
}

async function handleUnitDefeat(unit, opposingTeam, ownTeam, sessionId) {
  if (!unit.dead) return;
  const wasEatenBeforeDeath = Number(unit.eatenTurns) > 0;
  unit.isHardened = false;
  unit.shieldHp = 0;
  unit.atkBuffTurns = 0;
  unit.atkBuffMultiplier = 1;
  unit.chillGauge = 0;
  unit.frostFreezeTurns = 0;
  unit.atkDebuffTurns = 0;
  unit.atkMultiplier = 1;
  unit.missDebuffTurns = 0;
  unit.titanAtkDebuffPct = 0;
  unit.titanVulnPct = 0;
  unit.titanMissChancePct = 0;
  unit.titanDebuffSources = {};
  unit.burnTurns = 0;
  unit.heavyBurnChanceTurns = 0;
  unit.iceTurns = 0;
  unit.stunTurns = 0;
  unit.eatenTurns = 0;
  unit.eatenByUid = '';
  unit.eatenDigestDmg = 0;
  unit.clockTick = 0;
  unit.poisonStacks = 0;
  unit.poisonHalfAtk = 0;
  unit.poisonTurns = 0;
  unit.damageTakenVulnTurns = 0;
  unit.damageTakenVulnMult = 1;
  unit.glitchTurns = 0;
  unit.parryTurns = 0;
  unit.parryJustActivated = false;

  if (unit.isPresentStack) {
    syncPresentStackAfterDamage(unit);
  }

  if (unit.isWall || unit.isPresentStack) return;

  const baseId = getBaseBallId(unit.ballId);
  if (
    baseId === 'radio_fanbot_ball' ||
    baseId === 'announcer_fanbot_ball' ||
    baseId === 'dj_fanbot_ball'
  ) {
    syncFanbotTeamAuras(ownTeam);
  }

  // Elf Camp Ball: when defeated, all elves spawned by it immediately die too
  if (baseId === 'elf_camp_ball') {
    const killedElves = killElvesOwnedByCamp(unit, ownTeam);
    if (killedElves.length > 0) {
      renderBattleUnits();
      for (const elf of killedElves) {
        showUnitImpactAndPopup(elf.uid, 'キャンプ消滅!', 'battle-float-dmg', true);
      }
    }
  }

  // Frost DJ Ball: freezes opposing front ball for 3T and grants next ally double-action buff
  if (baseId === 'frost_dj_ball') {
    const djDeath = applyFrostDjDeathEffects(unit, ownTeam, opposingTeam);
    if (djDeath.frozenTarget || djDeath.buffedAlly) {
      renderBattleUnits();
      if (djDeath.frozenTarget) {
        spawnUnitFxOverlay(djDeath.frozenTarget.uid, 'ice-freeze');
        showUnitImpactAndPopup(
          djDeath.frozenTarget.uid,
          `❄️ ${djDeath.freezeTurns}T凍結!`,
          'battle-float-ice',
          true,
          'ice'
        );
      }
      if (djDeath.buffedAlly) {
        spawnUnitFxOverlay(djDeath.buffedAlly.uid, 'heal');
        showUnitImpactAndPopup(
          djDeath.buffedAlly.uid,
          '🎧 DJバフ付与!(3Tに1度2回行動)',
          'battle-float-heal',
          false
        );
      }
    }
  }

  // Tree Ball: if defeated before blooming into Flower, any planted seed/sprout vanishes
  const prevGrowthStage = unit.growthStage;
  if (clearTreeGrowthOnDefeat(unit)) {
    renderBattleUnits();
    showUnitImpactAndPopup(
      unit.uid,
      prevGrowthStage === 'sprout' ? '子葉が消えた...' : '種が消えた...',
      'battle-float-miss',
      false
    );
  }

  // Upgraded Titan Present Ball: all debuffs applied by this unit clear when it dies
  if (baseId === 'upgraded_titan_present_ball') {
    const clearedDebuffs = clearTitanPresentDebuffsBySource(unit.uid, opposingTeam);
    if (clearedDebuffs.length > 0) {
      renderBattleUnits();
      for (const cleared of clearedDebuffs) {
        showUnitImpactAndPopup(cleared.unitUid, '🎁デバフ解除!', 'battle-float-heal', false);
      }
    }
  }

  // Sponge Ball once-per-battle revive at half max HP
  if (baseId === 'sponge_ball' && !unit.revived) {
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    unit.revived = true;
    unit.dead = false;
    unit.hp = roundStat(unit.maxHp / 2);
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(unit.uid, 'heal');
    showUnitImpactAndPopup(unit.uid, `復活! HP ${formatStat(unit.hp)}`, 'battle-float-heal', false);
    return;
  }

  // Snow Sponge Ball once-per-battle revive at 25% max HP
  if (baseId === 'snow_sponge_ball' && !unit.revived) {
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    unit.revived = true;
    unit.dead = false;
    unit.hp = computeSnowSpongeReviveHp(unit.maxHp);
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(unit.uid, 'heal');
    showUnitImpactAndPopup(unit.uid, `復活! HP ${formatStat(unit.hp)}`, 'battle-float-heal', false);
    return;
  }

  // Titan Sponge Ball once-per-battle revive at 25% max HP
  if (baseId === 'titan_sponge_ball' && !unit.revived) {
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    unit.revived = true;
    unit.dead = false;
    unit.hp = computeTitanSpongeReviveHp(unit.maxHp);
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(unit.uid, 'heal');
    showUnitImpactAndPopup(unit.uid, `復活! HP ${formatStat(unit.hp)}`, 'battle-float-heal', false);
    return;
  }

  // Upgraded Titan Sponge Ball (Mythic): once-per-battle revive at 75% max HP
  if (baseId === 'upgraded_titan_sponge_ball' && !unit.revived) {
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    unit.revived = true;
    unit.dead = false;
    unit.hp = computeUpgradedTitanSpongeReviveHp(unit.maxHp);
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(unit.uid, 'heal');
    showUnitImpactAndPopup(unit.uid, `超復活75%! HP ${formatStat(unit.hp)}`, 'battle-float-heal', false);
    return;
  }

  // Titan Tree Ball (Legend): first defeat withers it to the back; revives at 50% HP after 8 turns
  if (baseId === 'titan_tree_ball' && !unit.titanTreeWitherUsed) {
    const witherRes = triggerTitanTreeWitherOnDeath(unit, ownTeam);
    if (witherRes.triggered) {
      renderBattleUnits();
      playOpenSound(profile.volume);
      showUnitImpactAndPopup(
        unit.uid,
        `枯れた! 最後尾で${witherRes.witheredTurns}T耐えると復活`,
        'battle-float-shield',
        false
      );
      await battleDelay(260);
      return;
    }
  }

  // Elite Sponge Ball / Lil' Elite Sponge Ball (Boss): once-per-battle revive at 50% HP with 1.5x ATK
  if (isEliteSpongeBall(baseId) && !unit.revived) {
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    const bossRev = triggerEliteSpongeRevive(unit);
    if (bossRev.triggered) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(unit.uid, 'atk-buff');
      showUnitImpactAndPopup(
        unit.uid,
        `ボス復活! HP ${formatStat(bossRev.hp)} / 攻1.5倍!`,
        'battle-float-crit',
        false
      );
      return;
    }
  }

  // Upgraded Titan Medic Ball (Mythic): shares remaining medkits with living allies (+7.5% max HP per kit)
  if (baseId === 'upgraded_titan_medic_ball') {
    const shareRes = applyTitanMedicDeathMedkitShare(unit, ownTeam);
    if (shareRes.triggered) {
      renderBattleUnits();
      playHealSound(profile.volume);
      const pctLabel = Math.round(shareRes.bonusPct * 1000) / 10;
      showUnitImpactAndPopup(
        unit.uid,
        `医療キット分配×${shareRes.kitsShared}! (+${pctLabel}%)`,
        'battle-float-heal',
        false
      );
      for (const allyUpd of shareRes.updatedAllies) {
        spawnHealWaveFx(unit.uid, allyUpd.uid);
        spawnUnitFxOverlay(allyUpd.uid, 'heal');
        showUnitImpactAndPopup(
          allyUpd.uid,
          `+${formatStat(allyUpd.hpBonus)} 最大HP+${pctLabel}%`,
          'battle-float-heal',
          false
        );
      }
      await battleDelay(240);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Santa Ball: when defeated at the front, increases remaining teammates' max HP by +10%
  if (baseId === 'santa_ball' && wasFrontUnitAtDefeat(unit, ownTeam, wasEatenBeforeDeath)) {
    const santaRes = applySantaDeathMaxHpBoost(unit, ownTeam, { wasEaten: wasEatenBeforeDeath });
    if (santaRes.triggered) {
      renderBattleUnits();
      playHealSound(profile.volume);
      showUnitImpactAndPopup(unit.uid, 'サンタ遺志! 全員最大HP+10%', 'battle-float-heal', false);
      for (const allyUpd of santaRes.updatedAllies) {
        spawnHealWaveFx(unit.uid, allyUpd.uid);
        spawnUnitFxOverlay(allyUpd.uid, 'heal');
        showUnitImpactAndPopup(
          allyUpd.uid,
          `+${formatStat(allyUpd.hpBonus)} 最大HP+10%`,
          'battle-float-heal',
          false
        );
      }
      await battleDelay(240);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Kakizome Ball: when defeated, clears its calligraphy blind from opposing team
  if (baseId === 'kakizome_ball') {
    const clearedUids = clearKakizomeBlindFromSource(defenderTeam, unit.uid);
    if (clearedUids.length > 0) {
      renderBattleUnits();
      for (const uid of clearedUids) {
        showUnitImpactAndPopup(uid, '書き初め解除!', 'battle-float-heal', false);
      }
    }
  }

  // Hatsuhinode Ball: on death grants Hatsuhinode buff (maxHP x1.25 + 10T 10% heal) to living allies
  if (baseId === 'hatsuhinode_ball') {
    const hhBuff = applyHatsuhinodeDeathBuff(unit, ownTeam);
    if (hhBuff.triggered) {
      renderBattleUnits();
      playHealSound(profile.volume);
      showUnitImpactAndPopup(unit.uid, '🌅 初日の出バフ! 味方最大HP×1.25', 'battle-float-heal', false);
      for (const allyUpd of hhBuff.updatedAllies) {
        spawnHealWaveFx(unit.uid, allyUpd.uid);
        spawnUnitFxOverlay(allyUpd.uid, 'heal');
        showUnitImpactAndPopup(
          allyUpd.uid,
          `最大HP+${formatStat(allyUpd.bonus)} (初日の出)`,
          'battle-float-heal',
          false
        );
      }
      await battleDelay(240);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Present Ball: opens on defeat, rolling 1000 coins or mini_coin_boost (granted on win)
  if (baseId === 'present_ball') {
    const isPlayerUnit = Boolean(battleState && ownTeam === battleState.playerTeam);
    const reward = rollPresentBallDeathReward();
    if (isPlayerUnit && battleState) {
      if (!Array.isArray(battleState.pendingPresentRewards)) {
        battleState.pendingPresentRewards = [];
      }
      battleState.pendingPresentRewards.push(reward);
    }
    playOpenSound(profile.volume);
    showUnitImpactAndPopup(
      unit.uid,
      isPlayerUnit ? reward.label : 'プレゼント開封!',
      'battle-float-present',
      false
    );
  }

  // Wood Ball on-death summons a front wooden wall with half max HP (front ally ball can still move/attack)
  if (baseId === 'wood_ball' && !unit.summonedWall) {
    unit.summonedWall = true;
    await battleDelay(220);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    const wallUnit = createWoodWallUnit(unit);
    const unitIdx = ownTeam.indexOf(unit);
    ownTeam.splice(unitIdx >= 0 ? unitIdx + 1 : 0, 0, wallUnit);
    renderBattleUnits();
    playHealSound(profile.volume);
    showUnitImpactAndPopup(wallUnit.uid, `壁召喚! HP ${formatStat(wallUnit.hp)}`, 'battle-float-shield', false);
    return;
  }

  // Spear Ball on-death pierce: hits opposing front and 1 behind front for ATK * 1.5
  if (baseId === 'spear_ball' && !unit.spearTriggered) {
    const strikes = computeSpearDeathStrike(unit, opposingTeam);
    if (strikes.length > 0) {
      await battleDelay(200);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

      let anyKilled = false;
      const defeatedTargets = [];
      for (const strike of strikes) {
        const target = strike.target;
        const dmgRes = applyDamageWithDefenseChecks(target, strike.damage);
        if (target.isPresentStack && !target.dead && Array.isArray(target.presentQueue) && target.presentQueue.length > 0) {
          target.svg = getPresentBoxSvg(target.presentQueue[0]);
        }
        if (dmgRes.died) {
          anyKilled = true;
          defeatedTargets.push(target);
        }
      }

      if (anyKilled) {
        playKnockoutSound(profile.volume);
      } else {
        playAttackHitSound(profile.volume, true);
      }
      renderBattleUnits();
      showUnitImpactAndPopup(unit.uid, '奥まで貫く!', 'battle-float-spear', false);
      for (const strike of strikes) {
        const halvedSuffix = strike.wasHalved ? ' (半減)' : '';
        showUnitImpactAndPopup(
          strike.target.uid,
          `-${formatStat(strike.damage)} (槍!)${halvedSuffix}`,
          'battle-float-spear',
          true
        );
      }

      for (const deadTarget of defeatedTargets) {
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
        await handleUnitDefeat(deadTarget, ownTeam, opposingTeam, sessionId);
      }
      return;
    }
  }

  // Plastic Ball death explosion (3x ATK damage to opposing front ball; non-physical so cannot be parried)
  if (baseId === 'plastic_ball' && !unit.exploded) {
    unit.exploded = true;
    const unitEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${unit.uid}"]`);
    if (unitEl) {
      unitEl.classList.add('battle-unit-swell');
    }
    await battleDelay(220);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

    const blastTarget = findFrontTarget(opposingTeam);
    if (blastTarget) {
      let boomDmg = unit.atk * 3 * getEffectiveIncomingDamageMultiplier(blastTarget);
      if (blastTarget.isHardened) {
        boomDmg *= 0.5;
      }
      boomDmg = roundStat(boomDmg);
      const parryCheck = resolveParryOnDefender(blastTarget, boomDmg, {
        isPhysical: false,
        isPiercing: false,
      });
      const blastRes = applyDamageWithDefenseChecks(blastTarget, boomDmg);
      if (blastTarget.isPresentStack && !blastTarget.dead && Array.isArray(blastTarget.presentQueue) && blastTarget.presentQueue.length > 0) {
        blastTarget.svg = getPresentBoxSvg(blastTarget.presentQueue[0]);
      }
      if (blastRes.died) {
        playKnockoutSound(profile.volume);
      } else {
        playAttackHitSound(profile.volume, true);
      }
      renderBattleUnits();
      showUnitImpactAndPopup(unit.uid, '大爆発!', 'battle-float-boom', true, 'fire');
      showUnitImpactAndPopup(
        blastTarget.uid,
        `-${formatStat(blastRes.totalDamage)} (爆発!)`,
        'battle-float-boom',
        true,
        'fire'
      );
      if (parryCheck.bypassedByPierce && !blastTarget.dead) {
        spawnUnitFxOverlay(blastTarget.uid, 'parry-pierce');
        showUnitImpactAndPopup(blastTarget.uid, 'パリィ無効!', 'battle-float-miss', false);
      }

      if (blastTarget.dead) {
        await handleUnitDefeat(blastTarget, ownTeam, opposingTeam, sessionId);
      }
      await triggerElfSharedDamageIfNeeded(blastTarget, blastRes.totalDamage, opposingTeam, ownTeam, sessionId);
    }
  }

  // Glitch Ball: on death, copies 1 enemy onto own team with 10% max HP & 50% ATK
  if (baseId === 'glitch_ball' && !unit.glitchCopied) {
    const copyUnit = createGlitchCopyUnitData(unit, opposingTeam);
    if (copyUnit) {
      unit.glitchCopied = true;
      if (!copyUnit.svg) {
        const spec = resolveBallSpec(copyUnit.ballId, BALL_CATALOG);
        if (spec?.svg) copyUnit.svg = spec.svg;
        else if (copyUnit.ballId === 'elf_minion') copyUnit.svg = ELF_MINION_SPEC.svg;
      }
      ownTeam.push(copyUnit);
      renderBattleUnits();
      playOpenSound(profile.volume);
      spawnUnitFxOverlay(copyUnit.uid, 'charge-flare', 'blue');
      showUnitImpactAndPopup(copyUnit.uid, '👾 バグ複製出現!', 'battle-float-glitch', false);
      await battleDelay(260);
    }
  }

  // Lamb Meat Ball: fallback boost if defeated outright in one hit
  if (baseId === 'lamb_meat_ball' && !unit.lambCooked) {
    const cookRes = checkAndTriggerLambMeatCook(unit, ownTeam);
    if (cookRes.triggered && cookRes.boostedAllies.length > 0) {
      renderBattleUnits();
      for (const ally of cookRes.boostedAllies) {
        showUnitImpactAndPopup(ally.uid, `最大HP+${formatStat(ally.bonus)}!`, 'battle-float-heal', false);
      }
      await battleDelay(260);
    }
  }

  // Admin Ramo Ball: on death hijacks an enemy ball and inflicts confusion (self-attacks every 2T)
  if (baseId === 'admin_ramo_ball' && !unit.adminRamoHijacked) {
    const hijackRes = applyAdminRamoDeathHijack(unit, opposingTeam);
    if (hijackRes.hijacked) {
      renderBattleUnits();
      playErrorSound(profile.volume);
      showUnitImpactAndPopup(unit.uid, '乗っ取り混乱付与!', 'battle-float-glitch', false);
      showUnitImpactAndPopup(hijackRes.targetUid, '😵 混乱(乗っ取り)!', 'battle-float-glitch', true);
      await battleDelay(320);
    }
  }

  // VS Mode Material Drops (e.g. Sponge-family enemies drop 1-3 Sponge Fragments at 50% or 100% with Sponge Spirit)
  if (
    unit.dead &&
    !unit.materialDropRolled &&
    battleState &&
    battleState.sessionId === sessionId &&
    !battleState.isEndless &&
    !battleState.isStory &&
    !battleState.isChristmasBattle &&
    !battleState.isParty &&
    ownTeam === battleState.enemyTeam
  ) {
    unit.materialDropRolled = true;
    const dropRes = rollVsEnemyMaterialDrops(profile, unit.ballId);
    if (dropRes.dropped && dropRes.materialId && dropRes.amount > 0) {
      const granted = grantMaterials(profile, dropRes.materialId, dropRes.amount);
      profile = {
        ...profile,
        materials: granted.materials,
      };
      if (!battleState.earnedMaterials || typeof battleState.earnedMaterials !== 'object') {
        battleState.earnedMaterials = {};
      }
      battleState.earnedMaterials[dropRes.materialId] =
        (battleState.earnedMaterials[dropRes.materialId] || 0) + dropRes.amount;
      saveProfile(profile);
      playSaveSound(profile.volume);
      showUnitImpactAndPopup(
        unit.uid,
        `+${dropRes.amount} ${dropRes.materialName}!`,
        'battle-float-present',
        false
      );
    }
  }
}

async function runBenchBandageHealing(team, activeFrontUnit, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  const benchBandages = team.filter(
    (u) => !u.dead && getBaseBallId(u.ballId) === 'bandage_ball' && (!activeFrontUnit || u.uid !== activeFrontUnit.uid)
  );
  for (const bandageUnit of benchBandages) {
    bandageUnit.benchTurnCounter += 1;
    if (bandageUnit.benchTurnCounter % 6 !== 0) continue;

    const livingAllies = team.filter((u) => !u.dead && !u.isWall && u.uid !== bandageUnit.uid);
    if (livingAllies.length === 0) continue;

    let anyHealed = false;
    const healedPopups = [];
    for (const ally of livingAllies) {
      const healAmt = computeBandageAllyHeal(ally.maxHp);
      const actual = applyHealToUnit(ally, healAmt);
      if (actual > 0) {
        anyHealed = true;
        healedPopups.push({ uid: ally.uid, label: `+${formatStat(actual)} (支援!)` });
      }
    }

    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(bandageUnit.uid, 'heal');
    showUnitImpactAndPopup(
      bandageUnit.uid,
      anyHealed ? '味方15%回復!' : '支援回復 (満タン)',
      'battle-float-heal',
      false
    );
    healedPopups.forEach((p) => {
      spawnHealWaveFx(bandageUnit.uid, p.uid);
      spawnUnitFxOverlay(p.uid, 'heal');
      showUnitImpactAndPopup(p.uid, p.label, 'battle-float-heal', false);
    });
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }
}

async function runBenchMedicHealing(team, activeFrontUnit, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  if (!activeFrontUnit || activeFrontUnit.dead) return;
  const benchMedics = team.filter(
    (u) =>
      !u.dead &&
      (getBaseBallId(u.ballId) === 'medic_ball' ||
        getBaseBallId(u.ballId) === 'upgraded_titan_medic_ball') &&
      u.uid !== activeFrontUnit.uid
  );
  for (const medicUnit of benchMedics) {
    medicUnit.benchTurnCounter = (Number(medicUnit.benchTurnCounter) || 0) + 1;
    const isTitan = getBaseBallId(medicUnit.ballId) === 'upgraded_titan_medic_ball';
    const res = isTitan
      ? tryUseTitanMedicBenchHeal(medicUnit, activeFrontUnit)
      : tryUseMedicHeal(medicUnit, activeFrontUnit, { isFront: false });
    if (!res.triggered) continue;

    renderBattleUnits();
    playHealSound(profile.volume);
    spawnHealWaveFx(medicUnit.uid, activeFrontUnit.uid);
    spawnUnitFxOverlay(activeFrontUnit.uid, 'heal');
    showUnitImpactAndPopup(
      medicUnit.uid,
      isTitan
        ? `医療キット支援! (残${res.remainingMedkits})`
        : `包帯支援! (残${res.remainingBandages})`,
      'battle-float-heal',
      false
    );
    showUnitImpactAndPopup(
      activeFrontUnit.uid,
      res.healed > 0 ? `+${formatStat(res.healed)} (回復!)` : '回復 (満タン)',
      'battle-float-heal',
      false
    );
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }
}

async function runWitheredTitanTreeTicks(team, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  const results = tickWitheredTitanTrees(team);
  if (results.length === 0) return;
  renderBattleUnits();
  for (const res of results) {
    if (res.revived) {
      playHealSound(profile.volume);
      spawnUnitFxOverlay(res.uid, 'heal');
      showUnitImpactAndPopup(res.uid, `再生復活50%! HP ${formatStat(res.hp)}`, 'battle-float-heal', false);
      await battleDelay(240);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }
}

async function runBenchSantaSupport(team, opposingTeam, activeFrontUnit, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  const benchSantas = team.filter(
    (u) => !u.dead && getBaseBallId(u.ballId) === 'santa_ball' && (!activeFrontUnit || u.uid !== activeFrontUnit.uid)
  );
  for (const santaUnit of benchSantas) {
    const res = resolveSantaBenchTurn(santaUnit, team, opposingTeam);
    renderBattleUnits();
    if (!res.triggered) continue;

    if (res.effect === 'stun') {
      playOpenSound(profile.volume);
      spawnThunderBoltFx(res.targetUid);
      spawnUnitFxOverlay(res.targetUid, 'thunder-burst');
      showUnitImpactAndPopup(santaUnit.uid, 'サンタ支援! スタン!', 'battle-float-thunder', false);
      showUnitImpactAndPopup(res.targetUid, res.label, 'battle-float-thunder', true, 'thunder');
    } else if (res.effect === 'atk_buff') {
      playOpenSound(profile.volume);
      spawnHealWaveFx(santaUnit.uid, res.targetUid);
      spawnUnitFxOverlay(res.targetUid, 'atk-buff');
      showUnitImpactAndPopup(santaUnit.uid, 'サンタ支援! 攻撃強化!', 'battle-float-crit', false);
      showUnitImpactAndPopup(res.targetUid, res.label, 'battle-float-crit', false);
    } else {
      playHealSound(profile.volume);
      spawnHealWaveFx(santaUnit.uid, res.targetUid);
      spawnUnitFxOverlay(res.targetUid, 'heal');
      showUnitImpactAndPopup(santaUnit.uid, 'サンタ支援! 回復!', 'battle-float-heal', false);
      showUnitImpactAndPopup(res.targetUid, res.label, 'battle-float-heal', false);
    }
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }
}

async function runBenchElfCampSpawns(team, activeFrontUnit, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  const benchCamps = team.filter(
    (u) => !u.dead && getBaseBallId(u.ballId) === 'elf_camp_ball' && (!activeFrontUnit || u.uid !== activeFrontUnit.uid)
  );
  for (const campUnit of benchCamps) {
    campUnit.benchTurnCounter = (Number(campUnit.benchTurnCounter) || 0) + 1;
    if (!shouldTriggerElfCampSpawn(campUnit)) continue;
    const spawnRes = spawnOrStackElfForCamp(campUnit, team);
    if (!spawnRes.elfUnit) continue;
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(spawnRes.elfUnit.uid, 'heal');
    showUnitImpactAndPopup(
      campUnit.uid,
      spawnRes.stacked ? `エルフ合体 ×${spawnRes.stackCount}!` : 'エルフ召喚!',
      'battle-float-heal',
      false
    );
    await battleDelay(240);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }
}

async function runBenchDjBallBuffs(team, activeFrontUnit, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  const benchDjs = team.filter(
    (u) => !u.dead && getBaseBallId(u.ballId) === 'dj_ball' && (!activeFrontUnit || u.uid !== activeFrontUnit.uid)
  );
  for (const djUnit of benchDjs) {
    djUnit.benchTurnCounter = (Number(djUnit.benchTurnCounter) || 0) + 1;
    if (!shouldTriggerDjBallBenchBuff(djUnit)) continue;
    const res = applyDjBallBenchBuff(djUnit, team);
    if (!res.applied) continue;
    renderBattleUnits();
    playOpenSound(profile.volume);
    spawnUnitFxOverlay(res.targetUid, 'atk-buff');
    showUnitImpactAndPopup(djUnit.uid, '🎧 控DJブースト!', 'battle-float-crit', false);
    showUnitImpactAndPopup(
      res.targetUid,
      `攻×${formatStat(res.multiplier)} (${res.turns}T)!`,
      'battle-float-crit',
      false
    );
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }
}

async function runFanbotDjTeamBoosts(team, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  if (!Array.isArray(team)) return;
  const djFanbots = team.filter((u) => u && !u.dead && getBaseBallId(u.ballId) === 'dj_fanbot_ball');
  for (const unit of djFanbots) {
    unit.fanbotTurnCounter = (Number(unit.fanbotTurnCounter) || 0) + 1;
    if (!shouldTriggerFanbotDjBoost(unit)) continue;
    const res = applyFanbotDjTeamBoost(unit, team);
    if (!res.applied) continue;
    renderBattleUnits();
    playOpenSound(profile.volume);
    showUnitImpactAndPopup(unit.uid, `📻 DJファンボット 攻×${res.multiplier}!`, 'battle-float-crit', false);
    for (const targetUid of res.targetUids) {
      spawnUnitFxOverlay(targetUid, 'atk-buff');
      if (targetUid !== unit.uid) {
        showUnitImpactAndPopup(targetUid, `攻×${res.multiplier}!`, 'battle-float-crit', false);
      }
    }
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }
}

function resolvePendingMagicianChoice(spellId) {
  if (magicianChoiceModal) {
    magicianChoiceModal.classList.add('hidden');
  }
  if (pendingMagicianResolver) {
    const fn = pendingMagicianResolver;
    pendingMagicianResolver = null;
    fn(spellId || null);
  }
}

function promptMagicianSpellChoice(sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
    return Promise.resolve(null);
  }
  resolvePendingMagicianChoice(null);
  playOpenSound(profile.volume);
  magicianChoiceModal.classList.remove('hidden');
  return new Promise((resolve) => {
    pendingMagicianResolver = resolve;
  });
}

async function executeUnitTurn(
  attacker,
  ownTeam,
  defenderTeam,
  isPlayerAttacker,
  typingMultiplier,
  sessionId,
  { actionMode = 'attack' } = {}
) {
  attacker.isHardened = false;
  if ((Number(attacker.plasticBoxTurns) || 0) > 0) {
    attacker.plasticBoxTurns -= 1;
  }

  // Start-of-turn Burn / Heavy Burn / Poison / Ice / Frost Freeze / Stun status ticks
  if (
    (attacker.burnTurns || 0) > 0 ||
    (attacker.heavyBurnChanceTurns || 0) > 0 ||
    (attacker.poisonStacks || 0) > 0 ||
    (attacker.iceTurns || 0) > 0 ||
    (attacker.frostFreezeTurns || 0) > 0 ||
    (attacker.stunTurns || 0) > 0 ||
    (attacker.damageTakenVulnTurns || 0) > 0 ||
    (attacker.glitchTurns || 0) > 0
  ) {
    const prevHpBeforeStatus = Number(attacker.hp) || 0;
    const statusOutcome = processStartOfTurnStatuses(attacker, Math.random(), Math.random());
    const statusFxList = getStartOfTurnStatusFxList(statusOutcome);
    if (statusOutcome.burnDamage > 0 || statusOutcome.poisonDamage > 0 || statusOutcome.iceDamage > 0) {
      renderBattleUnits();
      if (statusOutcome.died) {
        playKnockoutSound(profile.volume);
      } else {
        playAttackHitSound(profile.volume, false);
      }
      statusFxList
        .filter((fx) => fx.kind === 'burn_tick' || fx.kind === 'poison_tick' || fx.kind === 'ice_tick')
        .forEach((fx) => {
          spawnUnitFxOverlay(attacker.uid, fx.overlayKind);
        });
      if (statusOutcome.poisonDamage > 0) {
        showUnitImpactAndPopup(
          attacker.uid,
          `-${formatStat(statusOutcome.poisonDamage)} (毒!)`,
          'battle-float-poison',
          true,
          'poison'
        );
      }
      if (statusOutcome.burnDamage > 0) {
        showUnitImpactAndPopup(
          attacker.uid,
          `-${formatStat(statusOutcome.burnDamage)} (火傷!)`,
          'battle-float-fire',
          true,
          'fire'
        );
      }
      if (statusOutcome.iceDamage > 0) {
        showUnitImpactAndPopup(
          attacker.uid,
          `-${formatStat(statusOutcome.iceDamage)} (氷!)`,
          'battle-float-ice',
          true,
          'ice'
        );
      }
      await battleDelay(320);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      if (statusOutcome.died) {
        await handleUnitDefeat(attacker, defenderTeam, ownTeam, sessionId);
        return;
      }
    }
    if (statusOutcome.incapacitated) {
      renderBattleUnits();
      playErrorSound(profile.volume);
      if (statusOutcome.stunned) {
        spawnThunderBoltFx(attacker.uid);
        spawnUnitFxOverlay(attacker.uid, 'thunder-burst');
      } else if (statusOutcome.heavyBurnStunned) {
        spawnUnitFxOverlay(attacker.uid, 'burn-burst');
      } else {
        spawnUnitFxOverlay(attacker.uid, 'ice-freeze');
      }
      const incMsg = statusOutcome.stunned
        ? 'スタン! 行動不能'
        : statusOutcome.heavyBurnStunned
          ? '大火傷! 行動不能'
          : '凍結! 行動不能';
      const incCls = statusOutcome.stunned
        ? 'battle-float-thunder'
        : statusOutcome.heavyBurnStunned
          ? 'battle-float-fire'
          : 'battle-float-ice';
      const incVariant = statusOutcome.stunned
        ? 'thunder'
        : statusOutcome.heavyBurnStunned
          ? 'great-burn'
          : 'ice';
      showUnitImpactAndPopup(attacker.uid, incMsg, incCls, true, incVariant);
      await battleDelay(340);
      return;
    }
  }

  attacker.turnCounter += 1;
  const baseId = getBaseBallId(attacker.ballId);
  const isAbilitySealed = false;

  // Hatsuhinode buff: heals 10% of own max HP every 10 turns
  if (attacker.hatsuhinodeBuff) {
    const hhHeal = tickHatsuhinodeBuffHeal(attacker);
    if (hhHeal.healed > 0) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'heal');
      showUnitImpactAndPopup(attacker.uid, `+${formatStat(hhHeal.healed)} (初日の出回復!)`, 'battle-float-heal', false);
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Elite Sponge Ball / Lil' Elite Sponge Ball (Boss): every 6 turns arms absorb barrier
  if (!isAbilitySealed && isEliteSpongeBall(baseId)) {
    const abCharge = advanceEliteSpongeAbsorbCharge(attacker);
    if (abCharge.activated) {
      renderBattleUnits();
      playOpenSound(profile.volume);
      showUnitImpactAndPopup(attacker.uid, '吸収バリア展開! (次ダメ吸収&25%回復)', 'battle-float-shield', false);
      await battleDelay(240);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Frost DJ Ball: every 2 turns while at the front, plays music to buff allies (ATK +5% up to +50%, maxHP +1.5% up to +30%)
  if (!isAbilitySealed && shouldTriggerFrostDjMusic(attacker)) {
    const djBuff = applyFrostDjTeamBuff(attacker, ownTeam);
    if (djBuff.applied) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'heal');
      showUnitImpactAndPopup(
        attacker.uid,
        `🎵 全体バフ 攻+${djBuff.atkPct}% / HP+${djBuff.hpPct}%`,
        'battle-float-heal',
        false
      );
      await battleDelay(280);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // DJ Ball (Legend): 5-turn frontline cycle (1T ally dmg x1.05 up to x1.25, 2T shockwave enemy atk 75% down to 50%, 3T next ally maxHP +3%, 4-5T rest)
  if (!isAbilitySealed && baseId === 'dj_ball') {
    const djRes = applyDjBallFrontTurnAbility(attacker, ownTeam, defenderTeam);
    if (djRes.kind === 'dmg_buff' && djRes.triggered) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'atk-buff');
      showUnitImpactAndPopup(attacker.uid, djRes.label, 'battle-float-crit', false);
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    } else if (djRes.kind === 'shockwave' && djRes.triggered) {
      renderBattleUnits();
      playAttackHitSound(profile.volume, true);
      const frontTarget = findFrontTarget(defenderTeam);
      if (frontTarget) {
        spawnUnitFxOverlay(frontTarget.uid, 'shockwave');
        showUnitImpactAndPopup(frontTarget.uid, djRes.label, 'battle-float-debuff', true);
      } else {
        showUnitImpactAndPopup(attacker.uid, djRes.label, 'battle-float-debuff', false);
      }
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    } else if (djRes.kind === 'hp_boost' && djRes.triggered && djRes.targetUid) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(djRes.targetUid, 'heal');
      showUnitImpactAndPopup(djRes.targetUid, djRes.label, 'battle-float-heal', false);
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    } else if (djRes.kind === 'rest') {
      showUnitImpactAndPopup(attacker.uid, djRes.label, 'battle-float-miss', false);
    }
  }

  // Honey Ball at 9 stacks can only act once every 2 turns
  if (baseId === 'honey_ball' && shouldSkipHoneyTurn(attacker)) {
    renderBattleUnits();
    showUnitImpactAndPopup(attacker.uid, '🍯 粘着! 行動休み', 'battle-float-debuff', false);
    await battleDelay(280);
    return;
  }

  // Confusion (from Admin Ramo death hijack): attacks itself once every 2 turns
  if ((Number(attacker.confusedTurns) || 0) > 0 && shouldTriggerConfusionSelfAttack(attacker)) {
    const selfDmgRaw = getEffectiveUnitAtk(attacker) || 1;
    const selfDmg = applyMoyomotoCubeRounding(roundStat(selfDmgRaw), attacker, attacker);
    const selfRes = applyDamageWithShield(attacker, selfDmg);
    renderBattleUnits();
    playAttackHitSound(profile.volume, false);
    showUnitImpactAndPopup(attacker.uid, `-${formatStat(selfRes.totalDamage)} (混乱自傷!)`, 'battle-float-glitch', true);
    await battleDelay(320);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    if (selfRes.died) {
      playKnockoutSound(profile.volume);
      await handleUnitDefeat(attacker, defenderTeam, ownTeam, sessionId);
    } else {
      const cookRes = checkAndTriggerLambMeatCook(attacker, ownTeam);
      if (cookRes.triggered) {
        renderBattleUnits();
        showUnitImpactAndPopup(attacker.uid, '焼かれて死亡! 味方HP+10%', 'battle-float-fire', true);
        for (const ally of cookRes.boostedAllies) {
          showUnitImpactAndPopup(ally.uid, `最大HP+${formatStat(ally.bonus)}!`, 'battle-float-heal', false);
        }
        await battleDelay(300);
        await handleUnitDefeat(attacker, defenderTeam, ownTeam, sessionId);
      }
    }
    return;
  }

  // Black Ore Ball: every 7 turns pulls out pickaxe and chips up to half (2 times max)
  if (!isAbilitySealed && shouldTriggerBlackOreChip(attacker)) {
    const chipRes = applyBlackOrePickaxeChip(attacker);
    if (chipRes.chipped) {
      attacker.svg = createBlackOreBallSvg(chipRes.chips);
      renderBattleUnits();
      playErrorSound(profile.volume);
      showUnitImpactAndPopup(
        attacker.uid,
        `⛏ 欠け(${chipRes.chips}/2)! HP/攻-25%`,
        'battle-float-dmg',
        true
      );
      await battleDelay(320);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Fire Ball: 12T -> burns all enemies for 2T. 5T -> burns front enemy for 2T.
  if (!isAbilitySealed && baseId === 'fire_ball') {
    if (shouldTriggerFireBallAll(attacker)) {
      const livingEnemies = defenderTeam.filter((u) => !u.dead);
      if (livingEnemies.length > 0) {
        for (const enemy of livingEnemies) {
          enemy.burnTurns = Math.max(Number(enemy.burnTurns) || 0, 2);
          spawnUnitFxOverlay(enemy.uid, 'burn-burst');
          showUnitImpactAndPopup(enemy.uid, '全体火傷 (2T)!', 'battle-float-fire', false, 'fire');
        }
        renderBattleUnits();
        playOpenSound(profile.volume);
        showUnitImpactAndPopup(attacker.uid, '劫火! 敵全体2T火傷!', 'battle-float-fire', false, 'fire');
        await battleDelay(320);
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      }
    } else if (shouldTriggerFireBallSingle(attacker)) {
      const target = findFrontTarget(defenderTeam);
      if (target && !target.dead) {
        target.burnTurns = Math.max(Number(target.burnTurns) || 0, 2);
        renderBattleUnits();
        playOpenSound(profile.volume);
        spawnUnitFxOverlay(target.uid, 'burn-burst');
        showUnitImpactAndPopup(attacker.uid, '紅蓮! 敵前衛2T火傷!', 'battle-float-fire', false, 'fire');
        showUnitImpactAndPopup(target.uid, '火傷 (2T)!', 'battle-float-fire', false, 'fire');
        await battleDelay(320);
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      }
    }
  }

  // Stone Ball: every 3rd turn enters "固まる" state (halves incoming damage, skips attack)
  if (!isAbilitySealed && baseId === 'stone_ball' && attacker.turnCounter % 3 === 0) {
    attacker.isHardened = true;
    renderBattleUnits();
    playHealSound(profile.volume);
    showUnitImpactAndPopup(attacker.uid, '固まる! (半減)', 'battle-float-shield', false);
    await battleDelay(320);
    if (doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) return;
  }

  // Blue Laser Ball: every 3rd turn charges laser without attacking (next attack deals 2.5x)
  if (!isAbilitySealed && baseId === 'laser_ball' && attacker.turnCounter % 3 === 0) {
    attacker.laserCharged = true;
    renderBattleUnits();
    playOpenSound(profile.volume);
    spawnUnitFxOverlay(attacker.uid, 'charge-flare', 'blue');
    showUnitImpactAndPopup(attacker.uid, 'レーザーチャージ!', 'battle-float-laser', false);
    await battleDelay(340);
    if (doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)) return;
  }

  // Red Laser Ball: debuff — can only attack once every 3 turns
  if (
    baseId === 'red_laser_ball' &&
    doesFrontAbilitySkipAttack(attacker.ballId, attacker.turnCounter)
  ) {
    const cycleStep = attacker.turnCounter % 3;
    renderBattleUnits();
    playOpenSound(profile.volume);
    spawnUnitFxOverlay(attacker.uid, 'charge-flare', 'red');
    showUnitImpactAndPopup(
      attacker.uid,
      `赤レーザー充填中 (${cycleStep}/3)`,
      'battle-float-red-laser',
      false
    );
    await battleDelay(340);
    return;
  }

  // Bandage Ball: every 4th turn heals self by 18% of max HP (max 8, rounded to 0.01) AND still attacks!
  if (!isAbilitySealed && baseId === 'bandage_ball' && attacker.turnCounter % 4 === 0) {
    const selfHeal = computeBandageSelfHeal(attacker.maxHp);
    const actualSelfHeal = applyHealToUnit(attacker, selfHeal);
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(attacker.uid, 'heal');
    showUnitImpactAndPopup(
      attacker.uid,
      actualSelfHeal > 0 ? `+${formatStat(actualSelfHeal)} (回復!)` : '自己回復 (満タン)',
      'battle-float-heal',
      false
    );
    await battleDelay(360);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }

  // Medic Ball (front): every 3rd turn heals self using 1 bandage (4 bandages total)
  if (!isAbilitySealed && baseId === 'medic_ball') {
    const medicRes = tryUseMedicHeal(attacker, attacker, { isFront: true });
    if (medicRes.triggered) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'heal');
      showUnitImpactAndPopup(
        attacker.uid,
        medicRes.healed > 0
          ? `+${formatStat(medicRes.healed)} 包帯(残${medicRes.remainingBandages})`
          : `包帯(残${medicRes.remainingBandages})`,
        'battle-float-heal',
        false
      );
      await battleDelay(340);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Shield Ball: every 3rd turn grants +5 permanent shield HP
  if (!isAbilitySealed && baseId === 'shield_ball') {
    const shieldRes = resolveShieldGainOnTurn(attacker);
    if (shieldRes.gained) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'shield-up');
      showUnitImpactAndPopup(attacker.uid, `+${formatStat(shieldRes.amount)} シールド!`, 'battle-float-shield', false);
      await battleDelay(320);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Snow Sponge Ball: every 5 turns freezes the enemy for 1 turn
  if (!isAbilitySealed && shouldTriggerSnowSpongeFreeze(attacker)) {
    const freezeTarget = findFrontTarget(defenderTeam);
    if (freezeTarget && !freezeTarget.dead) {
      applySnowSpongeFreeze(freezeTarget, 1);
      renderBattleUnits();
      playOpenSound(profile.volume);
      spawnUnitFxOverlay(freezeTarget.uid, 'ice-freeze');
      showUnitImpactAndPopup(freezeTarget.uid, '凍結 (1ターン)!', 'battle-float-ice', false);
      await battleDelay(320);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Mochi Ball: every 4 turns stretches & wraps enemy -> 1-turn stun (still attacks)
  if (!isAbilitySealed && shouldTriggerMochiWrap(attacker)) {
    const mochiTarget = findFrontTarget(defenderTeam);
    if (mochiTarget && !mochiTarget.dead) {
      applyMochiWrapStun(mochiTarget);
      renderBattleUnits();
      playOpenSound(profile.volume);
      showUnitImpactAndPopup(attacker.uid, '🍡 のび〜る餅包み!', 'battle-float-shield', false);
      showUnitImpactAndPopup(mochiTarget.uid, '行動不能 (1T)!', 'battle-float-stun', true);
      await battleDelay(280);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Kakizome Ball: every 4 turns writes calligraphy on enemy -> misses every 3rd attack
  if (!isAbilitySealed && shouldTriggerKakizome(attacker)) {
    const kakiTarget = findFrontTarget(defenderTeam);
    if (kakiTarget && !kakiTarget.dead) {
      applyKakizomeBlind(kakiTarget, attacker.uid);
      renderBattleUnits();
      playOpenSound(profile.volume);
      showUnitImpactAndPopup(attacker.uid, '🖌 書き初め!', 'battle-float-debuff', false);
      showUnitImpactAndPopup(kakiTarget.uid, '視界悪化 (3回に1回MISS)', 'battle-float-miss', true);
      await battleDelay(280);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Shrine Ball: every 3 turns grants team shield = atk * 1.5 (max 20)
  if (!isAbilitySealed && shouldTriggerShrineShield(attacker)) {
    const shRes = applyShrineTeamShield(attacker, ownTeam);
    if (shRes.triggered && shRes.updatedAllies.length > 0) {
      renderBattleUnits();
      playHealSound(profile.volume);
      showUnitImpactAndPopup(attacker.uid, `⛩ 神社加護! 全員盾+${formatStat(shRes.amount)}`, 'battle-float-shield', false);
      for (const allyUpd of shRes.updatedAllies) {
        spawnUnitFxOverlay(allyUpd.uid, 'shield-up');
        showUnitImpactAndPopup(allyUpd.uid, `+${formatStat(allyUpd.gained)} 盾`, 'battle-float-shield', false);
      }
      await battleDelay(280);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Osechi Ball: Tier 2 shield (+25% maxHP every 4T, cap 2x) / Tier 3 absorb heal (+15% maxHP every 7T)
  if (!isAbilitySealed && baseId === 'osechi_ball') {
    const midRes = tryApplyOsechiMiddleShield(attacker);
    if (midRes.triggered && midRes.gained > 0) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'shield-up');
      showUnitImpactAndPopup(attacker.uid, `二の重・防! 盾+${formatStat(midRes.gained)}`, 'battle-float-shield', false);
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
    const botHealRes = tryTriggerOsechiBottomAbsorbHeal(attacker);
    if (botHealRes.triggered && botHealRes.healed > 0) {
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'heal');
      showUnitImpactAndPopup(attacker.uid, `三の重・吸収! +${formatStat(botHealRes.healed)} HP`, 'battle-float-heal', false);
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Axe Ball: every 4th turn grants 1.75x damage buff for 2 turns
  if (!isAbilitySealed && baseId === 'axe_ball') {
    const axeRes = resolveAxeBuffOnTurn(attacker);
    if (axeRes.applied) {
      renderBattleUnits();
      playOpenSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'atk-buff');
      showUnitImpactAndPopup(
        attacker.uid,
        `攻×${formatStat(axeRes.multiplier)} バフ(${axeRes.turns}T)!`,
        'battle-float-crit',
        false
      );
      await battleDelay(320);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Tree Ball: Turn 1 plants seed -> Turn 2 grows to cotyledon -> Turn 3 blooms into a Flower (HP 10, ATK 1, no ability)
  if (!isAbilitySealed && baseId === 'tree_ball' && !attacker.flowerSpawned) {
    const growth = advanceTreeBallGrowth(attacker);
    if (growth.changed) {
      if (growth.shouldSpawnFlower) {
        const flowerUnit = createFlowerUnit(attacker);
        const unitIdx = ownTeam.indexOf(attacker);
        ownTeam.splice(unitIdx >= 0 ? unitIdx + 1 : ownTeam.length, 0, flowerUnit);
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(flowerUnit.uid, 'heal');
        showUnitImpactAndPopup(attacker.uid, '立派な花に成長!', 'battle-float-heal', false);
        showUnitImpactAndPopup(flowerUnit.uid, '花 +1体! (HP10/攻1)', 'battle-float-heal', false);
        await battleDelay(340);
      } else {
        renderBattleUnits();
        playOpenSound(profile.volume);
        showUnitImpactAndPopup(
          attacker.uid,
          growth.stage === 'seed' ? '種を植えた!' : '子葉が出た!',
          'battle-float-heal',
          false
        );
        await battleDelay(280);
      }
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Titan Tree Ball: every 8 turns spawns a Flower Field (max 2 times per battle)
  if (!isAbilitySealed && baseId === 'titan_tree_ball') {
    const fieldRes = advanceTitanTreeFlowerField(attacker);
    if (fieldRes.changed && !fieldRes.exhausted) {
      if (fieldRes.shouldSpawnFlowerField) {
        const fieldUnit = createFlowerFieldUnit(attacker);
        const unitIdx = ownTeam.indexOf(attacker);
        ownTeam.splice(unitIdx >= 0 ? unitIdx + 1 : ownTeam.length, 0, fieldUnit);
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(fieldUnit.uid, 'heal');
        showUnitImpactAndPopup(attacker.uid, `花畑が完成! (${fieldRes.count}/${fieldRes.maxCount})`, 'battle-float-heal', false);
        showUnitImpactAndPopup(
          fieldUnit.uid,
          `花畑 +1! (HP${formatStat(fieldUnit.maxHp)}/攻${formatStat(fieldUnit.atk)})`,
          'battle-float-heal',
          false
        );
        await battleDelay(340);
      } else {
        renderBattleUnits();
        showUnitImpactAndPopup(
          attacker.uid,
          `花畑作成中 (${fieldRes.charge}/${fieldRes.maxCharge})`,
          'battle-float-heal',
          false
        );
        await battleDelay(220);
      }
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Iron Ball: every 3rd turn fires 8 radial spikes (each spike ATK = ATK / 3)
  if (!isAbilitySealed && shouldTriggerIronSpikes(attacker)) {
    const spikeRes = computeIronSpikeStrikes(
      attacker,
      defenderTeam,
      isPlayerAttacker ? typingMultiplier : 1
    );
    if (spikeRes.triggered) {
      spawnIronSpikesFx(attacker.uid, spikeRes.targetHits);
      await battleDelay(230);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

      for (const hit of spikeRes.targetHits) {
        if (hit.target?.isPresentStack && !hit.died && hit.target.presentQueue?.length > 0) {
          hit.target.svg = getPresentBoxSvg(hit.target.presentQueue[0]);
        }
      }
      const anyDied = spikeRes.targetHits.some((h) => h.died);
      if (anyDied) {
        playKnockoutSound(profile.volume);
      } else {
        playAttackHitSound(profile.volume, true);
      }
      renderBattleUnits();
      showUnitImpactAndPopup(attacker.uid, '鉄スパイク8方向!', 'battle-float-crit', false);
      for (const hit of spikeRes.targetHits) {
        const suffix = hit.wasHalved ? ' (半減)' : '';
        showUnitImpactAndPopup(
          hit.targetUid,
          `-${formatStat(hit.damage)} (鉄棘×${hit.hitCount})${suffix}`,
          'battle-float-crit',
          true
        );
      }
      for (const hit of spikeRes.targetHits) {
        if (hit.died) {
          if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
          await handleUnitDefeat(hit.target, ownTeam, defenderTeam, sessionId);
        }
        await triggerElfSharedDamageIfNeeded(hit.target, hit.damage, defenderTeam, ownTeam, sessionId);
      }
      await battleDelay(240);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Present Elf Ball: every 3 turns gives a random present gift
  if (!isAbilitySealed && shouldTriggerPresentBox(attacker)) {
    const giftRes = resolvePresentBoxGift(attacker, ownTeam, { isPlayerAttacker });
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(attacker.uid, 'heal');
    showUnitImpactAndPopup(attacker.uid, giftRes.label || 'プレゼント箱!', 'battle-float-heal', false);
    await battleDelay(280);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }

  // Christmas Tree Ball: every 2 turns spawns/stacks a random colored Present chunk behind itself
  if (!isAbilitySealed && shouldTriggerChristmasTreePresent(attacker)) {
    const color = pickRandomPresentColor();
    const spawnRes = addOrStackPresentBehindTree(attacker, ownTeam, color);
    if (spawnRes.stackUnit) {
      spawnRes.stackUnit.svg = getPresentBoxSvg(spawnRes.stackUnit.presentQueue?.[0] || color);
      const colorJa = color === 'red' ? '赤' : color === 'blue' ? '青' : '黄';
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(spawnRes.stackUnit.uid, 'heal');
      showUnitImpactAndPopup(
        attacker.uid,
        spawnRes.stacked ? `プレゼント塊+${colorJa}!` : `🎁プレゼント塊(${colorJa})出現!`,
        'battle-float-heal',
        false
      );
      await battleDelay(300);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }

  // Elf Camp Ball (main body, ATK 0): when at the front with no living elf, counts up and spawns an elf every 4 turns
  if (baseId === 'elf_camp_ball') {
    attacker.benchTurnCounter = (Number(attacker.benchTurnCounter) || 0) + 1;
    if (shouldTriggerElfCampSpawn(attacker)) {
      const spawnRes = spawnOrStackElfForCamp(attacker, ownTeam);
      if (spawnRes.elfUnit) {
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(spawnRes.elfUnit.uid, 'heal');
        showUnitImpactAndPopup(
          attacker.uid,
          spawnRes.stacked ? `エルフ合体 ×${spawnRes.stackCount}!` : 'エルフ召喚!',
          'battle-float-heal',
          false
        );
        await battleDelay(280);
        return;
      }
    }
    const rem = ELF_CAMP_SPAWN_INTERVAL - ((Number(attacker.benchTurnCounter) || 0) % ELF_CAMP_SPAWN_INTERVAL);
    renderBattleUnits();
    showUnitImpactAndPopup(attacker.uid, `召喚準備 (あと${rem}T)`, 'battle-float-heal', false);
    await battleDelay(220);
    return;
  }

  // Elf Minion: every 3rd turn pulls out a present and heals 10% of its own max HP
  if (shouldTriggerElfPresentHeal(attacker)) {
    const healRes = applyElfPresentHeal(attacker);
    renderBattleUnits();
    playHealSound(profile.volume);
    spawnUnitFxOverlay(attacker.uid, 'heal');
    showUnitImpactAndPopup(
      attacker.uid,
      healRes.healed > 0 ? `🎁 +${formatStat(healRes.healed)} (10%回復!)` : '🎁 プレゼント回復 (満タン)',
      'battle-float-heal',
      false
    );
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }

  // Present Stack chunk: front color skill activates on turn interval
  if (attacker.isPresentStack) {
    attacker.presentFrontTurnCounter = (Number(attacker.presentFrontTurnCounter) || 0) + 1;
    const presentSkill = shouldTriggerPresentColorSkill(attacker);
    if (presentSkill.triggered) {
      const skillTarget = findFrontTarget(defenderTeam);
      if (skillTarget && !skillTarget.dead) {
        applyPresentColorSkillToTarget(presentSkill, skillTarget);
        renderBattleUnits();
        playOpenSound(profile.volume);
        if (presentSkill.effect === 'burn') {
          spawnUnitFxOverlay(skillTarget.uid, 'burn-burst');
        } else if (presentSkill.effect === 'freeze') {
          spawnUnitFxOverlay(skillTarget.uid, 'ice-freeze');
        } else if (presentSkill.effect === 'stun') {
          spawnThunderBoltFx(skillTarget.uid);
          spawnUnitFxOverlay(skillTarget.uid, 'thunder-burst');
        }
        showUnitImpactAndPopup(
          skillTarget.uid,
          presentSkill.label,
          presentSkill.effect === 'burn'
            ? 'battle-float-fire'
            : presentSkill.effect === 'freeze'
              ? 'battle-float-ice'
              : 'battle-float-thunder',
          false
        );
        await battleDelay(280);
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      }
    }
  }

  const initialDefender = findFrontTarget(defenderTeam);
  if (!initialDefender) return;

  // Blizzard Ball: Charge mode adds +1 charge and skips normal attack
  if (
    !isAbilitySealed &&
    baseId === 'blizzard_ball' &&
    isPlayerAttacker &&
    actionMode === 'charge' &&
    (Number(attacker.blizzardCharge) || 0) < BLIZZARD_CHARGE_MAX
  ) {
    attacker.blizzardCharge = Math.min(BLIZZARD_CHARGE_MAX, (Number(attacker.blizzardCharge) || 0) + 1);
    renderBattleUnits();
    renderBattleHudStrip();
    playOpenSound(profile.volume);
    spawnUnitFxOverlay(attacker.uid, 'charge-flare', 'blue');
    showUnitImpactAndPopup(
      attacker.uid,
      attacker.blizzardCharge >= BLIZZARD_CHARGE_MAX
        ? `ふぶき準備OK! (${attacker.blizzardCharge}/${BLIZZARD_CHARGE_MAX})`
        : `チャージ ${attacker.blizzardCharge}/${BLIZZARD_CHARGE_MAX}`,
      'battle-float-ice',
      false
    );
    await battleDelay(320);
    return;
  }

  // Grass Ball + Upgraded Titan Present Ball miss debuff check
  let missedAttack = false;
  if (attacker.missDebuffTurns > 0) {
    attacker.missDebuffTurns -= 1;
    if (Math.random() < 0.5) missedAttack = true;
  }
  if (!missedAttack && (Number(attacker.titanMissChancePct) || 0) > 0) {
    if (Math.random() < Math.min(1, Number(attacker.titanMissChancePct) / 100)) {
      missedAttack = true;
    }
  }
  let kakizomeMissed = false;
  if (!missedAttack && attacker.kakizomeBlindByUid) {
    const kakiChk = consumeKakizomeBlindCheck(attacker);
    if (kakiChk.missed) {
      missedAttack = true;
      kakizomeMissed = true;
    }
  }
  if (missedAttack) {
    if (attacker.atkDebuffTurns > 0) {
      attacker.atkDebuffTurns -= 1;
      if (attacker.atkDebuffTurns === 0) attacker.atkMultiplier = 1;
    }
    if ((attacker.atkBuffTurns || 0) > 0) {
      attacker.atkBuffTurns -= 1;
      if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
    }
    if ((attacker.fanbotDjBoostTurns || 0) > 0) {
      attacker.fanbotDjBoostTurns -= 1;
    }
    consumePresentAtkBuff(attacker);
    const attEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${attacker.uid}"]`);
    if (attEl) {
      attEl.classList.add(isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right');
    }
    await battleDelay(180);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    renderBattleUnits();
    playErrorSound(profile.volume);
    showUnitImpactAndPopup(initialDefender.uid, kakizomeMissed ? '書き初めMISS!' : 'MISS!', 'battle-float-miss', false);
    return;
  }

  const titanAtkDebuffMult = Math.max(0.5, 1 - Math.min(0.5, Number(attacker.titanAtkDebuffPct) || 0));

  // Blizzard Ball: when charge >= 4, next completed word triggers 2-target AoE "ふぶき" and resets charge to 0
  if (!isAbilitySealed && baseId === 'blizzard_ball' && (Number(attacker.blizzardCharge) || 0) >= BLIZZARD_CHARGE_MAX) {
    attacker.blizzardCharge = 0;
    if (isPlayerAttacker && battleState) {
      battleState.blizzardActionMode = 'attack';
    }
    attacker.attacksMade += 1;
    const eatenMult = (attacker.eatenTurns || 0) > 0 ? 0.5 : 1;
    const hadAtkDebuff = attacker.atkDebuffTurns > 0;
    const turnAtkDebuffMult = hadAtkDebuff ? attacker.atkMultiplier : 1;
    const hadAtkBuff = (attacker.atkBuffTurns || 0) > 0;
    const turnAtkBuffMult = hadAtkBuff ? Number(attacker.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER : 1;
    const hadPresentAtkBuff = Boolean(attacker.presentAtkBuff);
    const turnPresentAtkMult = hadPresentAtkBuff ? PRESENT_ATK_BUFF_MULTIPLIER : 1;
    const turnFanbotAtkMult =
      Math.max(1, Number(attacker.fanbotAtkMult) || 1) *
      ((Number(attacker.fanbotDjBoostTurns) || 0) > 0 ? FANBOT_DJ_BOOST_MULT : 1);

    if (hadAtkDebuff) {
      attacker.atkDebuffTurns -= 1;
      if (attacker.atkDebuffTurns === 0) attacker.atkMultiplier = 1;
    }
    if (hadAtkBuff) {
      attacker.atkBuffTurns -= 1;
      if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
    }
    if ((attacker.fanbotDjBoostTurns || 0) > 0) {
      attacker.fanbotDjBoostTurns -= 1;
    }
    if (hadPresentAtkBuff) {
      consumePresentAtkBuff(attacker);
    }

    const stormTargets = findFrontTwoTargets(defenderTeam);
    const attEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${attacker.uid}"]`);
    if (attEl) {
      attEl.classList.add(isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right');
    }
    for (const t of stormTargets) {
      spawnProjectileFx(isPlayerAttacker, 'ice', attacker.uid, t.uid);
    }
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

    const stormOutcomes = [];
    const defeatedTargets = [];
    for (let tIdx = 0; tIdx < stormTargets.length; tIdx += 1) {
      const target = stormTargets[tIdx];
      let dmg =
        attacker.atk *
        (isPlayerAttacker ? typingMultiplier : 1) *
        eatenMult *
        titanAtkDebuffMult *
        turnAtkDebuffMult *
        turnAtkBuffMult *
        turnPresentAtkMult *
        turnFanbotAtkMult *
        BLIZZARD_AOE_MULTIPLIER *
        getEffectiveIncomingDamageMultiplier(target);
      let wasHalved = false;
      if (target.isHardened) {
        dmg *= 0.5;
        wasHalved = true;
      }
      dmg = roundStat(dmg);
      resolveParryOnDefender(target, dmg, { isPhysical: false, isPiercing: false });
      const hitRes = applyDamageWithDefenseChecks(target, dmg);
      if (target.isPresentStack && !hitRes.died && target.presentQueue?.length > 0) {
        target.svg = getPresentBoxSvg(target.presentQueue[0]);
      }
      let freezeApplied = false;
      if (tIdx === 0 && !hitRes.died) {
        target.frostFreezeTurns = Math.max(Number(target.frostFreezeTurns) || 0, BLIZZARD_FREEZE_TURNS);
        freezeApplied = true;
      }
      if (hitRes.died) defeatedTargets.push(target);
      stormOutcomes.push({ target, hitRes, wasHalved, freezeApplied });
    }

    playAttackHitSound(profile.volume, true);
    if (defeatedTargets.length > 0) {
      playKnockoutSound(profile.volume);
    }
    renderBattleUnits();
    renderBattleHudStrip();
    showUnitImpactAndPopup(attacker.uid, '❄️ ふぶき発動!', 'battle-float-ice', false);
    for (const { target, hitRes, wasHalved, freezeApplied } of stormOutcomes) {
      showUnitImpactAndPopup(
        target.uid,
        `-${formatStat(hitRes.totalDamage)} (ふぶき!)${wasHalved ? ' (半減)' : ''}`,
        'battle-float-ice',
        true,
        'blizzard-storm'
      );
      if (freezeApplied && !target.dead) {
        spawnUnitFxOverlay(target.uid, 'ice-freeze');
        showUnitImpactAndPopup(target.uid, `凍結 (${BLIZZARD_FREEZE_TURNS}ターン)!`, 'battle-float-ice', false);
      }
    }
    for (const deadTarget of defeatedTargets) {
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      await handleUnitDefeat(deadTarget, ownTeam, defenderTeam, sessionId);
    }
    for (const { target, hitRes } of stormOutcomes) {
      await triggerElfSharedDamageIfNeeded(target, hitRes.totalDamage, defenderTeam, ownTeam, sessionId);
    }
    await battleDelay(240);
    return;
  }

  // Upgraded Banhammer Titan Admin Ball: First attack is AoE (hits all living opponents); Lv.50 hits twice
  if (!isAbilitySealed && shouldTriggerFirstAttackAoe(attacker)) {
    attacker.usedFirstAoeAttack = true;
    attacker.attacksMade += 1;
    const eatenMult = (attacker.eatenTurns || 0) > 0 ? 0.5 : 1;
    const hadAtkDebuff = attacker.atkDebuffTurns > 0;
    const turnAtkDebuffMult = hadAtkDebuff ? attacker.atkMultiplier : 1;
    const hadAtkBuff = (attacker.atkBuffTurns || 0) > 0;
    const turnAtkBuffMult = hadAtkBuff ? Number(attacker.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER : 1;
    const hadPresentAtkBuff = Boolean(attacker.presentAtkBuff);
    const turnPresentAtkMult = hadPresentAtkBuff ? PRESENT_ATK_BUFF_MULTIPLIER : 1;
    const turnFanbotAtkMult =
      Math.max(1, Number(attacker.fanbotAtkMult) || 1) *
      ((Number(attacker.fanbotDjBoostTurns) || 0) > 0 ? FANBOT_DJ_BOOST_MULT : 1);

    if (hadAtkDebuff) {
      attacker.atkDebuffTurns -= 1;
      if (attacker.atkDebuffTurns === 0) attacker.atkMultiplier = 1;
    }
    if (hadAtkBuff) {
      attacker.atkBuffTurns -= 1;
      if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
    }
    if ((attacker.fanbotDjBoostTurns || 0) > 0) {
      attacker.fanbotDjBoostTurns -= 1;
    }
    if (hadPresentAtkBuff) {
      consumePresentAtkBuff(attacker);
    }

    const firstAoeFxSpec = getAttackFxSpec({ ballId: attacker.ballId, isBanhammerAoe: true });
    const multiHitCount = getAttackMultiHitCount(attacker);
    const rawAtk = decodeInfinityToken(attacker.atk, 0);

    for (let shotIndex = 0; shotIndex < multiHitCount; shotIndex += 1) {
      if (attacker.dead) break;
      const targets = defenderTeam.filter((u) => u && !u.dead);
      if (targets.length === 0) break;

      const attackerEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${attacker.uid}"]`);
      if (attackerEl) {
        attackerEl.classList.add(isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right');
      }
      for (const target of targets) {
        spawnProjectileFx(isPlayerAttacker, 'banhammer', attacker.uid, target.uid);
        spawnThunderBoltFx(target.uid);
      }
      await battleDelay(firstAoeFxSpec.castDelayMs || 230);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

      const hitOutcomes = [];
      let anyKilled = false;
      for (const target of targets) {
        const rawDmg =
          rawAtk === Infinity
            ? Infinity
            : rawAtk *
              (isPlayerAttacker ? typingMultiplier : 1) *
              eatenMult *
              titanAtkDebuffMult *
              turnAtkDebuffMult *
              turnAtkBuffMult *
              turnPresentAtkMult *
              turnFanbotAtkMult *
              getEffectiveIncomingDamageMultiplier(target);
        let dmg = rawDmg;
        let wasHalved = false;
        if (target.isHardened && dmg !== Infinity) {
          dmg *= 0.5;
          wasHalved = true;
        }
        dmg = roundStat(dmg);
        const parryResult = resolveParryOnDefender(target, dmg, {
          isPhysical: attacker.isPhysical !== false,
          isPiercing: Boolean(attacker.piercing),
        });
        if (parryResult.parried) {
          const reflectedDmg = decodeInfinityToken(parryResult.reflectedDamage, 0);
          const reflectRes = reflectedDmg > 0 ? applyDamageWithDefenseChecks(attacker, reflectedDmg) : { totalDamage: 0, died: false };
          hitOutcomes.push({ target, parried: true, reflectRes });
          continue;
        }
        const hitRes = applyDamageWithDefenseChecks(target, dmg);
        if (target.isPresentStack && !hitRes.died && target.presentQueue?.length > 0) {
          target.svg = getPresentBoxSvg(target.presentQueue[0]);
        }
        if (hitRes.died) anyKilled = true;
        hitOutcomes.push({ target, parried: false, hitRes, wasHalved });
      }

      playAttackHitSound(profile.volume, true);
      if (anyKilled || attacker.dead) playKnockoutSound(profile.volume);
      renderBattleUnits();

      if (shotIndex === 0) {
        showUnitImpactAndPopup(attacker.uid, '💥 バンハンマー全体制裁!', 'battle-float-crit', false);
      } else {
        showUnitImpactAndPopup(attacker.uid, `⚡ 2連撃目 (${shotIndex + 1}/${multiHitCount})!`, 'battle-float-crit', false);
      }
      const defeatedTargets = [];
      for (const item of hitOutcomes) {
        if (item.parried) {
          spawnUnitFxOverlay(item.target.uid, 'parry-slash');
          if (item.reflectRes.totalDamage > 0) {
            spawnProjectileFx(!isPlayerAttacker, 'parry', item.target.uid, attacker.uid);
            showUnitImpactAndPopup(
              attacker.uid,
              `-${formatStat(item.reflectRes.totalDamage)} (パリィ返し!)`,
              'battle-float-dmg',
              true,
              'parry'
            );
          } else {
            showUnitImpactAndPopup(item.target.uid, '🛡 パリィ無効!', 'battle-float-parry', false);
          }
        } else {
          showUnitImpactAndPopup(
            item.target.uid,
            `-${formatStat(item.hitRes.totalDamage)} (初回全体!)${item.wasHalved ? ' (半減)' : ''}`,
            'battle-float-crit',
            true,
            firstAoeFxSpec.burstVariant || 'banhammer'
          );
          if (item.hitRes.died) {
            defeatedTargets.push(item.target);
          }
          await triggerElfSharedDamageIfNeeded(item.target, item.hitRes.totalDamage, defenderTeam, ownTeam, sessionId);
        }
      }
      if (attacker.dead) {
        await handleUnitDefeat(attacker, defenderTeam, ownTeam, sessionId);
        break;
      }
      for (const deadTarget of defeatedTargets) {
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
        await handleUnitDefeat(deadTarget, ownTeam, defenderTeam, sessionId);
      }
      await battleDelay(220);
    }
    return;
  }

  // Hatsuhinode Ball: every 5 turns plays mountain sunrise cutscene & hits ALL enemies (150% / 80% / 50% / 25%...)
  if (!isAbilitySealed && shouldTriggerHatsuhinodeSunrise(attacker)) {
    const targets = defenderTeam.filter((u) => u && !u.dead);
    if (targets.length > 0) {
      await playHatsuhinodeCutscene(attacker, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

      const baseHhAtk = decodeInfinityToken(attacker.atk, 0);
      const hhTurnFanbotMult =
        Math.max(1, Number(attacker.fanbotAtkMult) || 1) *
        ((Number(attacker.fanbotDjBoostTurns) || 0) > 0 ? FANBOT_DJ_BOOST_MULT : 1);
      const hhDefeated = [];
      for (let i = 0; i < targets.length; i += 1) {
        const target = targets[i];
        if (!target || target.dead) continue;
        const aoeMult = getHatsuhinodeAoeMult(i);
        let dmg =
          baseHhAtk === Infinity
            ? Infinity
            : baseHhAtk *
              aoeMult *
              (isPlayerAttacker ? typingMultiplier : 1) *
              titanAtkDebuffMult *
              hhTurnFanbotMult *
              getEffectiveIncomingDamageMultiplier(target);
        if (target.isHardened && dmg !== Infinity) dmg *= 0.5;
        dmg = applyMoyomotoCubeRounding(roundStat(dmg), attacker, target);
        const hitRes = applyDamageWithShield(target, dmg);
        if (!hitRes.died) {
          target.burnTurns = Math.max(Number(target.burnTurns) || 0, HATSUHINODE_BURN_TURNS);
        }
        spawnUnitFxOverlay(target.uid, 'burn-burst');
        showUnitImpactAndPopup(
          target.uid,
          `-${formatStat(hitRes.totalDamage)} (初日の出 ${Math.round(aoeMult * 100)}%)`,
          'battle-float-fire',
          true,
          'fire'
        );
        if (hitRes.died) hhDefeated.push(target);
      }
      playAttackHitSound(profile.volume, true);
      if (hhDefeated.length > 0) playKnockoutSound(profile.volume);
      renderBattleUnits();
      for (const deadTarget of hhDefeated) {
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
        await handleUnitDefeat(deadTarget, ownTeam, defenderTeam, sessionId);
      }
      await battleDelay(260);
      return;
    }
  }

  // Otoshidama Ball: each attack raises coin reward multiplier by +0.1x (max 3.0x), even at ATK 0
  if (baseId === 'otoshidama_ball') {
    const otRes = incrementOtoshidamaCoinMult(battleState);
    renderBattleUnits();
    playOpenSound(profile.volume);
    showUnitImpactAndPopup(
      attacker.uid,
      otRes.increased ? `🧧 お年玉倍率 ×${otRes.mult.toFixed(1)}!` : `🧧 倍率MAX ×${otRes.mult.toFixed(1)}`,
      'battle-float-crit',
      false
    );
    await battleDelay(240);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    if (decodeInfinityToken(attacker.atk, 0) <= 0) {
      attacker.attacksMade += 1;
      return;
    }
  }

  const willCastMagicianSpell = !isAbilitySealed && shouldTriggerMagicianSpell(attacker);
  let chosenSpell = null;
  if (willCastMagicianSpell) {
    const spellKey = getNextMagicianSpell(attacker);
    chosenSpell = MAGICIAN_SPELLS[spellKey || 'fire'] || MAGICIAN_SPELLS.fire;
    spawnUnitFxOverlay(attacker.uid, 'magic-circle', chosenSpell.id);
    const spellPopupCls =
      chosenSpell.id === 'fire'
        ? 'battle-float-fire'
        : chosenSpell.id === 'ice'
          ? 'battle-float-ice'
          : 'battle-float-thunder';
    showUnitImpactAndPopup(attacker.uid, `魔法: ${chosenSpell.label}!`, spellPopupCls, false);
    await battleDelay(250);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }

  const willTitanEat = !isAbilitySealed && shouldTriggerTitanEat(attacker);
  const isIcicleAttack = !isAbilitySealed && shouldTriggerIcicleAttack(attacker);
  const isTitanPresentBox = !isAbilitySealed && shouldTriggerTitanPresentDebuff(attacker);
  attacker.attacksMade += 1;
  const eatenMult = (attacker.eatenTurns || 0) > 0 ? 0.5 : 1;
  const hadAtkDebuff = attacker.atkDebuffTurns > 0;
  const turnAtkDebuffMult = hadAtkDebuff ? attacker.atkMultiplier : 1;
  const hadAtkBuff = (attacker.atkBuffTurns || 0) > 0;
  const turnAtkBuffMult = hadAtkBuff ? Number(attacker.atkBuffMultiplier) || AXE_BUFF_MULTIPLIER : 1;
  const hadPresentAtkBuff = Boolean(attacker.presentAtkBuff);
  const turnPresentAtkMult = hadPresentAtkBuff ? PRESENT_ATK_BUFF_MULTIPLIER : 1;
  const turnFanbotAtkMult =
    Math.max(1, Number(attacker.fanbotAtkMult) || 1) *
    ((Number(attacker.fanbotDjBoostTurns) || 0) > 0 ? FANBOT_DJ_BOOST_MULT : 1);

  let isLaserShot = false;
  if (!isAbilitySealed && baseId === 'laser_ball' && attacker.laserCharged) {
    attacker.laserCharged = false;
    isLaserShot = true;
  }
  const turnShotInfo = isAbilitySealed
    ? { shotCount: getAttackMultiHitCount(attacker), dmgMult: 1, mode: 'normal' }
    : getTurnShotCountAndMult(attacker);
  const isDragonGlider = !isAbilitySealed && shouldTriggerDragonGlider(attacker);
  const isGlitchAttack = !isAbilitySealed && shouldTriggerGlitchAttack(attacker);
  const isAdminRamoHacker = !isAbilitySealed && shouldTriggerAdminRamoHackerTool(attacker);

  const laserMult = isLaserShot ? 2.5 : 1;
  const dragonGliderMult = isDragonGlider ? DRAGON_GLIDER_DMG_MULT : 1;
  const turnShotMult = turnShotInfo.dmgMult ?? 1;
  const isRedLaserShot = baseId === 'red_laser_ball';
  const isYellowLaserShot = baseId === 'yellow_laser_ball';
  const isYellowThunderLaser = !isAbilitySealed && shouldTriggerYellowLaserStun(attacker);
  const isFrostShot = baseId === 'frost_ball';
  const isAssaultRifle = baseId === 'present_elf_ball' || attacker.weaponType === 'assault_rifle';

  let isRubberCrit = false;
  if (!isAbilitySealed && baseId === 'rubber_ball' && attacker.attacksMade % 2 === 0) {
    isRubberCrit = true;
  }
  const rubberMult = isRubberCrit ? 1.5 : 1;
  let upgradedTitanRubberMult = 1;
  if (!isAbilitySealed && baseId === 'upgraded_titan_rubber_ball') {
    const tRubberRes = getUpgradedTitanRubberAtkMult(attacker);
    upgradedTitanRubberMult = tRubberRes.mult;
    if (tRubberRes.isBurstTurn || tRubberRes.isLowHp) {
      const tag =
        tRubberRes.isBurstTurn && tRubberRes.isLowHp
          ? `強撃×${upgradedTitanRubberMult}!`
          : tRubberRes.isBurstTurn
            ? '弾力強撃×1.5!'
            : 'ピンチ強化×1.25!';
      showUnitImpactAndPopup(attacker.uid, tag, 'battle-float-crit', false);
    }
  }
  let upgradedTitanPlasticMult = 1;
  if (!isAbilitySealed && baseId === 'upgraded_titan_plastic_ball') {
    const form = rollUpgradedTitanPlasticForm(attacker);
    if (form) {
      attacker.plasticTransformForm = form.form;
      upgradedTitanPlasticMult = form.atkMult || 1;
      if (form.healPct > 0) {
        const healAmt = roundStat(decodeInfinityToken(attacker.maxHp, 0) * form.healPct);
        const actual = applyHealToUnit(attacker, healAmt);
        showUnitImpactAndPopup(
          attacker.uid,
          `変形:${form.label}! ${actual > 0 ? `+${formatStat(actual)}` : ''}`,
          'battle-float-heal',
          false
        );
      } else if (form.boxDamageCut) {
        attacker.plasticBoxTurns = 1;
        showUnitImpactAndPopup(attacker.uid, `変形:${form.label}! 被ダメ75%減`, 'battle-float-shield', false);
      } else {
        showUnitImpactAndPopup(attacker.uid, `変形:${form.label}! 攻×${upgradedTitanPlasticMult}`, 'battle-float-crit', false);
      }
      renderBattleUnits();
    }
  }
  const spellMult = chosenSpell ? chosenSpell.atkMultiplier : 1;
  const isSuperJump = !isAbilitySealed && baseId === 'super_ball' && attacker.attacksMade % 3 === 0;
  const isBushAttack = !isAbilitySealed && baseId === 'grass_ball' && attacker.turnCounter % 4 === 0;

  if (hadAtkDebuff) {
    attacker.atkDebuffTurns -= 1;
    if (attacker.atkDebuffTurns === 0) {
      attacker.atkMultiplier = 1;
    }
  }
  if (hadAtkBuff) {
    attacker.atkBuffTurns -= 1;
    if (attacker.atkBuffTurns === 0) {
      attacker.atkBuffMultiplier = 1;
    }
  }
  if ((attacker.fanbotDjBoostTurns || 0) > 0) {
    attacker.fanbotDjBoostTurns -= 1;
  }
  if (hadPresentAtkBuff) {
    consumePresentAtkBuff(attacker);
  }

  if (isDragonGlider) {
    await playDragonGliderCutscene(attacker, sessionId);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  }

  const fxSpec = getAttackFxSpec({
    ballId: attacker.ballId,
    isLaserShot,
    isRedLaserShot,
    isYellowLaserShot,
    isYellowThunderLaser,
    isDragonGlider,
    isFrostShot,
    isIcicleAttack,
    isTitanPresentBox,
    chosenSpell,
    isSuperJump,
    isTitanEat: willTitanEat,
  });

  const attackIsPhysical = chosenSpell ? false : attacker.isPhysical !== false;
  const effectivePiercing = Boolean(attacker.piercing);
  const multiHitCount = turnShotInfo.shotCount;
  // Osechi Ball: tier-dependent base ATK, Top burst (2x + self 15% maxHP), Bottom Wa burst (2.5x + heal 25% maxHP once)
  let osechiTopBurst = false;
  let osechiMult = 1;
  if (!isAbilitySealed && baseId === 'osechi_ball') {
    const waRes = tryTriggerOsechiBottomWaBurst(attacker);
    if (waRes.triggered) {
      osechiMult = waRes.atkMult;
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(attacker.uid, 'heal');
      showUnitImpactAndPopup(
        attacker.uid,
        `「和」!! 攻×${OSECHI_BOT_WA_ATK_MULT} / +${formatStat(waRes.healed)} HP`,
        'battle-float-crit',
        false
      );
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    } else if (shouldTriggerOsechiTopBurst(attacker)) {
      osechiTopBurst = true;
      osechiMult = OSECHI_TOP_ATK_MULT;
      showUnitImpactAndPopup(attacker.uid, `一の重・具材強撃×${OSECHI_TOP_ATK_MULT}!`, 'battle-float-crit', false);
    }
  }

  const baseAtkVal =
    baseId === 'osechi_ball'
      ? getOsechiEffectiveAtk(attacker)
      : decodeInfinityToken(attacker.atk, 0);

  for (let shotIndex = 0; shotIndex < multiHitCount; shotIndex += 1) {
    if (attacker.dead) break;
    const t = findFrontTarget(defenderTeam);
    const shotTargets = t ? [t] : [];
    if (shotTargets.length === 0) break;
    const primaryTarget = shotTargets[0];

    if (fxSpec.kind === 'titan_eat') {
      await playTitanDrillEatFx(attacker.uid, primaryTarget.uid, isPlayerAttacker, sessionId);
    } else {
      const attackerEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${attacker.uid}"]`);
      if (attackerEl) {
        if (fxSpec.kind === 'laser_beam') {
          attackerEl.classList.add(
            isPlayerAttacker ? 'battle-unit-laser-recoil-left' : 'battle-unit-laser-recoil-right'
          );
        } else if (isSuperJump) {
          attackerEl.classList.add(
            isPlayerAttacker ? 'battle-unit-super-jump-left' : 'battle-unit-super-jump-right'
          );
        } else {
          attackerEl.classList.add(
            isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right'
          );
        }
      }

      for (const targetUnit of shotTargets) {
        if (fxSpec.kind === 'laser_beam') {
          spawnLaserBeamFx(attacker.uid, targetUnit.uid, fxSpec.beamVariant);
          if (fxSpec.useThunderBolt) {
            spawnThunderBoltFx(targetUnit.uid);
          }
        } else if (fxSpec.useThunderBolt) {
          spawnThunderBoltFx(targetUnit.uid);
        } else {
          spawnProjectileFx(isPlayerAttacker, fxSpec.projectileVariant || 'normal', attacker.uid, targetUnit.uid);
        }
      }

      await battleDelay(fxSpec.castDelayMs);
    }
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

    const defeatedInShot = [];
    for (let targetIdx = 0; targetIdx < shotTargets.length; targetIdx += 1) {
      const defender = shotTargets[targetIdx];
      if (!defender || defender.dead) continue;

      let dmg =
        baseAtkVal === Infinity
          ? Infinity
          : baseAtkVal *
            (isPlayerAttacker ? typingMultiplier : 1) *
            eatenMult *
            titanAtkDebuffMult *
            turnAtkDebuffMult *
            turnAtkBuffMult *
            turnPresentAtkMult *
            turnFanbotAtkMult *
            laserMult *
            dragonGliderMult *
            turnShotMult *
            rubberMult *
            upgradedTitanRubberMult *
            upgradedTitanPlasticMult *
            osechiMult *
            spellMult *
            getEffectiveIncomingDamageMultiplier(defender);

      let hackerToolRes = null;
      if (isAdminRamoHacker && shotIndex === 0) {
        hackerToolRes = applyAdminRamoHackerTool(defender);
      }
      if (hackerToolRes && hackerToolRes.damageMult > 1 && dmg !== Infinity) {
        dmg *= hackerToolRes.damageMult;
      }

      let wasHalved = false;
      if (defender.isHardened && dmg !== Infinity) {
        dmg *= 0.5;
        wasHalved = true;
      }
      dmg = applyMoyomotoCubeRounding(roundStat(dmg), attacker, defender);

      const parryResult = resolveParryOnDefender(defender, dmg, {
        isPhysical: attackIsPhysical,
        isPiercing: effectivePiercing,
      });

      if (parryResult.parried) {
        const reflectedDmg = parryResult.reflectedDamage;
        const reflectRes = reflectedDmg > 0 ? applyDamageWithShield(attacker, reflectedDmg) : { totalDamage: 0, died: false };
        if (attacker.isPresentStack && !attacker.dead && attacker.presentQueue?.length > 0) {
          attacker.svg = getPresentBoxSvg(attacker.presentQueue[0]);
        }
        if (reflectRes.died) {
          playKnockoutSound(profile.volume);
        } else {
          playOpenSound(profile.volume);
        }
        renderBattleUnits();
        spawnUnitFxOverlay(defender.uid, 'parry-slash');
        if (reflectedDmg > 0) {
          spawnProjectileFx(!isPlayerAttacker, 'parry', defender.uid, attacker.uid);
          showUnitImpactAndPopup(defender.uid, 'パリィ!', 'battle-float-parry', false);
          showUnitImpactAndPopup(
            attacker.uid,
            `-${formatStat(reflectRes.totalDamage)} (パリィ返し!)`,
            'battle-float-dmg',
            true,
            'parry'
          );
        } else {
          showUnitImpactAndPopup(defender.uid, '🛡 パリィ無効!', 'battle-float-parry', false);
        }
        if (attacker.dead) {
          await handleUnitDefeat(attacker, defenderTeam, ownTeam, sessionId);
          break;
        }
        continue;
      }

      const absorbRes = consumeEliteSpongeAbsorb(defender, dmg);
      if (absorbRes.absorbed) {
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(defender.uid, 'heal');
        showUnitImpactAndPopup(
          defender.uid,
          `吸収! +${formatStat(absorbRes.healed)} HP`,
          'battle-float-heal',
          false
        );
        await battleDelay(220);
        continue;
      }

      const hitDmgRes = applyDamageWithShield(defender, dmg);
      if (defender.isPresentStack && !hitDmgRes.died && defender.presentQueue?.length > 0) {
        defender.svg = getPresentBoxSvg(defender.presentQueue[0]);
      }

      let chillRes = null;
      let titanDebuffRes = null;
      let poisonRes = null;
      let dragonGliderRes = null;
      if (!hitDmgRes.died) {
        if (isSuperJump) {
          defender.atkDebuffTurns = 2;
          defender.atkMultiplier = 0.75;
        }
        if (isIcicleAttack) {
          applyIcicleAttackDebuffs(defender);
        }
        if (isBushAttack) {
          defender.missDebuffTurns = 2;
        }
        if (chosenSpell) {
          if (chosenSpell.burnTurns > 0) defender.burnTurns = chosenSpell.burnTurns;
          if (chosenSpell.iceTurns > 0) defender.iceTurns = chosenSpell.iceTurns;
          if (chosenSpell.stunTurns > 0) defender.stunTurns = chosenSpell.stunTurns;
        }
        if (isDragonGlider && shotIndex === 0) {
          dragonGliderRes = applyDragonGliderDespairDebuff(defender);
        }
        if (isYellowThunderLaser) {
          defender.stunTurns = Math.max(defender.stunTurns || 0, 1);
        }
        if (isFrostShot) {
          chillRes = applyFrostChillOnHit(defender);
        }
        if (isTitanPresentBox && shotIndex === 0) {
          titanDebuffRes = applyTitanPresentDebuff(attacker, defender);
        }
        if (baseId === 'purple_laser_ball' && shotIndex === 0) {
          poisonRes = applyPurpleLaserPoison(attacker, defender);
        }
        if (isGlitchAttack && shotIndex === 0) {
          applyGlitchDebuff(defender);
        }
        if (baseId === 'hatsuhinode_ball' && shotIndex === 0) {
          defender.burnTurns = Math.max(Number(defender.burnTurns) || 0, HATSUHINODE_BURN_TURNS);
        }
      }

      // Rio Dark Ball: absorbs 25% of dealt damage as HP once every 2 turns
      if (baseId === 'rio_dark_ball' && !attacker.dead && hitDmgRes.totalDamage > 0 && shouldTriggerRioDarkLifesteal(attacker)) {
        const drainAmt = computeRioDarkLifesteal(attacker, hitDmgRes.totalDamage);
        if (drainAmt > 0) {
          const healed = applyHealToUnit(attacker, drainAmt);
          if (healed > 0) {
            showUnitImpactAndPopup(attacker.uid, `+${formatStat(healed)} (吸収25%)`, 'battle-float-heal', false);
          }
        }
      }

      // Honey Ball: accumulates +1 honey per attack (max 9)
      if (baseId === 'honey_ball' && shotIndex === 0 && targetIdx === 0) {
        const hRes = accumulateHoneyOnAttack(attacker);
        if (hRes.tierChanged) {
          showUnitImpactAndPopup(attacker.uid, `🍯 ハチミツ${hRes.stacks}/9!`, 'battle-float-debuff', false);
        }
      }

      // Lamb Meat Ball: if HP drops to half or below, cooks & dies and boosts living allies max HP by +10%
      if (!defender.dead && getBaseBallId(defender.ballId) === 'lamb_meat_ball') {
        const cookRes = checkAndTriggerLambMeatCook(defender, defenderTeam);
        if (cookRes.triggered) {
          showUnitImpactAndPopup(defender.uid, '🍖 焼かれて死亡! 味方HP+10%', 'battle-float-fire', true);
          for (const ally of cookRes.boostedAllies) {
            showUnitImpactAndPopup(ally.uid, `最大HP+${formatStat(ally.bonus)}!`, 'battle-float-heal', false);
          }
          hitDmgRes.died = true;
        }
      }

      const isStrongHit =
        (isPlayerAttacker && typingMultiplier > 1) ||
        isLaserShot ||
        isDragonGlider ||
        isRedLaserShot ||
        isYellowLaserShot ||
        isYellowThunderLaser ||
        isIcicleAttack ||
        Boolean(titanDebuffRes?.applied) ||
        Boolean(chillRes?.frozeTriggered) ||
        Boolean(chosenSpell) ||
        isRubberCrit ||
        isSuperJump ||
        isBushAttack;
      playAttackHitSound(profile.volume, isStrongHit);

      if (defender.dead) {
        playKnockoutSound(profile.volume);
      }

      renderBattleUnits();

      if (chosenSpell && !defender.dead) {
        if (chosenSpell.id === 'fire') spawnUnitFxOverlay(defender.uid, 'burn-burst');
        else if (chosenSpell.id === 'ice') spawnUnitFxOverlay(defender.uid, 'ice-burst');
        else if (chosenSpell.id === 'thunder') spawnUnitFxOverlay(defender.uid, 'thunder-burst');
      } else if ((isYellowThunderLaser || (isDragonGlider && shotIndex === 0)) && !defender.dead) {
        spawnUnitFxOverlay(defender.uid, 'thunder-burst');
      } else if (isIcicleAttack && !defender.dead) {
        spawnUnitFxOverlay(defender.uid, 'ice-burst');
      }

      let dmgLabel = `-${formatStat(hitDmgRes.totalDamage)}`;
      if (isLaserShot) dmgLabel += ' (レーザー2.5倍!)';
      else if (isDragonGlider) dmgLabel += ' (ドラゴングライダー1.75倍!)';
      else if (isRedLaserShot) dmgLabel += ' (赤レーザー!)';
      else if (isYellowThunderLaser) dmgLabel += ' (雷レーザー!)';
      else if (isYellowLaserShot) dmgLabel += ' (黄レーザー!)';
      else if (isIcicleAttack) dmgLabel += ' (つららアタック!)';
      else if (isTitanPresentBox && shotIndex === 0) dmgLabel += ' (プレゼント砲!)';
      else if (isAssaultRifle || attacker.isElfMinion || baseId === 'elf_minion') dmgLabel += ` (${shotIndex + 1}/${multiHitCount})`;
      else if (chosenSpell) dmgLabel += ` (${chosenSpell.label}!)`;
      else if (isRubberCrit) dmgLabel += ' (1.5倍!)';
      else if (isPlayerAttacker && typingMultiplier > 1) dmgLabel += ` (×${typingMultiplier.toFixed(1)})`;
      if (wasHalved) dmgLabel += ' (半減)';

      const dmgPopupClass =
        isLaserShot
          ? 'battle-float-laser'
          : isRedLaserShot
            ? 'battle-float-red-laser'
            : isYellowLaserShot || isYellowThunderLaser || isDragonGlider
              ? 'battle-float-thunder'
              : isFrostShot || isIcicleAttack
                ? 'battle-float-ice'
                : chosenSpell
                  ? chosenSpell.id === 'fire'
                    ? 'battle-float-fire'
                    : chosenSpell.id === 'ice'
                      ? 'battle-float-ice'
                      : 'battle-float-thunder'
                  : isStrongHit
                    ? 'battle-float-crit'
                    : 'battle-float-dmg';

      showUnitImpactAndPopup(defender.uid, dmgLabel, dmgPopupClass, true, fxSpec.burstVariant);

      if (parryResult.bypassedByPierce) {
        spawnUnitFxOverlay(defender.uid, 'parry-pierce');
        showUnitImpactAndPopup(defender.uid, '貫通! パリィ無効', 'battle-float-laser', false);
      } else if (!defender.dead && dragonGliderRes?.applied) {
        showUnitImpactAndPopup(defender.uid, '😱 絶望感! スタン(1ターン)!', 'battle-float-thunder', false);
      } else if (!defender.dead && isIcicleAttack) {
        showUnitImpactAndPopup(defender.uid, 'スタン(1T) & 攻75%(2T)!', 'battle-float-ice', false);
      } else if (!defender.dead && isYellowThunderLaser) {
        showUnitImpactAndPopup(defender.uid, 'スタン (1ターン)!', 'battle-float-thunder', false);
      } else if (!defender.dead && chosenSpell) {
        if (chosenSpell.id === 'fire') {
          showUnitImpactAndPopup(defender.uid, '火状態 (2ターン)!', 'battle-float-fire', false);
        } else if (chosenSpell.id === 'ice') {
          showUnitImpactAndPopup(defender.uid, '氷状態 (3ターン)!', 'battle-float-ice', false);
        } else if (chosenSpell.id === 'thunder') {
          showUnitImpactAndPopup(defender.uid, 'スタン (1ターン)!', 'battle-float-thunder', false);
        }
      } else if (!defender.dead && isFrostShot && chillRes) {
        if (chillRes.frozeTriggered) {
          spawnUnitFxOverlay(defender.uid, 'ice-freeze');
          showUnitImpactAndPopup(defender.uid, '寒気MAX! 凍結(2T)!', 'battle-float-ice', false);
        } else if (chillRes.applied) {
          spawnUnitFxOverlay(defender.uid, 'frost-chill');
          showUnitImpactAndPopup(defender.uid, `寒気 ${Math.round(chillRes.chillGauge * 100)}%`, 'battle-float-ice', false);
        } else if (chillRes.blockedByFreeze) {
          showUnitImpactAndPopup(defender.uid, '凍結中(寒気無効)', 'battle-float-ice', false);
        }
      } else if (!defender.dead && isSuperJump) {
        showUnitImpactAndPopup(defender.uid, '特大ジャンプ! 攻75%', 'battle-float-debuff', false);
      } else if (!defender.dead && isBushAttack) {
        showUnitImpactAndPopup(defender.uid, 'しげみ! 命中50%', 'battle-float-heal', false);
      } else if (!defender.dead && isGlitchAttack && shotIndex === 0) {
        showUnitImpactAndPopup(defender.uid, '👾 バグ状態! 攻-25%/被+25%(2T)', 'battle-float-glitch', false);
      } else if (isAdminRamoHacker && shotIndex === 0 && hackerToolRes?.label) {
        showUnitImpactAndPopup(defender.uid, `💻 ${hackerToolRes.label}`, 'battle-float-glitch', false);
      }

      if (!defender.dead && titanDebuffRes?.applied) {
        showUnitImpactAndPopup(defender.uid, titanDebuffRes.label, 'battle-float-present', false);
      }

      if (!defender.dead && poisonRes?.applied) {
        spawnUnitFxOverlay(defender.uid, 'poison-burst');
        showUnitImpactAndPopup(
          defender.uid,
          `☠️ 毒状態 ×${poisonRes.multiplier} (${formatStat(poisonRes.damage)}/T)!`,
          'battle-float-poison',
          false
        );
      }

      if (defender.isPresentStack && hitDmgRes.poppedPresentColors?.length > 0 && !defender.dead) {
        showUnitImpactAndPopup(defender.uid, 'プレゼント交代!', 'battle-float-shield', false);
      }

      await triggerElfSharedDamageIfNeeded(defender, hitDmgRes.totalDamage, defenderTeam, ownTeam, sessionId);
      if (defender.dead) {
        defeatedInShot.push(defender);
      } else {
        if (willTitanEat && targetIdx === 0) {
          const swallowRes = applySwallowToUnit(defender, attacker, 2);
          if (swallowRes.applied) {
            renderBattleUnits();
            playTitanEatSound(profile.volume);
            showUnitImpactAndPopup(attacker.uid, 'ドリル捕食!', 'battle-float-titan', false);
            showUnitImpactAndPopup(
              defender.uid,
              `食べた! (${swallowRes.turns}T捕食・攻50%)`,
              'battle-float-titan',
              true,
              'titan-eat'
            );
            await battleDelay(280);
          }
        }
      }
    }

    for (const deadTarget of defeatedInShot) {
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      await handleUnitDefeat(deadTarget, ownTeam, defenderTeam, sessionId);
    }
    if (attacker.dead) break;
  }

  // Snow Ball: each attack costs 25% of max HP
  if (baseId === 'snow_ball' && !attacker.dead) {
    const recoilDmg = computeSnowBallRecoilDamage(attacker.maxHp);
    const recoilRes = applyDamageWithShield(attacker, recoilDmg);
    renderBattleUnits();
    playAttackHitSound(profile.volume, false);
    showUnitImpactAndPopup(
      attacker.uid,
      `-${formatStat(recoilRes.totalDamage)} (反動25%)`,
      'battle-float-dmg',
      true
    );
    await battleDelay(280);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    if (attacker.dead) {
      playKnockoutSound(profile.volume);
      await handleUnitDefeat(attacker, defenderTeam, ownTeam, sessionId);
    }
  }

  // Osechi Ball (Top tier burst): self-damage equal to 15% of own max HP
  if (osechiTopBurst && !attacker.dead) {
    const osechiSelf = applyOsechiTopSelfDamage(attacker);
    if (osechiSelf.selfDmg > 0) {
      renderBattleUnits();
      playAttackHitSound(profile.volume, false);
      showUnitImpactAndPopup(
        attacker.uid,
        `-${formatStat(osechiSelf.selfDmg)} (一の重反動15%)`,
        'battle-float-dmg',
        true
      );
      await battleDelay(260);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      if (osechiSelf.died) {
        playKnockoutSound(profile.volume);
        await handleUnitDefeat(attacker, defenderTeam, ownTeam, sessionId);
      }
    }
  }
}

async function processSoloEatenTeamTicks(team, opposingTeam, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  const outcomes = tickEatenUnitsInTeam(team);
  for (const outcome of outcomes) {
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    renderBattleUnits();
    if (outcome.dead) {
      playKnockoutSound(profile.volume);
    } else {
      playAttackHitSound(profile.volume, false);
    }
    showUnitImpactAndPopup(
      outcome.unitUid,
      outcome.released ? `-${formatStat(outcome.damage)} (消化・解放)` : `-${formatStat(outcome.damage)} (消化!)`,
      'battle-float-titan',
      true,
      'titan-eat'
    );
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    if (outcome.dead) {
      await handleUnitDefeat(outcome.unit, opposingTeam, team, sessionId);
    }
  }
}

async function advanceSoloEndlessWave(sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  const clearedWave = Math.max(1, Number(battleState.wave) || 1);
  const nextWave = clearedWave + 1;
  battleState.wave = nextWave;

  if (Array.isArray(battleState.initialPlayerRoster) && battleState.initialPlayerRoster.length > 0) {
    battleState.playerTeam = battleState.initialPlayerRoster.map((entry, idx) => {
      const base = resolveBallSpec(entry.ballId, BALL_CATALOG) || BALL_CATALOG[DEFAULT_BALL_ID];
      return createUnitInstance({ ...base, level: entry.level }, entry.uid || `p_${idx}`);
    });
  } else {
    battleState.playerTeam = battleState.playerTeam
      .filter((u) => u && !u.isWall && !u.isFlower && !u.isPresentStack && !u.isMinion && !u.isElfMinion)
      .map((u) => createUnitInstance({ ...(resolveBallSpec(u.ballId, BALL_CATALOG) || BALL_CATALOG[DEFAULT_BALL_ID]), level: u.level }, u.uid));
  }
  applyYellowLaserSynergyToTeam(battleState.playerTeam);

  const waveSpecs = buildEndlessEnemySpecs(nextWave, BALL_CATALOG, { partySize: 1 });
  battleState.enemyTeam = waveSpecs.map((spec, idx) => createUnitInstance(spec, `e_w${nextWave}_${idx}`));
  applyYellowLaserSynergyToTeam(battleState.enemyTeam);
  for (const campUnit of battleState.playerTeam.filter((u) => u && !u.dead && getBaseBallId(u.ballId) === 'elf_camp_ball')) {
    spawnOrStackElfForCamp(campUnit, battleState.playerTeam);
  }
  for (const campUnit of battleState.enemyTeam.filter((u) => u && !u.dead && getBaseBallId(u.ballId) === 'elf_camp_ball')) {
    spawnOrStackElfForCamp(campUnit, battleState.enemyTeam);
  }
  syncFanbotTeamAuras(battleState.playerTeam);
  syncFanbotTeamAuras(battleState.enemyTeam);
  battleState.turn = 'player';
  battleState.blizzardActionMode = 'attack';
  battleState.currentWord = pickNextWord(battleState.currentWord?.romaji || null);
  battleState.typedIndex = 0;
  Object.assign(battleState, resetTypingComboForNewWave(battleState));
  battleState.isResolvingTurn = false;
  updateLocalBestEndlessWave(nextWave);

  playVictoryFanfare(profile.volume);
  showAdminGrantToast(`Wave ${clearedWave} クリア！ HP全快で Wave ${nextWave} へ！`);
  renderBattleTyping();
  renderBattleUnits();
  saveActiveBattleSnapshot();
}

async function resolveCombatRound(typingMultiplier) {
  if (!battleState) return;
  const sessionId = battleState.sessionId;
  battleState.isResolvingTurn = true;
  let battleEndedOrLeft = false;

  try {
    // 1. Player Front Non-Wall Ball Turn (ally front unit can still move/attack past a summoned wall or swallowed unit)
    const playerFront = findFrontAttacker(battleState.playerTeam);
    if (playerFront && battleState.enemyTeam.some((u) => !u.dead)) {
      const actionMode = battleState.blizzardActionMode === 'charge' ? 'charge' : 'attack';
      await executeUnitTurn(
        playerFront,
        battleState.playerTeam,
        battleState.enemyTeam,
        true,
        typingMultiplier,
        sessionId,
        { actionMode }
      );
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      if (
        shouldTriggerFrostDjDoubleAction(playerFront) &&
        battleState.enemyTeam.some((u) => !u.dead)
      ) {
        playOpenSound(profile.volume);
        showUnitImpactAndPopup(playerFront.uid, '🎧 2回連続行動!', 'battle-float-thunder', false);
        await battleDelay(240);
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
          battleEndedOrLeft = true;
          return;
        }
        await executeUnitTurn(
          playerFront,
          battleState.playerTeam,
          battleState.enemyTeam,
          true,
          typingMultiplier,
          sessionId,
          { actionMode }
        );
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
          battleEndedOrLeft = true;
          return;
        }
      }
      await runBenchBandageHealing(battleState.playerTeam, playerFront, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchMedicHealing(battleState.playerTeam, playerFront, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runWitheredTitanTreeTicks(battleState.playerTeam, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchSantaSupport(battleState.playerTeam, battleState.enemyTeam, playerFront, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchElfCampSpawns(battleState.playerTeam, playerFront, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchDjBallBuffs(battleState.playerTeam, playerFront, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runFanbotDjTeamBoosts(battleState.playerTeam, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
    }
    await processSoloEatenTeamTicks(battleState.playerTeam, battleState.enemyTeam, sessionId);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
      battleEndedOrLeft = true;
      return;
    }

    if (consumeIncomingParryTurnAfterAttack(battleState.enemyTeam).length > 0) {
      renderBattleUnits();
    }

    if (battleState.enemyTeam.every((u) => u.dead || u.isWithered)) {
      await battleDelay(480);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      if (battleState.isEndless) {
        await advanceSoloEndlessWave(sessionId);
      } else {
        battleEndedOrLeft = true;
        openBattleResultModal(true);
      }
      return;
    }

    if (battleState.playerTeam.every((u) => u.dead || u.isWall || u.isWithered)) {
      await battleDelay(480);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      battleEndedOrLeft = true;
      openBattleResultModal(false);
      return;
    }

    // 2. Enemy Front Non-Wall Ball Turn
    battleState.turn = 'enemy';
    renderBattleHudStrip();
    saveActiveBattleSnapshot();
    await battleDelay(360);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
      battleEndedOrLeft = true;
      return;
    }

    const activeEnemy = findFrontAttacker(battleState.enemyTeam);
    if ((Number(battleState.blackOreTimeStopTurns) || 0) > 0) {
      battleState.blackOreTimeStopTurns = Math.max(0, Number(battleState.blackOreTimeStopTurns) - 1);
      playOpenSound(profile.volume);
      if (activeEnemy) {
        showUnitImpactAndPopup(activeEnemy.uid, '⏸ 時止め! 行動不能', 'battle-float-thunder', false);
      }
      renderBattleHudStrip();
      renderBattleUnits();
      await battleDelay(520);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
    } else if (activeEnemy && battleState.playerTeam.some((u) => !u.dead)) {
      await executeUnitTurn(
        activeEnemy,
        battleState.enemyTeam,
        battleState.playerTeam,
        false,
        1,
        sessionId
      );
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      if (
        shouldTriggerFrostDjDoubleAction(activeEnemy) &&
        battleState.playerTeam.some((u) => !u.dead)
      ) {
        playOpenSound(profile.volume);
        showUnitImpactAndPopup(activeEnemy.uid, '🎧 2回連続行動!', 'battle-float-thunder', false);
        await battleDelay(240);
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
          battleEndedOrLeft = true;
          return;
        }
        await executeUnitTurn(
          activeEnemy,
          battleState.enemyTeam,
          battleState.playerTeam,
          false,
          1,
          sessionId
        );
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
          battleEndedOrLeft = true;
          return;
        }
      }
      await runBenchBandageHealing(battleState.enemyTeam, activeEnemy, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchMedicHealing(battleState.enemyTeam, activeEnemy, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runWitheredTitanTreeTicks(battleState.enemyTeam, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchSantaSupport(battleState.enemyTeam, battleState.playerTeam, activeEnemy, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchElfCampSpawns(battleState.enemyTeam, activeEnemy, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runBenchDjBallBuffs(battleState.enemyTeam, activeEnemy, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      await runFanbotDjTeamBoosts(battleState.enemyTeam, sessionId);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
    }
    await processSoloEatenTeamTicks(battleState.enemyTeam, battleState.playerTeam, sessionId);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
      battleEndedOrLeft = true;
      return;
    }

    if (consumeIncomingParryTurnAfterAttack(battleState.playerTeam).length > 0) {
      renderBattleUnits();
    }

    if (battleState.enemyTeam.every((u) => u.dead || u.isWithered)) {
      await battleDelay(480);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      if (battleState.isEndless) {
        await advanceSoloEndlessWave(sessionId);
      } else {
        battleEndedOrLeft = true;
        openBattleResultModal(true);
      }
      return;
    }

    if (battleState.playerTeam.every((u) => u.dead || u.isWall || u.isWithered)) {
      await battleDelay(480);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      battleEndedOrLeft = true;
      openBattleResultModal(false);
      return;
    }

    // 3. Advance to Next Word & Player Turn
    await battleDelay(260);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
      battleEndedOrLeft = true;
      return;
    }
  } catch (err) {
    console.error('[resolveCombatRound] recovered from unexpected error:', err);
  } finally {
    if (
      !battleEndedOrLeft &&
      battleState &&
      battleState.sessionId === sessionId &&
      currentScreen === 'battle' &&
      battleState.turn !== 'finished'
    ) {
      battleState.turn = 'player';
      const prevRomaji = battleState.currentWord ? battleState.currentWord.romaji : '';
      battleState.currentWord = pickNextWord(prevRomaji);
      battleState.typedIndex = 0;
      Object.assign(battleState, prepareNextTypingWord(battleState));
      battleState.isResolvingTurn = false;
      renderBattleHudStrip();
      renderBattleUnits();
      renderBattleTyping();
      saveActiveBattleSnapshot();
    } else if (battleState && battleState.sessionId === sessionId) {
      battleState.isResolvingTurn = false;
    }
  }
}

async function resolveOneShotMistakeDefeat(unit, sessionId) {
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
  battleState.isResolvingTurn = true;
  let battleEndedOrLeft = false;
  try {
    playKnockoutSound(profile.volume);
    await handleUnitDefeat(unit, battleState.enemyTeam, battleState.playerTeam, sessionId);
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
      battleEndedOrLeft = true;
      return;
    }

    if (battleState.enemyTeam.every((u) => u.dead || u.isWithered)) {
      await battleDelay(420);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      if (battleState.isEndless) {
        await advanceSoloEndlessWave(sessionId);
      } else {
        battleEndedOrLeft = true;
        openBattleResultModal(true);
      }
      return;
    }

    if (battleState.playerTeam.every((u) => u.dead || u.isWall || u.isWithered)) {
      await battleDelay(420);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') {
        battleEndedOrLeft = true;
        return;
      }
      battleEndedOrLeft = true;
      openBattleResultModal(false);
      return;
    }
  } catch (err) {
    console.error('[resolveOneShotMistakeDefeat] recovered from unexpected error:', err);
  } finally {
    if (
      !battleEndedOrLeft &&
      battleState &&
      battleState.sessionId === sessionId &&
      currentScreen === 'battle'
    ) {
      battleState.isResolvingTurn = false;
      renderBattleUnits();
      saveActiveBattleSnapshot();
    } else if (battleState && battleState.sessionId === sessionId) {
      battleState.isResolvingTurn = false;
    }
  }
}

function hydratePartyUnitSvg(unit) {
  if (!unit) return unit;
  if (unit.isPresentStack) {
    const frontColor = Array.isArray(unit.presentQueue) && unit.presentQueue.length > 0 ? unit.presentQueue[0] : 'red';
    return { ...unit, svg: getPresentBoxSvg(frontColor) };
  }
  if (unit.isElfMinion || unit.ballId === 'elf_minion') {
    return { ...unit, svg: ELF_MINION_SPEC.svg };
  }
  const resolved = resolveBallSpec(unit.ballId, BALL_CATALOG);
  const svg = unit.isWall
    ? WOOD_WALL_SVG
    : unit.isFlower
      ? FLOWER_UNIT_SVG
      : resolved?.svg || BALL_CATALOG[DEFAULT_BALL_ID].svg;
  return { ...unit, svg };
}

function hydratePartyBattleState(serverBattle) {
  if (!serverBattle) return null;
  const normalized = rehydrateBattleInfinityStats(serverBattle);
  return {
    ...normalized,
    playerTeam: Array.isArray(normalized.playerTeam)
      ? normalized.playerTeam.map(hydratePartyUnitSvg)
      : [],
    enemyTeam: Array.isArray(normalized.enemyTeam)
      ? normalized.enemyTeam.map(hydratePartyUnitSvg)
      : [],
  };
}

function findPartyLocalUnit(uid) {
  if (!battleState || !uid) return null;
  return (
    battleState.playerTeam.find((u) => u.uid === uid) ||
    battleState.enemyTeam.find((u) => u.uid === uid) ||
    null
  );
}

function syncLocalTeamsFromPartyPayload(rawServerBattle) {
  if (!battleState || !rawServerBattle) return;
  const serverBattle = rehydrateBattleInfinityStats(rawServerBattle);
  const prevClockTicks = new Map(
    (battleState.playerTeam || []).map((u) => [u.uid, Math.max(0, Number(u.clockTick) || 0)])
  );
  battleState.playerTeam = (serverBattle.playerTeam || []).map((rawUnit) => {
    const hydrated = hydratePartyUnitSvg(rawUnit);
    if (hydrated && !hydrated.dead && getBaseBallId(hydrated.ballId) === 'clock_ball') {
      hydrated.clockTick = prevClockTicks.get(hydrated.uid) ?? hydrated.clockTick ?? 0;
    }
    return hydrated;
  });
  battleState.enemyTeam = (serverBattle.enemyTeam || []).map(hydratePartyUnitSvg);
  battleState.pendingPresentRewards = Array.isArray(serverBattle.pendingPresentRewards)
    ? [...serverBattle.pendingPresentRewards]
    : [];
  if (serverBattle.enemyRarity) {
    battleState.enemyRarity = serverBattle.enemyRarity;
  }
  if (serverBattle.wave) {
    battleState.wave = Math.max(1, Number(serverBattle.wave) || 1);
  }
  if (typeof serverBattle.isEndless === 'boolean') {
    battleState.isEndless = serverBattle.isEndless;
  }
  battleState.wordsCompleted = Number(serverBattle.wordsCompleted) || battleState.wordsCompleted || 0;
  battleState.perfectWordsCount =
    Number(serverBattle.perfectWordsCount) || battleState.perfectWordsCount || 0;
  battleState.maxMultiplierReached = Math.max(
    Number(battleState.maxMultiplierReached) || 1,
    Number(serverBattle.maxMultiplierReached) || 1
  );
}

async function triggerTitanAdminSelfDestruct() {
  if (!battleState || currentScreen !== 'battle' || battleState.isResolvingTurn || battleState.turn !== 'player') {
    return;
  }
  const frontPlayer = findFrontAttacker(battleState.playerTeam);
  if (
    !frontPlayer ||
    frontPlayer.dead ||
    getBaseBallId(frontPlayer.ballId) !== 'upgraded_banhammer_titan_admin_ball'
  ) {
    return;
  }
  const localClientId = typeof getPartyClientId === 'function' ? getPartyClientId() : '';
  if (battleState.isParty && frontPlayer.ownerMemberId && frontPlayer.ownerMemberId !== localClientId) {
    return;
  }

  const sessionId = battleState.sessionId;
  battleState.isResolvingTurn = true;
  renderBattleHudStrip();

  if (battleState.isParty) {
    try {
      const res = await submitPartySelfDestruct(battleState.partyRoomId, {
        battleId: battleState.battleId,
        roundIndex: battleState.roundIndex,
      });
      if (!battleState || battleState.sessionId !== sessionId || battleState.turn === 'finished') {
        return;
      }
      if (res.ok && res.data?.selfDestructPayload) {
        handlePartySseEvent(res.data.selfDestructPayload);
        return;
      }
    } catch {
      // Ignore transient error and unlock HUD below
    }
    if (battleState && battleState.sessionId === sessionId && battleState.turn !== 'finished') {
      battleState.isResolvingTurn = false;
      renderBattleHudStrip();
    }
    return;
  }

  frontPlayer.hp = 0;
  frontPlayer.shieldHp = 0;
  frontPlayer.dead = true;
  playKnockoutSound(profile.volume);
  spawnUnitFxOverlay(frontPlayer.uid, 'burn-burst');
  renderBattleUnits();
  showUnitImpactAndPopup(frontPlayer.uid, '💥 自滅!', 'battle-float-boom', true, 'banhammer');
  await handleUnitDefeat(frontPlayer, battleState.enemyTeam, battleState.playerTeam, sessionId);
  await battleDelay(320);
  if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

  if (battleState.playerTeam.every((u) => u.dead || u.isWall || u.isWithered)) {
    openBattleResultModal(false);
    return;
  }

  battleState.turn = 'player';
  battleState.isResolvingTurn = false;
  battleState.typedIndex = 0;
  Object.assign(battleState, prepareNextTypingWord(battleState));
  renderBattleTyping();
  renderBattleUnits();
  saveActiveBattleSnapshot();
}

async function animatePartyRoundEvents(payload) {
  if (
    !battleState ||
    !battleState.isParty ||
    battleState.battleId !== payload.battleId ||
    currentScreen !== 'battle'
  ) {
    return;
  }
  const sessionId = battleState.sessionId;
  const events = Array.isArray(payload.events) ? payload.events : [];
  let handledBattleEnd = false;

  for (const ev of events) {
    if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    if (battleState.turn === 'finished') return;

    if (ev.type === 'oneshot_perfect') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.hp = ev.hp;
        unit.atk = ev.atk;
        if (ev.result?.atkBoostApplied) {
          unit.oneShotPerfectCount = (unit.oneShotPerfectCount || 0) + 1;
        }
        renderBattleUnits();
        if (ev.result?.healed > 0) {
          spawnUnitFxOverlay(unit.uid, 'heal');
        }
        const boostLabel = ev.result?.atkBoostApplied ? '攻×1.1!' : '攻×1.1維持';
        showUnitImpactAndPopup(
          unit.uid,
          ev.result?.healed > 0 ? `+${formatStat(ev.result.healed)}HP ${boostLabel}` : boostLabel,
          'battle-float-oneshot',
          false
        );
      }
      continue;
    }

    if (ev.type === 'status_tick') {
      const attacker = findPartyLocalUnit(ev.unitUid);
      if (attacker) {
        attacker.hp = ev.hp;
        attacker.shieldHp = ev.shieldHp ?? attacker.shieldHp ?? 0;
        attacker.frostFreezeTurns = ev.frostFreezeTurns ?? 0;
        attacker.heavyBurnChanceTurns = ev.heavyBurnChanceTurns ?? 0;
        attacker.dead = ev.dead;
        renderBattleUnits();
        if (
          ev.statusOutcome?.burnDamage > 0 ||
          ev.statusOutcome?.poisonDamage > 0 ||
          ev.statusOutcome?.iceDamage > 0
        ) {
          playAttackHitSound(profile.volume, false);
          (ev.statusFxList || [])
            .filter(
              (fx) =>
                fx.kind === 'burn_tick' || fx.kind === 'poison_tick' || fx.kind === 'ice_tick'
            )
            .forEach((fx) => spawnUnitFxOverlay(attacker.uid, fx.overlayKind));
          if (ev.statusOutcome.poisonDamage > 0) {
            showUnitImpactAndPopup(
              attacker.uid,
              `-${formatStat(ev.statusOutcome.poisonDamage)} (毒!)`,
              'battle-float-poison',
              true,
              'poison'
            );
          }
          if (ev.statusOutcome.burnDamage > 0) {
            showUnitImpactAndPopup(
              attacker.uid,
              `-${formatStat(ev.statusOutcome.burnDamage)} (火傷!)`,
              'battle-float-fire',
              true,
              'fire'
            );
          }
          if (ev.statusOutcome.iceDamage > 0) {
            showUnitImpactAndPopup(
              attacker.uid,
              `-${formatStat(ev.statusOutcome.iceDamage)} (氷!)`,
              'battle-float-ice',
              true,
              'ice'
            );
          }
          await battleDelay(280);
          if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
        }
        if (ev.statusOutcome?.died) {
          playKnockoutSound(profile.volume);
        } else if (ev.statusOutcome?.incapacitated) {
          playErrorSound(profile.volume);
          if (ev.statusOutcome.stunned) {
            spawnThunderBoltFx(attacker.uid);
            spawnUnitFxOverlay(attacker.uid, 'thunder-burst');
          } else if (ev.statusOutcome.heavyBurnStunned) {
            spawnUnitFxOverlay(attacker.uid, 'burn-burst');
          } else {
            spawnUnitFxOverlay(attacker.uid, 'ice-freeze');
          }
          const incMsg = ev.statusOutcome.stunned
            ? 'スタン! 行動不能'
            : ev.statusOutcome.heavyBurnStunned
              ? '大火傷! 行動不能'
              : '凍結! 行動不能';
          const incCls = ev.statusOutcome.stunned
            ? 'battle-float-thunder'
            : ev.statusOutcome.heavyBurnStunned
              ? 'battle-float-fire'
              : 'battle-float-ice';
          const incVariant = ev.statusOutcome.stunned
            ? 'thunder'
            : ev.statusOutcome.heavyBurnStunned
              ? 'great-burn'
              : 'ice';
          showUnitImpactAndPopup(attacker.uid, incMsg, incCls, true, incVariant);
          await battleDelay(300);
        }
      }
      continue;
    }

    if (ev.type === 'fire_ball_all_burn') {
      const attacker = findPartyLocalUnit(ev.attackerUid);
      for (const uid of ev.targetUids || []) {
        const enemy = findPartyLocalUnit(uid);
        if (enemy) {
          enemy.burnTurns = Math.max(Number(enemy.burnTurns) || 0, ev.turns || 2);
          spawnUnitFxOverlay(enemy.uid, 'burn-burst');
          showUnitImpactAndPopup(enemy.uid, `全体火傷 (${ev.turns || 2}T)!`, 'battle-float-fire', false, 'fire');
        }
      }
      renderBattleUnits();
      playOpenSound(profile.volume);
      if (attacker) {
        showUnitImpactAndPopup(attacker.uid, '劫火! 敵全体2T火傷!', 'battle-float-fire', false, 'fire');
      }
      await battleDelay(300);
      continue;
    }

    if (ev.type === 'fire_ball_single_burn') {
      const attacker = findPartyLocalUnit(ev.attackerUid);
      const target = findPartyLocalUnit(ev.targetUid);
      if (target) {
        target.burnTurns = Math.max(Number(target.burnTurns) || 0, ev.turns || 2);
      }
      renderBattleUnits();
      playOpenSound(profile.volume);
      if (target) {
        spawnUnitFxOverlay(target.uid, 'burn-burst');
        showUnitImpactAndPopup(target.uid, `火傷 (${ev.turns || 2}T)!`, 'battle-float-fire', false, 'fire');
      }
      if (attacker) {
        showUnitImpactAndPopup(attacker.uid, '紅蓮! 敵前衛2T火傷!', 'battle-float-fire', false, 'fire');
      }
      await battleDelay(280);
      continue;
    }

    if (ev.type === 'stone_harden') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.isHardened = true;
        renderBattleUnits();
        playHealSound(profile.volume);
        showUnitImpactAndPopup(unit.uid, '固まる! (半減)', 'battle-float-shield', false);
        await battleDelay(280);
      }
      continue;
    }

    if (ev.type === 'laser_charge') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.laserCharged = true;
        renderBattleUnits();
        playOpenSound(profile.volume);
        spawnUnitFxOverlay(unit.uid, 'charge-flare', 'blue');
        showUnitImpactAndPopup(unit.uid, 'レーザーチャージ!', 'battle-float-laser', false);
        await battleDelay(300);
      }
      continue;
    }

    if (ev.type === 'red_laser_charge') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.turnCounter = (unit.turnCounter || 0) + 1;
        renderBattleUnits();
        playOpenSound(profile.volume);
        spawnUnitFxOverlay(unit.uid, 'charge-flare', 'red');
        showUnitImpactAndPopup(
          unit.uid,
          `赤レーザー充填中 (${ev.cycleStep}/3)`,
          'battle-float-red-laser',
          false
        );
        await battleDelay(300);
      }
      continue;
    }

    if (ev.type === 'bandage_self_heal') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.hp = ev.hp;
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(unit.uid, 'heal');
        showUnitImpactAndPopup(
          unit.uid,
          ev.healed > 0 ? `+${formatStat(ev.healed)} (回復!)` : '自己回復 (満タン)',
          'battle-float-heal',
          false
        );
        await battleDelay(300);
      }
      continue;
    }

    if (ev.type === 'shield_gain') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.shieldHp = ev.shieldHp;
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(unit.uid, 'shield-up');
        showUnitImpactAndPopup(unit.uid, `+${formatStat(ev.amount)} シールド!`, 'battle-float-shield', false);
        await battleDelay(280);
      }
      continue;
    }

    if (ev.type === 'axe_buff') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.atkBuffTurns = ev.turns;
        unit.atkBuffMultiplier = ev.multiplier;
        renderBattleUnits();
        playOpenSound(profile.volume);
        spawnUnitFxOverlay(unit.uid, 'atk-buff');
        showUnitImpactAndPopup(
          unit.uid,
          `攻×${formatStat(ev.multiplier)} バフ(${ev.turns}T)!`,
          'battle-float-crit',
          false
        );
        await battleDelay(280);
      }
      continue;
    }

    if (ev.type === 'iron_spikes') {
      spawnIronSpikesFx(ev.attackerUid, ev.targetHits || []);
      await battleDelay(220);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      let anyKilled = false;
      for (const hit of ev.targetHits || []) {
        const target = findPartyLocalUnit(hit.targetUid);
        if (target) {
          target.hp = hit.hp;
          target.shieldHp = hit.remainingShield ?? 0;
          target.dead = Boolean(hit.died);
          if (Array.isArray(hit.targetPresentQueue)) {
            target.presentQueue = [...hit.targetPresentQueue];
            target.atk = hit.targetAtk ?? target.atk;
            target.presentFrontTurnCounter = hit.targetPresentFrontTurnCounter ?? 0;
            if (!target.dead && target.presentQueue.length > 0) {
              target.svg = getPresentBoxSvg(target.presentQueue[0]);
            }
          }
          if (hit.died) anyKilled = true;
        }
      }
      if (anyKilled) playKnockoutSound(profile.volume);
      else playAttackHitSound(profile.volume, true);
      renderBattleUnits();
      showUnitImpactAndPopup(ev.attackerUid, '鉄スパイク8方向!', 'battle-float-crit', false);
      for (const hit of ev.targetHits || []) {
        const suffix = hit.wasHalved ? ' (半減)' : '';
        showUnitImpactAndPopup(
          hit.targetUid,
          `-${formatStat(hit.damage)} (鉄棘×${hit.hitCount})${suffix}`,
          'battle-float-crit',
          true
        );
      }
      await battleDelay(240);
      continue;
    }

    if (ev.type === 'snow_sponge_freeze') {
      const target = findPartyLocalUnit(ev.defenderUid);
      if (target) {
        target.frostFreezeTurns = Math.max(Number(target.frostFreezeTurns) || 0, ev.turns || 1);
      }
      renderBattleUnits();
      playOpenSound(profile.volume);
      spawnUnitFxOverlay(ev.defenderUid, 'ice-freeze');
      showUnitImpactAndPopup(ev.defenderUid, `凍結 (${ev.turns || 1}ターン)!`, 'battle-float-ice', false);
      await battleDelay(280);
      continue;
    }

    if (ev.type === 'present_box_gift') {
      for (const upd of ev.updatedAllies || []) {
        const ally = findPartyLocalUnit(upd.uid);
        if (ally) {
          if (typeof upd.shieldHp === 'number') ally.shieldHp = upd.shieldHp;
          if (typeof upd.maxHp === 'number') ally.maxHp = upd.maxHp;
          if (typeof upd.hp === 'number') ally.hp = upd.hp;
          if (typeof upd.presentAtkBuff === 'boolean') ally.presentAtkBuff = upd.presentAtkBuff;
          if (typeof upd.presentMaxHpBoosted === 'boolean') ally.presentMaxHpBoosted = upd.presentMaxHpBoosted;
        }
      }
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(ev.attackerUid, 'heal');
      showUnitImpactAndPopup(ev.attackerUid, ev.label || 'プレゼント箱!', 'battle-float-heal', false);
      await battleDelay(260);
      continue;
    }

    if (ev.type === 'christmas_present_spawn' && ev.stackUnit) {
      const treeUnit = findPartyLocalUnit(ev.treeUid);
      const hydratedStack = hydratePartyUnitSvg(ev.stackUnit);
      if (treeUnit) {
        const team = battleState.playerTeam.includes(treeUnit)
          ? battleState.playerTeam
          : battleState.enemyTeam;
        const existingIdx = team.findIndex((u) => u.uid === hydratedStack.uid);
        if (existingIdx >= 0) {
          team[existingIdx] = { ...team[existingIdx], ...hydratedStack };
        } else {
          const treeIdx = team.indexOf(treeUnit);
          team.splice(treeIdx >= 0 ? treeIdx + 1 : team.length, 0, hydratedStack);
        }
      }
      const colorJa = ev.color === 'red' ? '赤' : ev.color === 'blue' ? '青' : '黄';
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(hydratedStack.uid, 'heal');
      showUnitImpactAndPopup(
        ev.treeUid,
        ev.stacked ? `プレゼント塊+${colorJa}!` : `🎁プレゼント塊(${colorJa})出現!`,
        'battle-float-heal',
        false
      );
      await battleDelay(280);
      continue;
    }

    if (ev.type === 'present_stack_skill') {
      const stackUnit = findPartyLocalUnit(ev.unitUid);
      if (stackUnit) {
        stackUnit.presentFrontTurnCounter = ev.frontTurnCounter ?? stackUnit.presentFrontTurnCounter ?? 0;
      }
      const target = findPartyLocalUnit(ev.targetUid);
      if (target) {
        if (typeof ev.targetBurnTurns === 'number') target.burnTurns = ev.targetBurnTurns;
        if (typeof ev.targetFrostFreezeTurns === 'number') target.frostFreezeTurns = ev.targetFrostFreezeTurns;
        if (typeof ev.targetStunTurns === 'number') target.stunTurns = ev.targetStunTurns;
      }
      renderBattleUnits();
      playOpenSound(profile.volume);
      if (ev.effect === 'burn') spawnUnitFxOverlay(ev.targetUid, 'burn-burst');
      else if (ev.effect === 'freeze') spawnUnitFxOverlay(ev.targetUid, 'ice-freeze');
      else if (ev.effect === 'stun') {
        spawnThunderBoltFx(ev.targetUid);
        spawnUnitFxOverlay(ev.targetUid, 'thunder-burst');
      }
      showUnitImpactAndPopup(
        ev.targetUid,
        ev.label || 'プレゼント効果!',
        ev.effect === 'burn' ? 'battle-float-fire' : ev.effect === 'freeze' ? 'battle-float-ice' : 'battle-float-thunder',
        false
      );
      await battleDelay(260);
      continue;
    }

    if (ev.type === 'blizzard_charge') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.blizzardCharge = ev.charge ?? Math.min(BLIZZARD_CHARGE_MAX, (Number(unit.blizzardCharge) || 0) + 1);
      }
      renderBattleUnits();
      renderBattleHudStrip();
      playOpenSound(profile.volume);
      spawnUnitFxOverlay(ev.unitUid, 'charge-flare', 'blue');
      showUnitImpactAndPopup(
        ev.unitUid,
        (ev.charge || 0) >= (ev.maxCharge || BLIZZARD_CHARGE_MAX)
          ? `ふぶき準備OK! (${ev.charge}/${ev.maxCharge || BLIZZARD_CHARGE_MAX})`
          : `チャージ ${ev.charge}/${ev.maxCharge || BLIZZARD_CHARGE_MAX}`,
        'battle-float-ice',
        false
      );
      await battleDelay(300);
      continue;
    }

    if (ev.type === 'blizzard_storm') {
      const attacker = findPartyLocalUnit(ev.attackerUid);
      if (attacker) {
        attacker.blizzardCharge = 0;
        attacker.attacksMade = (attacker.attacksMade || 0) + 1;
      }
      if (ev.isPlayerAttacker && battleState) {
        battleState.blizzardActionMode = 'attack';
      }
      const attEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${ev.attackerUid}"]`);
      if (attEl) {
        attEl.classList.add(ev.isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right');
      }
      for (const hit of ev.hits || []) {
        spawnProjectileFx(ev.isPlayerAttacker, 'ice', ev.attackerUid, hit.targetUid);
      }
      await battleDelay(ev.fxSpec?.castDelayMs || 250);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

      let anyKilled = false;
      for (const hit of ev.hits || []) {
        const target = findPartyLocalUnit(hit.targetUid);
        if (target) {
          target.hp = hit.defenderHp;
          target.shieldHp = hit.defenderShieldHp ?? 0;
          target.frostFreezeTurns = hit.defenderFrostFreezeTurns ?? target.frostFreezeTurns ?? 0;
          target.dead = Boolean(hit.defenderDead);
          if (Array.isArray(hit.defenderPresentQueue)) {
            target.presentQueue = [...hit.defenderPresentQueue];
            target.atk = hit.defenderAtk ?? target.atk;
            target.presentFrontTurnCounter = hit.defenderPresentFrontTurnCounter ?? 0;
            if (!target.dead && target.presentQueue.length > 0) {
              target.svg = getPresentBoxSvg(target.presentQueue[0]);
            }
          }
          if (hit.defenderDead) anyKilled = true;
        }
      }
      playAttackHitSound(profile.volume, true);
      if (anyKilled) playKnockoutSound(profile.volume);
      renderBattleUnits();
      renderBattleHudStrip();
      showUnitImpactAndPopup(ev.attackerUid, '❄️ ふぶき発動!', 'battle-float-ice', false);
      for (const hit of ev.hits || []) {
        showUnitImpactAndPopup(
          hit.targetUid,
          `-${formatStat(hit.dmg)} (ふぶき!)${hit.wasHalved ? ' (半減)' : ''}`,
          'battle-float-ice',
          true,
          'blizzard-storm'
        );
        if (hit.freezeApplied && !hit.defenderDead) {
          spawnUnitFxOverlay(hit.targetUid, 'ice-freeze');
          showUnitImpactAndPopup(hit.targetUid, `凍結 (${BLIZZARD_FREEZE_TURNS}ターン)!`, 'battle-float-ice', false);
        }
      }
      await battleDelay(240);
      continue;
    }

    if (ev.type === 'tree_grow') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.growthStage = ev.stage;
        renderBattleUnits();
        playOpenSound(profile.volume);
        showUnitImpactAndPopup(
          unit.uid,
          ev.stage === 'seed' ? '種を植えた!' : '子葉が出た!',
          'battle-float-heal',
          false
        );
        await battleDelay(240);
      }
      continue;
    }

    if (ev.type === 'tree_bloom') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit && ev.flowerUnit) {
        unit.growthStage = 'bloomed';
        unit.flowerSpawned = true;
        const hydratedFlower = hydratePartyUnitSvg(ev.flowerUnit);
        const targetTeam = battleState.playerTeam.includes(unit)
          ? battleState.playerTeam
          : battleState.enemyTeam;
        if (!targetTeam.some((u) => u.uid === hydratedFlower.uid)) {
          const idx = targetTeam.indexOf(unit);
          targetTeam.splice(idx >= 0 ? idx + 1 : targetTeam.length, 0, hydratedFlower);
        }
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(hydratedFlower.uid, 'heal');
        showUnitImpactAndPopup(unit.uid, '立派な花に成長!', 'battle-float-heal', false);
        showUnitImpactAndPopup(hydratedFlower.uid, '花 +1体! (HP10/攻1)', 'battle-float-heal', false);
        await battleDelay(300);
      }
      continue;
    }

    if (ev.type === 'attack_miss') {
      const attacker = findPartyLocalUnit(ev.attackerUid);
      if (attacker && (attacker.atkBuffTurns || 0) > 0) {
        attacker.atkBuffTurns -= 1;
        if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
      }
      const attEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${ev.attackerUid}"]`);
      if (attEl) {
        attEl.classList.add(ev.isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right');
      }
      await battleDelay(180);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      renderBattleUnits();
      playErrorSound(profile.volume);
      showUnitImpactAndPopup(ev.defenderUid, 'MISS!', 'battle-float-miss', false);
      continue;
    }

    if (ev.type === 'magician_cast' && ev.spell) {
      spawnUnitFxOverlay(ev.attackerUid, 'magic-circle', ev.spell.id);
      const spellPopupCls =
        ev.spell.id === 'fire'
          ? 'battle-float-fire'
          : ev.spell.id === 'ice'
            ? 'battle-float-ice'
            : 'battle-float-thunder';
      showUnitImpactAndPopup(ev.attackerUid, `魔法: ${ev.spell.label}!`, spellPopupCls, false);
      await battleDelay(240);
      continue;
    }

    if (ev.type === 'attack_parried' || ev.type === 'attack_hit') {
      const attacker = findPartyLocalUnit(ev.attackerUid);
      const defender = findPartyLocalUnit(ev.defenderUid);
      if (ev.isDragonGlider) {
        await playDragonGliderCutscene(attacker, sessionId);
        if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      }
      const fxSpec = ev.fxSpec || {};
      if (fxSpec.kind === 'titan_eat' || ev.isTitanEat) {
        await playTitanDrillEatFx(ev.attackerUid, ev.defenderUid, ev.isPlayerAttacker, sessionId);
      } else {
        const attackerEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${ev.attackerUid}"]`);
        if (attackerEl) {
          if (fxSpec.kind === 'laser_beam') {
            attackerEl.classList.add(
              ev.isPlayerAttacker ? 'battle-unit-laser-recoil-left' : 'battle-unit-laser-recoil-right'
            );
          } else if (ev.isSuperJump) {
            attackerEl.classList.add(
              ev.isPlayerAttacker ? 'battle-unit-super-jump-left' : 'battle-unit-super-jump-right'
            );
          } else {
            attackerEl.classList.add(
              ev.isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right'
            );
          }
        }

        if (fxSpec.kind === 'laser_beam') {
          spawnLaserBeamFx(ev.attackerUid, ev.defenderUid, fxSpec.beamVariant);
          if (fxSpec.useThunderBolt) {
            spawnThunderBoltFx(ev.defenderUid);
          }
        } else if (fxSpec.useThunderBolt) {
          spawnThunderBoltFx(ev.defenderUid);
        } else {
          spawnProjectileFx(
            ev.isPlayerAttacker,
            fxSpec.projectileVariant || 'normal',
            ev.attackerUid,
            ev.defenderUid
          );
        }

        await battleDelay(fxSpec.castDelayMs || 190);
      }
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

        if (ev.type === 'attack_parried') {
        if (attacker) {
          attacker.hp = ev.attackerHp;
          attacker.shieldHp = ev.attackerShieldHp ?? attacker.shieldHp ?? 0;
          attacker.dead = ev.attackerDead;
          if (Array.isArray(ev.attackerPresentQueue)) {
            attacker.presentQueue = [...ev.attackerPresentQueue];
            attacker.atk = ev.attackerAtk ?? attacker.atk;
            attacker.presentFrontTurnCounter = ev.attackerPresentFrontTurnCounter ?? 0;
            if (!attacker.dead && attacker.presentQueue.length > 0) {
              attacker.svg = getPresentBoxSvg(attacker.presentQueue[0]);
            }
          }
          if ((attacker.atkBuffTurns || 0) > 0) {
            attacker.atkBuffTurns -= 1;
            if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
          }
        }
        if (defender) {
          defender.parryCounter = 0;
        }
        if (ev.attackerDead) playKnockoutSound(profile.volume);
        else playOpenSound(profile.volume);
        renderBattleUnits();
        spawnUnitFxOverlay(ev.defenderUid, 'parry-slash');
        if ((ev.reflectedDmg || 0) > 0) {
          spawnProjectileFx(!ev.isPlayerAttacker, 'parry', ev.defenderUid, ev.attackerUid);
          showUnitImpactAndPopup(ev.defenderUid, 'パリィ!', 'battle-float-parry', false);
          showUnitImpactAndPopup(
            ev.attackerUid,
            `-${formatStat(ev.reflectedDmg)} (パリィ返し!)`,
            'battle-float-dmg',
            true,
            'parry'
          );
        } else {
          showUnitImpactAndPopup(ev.defenderUid, '🛡 パリィ無効!', 'battle-float-parry', false);
        }
      } else {
        if (attacker) {
          attacker.attacksMade = (attacker.attacksMade || 0) + 1;
          if (getBaseBallId(attacker.ballId) === 'laser_ball') attacker.laserCharged = false;
          if ((attacker.atkBuffTurns || 0) > 0) {
            attacker.atkBuffTurns -= 1;
            if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
          }
          consumePresentAtkBuff(attacker);
        }
        if (defender) {
          defender.hp = ev.defenderHp;
          defender.shieldHp = ev.defenderShieldHp ?? 0;
          defender.chillGauge = ev.defenderChillGauge ?? 0;
          defender.frostFreezeTurns = ev.defenderFrostFreezeTurns ?? 0;
          defender.titanAtkDebuffPct = ev.defenderTitanAtkDebuffPct ?? defender.titanAtkDebuffPct ?? 0;
          defender.titanVulnPct = ev.defenderTitanVulnPct ?? defender.titanVulnPct ?? 0;
          defender.titanMissChancePct = ev.defenderTitanMissChancePct ?? defender.titanMissChancePct ?? 0;
          defender.poisonStacks = ev.defenderPoisonStacks ?? defender.poisonStacks ?? 0;
          defender.poisonHalfAtk = ev.defenderPoisonHalfAtk ?? defender.poisonHalfAtk ?? 0;
          defender.parryTurns = ev.defenderParryTurns ?? defender.parryTurns ?? 0;
          defender.dead = ev.defenderDead;
          if (Array.isArray(ev.defenderPresentQueue)) {
            defender.presentQueue = [...ev.defenderPresentQueue];
            defender.atk = ev.defenderAtk ?? defender.atk;
            defender.presentFrontTurnCounter = ev.defenderPresentFrontTurnCounter ?? 0;
            if (!defender.dead && defender.presentQueue.length > 0) {
              defender.svg = getPresentBoxSvg(defender.presentQueue[0]);
            }
          }
          if (!ev.defenderDead && ev.chosenSpell) {
            if (ev.chosenSpell.burnTurns > 0) defender.burnTurns = ev.chosenSpell.burnTurns;
            if (ev.chosenSpell.iceTurns > 0) defender.iceTurns = ev.chosenSpell.iceTurns;
            if (ev.chosenSpell.stunTurns > 0) defender.stunTurns = ev.chosenSpell.stunTurns;
          }
          if (typeof ev.defenderBurnTurns === 'number') {
            defender.burnTurns = ev.defenderBurnTurns;
          }
          if (typeof ev.defenderHeavyBurnChanceTurns === 'number') {
            defender.heavyBurnChanceTurns = ev.defenderHeavyBurnChanceTurns;
          }
          if (typeof ev.defenderStunTurns === 'number') {
            defender.stunTurns = ev.defenderStunTurns;
          }
          if (!ev.defenderDead && ev.isYellowThunderLaser) {
            defender.stunTurns = Math.max(defender.stunTurns || 0, 1);
          }
          if (!ev.defenderDead && ev.isIcicleAttack) {
            applyIcicleAttackDebuffs(defender);
          }
        }
        const isStrongHit =
          (ev.isPlayerAttacker && (ev.typingMultiplier || 1) > 1) ||
          ev.isLaserShot ||
          ev.isDragonGlider ||
          ev.isRedLaserShot ||
          ev.isYellowLaserShot ||
          ev.isYellowThunderLaser ||
          ev.isIcicleAttack ||
          Boolean(ev.titanDebuffRes?.applied) ||
          Boolean(ev.chillRes?.frozeTriggered) ||
          Boolean(ev.chosenSpell) ||
          ev.isRubberCrit ||
          ev.isSuperJump ||
          ev.isBushAttack;
        playAttackHitSound(profile.volume, isStrongHit);
        if (ev.defenderDead) playKnockoutSound(profile.volume);
        renderBattleUnits();

        if (ev.chosenSpell && !ev.defenderDead) {
          if (ev.chosenSpell.id === 'fire') spawnUnitFxOverlay(ev.defenderUid, 'burn-burst');
          else if (ev.chosenSpell.id === 'ice') spawnUnitFxOverlay(ev.defenderUid, 'ice-burst');
          else if (ev.chosenSpell.id === 'thunder') spawnUnitFxOverlay(ev.defenderUid, 'thunder-burst');
        } else if ((ev.isYellowThunderLaser || ev.isDragonGlider) && !ev.defenderDead) {
          spawnUnitFxOverlay(ev.defenderUid, 'thunder-burst');
        } else if (ev.isIcicleAttack && !ev.defenderDead) {
          spawnUnitFxOverlay(ev.defenderUid, 'ice-burst');
        }

        let dmgLabel = `-${formatStat(ev.dmg)}`;
        if (ev.isLaserShot) dmgLabel += ' (レーザー2.5倍!)';
        else if (ev.isDragonGlider) dmgLabel += ' (ドラゴングライダー1.75倍!)';
        else if (ev.isRedLaserShot) dmgLabel += ' (赤レーザー!)';
        else if (ev.isYellowThunderLaser) dmgLabel += ' (雷レーザー!)';
        else if (ev.isYellowLaserShot) dmgLabel += ' (黄レーザー!)';
        else if (ev.isIcicleAttack) dmgLabel += ' (つららアタック!)';
        else if (ev.isTitanPresentBox) dmgLabel += ' (プレゼント砲!)';
        else if (ev.chosenSpell) dmgLabel += ` (${ev.chosenSpell.label}!)`;
        else if (ev.isRubberCrit) dmgLabel += ' (1.5倍!)';
        else if (ev.isPlayerAttacker && (ev.typingMultiplier || 1) > 1) {
          dmgLabel += ` (×${ev.typingMultiplier.toFixed(1)})`;
        }
        if (ev.wasHalved) dmgLabel += ' (半減)';

        const dmgPopupClass =
          ev.isLaserShot
            ? 'battle-float-laser'
            : ev.isRedLaserShot
              ? 'battle-float-red-laser'
              : ev.isYellowLaserShot || ev.isYellowThunderLaser || ev.isDragonGlider
                ? 'battle-float-thunder'
                : ev.isFrostShot || ev.isIcicleAttack
                  ? 'battle-float-ice'
                  : ev.chosenSpell
                    ? ev.chosenSpell.id === 'fire'
                      ? 'battle-float-fire'
                      : ev.chosenSpell.id === 'ice'
                        ? 'battle-float-ice'
                        : 'battle-float-thunder'
                    : isStrongHit
                      ? 'battle-float-crit'
                      : 'battle-float-dmg';

        showUnitImpactAndPopup(ev.defenderUid, dmgLabel, dmgPopupClass, true, fxSpec.burstVariant || 'normal');
        if (ev.bypassedByPierce) {
          spawnUnitFxOverlay(ev.defenderUid, 'parry-pierce');
          showUnitImpactAndPopup(ev.defenderUid, '貫通! パリィ無効', 'battle-float-laser', false);
        } else if (!ev.defenderDead && ev.dragonGliderApplied) {
          showUnitImpactAndPopup(ev.defenderUid, '😱 絶望感! スタン(1ターン)!', 'battle-float-thunder', false);
        } else if (!ev.defenderDead && ev.isIcicleAttack) {
          showUnitImpactAndPopup(ev.defenderUid, 'スタン(1T) & 攻75%(2T)!', 'battle-float-ice', false);
        } else if (!ev.defenderDead && ev.isYellowThunderLaser) {
          showUnitImpactAndPopup(ev.defenderUid, 'スタン (1ターン)!', 'battle-float-thunder', false);
        } else if (!ev.defenderDead && ev.chosenSpell) {
          if (ev.chosenSpell.id === 'fire') {
            showUnitImpactAndPopup(ev.defenderUid, '火状態 (2ターン)!', 'battle-float-fire', false);
          } else if (ev.chosenSpell.id === 'ice') {
            showUnitImpactAndPopup(ev.defenderUid, '氷状態 (3ターン)!', 'battle-float-ice', false);
          } else if (ev.chosenSpell.id === 'thunder') {
            showUnitImpactAndPopup(ev.defenderUid, 'スタン (1ターン)!', 'battle-float-thunder', false);
          }
        } else if (!ev.defenderDead && ev.isFrostShot && ev.chillRes) {
          if (ev.chillRes.frozeTriggered) {
            spawnUnitFxOverlay(ev.defenderUid, 'ice-freeze');
            showUnitImpactAndPopup(ev.defenderUid, '寒気MAX! 凍結(2T)!', 'battle-float-ice', false);
          } else if (ev.chillRes.applied) {
            spawnUnitFxOverlay(ev.defenderUid, 'frost-chill');
            showUnitImpactAndPopup(
              ev.defenderUid,
              `寒気 ${Math.round(ev.chillRes.chillGauge * 100)}%`,
              'battle-float-ice',
              false
            );
          } else if (ev.chillRes.blockedByFreeze) {
            showUnitImpactAndPopup(ev.defenderUid, '凍結中(寒気無効)', 'battle-float-ice', false);
          }
        }
        if (!ev.defenderDead && ev.titanDebuffRes?.applied) {
          showUnitImpactAndPopup(ev.defenderUid, ev.titanDebuffRes.label, 'battle-float-present', false);
        }
        if (!ev.defenderDead && ev.poisonRes?.applied) {
          spawnUnitFxOverlay(ev.defenderUid, 'poison-burst');
          showUnitImpactAndPopup(
            ev.defenderUid,
            `☠️ 毒状態 ×${ev.poisonRes.multiplier} (${formatStat(ev.poisonRes.damage)}/T)!`,
            'battle-float-poison',
            false
          );
        }
        if (ev.poppedPresentColors?.length > 0 && !ev.defenderDead) {
          showUnitImpactAndPopup(ev.defenderUid, 'プレゼント交代!', 'battle-float-shield', false);
        }
      }
      continue;
    }

    if (ev.type === 'titan_admin_first_aoe') {
      const attacker = findPartyLocalUnit(ev.attackerUid);
      if (attacker) {
        attacker.usedFirstAoeAttack = true;
        attacker.attacksMade = (attacker.attacksMade || 0) + 1;
        if ((attacker.atkBuffTurns || 0) > 0) {
          attacker.atkBuffTurns -= 1;
          if (attacker.atkBuffTurns === 0) attacker.atkBuffMultiplier = 1;
        }
        consumePresentAtkBuff(attacker);
      }
      const attEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${ev.attackerUid}"]`);
      if (attEl) {
        attEl.classList.add(ev.isPlayerAttacker ? 'battle-unit-lunge-left' : 'battle-unit-lunge-right');
      }
      for (const hit of ev.hits || []) {
        spawnProjectileFx(ev.isPlayerAttacker, 'banhammer', ev.attackerUid, hit.targetUid);
        spawnThunderBoltFx(hit.targetUid);
      }
      await battleDelay(240);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;

      let anyKilled = false;
      for (const hit of ev.hits || []) {
        const target = findPartyLocalUnit(hit.targetUid);
        if (target && !hit.parried) {
          target.hp = hit.defenderHp;
          target.shieldHp = hit.defenderShieldHp ?? 0;
          target.dead = Boolean(hit.defenderDead);
          if (Array.isArray(hit.defenderPresentQueue)) {
            target.presentQueue = [...hit.defenderPresentQueue];
            target.atk = hit.defenderAtk ?? target.atk;
            target.presentFrontTurnCounter = hit.defenderPresentFrontTurnCounter ?? 0;
            if (!target.dead && target.presentQueue.length > 0) {
              target.svg = getPresentBoxSvg(target.presentQueue[0]);
            }
          }
          if (hit.defenderDead) anyKilled = true;
        } else if (hit.parried && attacker && typeof hit.attackerHp !== 'undefined') {
          attacker.hp = hit.attackerHp;
          attacker.shieldHp = hit.attackerShieldHp ?? attacker.shieldHp ?? 0;
          attacker.dead = Boolean(hit.attackerDead);
          if (hit.attackerDead) anyKilled = true;
        }
      }
      playAttackHitSound(profile.volume, true);
      if (anyKilled) playKnockoutSound(profile.volume);
      renderBattleUnits();
      showUnitImpactAndPopup(
        ev.attackerUid,
        (ev.shotIndex || 0) === 0 ? '💥 バンハンマー全体制裁!' : `⚡ 2連撃目 (${(ev.shotIndex || 0) + 1}/2)!`,
        'battle-float-crit',
        false
      );
      for (const hit of ev.hits || []) {
        if (hit.parried) {
          spawnUnitFxOverlay(hit.targetUid, 'parry-slash');
          if ((hit.reflectedDmg || 0) > 0) {
            spawnProjectileFx(!ev.isPlayerAttacker, 'parry', hit.targetUid, ev.attackerUid);
            showUnitImpactAndPopup(
              ev.attackerUid,
              `-${formatStat(hit.reflectedDmg)} (パリィ返し!)`,
              'battle-float-dmg',
              true,
              'parry'
            );
          } else {
            showUnitImpactAndPopup(hit.targetUid, '🛡 パリィ無効!', 'battle-float-parry', false);
          }
        } else {
          showUnitImpactAndPopup(
            hit.targetUid,
            `-${formatStat(hit.dmg)} (初回全体!)${hit.wasHalved ? ' (半減)' : ''}`,
            'battle-float-crit',
            true,
            'banhammer'
          );
        }
      }
      await battleDelay(230);
      continue;
    }

    if (ev.type === 'parry_expired') {
      for (const uid of ev.unitUids || []) {
        const unit = findPartyLocalUnit(uid);
        if (unit) unit.parryTurns = 0;
      }
      renderBattleUnits();
      continue;
    }

    if (ev.type === 'tree_clear') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.growthStage = 'none';
        renderBattleUnits();
        showUnitImpactAndPopup(
          unit.uid,
          ev.prevGrowthStage === 'sprout' ? '子葉が消えた...' : '種が消えた...',
          'battle-float-miss',
          false
        );
      }
      continue;
    }

    if (ev.type === 'snow_sponge_revive') {
      await battleDelay(220);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.revived = true;
        unit.dead = false;
        unit.hp = ev.hp;
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(unit.uid, 'heal');
        showUnitImpactAndPopup(unit.uid, `復活! HP ${formatStat(unit.hp)}`, 'battle-float-heal', false);
      }
      continue;
    }

    if (ev.type === 'snow_ball_recoil') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.hp = ev.hp;
        unit.shieldHp = ev.remainingShield ?? unit.shieldHp ?? 0;
        unit.dead = Boolean(ev.dead);
      }
      renderBattleUnits();
      playAttackHitSound(profile.volume, false);
      showUnitImpactAndPopup(
        ev.unitUid,
        `-${formatStat(ev.damage)} (反動25%)`,
        'battle-float-dmg',
        true
      );
      if (ev.dead) playKnockoutSound(profile.volume);
      await battleDelay(220);
      continue;
    }

    if (ev.type === 'sponge_revive' || ev.type === 'titan_sponge_revive') {
      await battleDelay(220);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.revived = true;
        unit.dead = false;
        unit.hp = ev.hp;
        renderBattleUnits();
        playHealSound(profile.volume);
        spawnUnitFxOverlay(unit.uid, 'heal');
        showUnitImpactAndPopup(unit.uid, `復活! HP ${formatStat(unit.hp)}`, 'battle-float-heal', false);
      }
      continue;
    }

    if (ev.type === 'wood_wall_summon' && ev.wallUnit) {
      await battleDelay(200);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      const summoner = findPartyLocalUnit(ev.summonerUid);
      const wallUnit = hydratePartyUnitSvg(ev.wallUnit);
      if (summoner) {
        const team = battleState.playerTeam.includes(summoner)
          ? battleState.playerTeam
          : battleState.enemyTeam;
        if (!team.some((u) => u.uid === wallUnit.uid)) {
          const idx = team.indexOf(summoner);
          team.splice(idx >= 0 ? idx + 1 : 0, 0, wallUnit);
        }
      }
      renderBattleUnits();
      playHealSound(profile.volume);
      showUnitImpactAndPopup(wallUnit.uid, `壁召喚! HP ${formatStat(wallUnit.hp)}`, 'battle-float-shield', false);
      continue;
    }

    if (ev.type === 'evo_titan_minions_spawn' && Array.isArray(ev.minions)) {
      await battleDelay(200);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      const parent = findPartyLocalUnit(ev.parentUid);
      const hydratedMinions = ev.minions.map(hydratePartyUnitSvg);
      if (parent) {
        const team = battleState.playerTeam.includes(parent)
          ? battleState.playerTeam
          : battleState.enemyTeam;
        const idx = team.indexOf(parent);
        const toInsert = hydratedMinions.filter((m) => !team.some((u) => u.uid === m.uid));
        if (toInsert.length > 0) {
          team.splice(idx >= 0 ? idx + 1 : team.length, 0, ...toInsert);
        }
      }
      renderBattleUnits();
      playOpenSound(profile.volume);
      for (const m of hydratedMinions) {
        spawnUnitFxOverlay(m.uid, 'charge-flare', 'blue');
      }
      showUnitImpactAndPopup(ev.parentUid, '👥 子分2体召喚!', 'battle-float-thunder', false);
      continue;
    }

    if (ev.type === 'spear_death_strike') {
      await battleDelay(180);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      let anyKilled = false;
      for (const s of ev.strikes || []) {
        const target = findPartyLocalUnit(s.targetUid);
        if (target) {
          target.hp = s.targetHp;
          target.shieldHp = s.remainingShield ?? 0;
          target.dead = s.targetDead;
          if (Array.isArray(s.targetPresentQueue)) {
            target.presentQueue = [...s.targetPresentQueue];
            target.atk = s.targetAtk ?? target.atk;
            target.presentFrontTurnCounter = s.targetPresentFrontTurnCounter ?? 0;
            if (!target.dead && target.presentQueue.length > 0) {
              target.svg = getPresentBoxSvg(target.presentQueue[0]);
            }
          }
          if (s.targetDead) anyKilled = true;
        }
      }
      if (anyKilled) playKnockoutSound(profile.volume);
      else playAttackHitSound(profile.volume, true);
      renderBattleUnits();
      showUnitImpactAndPopup(ev.unitUid, '奥まで貫く!', 'battle-float-spear', false);
      for (const s of ev.strikes || []) {
        const suffix = s.wasHalved ? ' (半減)' : '';
        showUnitImpactAndPopup(
          s.targetUid,
          `-${formatStat(s.damage)} (槍!)${suffix}`,
          'battle-float-spear',
          true
        );
      }
      continue;
    }

    if (ev.type === 'plastic_explosion') {
      const unitEl = battleScreenEl.querySelector(`.battle-unit[data-uid="${ev.unitUid}"]`);
      if (unitEl) unitEl.classList.add('battle-unit-swell');
      await battleDelay(200);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      const target = findPartyLocalUnit(ev.targetUid);
      if (target) {
        target.hp = ev.targetHp;
        target.shieldHp = ev.remainingShield ?? 0;
        target.dead = ev.targetDead;
        if (Array.isArray(ev.targetPresentQueue)) {
          target.presentQueue = [...ev.targetPresentQueue];
          target.atk = ev.targetAtk ?? target.atk;
          target.presentFrontTurnCounter = ev.targetPresentFrontTurnCounter ?? 0;
          if (!target.dead && target.presentQueue.length > 0) {
            target.svg = getPresentBoxSvg(target.presentQueue[0]);
          }
        }
      }
      if (ev.targetDead) playKnockoutSound(profile.volume);
      else playAttackHitSound(profile.volume, true);
      renderBattleUnits();
      showUnitImpactAndPopup(ev.unitUid, '大爆発!', 'battle-float-boom', true, 'fire');
      showUnitImpactAndPopup(
        ev.targetUid,
        `-${formatStat(ev.damage)} (爆発!)`,
        'battle-float-boom',
        true,
        'fire'
      );
      continue;
    }

    if (ev.type === 'bench_bandage_heal') {
      for (const healed of ev.healedAllies || []) {
        const ally = findPartyLocalUnit(healed.uid);
        if (ally) ally.hp = healed.hp;
      }
      renderBattleUnits();
      playHealSound(profile.volume);
      spawnUnitFxOverlay(ev.bandageUid, 'heal');
      showUnitImpactAndPopup(
        ev.bandageUid,
        (ev.healedAllies || []).length > 0 ? '味方15%回復!' : '支援回復 (満タン)',
        'battle-float-heal',
        false
      );
      for (const healed of ev.healedAllies || []) {
        spawnHealWaveFx(ev.bandageUid, healed.uid);
        spawnUnitFxOverlay(healed.uid, 'heal');
        showUnitImpactAndPopup(healed.uid, `+${formatStat(healed.healed)} (支援!)`, 'battle-float-heal', false);
      }
      await battleDelay(240);
      continue;
    }

    if (ev.type === 'titan_eat') {
      const attacker = findPartyLocalUnit(ev.attackerUid);
      const target = findPartyLocalUnit(ev.targetUid);
      if (target) {
        target.eatenTurns = ev.turns || 2;
        target.eatenByUid = ev.attackerUid || '';
        target.eatenDigestDmg = ev.digestDmg || 1;
      }
      renderBattleUnits();
      playTitanEatSound(profile.volume);
      if (attacker) {
        showUnitImpactAndPopup(attacker.uid, 'ドリル捕食!', 'battle-float-titan', false);
      }
      if (target) {
        showUnitImpactAndPopup(
          target.uid,
          `食べた! (${target.eatenTurns}T捕食・攻50%)`,
          'battle-float-titan',
          true,
          'titan-eat'
        );
      }
      await battleDelay(260);
      continue;
    }

    if (ev.type === 'titan_digest_tick') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.hp = ev.hp;
        unit.shieldHp = ev.remainingShield ?? unit.shieldHp ?? 0;
        unit.dead = ev.dead;
        unit.eatenTurns = ev.remainingTurns || 0;
        if (ev.dead || ev.released) {
          unit.eatenByUid = '';
          unit.eatenDigestDmg = 0;
        }
      }
      renderBattleUnits();
      if (ev.dead) playKnockoutSound(profile.volume);
      else playAttackHitSound(profile.volume, false);
      showUnitImpactAndPopup(
        ev.unitUid,
        ev.released ? `-${formatStat(ev.damage)} (消化・解放)` : `-${formatStat(ev.damage)} (消化!)`,
        'battle-float-titan',
        true,
        'titan-eat'
      );
      await battleDelay(240);
      continue;
    }

    if (ev.type === 'santa_bench_support') {
      const santaUnit = findPartyLocalUnit(ev.santaUid);
      if (santaUnit) {
        santaUnit.benchTurnCounter = (Number(santaUnit.benchTurnCounter) || 0) + 1;
      }
      const target = findPartyLocalUnit(ev.targetUid);
      if (target) {
        if (ev.effect === 'stun') {
          target.stunTurns = Math.max(Number(target.stunTurns) || 0, ev.stunTurns || 1);
        } else if (ev.effect === 'atk_buff') {
          target.atkBuffTurns = Math.max(Number(target.atkBuffTurns) || 0, ev.atkBuffTurns || 2);
          target.atkBuffMultiplier = Math.max(Number(target.atkBuffMultiplier) || 1, ev.atkBuffMultiplier || 1.4);
        } else if (typeof ev.hp === 'number') {
          target.hp = ev.hp;
        }
      }
      renderBattleUnits();
      if (ev.effect === 'stun') {
        playOpenSound(profile.volume);
        if (ev.targetUid) {
          spawnThunderBoltFx(ev.targetUid);
          spawnUnitFxOverlay(ev.targetUid, 'thunder-burst');
        }
        showUnitImpactAndPopup(ev.santaUid, 'サンタ支援! スタン!', 'battle-float-thunder', false);
        if (ev.targetUid) {
          showUnitImpactAndPopup(ev.targetUid, ev.label || 'スタン(1T)!', 'battle-float-thunder', true, 'thunder');
        }
      } else if (ev.effect === 'atk_buff') {
        playOpenSound(profile.volume);
        if (ev.targetUid) {
          spawnHealWaveFx(ev.santaUid, ev.targetUid);
          spawnUnitFxOverlay(ev.targetUid, 'atk-buff');
        }
        showUnitImpactAndPopup(ev.santaUid, 'サンタ支援! 攻撃強化!', 'battle-float-crit', false);
        if (ev.targetUid) {
          showUnitImpactAndPopup(ev.targetUid, ev.label || '攻×1.4!', 'battle-float-crit', false);
        }
      } else {
        playHealSound(profile.volume);
        if (ev.targetUid) {
          spawnHealWaveFx(ev.santaUid, ev.targetUid);
          spawnUnitFxOverlay(ev.targetUid, 'heal');
        }
        showUnitImpactAndPopup(ev.santaUid, 'サンタ支援! 回復!', 'battle-float-heal', false);
        if (ev.targetUid) {
          showUnitImpactAndPopup(ev.targetUid, ev.label || '回復!', 'battle-float-heal', false);
        }
      }
      await battleDelay(240);
      continue;
    }

    if (ev.type === 'santa_death_hp_boost') {
      for (const allyUpd of ev.updatedAllies || []) {
        const ally = findPartyLocalUnit(allyUpd.uid);
        if (ally) {
          ally.maxHp = allyUpd.maxHp;
          ally.hp = allyUpd.hp;
        }
      }
      renderBattleUnits();
      playHealSound(profile.volume);
      showUnitImpactAndPopup(ev.unitUid, 'サンタ遺志! 全員最大HP+10%', 'battle-float-heal', false);
      for (const allyUpd of ev.updatedAllies || []) {
        spawnHealWaveFx(ev.unitUid, allyUpd.uid);
        spawnUnitFxOverlay(allyUpd.uid, 'heal');
        showUnitImpactAndPopup(
          allyUpd.uid,
          `+${formatStat(allyUpd.hpBonus)} 最大HP+10%`,
          'battle-float-heal',
          false
        );
      }
      await battleDelay(220);
      continue;
    }

    if (ev.type === 'present_ball_death') {
      if (ev.isPlayerUnit && ev.reward && battleState) {
        if (!Array.isArray(battleState.pendingPresentRewards)) {
          battleState.pendingPresentRewards = [];
        }
        battleState.pendingPresentRewards.push(ev.reward);
      }
      playOpenSound(profile.volume);
      showUnitImpactAndPopup(
        ev.unitUid,
        ev.isPlayerUnit ? (ev.reward?.label || '🎁 プレゼント報酬!') : 'プレゼント開封!',
        'battle-float-present',
        false
      );
      await battleDelay(180);
      continue;
    }

    if (ev.type === 'titan_present_debuffs_cleared') {
      for (const cleared of ev.clearedUnits || []) {
        const unit = findPartyLocalUnit(cleared.unitUid);
        if (unit) {
          unit.titanAtkDebuffPct = cleared.titanAtkDebuffPct ?? 0;
          unit.titanVulnPct = cleared.titanVulnPct ?? 0;
          unit.titanMissChancePct = cleared.titanMissChancePct ?? 0;
        }
      }
      renderBattleUnits();
      for (const cleared of ev.clearedUnits || []) {
        showUnitImpactAndPopup(cleared.unitUid, '🎁デバフ解除!', 'battle-float-heal', false);
      }
      continue;
    }

    if (ev.type === 'endless_wave_clear') {
      await battleDelay(320);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      syncLocalTeamsFromPartyPayload(payload.battle);
      battleState.wave = ev.nextWave || (battleState.wave || 1) + 1;
      battleState.roundIndex = ev.roundIndex;
      battleState.turn = 'player';
      battleState.currentWord = ev.currentWord;
      battleState.typedIndex = 0;
      Object.assign(battleState, resetTypingComboForNewWave(battleState));
      battleState.isResolvingTurn = false;
      updateLocalBestEndlessWave(battleState.wave);
      playVictoryFanfare(profile.volume);
      showAdminGrantToast(`Wave ${ev.clearedWave} クリア！ HP全快で Wave ${battleState.wave} へ！`);
      renderBattleTyping();
      renderBattleUnits();
      continue;
    }

    if (ev.type === 'enemy_turn_start') {
      battleState.turn = 'enemy';
      renderBattleHudStrip();
      await battleDelay(280);
      continue;
    }

    if (ev.type === 'next_word') {
      await battleDelay(200);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      syncLocalTeamsFromPartyPayload(payload.battle);
      battleState.roundIndex = ev.roundIndex;
      battleState.turn = 'player';
      battleState.currentWord = ev.currentWord;
      battleState.typedIndex = 0;
      Object.assign(battleState, prepareNextTypingWord(battleState));
      battleState.isResolvingTurn = false;
      renderBattleTyping();
      renderBattleUnits();
      continue;
    }

    if (ev.type === 'battle_end') {
      handledBattleEnd = true;
      syncLocalTeamsFromPartyPayload(payload.battle);
      renderBattleUnits();
      await battleDelay(360);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
      openPartyBattleResultModal(ev.winner === 'player');
      return;
    }
  }

  if (payload.battle) {
    syncLocalTeamsFromPartyPayload(payload.battle);
  }
  if (payload.finished && !handledBattleEnd) {
    openPartyBattleResultModal(payload.winner === 'player');
  } else if (!payload.finished) {
    battleState.roundIndex = payload.roundIndex;
    battleState.turn = 'player';
    if (payload.battle?.currentWord && battleState.currentWord?.romaji !== payload.battle.currentWord.romaji) {
      battleState.currentWord = payload.battle.currentWord;
      battleState.typedIndex = 0;
      Object.assign(battleState, prepareNextTypingWord(battleState));
    }
    battleState.isResolvingTurn = false;
    renderBattleTyping();
    renderBattleUnits();
  }
}

async function animatePartySelfDestructEvent(payload) {
  if (
    !battleState ||
    !battleState.isParty ||
    battleState.battleId !== payload.battleId ||
    currentScreen !== 'battle'
  ) {
    return;
  }
  const sessionId = battleState.sessionId;
  const events = Array.isArray(payload.events) ? payload.events : [];
  for (const ev of events) {
    if (ev.type === 'unit_self_destruct' || ev.type === 'titan_admin_self_destruct') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.hp = 0;
        unit.shieldHp = 0;
        unit.dead = true;
      }
      playKnockoutSound(profile.volume);
      if (ev.unitUid) {
        spawnUnitFxOverlay(ev.unitUid, 'burn-burst');
      }
      renderBattleUnits();
      if (ev.unitUid) {
        showUnitImpactAndPopup(ev.unitUid, '💥 自滅!', 'battle-float-boom', true, 'banhammer');
      }
      await battleDelay(320);
      if (!battleState || battleState.sessionId !== sessionId || currentScreen !== 'battle') return;
    }
  }
  if (payload.battle) {
    syncLocalTeamsFromPartyPayload(payload.battle);
  }
  if (payload.ended) {
    openPartyBattleResultModal(payload.winner === 'player');
  } else {
    battleState.turn = 'player';
    if (payload.battle?.currentWord && battleState.currentWord?.romaji !== payload.battle.currentWord.romaji) {
      battleState.currentWord = payload.battle.currentWord;
      battleState.typedIndex = 0;
      Object.assign(battleState, prepareNextTypingWord(battleState));
    }
    battleState.isResolvingTurn = false;
    renderBattleTyping();
    renderBattleUnits();
  }
}

async function animatePartyMistakeEvent(payload) {
  if (
    !battleState ||
    !battleState.isParty ||
    battleState.battleId !== payload.battleId ||
    currentScreen !== 'battle'
  ) {
    return;
  }
  const events = Array.isArray(payload.events) ? payload.events : [];
  for (const ev of events) {
    if (ev.type === 'oneshot_mistake') {
      const unit = findPartyLocalUnit(ev.unitUid);
      if (unit) {
        unit.hp = ev.hp;
        unit.dead = ev.dead;
        renderBattleUnits();
        showUnitImpactAndPopup(
          unit.uid,
          ev.penalty?.lostAtkBoost ? '-1 (ミス! 攻×1.1消滅)' : '-1 (ミス!)',
          'battle-float-dmg',
          true
        );
        if (ev.dead) {
          playKnockoutSound(profile.volume);
        }
      }
    }
  }
  if (payload.battle) {
    syncLocalTeamsFromPartyPayload(payload.battle);
    renderBattleUnits();
  }
  if (payload.ended) {
    await battleDelay(360);
    if (!battleState || !battleState.isParty || currentScreen !== 'battle') return;
    openPartyBattleResultModal(payload.winner === 'player');
  }
}

function handleTypingChar(rawChar) {
  if (
    currentScreen !== 'battle' ||
    isMatchmaking ||
    !battleState ||
    battleState.isResolvingTurn ||
    battleState.turn !== 'player' ||
    !noticeModal.classList.contains('hidden') ||
    !settingsModal.classList.contains('hidden') ||
    !ballDetailModal.classList.contains('hidden') ||
    !battleResultModal.classList.contains('hidden') ||
    !enemyGuideModal.classList.contains('hidden') ||
    !nextBallGuideModal.classList.contains('hidden') ||
    (materialGuideModal && !materialGuideModal.classList.contains('hidden')) ||
    !battleResumeModal.classList.contains('hidden') ||
    !magicianChoiceModal.classList.contains('hidden') ||
    !surveyModal.classList.contains('hidden') ||
    (newsModal && !newsModal.classList.contains('hidden')) ||
    (eventModal && !eventModal.classList.contains('hidden')) ||
    !adminCrownModal.classList.contains('hidden') ||
    !adminCommandModal.classList.contains('hidden') ||
    !presenceModal.classList.contains('hidden') ||
    (crateOpenModal && !crateOpenModal.classList.contains('hidden')) ||
    (equipItemDetailModal && !equipItemDetailModal.classList.contains('hidden')) ||
    (giftModal && !giftModal.classList.contains('hidden')) ||
    (tradeRoomModal && !tradeRoomModal.classList.contains('hidden')) ||
    (marketSellModal && !marketSellModal.classList.contains('hidden')) ||
    (marketBuyConfirmModal && !marketBuyConfirmModal.classList.contains('hidden')) ||
    (storyPlayerModal && !storyPlayerModal.classList.contains('hidden')) ||
    (storyPrepModal && !storyPrepModal.classList.contains('hidden')) ||
    (storyArchiveModal && !storyArchiveModal.classList.contains('hidden')) ||
    (newYearPrepModal && !newYearPrepModal.classList.contains('hidden'))
  ) {
    return;
  }

  const ch = rawChar.toLowerCase();
  if (!/^[a-z-]$/.test(ch)) return;

  const word = battleState.currentWord;
  const expected = word.romaji[battleState.typedIndex];
  if (ch === expected) {
    battleState.typedIndex += 1;
    battleTypingBox.classList.remove('typing-error-flash');

    const livingClockBalls = (battleState.playerTeam || []).filter(
      (u) => u && !u.dead && getBaseBallId(u.ballId) === 'clock_ball'
    );
    let clockUpdated = false;
    let clockTriggered = false;
    for (const clockUnit of livingClockBalls) {
      const tickRes = advanceClockBallTick(clockUnit);
      clockUpdated = true;
      if (tickRes.triggered) {
        clockTriggered = true;
        spawnUnitFxOverlay(clockUnit.uid, 'alarm-ring');
        if (battleState.isParty) {
          playClockAlarmSound(profile.volume);
          showUnitImpactAndPopup(clockUnit.uid, '⏰ 爆音アラーム!', 'battle-float-thunder', false);
          submitPartyClockAlarm(battleState.partyRoomId, { battleId: battleState.battleId }).catch(() => {});
        } else {
          const enemyFront = findFrontTarget(battleState.enemyTeam);
          if (enemyFront && !enemyFront.dead) {
            applyClockAlarmDebuff(enemyFront);
            spawnUnitFxOverlay(enemyFront.uid, 'thunder-burst');
            showUnitImpactAndPopup(
              enemyFront.uid,
              'スタン(1T) & 攻60%(2T)!',
              'battle-float-thunder',
              true,
              'thunder'
            );
          }
          playClockAlarmSound(profile.volume);
          showUnitImpactAndPopup(clockUnit.uid, '⏰ 爆音アラーム!', 'battle-float-thunder', false);
        }
      }
    }
    if (clockUpdated) {
      renderBattleUnits();
    }

    if (battleState.typedIndex >= word.romaji.length) {
      const completed = completeTypingWord(battleState);
      Object.assign(battleState, completed.state);
      playSaveSound(profile.volume);

      if (battleState.isParty) {
        battleState.isResolvingTurn = true;
        renderBattleTyping();
        const pendingSessionId = battleState.sessionId;
        const pendingBattleId = battleState.battleId;
        const pendingRoundIndex = battleState.roundIndex;
        const pendingRoomId = battleState.partyRoomId;
        if (partyTurnWatchdogTimer) {
          clearTimeout(partyTurnWatchdogTimer);
          partyTurnWatchdogTimer = null;
        }
        partyTurnWatchdogTimer = setTimeout(() => {
          partyTurnWatchdogTimer = null;
          if (
            !battleState ||
            !battleState.isParty ||
            battleState.sessionId !== pendingSessionId ||
            battleState.roundIndex !== pendingRoundIndex ||
            !battleState.isResolvingTurn ||
            battleState.turn === 'finished'
          ) {
            return;
          }
          fetchPartyRoomState(pendingRoomId)
            .then((syncRes) => {
              if (
                !battleState ||
                !battleState.isParty ||
                battleState.sessionId !== pendingSessionId ||
                battleState.turn === 'finished'
              ) {
                return;
              }
              if (syncRes.ok && syncRes.data) {
                if (syncRes.data.room) {
                  currentPartyRoom = syncRes.data.room;
                }
                const latestBattle = syncRes.data.battle;
                if (latestBattle && latestBattle.battleId === pendingBattleId) {
                  if (latestBattle.status === 'finished') {
                    syncLocalTeamsFromPartyPayload(latestBattle);
                    renderBattleUnits();
                    openPartyBattleResultModal(latestBattle.winner === 'player');
                    return;
                  }
                  if (latestBattle.status === 'aborted') {
                    openPartyAbortedResultModal(latestBattle.leftMemberName);
                    return;
                  }
                  if (Number(latestBattle.roundIndex) > pendingRoundIndex) {
                    syncLocalTeamsFromPartyPayload(latestBattle);
                    battleState.roundIndex = Number(latestBattle.roundIndex);
                    battleState.turn = 'player';
                    if (latestBattle.currentWord) {
                      battleState.currentWord = latestBattle.currentWord;
                    }
                    battleState.typedIndex = 0;
                    Object.assign(battleState, prepareNextTypingWord(battleState));
                    battleState.isResolvingTurn = false;
                    renderBattleTyping();
                    renderBattleUnits();
                    return;
                  }
                }
              }
              if (battleState.roundIndex === pendingRoundIndex && battleState.isResolvingTurn) {
                battleState.isResolvingTurn = false;
                renderBattleHudStrip();
              }
            })
            .catch(() => {
              if (
                battleState &&
                battleState.sessionId === pendingSessionId &&
                battleState.roundIndex === pendingRoundIndex &&
                battleState.isResolvingTurn
              ) {
                battleState.isResolvingTurn = false;
                renderBattleHudStrip();
              }
            });
        }, 3000);

        submitPartyWordComplete(pendingRoomId, {
          battleId: pendingBattleId,
          roundIndex: pendingRoundIndex,
          typingMultiplier: completed.multiplier,
          hadMistake: completed.hadMistake,
          actionMode: battleState.blizzardActionMode === 'charge' ? 'charge' : 'attack',
        })
          .then((res) => {
            if (!battleState || battleState.sessionId !== pendingSessionId || battleState.turn === 'finished') {
              return;
            }
            if (res.ok && res.data?.roundPayload) {
              handlePartySseEvent(res.data.roundPayload);
              return;
            }
            if (res.ok && res.data?.alreadyResolved && res.data?.battle) {
              if (res.data.room) currentPartyRoom = res.data.room;
              const latest = res.data.battle;
              if (latest.status === 'finished') {
                syncLocalTeamsFromPartyPayload(latest);
                renderBattleUnits();
                openPartyBattleResultModal(latest.winner === 'player');
              } else if (Number(latest.roundIndex) > pendingRoundIndex) {
                syncLocalTeamsFromPartyPayload(latest);
                battleState.roundIndex = Number(latest.roundIndex);
                battleState.turn = 'player';
                if (latest.currentWord) battleState.currentWord = latest.currentWord;
                battleState.typedIndex = 0;
                Object.assign(battleState, prepareNextTypingWord(battleState));
                battleState.isResolvingTurn = false;
                renderBattleTyping();
                renderBattleUnits();
              }
              return;
            }
            if (!res.ok && battleState.isParty && battleState.turn !== 'finished') {
              battleState.isResolvingTurn = false;
              renderBattleHudStrip();
            }
          })
          .catch(() => {
            if (battleState && battleState.sessionId === pendingSessionId && battleState.isParty && battleState.turn !== 'finished') {
              battleState.isResolvingTurn = false;
              renderBattleHudStrip();
            }
          });
        return;
      }

      if (!completed.hadMistake) {
        const frontPlayer = findFrontAttacker(battleState.playerTeam);
        const oneShotRes = applyOneShotPerfect(frontPlayer);
        if (oneShotRes.triggered) {
          renderBattleUnits();
          if (oneShotRes.healed > 0) {
            spawnUnitFxOverlay(frontPlayer.uid, 'heal');
          }
          const boostLabel = oneShotRes.atkBoostApplied ? '攻×1.1!' : '攻×1.1維持';
          showUnitImpactAndPopup(
            frontPlayer.uid,
            oneShotRes.healed > 0
              ? `+${formatStat(oneShotRes.healed)}HP ${boostLabel}`
              : boostLabel,
            'battle-float-oneshot',
            false
          );
        }
      }

      renderBattleTyping();
      saveActiveBattleSnapshot();
      resolveCombatRound(completed.multiplier).catch((err) => {
        console.error('[resolveCombatRound] unhandled:', err);
        if (battleState) battleState.isResolvingTurn = false;
      });
    } else {
      if (!clockTriggered) {
        playClickSound(profile.volume);
      }
      renderBattleTyping();
      saveActiveBattleSnapshot();
    }
  } else {
    const mistake = applyTypingMistake(battleState);
    Object.assign(battleState, mistake.state);
    playErrorSound(profile.volume);
    renderBattleHudStrip();
    if (mistake.outcome !== 'no_shield_miss' && typingShieldEmblem) {
      typingShieldEmblem.classList.remove('typing-shield-hit');
      void typingShieldEmblem.offsetWidth;
      typingShieldEmblem.classList.add('typing-shield-hit');
    }
    battleTypingBox.classList.add('typing-error-flash');
    if (typingErrorTimer) clearTimeout(typingErrorTimer);
    typingErrorTimer = setTimeout(() => {
      battleTypingBox.classList.remove('typing-error-flash');
    }, 180);

    if (battleState.isParty) {
      const frontPlayer = findFrontAttacker(battleState.playerTeam);
      if (frontPlayer && getBaseBallId(frontPlayer.ballId) === 'one_shot_ball') {
        submitPartyMistake(battleState.partyRoomId, {
          battleId: battleState.battleId,
          roundIndex: battleState.roundIndex,
        })
          .then((res) => {
            if (res.ok && res.data?.mistakePayload) {
              handlePartySseEvent(res.data.mistakePayload);
            }
          })
          .catch(() => {});
      }
      return;
    }

    const frontPlayer = findFrontAttacker(battleState.playerTeam);
    const oneShotPenalty = applyOneShotMistake(frontPlayer);
    if (oneShotPenalty.triggered) {
      renderBattleUnits();
      showUnitImpactAndPopup(
        frontPlayer.uid,
        oneShotPenalty.lostAtkBoost ? '-1 (ミス! 攻×1.1消滅)' : '-1 (ミス!)',
        'battle-float-dmg',
        true
      );
      if (oneShotPenalty.died) {
        resolveOneShotMistakeDefeat(frontPlayer, battleState.sessionId).catch((err) => {
          console.error('[resolveOneShotMistakeDefeat] unhandled:', err);
          if (battleState) battleState.isResolvingTurn = false;
        });
        return;
      }
    }
    saveActiveBattleSnapshot();
  }
}

function enterPartyBattleScreen(serverBattle) {
  if (!serverBattle) return;
  if (
    battleState &&
    battleState.isParty &&
    battleState.battleId === serverBattle.battleId &&
    currentScreen === 'battle'
  ) {
    if (Number(serverBattle.roundIndex) > Number(battleState.roundIndex)) {
      syncLocalTeamsFromPartyPayload(serverBattle);
      battleState.roundIndex = Number(serverBattle.roundIndex);
      battleState.turn = 'player';
      if (serverBattle.currentWord) {
        battleState.currentWord = serverBattle.currentWord;
      }
      battleState.typedIndex = 0;
      Object.assign(battleState, prepareNextTypingWord(battleState));
      battleState.isResolvingTurn = false;
      renderBattleTyping();
      renderBattleUnits();
    }
    return;
  }

  isMatchmaking = false;
  resolvePendingMagicianChoice(null);
  clearActiveBattleSnapshot();
  battleResultModal.classList.add('hidden');
  if (matchmakingOverlay) {
    matchmakingOverlay.classList.remove('is-visible');
    matchmakingOverlay.classList.add('hidden');
  }
  if (matchmakingTextEl) {
    matchmakingTextEl.textContent = '相手を探しています';
  }
  if (partyTurnWatchdogTimer) {
    clearTimeout(partyTurnWatchdogTimer);
    partyTurnWatchdogTimer = null;
  }

  battleSessionCounter += 1;
  const hydrated = hydratePartyBattleState(serverBattle);
  battleState = {
    sessionId: battleSessionCounter,
    partyRoomId: currentPartyRoom?.roomId || serverBattle.roomId || '',
    ...hydrated,
    typedIndex: 0,
    ...createInitialTypingComboState(),
    turn: 'player',
    isResolvingTurn: false,
    isParty: true,
  };
  partyAnimQueue = Promise.resolve();
  lastHandledPartyRoundKey = '';
  lastHandledPartyMistakeKey = '';
  lastHandledPartySelfDestructKey = '';
  currentScreen = 'battle';
  applyScreenVisibility();
  battleFxLayer.innerHTML = '';
  renderBattleSpeed();
  renderBattleTyping();
  renderBattleUnits();
  renderBattleKeyboardVisibility();
  renderBoostTimerWidget();
  renderPartyChat();
  if (!profile.buttonKeyboard) {
    setTimeout(() => {
      mobileTypingInput.focus();
    }, 40);
  }
}

let pendingBattleMode = 'vs';
let pendingBattleStartWave = 1;
let pendingStoryDifficulty = 'normal';
let activeStoryDifficulty = 'normal';

function startVsMatchmaking(mode = 'vs', startWave = 1, storyDifficulty = 'normal') {
  if (isMatchmaking) return;
  pendingBattleMode = mode;
  pendingStoryDifficulty = mode === 'story' && storyDifficulty === 'hard' ? 'hard' : 'normal';
  pendingBattleStartWave =
    mode === 'endless'
      ? normalizeEndlessStartWave(startWave, profile.endlessBestWave)
      : mode === 'story'
        ? Math.max(1, Math.min(GRASSLAND_TOTAL_STAGES, Math.floor(Number(startWave) || 1)))
        : 1;
  isMatchmaking = true;
  resolvePendingMagicianChoice(null);
  clearActiveBattleSnapshot();
  battleResultModal.classList.add('hidden');
  if (matchmakingTextEl) {
    matchmakingTextEl.textContent =
      pendingBattleMode === 'story'
        ? pendingStoryDifficulty === 'hard'
          ? `ハード 草原 ステージ${pendingBattleStartWave} 開始！`
          : `草原 ステージ${pendingBattleStartWave} 開始！`
        : pendingBattleMode === 'endless'
          ? pendingBattleStartWave > 1
            ? `Wave ${pendingBattleStartWave} から挑戦！`
            : 'エンドレスモード開始！'
          : pendingBattleMode === 'xmas_nightmare'
            ? 'クリスマスバトル（ナイトメア）開始！'
            : pendingBattleMode === 'xmas_hard'
              ? 'クリスマスバトル（ハード）開始！'
              : pendingBattleMode === 'xmas_normal'
                ? 'クリスマスバトル（ノーマル）開始！'
                : pendingBattleMode === 'xmas_easy'
                  ? 'クリスマスバトル（イージー）開始！'
                  : '相手を探しています';
  }
  playOpenSound(profile.volume);

  matchmakingOverlay.classList.remove('hidden');
  void matchmakingOverlay.offsetWidth;
  matchmakingOverlay.classList.add('is-visible');

  // Fade in (~220ms) -> prepare Battle Screen -> wait 0.5s -> fade out
  setTimeout(() => {
    setScreen('battle');
    setTimeout(() => {
      matchmakingOverlay.classList.remove('is-visible');
      setTimeout(() => {
        matchmakingOverlay.classList.add('hidden');
        isMatchmaking = false;
        renderBoostTimerWidget();
      }, 240);
    }, 500);
  }, 220);
}

function applyScreenVisibility() {
  const isHome = currentScreen === 'home';
  const isMode = currentScreen === 'mode';
  const isEndless = currentScreen === 'endless';
  const isStory = currentScreen === 'story';
  const isParty = currentScreen === 'party';
  const isShop = currentScreen === 'shop';
  const isUpgrade = currentScreen === 'upgrade';
  const isIndex = currentScreen === 'index';
  const isUpdates = currentScreen === 'updates';
  const isStoryMovies = currentScreen === 'story_movies';
  const isTrade = currentScreen === 'trade';
  const isCraft = currentScreen === 'craft';
  const isEquip = currentScreen === 'equip';
  const isBattle = currentScreen === 'battle';
  const isChristmasEvent = currentScreen === 'christmas_event';
  const isNewYearEvent = currentScreen === 'newyear_event';
  const isNewYearShop = currentScreen === 'newyear_shop';
  const isAdventCalendar = currentScreen === 'advent_calendar';
  const isChristmasShop = currentScreen === 'christmas_shop';
  const isFinalSale = currentScreen === 'final_sale';

  if (appShellEl) {
    appShellEl.classList.toggle('is-battle-active', isBattle);
    appShellEl.classList.toggle('is-upgrade-active', isUpgrade);
  }
  topHudEl.classList.toggle('hidden', isBattle);
  homeTopLeftActions.classList.toggle('hidden', !isHome);
  if (!isHome) {
    setHomeMoreMenuOpen(false);
  }
  homeScreenEl.classList.toggle('hidden', !isHome);
  modeScreenEl.classList.toggle('hidden', !isMode);
  if (endlessScreenEl) endlessScreenEl.classList.toggle('hidden', !isEndless);
  if (storyScreenEl) storyScreenEl.classList.toggle('hidden', !isStory);
  if (partyScreenEl) partyScreenEl.classList.toggle('hidden', !isParty);
  if (shopScreenEl) shopScreenEl.classList.toggle('hidden', !isShop);
  if (upgradeScreenEl) upgradeScreenEl.classList.toggle('hidden', !isUpgrade);
  if (indexScreenEl) indexScreenEl.classList.toggle('hidden', !isIndex);
  if (updatesScreenEl) updatesScreenEl.classList.toggle('hidden', !isUpdates);
  if (storyMoviesScreenEl) storyMoviesScreenEl.classList.toggle('hidden', !isStoryMovies);
  if (tradeScreenEl) tradeScreenEl.classList.toggle('hidden', !isTrade);
  if (craftScreenEl) craftScreenEl.classList.toggle('hidden', !isCraft);
  if (equipScreenEl) equipScreenEl.classList.toggle('hidden', !isEquip);
  if (christmasEventScreenEl) christmasEventScreenEl.classList.toggle('hidden', !isChristmasEvent);
  if (newYearEventScreenEl) newYearEventScreenEl.classList.toggle('hidden', !isNewYearEvent);
  if (newYearShopScreenEl) newYearShopScreenEl.classList.toggle('hidden', !isNewYearShop);
  if (adventCalendarScreenEl) adventCalendarScreenEl.classList.toggle('hidden', !isAdventCalendar);
  if (christmasShopScreenEl) christmasShopScreenEl.classList.toggle('hidden', !isChristmasShop);
  if (christmasFinalSaleScreenEl) christmasFinalSaleScreenEl.classList.toggle('hidden', !isFinalSale);
  if (battlePartyChatPanel) {
    battlePartyChatPanel.classList.toggle('hidden', !isBattle || !battleState?.isParty || !currentPartyRoom);
  }
  battleScreenEl.classList.toggle('hidden', !isBattle);
  equipBackBtn.classList.toggle('hidden', isHome || isBattle || isTrade);
  updateRenamePromptVisibility();
  renderBattleKeyboardVisibility();
  renderBoostTimerWidget();
}

function resumeSavedBattle(restored) {
  if (!restored || !restored.battleState) return;
  pendingResumeBattle = null;
  battleResumeModal.classList.add('hidden');
  noticeModal.classList.add('hidden');

  battleSpeedIndex = restored.battleSpeedIndex || 0;
  battleSessionCounter += 1;
  battleState = {
    ...restored.battleState,
    sessionId: battleSessionCounter,
  };
  currentScreen = 'battle';
  applyScreenVisibility();
  battleFxLayer.innerHTML = '';
  renderBattleSpeed();
  renderBattleTyping();
  renderBattleUnits();
  saveActiveBattleSnapshot();
  if (!profile.buttonKeyboard) {
    setTimeout(() => {
      mobileTypingInput.focus();
    }, 40);
  }
}

function getCurrentPartyProfilePayload() {
  return {
    visitorId: getSelfVisitorId(),
    username: profile.username,
    pixels: profile.pixels,
    ownedBalls: profile.ownedBalls,
    ballCounts: profile.ballCounts,
    equippedBalls: profile.equippedBalls,
    ballLevels: profile.ballLevels || {},
    highestRarity: resolveMemberHighestRarity(profile, BALL_CATALOG),
  };
}

function showPartyFeedback(message, isError = false) {
  if (!partyFeedbackMsg) return;
  if (!message) {
    partyFeedbackMsg.textContent = '';
    partyFeedbackMsg.classList.add('hidden');
    partyFeedbackMsg.classList.remove('party-feedback-error');
    return;
  }
  partyFeedbackMsg.textContent = message;
  partyFeedbackMsg.classList.toggle('party-feedback-error', Boolean(isError));
  partyFeedbackMsg.classList.remove('hidden');
  if (partyFeedbackTimer) clearTimeout(partyFeedbackTimer);
  partyFeedbackTimer = setTimeout(() => {
    if (partyFeedbackMsg) {
      partyFeedbackMsg.classList.add('hidden');
    }
  }, 4000);
}

function renderPartyHubView() {
  if (!partyHubView || !partyRoomView || !partyRoomList) return;
  partyHubView.classList.remove('hidden');
  partyRoomView.classList.add('hidden');

  partyRoomList.innerHTML = '';
  if (!Array.isArray(partyRoomsList) || partyRoomsList.length === 0) {
    const li = document.createElement('li');
    li.className = 'party-empty-rooms';
    li.textContent = '現在募集中の部屋はありません。「部屋を作る」で新しい部屋を作成できます。';
    partyRoomList.appendChild(li);
    return;
  }

  partyRoomsList.forEach((room) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'party-room-item-btn';
    const isBusy = room.status !== 'waiting' || room.memberCount >= room.maxMembers;
    btn.disabled = isPartyActionBusy || isBusy;

    const main = document.createElement('div');
    main.className = 'party-room-item-main';
    const nameEl = document.createElement('span');
    nameEl.className = 'party-room-item-name';
    nameEl.textContent = room.roomName || '部屋';
    const leaderEl = document.createElement('span');
    leaderEl.className = 'party-room-item-leader';
    leaderEl.textContent = `リーダー: ${room.leaderName || 'プレイヤー'}`;
    main.appendChild(nameEl);
    main.appendChild(leaderEl);

    const right = document.createElement('div');
    right.className = 'party-room-item-right';
    const countBadge = document.createElement('span');
    countBadge.className = 'party-count-badge';
    countBadge.textContent = `${room.memberCount} / ${room.maxMembers}人`;
    const statusBadge = document.createElement('span');
    statusBadge.className = `party-room-status-tag ${isBusy ? 'party-room-status-busy' : ''}`.trim();
    statusBadge.textContent =
      room.status !== 'waiting' ? '対戦中' : room.memberCount >= room.maxMembers ? '満員' : '募集中';
    right.appendChild(countBadge);
    right.appendChild(statusBadge);

    btn.appendChild(main);
    btn.appendChild(right);
    btn.addEventListener('click', () => {
      handleJoinPartyRoom(room.roomId);
    });
    li.appendChild(btn);
    partyRoomList.appendChild(li);
  });
}

function renderPartyRoomView() {
  if (!partyHubView || !partyRoomView || !currentPartyRoom) return;
  partyHubView.classList.add('hidden');
  partyRoomView.classList.remove('hidden');

  const selfId = getPartyClientId();
  const isLeader = currentPartyRoom.leaderId === selfId;
  const members = Array.isArray(currentPartyRoom.members) ? currentPartyRoom.members : [];
  const partyRarity = getPartyHighestRarity(members, BALL_CATALOG);
  const rarityStyle = RARITY_STYLES[partyRarity] || RARITY_STYLES.common;

  partyCurrentRoomName.textContent = currentPartyRoom.roomName || '部屋';
  partyMemberCountBadge.textContent = `${members.length} / ${currentPartyRoom.maxMembers || 4}人`;
  partyHighestRarityBadge.textContent = `敵レアリティ: ${rarityStyle.label}`;
  partyHighestRarityBadge.style.background = rarityStyle.cardBg;

  partyMembersList.innerHTML = '';
  members.forEach((member, idx) => {
    const li = document.createElement('li');
    li.className = `party-member-card ${idx === 0 ? 'party-member-card-leader' : ''}`.trim();

    const left = document.createElement('div');
    left.className = 'party-member-left';

    const avatarFrame = document.createElement('span');
    avatarFrame.className = 'party-member-avatar-frame';
    const avatarCanvas = document.createElement('canvas');
    avatarCanvas.width = GRID_SIZE;
    avatarCanvas.height = GRID_SIZE;
    avatarCanvas.className = 'pixelated party-member-avatar-canvas';
    renderAvatarCanvas(
      avatarCanvas,
      Array.isArray(member.pixels) && member.pixels.length === TOTAL_PIXELS
        ? member.pixels
        : createDefaultPixels()
    );
    avatarFrame.appendChild(avatarCanvas);
    left.appendChild(avatarFrame);

    const info = document.createElement('div');
    info.className = 'party-member-info';

    const nameRow = document.createElement('div');
    nameRow.className = 'party-member-name-row';
    const nameEl = document.createElement('span');
    nameEl.className = 'party-member-name';
    nameEl.textContent = member.username || 'プレイヤー';
    nameRow.appendChild(nameEl);

    if (member.isAdminVerified) {
      nameRow.appendChild(createVerifiedBadgeElement());
    }

    const roleTag = document.createElement('span');
    roleTag.className = `party-role-tag ${idx === 0 ? 'party-role-tag-leader' : ''}`.trim();
    roleTag.textContent = idx === 0 ? 'リーダー (1番下)' : `下から${idx + 1}番目`;
    nameRow.appendChild(roleTag);

    if (member.memberId === selfId) {
      const selfTag = document.createElement('span');
      selfTag.className = 'presence-self-tag';
      selfTag.textContent = 'あなた';
      nameRow.appendChild(selfTag);
    }

    const sub = document.createElement('div');
    sub.className = 'party-member-sub';
    const ballNames = (member.equippedBalls || [])
      .map((id) => {
        const b = resolveBallSpec(id, BALL_CATALOG);
        return b ? (b.isCloned ? `${b.name}(複製)` : b.name) : id;
      })
      .join('・');
    const mRarityStyle = RARITY_STYLES[member.highestRarity] || RARITY_STYLES.common;
    sub.textContent = `装備(${(member.equippedBalls || []).length}体): ${ballNames} / 最高: ${mRarityStyle.label}`;

    info.appendChild(nameRow);
    info.appendChild(sub);
    left.appendChild(info);
    li.appendChild(left);

    if (isLeader && member.memberId !== selfId) {
      const actions = document.createElement('div');
      actions.className = 'party-member-actions';

      const kickBtn = document.createElement('button');
      kickBtn.type = 'button';
      kickBtn.className = 'arcade-btn-sm mini-btn party-kick-btn';
      kickBtn.textContent = 'キック';
      kickBtn.disabled = isPartyActionBusy;
      kickBtn.addEventListener('click', () => handleKickPartyMember(member.memberId));

      const banBtn = document.createElement('button');
      banBtn.type = 'button';
      banBtn.className = 'arcade-btn-sm mini-btn party-ban-btn';
      banBtn.textContent = 'バン';
      banBtn.disabled = isPartyActionBusy;
      banBtn.addEventListener('click', () => handleBanPartyMember(member.memberId));

      actions.appendChild(kickBtn);
      actions.appendChild(banBtn);
      li.appendChild(actions);
    }

    partyMembersList.appendChild(li);
  });

  partyStartVsBtn.classList.toggle('hidden', !isLeader);
  partyStartVsBtn.disabled = isPartyActionBusy || members.length === 0;
  if (partyStartEndlessBtn) {
    partyStartEndlessBtn.classList.toggle('hidden', !isLeader);
    partyStartEndlessBtn.disabled = isPartyActionBusy || members.length === 0;
  }
  if (partyInviteOpenBtn) {
    const isFull = members.length >= (currentPartyRoom.maxMembers || 4);
    const isBusyRoom = currentPartyRoom.status !== 'waiting';
    partyInviteOpenBtn.disabled = isPartyActionBusy || isFull || isBusyRoom;
  }
  partyWaitingLeaderMsg.classList.toggle('hidden', isLeader);
  renderPartyChat();
}

function formatPartyChatTime(tsMs) {
  const ms = Number(tsMs);
  if (!Number.isFinite(ms) || ms <= 0) return '';
  try {
    return new Intl.DateTimeFormat('ja-JP', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

function resetPartyChatState() {
  partyChatMessages = [];
  unreadPartyChatCount = 0;
  isSendingPartyChat = false;
  if (partyChatInput) partyChatInput.value = '';
  if (battlePartyChatInput) battlePartyChatInput.value = '';
  renderPartyChat();
}

function syncPartyChatFromRoom(room) {
  if (!room || !Array.isArray(room.chatMessages)) return;
  for (const msg of room.chatMessages) {
    if (!msg) continue;
    partyChatMessages = appendPartyChatMessage(partyChatMessages, msg);
  }
}

function setPartyChatHidden(hidden) {
  isPartyChatHidden = Boolean(hidden);
  if (!isPartyChatHidden) {
    unreadPartyChatCount = 0;
  }
  renderPartyChat();
}

function populatePartyChatMessagesList(containerEl) {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  if (!Array.isArray(partyChatMessages) || partyChatMessages.length === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'party-chat-empty';
    emptyEl.textContent = 'メッセージはまだありません。挨拶してみよう！';
    containerEl.appendChild(emptyEl);
    return;
  }

  const selfId = getPartyClientId();
  partyChatMessages.forEach((msg) => {
    const isSelf = msg.memberId && msg.memberId === selfId;
    const item = document.createElement('div');
    item.className = `party-chat-msg ${isSelf ? 'party-chat-msg-self' : 'party-chat-msg-other'}`;

    const meta = document.createElement('div');
    meta.className = 'party-chat-msg-meta';
    const nameEl = document.createElement('span');
    nameEl.textContent = msg.username || 'プレイヤー';
    meta.appendChild(nameEl);
    if (msg.isAdminVerified) {
      meta.appendChild(createVerifiedBadgeElement());
    }
    const timeStr = formatPartyChatTime(msg.createdAtMs);
    if (timeStr) {
      const timeEl = document.createElement('span');
      timeEl.textContent = timeStr;
      meta.appendChild(timeEl);
    }

    const bubble = document.createElement('div');
    bubble.className = 'party-chat-msg-bubble';
    bubble.textContent = msg.text || '';

    item.appendChild(meta);
    item.appendChild(bubble);
    containerEl.appendChild(item);
  });

  if (!isPartyChatHidden) {
    containerEl.scrollTop = containerEl.scrollHeight;
  }
}

function renderPartyChat() {
  if (!isPartyChatHidden) {
    unreadPartyChatCount = 0;
  }
  const unreadLabel =
    unreadPartyChatCount > 9 ? '新着 9+件' : `新着 ${unreadPartyChatCount}件`;
  const hasUnreadHidden = isPartyChatHidden && unreadPartyChatCount > 0;

  if (partyChatBody && partyChatMessagesEl) {
    partyChatBody.classList.toggle('hidden', isPartyChatHidden);
    if (partyChatToggleBtn) {
      partyChatToggleBtn.textContent = isPartyChatHidden ? 'チャットを表示' : 'チャットを非表示';
      partyChatToggleBtn.setAttribute('aria-expanded', String(!isPartyChatHidden));
    }
    if (partyChatUnreadBadge) {
      if (hasUnreadHidden) {
        partyChatUnreadBadge.textContent = unreadLabel;
        partyChatUnreadBadge.classList.remove('hidden');
      } else {
        partyChatUnreadBadge.classList.add('hidden');
      }
    }
    populatePartyChatMessagesList(partyChatMessagesEl);
  }

  if (battlePartyChatBody && battlePartyChatMsgs) {
    battlePartyChatBody.classList.toggle('hidden', isPartyChatHidden);
    if (battlePartyChatToggleBtn) {
      battlePartyChatToggleBtn.textContent = isPartyChatHidden ? '表示' : '非表示';
      battlePartyChatToggleBtn.setAttribute('aria-expanded', String(!isPartyChatHidden));
    }
    if (battlePartyChatUnreadBadge) {
      if (hasUnreadHidden) {
        battlePartyChatUnreadBadge.textContent = unreadLabel;
        battlePartyChatUnreadBadge.classList.remove('hidden');
      } else {
        battlePartyChatUnreadBadge.classList.add('hidden');
      }
    }
    populatePartyChatMessagesList(battlePartyChatMsgs);
  }
}

function handleIncomingPartyChatMessage(roomId, msg) {
  if (!currentPartyRoom || currentPartyRoom.roomId !== roomId || !msg) return;
  const alreadyExists = Boolean(
    msg.msgId && partyChatMessages.some((m) => m && m.msgId === msg.msgId)
  );
  partyChatMessages = appendPartyChatMessage(partyChatMessages, msg);
  if (!alreadyExists && isPartyChatHidden && msg.memberId !== getPartyClientId()) {
    unreadPartyChatCount += 1;
  }
  if (
    currentPartyRoom &&
    (currentScreen === 'party' || (currentScreen === 'battle' && battleState?.isParty))
  ) {
    renderPartyChat();
  }
}

async function handlePartyChatSubmit(e) {
  if (e && typeof e.preventDefault === 'function') {
    e.preventDefault();
  }
  if (!currentPartyRoom || isSendingPartyChat) return;
  const isBattleChat = Boolean(battlePartyChatForm && e?.target === battlePartyChatForm);
  const inputEl = isBattleChat ? battlePartyChatInput : partyChatInput;
  const raw = inputEl ? inputEl.value : '';
  const cleanText = sanitizePartyChatMessage(raw, PARTY_CHAT_MAX_LENGTH);
  if (!cleanText) return;

  isSendingPartyChat = true;
  if (partyChatSendBtn) partyChatSendBtn.disabled = true;
  try {
    const res = await sendPartyChatMessage(currentPartyRoom.roomId, cleanText, {
      username: profile.username,
      isAdminVerified: isAdminAuthenticated,
    });
    if (!res.ok || !res.data?.ok) {
      playErrorSound(profile.volume);
      if (currentScreen === 'party') {
        showPartyFeedback(res.data?.error || 'チャット送信に失敗しました。', true);
      } else {
        showAdminGrantToast(res.data?.error || 'チャット送信に失敗しました。');
      }
      return;
    }
    playClickSound(profile.volume);
    if (inputEl) inputEl.value = '';
    if (res.data.message) {
      handleIncomingPartyChatMessage(currentPartyRoom.roomId, res.data.message);
    }
  } catch {
    playErrorSound(profile.volume);
    if (currentScreen === 'party') {
      showPartyFeedback('チャット送信に失敗しました。', true);
    } else {
      showAdminGrantToast('チャット送信に失敗しました。');
    }
  } finally {
    isSendingPartyChat = false;
    if (partyChatSendBtn) partyChatSendBtn.disabled = false;
    if (inputEl && !isPartyChatHidden) {
      if ((isBattleChat && currentScreen === 'battle') || (!isBattleChat && currentScreen === 'party')) {
        inputEl.focus();
      }
    }
  }
}

function openPartyEndlessStartModal() {
  if (!currentPartyRoom || isPartyActionBusy || !partyEndlessStartModal) return;
  const bestWave = Math.max(0, Number(profile.endlessBestWave) || 0);
  partyEndlessCheckpointButtons.forEach((btn) => {
    const wave = Math.max(1, Number(btn.dataset.partyStartWave) || 1);
    const unlocked = isPartyEndlessWaveUnlocked(wave, bestWave);
    btn.disabled = !unlocked;
    btn.classList.toggle('party-endless-cp-unlocked', unlocked);
    const statusEl = btn.querySelector(`[data-party-cp-status="${wave}"]`);
    if (statusEl) {
      statusEl.textContent = unlocked ? '挑戦可能' : `🔒 ${wave}wave到達で解放`;
    }
  });
  playOpenSound(profile.volume);
  partyEndlessStartModal.classList.remove('hidden');
}

function closePartyEndlessStartModal({ playSound = true } = {}) {
  if (playSound) playClickSound(profile.volume);
  if (partyEndlessStartModal) {
    partyEndlessStartModal.classList.add('hidden');
  }
}

function renderPartyScreen() {
  if (!partyScreenEl) return;
  if (currentPartyRoom) {
    renderPartyRoomView();
  } else {
    renderPartyHubView();
  }
}

function handlePartySseEvent(rawPayload) {
  if (!rawPayload || typeof rawPayload !== 'object') return;
  const payload = rehydrateBattleInfinityStats(rawPayload);
  switch (payload.type) {
    case 'party_rooms_snapshot':
      partyRoomsList = Array.isArray(payload.rooms) ? payload.rooms : [];
      if (currentScreen === 'party' && !currentPartyRoom) {
        renderPartyHubView();
      }
      break;
    case 'party_room_update':
      if (currentPartyRoom && currentPartyRoom.roomId === payload.roomId) {
        currentPartyRoom = payload.room;
        syncPartyChatFromRoom(payload.room);
        if (payload.event === 'member_joined' && payload.memberName) {
          showPartyFeedback(`${payload.memberName}さんが参加しました。`);
        } else if (payload.event === 'member_left' && payload.memberName) {
          showPartyFeedback(`${payload.memberName}さんが退出しました。`);
        } else if (payload.event === 'member_kicked' && payload.memberName) {
          showPartyFeedback(`${payload.memberName}さんをキックしました。`);
        } else if (payload.event === 'member_banned' && payload.memberName) {
          showPartyFeedback(`${payload.memberName}さんをバンしました。`);
        }
        if (currentScreen === 'party') {
          renderPartyScreen();
        }
      }
      break;
    case 'party_chat':
      if (payload.roomId && payload.message) {
        handleIncomingPartyChatMessage(payload.roomId, payload.message);
      }
      break;
    case 'party_kicked':
      if (currentPartyRoom && currentPartyRoom.roomId === payload.roomId) {
        currentPartyRoom = null;
        resetPartyChatState();
        closePartyEndlessStartModal({ playSound: false });
        playErrorSound(profile.volume);
        if (currentScreen === 'battle' && battleState?.isParty) {
          currentScreen = 'party';
          battleState = null;
          applyScreenVisibility();
        }
        renderPartyScreen();
        showPartyFeedback('リーダーからキックされました。', true);
      }
      break;
    case 'party_banned':
      if (currentPartyRoom && currentPartyRoom.roomId === payload.roomId) {
        currentPartyRoom = null;
        resetPartyChatState();
        closePartyEndlessStartModal({ playSound: false });
        playErrorSound(profile.volume);
        if (currentScreen === 'battle' && battleState?.isParty) {
          currentScreen = 'party';
          battleState = null;
          applyScreenVisibility();
        }
        renderPartyScreen();
        showPartyFeedback('この部屋からバンされました。', true);
      }
      break;
    case 'party_battle_started':
      closePartyEndlessStartModal({ playSound: false });
      if (payload.room) {
        currentPartyRoom = payload.room;
      }
      if (payload.battle) {
        const alreadySameBattle =
          battleState &&
          battleState.isParty &&
          battleState.battleId === payload.battle.battleId &&
          currentScreen === 'battle';
        if (!alreadySameBattle) {
          playOpenSound(profile.volume);
        }
        enterPartyBattleScreen(payload.battle);
      }
      break;
    case 'party_round_resolved': {
      if (payload.room) {
        currentPartyRoom = payload.room;
      }
      const roundKey = `${payload.battleId || ''}:${payload.roundIndex ?? ''}:${Boolean(payload.finished)}`;
      if (lastHandledPartyRoundKey === roundKey) {
        break;
      }
      lastHandledPartyRoundKey = roundKey;
      if (partyTurnWatchdogTimer) {
        clearTimeout(partyTurnWatchdogTimer);
        partyTurnWatchdogTimer = null;
      }
      partyAnimQueue = partyAnimQueue.then(() => animatePartyRoundEvents(payload)).catch(() => {});
      break;
    }
    case 'party_self_destruct': {
      if (payload.room) {
        currentPartyRoom = payload.room;
      }
      const firstEv = Array.isArray(payload.events) && payload.events[0] ? payload.events[0] : null;
      const selfDestructKey = `${payload.battleId || ''}:${payload.roundIndex ?? ''}:${firstEv?.unitUid || ''}:${Boolean(payload.ended)}`;
      if (lastHandledPartySelfDestructKey === selfDestructKey) {
        break;
      }
      lastHandledPartySelfDestructKey = selfDestructKey;
      if (partyTurnWatchdogTimer) {
        clearTimeout(partyTurnWatchdogTimer);
        partyTurnWatchdogTimer = null;
      }
      partyAnimQueue = partyAnimQueue.then(() => animatePartySelfDestructEvent(payload)).catch(() => {});
      break;
    }
    case 'party_battle_mistake': {
      if (payload.room) {
        currentPartyRoom = payload.room;
      }
      const firstEv = Array.isArray(payload.events) && payload.events[0] ? payload.events[0] : null;
      const mistakeKey = `${payload.battleId || ''}:${payload.roundIndex ?? ''}:${firstEv?.hp ?? ''}:${Boolean(payload.ended)}`;
      if (lastHandledPartyMistakeKey === mistakeKey) {
        break;
      }
      lastHandledPartyMistakeKey = mistakeKey;
      partyAnimQueue = partyAnimQueue.then(() => animatePartyMistakeEvent(payload)).catch(() => {});
      break;
    }
    case 'party_battle_aborted':
      if (payload.room) {
        currentPartyRoom = payload.room;
      }
      if (currentScreen === 'battle' && battleState && battleState.isParty && battleState.turn !== 'finished') {
        openPartyAbortedResultModal(payload.leftMemberName);
      } else if (currentScreen === 'party') {
        renderPartyScreen();
        showPartyFeedback(
          `${payload.leftMemberName || 'メンバー'}さんが退出したためバトルが終了しました。`,
          true
        );
      }
      break;
    case 'stream_connected':
      syncSelfTradeMeta();
      break;
    case 'party_clock_alarm':
      if (
        battleState &&
        battleState.isParty &&
        battleState.battleId === payload.battleId &&
        currentScreen === 'battle'
      ) {
        if (payload.battle) {
          syncLocalTeamsFromPartyPayload(payload.battle);
        } else {
          const enemyFront = findFrontTarget(battleState.enemyTeam);
          if (enemyFront && !enemyFront.dead) {
            applyClockAlarmDebuff(enemyFront);
          }
        }
        const enemyFront = findFrontTarget(battleState.enemyTeam);
        renderBattleUnits();
        playClockAlarmSound(profile.volume);
        if (enemyFront && !enemyFront.dead) {
          spawnUnitFxOverlay(enemyFront.uid, 'thunder-burst');
          showUnitImpactAndPopup(
            enemyFront.uid,
            'スタン(1T) & 攻60%(2T)!',
            'battle-float-thunder',
            true,
            'thunder'
          );
        }
      }
      break;
    case 'trade_request':
      handleIncomingTradeRequestEvent(payload);
      break;
    case 'trade_request_declined':
      isTradeRequestBusy = false;
      showTradeFeedback(
        payload.reason === 'blocked'
          ? `${payload.responderName || '相手'}さんに5分間拒否されました。`
          : `${payload.responderName || '相手'}さんにトレードリクエストを拒否されました。`,
        true
      );
      playErrorSound(profile.volume);
      if (currentScreen === 'trade') {
        renderTradeOnlineList();
      }
      break;
    case 'trade_session_start':
    case 'trade_session_update':
      if (payload.session) {
        handleTradeSessionSync(payload.session);
      }
      break;
    case 'trade_cancelled':
      if (activeTradeSession && activeTradeSession.tradeId === payload.tradeId) {
        const selfId = getPartyClientId();
        closeActiveTradeRoom({
          playSound: payload.cancelledBy !== selfId,
          notifyMessage:
            payload.cancelledBy === selfId
              ? 'トレードを終了しました。'
              : '相手がトレードを拒否/キャンセルしました。',
        });
      }
      break;
    case 'trade_completed':
      if (payload.session) {
        handleTradeCompletedEvent(payload.session);
      }
      break;
    default:
      break;
  }
}

function ensurePartyStreamConnected() {
  if (!disconnectPartySse) {
    disconnectPartySse = connectPartyStream(handlePartySseEvent);
  }
}

async function refreshPartyRoomsFromServer() {
  try {
    const res = await fetchPartyRooms();
    if (res.ok && res.data && Array.isArray(res.data.rooms)) {
      partyRoomsList = res.data.rooms;
      if (currentScreen === 'party' && !currentPartyRoom) {
        renderPartyHubView();
      }
    }
  } catch {
    // Keep current list on transient error
  }
}

async function leaveCurrentPartyRoomIfJoined() {
  const room = currentPartyRoom;
  currentPartyRoom = null;
  resetPartyChatState();
  closePartyEndlessStartModal({ playSound: false });
  renderPartyInviteToasts();
  if (!room) return;
  try {
    await leavePartyRoom(room.roomId);
  } catch {
    // Ignore leave network error
  }
}

async function handleCreatePartyRoom() {
  if (isPartyActionBusy) return;
  isPartyActionBusy = true;
  if (partyCreateBtn) partyCreateBtn.disabled = true;
  ensurePartyStreamConnected();
  showPartyFeedback('');
  try {
    const roomName = partyRoomNameInput ? partyRoomNameInput.value.trim() : '';
    const res = await createPartyRoom({
      roomName,
      ...getCurrentPartyProfilePayload(),
    });
    if (!res.ok || !res.data?.ok || !res.data?.room) {
      playErrorSound(profile.volume);
      showPartyFeedback(res.data?.error || '部屋の作成に失敗しました。', true);
      return;
    }
    playSaveSound(profile.volume);
    if (partyRoomNameInput) partyRoomNameInput.value = '';
    currentPartyRoom = res.data.room;
    resetPartyChatState();
    syncPartyChatFromRoom(res.data.room);
    renderPartyInviteToasts();
    renderPartyScreen();
  } catch {
    playErrorSound(profile.volume);
    showPartyFeedback('部屋の作成に失敗しました。', true);
  } finally {
    isPartyActionBusy = false;
    if (partyCreateBtn) partyCreateBtn.disabled = false;
    if (currentScreen === 'party') {
      renderPartyScreen();
    }
  }
}

async function handleJoinPartyRoom(roomId) {
  if (isPartyActionBusy || !roomId) return;
  isPartyActionBusy = true;
  ensurePartyStreamConnected();
  showPartyFeedback('');
  renderPartyHubView();
  try {
    const res = await joinPartyRoom(roomId, getCurrentPartyProfilePayload());
    if (!res.ok || !res.data?.ok || !res.data?.room) {
      playErrorSound(profile.volume);
      showPartyFeedback(res.data?.error || '部屋に入れませんでした。', true);
      await refreshPartyRoomsFromServer();
      return;
    }
    playOpenSound(profile.volume);
    currentPartyRoom = res.data.room;
    resetPartyChatState();
    syncPartyChatFromRoom(res.data.room);
    renderPartyInviteToasts();
    renderPartyScreen();
  } catch {
    playErrorSound(profile.volume);
    showPartyFeedback('部屋への参加に失敗しました。', true);
  } finally {
    isPartyActionBusy = false;
    renderPartyScreen();
  }
}

async function handleKickPartyMember(targetMemberId) {
  if (isPartyActionBusy || !currentPartyRoom) return;
  isPartyActionBusy = true;
  renderPartyScreen();
  try {
    const res = await kickPartyMember(currentPartyRoom.roomId, targetMemberId);
    if (!res.ok || !res.data?.ok) {
      playErrorSound(profile.volume);
      showPartyFeedback(res.data?.error || 'キックに失敗しました。', true);
    } else if (res.data.room) {
      playClickSound(profile.volume);
      currentPartyRoom = res.data.room;
    }
  } catch {
    playErrorSound(profile.volume);
  } finally {
    isPartyActionBusy = false;
    renderPartyScreen();
  }
}

async function handleBanPartyMember(targetMemberId) {
  if (isPartyActionBusy || !currentPartyRoom) return;
  isPartyActionBusy = true;
  renderPartyScreen();
  try {
    const res = await banPartyMember(currentPartyRoom.roomId, targetMemberId);
    if (!res.ok || !res.data?.ok) {
      playErrorSound(profile.volume);
      showPartyFeedback(res.data?.error || 'バンに失敗しました。', true);
    } else if (res.data.room) {
      playErrorSound(profile.volume);
      currentPartyRoom = res.data.room;
    }
  } catch {
    playErrorSound(profile.volume);
  } finally {
    isPartyActionBusy = false;
    renderPartyScreen();
  }
}

async function handleStartPartyBattleClick(mode = 'vs', wave = 1) {
  if (isPartyActionBusy || !currentPartyRoom) return;
  const safeMode = mode === 'endless' ? 'endless' : 'vs';
  const safeWave = safeMode === 'endless'
    ? PARTY_ENDLESS_START_WAVES.includes(Number(wave))
      ? Number(wave)
      : 1
    : 1;
  isPartyActionBusy = true;
  if (partyStartVsBtn) partyStartVsBtn.disabled = true;
  if (partyStartEndlessBtn) partyStartEndlessBtn.disabled = true;
  ensurePartyStreamConnected();
  try {
    const res = await startPartyBattle(currentPartyRoom.roomId, safeMode, safeWave);
    if (!res.ok || !res.data?.ok) {
      playErrorSound(profile.volume);
      showPartyFeedback(res.data?.error || 'バトルを開始できませんでした。', true);
      return;
    }
    if (res.data.room) {
      currentPartyRoom = res.data.room;
    }
    if (res.data.battle) {
      playOpenSound(profile.volume);
      enterPartyBattleScreen(res.data.battle);
    }
  } catch {
    playErrorSound(profile.volume);
    showPartyFeedback('バトルの開始に失敗しました。', true);
  } finally {
    isPartyActionBusy = false;
    if (currentScreen === 'party') {
      renderPartyScreen();
    }
  }
}

function syncCurrentPartyMemberProfile() {
  if (!currentPartyRoom) return;
  syncPartyProfile(currentPartyRoom.roomId, getCurrentPartyProfilePayload())
    .then((res) => {
      if (res.ok && res.data?.room) {
        currentPartyRoom = res.data.room;
        if (currentScreen === 'party') {
          renderPartyScreen();
        }
      }
    })
    .catch(() => {});
}

// Party Invite Modal & Top-Left Incoming Invite Toast Notifications
let incomingPartyInvites = [];
let unsubscribePartyInvites = null;
const handledPartyInviteIds = new Set();
const recentlySentInviteVisitorIds = new Map();
let partyInviteFeedbackTimer = null;

function setPartyInviteFeedback(message, isError = false) {
  if (!partyInviteFeedback) return;
  if (partyInviteFeedbackTimer) {
    clearTimeout(partyInviteFeedbackTimer);
    partyInviteFeedbackTimer = null;
  }
  if (!message) {
    partyInviteFeedback.textContent = '';
    partyInviteFeedback.classList.add('hidden');
    partyInviteFeedback.classList.remove('survey-feedback-error');
    return;
  }
  partyInviteFeedback.textContent = message;
  partyInviteFeedback.classList.toggle('survey-feedback-error', Boolean(isError));
  partyInviteFeedback.classList.remove('hidden');
  partyInviteFeedbackTimer = setTimeout(() => {
    if (partyInviteFeedback) partyInviteFeedback.classList.add('hidden');
  }, 3200);
}

function renderPartyInviteUserList() {
  if (!partyInviteUserList) return;
  partyInviteUserList.innerHTML = '';

  if (!currentPartyRoom) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'presence-empty';
    emptyEl.textContent = 'パーティーの部屋に参加していません。';
    partyInviteUserList.appendChild(emptyEl);
    return;
  }

  const split = splitPresenceRecords(latestPresenceRecords, getSyncedNowMs(), getSelfVisitorId());
  const invitable = filterInvitableOnlineUsers(
    split.onlineUsers,
    currentPartyRoom.members,
    getSelfVisitorId()
  );

  if (invitable.length === 0) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'presence-empty';
    emptyEl.textContent = '現在招待できるオンラインプレイヤーはいません。';
    partyInviteUserList.appendChild(emptyEl);
    return;
  }

  const now = Date.now();
  invitable.forEach((user) => {
    const li = document.createElement('li');
    li.className = 'presence-item party-invite-user-row';

    const main = document.createElement('div');
    main.className = 'presence-item-main';
    const dot = document.createElement('span');
    dot.className = 'presence-dot-online';
    dot.setAttribute('aria-hidden', 'true');
    main.appendChild(dot);

    const nameEl = document.createElement('span');
    nameEl.className = 'presence-item-name';
    nameEl.textContent = user.username || 'プレイヤー';
    main.appendChild(nameEl);

    if (user.isAdminVerified) {
      main.appendChild(createVerifiedBadgeElement());
    }

    const sendBtn = document.createElement('button');
    sendBtn.type = 'button';
    sendBtn.className = 'arcade-btn-sm btn-green party-invite-send-btn';
    const sentUntil = recentlySentInviteVisitorIds.get(user.visitorId) || 0;
    const isRecentlySent = sentUntil > now;
    sendBtn.disabled = isRecentlySent;
    sendBtn.textContent = isRecentlySent ? '送信済み' : '招待する';

    sendBtn.addEventListener('click', async () => {
      if (!currentPartyRoom || sendBtn.disabled) return;
      sendBtn.disabled = true;
      sendBtn.textContent = '送信中...';
      try {
        const res = await sendPartyInvite({
          roomId: currentPartyRoom.roomId,
          roomName: currentPartyRoom.roomName,
          targetVisitorId: user.visitorId,
          targetName: user.username || 'プレイヤー',
          inviterName: profile.username,
        });
        if (!res.ok || !res.data?.ok) {
          playErrorSound(profile.volume);
          sendBtn.disabled = false;
          sendBtn.textContent = '招待する';
          setPartyInviteFeedback(res.data?.error || '招待を送信できませんでした。', true);
          return;
        }
        playSaveSound(profile.volume);
        recentlySentInviteVisitorIds.set(user.visitorId, Date.now() + 15000);
        setPartyInviteFeedback(`${user.username || 'プレイヤー'}さんに招待を送りました！`);
        renderPartyInviteUserList();
      } catch {
        playErrorSound(profile.volume);
        sendBtn.disabled = false;
        sendBtn.textContent = '招待する';
        setPartyInviteFeedback('招待の送信に失敗しました。', true);
      }
    });

    li.appendChild(main);
    li.appendChild(sendBtn);
    partyInviteUserList.appendChild(li);
  });
}

function openPartyInviteModal() {
  if (!partyInviteModal || !currentPartyRoom) return;
  if ((currentPartyRoom.members || []).length >= (currentPartyRoom.maxMembers || 4)) {
    playErrorSound(profile.volume);
    showPartyFeedback('部屋が満員のため招待できません。', true);
    return;
  }
  playOpenSound(profile.volume);
  setPartyInviteFeedback('');
  partyInviteModal.classList.remove('hidden');
  renderPartyInviteUserList();
  triggerPresenceHeartbeat().catch(() => {});
  refreshPresenceFromServer().then(() => {
    if (partyInviteModal && !partyInviteModal.classList.contains('hidden')) {
      renderPartyInviteUserList();
    }
  });
  ensurePresenceSubscription().catch(() => {});
}

function closePartyInviteModal({ playSound = true } = {}) {
  if (!partyInviteModal || partyInviteModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  setPartyInviteFeedback('');
  partyInviteModal.classList.add('hidden');
  if (
    (!presenceModal || presenceModal.classList.contains('hidden')) &&
    (!adminCommandModal || adminCommandModal.classList.contains('hidden'))
  ) {
    stopPresenceSubscription();
  }
}

function dismissPartyInviteToast(inviteId, nextStatus = 'declined') {
  if (!inviteId) return;
  handledPartyInviteIds.add(inviteId);
  incomingPartyInvites = incomingPartyInvites.filter((inv) => inv.inviteId !== inviteId);
  renderPartyInviteToasts();
  respondPartyInvite(inviteId, nextStatus).catch(() => {});
}

async function acceptPartyInviteToast(invite) {
  if (!invite || !invite.inviteId || !invite.roomId) return;
  handledPartyInviteIds.add(invite.inviteId);
  incomingPartyInvites = incomingPartyInvites.filter((inv) => inv.inviteId !== invite.inviteId);
  renderPartyInviteToasts();
  playOpenSound(profile.volume);
  respondPartyInvite(invite.inviteId, 'accepted').catch(() => {});

  // Close open overlays so the user lands cleanly in the party room
  closePartyInviteModal({ playSound: false });
  closeEquipItemDetailModal({ playSound: false });
  if (presenceModal && !presenceModal.classList.contains('hidden')) {
    closePresenceModal();
  }
  if (giftModal && !giftModal.classList.contains('hidden')) {
    giftModal.classList.add('hidden');
  }
  if (xmasDifficultyModal && !xmasDifficultyModal.classList.contains('hidden')) {
    xmasDifficultyModal.classList.add('hidden');
  }
  if (settingsModal && !settingsModal.classList.contains('hidden')) {
    settingsModal.classList.add('hidden');
  }

  if (currentPartyRoom && currentPartyRoom.roomId !== invite.roomId) {
    await leaveCurrentPartyRoomIfJoined();
  }
  if (currentScreen !== 'party') {
    setScreen('party');
  }
  if (!currentPartyRoom || currentPartyRoom.roomId !== invite.roomId) {
    await handleJoinPartyRoom(invite.roomId);
  }
}

function renderPartyInviteToasts() {
  if (!partyInviteToastStack) return;
  if (profile.partyInvitesEnabled === false) {
    partyInviteToastStack.innerHTML = '';
    partyInviteToastStack.classList.add('hidden');
    return;
  }
  const visible = incomingPartyInvites.filter((inv) => {
    if (!inv || !inv.inviteId || !inv.roomId) return false;
    if (handledPartyInviteIds.has(inv.inviteId)) return false;
    if (currentPartyRoom && currentPartyRoom.roomId === inv.roomId) return false;
    return true;
  });

  partyInviteToastStack.innerHTML = '';
  if (visible.length === 0) {
    partyInviteToastStack.classList.add('hidden');
    return;
  }

  partyInviteToastStack.classList.remove('hidden');
  visible.slice(0, 3).forEach((invite) => {
    const card = document.createElement('div');
    card.className = 'party-invite-toast';

    const head = document.createElement('div');
    head.className = 'party-invite-toast-header';

    const title = document.createElement('div');
    title.className = 'party-invite-toast-title';
    title.textContent = '📩 パーティー招待';

    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className = 'party-invite-toast-x';
    dismissBtn.setAttribute('aria-label', '招待を閉じる');
    dismissBtn.textContent = '✕';
    dismissBtn.addEventListener('click', () => {
      playClickSound(profile.volume);
      dismissPartyInviteToast(invite.inviteId, 'declined');
    });

    head.appendChild(title);
    head.appendChild(dismissBtn);

    const body = document.createElement('div');
    body.className = 'party-invite-toast-body';
    body.textContent = `${invite.inviterName || 'プレイヤー'}さんが「${invite.roomName || '部屋'}」に招待しています`;

    const actions = document.createElement('div');
    actions.className = 'party-invite-toast-actions';

    const joinBtn = document.createElement('button');
    joinBtn.type = 'button';
    joinBtn.className = 'arcade-btn-sm btn-green party-invite-toast-join-btn';
    joinBtn.textContent = '参加';
    joinBtn.addEventListener('click', () => {
      acceptPartyInviteToast(invite);
    });

    const laterBtn = document.createElement('button');
    laterBtn.type = 'button';
    laterBtn.className = 'arcade-btn-sm mini-btn party-invite-toast-dismiss-btn';
    laterBtn.textContent = 'あとで';
    laterBtn.addEventListener('click', () => {
      playClickSound(profile.volume);
      dismissPartyInviteToast(invite.inviteId, 'declined');
    });

    actions.appendChild(joinBtn);
    actions.appendChild(laterBtn);

    card.appendChild(head);
    card.appendChild(body);
    card.appendChild(actions);
    partyInviteToastStack.appendChild(card);
  });
}

async function startPartyInvitesLifecycle() {
  if (typeof unsubscribePartyInvites === 'function') return;
  const selfVisitorId = getSelfVisitorId();
  if (!selfVisitorId) return;
  unsubscribePartyInvites = await subscribePartyInvites(
    selfVisitorId,
    (invites) => {
      incomingPartyInvites = Array.isArray(invites) ? invites : [];
      renderPartyInviteToasts();
    },
    () => {
      // Keep toast listener resilient
    }
  );
}

// Endless Hub, Weekly Leaderboard (Saturday JST), Offline Market Sales & Gift Box (🎁)
function refreshUnclaimedEndlessRewards() {
  const selfVisitorId = getSelfVisitorId();
  const currentWeekKey = getJstSaturdayWeekKey(getSyncedNowMs());
  unclaimedGiftRewards = computeUnclaimedEndlessRewards(
    allEndlessScores,
    selfVisitorId,
    profile.claimedEndlessWeeks || [],
    currentWeekKey
  );
  unclaimedMarketSales = getClaimableSoldMarketListings(marketListings, selfVisitorId);
  const unclaimedPostCount = getUnclaimedAdminPosts().length;
  const totalCount =
    unclaimedGiftRewards.length +
    unclaimedMarketSales.length +
    unclaimedPostCount;
  if (hudGiftBadge) {
    hudGiftBadge.textContent = String(totalCount);
    hudGiftBadge.classList.toggle('hidden', totalCount <= 0);
  }
  if (marketClaimGiftBtn && marketClaimableCountEl) {
    marketClaimableCountEl.textContent = String(unclaimedMarketSales.length);
    marketClaimGiftBtn.classList.toggle('hidden', unclaimedMarketSales.length <= 0);
  }
  if (giftModal && !giftModal.classList.contains('hidden')) {
    renderGiftModal();
  }
}

function renderEndlessScreen() {
  if (!endlessScreenEl) return;
  const nowMs = getSyncedNowMs();
  const currentWeekKey = getJstSaturdayWeekKey(nowMs);
  if (endlessBestWaveEl) {
    endlessBestWaveEl.textContent = `${profile.endlessBestWave || 0} wave`;
  }
  const cpStates = getUnlockedEndlessCheckpoints(profile.endlessBestWave || 0);
  endlessCheckpointButtons.forEach((btn) => {
    const cpWave = Number(btn.dataset.endlessStartWave) || 1;
    const cpEntry = cpStates.find((c) => c.wave === cpWave);
    const unlocked = Boolean(cpEntry && cpEntry.unlocked);
    btn.disabled = !unlocked;
    btn.classList.toggle('endless-checkpoint-btn-unlocked', unlocked);
    const statusEl = btn.querySelector('[data-cp-status]');
    if (statusEl) {
      statusEl.textContent = unlocked ? '挑戦可能' : `🔒 ${cpWave}wave到達で解放`;
    }
  });
  if (endlessWeekLabel) {
    endlessWeekLabel.textContent = `${currentWeekKey}週（毎週土曜更新）`;
  }
  if (endlessRewardRank1ArtEl && !endlessRewardRank1ArtEl.dataset.rendered) {
    const titanBall = BALL_CATALOG[ENDLESS_FIRST_PLACE_BALL_ID];
    if (titanBall?.svg) {
      endlessRewardRank1ArtEl.innerHTML = titanBall.svg;
      endlessRewardRank1ArtEl.dataset.rendered = '1';
    }
  }

  const weekEntries = allEndlessScores.filter((e) => e && e.weekId === currentWeekKey);
  const ranked = rankEndlessLeaderboard(weekEntries, 5);
  const selfId = getSelfVisitorId();

  if (endlessLeaderboardList) {
    endlessLeaderboardList.innerHTML = '';
    if (ranked.length === 0) {
      const emptyLi = document.createElement('li');
      emptyLi.className = 'endless-lb-empty';
      emptyLi.textContent = '今週の記録はまだありません。挑戦して1位を目指そう！';
      endlessLeaderboardList.appendChild(emptyLi);
    } else {
      ranked.forEach((entry) => {
        const li = document.createElement('li');
        const isSelf = entry.visitorId === selfId;
        li.className = [
          'endless-lb-row',
          entry.rank === 1 ? 'endless-lb-row-rank1' : '',
          isSelf ? 'endless-lb-row-self' : '',
        ]
          .filter(Boolean)
          .join(' ');

        const left = document.createElement('div');
        left.className = 'endless-lb-left';
        const rankSpan = document.createElement('span');
        rankSpan.className = 'endless-lb-rank';
        rankSpan.textContent = `${entry.rank}位`;
        const nameSpan = document.createElement('span');
        nameSpan.className = 'endless-lb-name';
        nameSpan.textContent = entry.username || 'プレイヤー';
        left.appendChild(rankSpan);
        left.appendChild(nameSpan);

        const waveSpan = document.createElement('span');
        waveSpan.className = 'endless-lb-wave';
        waveSpan.textContent = `${entry.bestWave} wave`;

        li.appendChild(left);
        li.appendChild(waveSpan);
        endlessLeaderboardList.appendChild(li);
      });
    }
  }

  if (endlessSelfRankNote) {
    const allRanked = rankEndlessLeaderboard(weekEntries, 999);
    const selfRanked = allRanked.find((r) => r.visitorId === selfId);
    if (selfRanked) {
      endlessSelfRankNote.textContent = `今週のあなたの記録: ${selfRanked.rank}位 (${selfRanked.bestWave} wave)`;
    } else {
      endlessSelfRankNote.textContent = '今週はまだ記録がありません';
    }
  }
}

async function refreshEndlessLeaderboardFromServer() {
  try {
    const entries = await fetchAllEndlessScores();
    if (Array.isArray(entries)) {
      allEndlessScores = entries;
      refreshUnclaimedEndlessRewards();
      if (currentScreen === 'endless') {
        renderEndlessScreen();
      }
    }
  } catch {
    // Keep current list on transient fetch errors
  }
}

function stopEndlessLeaderboardSubscription() {
  if (typeof unsubscribeEndlessLb === 'function') {
    try {
      unsubscribeEndlessLb();
    } catch {
      // Ignore unsubscribe error
    }
    unsubscribeEndlessLb = null;
  }
}

async function ensureEndlessLeaderboardSubscription() {
  if (typeof unsubscribeEndlessLb === 'function') return;
  unsubscribeEndlessLb = await subscribeEndlessLeaderboard(
    (entries) => {
      if (Array.isArray(entries)) {
        allEndlessScores = entries;
        refreshUnclaimedEndlessRewards();
        if (currentScreen === 'endless') {
          renderEndlessScreen();
        }
      }
    },
    () => {
      refreshEndlessLeaderboardFromServer();
    }
  );
}

// Upgrade Tree Node Positions
const UPGRADE_NODE_POSITIONS = {
  luck_boost: { left: '50%', top: '27.42%' },
  crate_lucky: { left: '29.35%', top: '27.42%' },
  coin_boost: { left: '50%', top: '72.58%' },
  point_boost: { left: '50%', top: '89.52%' },
  hp_boost: { left: '31.52%', top: '50%' },
  atk_boost: { left: '12.5%', top: '50%' },
  slot_add: { left: '68.48%', top: '50%' },
  level_cap: { left: '87.5%', top: '50%' },
};

function renderUpgradeScreen() {
  if (!upgradeScreenEl) return;
  const pLevel = normalizePlayerLevel(profile.playerLevel);
  const pXp = normalizePlayerXp(profile.playerXp);
  const pReq = getXpRequiredForNextLevel(pLevel);
  const pCores = normalizeUpgradeCores(profile.upgradeCores);

  if (upgradePlayerLevelValEl) upgradePlayerLevelValEl.textContent = `Lv.${pLevel}`;
  if (upgradePlayerXpValEl) upgradePlayerXpValEl.textContent = `${pXp.toLocaleString()} / ${pReq.toLocaleString()}`;
  if (upgradeCoreCountValEl) upgradeCoreCountValEl.textContent = pCores.toLocaleString();
  if (upgradeHubCoreValEl) upgradeHubCoreValEl.textContent = `${pCores.toLocaleString()}個`;

  if (!UPGRADE_DEFS[selectedUpgradeId]) {
    selectedUpgradeId = 'slot_add';
  }

  // Update SVG connector line states
  const lineIds = {
    'up-line-up': true,
    'up-line-crate_lucky': isUpgradeUnlocked(profile, 'crate_lucky'),
    'up-line-down': true,
    'up-line-point_boost': isUpgradeUnlocked(profile, 'point_boost'),
    'up-line-left': true,
    'up-line-atk_boost': isUpgradeUnlocked(profile, 'atk_boost'),
    'up-line-right': true,
    'up-line-level_cap': isUpgradeUnlocked(profile, 'level_cap'),
  };
  const maxedLines = {
    'up-line-up': getUpgradeLevel(profile, 'luck_boost') >= UPGRADE_DEFS.luck_boost.maxLevel,
    'up-line-crate_lucky': getUpgradeLevel(profile, 'crate_lucky') >= UPGRADE_DEFS.crate_lucky.maxLevel,
    'up-line-down': getUpgradeLevel(profile, 'coin_boost') >= UPGRADE_DEFS.coin_boost.maxLevel,
    'up-line-point_boost': getUpgradeLevel(profile, 'point_boost') >= UPGRADE_DEFS.point_boost.maxLevel,
    'up-line-left': getUpgradeLevel(profile, 'hp_boost') >= UPGRADE_DEFS.hp_boost.maxLevel,
    'up-line-atk_boost': getUpgradeLevel(profile, 'atk_boost') >= UPGRADE_DEFS.atk_boost.maxLevel,
    'up-line-right': getUpgradeLevel(profile, 'slot_add') >= UPGRADE_DEFS.slot_add.maxLevel,
    'up-line-level_cap': getUpgradeLevel(profile, 'level_cap') >= UPGRADE_DEFS.level_cap.maxLevel,
  };
  Object.entries(lineIds).forEach(([elId, active]) => {
    const lineEl = document.getElementById(elId);
    if (!lineEl) return;
    lineEl.classList.toggle('upgrade-line-active', Boolean(active));
    lineEl.classList.toggle('upgrade-line-maxed', Boolean(maxedLines[elId]));
  });

  if (upgradeNodesLayerEl) {
    upgradeNodesLayerEl.innerHTML = '';
    UPGRADE_IDS.forEach((id) => {
      const def = UPGRADE_DEFS[id];
      const pos = UPGRADE_NODE_POSITIONS[id];
      if (!def || !pos) return;
      const lv = getUpgradeLevel(profile, id);
      const unlocked = isUpgradeUnlocked(profile, id);
      const isMax = lv >= def.maxLevel;
      const nextCost = getUpgradeNextCost(profile, id);
      const canAfford = unlocked && !isMax && nextCost !== null && pCores >= nextCost;
      const isSelected = selectedUpgradeId === id;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.upgradeId = id;
      btn.className = [
        'upgrade-node',
        isSelected ? 'is-selected' : '',
        !unlocked ? 'is-locked' : '',
        isMax ? 'is-maxed' : '',
        canAfford ? 'can-afford' : '',
      ].filter(Boolean).join(' ');
      btn.style.left = pos.left;
      btn.style.top = pos.top;
      btn.setAttribute('aria-pressed', String(isSelected));
      btn.setAttribute('aria-label', `${def.name} Lv.${lv}/${def.maxLevel}${unlocked ? '' : '（未解放）'}`);
      btn.innerHTML = `
        <span class="upgrade-node-icon" aria-hidden="true">${def.icon}</span>
        <span class="upgrade-node-name">${def.name}</span>
        <span class="upgrade-node-meta tabular-nums">${!unlocked ? 'ロック' : isMax ? 'MAX' : `Lv.${lv}/${def.maxLevel}`}</span>
      `;
      btn.addEventListener('click', () => {
        playClickSound(profile.volume);
        selectedUpgradeId = id;
        upgradeInspectorFeedback = '';
        renderUpgradeScreen();
      });
      upgradeNodesLayerEl.appendChild(btn);
    });
  }

  // Update Inspector Panel
  const selDef = UPGRADE_DEFS[selectedUpgradeId];
  const selLv = getUpgradeLevel(profile, selectedUpgradeId);
  const selUnlocked = isUpgradeUnlocked(profile, selectedUpgradeId);
  const selIsMax = selLv >= selDef.maxLevel;
  const selCost = getUpgradeNextCost(profile, selectedUpgradeId);
  const branchMap = { up: '上ルート', down: '下ルート', left: '左ルート', right: '右ルート' };
  const branchLabel = branchMap[selDef.branch] || 'ルート';

  if (upgradeInspIconEl) upgradeInspIconEl.textContent = selDef.icon;
  if (upgradeInspNameEl) upgradeInspNameEl.textContent = selDef.name;
  if (upgradeInspBranchEl) {
    const reqDef = selDef.requires ? UPGRADE_DEFS[selDef.requires] : null;
    upgradeInspBranchEl.textContent = selUnlocked
      ? `${branchLabel} · ${selIsMax ? '最大強化' : '解放済み'}`
      : `${branchLabel} · 「${reqDef ? reqDef.name : '前提'}」Lv.1で解放`;
  }
  if (upgradeInspDescEl) upgradeInspDescEl.textContent = selDef.description;
  if (upgradeInspLevelEl) upgradeInspLevelEl.textContent = `${selLv} / ${selDef.maxLevel}`;
  if (upgradeInspCurrentEl) upgradeInspCurrentEl.textContent = formatUpgradeEffect(selectedUpgradeId, selLv);
  if (upgradeInspNextEl) {
    upgradeInspNextEl.textContent = selIsMax
      ? '最大レベル到達'
      : formatUpgradeEffect(selectedUpgradeId, selLv + 1);
  }
  if (upgradeInspCostEl) {
    upgradeInspCostEl.textContent = selIsMax ? '—' : `${selCost.toLocaleString()}個`;
  }
  if (upgradeInspFeedbackEl) {
    upgradeInspFeedbackEl.textContent = upgradeInspectorFeedback;
    upgradeInspFeedbackEl.classList.toggle('hidden', !upgradeInspectorFeedback);
  }
  if (upgradeBuyBtnEl) {
    if (!selUnlocked) {
      upgradeBuyBtnEl.disabled = true;
      upgradeBuyBtnEl.textContent = '未解放';
    } else if (selIsMax) {
      upgradeBuyBtnEl.disabled = true;
      upgradeBuyBtnEl.textContent = '最大強化済み';
    } else if (pCores < selCost) {
      upgradeBuyBtnEl.disabled = true;
      upgradeBuyBtnEl.textContent = `コアが足りません（${selCost}個必要）`;
    } else {
      upgradeBuyBtnEl.disabled = false;
      upgradeBuyBtnEl.textContent = `強化する（コア ${selCost}個）`;
    }
  }
}

function setGiftFeedback(msg) {
  if (!giftFeedbackMsg) return;
  if (!msg) {
    giftFeedbackMsg.textContent = '';
    giftFeedbackMsg.classList.add('hidden');
    return;
  }
  giftFeedbackMsg.textContent = msg;
  giftFeedbackMsg.classList.remove('hidden');
  if (giftFeedbackTimer) clearTimeout(giftFeedbackTimer);
  giftFeedbackTimer = setTimeout(() => {
    if (giftFeedbackMsg) giftFeedbackMsg.classList.add('hidden');
  }, 4000);
}

function claimEndlessGiftReward(reward) {
  if (!reward || !reward.weekId) return;
  const claimedSet = new Set(profile.claimedEndlessWeeks || []);
  if (claimedSet.has(reward.weekId)) return;

  const ballId = reward.ballId || null;
  const rankSpec = getEndlessRewardForRank(reward.rank || 1);
  const coins = Math.max(0, Number(reward.coins ?? rankSpec?.coins ?? 0));

  let nextOwned = profile.ownedBalls;
  let nextCounts = profile.ballCounts;
  let nextLevels = profile.ballLevels || {};

  if (ballId) {
    nextOwned = profile.ownedBalls.includes(ballId)
      ? profile.ownedBalls
      : [...profile.ownedBalls, ballId];
    nextCounts = {
      ...profile.ballCounts,
      [ballId]: (profile.ballCounts[ballId] || 0) + 1,
    };
    nextLevels = { ...(profile.ballLevels || {}) };
    if (!nextLevels[ballId] || nextLevels[ballId] < 1) {
      nextLevels[ballId] = 1;
    }
  }

  profile = {
    ...profile,
    coins: (profile.coins || 0) + coins,
    ownedBalls: nextOwned,
    ballCounts: nextCounts,
    ballLevels: nextLevels,
    claimedEndlessWeeks: [...claimedSet, reward.weekId],
  };
  saveProfile(profile);
  renderHud();
  if (currentScreen === 'equip') {
    renderEquipScreen();
  }
  if (currentPartyRoom) {
    syncCurrentPartyMemberProfile();
  }
  playVictoryFanfare(profile.volume);
  refreshUnclaimedEndlessRewards();
  renderGiftModal();
  const rankPrefix = reward.rank ? `${reward.rank}位報酬：` : '';
  setGiftFeedback(
    ballId
      ? `${rankPrefix}「${reward.ballName || 'タイタンドリルボール'}」と ${coins.toLocaleString()} コインを受け取りました！`
      : `${rankPrefix}${coins.toLocaleString()} コインを受け取りました！`
  );
}

async function claimMarketSaleReward(listing) {
  if (!listing || !listing.listingId || isMarketActionBusy) return;
  isMarketActionBusy = true;
  try {
    const res = await claimMarketSaleProceeds({ listingId: listing.listingId });
    if (!res.ok) {
      playErrorSound(profile.volume);
      setGiftFeedback(res.error || '売上の受け取りに失敗しました。');
      return;
    }
    const coins = Math.max(0, Math.floor(Number(res.priceCoins ?? listing.priceCoins) || 0));
    profile = {
      ...profile,
      coins: (Number(profile.coins) || 0) + coins,
    };
    saveProfile(profile);
    renderHud();
    if (currentPartyRoom) {
      syncCurrentPartyMemberProfile();
    }
    marketListings = marketListings.map((item) =>
      item.listingId === listing.listingId ? { ...item, status: 'claimed' } : item
    );
    playVictoryFanfare(profile.volume);
    refreshUnclaimedEndlessRewards();
    renderGiftModal();
    if (currentScreen === 'trade' && tradePlazaMode === 'offline') {
      renderOfflineMarketGrid();
    }
    const isCrateSale =
      listing.itemType === 'crate' || listing.ballRarity === 'crate' || isMarketCrateId(listing.ballId);
    const crateSpec = isCrateSale ? getCrateSpec(listing.ballId) : null;
    const spec = isCrateSale ? null : resolveBallSpec(listing.ballId, BALL_CATALOG);
    const itemName = isCrateSale ? crateSpec?.name || listing.ballId : spec?.name || listing.ballId;
    setGiftFeedback(`「${itemName}」の売上 ${coins.toLocaleString()} コインを受け取りました！`);
  } finally {
    isMarketActionBusy = false;
  }
}

function renderGiftModal() {
  if (!giftModal || !giftListEl || !giftEmptyMsg) return;
  giftListEl.innerHTML = '';
  const unclaimedPosts = getUnclaimedAdminPosts();
  const hasRewards =
    unclaimedPosts.length > 0 ||
    unclaimedGiftRewards.length > 0 ||
    unclaimedMarketSales.length > 0;
  giftEmptyMsg.classList.toggle('hidden', hasRewards);

  unclaimedPosts.forEach((post) => {
    const card = document.createElement('div');
    card.className = 'gift-card gift-post-card';

    const info = document.createElement('div');
    info.className = 'gift-card-info';
    const title = document.createElement('div');
    title.className = 'gift-card-title';
    title.textContent =
      post.itemType === 'coin'
        ? `📮 運営からのプレゼント（+${Number(post.coinAmount || 0).toLocaleString()} 🪙 コイン）`
        : `📮 運営からのプレゼント（${post.ballName || post.ballId}）`;
    const meta = document.createElement('div');
    meta.className = 'gift-post-meta';
    meta.textContent = `送信者: ${post.issuerName || '運営者'}${post.selectorType === 'all' ? '（全員向け）' : ''}`;
    info.appendChild(title);
    info.appendChild(meta);
    if (post.message) {
      const msgEl = document.createElement('p');
      msgEl.className = 'gift-post-message';
      msgEl.textContent = post.message;
      info.appendChild(msgEl);
    }

    const claimBtn = document.createElement('button');
    claimBtn.type = 'button';
    claimBtn.className = 'arcade-btn btn-green gift-claim-btn';
    claimBtn.textContent = '受け取る';
    claimBtn.addEventListener('click', () => claimAdminPostReward(post));

    card.appendChild(info);
    card.appendChild(claimBtn);
    giftListEl.appendChild(card);
  });

  renderAdminSentPostsEditor();

  unclaimedMarketSales.forEach((sale) => {
    const isCrateSale =
      sale.itemType === 'crate' || sale.ballRarity === 'crate' || isMarketCrateId(sale.ballId);
    const crateSpec = isCrateSale ? getCrateSpec(sale.ballId) : null;
    const spec = isCrateSale ? null : resolveBallSpec(sale.ballId, BALL_CATALOG);
    const card = document.createElement('div');
    card.className = 'gift-card';

    const info = document.createElement('div');
    info.className = 'gift-card-info';
    const title = document.createElement('div');
    title.className = 'gift-card-title';
    title.textContent = isCrateSale
      ? `🏪 オフラインプラザ売却報酬（${crateSpec?.name || sale.ballId}）`
      : `🏪 オフラインプラザ売却報酬（${spec?.name || sale.ballId} Lv.${sale.ballLevel}）`;
    const desc = document.createElement('div');
    desc.className = 'gift-card-desc';
    const buyerText = sale.buyerName ? `購入者: ${sale.buyerName} ／ ` : '';
    desc.textContent = `${buyerText}+${(Number(sale.priceCoins) || 0).toLocaleString()} 🪙 コイン`;
    info.appendChild(title);
    info.appendChild(desc);

    const claimBtn = document.createElement('button');
    claimBtn.type = 'button';
    claimBtn.className = 'arcade-btn btn-green gift-claim-btn';
    claimBtn.textContent = '受け取る';
    claimBtn.addEventListener('click', () => claimMarketSaleReward(sale));

    card.appendChild(info);
    card.appendChild(claimBtn);
    giftListEl.appendChild(card);
  });

  unclaimedGiftRewards.forEach((reward) => {
    const card = document.createElement('div');
    card.className = 'gift-card';

    const info = document.createElement('div');
    info.className = 'gift-card-info';
    const title = document.createElement('div');
    title.className = 'gift-card-title';
    const rankLabel = reward.rank || 1;
    title.textContent = `🏆 エンドレス週間${rankLabel}位報酬 (${reward.weekId}週 / Wave ${reward.bestWave})`;
    const desc = document.createElement('div');
    desc.className = 'gift-card-desc';
    const coinText = `${(Number(reward.coins) || 0).toLocaleString()} 🪙 コイン`;
    desc.textContent = reward.ballId
      ? `${reward.ballName || 'タイタンドリルボール'} + ${coinText}`
      : coinText;
    info.appendChild(title);
    info.appendChild(desc);

    const claimBtn = document.createElement('button');
    claimBtn.type = 'button';
    claimBtn.className = 'arcade-btn btn-green gift-claim-btn';
    claimBtn.textContent = '受け取る';
    claimBtn.addEventListener('click', () => claimEndlessGiftReward(reward));

    card.appendChild(info);
    card.appendChild(claimBtn);
    giftListEl.appendChild(card);
  });
}

function openGiftModal() {
  if (!giftModal) return;
  playOpenSound(profile.volume);
  setGiftFeedback('');
  refreshUnclaimedEndlessRewards();
  renderGiftModal();
  giftModal.classList.remove('hidden');
  refreshEndlessLeaderboardFromServer().catch(() => {});
  fetchMarketListings()
    .then((items) => {
      if (Array.isArray(items)) {
        marketListings = items;
        refreshUnclaimedEndlessRewards();
      }
    })
    .catch(() => {});
}

function closeGiftModal() {
  if (!giftModal || giftModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  giftModal.classList.add('hidden');
}

function clearStoryAutoTimer() {
  if (storySceneTimer) {
    clearTimeout(storySceneTimer);
    storySceneTimer = null;
  }
}

function resolveStoryActorSpec(actorId) {
  const fromCatalog = resolveBallSpec(actorId, BALL_CATALOG);
  if (fromCatalog) return fromCatalog;
  const fromEnemy = NPC_ENEMY_BALLS.find((b) => b.id === actorId);
  if (fromEnemy) return fromEnemy;
  return { id: actorId, name: actorId, svg: '' };
}

function renderStoryScreen() {
  const normalCleared = normalizeClearedStoryStages(profile.storyClearedStages);
  const hardCleared = normalizeClearedStoryStages(profile.storyHardClearedStages);
  const hardUnlocked = isStoryHardModeUnlocked(normalCleared);
  const ch2Unlocked = isStoryChapter2Unlocked(normalCleared);
  if (activeStoryDifficulty === 'hard' && !hardUnlocked) {
    activeStoryDifficulty = 'normal';
  }
  const isHardView = activeStoryDifficulty === 'hard';
  const cleared = isHardView ? hardCleared : normalCleared;

  if (storyScreenTitleEl) {
    storyScreenTitleEl.textContent = isHardView
      ? 'チャプター1（ハード）：激戦の草原マップ'
      : 'チャプター1：草原マップ';
  }
  if (storyDiffNormalBtn) {
    storyDiffNormalBtn.classList.toggle('is-active', !isHardView);
    storyDiffNormalBtn.setAttribute('aria-selected', String(!isHardView));
  }
  if (storyDiffHardBtn) {
    storyDiffHardBtn.disabled = !hardUnlocked;
    storyDiffHardBtn.classList.toggle('is-hard-locked', !hardUnlocked);
    storyDiffHardBtn.classList.toggle('is-active', isHardView);
    storyDiffHardBtn.setAttribute('aria-selected', String(isHardView));
    storyDiffHardBtn.textContent = hardUnlocked ? '🔥 ハード' : '🔒 ハード';
  }
  if (storyChapter2BannerEl) {
    storyChapter2BannerEl.classList.toggle('hidden', !ch2Unlocked);
  }
  if (storyMapViewportEl) {
    storyMapViewportEl.classList.toggle('is-hard-mode', isHardView);
  }
  if (storyProgressSummaryEl) {
    storyProgressSummaryEl.textContent = `${isHardView ? 'ハード' : 'ノーマル'} クリア: ${cleared.length} / ${GRASSLAND_TOTAL_STAGES}`;
  }
  if (!storyMapBoardEl) return;
  storyMapBoardEl.innerHTML = '';

  const stageCount = STORY_GRASSLAND_STAGES.length;
  const startX = 110;
  const stepX = 160;
  const trackWidth = startX * 2 + stepX * Math.max(0, stageCount - 1);
  storyMapBoardEl.style.width = `${trackWidth}px`;

  // Gentle winding vertical positions inside the grassland zone (below sky horizon at ~94px)
  const yPattern = [212, 168, 224, 174, 206, 166, 220, 176, 214, 168, 222, 174, 212, 170, 202];
  const nodeCoords = STORY_GRASSLAND_STAGES.map((spec, idx) => ({
    spec,
    x: startX + idx * stepX,
    y: yPattern[idx % yPattern.length],
    status: getStoryStageStatus(spec.stage, cleared),
  }));

  // 1. Winding road SVG connecting Stage 1 -> 15
  const svgNS = 'http://www.w3.org/2000/svg';
  const pathSvg = document.createElementNS(svgNS, 'svg');
  pathSvg.setAttribute('class', 'story-map-path-svg');
  pathSvg.setAttribute('viewBox', `0 0 ${trackWidth} 360`);
  pathSvg.setAttribute('preserveAspectRatio', 'none');

  for (let i = 0; i < nodeCoords.length - 1; i += 1) {
    const a = nodeCoords[i];
    const b = nodeCoords[i + 1];
    const midX = (a.x + b.x) / 2;
    const d = `M ${a.x} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x} ${b.y}`;
    const isClearedSeg = a.status === 'cleared';
    const isWarSeg = isHardView || a.spec.stage >= 10;

    const border = document.createElementNS(svgNS, 'path');
    border.setAttribute('d', d);
    border.setAttribute('fill', 'none');
    border.setAttribute('stroke', isClearedSeg ? '#14532d' : isWarSeg ? '#450a0a' : '#78350f');
    border.setAttribute('stroke-width', '26');
    border.setAttribute('stroke-linecap', 'round');
    pathSvg.appendChild(border);

    const fill = document.createElementNS(svgNS, 'path');
    fill.setAttribute('d', d);
    fill.setAttribute('fill', 'none');
    fill.setAttribute('stroke', isClearedSeg ? '#facc15' : isWarSeg ? '#fca5a5' : '#fde68a');
    fill.setAttribute('stroke-width', '16');
    fill.setAttribute('stroke-linecap', 'round');
    if (!isClearedSeg && (b.status === 'coming_soon' || b.status === 'locked')) {
      fill.setAttribute('stroke-dasharray', '14 12');
    }
    pathSvg.appendChild(fill);
  }
  storyMapBoardEl.appendChild(pathSvg);

  // 2. Scenery props (clouds/smoke, trees/fire, flowers/debris)
  const scenery = document.createElement('div');
  scenery.className = 'story-map-scenery';
  scenery.setAttribute('aria-hidden', 'true');
  const props = [];
  for (let x = 140; x < trackWidth - 80; x += 290) {
    const isWarCloud = isHardView || x > trackWidth * 0.62;
    props.push({
      cls: isWarCloud ? 'story-map-cloud is-war-cloud' : 'story-map-cloud',
      icon: '☁️',
      x,
      y: 40 + ((x / 290) % 2) * 16,
    });
  }
  nodeCoords.forEach((pt, idx) => {
    const isWarNode = isHardView || pt.spec.stage >= 11;
    const treeY = pt.y > 195 ? 114 : 308;
    props.push({
      cls: 'story-map-tree',
      icon: isWarNode ? (idx % 2 === 0 ? '🔥' : '🏚️') : idx % 3 === 0 ? '🌳' : idx % 3 === 1 ? '🌲' : '🌿',
      x: pt.x + (idx % 2 === 0 ? 78 : -74),
      y: treeY,
    });
    props.push({
      cls: 'story-map-flower',
      icon: isWarNode ? (idx % 2 === 0 ? '💥' : '⚔️') : idx % 2 === 0 ? '🌼' : '🌷',
      x: pt.x + (idx % 2 === 0 ? -52 : 52),
      y: pt.y > 195 ? 298 : 118,
    });
  });
  props.push({ cls: 'story-map-sign', icon: isHardView ? '☠️' : '🚩', x: startX - 58, y: 204 });
  props.forEach((p) => {
    const span = document.createElement('span');
    span.className = `story-map-prop ${p.cls}`;
    span.style.left = `${p.x}px`;
    span.style.top = `${p.y}px`;
    span.textContent = p.icon;
    scenery.appendChild(span);
  });
  storyMapBoardEl.appendChild(scenery);

  // 3. Stage nodes positioned along the winding path
  let activeNodeX = null;
  nodeCoords.forEach(({ spec, x, y, status }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.storyStage = String(spec.stage);
    btn.setAttribute('role', 'listitem');
    btn.style.left = `${x}px`;
    btn.style.top = `${y}px`;
    const classes = ['story-stage-node'];
    if (spec.isBoss) classes.push('is-boss');
    else if (spec.isMiniBoss) classes.push('is-miniboss');
    if (isHardView || spec.stage >= 11) classes.push('is-war');
    if (status === 'available') classes.push('is-available');
    if (status === 'cleared') classes.push('is-cleared');
    if (status === 'locked') classes.push('is-locked');
    if (status === 'coming_soon') classes.push('is-coming-soon');
    btn.className = classes.join(' ');
    btn.disabled = status !== 'available';

    if (status === 'available' && activeNodeX === null) {
      activeNodeX = x;
    }

    const statusLabel =
      status === 'cleared'
        ? 'クリア済'
        : status === 'available'
          ? '挑戦する'
          : status === 'coming_soon'
            ? '準備中'
            : 'ロック';
    const hardBonusLine =
      isHardView && spec.stage === GRASSLAND_TOTAL_STAGES
        ? '<span class="story-stage-bonus">🎁 リル・エリートスポンジ</span>'
        : '';
    btn.innerHTML = `
      <span class="story-stage-medallion">
        <span class="story-stage-num">${spec.isBoss ? '👑' : spec.isMiniBoss ? '★' : ''}${spec.stage}</span>
      </span>
      <span class="story-stage-card">
        <span class="story-stage-title">${spec.title}</span>
        <span class="story-stage-enemy">${spec.enemyLabel}</span>
        <span class="story-stage-reward">${spec.rewardCoins.toLocaleString()} 🪙</span>
        ${hardBonusLine}
        <span class="story-stage-status">${statusLabel}</span>
      </span>
    `;
    if (status === 'available') {
      btn.addEventListener('click', () => {
        const curCleared = isHardView ? profile.storyHardClearedStages : profile.storyClearedStages;
        if (!canPlayStoryStage(spec.stage, curCleared)) return;
        startVsMatchmaking('story', spec.stage, isHardView ? 'hard' : 'normal');
      });
    }
    storyMapBoardEl.appendChild(btn);
  });

  if (storyMapViewportEl && activeNodeX !== null) {
    requestAnimationFrame(() => {
      const targetLeft = Math.max(0, activeNodeX - storyMapViewportEl.clientWidth / 2);
      storyMapViewportEl.scrollLeft = targetLeft;
    });
  }
}

function renderStoryScene() {
  clearStoryAutoTimer();
  const scenes = activeStoryScenes;
  if (!Array.isArray(scenes) || scenes.length === 0) return;
  const idx = Math.max(0, Math.min(scenes.length - 1, activeStorySceneIndex));
  activeStorySceneIndex = idx;
  const scene = scenes[idx];
  const isLast = idx >= scenes.length - 1;

  if (storyCinemaStageEl) {
    storyCinemaStageEl.className = `story-cinema-stage phase-${scene.phase}`;
  }
  if (storySceneBadgeEl) storySceneBadgeEl.textContent = scene.badge || '';
  if (storySceneStepTextEl) storySceneStepTextEl.textContent = `${idx + 1} / ${scenes.length}`;
  if (storyProgressFillEl) {
    storyProgressFillEl.style.width = `${Math.round(((idx + 1) / scenes.length) * 100)}%`;
  }
  if (storySpeakerNameEl) storySpeakerNameEl.textContent = scene.speaker || 'ナレーション';
  if (storySceneTitleEl) storySceneTitleEl.textContent = scene.title || '';
  if (storySceneTextEl) storySceneTextEl.textContent = scene.text || '';

  if (storyStageActorsEl) {
    storyStageActorsEl.innerHTML = '';
    const castIds = Array.isArray(scene.cast) ? scene.cast : [];
    castIds.forEach((actorId) => {
      const spec = resolveStoryActorSpec(actorId);
      const isEnemy = actorId === 'rival_ball';
      let motionClass = 'story-actor-cheer';
      if (scene.phase === 'playing_together') {
        motionClass = 'story-actor-play';
      } else if (scene.phase === 'enemy_invasion') {
        motionClass = isEnemy ? 'story-actor-march story-actor-enemy' : 'story-actor-cheer';
      } else if (scene.phase === 'sponge_battle') {
        motionClass = isEnemy ? 'story-actor-attack-enemy story-actor-enemy' : 'story-actor-attack-hero';
      }

      const actorEl = document.createElement('div');
      actorEl.className = `story-actor ${motionClass}`;
      actorEl.innerHTML = `
        <div class="story-actor-sprite">${spec.svg || ''}</div>
        <span class="story-actor-name">${spec.name || actorId}</span>
      `;
      storyStageActorsEl.appendChild(actorEl);
    });
  }

  if (storyClashFxEl) {
    storyClashFxEl.classList.toggle('hidden', scene.phase !== 'sponge_battle');
  }
  if (storyEndedBannerEl) {
    storyEndedBannerEl.classList.toggle('hidden', scene.phase !== 'to_be_continued');
  }

  if (storyPrevBtn) storyPrevBtn.disabled = idx <= 0;
  if (storyNextBtn) storyNextBtn.disabled = isLast;
  if (storyPlayPauseBtn) {
    storyPlayPauseBtn.disabled = isLast;
    storyPlayPauseBtn.textContent = isLast
      ? '🎬 完結'
      : isStoryAutoPlaying
        ? '⏸ 一時停止'
        : '▶ 自動再生';
  }

  if (
    isStoryAutoPlaying &&
    !isLast &&
    scene.durationMs > 0 &&
    storyPlayerModal &&
    !storyPlayerModal.classList.contains('hidden')
  ) {
    storySceneTimer = setTimeout(() => {
      if (
        !isStoryAutoPlaying ||
        !storyPlayerModal ||
        storyPlayerModal.classList.contains('hidden')
      ) {
        return;
      }
      if (activeStorySceneIndex < activeStoryScenes.length - 1) {
        activeStorySceneIndex += 1;
        renderStoryScene();
      }
    }, scene.durationMs);
  }
}

function openStoryPlayer(chapterId = 'chapter_1', { markWatched = true } = {}) {
  const chapter = getStoryChapterById(chapterId);
  const scenes = getStoryScenesForChapter(chapterId);
  if (!chapter || scenes.length === 0 || !storyPlayerModal) return;

  if (markWatched && !hasWatchedStoryChapter(profile.storyWatchedChapters, chapterId)) {
    profile = {
      ...profile,
      storyWatchedChapters: markStoryChapterWatched(profile.storyWatchedChapters, chapterId),
    };
    saveProfile(profile);
    renderStoryScreen();
  }

  activeStoryChapterId = chapterId;
  activeStoryScenes = scenes;
  activeStorySceneIndex = 0;
  isStoryAutoPlaying = true;
  if (storyPlayerTitleEl) {
    storyPlayerTitleEl.textContent = `🎬 ${chapter.title}：${chapter.subtitle}`;
  }
  playOpenSound(profile.volume);
  storyPlayerModal.classList.remove('hidden');
  renderStoryScene();
}

function closeStoryPlayerModal({ playSound = true } = {}) {
  clearStoryAutoTimer();
  isStoryAutoPlaying = false;
  if (!storyPlayerModal || storyPlayerModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  storyPlayerModal.classList.add('hidden');
}

function openStoryPrepModal() {
  if (!storyPrepModal) return;
  playOpenSound(profile.volume);
  storyPrepModal.classList.remove('hidden');
}

function closeStoryPrepModal({ playSound = true } = {}) {
  if (!storyPrepModal || storyPrepModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  storyPrepModal.classList.add('hidden');
}

function openStoryArchiveModal() {
  if (!storyArchiveModal || !storyArchiveListEl) return;
  const entries = getStoryArchiveEntries(profile.storyWatchedChapters);
  storyArchiveListEl.innerHTML = '';

  entries.forEach((entry) => {
    const row = document.createElement('div');
    row.className = `story-archive-item ${entry.canWatchNow ? '' : 'is-locked'}`;

    const info = document.createElement('div');
    info.className = 'story-archive-info';
    const statusText = !entry.canWatchNow
      ? '準備中'
      : entry.watched
        ? '視聴済み・いつでも再生可能'
        : '公開中（未視聴）';
    info.innerHTML = `
      <h3 class="story-archive-item-title">${entry.title}：${entry.subtitle}</h3>
      <p class="story-archive-item-meta">${statusText} — ${entry.summary}</p>
    `;
    row.appendChild(info);

    const btn = document.createElement('button');
    btn.type = 'button';
    if (entry.canWatchNow) {
      btn.className = 'arcade-btn-sm btn-gold';
      btn.textContent = '🎬 再生する';
      btn.addEventListener('click', () => {
        closeStoryArchiveModal({ playSound: false });
        openStoryPlayer(entry.id, { markWatched: true });
      });
    } else {
      btn.className = 'arcade-btn-sm btn-slate';
      btn.textContent = '準備中';
      btn.disabled = true;
    }
    row.appendChild(btn);
    storyArchiveListEl.appendChild(row);
  });

  playOpenSound(profile.volume);
  storyArchiveModal.classList.remove('hidden');
}

function closeStoryArchiveModal({ playSound = true } = {}) {
  if (!storyArchiveModal || storyArchiveModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  storyArchiveModal.classList.add('hidden');
}

function setScreen(screen) {
  currentScreen = screen;
  const isShop = currentScreen === 'shop';
  const isUpgrade = currentScreen === 'upgrade';
  const isIndex = currentScreen === 'index';
  const isUpdates = currentScreen === 'updates';
  const isStoryMovies = currentScreen === 'story_movies';
  const isTrade = currentScreen === 'trade';
  const isCraft = currentScreen === 'craft';
  const isEquip = currentScreen === 'equip';
  const isEndless = currentScreen === 'endless';
  const isStory = currentScreen === 'story';
  const isParty = currentScreen === 'party';
  const isBattle = currentScreen === 'battle';
  const isAdventCalendar = currentScreen === 'advent_calendar';
  const isChristmasShop = currentScreen === 'christmas_shop';
  const isNewYearShop = currentScreen === 'newyear_shop';
  const isFinalSale = currentScreen === 'final_sale';
  if (currentScreen !== 'mode' && materialGuideModal && !materialGuideModal.classList.contains('hidden')) {
    materialGuideModal.classList.add('hidden');
  }
  if (!isParty) {
    closePartyInviteModal({ playSound: false });
  }
  if (!isEquip && !isNewYearShop) {
    closeEquipItemDetailModal({ playSound: false });
    closeCrateOpenModal({ playSound: false });
  }
  if (!isTrade) {
    closeMarketSellModal({ playSound: false });
    closeMarketBuyConfirmModal({ playSound: false });
    closeTradeGuideModal({ playSound: false });
    closeMarketCrateDetailModal({ playSound: false });
  }
  if (!isStory) {
    closeStoryPlayerModal({ playSound: false });
    closeStoryPrepModal({ playSound: false });
    closeStoryArchiveModal({ playSound: false });
  }
  if (currentScreen !== 'newyear_event') {
    closeNewYearPrepModal({ playSound: false });
  }
  if (!isBattle && !isParty && currentPartyRoom) {
    leaveCurrentPartyRoomIfJoined();
  }
  ensurePartyStreamConnected();

  if (!isBattle) {
    hideDragonGliderCutscene();
    hideHatsuhinodeCutscene();
    resolvePendingMagicianChoice(null);
    battleSessionCounter += 1;
    battleState = null;
    battleResultModal.classList.add('hidden');
    clearActiveBattleSnapshot();
    if (battleScreenEl) {
      battleScreenEl.classList.remove('battle-screen-stacked', 'battle-screen-stacked-dense');
    }
    if (battleArenaEl) {
      battleArenaEl.classList.remove('battle-bg-war', 'battle-bg-hard-war');
    }
    saveProfile(profile);
  }

  applyScreenVisibility();

  if (isStory) {
    renderStoryScreen();
  }
  if (isEndless) {
    renderEndlessScreen();
    ensureEndlessLeaderboardSubscription().catch(() => {});
    refreshEndlessLeaderboardFromServer().catch(() => {});
  } else {
    stopEndlessLeaderboardSubscription();
  }

  if (isParty) {
    ensurePartyStreamConnected();
    showPartyFeedback('');
    renderPartyScreen();
    refreshPartyRoomsFromServer();
  }

  if (isShop) {
    shopTab = 'boost';
    if (shopStatusMsg) shopStatusMsg.classList.add('hidden');
    renderShopScreen();
  }

  if (isUpgrade) {
    upgradeInspectorFeedback = '';
    renderUpgradeScreen();
  }

  if (isAdventCalendar) {
    renderAdventCalendarScreen();
  }

  if (isChristmasShop) {
    renderChristmasShopScreen();
  }

  if (isNewYearShop) {
    if (newYearShopStatusMsg) newYearShopStatusMsg.classList.add('hidden');
    renderNewYearShopScreen();
  }

  if (isFinalSale) {
    renderFinalSaleScreen();
  }

  if (isTrade) {
    showTradeFeedback('');
    startTradePlazaSubscriptions().catch(() => {});
    renderTradePlaza();
  } else {
    stopTradeOnlinePlayersSubscription();
  }

  if (isIndex) {
    indexFilterRarity = 'all';
    showIndexFeedback('');
    renderIndexScreen();
  }

  if (isUpdates) {
    updatesFilterKind = 'all';
    openUpdatesScreenContent();
  } else {
    stopUpdatesShowcaseTimer();
  }

  if (isStoryMovies) {
    openStoryMoviesScreenContent();
  } else {
    stopStoryMoviesTimer();
  }

  if (isCraft) {
    craftCategory = 'all';
    if (craftStatusMsg) craftStatusMsg.classList.add('hidden');
    renderCraftScreen();
  }

  if (isEquip) {
    equipMode = 'equip';
    equipStatusMsg.classList.add('hidden');
    ballSearchQuery = '';
    ballSearchInput.value = '';
    renderEquipScreen();
  }

  if (isBattle) {
    battleFxLayer.innerHTML = '';
    initBattleState(pendingBattleMode, pendingBattleStartWave);
    pendingBattleMode = 'vs';
    pendingBattleStartWave = 1;
    renderBattleSpeed();
    renderBattleTyping();
    renderBattleUnits();
    renderBattleKeyboardVisibility();
    renderBoostTimerWidget();
    saveActiveBattleSnapshot();
    if (!profile.buttonKeyboard) {
      setTimeout(() => {
        mobileTypingInput.focus();
      }, 40);
    }
  }
}

function renderVolumeUI() {
  volumeBadge.textContent = String(draftVolume);
  volumeSlider.value = String(draftVolume);
  if (draftVolume === 0) {
    volumeIconWrap.innerHTML =
      '<svg viewBox="0 0 24 24" class="volume-icon-off" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>';
  } else {
    volumeIconWrap.innerHTML =
      '<svg viewBox="0 0 24 24" class="volume-icon-on" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  }
}

function renderSettingsControlsUI() {
  if (buttonKeyboardToggle) {
    buttonKeyboardToggle.setAttribute('aria-checked', String(draftButtonKeyboard));
    buttonKeyboardToggle.textContent = draftButtonKeyboard ? 'ON' : 'OFF';
    buttonKeyboardToggle.classList.toggle('setting-switch-btn-on', draftButtonKeyboard);
  }
  if (partyInvitesToggle) {
    partyInvitesToggle.setAttribute('aria-checked', String(draftPartyInvitesEnabled));
    partyInvitesToggle.textContent = draftPartyInvitesEnabled ? 'ON' : 'OFF';
    partyInvitesToggle.classList.toggle('setting-switch-btn-on', draftPartyInvitesEnabled);
  }
  if (tradeRequestsToggle) {
    tradeRequestsToggle.setAttribute('aria-checked', String(draftTradeRequestsEnabled));
    tradeRequestsToggle.textContent = draftTradeRequestsEnabled ? 'ON' : 'OFF';
    tradeRequestsToggle.classList.toggle('setting-switch-btn-on', draftTradeRequestsEnabled);
  }
  if (screenScaleBadge) {
    screenScaleBadge.textContent = `${draftScreenScale}%`;
  }
  if (screenScaleSlider) {
    screenScaleSlider.value = String(draftScreenScale);
  }
  if (themeClassicBtn) {
    themeClassicBtn.classList.add('is-selected');
    themeClassicBtn.setAttribute('aria-pressed', 'true');
  }
}

function renderTabs() {
  const isSettings = activeTab === 'settings';
  tabBtnSettings.setAttribute('aria-selected', String(isSettings));
  tabBtnProfile.setAttribute('aria-selected', String(!isSettings));

  tabBtnSettings.classList.toggle('tab-btn-active-gold', isSettings);
  tabBtnProfile.classList.toggle('tab-btn-active-blue', !isSettings);
  tabLabelProfile.classList.toggle('arcade-outline-white', !isSettings);

  panelSettings.classList.toggle('hidden', !isSettings);
  panelProfile.classList.toggle('hidden', isSettings);
}

function renderUsernameValidation() {
  const trimmed = draftUsername.trim();
  const valid = isValidUsername(draftUsername);

  applyFormattedUsername(previewUsernameEl, trimmed || 'プレイヤー');
  usernameCounter.textContent = `${trimmed.length} / ${MAX_USERNAME_LENGTH}文字`;
  usernameCounter.classList.toggle('field-counter-error', !valid);
  usernameInput.classList.toggle('text-input-error', !valid);

  if (!valid) {
    usernameHint.textContent = `ユーザー名は${MIN_USERNAME_LENGTH}〜${MAX_USERNAME_LENGTH}文字で入力してください`;
    usernameHint.classList.add('field-hint-error');
    usernameHint.setAttribute('role', 'alert');
  } else {
    usernameHint.textContent = `${MIN_USERNAME_LENGTH}文字以上${MAX_USERNAME_LENGTH}文字以内で設定できます`;
    usernameHint.classList.remove('field-hint-error');
    usernameHint.removeAttribute('role');
  }

  settingsSaveBtn.disabled = !valid;
}

function renderPixelGrid() {
  for (let i = 0; i < TOTAL_PIXELS; i++) {
    pixelCells[i].style.backgroundColor = draftPixels[i];
  }
  renderAvatarCanvas(previewAvatarCanvas, draftPixels);
  undoBtn.disabled = history.length === 0;
}

function renderToolsAndColors() {
  mirrorBtn.setAttribute('aria-pressed', String(mirrorX));
  mirrorBtn.classList.toggle('mini-btn-active', mirrorX);

  toolButtons.forEach((btn) => {
    const active = btn.dataset.tool === currentTool;
    btn.setAttribute('aria-pressed', String(active));
    btn.classList.toggle('tool-btn-active', active);
  });

  freeColorInput.value = selectedColor;
  freeColorHex.textContent = selectedColor;

  swatchButtons.forEach(({ hex, el }) => {
    const isSelected =
      selectedColor.toLowerCase() === hex.toLowerCase() && currentTool !== 'eraser';
    el.classList.toggle('color-swatch-selected', isSelected);
  });
}

function pushHistorySnapshot(pixelsSnapshot) {
  history = [...history.slice(-29), [...pixelsSnapshot]];
}

function applyDrawAt(index, pixels) {
  const paintColor = currentTool === 'eraser' ? DEFAULT_PIXEL_COLOR : selectedColor;
  const next = [...pixels];
  next[index] = paintColor;
  if (mirrorX) {
    const col = index % GRID_SIZE;
    const row = Math.floor(index / GRID_SIZE);
    const mirrorIndex = row * GRID_SIZE + (GRID_SIZE - 1 - col);
    next[mirrorIndex] = paintColor;
  }
  return next;
}

function floodFill(startIndex, targetColor, replacementColor) {
  if (targetColor.toLowerCase() === replacementColor.toLowerCase()) return;
  pushHistorySnapshot(draftPixels);
  const next = [...draftPixels];
  const queue = [startIndex];
  const visited = new Set();

  while (queue.length > 0) {
    const idx = queue.shift();
    if (visited.has(idx)) continue;
    visited.add(idx);
    if ((next[idx] || '').toLowerCase() !== targetColor.toLowerCase()) continue;
    next[idx] = replacementColor;

    const col = idx % GRID_SIZE;
    const row = Math.floor(idx / GRID_SIZE);
    if (col > 0) queue.push(idx - 1);
    if (col < GRID_SIZE - 1) queue.push(idx + 1);
    if (row > 0) queue.push(idx - GRID_SIZE);
    if (row < GRID_SIZE - 1) queue.push(idx + GRID_SIZE);
  }

  draftPixels = next;
  renderPixelGrid();
}

function buildEditorDOM() {
  for (let i = 0; i < TOTAL_PIXELS; i++) {
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'pixel-cell';
    cell.dataset.pixelIndex = String(i);
    cell.setAttribute(
      'aria-label',
      `ピクセル ${Math.floor(i / GRID_SIZE) + 1}行 ${(i % GRID_SIZE) + 1}列`
    );

    cell.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (currentTool === 'eyedropper') {
        selectedColor = draftPixels[i] || DEFAULT_PIXEL_COLOR;
        currentTool = 'pen';
        playClickSound(draftVolume);
        renderToolsAndColors();
        return;
      }
      if (currentTool === 'fill') {
        floodFill(i, draftPixels[i] || DEFAULT_PIXEL_COLOR, selectedColor);
        playClickSound(draftVolume);
        return;
      }
      strokeSnapshot = [...draftPixels];
      isDrawing = true;
      draftPixels = applyDrawAt(i, draftPixels);
      renderPixelGrid();
    });

    pixelGridEl.appendChild(cell);
    pixelCells.push(cell);
  }

  PALETTE_COLORS.forEach((swatch) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'color-swatch';
    btn.style.backgroundColor = swatch.hex;
    btn.title = swatch.name;
    btn.setAttribute('aria-label', `色: ${swatch.name}`);
    btn.addEventListener('click', () => {
      playClickSound(draftVolume);
      selectedColor = swatch.hex;
      if (currentTool === 'eraser') currentTool = 'pen';
      renderToolsAndColors();
    });
    colorSwatchesEl.appendChild(btn);
    swatchButtons.push({ hex: swatch.hex, el: btn });
  });
}

function openSettingsModal(initialTab = 'settings') {
  playOpenSound(profile.volume);
  activeTab = initialTab === 'profile' ? 'profile' : 'settings';
  draftVolume = profile.volume;
  draftButtonKeyboard = Boolean(profile.buttonKeyboard);
  draftPartyInvitesEnabled = profile.partyInvitesEnabled !== false;
  draftTradeRequestsEnabled = profile.tradeRequestsEnabled !== false;
  draftScreenScale = clampScreenScale(profile.screenScale);
  draftBgTheme = normalizeBgTheme(profile.bgTheme);
  draftUsername = profile.username;
  draftPixels = [...profile.pixels];
  history = [];
  currentTool = 'pen';
  isDrawing = false;
  strokeSnapshot = null;

  usernameInput.value = draftUsername;
  if (webkeyDisplayInput) {
    webkeyDisplayInput.value = getSelfVisitorId();
  }
  if (webkeyRestoreInput) {
    webkeyRestoreInput.value = '';
  }
  if (webkeyFeedback) {
    webkeyFeedback.textContent = 'アカウントデータはWebキーでも自動保存されています';
    webkeyFeedback.classList.remove('field-hint-error');
  }
  renderTabs();
  renderVolumeUI();
  renderSettingsControlsUI();
  renderUsernameValidation();
  renderPixelGrid();
  renderToolsAndColors();

  settingsModal.classList.remove('hidden');
  if (activeTab === 'profile' && usernameInput) {
    setTimeout(() => {
      usernameInput.focus();
      usernameInput.select();
    }, 30);
  }
}

function closeSettingsModal() {
  playClickSound(profile.volume);
  isDrawing = false;
  strokeSnapshot = null;
  applyScreenScale(profile.screenScale);
  applyBgTheme(profile.bgTheme);
  settingsModal.classList.add('hidden');
}

// Event Listeners
function closeNoticeModal() {
  if (!noticeModal || noticeModal.classList.contains('hidden')) return;
  noticeModal.classList.add('hidden');
  playClickSound(profile.volume);
}

if (noticeCloseBtn) {
  noticeCloseBtn.addEventListener('click', closeNoticeModal);
}
if (noticeModal) {
  noticeModal.addEventListener('click', (e) => {
    if (e.target === noticeModal) {
      closeNoticeModal();
    }
  });
}
if (typeof window !== 'undefined') {
  window.__btAppInitialized = true;
}

document.querySelectorAll('[data-menu-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    playClickSound(profile.volume);
  });
});

if (renamePromptBtn) {
  renamePromptBtn.addEventListener('click', () => {
    openSettingsModal('profile');
  });
}

openPlayBtn.addEventListener('click', () => {
  playOpenSound(profile.volume);
  setScreen('mode');
});

if (openChristmasEventBtn) {
  openChristmasEventBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('christmas_event');
  });
}

const NEW_YEAR_PREP_COPY = {
  play: {
    title: '🎍 正月イベント・プレイ',
    lead: '「プレイ」はただいま準備中です！',
    desc: '特別なバトルや報酬を用意しています。公開まで楽しみにお待ちください。',
  },
  shop: {
    title: '🎍 正月イベント・ショップ',
    lead: '「ショップ」はただいま準備中です！',
    desc: '正月限定のボールやアイテムを準備しています。公開まで楽しみにお待ちください。',
  },
  task: {
    title: '🎍 正月イベント・タスク',
    lead: '「タスク」はただいま準備中です！',
    desc: '毎日挑戦できるタスクや記念ミッションを準備しています。公開まで楽しみにお待ちください。',
  },
};

function openNewYearPrepModal(sectionKey) {
  if (!newYearPrepModal) return;
  const copy = NEW_YEAR_PREP_COPY[sectionKey] || {
    title: '🎍 正月イベント',
    lead: 'ただいま準備中です！',
    desc: '公開まで楽しみにお待ちください。',
  };
  if (newYearPrepTitleEl) newYearPrepTitleEl.textContent = copy.title;
  if (newYearPrepLeadEl) newYearPrepLeadEl.textContent = copy.lead;
  if (newYearPrepDescEl) newYearPrepDescEl.textContent = copy.desc;
  playOpenSound(profile.volume);
  newYearPrepModal.classList.remove('hidden');
}

function closeNewYearPrepModal({ playSound = true } = {}) {
  if (!newYearPrepModal || newYearPrepModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  newYearPrepModal.classList.add('hidden');
}

if (openNewYearEventBtn) {
  openNewYearEventBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('newyear_event');
  });
}
if (newYearPlayBtn) {
  newYearPlayBtn.addEventListener('click', () => openNewYearPrepModal('play'));
}
if (newYearShopBtn) {
  newYearShopBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('newyear_shop');
  });
}
if (newYearTaskBtn) {
  newYearTaskBtn.addEventListener('click', () => openNewYearPrepModal('task'));
}
if (newYearPrepXBtn) {
  newYearPrepXBtn.addEventListener('click', () => closeNewYearPrepModal());
}
if (newYearPrepCloseBtn) {
  newYearPrepCloseBtn.addEventListener('click', () => closeNewYearPrepModal());
}
if (newYearPrepModal) {
  newYearPrepModal.addEventListener('click', (e) => {
    if (e.target === newYearPrepModal) closeNewYearPrepModal();
  });
}
if (xmasPlayBtn) {
  xmasPlayBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    if (xmasDifficultyModal) xmasDifficultyModal.classList.remove('hidden');
  });
}
function closeXmasDifficultyModal() {
  if (!xmasDifficultyModal || xmasDifficultyModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  xmasDifficultyModal.classList.add('hidden');
}

function closeXmasComingSoonModal() {
  if (!xmasComingSoonModal || xmasComingSoonModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  xmasComingSoonModal.classList.add('hidden');
}

if (xmasDifficultyCloseBtn) {
  xmasDifficultyCloseBtn.addEventListener('click', closeXmasDifficultyModal);
}
if (xmasDifficultyModal) {
  xmasDifficultyModal.addEventListener('click', (e) => {
    if (e.target === xmasDifficultyModal) closeXmasDifficultyModal();
  });
}
if (xmasComingSoonXBtn) {
  xmasComingSoonXBtn.addEventListener('click', closeXmasComingSoonModal);
}
if (xmasComingSoonCloseBtn) {
  xmasComingSoonCloseBtn.addEventListener('click', closeXmasComingSoonModal);
}
if (xmasComingSoonModal) {
  xmasComingSoonModal.addEventListener('click', (e) => {
    if (e.target === xmasComingSoonModal) closeXmasComingSoonModal();
  });
}
if (xmasDiffEasyBtn) {
  xmasDiffEasyBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    if (xmasDifficultyModal) xmasDifficultyModal.classList.add('hidden');
    startVsMatchmaking('xmas_easy');
  });
}
if (xmasDiffNormalBtn) {
  xmasDiffNormalBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    if (xmasDifficultyModal) xmasDifficultyModal.classList.add('hidden');
    startVsMatchmaking('xmas_normal');
  });
}
if (xmasDiffHardBtn) {
  xmasDiffHardBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    if (xmasDifficultyModal) xmasDifficultyModal.classList.add('hidden');
    startVsMatchmaking('xmas_hard');
  });
}
if (xmasDiffNightmareBtn) {
  xmasDiffNightmareBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    if (xmasDifficultyModal) xmasDifficultyModal.classList.add('hidden');
    startVsMatchmaking('xmas_nightmare');
  });
}
if (xmasAdventBtn) {
  xmasAdventBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('advent_calendar');
  });
}
if (xmasShopBtn) {
  xmasShopBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('christmas_shop');
  });
}
if (xmasFinalSaleBtn) {
  xmasFinalSaleBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('final_sale');
  });
}
if (finalSaleBuyElfCampBtn) {
  finalSaleBuyElfCampBtn.addEventListener('click', () => {
    const res = purchaseFinalSaleElfCampBall(profile);
    if (!res.ok) {
      playErrorSound(profile.volume);
      showFinalSaleFeedback(res.message);
      return;
    }
    profile = res.nextProfile;
    saveProfile(profile);
    renderHud();
    renderFinalSaleScreen();
    playSaveSound(profile.volume);
    showFinalSaleFeedback(res.message);
  });
}
if (finalSaleBuyFrostDjBtn) {
  finalSaleBuyFrostDjBtn.addEventListener('click', () => {
    const res = purchaseFinalSaleFrostDjBall(profile);
    if (!res.ok) {
      playErrorSound(profile.volume);
      showFinalSaleFeedback(res.message);
      return;
    }
    profile = res.nextProfile;
    saveProfile(profile);
    renderHud();
    renderFinalSaleScreen();
    playSaveSound(profile.volume);
    showFinalSaleFeedback(res.message);
  });
}

if (openShopBtn) {
  openShopBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('shop');
  });
}

if (openUpgradeBtn) {
  openUpgradeBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('upgrade');
  });
}

if (hudXpBarBtn) {
  hudXpBarBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const expanded = hudXpBarBtn.classList.toggle('is-expanded');
    hudXpBarBtn.setAttribute('aria-expanded', String(expanded));
  });
}

if (upgradeBuyBtnEl) {
  upgradeBuyBtnEl.addEventListener('click', () => {
    const res = purchaseUpgrade(profile, selectedUpgradeId);
    if (!res.ok) {
      playErrorSound(profile.volume);
      upgradeInspectorFeedback = res.message;
      renderUpgradeScreen();
      return;
    }
    profile = {
      ...profile,
      upgradeCores: res.upgradeCores,
      upgrades: res.upgrades,
    };
    upgradeInspectorFeedback = res.message;
    saveProfile(profile);
    renderHud();
    playSaveSound(profile.volume);
  });
}

if (shopTabBoostBtn) {
  shopTabBoostBtn.addEventListener('click', () => {
    if (shopTab === 'boost') return;
    playClickSound(profile.volume);
    shopTab = 'boost';
    showShopFeedback('');
    renderShopScreen();
  });
}

if (shopTabCrateBtn) {
  shopTabCrateBtn.addEventListener('click', () => {
    if (shopTab === 'crate') return;
    playClickSound(profile.volume);
    shopTab = 'crate';
    showShopFeedback('');
    renderShopScreen();
  });
}

if (shopTabBallBtn) {
  shopTabBallBtn.addEventListener('click', () => {
    if (shopTab === 'ball') return;
    playClickSound(profile.volume);
    shopTab = 'ball';
    showShopFeedback('');
    renderShopScreen();
  });
}

if (shopTabItemBtn) {
  shopTabItemBtn.addEventListener('click', () => {
    if (shopTab === 'item') return;
    playClickSound(profile.volume);
    shopTab = 'item';
    showShopFeedback('');
    renderShopScreen();
  });
}

function setHomeMoreMenuOpen(isOpen) {
  if (!homeMoreMenuBtn || !homeMoreMenuPanel) return;
  const open = Boolean(isOpen);
  homeMoreMenuPanel.classList.toggle('hidden', !open);
  homeMoreMenuBtn.classList.toggle('is-open', open);
  homeMoreMenuBtn.setAttribute('aria-expanded', String(open));
}

if (homeMoreMenuBtn && homeMoreMenuPanel) {
  homeMoreMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = homeMoreMenuPanel.classList.contains('hidden');
    playClickSound(profile.volume);
    setHomeMoreMenuOpen(willOpen);
  });

  document.addEventListener('click', (e) => {
    if (homeMoreMenuPanel.classList.contains('hidden')) return;
    if (homeMoreMenuPanel.contains(e.target) || homeMoreMenuBtn.contains(e.target)) return;
    setHomeMoreMenuOpen(false);
  });
}

if (openTradeBtn) {
  openTradeBtn.addEventListener('click', () => {
    setHomeMoreMenuOpen(false);
    playOpenSound(profile.volume);
    setScreen('trade');
  });
}

if (openIndexBtn) {
  openIndexBtn.addEventListener('click', () => {
    setHomeMoreMenuOpen(false);
    playOpenSound(profile.volume);
    setScreen('index');
  });
}

if (openCraftBtn) {
  openCraftBtn.addEventListener('click', () => {
    setHomeMoreMenuOpen(false);
    playOpenSound(profile.volume);
    setScreen('craft');
  });
}

if (openUpdatesBtn) {
  openUpdatesBtn.addEventListener('click', () => {
    setHomeMoreMenuOpen(false);
    playOpenSound(profile.volume);
    setScreen('updates');
  });
}

if (openStoryMoviesBtn) {
  openStoryMoviesBtn.addEventListener('click', () => {
    setHomeMoreMenuOpen(false);
    playOpenSound(profile.volume);
    setScreen('story_movies');
  });
}

if (craftTabButtons.length > 0) {
  craftTabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextCat = btn.dataset.craftCat || 'all';
      if (craftCategory === nextCat) return;
      playClickSound(profile.volume);
      craftCategory = nextCat;
      renderCraftScreen();
    });
  });
}

if (tradeBackBtn) {
  tradeBackBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    setScreen('home');
  });
}

if (tradeRefreshBtn) {
  tradeRefreshBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    renderTradePlaza();
  });
}

openEquipBtn.addEventListener('click', () => {
  playOpenSound(profile.volume);
  setScreen('equip');
});

equipBackBtn.addEventListener('click', () => {
  playClickSound(profile.volume);
  if (currentScreen === 'party') {
    leaveCurrentPartyRoomIfJoined();
    setScreen('mode');
    return;
  }
  if (currentScreen === 'endless' || currentScreen === 'story') {
    setScreen('mode');
    return;
  }
  if (currentScreen === 'newyear_shop') {
    setScreen('newyear_event');
    return;
  }
  setScreen('home');
});

modeVsBtn.addEventListener('click', () => startVsMatchmaking('vs'));
if (modeStoryBtn) {
  modeStoryBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('story');
  });
}
if (storyMapScrollLeftBtn && storyMapViewportEl) {
  storyMapScrollLeftBtn.addEventListener('click', () => {
    storyMapViewportEl.scrollBy({ left: -340, behavior: 'smooth' });
  });
}
if (storyMapScrollRightBtn && storyMapViewportEl) {
  storyMapScrollRightBtn.addEventListener('click', () => {
    storyMapViewportEl.scrollBy({ left: 340, behavior: 'smooth' });
  });
}
if (storyDiffNormalBtn) {
  storyDiffNormalBtn.addEventListener('click', () => {
    if (activeStoryDifficulty === 'normal') return;
    playClickSound(profile.volume);
    activeStoryDifficulty = 'normal';
    renderStoryScreen();
  });
}
if (storyDiffHardBtn) {
  storyDiffHardBtn.addEventListener('click', () => {
    if (!isStoryHardModeUnlocked(profile.storyClearedStages)) return;
    if (activeStoryDifficulty === 'hard') return;
    playClickSound(profile.volume);
    activeStoryDifficulty = 'hard';
    renderStoryScreen();
  });
}
if (storyChapter1Btn) {
  storyChapter1Btn.addEventListener('click', () => {
    const decision = resolveStoryChapterClickAction('chapter_1', profile.storyWatchedChapters);
    if (decision.action === 'play_story') {
      openStoryPlayer('chapter_1', { markWatched: true });
    } else if (decision.action === 'show_preparing') {
      openStoryPrepModal();
    }
  });
}
if (storyWatchBtn) {
  storyWatchBtn.addEventListener('click', openStoryArchiveModal);
}
if (storyXBtn) {
  storyXBtn.addEventListener('click', () => closeStoryPlayerModal());
}
if (storyCloseBtn) {
  storyCloseBtn.addEventListener('click', () => closeStoryPlayerModal());
}
if (storyPlayerModal) {
  storyPlayerModal.addEventListener('click', (e) => {
    if (e.target === storyPlayerModal) closeStoryPlayerModal();
  });
}
if (storyPrevBtn) {
  storyPrevBtn.addEventListener('click', () => {
    if (activeStorySceneIndex <= 0) return;
    playClickSound(profile.volume);
    isStoryAutoPlaying = false;
    activeStorySceneIndex -= 1;
    renderStoryScene();
  });
}
if (storyNextBtn) {
  storyNextBtn.addEventListener('click', () => {
    if (activeStorySceneIndex >= activeStoryScenes.length - 1) return;
    playClickSound(profile.volume);
    activeStorySceneIndex += 1;
    renderStoryScene();
  });
}
if (storyPlayPauseBtn) {
  storyPlayPauseBtn.addEventListener('click', () => {
    if (activeStorySceneIndex >= activeStoryScenes.length - 1) return;
    playClickSound(profile.volume);
    isStoryAutoPlaying = !isStoryAutoPlaying;
    renderStoryScene();
  });
}
if (storyReplayBtn) {
  storyReplayBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    activeStorySceneIndex = 0;
    isStoryAutoPlaying = true;
    renderStoryScene();
  });
}
if (storyPrepXBtn) {
  storyPrepXBtn.addEventListener('click', () => closeStoryPrepModal());
}
if (storyPrepCloseBtn) {
  storyPrepCloseBtn.addEventListener('click', () => closeStoryPrepModal());
}
if (storyPrepRewatchBtn) {
  storyPrepRewatchBtn.addEventListener('click', () => {
    closeStoryPrepModal({ playSound: false });
    openStoryPlayer('chapter_1', { markWatched: true });
  });
}
if (storyPrepModal) {
  storyPrepModal.addEventListener('click', (e) => {
    if (e.target === storyPrepModal) closeStoryPrepModal();
  });
}
if (storyArchiveXBtn) {
  storyArchiveXBtn.addEventListener('click', () => closeStoryArchiveModal());
}
if (storyArchiveCloseBtn) {
  storyArchiveCloseBtn.addEventListener('click', () => closeStoryArchiveModal());
}
if (storyArchiveModal) {
  storyArchiveModal.addEventListener('click', (e) => {
    if (e.target === storyArchiveModal) closeStoryArchiveModal();
  });
}
if (modeEndlessBtn) {
  modeEndlessBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('endless');
  });
}
if (endlessChallengeBtn) {
  endlessChallengeBtn.addEventListener('click', () => startVsMatchmaking('endless', 1));
}
endlessCheckpointButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetWave = Number(btn.dataset.endlessStartWave) || 1;
    if ((profile.endlessBestWave || 0) < targetWave) return;
    startVsMatchmaking('endless', targetWave);
  });
});
if (endlessPartyBtn) {
  endlessPartyBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('party');
  });
}
if (modePartyBtn) {
  modePartyBtn.addEventListener('click', () => {
    playOpenSound(profile.volume);
    setScreen('party');
  });
}

if (hudGiftBtn) {
  hudGiftBtn.addEventListener('click', openGiftModal);
}
if (giftXBtn) {
  giftXBtn.addEventListener('click', closeGiftModal);
}
if (giftCloseBtn) {
  giftCloseBtn.addEventListener('click', closeGiftModal);
}
if (giftModal) {
  giftModal.addEventListener('click', (e) => {
    if (e.target === giftModal) closeGiftModal();
  });
}

if (partyCreateBtn) {
  partyCreateBtn.addEventListener('click', handleCreatePartyRoom);
}
if (partyRoomNameInput) {
  partyRoomNameInput.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCreatePartyRoom();
    }
  });
}
if (partyRefreshRoomsBtn) {
  partyRefreshRoomsBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    refreshPartyRoomsFromServer();
  });
}
if (partyLeaveRoomBtn) {
  partyLeaveRoomBtn.addEventListener('click', async () => {
    playClickSound(profile.volume);
    closePartyInviteModal({ playSound: false });
    await leaveCurrentPartyRoomIfJoined();
    showPartyFeedback('');
    renderPartyScreen();
    refreshPartyRoomsFromServer();
  });
}
if (partyInviteOpenBtn) {
  partyInviteOpenBtn.addEventListener('click', openPartyInviteModal);
}
if (partyInviteXBtn) {
  partyInviteXBtn.addEventListener('click', () => closePartyInviteModal());
}
if (partyInviteCloseBtn) {
  partyInviteCloseBtn.addEventListener('click', () => closePartyInviteModal());
}
if (partyInviteRefreshBtn) {
  partyInviteRefreshBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    triggerPresenceHeartbeat().catch(() => {});
    refreshPresenceFromServer().then(() => {
      renderPartyInviteUserList();
    });
  });
}
if (partyInviteModal) {
  partyInviteModal.addEventListener('click', (e) => {
    if (e.target === partyInviteModal) closePartyInviteModal();
  });
}
if (equipItemDetailXBtn) {
  equipItemDetailXBtn.addEventListener('click', () => closeEquipItemDetailModal());
}
if (equipItemDetailCloseBtn) {
  equipItemDetailCloseBtn.addEventListener('click', () => closeEquipItemDetailModal());
}
if (equipItemDetailActionBtn) {
  equipItemDetailActionBtn.addEventListener('click', () => handleEquipItemDetailAction(1));
}
if (equipItemDetailUse10Btn) {
  equipItemDetailUse10Btn.addEventListener('click', () => handleEquipItemDetailAction(10));
}
if (equipItemDetailUse100Btn) {
  equipItemDetailUse100Btn.addEventListener('click', () => handleEquipItemDetailAction(100));
}
if (equipItemDetailModal) {
  equipItemDetailModal.addEventListener('click', (e) => {
    if (e.target === equipItemDetailModal) closeEquipItemDetailModal();
  });
}
if (crateOpenXBtn) {
  crateOpenXBtn.addEventListener('click', () => closeCrateOpenModal());
}
if (crateOpenCloseBtn) {
  crateOpenCloseBtn.addEventListener('click', () => closeCrateOpenModal());
}
if (crateOpenModal) {
  crateOpenModal.addEventListener('click', (e) => {
    if (e.target === crateOpenModal) closeCrateOpenModal();
  });
}
if (crateOpen1Btn) {
  crateOpen1Btn.addEventListener('click', () => handleOpenCrates(1));
}
if (crateOpen3Btn) {
  crateOpen3Btn.addEventListener('click', () => handleOpenCrates(3));
}
if (crateOpenAllBtn) {
  crateOpenAllBtn.addEventListener('click', () => handleOpenCrates('all'));
}
if (partyStartVsBtn) {
  partyStartVsBtn.addEventListener('click', () => handleStartPartyBattleClick('vs'));
}
if (partyStartEndlessBtn) {
  partyStartEndlessBtn.addEventListener('click', () => openPartyEndlessStartModal());
}
if (partyEndlessStartXBtn) {
  partyEndlessStartXBtn.addEventListener('click', () => closePartyEndlessStartModal());
}
if (partyEndlessStartCloseBtn) {
  partyEndlessStartCloseBtn.addEventListener('click', () => closePartyEndlessStartModal());
}
if (partyEndlessStartModal) {
  partyEndlessStartModal.addEventListener('click', (e) => {
    if (e.target === partyEndlessStartModal) closePartyEndlessStartModal();
  });
}
partyEndlessCheckpointButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const wave = Math.max(1, Number(btn.dataset.partyStartWave) || 1);
    const bestWave = Math.max(0, Number(profile.endlessBestWave) || 0);
    if (!isPartyEndlessWaveUnlocked(wave, bestWave)) return;
    closePartyEndlessStartModal({ playSound: false });
    handleStartPartyBattleClick('endless', wave);
  });
});
if (partyChatToggleBtn) {
  partyChatToggleBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    setPartyChatHidden(!isPartyChatHidden);
  });
}
if (partyChatForm) {
  partyChatForm.addEventListener('submit', handlePartyChatSubmit);
}
if (battlePartyChatToggleBtn) {
  battlePartyChatToggleBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    setPartyChatHidden(!isPartyChatHidden);
  });
}
if (battlePartyChatForm) {
  battlePartyChatForm.addEventListener('submit', handlePartyChatSubmit);
}
if (battlePartyChatInput) {
  battlePartyChatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      battlePartyChatInput.blur();
      if (!profile.buttonKeyboard && mobileTypingInput && currentScreen === 'battle') {
        mobileTypingInput.focus();
      }
    }
  });
}

document.querySelectorAll('[data-dev-mode-btn]').forEach((btn) => {
  btn.addEventListener('click', () => {
    playClickSound(profile.volume);
  });
});

battleSpeedBtn.addEventListener('click', () => {
  playClickSound(profile.volume);
  battleSpeedIndex = (battleSpeedIndex + 1) % BATTLE_SPEEDS.length;
  renderBattleSpeed();
  saveActiveBattleSnapshot();
});

if (blizzardModeAttackBtn) {
  blizzardModeAttackBtn.addEventListener('click', () => {
    if (!battleState || battleState.turn === 'finished') return;
    playClickSound(profile.volume);
    battleState.blizzardActionMode = 'attack';
    renderBattleHudStrip();
    if (!battleState.isParty) saveActiveBattleSnapshot();
    if (!profile.buttonKeyboard && mobileTypingInput) mobileTypingInput.focus();
  });
}

if (blizzardModeChargeBtn) {
  blizzardModeChargeBtn.addEventListener('click', () => {
    if (!battleState || battleState.turn === 'finished') return;
    playClickSound(profile.volume);
    battleState.blizzardActionMode = 'charge';
    renderBattleHudStrip();
    if (!battleState.isParty) saveActiveBattleSnapshot();
    if (!profile.buttonKeyboard && mobileTypingInput) mobileTypingInput.focus();
  });
}

if (titanAdminSelfDestructBtn) {
  titanAdminSelfDestructBtn.addEventListener('click', () => {
    triggerTitanAdminSelfDestruct();
  });
}

if (blackOreTimeStopBtn) {
  blackOreTimeStopBtn.addEventListener('click', () => {
    if (!battleState || currentScreen !== 'battle') return;
    const blackOreUnit = canActivateBlackOreTimeStop(battleState);
    if (!blackOreUnit) return;
    blackOreUnit.blackOreTimeStopUsed = true;
    battleState.blackOreTimeStopTurns = 2;
    playOpenSound(profile.volume);
    renderBattleHudStrip();
    renderBattleUnits();
    showUnitImpactAndPopup(blackOreUnit.uid, '⏸ 黒鉱時止め発動!(2T)', 'battle-float-thunder', true);
    if (!battleState.isParty) saveActiveBattleSnapshot();
    if (!profile.buttonKeyboard && mobileTypingInput) mobileTypingInput.focus();
  });
}

battleTypingBox.addEventListener('click', () => {
  if (!profile.buttonKeyboard) {
    mobileTypingInput.focus();
  }
});

kbKeyButtons.forEach((btn) => {
  const key = btn.dataset.kbKey;
  if (!key) return;
  let lastPointerPressAt = 0;
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    lastPointerPressAt = Date.now();
    handleTypingChar(key);
  });
  btn.addEventListener('click', (e) => {
    if (e.detail === 0 || Date.now() - lastPointerPressAt > 400) {
      handleTypingChar(key);
    }
  });
});

mobileTypingInput.addEventListener('input', (e) => {
  const val = e.target.value;
  if (val) {
    for (const ch of val) {
      handleTypingChar(ch);
    }
    e.target.value = '';
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (adminDeleteConfirmModal && !adminDeleteConfirmModal.classList.contains('hidden')) {
      closeAdminDeleteConfirmModal();
      return;
    }
    if (!ballDetailModal.classList.contains('hidden')) {
      closeBallDetailModal();
      return;
    }
    if (!ballLevelupModal.classList.contains('hidden')) {
      closeBallLevelUpModal();
      return;
    }
    if (adminRemoveListModal && !adminRemoveListModal.classList.contains('hidden')) {
      closeAdminRemoveListModal();
      return;
    }
    if (tradeBallPickerModal && !tradeBallPickerModal.classList.contains('hidden')) {
      closeTradeBallPickerModal();
      return;
    }
    if (tradeWantPickerModal && !tradeWantPickerModal.classList.contains('hidden')) {
      closeTradeWantPickerModal();
      return;
    }
    if (!adminCommandModal.classList.contains('hidden')) {
      closeAdminCommandModal();
      return;
    }
    if (!adminCrownModal.classList.contains('hidden')) {
      closeAdminCrownModal();
      return;
    }
    if (crateOpenModal && !crateOpenModal.classList.contains('hidden')) {
      closeCrateOpenModal();
      return;
    }
    if (equipItemDetailModal && !equipItemDetailModal.classList.contains('hidden')) {
      closeEquipItemDetailModal();
      return;
    }
    if (marketCrateDetailModal && !marketCrateDetailModal.classList.contains('hidden')) {
      closeMarketCrateDetailModal();
      return;
    }
    if (marketBuyConfirmModal && !marketBuyConfirmModal.classList.contains('hidden')) {
      closeMarketBuyConfirmModal();
      return;
    }
    if (marketSellModal && !marketSellModal.classList.contains('hidden')) {
      closeMarketSellModal();
      return;
    }
    if (tradeGuideModal && !tradeGuideModal.classList.contains('hidden')) {
      closeTradeGuideModal();
      return;
    }
    if (partyInviteModal && !partyInviteModal.classList.contains('hidden')) {
      closePartyInviteModal();
      return;
    }
    if (partyEndlessStartModal && !partyEndlessStartModal.classList.contains('hidden')) {
      closePartyEndlessStartModal();
      return;
    }
    if (giftModal && !giftModal.classList.contains('hidden')) {
      closeGiftModal();
      return;
    }
    if (!presenceModal.classList.contains('hidden')) {
      closePresenceModal();
      return;
    }
    if (materialGuideModal && !materialGuideModal.classList.contains('hidden')) {
      closeMaterialGuideModal();
      return;
    }
    if (!nextBallGuideModal.classList.contains('hidden')) {
      closeNextBallGuideModal();
      return;
    }
    if (!enemyGuideModal.classList.contains('hidden')) {
      closeEnemyGuideModal();
      return;
    }
    if (!surveyModal.classList.contains('hidden')) {
      closeSurveyModal();
      return;
    }
    if (newsModal && !newsModal.classList.contains('hidden')) {
      closeNewsModal();
      return;
    }
    if (eventModal && !eventModal.classList.contains('hidden')) {
      closeEventModal();
      return;
    }
    if (ramoAdminEffectModal && !ramoAdminEffectModal.classList.contains('hidden')) {
      closeRamoAdminEffectModal();
      return;
    }
    if (storyPlayerModal && !storyPlayerModal.classList.contains('hidden')) {
      closeStoryPlayerModal();
      return;
    }
    if (storyPrepModal && !storyPrepModal.classList.contains('hidden')) {
      closeStoryPrepModal();
      return;
    }
    if (storyArchiveModal && !storyArchiveModal.classList.contains('hidden')) {
      closeStoryArchiveModal();
      return;
    }
    if (newYearPrepModal && !newYearPrepModal.classList.contains('hidden')) {
      closeNewYearPrepModal();
      return;
    }
    if (xmasComingSoonModal && !xmasComingSoonModal.classList.contains('hidden')) {
      closeXmasComingSoonModal();
      return;
    }
    if (xmasDifficultyModal && !xmasDifficultyModal.classList.contains('hidden')) {
      closeXmasDifficultyModal();
      return;
    }
    if (settingsModal && !settingsModal.classList.contains('hidden')) {
      closeSettingsModal();
      return;
    }
    if (homeMoreMenuPanel && !homeMoreMenuPanel.classList.contains('hidden')) {
      setHomeMoreMenuOpen(false);
      return;
    }
    if (noticeModal && !noticeModal.classList.contains('hidden')) {
      closeNoticeModal();
      return;
    }
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement === mobileTypingInput) return;
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
  if (e.key.length === 1) {
    handleTypingChar(e.key);
  }
});

equipModeEquipBtn.addEventListener('click', () => {
  if (equipMode === 'equip') return;
  playClickSound(profile.volume);
  equipMode = 'equip';
  equipStatusMsg.classList.add('hidden');
  renderEquipScreen();
});

equipModeInfoBtn.addEventListener('click', () => {
  if (equipMode === 'info') return;
  playClickSound(profile.volume);
  equipMode = 'info';
  equipStatusMsg.classList.add('hidden');
  renderEquipScreen();
});

equipModeLevelupBtn.addEventListener('click', () => {
  if (equipMode === 'levelup') return;
  playClickSound(profile.volume);
  equipMode = 'levelup';
  equipStatusMsg.classList.add('hidden');
  renderEquipScreen();
});

if (equipModeItemsBtn) {
  equipModeItemsBtn.addEventListener('click', () => {
    if (equipMode === 'items') return;
    playClickSound(profile.volume);
    equipMode = 'items';
    equipStatusMsg.classList.add('hidden');
    renderEquipScreen();
  });
}

ballDetailXBtn.addEventListener('click', closeBallDetailModal);
ballDetailCloseBtn.addEventListener('click', closeBallDetailModal);
ballDetailModal.addEventListener('click', (e) => {
  if (e.target === ballDetailModal) {
    closeBallDetailModal();
  }
});
if (ballDetailAdminDeleteBtn) {
  ballDetailAdminDeleteBtn.addEventListener('click', openAdminDeleteConfirmModal);
}
if (adminDeleteXBtn) {
  adminDeleteXBtn.addEventListener('click', closeAdminDeleteConfirmModal);
}
if (adminDeleteCancelBtn) {
  adminDeleteCancelBtn.addEventListener('click', closeAdminDeleteConfirmModal);
}
if (adminDeleteConfirmBtn) {
  adminDeleteConfirmBtn.addEventListener('click', executeAdminDeleteOneBall);
}
if (adminDeleteConfirmModal) {
  adminDeleteConfirmModal.addEventListener('click', (e) => {
    if (e.target === adminDeleteConfirmModal) {
      closeAdminDeleteConfirmModal();
    }
  });
}

ballLevelupXBtn.addEventListener('click', closeBallLevelUpModal);
ballLevelupCloseBtn.addEventListener('click', closeBallLevelUpModal);
ballLevelupModal.addEventListener('click', (e) => {
  if (e.target === ballLevelupModal) {
    closeBallLevelUpModal();
  }
});

ballLevelupActionBtn.addEventListener('click', () => {
  if (!activeLevelUpBall) return;
  if (!profile.ballLevels || typeof profile.ballLevels !== 'object') {
    profile.ballLevels = {};
  }
  const currentLv = profile.ballLevels[activeLevelUpBall.id] || 1;
  const maxBallLv = getMaxBallLevel(profile);
  if (currentLv >= maxBallLv) {
    playErrorSound(profile.volume);
    return;
  }
  const cost = 1000 * currentLv;
  if ((profile.coins || 0) < cost) {
    playErrorSound(profile.volume);
    ballLevelupFeedback.textContent = 'コインが足りません！対戦モードで勝利してコインを稼ごう！';
    ballLevelupFeedback.classList.remove('hidden');
    triggerShake(ballLevelupModal);
    return;
  }

  profile.coins -= cost;
  profile.ballLevels[activeLevelUpBall.id] = currentLv + 1;
  saveProfile(profile);
  renderHud();
  renderEquipScreen();
  playSaveSound(profile.volume);

  openBallLevelUpModal(activeLevelUpBall);
});

magicianSpellButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const spell = btn.dataset.magicianSpell;
    playClickSound(profile.volume);
    resolvePendingMagicianChoice(spell);
  });
});

battleRetryBtn.addEventListener('click', () => {
  const mode = battleState?.battleMode || (battleState?.isEndless ? 'endless' : 'vs');
  const wasEndless = mode === 'endless';
  const retryStartWave = wasEndless
    ? (battleState?.startWave || 1)
    : mode === 'story'
      ? (battleState?.storyStage || 1)
      : 1;
  const retryDifficulty = mode === 'story' ? (battleState?.storyDifficulty || 'normal') : 'normal';
  battleResultModal.classList.add('hidden');
  startVsMatchmaking(mode, retryStartWave, retryDifficulty);
});

if (battleResultNextBtn) {
  battleResultNextBtn.addEventListener('click', () => {
    const nextStage = Math.floor(Number(battleResultNextBtn.dataset.nextStage) || 0);
    const nextDiff = battleResultNextBtn.dataset.nextDifficulty === 'hard' ? 'hard' : 'normal';
    if (nextStage < 1) return;
    playClickSound(profile.volume);
    battleResultModal.classList.add('hidden');
    startVsMatchmaking('story', nextStage, nextDiff);
  });
}

if (battleResultPartyRoomBtn) {
  battleResultPartyRoomBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    const activeRoomId = currentPartyRoom?.roomId || '';
    setScreen('party');
    if (activeRoomId) {
      fetchPartyRoomState(activeRoomId)
        .then((res) => {
          if (res.ok && res.data?.room && currentPartyRoom?.roomId === activeRoomId) {
            currentPartyRoom = res.data.room;
            if (currentScreen === 'party') {
              renderPartyScreen();
            }
          }
        })
        .catch(() => {});
    }
  });
}

battleResultEquipBtn.addEventListener('click', () => {
  playClickSound(profile.volume);
  setScreen('equip');
});

battleResultHomeBtn.addEventListener('click', () => {
  playClickSound(profile.volume);
  if (battleState?.isStory) {
    setScreen('story');
    return;
  }
  setScreen('home');
});

ballSearchInput.addEventListener('input', (e) => {
  ballSearchQuery = e.target.value;
  renderEquipScreen();
});

openSettingsBtn.addEventListener('click', () => openSettingsModal('settings'));
settingsXBtn.addEventListener('click', closeSettingsModal);
settingsCancelBtn.addEventListener('click', closeSettingsModal);

settingsSaveBtn.addEventListener('click', () => {
  if (!isValidUsername(draftUsername)) {
    activeTab = 'profile';
    renderTabs();
    return;
  }
  playSaveSound(draftVolume);
  profile = {
    ...profile,
    username: draftUsername.trim(),
    pixels: [...draftPixels],
    volume: clampVolume(draftVolume),
    buttonKeyboard: Boolean(draftButtonKeyboard),
    partyInvitesEnabled: Boolean(draftPartyInvitesEnabled),
    tradeRequestsEnabled: Boolean(draftTradeRequestsEnabled),
    screenScale: clampScreenScale(draftScreenScale),
    bgTheme: normalizeBgTheme(draftBgTheme),
  };
  saveProfile(profile);
  applyScreenScale(profile.screenScale);
  applyBgTheme(profile.bgTheme);
  renderBattleKeyboardVisibility();
  renderHud();
  renderPartyInviteToasts();
  if (profile.tradeRequestsEnabled === false && pendingTradeRequest) {
    dismissPendingTradeRequestBanner(false);
  }
  settingsModal.classList.add('hidden');
  triggerPresenceHeartbeat();
  syncCurrentPartyMemberProfile();
  syncSelfTradeMeta();
});

tabBtnSettings.addEventListener('click', () => {
  playClickSound(draftVolume);
  activeTab = 'settings';
  renderTabs();
});

tabBtnProfile.addEventListener('click', () => {
  playClickSound(draftVolume);
  activeTab = 'profile';
  renderTabs();
});

volumeSlider.addEventListener('input', (e) => {
  draftVolume = clampVolume(Number(e.target.value));
  renderVolumeUI();
});

volumeSlider.addEventListener('pointerup', () => {
  playClickSound(draftVolume);
});

volumeSlider.addEventListener('keyup', () => {
  playClickSound(draftVolume);
});

if (buttonKeyboardToggle) {
  buttonKeyboardToggle.addEventListener('click', () => {
    draftButtonKeyboard = !draftButtonKeyboard;
    playClickSound(draftVolume);
    renderSettingsControlsUI();
  });
}

if (partyInvitesToggle) {
  partyInvitesToggle.addEventListener('click', () => {
    draftPartyInvitesEnabled = !draftPartyInvitesEnabled;
    playClickSound(draftVolume);
    renderSettingsControlsUI();
  });
}

if (tradeRequestsToggle) {
  tradeRequestsToggle.addEventListener('click', () => {
    draftTradeRequestsEnabled = !draftTradeRequestsEnabled;
    playClickSound(draftVolume);
    renderSettingsControlsUI();
  });
}

if (screenScaleSlider) {
  screenScaleSlider.addEventListener('input', (e) => {
    draftScreenScale = clampScreenScale(Number(e.target.value));
    renderSettingsControlsUI();
    applyScreenScale(draftScreenScale);
  });
  screenScaleSlider.addEventListener('pointerup', () => {
    playClickSound(draftVolume);
  });
  screenScaleSlider.addEventListener('keyup', () => {
    playClickSound(draftVolume);
  });
}

if (themeClassicBtn) {
  themeClassicBtn.addEventListener('click', () => {
    draftBgTheme = normalizeBgTheme('classic');
    playClickSound(draftVolume);
    renderSettingsControlsUI();
    applyBgTheme(draftBgTheme);
  });
}

function applyRestoredProfile(restored) {
  profile = restored;
  saveProfile(profile);
  draftUsername = profile.username;
  draftPixels = [...profile.pixels];
  draftVolume = profile.volume;
  draftButtonKeyboard = Boolean(profile.buttonKeyboard);
  draftPartyInvitesEnabled = profile.partyInvitesEnabled !== false;
  draftTradeRequestsEnabled = profile.tradeRequestsEnabled !== false;
  draftScreenScale = clampScreenScale(profile.screenScale);
  draftBgTheme = normalizeBgTheme(profile.bgTheme);
  if (usernameInput) usernameInput.value = draftUsername;
  renderVolumeUI();
  renderSettingsControlsUI();
  renderUsernameValidation();
  renderPixelGrid();
  applyScreenScale(profile.screenScale);
  applyBgTheme(profile.bgTheme);
  renderHud();
  if (currentScreen === 'equip') renderEquipScreen();
}

if (webkeySaveBtn) {
  webkeySaveBtn.addEventListener('click', async () => {
    webkeySaveBtn.disabled = true;
    const prevLabel = webkeySaveBtn.textContent;
    webkeySaveBtn.textContent = '保存中...';
    try {
      saveProfile(profile);
      const res = await flushWebKeyBackupNow(profile, { force: true });
      if (res && res.ok) {
        playSaveSound(draftVolume);
        if (webkeyFeedback) {
          webkeyFeedback.textContent = 'サーバーとブラウザにWebキーで保存しました！';
          webkeyFeedback.classList.remove('field-hint-error');
        }
      } else {
        playSaveSound(draftVolume);
        if (webkeyFeedback) {
          webkeyFeedback.textContent = 'このブラウザのWebキーに保存しました（オンライン時に自動同期します）';
          webkeyFeedback.classList.remove('field-hint-error');
        }
      }
    } finally {
      webkeySaveBtn.disabled = false;
      webkeySaveBtn.textContent = prevLabel;
    }
  });
}

if (webkeyCopyBtn && webkeyDisplayInput) {
  webkeyCopyBtn.addEventListener('click', async () => {
    const val = webkeyDisplayInput.value || getSelfVisitorId();
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(val);
      } else {
        webkeyDisplayInput.select();
        document.execCommand('copy');
      }
      playSaveSound(draftVolume);
      if (webkeyFeedback) {
        webkeyFeedback.textContent = 'Webキーをコピーしました！';
        webkeyFeedback.classList.remove('field-hint-error');
      }
    } catch {
      if (webkeyFeedback) {
        webkeyFeedback.textContent = `Webキー: ${val}`;
      }
    }
  });
}

if (webkeyRestoreBtn && webkeyRestoreInput) {
  webkeyRestoreBtn.addEventListener('click', async () => {
    const rawKey = String(webkeyRestoreInput.value || '').trim();
    if (!rawKey) {
      playErrorSound(draftVolume);
      if (webkeyFeedback) {
        webkeyFeedback.textContent = '復元するWebキーを入力してください';
        webkeyFeedback.classList.add('field-hint-error');
      }
      return;
    }
    const cleanId = sanitizeWebKey(rawKey);
    if (!cleanId) {
      playErrorSound(draftVolume);
      if (webkeyFeedback) {
        webkeyFeedback.textContent = 'Webキーの形式が正しくありません';
        webkeyFeedback.classList.add('field-hint-error');
      }
      return;
    }
    webkeyRestoreBtn.disabled = true;
    const prevLabel = webkeyRestoreBtn.textContent;
    webkeyRestoreBtn.textContent = '検索中...';
    try {
      let localProfile = null;
      try {
        const savedJson = localStorage.getItem(`${WEBKEY_PROFILE_PREFIX}${cleanId}`);
        if (savedJson) {
          localProfile = normalizeParsedProfile(JSON.parse(savedJson));
        }
      } catch {
        localProfile = null;
      }

      const remoteRes = await fetchWebKeyProfileBackup(cleanId).catch(() => ({ ok: false, found: false }));
      if (remoteRes && remoteRes.ok && remoteRes.found && !remoteRes.partial && remoteRes.profile) {
        const restored = normalizeParsedProfile(remoteRes.profile);
        applyRestoredProfile(restored);
        playSaveSound(draftVolume);
        if (webkeyFeedback) {
          webkeyFeedback.textContent = 'サーバーのWebキーからアカウントデータを復元しました！';
          webkeyFeedback.classList.remove('field-hint-error');
        }
        return;
      }

      if (localProfile) {
        let merged = localProfile;
        if (remoteRes && remoteRes.ok && remoteRes.found && remoteRes.partial && remoteRes.inventoryRecord) {
          const rec = applyPartialInventoryRecovery(merged, remoteRes.inventoryRecord, (id) =>
            Boolean(resolveBallSpec(id, BALL_CATALOG))
          );
          merged = normalizeParsedProfile(rec.profile);
        }
        applyRestoredProfile(merged);
        flushWebKeyBackupNow(merged);
        playSaveSound(draftVolume);
        if (webkeyFeedback) {
          webkeyFeedback.textContent = 'Webキーからアカウントデータを復元しました！';
          webkeyFeedback.classList.remove('field-hint-error');
        }
        return;
      }

      if (remoteRes && remoteRes.ok && remoteRes.found && remoteRes.partial && remoteRes.inventoryRecord) {
        const rec = applyPartialInventoryRecovery(profile, remoteRes.inventoryRecord, (id) =>
          Boolean(resolveBallSpec(id, BALL_CATALOG))
        );
        if (rec.recoveredCount > 0) {
          const restored = normalizeParsedProfile(rec.profile);
          applyRestoredProfile(restored);
          flushWebKeyBackupNow(restored);
          playSaveSound(draftVolume);
          if (webkeyFeedback) {
            webkeyFeedback.textContent = `記録から所持ボール${rec.recoveredCount}種を復元しました！`;
            webkeyFeedback.classList.remove('field-hint-error');
          }
          return;
        }
      }

      playErrorSound(draftVolume);
      if (webkeyFeedback) {
        webkeyFeedback.textContent = '該当するWebキーのデータが見つかりません';
        webkeyFeedback.classList.add('field-hint-error');
      }
    } catch {
      playErrorSound(draftVolume);
      if (webkeyFeedback) {
        webkeyFeedback.textContent = 'データの読み込みに失敗しました';
        webkeyFeedback.classList.add('field-hint-error');
      }
    } finally {
      webkeyRestoreBtn.disabled = false;
      webkeyRestoreBtn.textContent = prevLabel;
    }
  });
}

usernameInput.addEventListener('input', (e) => {
  draftUsername = e.target.value;
  renderUsernameValidation();
});

mirrorBtn.addEventListener('click', () => {
  playClickSound(draftVolume);
  mirrorX = !mirrorX;
  renderToolsAndColors();
});

undoBtn.addEventListener('click', () => {
  if (history.length === 0) return;
  playClickSound(draftVolume);
  draftPixels = history[history.length - 1];
  history = history.slice(0, -1);
  renderPixelGrid();
});

clearBtn.addEventListener('click', () => {
  playClickSound(draftVolume);
  pushHistorySnapshot(draftPixels);
  draftPixels = createEmptyGrid(DEFAULT_PIXEL_COLOR);
  renderPixelGrid();
});

toolButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    playClickSound(draftVolume);
    currentTool = btn.dataset.tool || 'pen';
    renderToolsAndColors();
  });
});

freeColorInput.addEventListener('input', (e) => {
  selectedColor = e.target.value.toUpperCase();
  if (currentTool === 'eraser') currentTool = 'pen';
  renderToolsAndColors();
});

pixelGridEl.addEventListener('pointermove', (e) => {
  if (!isDrawing || (currentTool !== 'pen' && currentTool !== 'eraser')) return;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const idxAttr = target && target.dataset ? target.dataset.pixelIndex : undefined;
  if (idxAttr === undefined) return;
  const idx = Number(idxAttr);
  if (Number.isNaN(idx) || idx < 0 || idx >= TOTAL_PIXELS) return;
  const targetColor = currentTool === 'eraser' ? DEFAULT_PIXEL_COLOR : selectedColor;
  if (draftPixels[idx] === targetColor && !mirrorX) return;
  draftPixels = applyDrawAt(idx, draftPixels);
  renderPixelGrid();
});

function finishStroke() {
  if (!isDrawing) return;
  isDrawing = false;
  if (strokeSnapshot) {
    pushHistorySnapshot(strokeSnapshot);
    strokeSnapshot = null;
    renderPixelGrid();
  }
}

window.addEventListener('pointerup', finishStroke);
window.addEventListener('pointercancel', finishStroke);

// Enemy Guide Modal (❓)
function openEnemyGuideModal() {
  playOpenSound(profile.volume);
  enemyGuideModal.classList.remove('hidden');
}

function closeEnemyGuideModal() {
  if (enemyGuideModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  enemyGuideModal.classList.add('hidden');
}

openEnemyGuideBtn.addEventListener('click', openEnemyGuideModal);
enemyGuideXBtn.addEventListener('click', closeEnemyGuideModal);
enemyGuideCloseBtn.addEventListener('click', closeEnemyGuideModal);
enemyGuideModal.addEventListener('click', (e) => {
  if (e.target === enemyGuideModal) closeEnemyGuideModal();
});

// Next Ball Guide Modal (📕)
function renderNextBallGuideModal() {
  const summary = getNextBallGuideSummary(
    profile.ownedBalls,
    profile.ballCounts,
    profile.pityWins,
    BALL_CATALOG
  );

  const isLegendGating =
    summary.highestOwnedRarity === 'legend' && !summary.legendEveryMatchUnlocked;
  const mythicInfo = summary.mythic || {
    requiredLegendCount: 20,
    legendOwnedCount: summary.legendOwnedCount || 0,
    unlocked: (summary.legendOwnedCount || 0) >= 20,
    dropChancePercent: 0.05,
    requiredWins: 500,
    currentWins: 0,
    remainingWins: 500,
  };
  const showMythicTarget = !summary.nextRarity;

  // Target banner
  nextBallTargetBanner.innerHTML = '';
  const titleEl = document.createElement('h3');
  titleEl.className = 'next-ball-target-title';
  titleEl.textContent = isLegendGating
    ? `レジェンド毎試合出現まで（現在 ${summary.legendOwnedCount}/${summary.legendEveryMatchThreshold}個）`
    : showMythicTarget
      ? '次の目標レアリティ：ミシック'
      : `次の目標レアリティ：${summary.nextLabel}`;
  nextBallTargetBanner.appendChild(titleEl);

  const badgeRarity = showMythicTarget ? 'mythic' : summary.nextRarity;
  if (badgeRarity && RARITY_STYLES[badgeRarity]) {
    const badge = document.createElement('span');
    badge.className = 'next-ball-rarity-badge';
    badge.style.background = RARITY_STYLES[badgeRarity].cardBg;
    badge.textContent = RARITY_STYLES[badgeRarity].label;
    nextBallTargetBanner.appendChild(badge);
  }

  // LEFT CARD: Probability of next rarity appearing (Large)
  nextBallProbCard.innerHTML = '';
  const probLabel = document.createElement('div');
  probLabel.className = 'next-ball-big-label';
  probLabel.textContent = '次のレアリティが出現する確率';
  nextBallProbCard.appendChild(probLabel);

  const probVal = document.createElement('div');
  probVal.className = 'next-ball-big-value';
  const probSub = document.createElement('p');
  probSub.className = 'next-ball-big-sub';

  if (showMythicTarget) {
    if (mythicInfo.unlocked) {
      probVal.textContent = `${mythicInfo.dropChancePercent}%`;
      probSub.textContent = `レジェンド${mythicInfo.requiredLegendCount}個以上 達成中（${mythicInfo.legendOwnedCount}個所持・毎試合確定なし）`;
    } else {
      probVal.textContent = '0%';
      probSub.textContent = `レジェンド${mythicInfo.requiredLegendCount}個以上で ${mythicInfo.dropChancePercent}% 解放（現在 ${mythicInfo.legendOwnedCount}/${mythicInfo.requiredLegendCount}個）`;
    }
  } else if (!summary.isRarityImplemented) {
    probVal.classList.add('next-ball-big-value-compact');
    probVal.textContent = `${summary.baseChancePercent}%`;
    probSub.textContent = `${summary.nextLabel}は準備中（${summary.prevLabel} ${summary.prevOwnedCount}/6個）`;
  } else if (summary.isChanceUnlocked) {
    probVal.textContent = `${summary.activeChancePercent}%`;
    probSub.textContent = `${summary.prevLabel} 6個以上 達成中（${summary.prevOwnedCount}個所持）`;
  } else {
    probVal.textContent = '0%';
    probSub.textContent = `${summary.prevLabel}が6個以上で ${summary.baseChancePercent}% 解放（現在 ${summary.prevOwnedCount}/6個）`;
  }
  nextBallProbCard.appendChild(probVal);
  nextBallProbCard.appendChild(probSub);

  // RIGHT CARD: Guaranteed win countdown (Large, starts from Rare)
  nextBallWinsCard.innerHTML = '';
  const winsLabel = document.createElement('div');
  winsLabel.className = 'next-ball-big-label';
  winsLabel.textContent = 'あと何勝で確定出現するか';
  nextBallWinsCard.appendChild(winsLabel);

  const winsVal = document.createElement('div');
  winsVal.className = 'next-ball-big-value';
  const winsSub = document.createElement('p');
  winsSub.className = 'next-ball-big-sub';

  if (showMythicTarget) {
    if (!mythicInfo.unlocked) {
      winsVal.classList.add('next-ball-big-value-compact');
      winsVal.textContent = `あと ${mythicInfo.requiredWins}勝`;
      winsSub.textContent = `レジェンドを${mythicInfo.requiredLegendCount}個以上集めるとカウント開始（現在 ${mythicInfo.legendOwnedCount}/${mythicInfo.requiredLegendCount}個）`;
      nextBallWinsCard.appendChild(winsVal);
      nextBallWinsCard.appendChild(winsSub);
    } else {
      if (mythicInfo.remainingWins === 0) {
        winsVal.classList.add('next-ball-big-value-compact');
        winsVal.textContent = 'あと 0勝！';
        winsSub.textContent = `次の試合で「ミシック」が確定出現（${mythicInfo.currentWins}/${mythicInfo.requiredWins}勝）`;
      } else {
        winsVal.textContent = `あと ${mythicInfo.remainingWins}勝`;
        winsSub.textContent = `現在 ${mythicInfo.currentWins} / ${mythicInfo.requiredWins}勝`;
      }
      nextBallWinsCard.appendChild(winsVal);

      const track = document.createElement('div');
      track.className = 'next-ball-progress-track';
      const fill = document.createElement('div');
      const pct = Math.min(100, Math.round((mythicInfo.currentWins / mythicInfo.requiredWins) * 100));
      fill.className = `next-ball-progress-fill ${mythicInfo.remainingWins === 0 ? 'next-ball-progress-fill-ready' : ''}`;
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      nextBallWinsCard.appendChild(track);
      nextBallWinsCard.appendChild(winsSub);
    }
  } else if (summary.requiredWins === null) {
    winsVal.classList.add('next-ball-big-value-compact');
    winsVal.textContent = 'レアから表示';
    winsSub.textContent = 'アンコモンは確率のみで出現します（レアは10勝〜）';
    nextBallWinsCard.appendChild(winsVal);
    nextBallWinsCard.appendChild(winsSub);
  } else if (!summary.isChanceUnlocked) {
    winsVal.classList.add('next-ball-big-value-compact');
    winsVal.textContent = `あと ${summary.requiredWins}勝`;
    winsSub.textContent = `${summary.prevLabel}を6個以上集めるとカウント開始（現在 ${summary.prevOwnedCount}/6個）`;
    nextBallWinsCard.appendChild(winsVal);
    nextBallWinsCard.appendChild(winsSub);
  } else {
    if (summary.remainingWins === 0 && summary.isRarityImplemented) {
      winsVal.classList.add('next-ball-big-value-compact');
      winsVal.textContent = 'あと 0勝！';
      winsSub.textContent = `次の試合で「${summary.nextLabel}」が確定出現（${summary.currentWins}/${summary.requiredWins}勝）`;
    } else {
      winsVal.textContent = `あと ${summary.remainingWins}勝`;
      winsSub.textContent = summary.isRarityImplemented
        ? `現在 ${summary.currentWins} / ${summary.requiredWins}勝`
        : `実装待ち：${summary.currentWins} / ${summary.requiredWins}勝（レアの5倍）`;
    }
    nextBallWinsCard.appendChild(winsVal);

    const track = document.createElement('div');
    track.className = 'next-ball-progress-track';
    const fill = document.createElement('div');
    const pct = Math.min(100, Math.round((summary.currentWins / summary.requiredWins) * 100));
    fill.className = `next-ball-progress-fill ${summary.remainingWins === 0 ? 'next-ball-progress-fill-ready' : ''}`;
    fill.style.width = `${pct}%`;
    track.appendChild(fill);
    nextBallWinsCard.appendChild(track);
    nextBallWinsCard.appendChild(winsSub);
  }

  nextBallRuleNote.textContent =
    '同じレアリティのボールを6個以上持っていると、「低確率で出現」または「規定の勝利数（レアは10勝、以降は5倍ずつ増加）で確定出現」で次のレアリティが出現します。レジェンドは6個以上所持で毎試合出現します。さらにレジェンドを20個以上所持していると、確率0.05%または500勝でミシックが1体出現します（ミシックは何体持っていても毎試合確定にはなりません）。';
}

function openNextBallGuideModal() {
  playOpenSound(profile.volume);
  renderNextBallGuideModal();
  nextBallGuideModal.classList.remove('hidden');
}

function closeNextBallGuideModal() {
  if (nextBallGuideModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  nextBallGuideModal.classList.add('hidden');
}

openNextBallGuideBtn.addEventListener('click', openNextBallGuideModal);
nextBallGuideXBtn.addEventListener('click', closeNextBallGuideModal);
nextBallGuideCloseBtn.addEventListener('click', closeNextBallGuideModal);
nextBallGuideModal.addEventListener('click', (e) => {
  if (e.target === nextBallGuideModal) closeNextBallGuideModal();
});

let craftCategory = 'all';

function getMaterialSvgHtml(materialId) {
  if (materialId === SPONGE_FRAGMENT_ID) {
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <path d="M18 14 L44 10 L54 26 L46 50 L20 54 L10 38 Z" fill="#fde047" stroke="#000000" stroke-width="3.5" stroke-linejoin="round" />
        <path d="M22 18 L41 15 L48 27 L42 44 L23 47 L16 35 Z" fill="#fef08a" />
        <circle cx="26" cy="28" r="4" fill="#ca8a04" />
        <circle cx="39" cy="24" r="3" fill="#ca8a04" />
        <circle cx="34" cy="39" r="3.5" fill="#ca8a04" />
        <path d="M47 12 L52 7 M53 18 L59 17" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" />
      </svg>
    `;
  }
  return '';
}

function getCraftRecipeSvgHtml(recipe) {
  if (recipe?.id === SPONGE_SPIRIT_ID) {
    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#bae6fd" stroke="#000000" stroke-width="3.2" />
        <circle cx="32" cy="32" r="18" fill="#e0f2fe" />
        <path d="M22 22 L42 20 L46 36 L34 45 L19 39 Z" fill="#fde047" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
        <circle cx="27" cy="30" r="2.6" fill="#0f172a" />
        <circle cx="37" cy="30" r="2.6" fill="#0f172a" />
        <path d="M29 35 Q32 38 35 35" fill="none" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" />
        <path d="M14 14 L18 10 M50 14 L46 10 M32 5 L32 10" stroke="#38bdf8" stroke-width="3" stroke-linecap="round" />
      </svg>
    `;
  }
  return getMaterialSvgHtml(recipe?.outputId || SPONGE_FRAGMENT_ID);
}

function showCraftFeedback(message, isError = false) {
  if (!craftStatusMsg) return;
  if (!message) {
    craftStatusMsg.textContent = '';
    craftStatusMsg.classList.add('hidden');
    craftStatusMsg.classList.remove('equip-feedback-error');
    return;
  }
  craftStatusMsg.textContent = message;
  craftStatusMsg.classList.remove('hidden');
  craftStatusMsg.classList.toggle('equip-feedback-error', Boolean(isError));
}

function renderCraftScreen() {
  if (!craftScreenEl) return;

  craftTabButtons.forEach((btn) => {
    const isActive = (btn.dataset.craftCat || 'all') === craftCategory;
    btn.setAttribute('aria-selected', String(isActive));
    btn.classList.toggle('craft-tab-btn-active', isActive);
  });

  if (craftMaterialsBar) {
    craftMaterialsBar.innerHTML = '';
    MATERIAL_LIST.forEach((mat) => {
      const qty = getMaterialCount(profile, mat.id);
      const chip = document.createElement('div');
      chip.className = 'craft-material-chip';

      const iconWrap = document.createElement('span');
      iconWrap.className = 'craft-material-chip-icon';
      iconWrap.innerHTML = getMaterialSvgHtml(mat.id);

      const nameEl = document.createElement('span');
      nameEl.className = 'craft-material-chip-name';
      nameEl.textContent = mat.name;

      const countEl = document.createElement('span');
      countEl.className = 'craft-material-chip-count';
      countEl.textContent = `×${qty.toLocaleString()}`;

      chip.appendChild(iconWrap);
      chip.appendChild(nameEl);
      chip.appendChild(countEl);
      craftMaterialsBar.appendChild(chip);
    });
  }

  if (!craftRecipeGrid) return;
  craftRecipeGrid.innerHTML = '';
  const recipes = filterCraftRecipesByCategory(craftCategory);

  if (recipes.length === 0) {
    const catLabel = CRAFT_CATEGORIES.find((c) => c.id === craftCategory)?.label || 'このカテゴリー';
    const emptyBox = document.createElement('div');
    emptyBox.className = 'craft-empty-state';
    const emptyTitle = document.createElement('p');
    emptyTitle.className = 'craft-empty-title';
    emptyTitle.textContent = `「${catLabel}」のレシピは準備中です`;
    const emptyDesc = document.createElement('p');
    emptyDesc.className = 'craft-empty-desc';
    emptyDesc.textContent = `今後クラフトできる${catLabel}が追加されます！現在は「アイテム」からクラフトできます。`;
    emptyBox.appendChild(emptyTitle);
    emptyBox.appendChild(emptyDesc);
    craftRecipeGrid.appendChild(emptyBox);
    return;
  }

  recipes.forEach((recipe) => {
    const check = canCraftRecipe(profile, recipe.id);
    const card = document.createElement('article');
    card.className = `craft-recipe-card ${check.alreadyOwned ? 'is-owned' : ''}`.trim();
    card.dataset.recipeId = recipe.id;

    const head = document.createElement('div');
    head.className = 'craft-recipe-head';

    const iconBox = document.createElement('div');
    iconBox.className = 'craft-recipe-icon';
    iconBox.innerHTML = getCraftRecipeSvgHtml(recipe);

    const titleCol = document.createElement('div');
    titleCol.className = 'craft-recipe-title-col';

    const badges = document.createElement('div');
    badges.className = 'craft-recipe-badges';

    const catBadge = document.createElement('span');
    catBadge.className = 'craft-recipe-badge';
    catBadge.textContent = recipe.categoryLabel || 'アイテム';
    badges.appendChild(catBadge);

    if (check.alreadyOwned) {
      const activeBadge = document.createElement('span');
      activeBadge.className = 'craft-recipe-badge is-active';
      activeBadge.textContent = '効果発動中';
      badges.appendChild(activeBadge);
    } else if (recipe.badge) {
      const effBadge = document.createElement('span');
      effBadge.className = 'craft-recipe-badge is-effect';
      effBadge.textContent = recipe.badge;
      badges.appendChild(effBadge);
    }

    const nameEl = document.createElement('h2');
    nameEl.className = 'craft-recipe-name';
    nameEl.textContent = recipe.name;

    titleCol.appendChild(badges);
    titleCol.appendChild(nameEl);
    head.appendChild(iconBox);
    head.appendChild(titleCol);

    const descEl = document.createElement('p');
    descEl.className = 'craft-recipe-desc';
    descEl.textContent = recipe.description;

    const ingBox = document.createElement('div');
    ingBox.className = 'craft-recipe-ingredients';
    const ingLabel = document.createElement('span');
    ingLabel.className = 'craft-recipe-ing-label';
    ingLabel.textContent = '必要素材';
    ingBox.appendChild(ingLabel);

    Object.entries(recipe.ingredients || {}).forEach(([matId, needed]) => {
      const mat = MATERIAL_CATALOG[matId];
      const have = getMaterialCount(profile, matId);
      const isMet = have >= needed;

      const row = document.createElement('div');
      row.className = 'craft-recipe-ing-row';

      const left = document.createElement('span');
      left.className = 'craft-recipe-ing-left';
      left.innerHTML = `${getMaterialSvgHtml(matId)}<span>${mat ? mat.name : matId}</span>`;

      const qtyEl = document.createElement('span');
      qtyEl.className = `craft-recipe-ing-qty ${check.alreadyOwned ? 'is-owned-ing' : isMet ? 'is-met' : 'is-short'}`;
      qtyEl.textContent = check.alreadyOwned ? '作成済み' : `${have.toLocaleString()} / ${needed.toLocaleString()}個`;

      row.appendChild(left);
      row.appendChild(qtyEl);
      ingBox.appendChild(row);
    });

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    if (check.alreadyOwned) {
      actionBtn.className = 'arcade-btn-sm craft-action-btn is-owned-btn';
      actionBtn.textContent = '所持済み・効果発動中';
      actionBtn.disabled = true;
    } else if (check.canCraft) {
      actionBtn.className = 'arcade-btn-sm btn-gold craft-action-btn';
      actionBtn.textContent = 'クラフトする';
    } else {
      actionBtn.className = 'arcade-btn-sm btn-slate craft-action-btn';
      const firstMissingQty = Object.values(check.missing || {})[0] || 0;
      actionBtn.textContent = firstMissingQty > 0 ? `素材不足（あと${firstMissingQty}個）` : '素材不足';
      actionBtn.disabled = true;
    }

    actionBtn.addEventListener('click', () => {
      const res = performCraftRecipe(profile, recipe.id);
      if (!res.ok) {
        playErrorSound(profile.volume);
        showCraftFeedback(res.message, true);
        renderCraftScreen();
        return;
      }
      profile = res.nextProfile;
      saveProfile(profile);
      renderHud();
      renderCraftScreen();
      playSaveSound(profile.volume);
      showCraftFeedback(res.message, false);
    });

    card.appendChild(head);
    card.appendChild(descEl);
    card.appendChild(ingBox);
    card.appendChild(actionBtn);
    craftRecipeGrid.appendChild(card);
  });
}

let indexFilterRarity = 'all';

function showIndexFeedback(message, isError = false) {
  if (!indexStatusMsgEl) return;
  if (!message) {
    indexStatusMsgEl.textContent = '';
    indexStatusMsgEl.classList.add('hidden');
    indexStatusMsgEl.classList.remove('equip-feedback-error');
    return;
  }
  indexStatusMsgEl.textContent = message;
  indexStatusMsgEl.classList.remove('hidden');
  indexStatusMsgEl.classList.toggle('equip-feedback-error', Boolean(isError));
}

function renderIndexScreen() {
  if (!indexScreenEl || !indexSectionsEl) return;
  const { sections, totalCount, ownedCount, completionPct } = buildIndexSections(
    BALL_CATALOG,
    RARITY_STYLES,
    profile.ownedBalls
  );

  if (indexProgressTextEl) {
    indexProgressTextEl.textContent = `${ownedCount} / ${totalCount} 体 (${completionPct}%)`;
  }
  if (indexProgressBarEl) {
    indexProgressBarEl.style.width = `${completionPct}%`;
  }

  if (indexFilterBarEl) {
    indexFilterBarEl.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.setAttribute('role', 'tab');
    allBtn.setAttribute('aria-selected', String(indexFilterRarity === 'all'));
    allBtn.className = `index-filter-btn ${indexFilterRarity === 'all' ? 'is-active' : ''}`.trim();
    allBtn.textContent = `すべて (${totalCount})`;
    allBtn.addEventListener('click', () => {
      if (indexFilterRarity === 'all') return;
      playClickSound(profile.volume);
      indexFilterRarity = 'all';
      showIndexFeedback('');
      renderIndexScreen();
    });
    indexFilterBarEl.appendChild(allBtn);

    sections.forEach((sec) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(indexFilterRarity === sec.rarity));
      btn.className = `index-filter-btn ${indexFilterRarity === sec.rarity ? 'is-active' : ''}`.trim();
      btn.dataset.indexRarity = sec.rarity;
      btn.textContent = `${sec.label} (${sec.ownedCount}/${sec.totalCount})`;
      btn.addEventListener('click', () => {
        if (indexFilterRarity === sec.rarity) return;
        playClickSound(profile.volume);
        indexFilterRarity = sec.rarity;
        showIndexFeedback('');
        renderIndexScreen();
      });
      indexFilterBarEl.appendChild(btn);
    });
  }

  indexSectionsEl.innerHTML = '';
  const visibleSections = filterIndexSections(sections, indexFilterRarity);
  visibleSections.forEach((sec) => {
    const sectionEl = document.createElement('section');
    sectionEl.className = 'index-rarity-section';
    sectionEl.dataset.rarity = sec.rarity;

    const headerEl = document.createElement('div');
    headerEl.className = 'index-rarity-header';
    headerEl.style.background = sec.cardBg;

    const titleEl = document.createElement('h2');
    titleEl.className = 'index-rarity-title';
    titleEl.textContent = sec.label;

    const countEl = document.createElement('span');
    countEl.className = 'index-rarity-count';
    countEl.textContent = `${sec.ownedCount} / ${sec.totalCount}`;

    headerEl.appendChild(titleEl);
    headerEl.appendChild(countEl);

    const gridEl = document.createElement('div');
    gridEl.className = 'index-ball-grid';

    sec.entries.forEach((entry) => {
      const ownedBase = profile.ownedBalls.includes(entry.id);
      const cloneId = toClonedBallId(entry.id);
      const ownedClone = !ownedBase && profile.ownedBalls.includes(cloneId);
      const ownedTargetId = ownedBase ? entry.id : ownedClone ? cloneId : entry.id;
      const cardBtn = document.createElement('button');
      cardBtn.type = 'button';
      cardBtn.dataset.indexBallId = entry.id;

      if (entry.isOwned) {
        const displaySpec = getBallWithCurrentLevel({
          ...entry.spec,
          id: ownedTargetId,
          isCloned: ownedClone,
        });
        cardBtn.className = `index-ball-card is-owned ${getBallCardRarityClass(entry.rarity)}`.trim();
        cardBtn.style.background = sec.cardBg;
        cardBtn.setAttribute('aria-label', `${entry.spec.name}（${entry.rarityLabel}）詳細を見る`);
        cardBtn.innerHTML = `
          <span class="index-ball-card-top">
            <span class="ball-tag">${entry.rarityLabel}</span>
            <span class="index-ball-owned-pill">所持</span>
          </span>
          <span class="index-ball-sprite">${displaySpec.svg}</span>
          <p class="index-ball-name">${displaySpec.name}</p>
          <span class="index-ball-stats">
            <span class="index-stat-chip">HP ${formatStat(displaySpec.hp)}</span>
            <span class="index-stat-chip">ATK ${formatAtkDisplay(displaySpec.atk, displaySpec)}</span>
          </span>
        `;
        cardBtn.addEventListener('click', () => {
          showIndexFeedback('');
          openBallDetailModal(displaySpec);
        });
      } else {
        cardBtn.className = 'index-ball-card is-locked';
        cardBtn.setAttribute('aria-label', `未所持のボール（${entry.rarityLabel}）`);
        cardBtn.innerHTML = `
          <span class="index-ball-card-top">
            <span class="ball-tag">${entry.rarityLabel}</span>
            <span class="index-ball-owned-pill">未所持</span>
          </span>
          <span class="index-ball-sprite" aria-hidden="true">${entry.spec.svg}</span>
          <p class="index-ball-name">？？？</p>
          <span class="index-ball-stats">
            <span class="index-stat-chip">HP ???</span>
            <span class="index-stat-chip">ATK ???</span>
          </span>
        `;
        cardBtn.addEventListener('click', () => {
          playErrorSound(profile.volume);
          showIndexFeedback('まだ持っていないボールです。入手すると姿とステータスが見れるようになります！', false);
        });
      }

      gridEl.appendChild(cardBtn);
    });

    sectionEl.appendChild(headerEl);
    sectionEl.appendChild(gridEl);
    indexSectionsEl.appendChild(sectionEl);
  });
}

// ===== Update Notes & Animated Showcase Theater =====
let updatesFilterKind = 'all';
let activeReelId = SHOWCASE_REELS[0]?.id || 'fanbot';
let activeSceneIndex = 0;
let activeSceneElapsedMs = 0;
let updatesIsPlaying = true;
let updatesPlaybackTimer = null;
let updatesLastTickMs = 0;

function stopUpdatesShowcaseTimer() {
  if (updatesPlaybackTimer) {
    clearInterval(updatesPlaybackTimer);
    updatesPlaybackTimer = null;
  }
}

function getActiveShowcaseReel() {
  return getShowcaseReelById(activeReelId);
}

function escapeDemoHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildDemoUnitMarkup(unit, side, idx) {
  const spec = BALL_CATALOG[unit.id];
  const svg = spec?.svg || '';
  const maxHp = Math.max(1, Number(unit.maxHp || unit.hpBefore || 1));
  const hp = Math.max(0, Number(unit.hpBefore ?? maxHp));
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const roleClass = unit.role === 'front' ? 'is-front' : 'is-bench';
  return `
    <div class="demo-unit demo-unit-${side} ${roleClass}" data-demo-unit="${side}-${idx}">
      <div class="demo-unit-sprite-wrap">
        <span class="demo-stun-stars" aria-hidden="true">💫</span>
        <span class="demo-absorb-shield" aria-hidden="true">🛡️</span>
        <span class="demo-revive-ring" aria-hidden="true"></span>
        <div class="demo-unit-sprite">${svg}</div>
      </div>
      <div class="demo-unit-hud">
        <div class="demo-unit-name">${escapeDemoHtml(unit.label || spec?.name || '')}</div>
        <div class="demo-hp-track">
          <div class="demo-hp-fill demo-hp-fill-${side}" style="width: ${pct}%"></div>
        </div>
        <div class="demo-unit-meta tabular-nums">
          <span class="demo-hp-text">${hp}/${maxHp}</span>
          <span class="demo-atk-text">${escapeDemoHtml(unit.atkText || '')}</span>
        </div>
      </div>
    </div>
  `;
}

function buildBattleDemoMarkup(demo) {
  const alliesHtml = (demo.allies || []).map((u, i) => buildDemoUnitMarkup(u, 'ally', i)).join('');
  const enemiesHtml = (demo.enemies || []).map((u, i) => buildDemoUnitMarkup(u, 'enemy', i)).join('');
  const word = String(demo.typingWord || 'attack');
  const lettersHtml = word
    .split('')
    .map((ch, idx) => `<span class="demo-key-char" data-demo-char="${idx}">${escapeDemoHtml(ch)}</span>`)
    .join('');

  return `
    <div class="demo-arena ${escapeDemoHtml(demo.arenaTheme || 'arena-meadow')}" data-demo-root="1">
      <div class="demo-arena-sky" aria-hidden="true"></div>
      <div class="demo-arena-horizon" aria-hidden="true"></div>
      <div class="demo-arena-ground" aria-hidden="true"></div>

      <div class="demo-arena-hud">
        <span class="demo-arena-label">${escapeDemoHtml(demo.arenaLabel || '')}</span>
        <span class="demo-turn-label tabular-nums">${escapeDemoHtml(demo.turnLabel || 'TURN 1')}</span>
      </div>

      <div class="demo-arena-lane">
        <div class="demo-team demo-team-ally">
          <div class="demo-buff-pop">${escapeDemoHtml(demo.allyBuffText || '')}</div>
          ${alliesHtml}
        </div>

        <div class="demo-fx-center" aria-hidden="true">
          <div class="demo-beam"></div>
          <div class="demo-impact-pop">
            <span class="demo-impact-main">${escapeDemoHtml(demo.impactCallout || '')}</span>
            <span class="demo-impact-sub">${escapeDemoHtml(demo.impactSub || '')}</span>
          </div>
          <div class="demo-loot-pop">${escapeDemoHtml(demo.lootPopup || '')}</div>
        </div>

        <div class="demo-team demo-team-enemy">
          ${enemiesHtml}
        </div>
      </div>

      <div class="demo-cutscene-banner">${escapeDemoHtml(demo.cutsceneBanner || '')}</div>

      <div class="demo-typing-dock">
        <span class="demo-typing-hint">TYPE</span>
        <span class="demo-typing-word">${lettersHtml}</span>
        <span class="demo-typing-ok">OK!</span>
      </div>
    </div>
  `;
}

function updateBattleDemoFrameDOM(scene, progressRatio) {
  if (!scene || scene.kind !== 'battle_demo' || !scene.battleDemo || !updatesStageBodyEl) return;
  const root = updatesStageBodyEl.querySelector('[data-demo-root="1"]');
  if (!root) return;
  const demo = scene.battleDemo;
  const frame = computeBattleDemoFrame(demo, progressRatio);

  root.dataset.phase = frame.phase;
  root.classList.toggle('is-buff', frame.showBuff);
  root.classList.toggle('is-cutscene', frame.showCutscene);
  root.classList.toggle('is-impact', frame.showImpact);
  root.classList.toggle('is-loot', frame.showLoot);
  root.classList.toggle('is-typing-done', frame.typingDone);

  const beamEl = root.querySelector('.demo-beam');
  if (beamEl) {
    beamEl.className = frame.showBeam ? `demo-beam is-active beam-${frame.beamStyle}` : 'demo-beam';
  }

  root.querySelectorAll('.demo-key-char').forEach((el, idx) => {
    el.classList.toggle('is-typed', idx < frame.typedCount);
    el.classList.toggle('is-next', idx === frame.typedCount && !frame.typingDone);
  });

  (demo.allies || []).forEach((u, idx) => {
    const unitEl = root.querySelector(`[data-demo-unit="ally-${idx}"]`);
    if (!unitEl) return;
    const hp = frame.allyHpValues[idx] ?? u.hpBefore ?? u.maxHp;
    const maxHp = Math.max(1, Number(u.maxHp || hp || 1));
    const fill = unitEl.querySelector('.demo-hp-fill');
    const txt = unitEl.querySelector('.demo-hp-text');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
    if (txt) txt.textContent = `${hp}/${maxHp}`;
    unitEl.classList.toggle('is-lunge', frame.attackerLunge && u.role === 'front');
    unitEl.classList.toggle('is-buffed', frame.showBuff);
  });

  (demo.enemies || []).forEach((u, idx) => {
    const unitEl = root.querySelector(`[data-demo-unit="enemy-${idx}"]`);
    if (!unitEl) return;
    const hp = frame.enemyHpValues[idx] ?? u.hpBefore ?? u.maxHp;
    const maxHp = Math.max(1, Number(u.maxHp || hp || 1));
    const fill = unitEl.querySelector('.demo-hp-fill');
    const txt = unitEl.querySelector('.demo-hp-text');
    if (fill) fill.style.width = `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%`;
    if (txt) txt.textContent = `${hp}/${maxHp}`;
    const isFront = u.role === 'front';
    unitEl.classList.toggle('is-flash', frame.enemyFlash && isFront);
    unitEl.classList.toggle('is-defeated', Boolean(frame.enemyDefeated[idx]));
    unitEl.classList.toggle('is-stunned', frame.showStunStars && isFront);
    unitEl.classList.toggle('is-absorbing', frame.showAbsorbShield && isFront);
    unitEl.classList.toggle('is-revived', frame.showReviveAura && isFront);
  });
}

function updateShowcaseControlsUI() {
  const reel = getActiveShowcaseReel();
  if (!reel) return;
  const totalScenes = reel.scenes.length;
  const currentScene = reel.scenes[activeSceneIndex] || reel.scenes[0];
  const progressRatio = currentScene
    ? Math.max(0, Math.min(1, activeSceneElapsedMs / Math.max(1, currentScene.durationMs)))
    : 0;
  const overallPct = Math.round(((activeSceneIndex + progressRatio) / Math.max(1, totalScenes)) * 100);

  if (updatesStageScreenEl) {
    updatesStageScreenEl.classList.toggle('is-paused', !updatesIsPlaying);
  }
  if (updatesPlayPauseBtn) {
    updatesPlayPauseBtn.textContent = updatesIsPlaying ? '⏸ 一時停止' : '▶ 再生';
  }
  if (updatesSceneCounterEl) {
    updatesSceneCounterEl.textContent = `${activeSceneIndex + 1} / ${totalScenes}`;
  }
  if (updatesTimelineFillEl) {
    updatesTimelineFillEl.style.width = `${overallPct}%`;
  }
  if (updatesTimelineTrackEl) {
    updatesTimelineTrackEl.setAttribute('aria-valuenow', String(overallPct));
  }
  if (updatesSceneDotsEl) {
    Array.from(updatesSceneDotsEl.querySelectorAll('.updates-scene-dot')).forEach((dot, idx) => {
      dot.classList.toggle('is-active', idx === activeSceneIndex);
    });
  }
  if (currentScene && currentScene.kind === 'battle_demo') {
    updateBattleDemoFrameDOM(currentScene, progressRatio);
  }
}

function renderActiveShowcaseScene() {
  const reel = getActiveShowcaseReel();
  if (!reel || !updatesStageBodyEl) return;
  const scene = reel.scenes[activeSceneIndex] || reel.scenes[0];
  if (!scene) return;
  const isBattleDemo = scene.kind === 'battle_demo' && Boolean(scene.battleDemo);

  if (updatesStageScreenEl) {
    updatesStageScreenEl.classList.remove('theme-fanbot', 'theme-latest');
    updatesStageScreenEl.classList.add(reel.theme || 'theme-fanbot');
    updatesStageScreenEl.classList.toggle('is-battle-demo', isBattleDemo);
  }
  if (updatesReelBadgeEl) {
    updatesReelBadgeEl.classList.toggle('is-rec', isBattleDemo);
    updatesReelBadgeEl.textContent = isBattleDemo ? '● 実戦映像' : (reel.badge || 'SHOWCASE');
  }

  // Re-trigger scene fade-in animation cleanly
  updatesStageBodyEl.style.animation = 'none';
  void updatesStageBodyEl.offsetWidth;
  updatesStageBodyEl.style.animation = '';

  if (isBattleDemo) {
    updatesStageBodyEl.innerHTML = buildBattleDemoMarkup(scene.battleDemo);
    const progressRatio = Math.max(0, Math.min(1, activeSceneElapsedMs / Math.max(1, scene.durationMs)));
    updateBattleDemoFrameDOM(scene, progressRatio);
  } else {
    const ballsHtml = (scene.ballIds || [])
      .map((ballId, idx, arr) => {
        const spec = BALL_CATALOG[ballId];
        if (!spec?.svg) return '';
        const isSilhouette = Boolean(scene.silhouetteLast && idx === arr.length - 1);
        return `<div class="updates-stage-ball ${isSilhouette ? 'is-silhouette' : ''}">${spec.svg}</div>`;
      })
      .join('');

    updatesStageBodyEl.innerHTML = `
      <span class="updates-stage-kicker" style="color: ${scene.accent || '#fde047'}">${escapeDemoHtml(scene.kicker || '')}</span>
      <div class="updates-stage-balls">${ballsHtml}</div>
      <h3 class="updates-stage-headline">${escapeDemoHtml(scene.headline || '')}</h3>
      <p class="updates-stage-subline">${escapeDemoHtml(scene.subline || '')}</p>
    `;
  }

  if (updatesCaptionTextEl) {
    updatesCaptionTextEl.textContent = scene.caption || '';
  }

  if (updatesSceneDotsEl) {
    const dotsKey = `${reel.id}:${reel.scenes.length}`;
    if (updatesSceneDotsEl.dataset.reelKey !== dotsKey) {
      updatesSceneDotsEl.dataset.reelKey = dotsKey;
      updatesSceneDotsEl.innerHTML = '';
      reel.scenes.forEach((sc, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        const dotClass = sc.kind === 'battle_demo' ? 'is-demo-dot' : '';
        dot.className = `updates-scene-dot ${dotClass} ${idx === activeSceneIndex ? 'is-active' : ''}`.trim();
        dot.setAttribute('aria-label', `シーン ${idx + 1}: ${sc.headline}`);
        dot.addEventListener('click', () => {
          playClickSound(profile.volume);
          activeSceneIndex = idx;
          activeSceneElapsedMs = 0;
          renderActiveShowcaseScene();
        });
        updatesSceneDotsEl.appendChild(dot);
      });
    }
  }

  updateShowcaseControlsUI();
}

function startUpdatesShowcaseTimer() {
  stopUpdatesShowcaseTimer();
  updatesLastTickMs = Date.now();
  updatesPlaybackTimer = setInterval(() => {
    if (currentScreen !== 'updates' || !updatesIsPlaying) {
      updatesLastTickMs = Date.now();
      return;
    }
    const now = Date.now();
    const dt = Math.min(250, Math.max(0, now - updatesLastTickMs));
    updatesLastTickMs = now;
    const reel = getActiveShowcaseReel();
    if (!reel || reel.scenes.length === 0) return;
    const currentScene = reel.scenes[activeSceneIndex] || reel.scenes[0];
    activeSceneElapsedMs += dt;
    if (activeSceneElapsedMs >= currentScene.durationMs) {
      activeSceneElapsedMs = 0;
      activeSceneIndex = (activeSceneIndex + 1) % reel.scenes.length;
      renderActiveShowcaseScene();
    } else {
      updateShowcaseControlsUI();
    }
  }, 60);
}

function selectUpdatesReel(reelId, { scrollIntoView = false } = {}) {
  const reel = getShowcaseReelById(reelId);
  if (!reel) return;
  activeReelId = reel.id;
  activeSceneIndex = 0;
  activeSceneElapsedMs = 0;
  updatesIsPlaying = true;
  renderUpdatesReelTabs();
  renderActiveShowcaseScene();
  startUpdatesShowcaseTimer();
  if (scrollIntoView && updatesStageScreenEl) {
    updatesStageScreenEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function renderUpdatesReelTabs() {
  if (!updatesReelTabsEl) return;
  updatesReelTabsEl.innerHTML = '';
  SHOWCASE_REELS.forEach((reel) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    const active = reel.id === activeReelId;
    btn.setAttribute('aria-selected', String(active));
    btn.className = `updates-reel-tab ${active ? 'is-active' : ''}`.trim();
    btn.dataset.reelId = reel.id;
    btn.textContent = reel.tabLabel;
    btn.addEventListener('click', () => {
      playClickSound(profile.volume);
      selectUpdatesReel(reel.id);
    });
    updatesReelTabsEl.appendChild(btn);
  });
}

function renderUpdatesHistoryList() {
  if (!updatesHistoryListEl) return;
  const fullLog = buildUpdateLog(UPDATE_ENTRIES_RAW);
  const currentVer = getCurrentAppVersion(UPDATE_ENTRIES_RAW);

  if (updatesCurrentVersionEl) {
    updatesCurrentVersionEl.textContent = `Ver ${currentVer}`;
  }
  if (updatesFilterBarEl) {
    Array.from(updatesFilterBarEl.querySelectorAll('[data-update-filter]')).forEach((btn) => {
      const active = (btn.dataset.updateFilter || 'all') === updatesFilterKind;
      btn.setAttribute('aria-selected', String(active));
      btn.classList.toggle('is-active', active);
    });
  }

  const filtered = filterUpdateLog(fullLog, updatesFilterKind).slice().reverse();
  updatesHistoryListEl.innerHTML = '';

  filtered.forEach((entry) => {
    const isLatest = entry.version === currentVer;
    const card = document.createElement('article');
    card.className = `update-entry-card ${isLatest ? 'is-latest' : ''}`.trim();
    card.dataset.version = entry.version;

    const top = document.createElement('div');
    top.className = 'update-entry-top';

    const verEl = document.createElement('span');
    verEl.className = 'update-entry-ver';
    verEl.textContent = `Ver ${entry.version}`;

    const kindEl = document.createElement('span');
    kindEl.className = `updates-kind-badge ${entry.kindColorClass}`;
    kindEl.textContent = entry.kindLabel;

    const deltaEl = document.createElement('span');
    deltaEl.className = 'update-entry-delta';
    deltaEl.textContent = entry.kind === 'base' ? 'スタート' : `(${entry.deltaLabel})`;

    const dateEl = document.createElement('span');
    dateEl.className = 'update-entry-date';
    dateEl.textContent = entry.date || '';

    top.appendChild(verEl);
    top.appendChild(kindEl);
    top.appendChild(deltaEl);
    top.appendChild(dateEl);

    const titleEl = document.createElement('h3');
    titleEl.className = 'update-entry-title';
    titleEl.textContent = entry.title;

    const summaryEl = document.createElement('p');
    summaryEl.className = 'update-entry-summary';
    summaryEl.textContent = entry.summary;

    const listEl = document.createElement('ul');
    listEl.className = 'update-entry-changes';
    (entry.changes || []).forEach((line) => {
      const li = document.createElement('li');
      li.textContent = line;
      listEl.appendChild(li);
    });

    card.appendChild(top);
    card.appendChild(titleEl);
    card.appendChild(summaryEl);
    card.appendChild(listEl);

    if (entry.showcaseReelId) {
      const actions = document.createElement('div');
      actions.className = 'update-entry-actions';
      const watchBtn = document.createElement('button');
      watchBtn.type = 'button';
      watchBtn.className = 'arcade-btn-sm update-watch-reel-btn';
      watchBtn.textContent = '🎬 この紹介映像を見る';
      watchBtn.addEventListener('click', () => {
        playOpenSound(profile.volume);
        selectUpdatesReel(entry.showcaseReelId, { scrollIntoView: true });
      });
      actions.appendChild(watchBtn);
      card.appendChild(actions);
    }

    updatesHistoryListEl.appendChild(card);
  });
}

function openUpdatesScreenContent() {
  renderUpdatesReelTabs();
  renderActiveShowcaseScene();
  renderUpdatesHistoryList();
  updatesIsPlaying = true;
  startUpdatesShowcaseTimer();
}

// =========================================================================
// Story Mode Chapter 1 Animated Movie Theater
// =========================================================================
const STORY_MOVIE_SPEEDS = [1.0, 1.5, 2.0];
let activeStoryMovieId = STORY_MOVIES[0]?.id || 'ch1_ep1';
let activeStoryMovieSceneIdx = 0;
let activeStoryMovieElapsedMs = 0;
let storyMovieSpeedIdx = 0;
let storyMovieIsPlaying = true;
let storyMovieTimerId = null;
let storyMovieLastTickMs = 0;
let lastRenderedStoryMovieSceneKey = '';

function getActiveStoryMovie() {
  return getStoryMovieById(activeStoryMovieId);
}

function stopStoryMoviesTimer() {
  if (storyMovieTimerId) {
    clearInterval(storyMovieTimerId);
    storyMovieTimerId = null;
  }
}

function startStoryMoviesTimer() {
  stopStoryMoviesTimer();
  storyMovieLastTickMs = Date.now();
  storyMovieTimerId = setInterval(() => {
    if (!storyMovieIsPlaying || currentScreen !== 'story_movies') {
      storyMovieLastTickMs = Date.now();
      return;
    }
    const movie = getActiveStoryMovie();
    if (!movie) return;
    const now = Date.now();
    const dt = Math.max(0, Math.min(200, now - storyMovieLastTickMs));
    storyMovieLastTickMs = now;
    const speed = STORY_MOVIE_SPEEDS[storyMovieSpeedIdx] || 1.0;
    const scene = movie.scenes[activeStoryMovieSceneIdx];
    const dur = Math.max(1500, Number(scene?.durationMs) || 5000);
    activeStoryMovieElapsedMs += dt * speed;
    if (activeStoryMovieElapsedMs >= dur) {
      activeStoryMovieElapsedMs = 0;
      activeStoryMovieSceneIdx = (activeStoryMovieSceneIdx + 1) % movie.scenes.length;
    }
    renderStoryMovieFrame();
  }, 60);
}

function renderStoryMovieEpTabs() {
  if (!storyMoviesEpTabsEl) return;
  storyMoviesEpTabsEl.innerHTML = '';
  STORY_MOVIES.forEach((movie) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    const isActive = movie.id === activeStoryMovieId;
    btn.setAttribute('aria-selected', String(isActive));
    btn.className = `sm-ep-tab ep-${movie.episodeNum}${isActive ? ' is-active' : ''}`;
    btn.textContent = movie.tabLabel;
    btn.addEventListener('click', () => {
      if (activeStoryMovieId === movie.id) return;
      playClickSound(profile.volume);
      activeStoryMovieId = movie.id;
      activeStoryMovieSceneIdx = 0;
      activeStoryMovieElapsedMs = 0;
      storyMovieIsPlaying = true;
      lastRenderedStoryMovieSceneKey = '';
      renderStoryMovieEpTabs();
      renderStoryMovieSceneDots();
      renderStoryMovieFrame();
      updateStoryMovieControlsUI();
    });
    storyMoviesEpTabsEl.appendChild(btn);
  });
}

function renderStoryMovieSceneDots() {
  if (!smSceneDotsEl) return;
  const movie = getActiveStoryMovie();
  if (!movie) return;
  smSceneDotsEl.innerHTML = '';
  movie.scenes.forEach((sc, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `sm-scene-dot${idx === activeStoryMovieSceneIdx ? ' is-active' : ''}`;
    dot.setAttribute('aria-label', `シーン ${idx + 1}: ${sc.stageLabel}`);
    dot.addEventListener('click', () => {
      playClickSound(profile.volume);
      activeStoryMovieSceneIdx = idx;
      activeStoryMovieElapsedMs = 0;
      renderStoryMovieFrame();
    });
    smSceneDotsEl.appendChild(dot);
  });
}

function updateStoryMovieControlsUI() {
  if (smPlayPauseBtn) {
    smPlayPauseBtn.textContent = storyMovieIsPlaying ? '⏸ 一時停止' : '▶ 再生';
  }
  if (smSpeedBtn) {
    const sp = STORY_MOVIE_SPEEDS[storyMovieSpeedIdx] || 1.0;
    smSpeedBtn.textContent = `${sp.toFixed(1)}x`;
  }
}

function buildStoryMovieTeamHtml(team, hpValues, koFlags, flashFlag) {
  return (Array.isArray(team) ? team : [])
    .map((u, idx) => {
      const spec = resolveBallSpec(u.id, BALL_CATALOG) || BALL_CATALOG[u.id] || BALL_CATALOG.sponge_ball;
      const svg = spec?.svg || '';
      const hp = Math.max(0, Number(hpValues[idx] ?? u.maxHp ?? 10));
      const maxHp = Math.max(1, Number(u.maxHp) || 10);
      const pct = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));
      const cls = ['sm-unit'];
      if (koFlags[idx]) cls.push('is-ko');
      else if (flashFlag) cls.push('is-hit');
      return `
        <div class="${cls.join(' ')}">
          <span class="sm-unit-lv">${u.levelText || ''}</span>
          <div class="sm-unit-svg">${svg}</div>
          <span class="sm-unit-name">${u.label || spec?.name || u.id}</span>
          <div class="sm-hp-bar"><div class="sm-hp-fill" style="width:${pct}%"></div></div>
          <span class="sm-hp-num tabular-nums">${hp}/${maxHp}</span>
        </div>`;
    })
    .join('');
}

function renderStoryMovieFrame() {
  const movie = getActiveStoryMovie();
  if (!movie || !storyMovieViewportEl) return;
  const scene = movie.scenes[activeStoryMovieSceneIdx] || movie.scenes[0];
  const dur = Math.max(1500, Number(scene?.durationMs) || 5000);
  const progress01 = Math.max(0, Math.min(1, activeStoryMovieElapsedMs / dur));
  const frame = getStoryMovieFrame(movie, activeStoryMovieSceneIdx, progress01);

  if (storyMovieStageLabelEl) storyMovieStageLabelEl.textContent = scene.stageLabel || movie.stageRange;
  if (storyMovieEpTitleEl) storyMovieEpTitleEl.textContent = movie.title;
  if (storyMovieSceneCounterEl) {
    storyMovieSceneCounterEl.textContent = `${activeStoryMovieSceneIdx + 1} / ${movie.scenes.length}`;
  }
  if (storyMovieNarrationEl) storyMovieNarrationEl.textContent = scene.narration || '';
  if (storyMovieCaptionTextEl) storyMovieCaptionTextEl.textContent = scene.caption || '';

  const themeClasses = ['theme-peace', 'theme-dusk', 'theme-war', 'theme-boss', 'theme-hard', 'theme-victory'];
  storyMovieViewportEl.classList.remove(...themeClasses);
  storyMovieViewportEl.classList.add(`theme-${scene.bgTheme || 'peace'}`);
  storyMovieViewportEl.classList.toggle('is-action', frame.showFx || frame.phase === 'typing');
  storyMovieViewportEl.classList.toggle('is-shaking', frame.shakeTarget !== 'none');

  const sceneKey = `${movie.id}:${activeStoryMovieSceneIdx}`;
  const isNewScene = sceneKey !== lastRenderedStoryMovieSceneKey;
  if (isNewScene) {
    lastRenderedStoryMovieSceneKey = sceneKey;
    renderStoryMovieSceneDots();
  }

  if (storyMovieLeftTeamEl) {
    storyMovieLeftTeamEl.classList.toggle('is-lunge', frame.lungeSide === 'left');
    storyMovieLeftTeamEl.innerHTML = buildStoryMovieTeamHtml(
      scene.leftTeam,
      frame.leftHpValues,
      frame.leftKo,
      frame.flashTarget === 'left'
    );
  }
  if (storyMovieRightTeamEl) {
    storyMovieRightTeamEl.classList.toggle('is-lunge', frame.lungeSide === 'right');
    storyMovieRightTeamEl.innerHTML = buildStoryMovieTeamHtml(
      scene.rightTeam,
      frame.rightHpValues,
      frame.rightKo,
      frame.flashTarget === 'right'
    );
  }

  if (storyMovieFxLayerEl) {
    let fxHtml = '';
    if (frame.showFx) {
      fxHtml += `<div class="sm-fx-beam fx-${frame.fxKind}"></div>`;
    }
    if (frame.showDmg && scene.typingBattle?.dmgText) {
      fxHtml += `<div class="sm-dmg-pop">${scene.typingBattle.dmgText}</div>`;
    }
    storyMovieFxLayerEl.innerHTML = fxHtml;
  }

  if (storyMovieDialogueWrapEl && storyMovieDialogueBubbleEl) {
    if (frame.showDialogue && scene.dialogue) {
      storyMovieDialogueWrapEl.classList.remove('hidden', 'side-left', 'side-right');
      storyMovieDialogueWrapEl.classList.add(`side-${scene.dialogue.side || 'left'}`);
      storyMovieDialogueBubbleEl.className = `sm-speech-bubble mood-${scene.dialogue.mood || 'calm'}`;
      if (storyMovieDialogueSpeakerEl) storyMovieDialogueSpeakerEl.textContent = scene.dialogue.speaker || '';
      if (storyMovieDialogueTextEl) storyMovieDialogueTextEl.textContent = scene.dialogue.text || '';
    } else {
      storyMovieDialogueWrapEl.classList.add('hidden');
    }
  }

  if (storyMovieTypingBarEl) {
    if (frame.hasBattle && frame.phase !== 'enter' && scene.typingBattle) {
      storyMovieTypingBarEl.classList.remove('hidden');
      if (storyMovieTypingBadgeEl) storyMovieTypingBadgeEl.textContent = scene.typingBattle.badge || 'TYPING';
      if (storyMovieTypingComboEl) storyMovieTypingComboEl.textContent = scene.typingBattle.combo || '';
      if (storyMovieTypingKanaEl) storyMovieTypingKanaEl.textContent = scene.typingBattle.kana || '';
      if (storyMovieRomajiTypedEl) storyMovieRomajiTypedEl.textContent = frame.typedRomaji;
      if (storyMovieRomajiRestEl) storyMovieRomajiRestEl.textContent = frame.remainingRomaji;
      if (storyMovieTypingFillEl) storyMovieTypingFillEl.style.width = `${frame.typingPct}%`;
    } else {
      storyMovieTypingBarEl.classList.add('hidden');
    }
  }

  const pct = Math.round(progress01 * 100);
  if (smTimelineFillEl) smTimelineFillEl.style.width = `${pct}%`;
  if (smTimelineTrackEl) smTimelineTrackEl.setAttribute('aria-valuenow', String(pct));
}

function openStoryMoviesScreenContent() {
  lastRenderedStoryMovieSceneKey = '';
  storyMovieIsPlaying = true;
  renderStoryMovieEpTabs();
  renderStoryMovieSceneDots();
  renderStoryMovieFrame();
  updateStoryMovieControlsUI();
  startStoryMoviesTimer();
}

if (smPlayPauseBtn) {
  smPlayPauseBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    storyMovieIsPlaying = !storyMovieIsPlaying;
    storyMovieLastTickMs = Date.now();
    updateStoryMovieControlsUI();
  });
}

if (smRestartBtn) {
  smRestartBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    activeStoryMovieSceneIdx = 0;
    activeStoryMovieElapsedMs = 0;
    storyMovieIsPlaying = true;
    storyMovieLastTickMs = Date.now();
    renderStoryMovieFrame();
    updateStoryMovieControlsUI();
  });
}

if (smPrevBtn) {
  smPrevBtn.addEventListener('click', () => {
    const movie = getActiveStoryMovie();
    if (!movie) return;
    playClickSound(profile.volume);
    activeStoryMovieSceneIdx = (activeStoryMovieSceneIdx - 1 + movie.scenes.length) % movie.scenes.length;
    activeStoryMovieElapsedMs = 0;
    renderStoryMovieFrame();
  });
}

if (smNextBtn) {
  smNextBtn.addEventListener('click', () => {
    const movie = getActiveStoryMovie();
    if (!movie) return;
    playClickSound(profile.volume);
    activeStoryMovieSceneIdx = (activeStoryMovieSceneIdx + 1) % movie.scenes.length;
    activeStoryMovieElapsedMs = 0;
    renderStoryMovieFrame();
  });
}

if (smSpeedBtn) {
  smSpeedBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    storyMovieSpeedIdx = (storyMovieSpeedIdx + 1) % STORY_MOVIE_SPEEDS.length;
    updateStoryMovieControlsUI();
  });
}

if (smTimelineTrackEl) {
  smTimelineTrackEl.addEventListener('click', (e) => {
    const movie = getActiveStoryMovie();
    if (!movie) return;
    const rect = smTimelineTrackEl.getBoundingClientRect();
    const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) : 0;
    const scene = movie.scenes[activeStoryMovieSceneIdx];
    activeStoryMovieElapsedMs = ratio * (Number(scene?.durationMs) || 5000);
    renderStoryMovieFrame();
  });
}

if (updatesPlayPauseBtn) {
  updatesPlayPauseBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    updatesIsPlaying = !updatesIsPlaying;
    updatesLastTickMs = Date.now();
    updateShowcaseControlsUI();
  });
}

if (updatesPrevSceneBtn) {
  updatesPrevSceneBtn.addEventListener('click', () => {
    const reel = getActiveShowcaseReel();
    if (!reel) return;
    playClickSound(profile.volume);
    activeSceneIndex = (activeSceneIndex - 1 + reel.scenes.length) % reel.scenes.length;
    activeSceneElapsedMs = 0;
    renderActiveShowcaseScene();
  });
}

if (updatesNextSceneBtn) {
  updatesNextSceneBtn.addEventListener('click', () => {
    const reel = getActiveShowcaseReel();
    if (!reel) return;
    playClickSound(profile.volume);
    activeSceneIndex = (activeSceneIndex + 1) % reel.scenes.length;
    activeSceneElapsedMs = 0;
    renderActiveShowcaseScene();
  });
}

if (updatesTimelineTrackEl) {
  updatesTimelineTrackEl.addEventListener('click', (e) => {
    const reel = getActiveShowcaseReel();
    if (!reel || reel.scenes.length === 0) return;
    const rect = updatesTimelineTrackEl.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.999, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const scaled = ratio * reel.scenes.length;
    activeSceneIndex = Math.floor(scaled);
    const sc = reel.scenes[activeSceneIndex] || reel.scenes[0];
    activeSceneElapsedMs = Math.floor((scaled - activeSceneIndex) * sc.durationMs);
    renderActiveShowcaseScene();
  });
}

if (updatesFilterBarEl) {
  updatesFilterBarEl.querySelectorAll('[data-update-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.updateFilter || 'all';
      if (updatesFilterKind === next) return;
      playClickSound(profile.volume);
      updatesFilterKind = next;
      renderUpdatesHistoryList();
    });
  });
}

function renderMaterialGuideModal() {
  if (!materialGuideModal || !materialGuideList) return;
  const spiritActive = hasSpongeSpiritItem(profile);
  const currentChancePct = Math.round(getSpongeFragmentDropChance(profile) * 100);

  if (materialGuideBoostBanner) {
    materialGuideBoostBanner.className = `material-guide-boost-banner ${spiritActive ? 'is-active' : ''}`.trim();
    materialGuideBoostBanner.textContent = spiritActive
      ? '✨「スポンジの精霊」所持中！スポンジ系からの「スポンジのかけら」ドロップ率が 50% → 100% に上昇中！'
      : '💡 クラフトで「スポンジの精霊」（かけら10個）を作ると、スポンジ系からのドロップ率が 50% → 100% になります！';
  }

  materialGuideList.innerHTML = '';
  MATERIAL_LIST.forEach((mat) => {
    const owned = getMaterialCount(profile, mat.id);
    const card = document.createElement('div');
    card.className = 'material-guide-card';

    const top = document.createElement('div');
    top.className = 'material-guide-card-top';

    const icon = document.createElement('div');
    icon.className = 'material-guide-icon';
    icon.innerHTML = getMaterialSvgHtml(mat.id);

    const headText = document.createElement('div');
    headText.className = 'material-guide-head-text';

    const nameRow = document.createElement('div');
    nameRow.className = 'material-guide-name-row';

    const nameEl = document.createElement('h3');
    nameEl.className = 'material-guide-name';
    nameEl.textContent = mat.name;

    const ownedEl = document.createElement('span');
    ownedEl.className = 'material-guide-owned';
    ownedEl.textContent = `所持: ${owned.toLocaleString()}個`;

    nameRow.appendChild(nameEl);
    nameRow.appendChild(ownedEl);

    const descEl = document.createElement('p');
    descEl.className = 'craft-recipe-desc';
    descEl.textContent = mat.description;

    headText.appendChild(nameRow);
    headText.appendChild(descEl);
    top.appendChild(icon);
    top.appendChild(headText);

    const stats = document.createElement('div');
    stats.className = 'material-guide-stats';

    const probBox = document.createElement('div');
    probBox.className = `material-guide-stat-box ${spiritActive ? 'is-boosted' : ''}`.trim();
    const probLbl = document.createElement('span');
    probLbl.className = 'material-guide-stat-label';
    probLbl.textContent = 'ドロップ確率';
    const probVal = document.createElement('span');
    probVal.className = 'material-guide-stat-value';
    probVal.textContent = spiritActive ? `${currentChancePct}% (精霊効果!)` : `${currentChancePct}%`;
    probBox.appendChild(probLbl);
    probBox.appendChild(probVal);

    const qtyBox = document.createElement('div');
    qtyBox.className = 'material-guide-stat-box';
    const qtyLbl = document.createElement('span');
    qtyLbl.className = 'material-guide-stat-label';
    qtyLbl.textContent = '1回の獲得数';
    const qtyVal = document.createElement('span');
    qtyVal.className = 'material-guide-stat-value';
    qtyVal.textContent = `${mat.dropMin}〜${mat.dropMax}個`;
    qtyBox.appendChild(qtyLbl);
    qtyBox.appendChild(qtyVal);

    stats.appendChild(probBox);
    stats.appendChild(qtyBox);

    const sourceEl = document.createElement('p');
    sourceEl.className = 'material-guide-source';
    sourceEl.textContent = `落とす敵: ${mat.sourceSummary}`;

    card.appendChild(top);
    card.appendChild(stats);
    card.appendChild(sourceEl);
    materialGuideList.appendChild(card);
  });
}

function openMaterialGuideModal() {
  if (!materialGuideModal) return;
  playOpenSound(profile.volume);
  renderMaterialGuideModal();
  materialGuideModal.classList.remove('hidden');
}

function closeMaterialGuideModal({ playSound = true } = {}) {
  if (!materialGuideModal || materialGuideModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  materialGuideModal.classList.add('hidden');
}

if (openMaterialGuideBtn) {
  openMaterialGuideBtn.addEventListener('click', openMaterialGuideModal);
}
if (materialGuideXBtn) {
  materialGuideXBtn.addEventListener('click', () => closeMaterialGuideModal());
}
if (materialGuideCloseBtn) {
  materialGuideCloseBtn.addEventListener('click', () => closeMaterialGuideModal());
}
if (materialGuideModal) {
  materialGuideModal.addEventListener('click', (e) => {
    if (e.target === materialGuideModal) closeMaterialGuideModal();
  });
}

// Mid-Battle Resume Prompt Modal
function openBattleResumeModal(restored) {
  pendingResumeBattle = restored;
  noticeModal.classList.add('hidden');

  const st = restored.battleState;
  const alivePlayers = st.playerTeam.filter((u) => !u.dead && !u.isWall).length;
  const aliveEnemies = st.enemyTeam.filter((u) => !u.dead && !u.isWall).length;
  const wordLabel = st.currentWord?.kana || 'タイピング中';
  const typedCount = `${st.typedIndex}/${st.currentWord?.romaji?.length || 0}文字`;

  battleResumeSummary.innerHTML = '';
  const items = [
    { label: '味方残りボール', value: `${alivePlayers}体` },
    { label: '敵残りボール', value: `${aliveEnemies}体` },
    { label: '現在の単語', value: `${wordLabel} (${typedCount})` },
    { label: '入力済み単語数', value: `${st.wordsCompleted}語` },
  ];
  items.forEach((item) => {
    const box = document.createElement('div');
    box.className = 'battle-resume-stat';
    const lbl = document.createElement('span');
    lbl.className = 'battle-resume-stat-label';
    lbl.textContent = item.label;
    const val = document.createElement('span');
    val.className = 'battle-resume-stat-value';
    val.textContent = item.value;
    box.appendChild(lbl);
    box.appendChild(val);
    battleResumeSummary.appendChild(box);
  });

  if (battleResumeHomeBtn) {
    battleResumeHomeBtn.classList.toggle('hidden', !isAdminAuthenticated);
  }
  battleResumeModal.classList.remove('hidden');
}

battleResumeContinueBtn.addEventListener('click', () => {
  if (!pendingResumeBattle) {
    battleResumeModal.classList.add('hidden');
    return;
  }
  playOpenSound(profile.volume);
  resumeSavedBattle(pendingResumeBattle);
});

if (battleResumeHomeBtn) {
  battleResumeHomeBtn.addEventListener('click', () => {
    if (!isAdminAuthenticated) return;
    playClickSound(profile.volume);
    pendingResumeBattle = null;
    clearActiveBattleSnapshot();
    battleResumeModal.classList.add('hidden');
    setScreen('home');
  });
}

// Admin Crown Modal (👑)
function setCrownCodeError(msg) {
  if (!msg) {
    crownCodeError.textContent = '';
    crownCodeError.classList.add('hidden');
    return;
  }
  crownCodeError.textContent = msg;
  crownCodeError.classList.remove('hidden');
}

function renderCrownModalView() {
  crownUnverifiedView.classList.toggle('hidden', isAdminAuthenticated);
  crownVerifiedView.classList.toggle('hidden', !isAdminAuthenticated);
}

let adminStatusReqSeq = 0;
let isVerifyingCrownCode = false;

async function openAdminCrownModal() {
  playOpenSound(profile.volume);
  const reqSeq = ++adminStatusReqSeq;
  crownCodeInput.value = '';
  setCrownCodeError('');
  renderCrownModalView();
  adminCrownModal.classList.remove('hidden');
  const authed = await fetchAdminStatus();
  if (reqSeq !== adminStatusReqSeq || isVerifyingCrownCode) return;
  isAdminAuthenticated = authed;
  renderHud();
  renderCrownModalView();
  if (!isAdminAuthenticated && !adminCrownModal.classList.contains('hidden')) {
    crownCodeInput.focus();
  }
}

function closeAdminCrownModal() {
  if (adminCrownModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  crownCodeInput.value = '';
  setCrownCodeError('');
  adminCrownModal.classList.add('hidden');
}

async function handleCrownCodeSubmit() {
  if (isVerifyingCrownCode) return;
  const code = crownCodeInput.value.trim();
  if (!code) {
    playErrorSound(profile.volume);
    setCrownCodeError('コードを入力してください。');
    return;
  }
  isVerifyingCrownCode = true;
  adminStatusReqSeq += 1;
  crownCodeSubmitBtn.disabled = true;
  setCrownCodeError('');
  try {
    await verifyAdminCodeOnServer(code, profile.username);
    isAdminAuthenticated = true;
    crownCodeInput.value = '';
    playSaveSound(profile.volume);
    renderHud();
    renderCrownModalView();
    triggerPresenceHeartbeat();
  } catch (err) {
    playErrorSound(profile.volume);
    setCrownCodeError(err instanceof Error ? err.message : 'コードが正しくありません。');
  } finally {
    isVerifyingCrownCode = false;
    crownCodeSubmitBtn.disabled = false;
  }
}

openAdminCrownBtn.addEventListener('click', openAdminCrownModal);
adminCrownXBtn.addEventListener('click', closeAdminCrownModal);
crownCancelBtn.addEventListener('click', closeAdminCrownModal);
crownDoneBtn.addEventListener('click', closeAdminCrownModal);
adminCrownModal.addEventListener('click', (e) => {
  if (e.target === adminCrownModal) closeAdminCrownModal();
});
crownCodeSubmitBtn.addEventListener('click', handleCrownCodeSubmit);
crownCodeInput.addEventListener('keydown', (e) => {
  if (e.isComposing) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    handleCrownCodeSubmit();
  }
});
crownLogoutBtn.addEventListener('click', async () => {
  playClickSound(profile.volume);
  adminStatusReqSeq += 1;
  stopAdminSurveySubscription();
  closeAdminCommandModal();
  await logoutAdminSession();
  isAdminAuthenticated = false;
  isOperatorMode = false;
  try {
    sessionStorage.removeItem(OPERATOR_SESSION_KEY);
  } catch {}
  enforceNonOperatorCloneCleanup({ save: true, notify: false });
  renderHud();
  closeAdminCrownModal();
  triggerPresenceHeartbeat();
});

// Admin Command Script Editor, Manual, Real-Time Execution & Title Banner
const EXECUTED_ADMIN_COMMANDS_STORAGE = 'ball_typing_exec_cmds_v1';
const ADMIN_POSTS_LOCAL_STORAGE_KEY = 'ball_typing_admin_posts_local_v1';
const adminCommandBootNowMs = Date.now();
let adminTitleBannerTimer = null;
let adminGrantToastTimer = null;
let isAdminCommandBusy = false;
let unsubscribeAdminCommands = null;
let unsubscribeAdminPosts = null;
let remoteAdminPosts = [];

function loadLocalAdminPosts() {
  try {
    const raw = localStorage.getItem(ADMIN_POSTS_LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((p) => normalizeAdminPostDoc(p?.postId || '', p)).filter((p) => p.postId)
      : [];
  } catch {
    return [];
  }
}

let localAdminPosts = loadLocalAdminPosts();

function saveLocalAdminPosts() {
  try {
    localStorage.setItem(ADMIN_POSTS_LOCAL_STORAGE_KEY, JSON.stringify(localAdminPosts.slice(0, 100)));
  } catch {}
}

function getMergedAdminPosts() {
  const byId = new Map();
  for (const p of localAdminPosts) {
    if (p && p.postId) byId.set(p.postId, p);
  }
  for (const p of remoteAdminPosts) {
    if (p && p.postId) byId.set(p.postId, p);
  }
  return Array.from(byId.values()).sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
}

function getUnclaimedAdminPosts() {
  const selfVisitorId = getSelfVisitorId();
  const claimedIds = Array.isArray(profile.claimedAdminPostIds) ? profile.claimedAdminPostIds : [];
  return getMergedAdminPosts().filter((post) =>
    shouldReceiveAdminPost(post, {
      selfVisitorId,
      selfUsername: profile.username,
      claimedPostIds: claimedIds,
    })
  );
}

function claimAdminPostReward(post) {
  if (!post || !post.postId) return;
  const claimedSet = new Set(Array.isArray(profile.claimedAdminPostIds) ? profile.claimedAdminPostIds : []);
  if (claimedSet.has(post.postId)) return;
  claimedSet.add(post.postId);
  profile = {
    ...profile,
    claimedAdminPostIds: Array.from(claimedSet).slice(-300),
  };
  if (post.itemType === 'coin') {
    const amount = Math.max(0, Math.round(Number(post.coinAmount) || 0));
    profile = {
      ...profile,
      coins: Math.max(0, Math.floor((Number(profile.coins) || 0) + amount)),
    };
    saveProfile(profile);
    renderHud();
    playSaveSound(profile.volume);
    setGiftFeedback(`📮 +${amount.toLocaleString()} コインを受け取りました！`, false);
  } else {
    const baseSpec = resolveBallSpec(getBaseBallId(post.ballId), BALL_CATALOG);
    if (!baseSpec) {
      saveProfile(profile);
      setGiftFeedback('ボール情報が見つかりませんでした。', true);
      refreshUnclaimedEndlessRewards();
      return;
    }
    const targetId = baseSpec.id;
    const ownedBalls = Array.isArray(profile.ownedBalls) ? [...profile.ownedBalls] : [];
    if (!ownedBalls.includes(targetId)) ownedBalls.push(targetId);
    const ballCounts = { ...(profile.ballCounts || {}) };
    ballCounts[targetId] = (ballCounts[targetId] || 0) + 1;
    const ballLevels = { ...(profile.ballLevels || {}) };
    if (!ballLevels[targetId] || ballLevels[targetId] < 1) ballLevels[targetId] = 1;
    profile = {
      ...profile,
      ownedBalls,
      ballCounts,
      ballLevels,
    };
    saveProfile(profile);
    renderHud();
    if (currentScreen === 'equip') renderEquipScreen();
    if (currentPartyRoom) syncCurrentPartyMemberProfile();
    playSaveSound(profile.volume);
    setGiftFeedback(`📮 「${baseSpec.name}」を受け取りました！`, false);
  }
  refreshUnclaimedEndlessRewards();
}

function renderAdminSentPostsEditor() {
  if (!giftAdminPostsSection || !giftAdminPostsList) return;
  const canManagePosts = Boolean(isAdminAuthenticated && isOperatorMode);
  if (!canManagePosts) {
    giftAdminPostsSection.classList.add('hidden');
    giftAdminPostsList.innerHTML = '';
    return;
  }
  const sentPosts = getMergedAdminPosts();
  if (sentPosts.length === 0) {
    giftAdminPostsSection.classList.add('hidden');
    giftAdminPostsList.innerHTML = '';
    return;
  }
  giftAdminPostsSection.classList.remove('hidden');
  giftAdminPostsList.innerHTML = '';

  sentPosts.slice(0, 20).forEach((post) => {
    const card = document.createElement('div');
    card.className = 'gift-post-edit-card';

    const title = document.createElement('div');
    title.className = 'gift-post-edit-title';
    const itemLabel =
      post.itemType === 'coin'
        ? `${Number(post.coinAmount || 0).toLocaleString()}コイン`
        : post.ballName || post.ballId;
    title.textContent = `宛先: ${post.selectorType === 'all' ? '全員' : post.targetName || post.targetVisitorId} ／ 内容: ${itemLabel}`;

    const row = document.createElement('div');
    row.className = 'gift-post-edit-row';

    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = POST_MESSAGE_MAX;
    input.className = 'gift-post-edit-input';
    input.placeholder = `メッセージ（最大${POST_MESSAGE_MAX}文字）`;
    input.value = post.message || '';

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'arcade-btn-sm btn-gold gift-post-save-btn';
    saveBtn.textContent = '変更';
    saveBtn.addEventListener('click', async () => {
      const nextMsg = sanitizePostMessage(input.value);
      if (String(input.value || '').trim().length > POST_MESSAGE_MAX) {
        playErrorSound(profile.volume);
        setGiftFeedback(`メッセージは${POST_MESSAGE_MAX}文字以内で入力してください。`, true);
        return;
      }
      saveBtn.disabled = true;
      let remoteSaved = true;
      let remoteErrMsg = '';
      const isOnlineNow = typeof navigator === 'undefined' || navigator.onLine !== false;
      if (isOnlineNow) {
        try {
          await updateAdminPostMessage(post.postId, nextMsg);
        } catch (err) {
          remoteSaved = false;
          remoteErrMsg = err instanceof Error ? err.message : 'サーバー同期失敗';
        }
      } else {
        remoteSaved = false;
        remoteErrMsg = 'オフライン';
      }
      localAdminPosts = localAdminPosts.map((p) =>
        p.postId === post.postId ? { ...p, message: nextMsg } : p
      );
      remoteAdminPosts = remoteAdminPosts.map((p) =>
        p.postId === post.postId ? { ...p, message: nextMsg } : p
      );
      saveLocalAdminPosts();
      saveBtn.disabled = false;
      if (remoteSaved) {
        playSaveSound(profile.volume);
        setGiftFeedback('ポストのメッセージを変更しました！', false);
      } else {
        playErrorSound(profile.volume);
        setGiftFeedback(`この端末のみ変更しました（他プレイヤー同期失敗: ${remoteErrMsg}）`, true);
      }
      refreshUnclaimedEndlessRewards();
    });

    row.appendChild(input);
    row.appendChild(saveBtn);
    card.appendChild(title);
    card.appendChild(row);
    giftAdminPostsList.appendChild(card);
  });
}

async function startAdminPostsSubscription() {
  if (typeof unsubscribeAdminPosts === 'function') return;
  unsubscribeAdminPosts = await subscribeAdminPosts(
    (posts) => {
      remoteAdminPosts = Array.isArray(posts) ? posts : [];
      refreshUnclaimedEndlessRewards();
    },
    (err) => {
      console.error('[adminPosts] subscription failed:', err);
    }
  );
}

function loadExecutedAdminCommandIds() {
  try {
    const raw = localStorage.getItem(EXECUTED_ADMIN_COMMANDS_STORAGE);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

const executedAdminCommandOrder = loadExecutedAdminCommandIds().slice(-200);
const executedAdminCommandIds = new Set(executedAdminCommandOrder);

function markAdminCommandExecuted(commandId) {
  if (!commandId || executedAdminCommandIds.has(commandId)) return;
  executedAdminCommandIds.add(commandId);
  executedAdminCommandOrder.push(commandId);
  while (executedAdminCommandOrder.length > 200) {
    const oldest = executedAdminCommandOrder.shift();
    if (oldest) executedAdminCommandIds.delete(oldest);
  }
  try {
    localStorage.setItem(EXECUTED_ADMIN_COMMANDS_STORAGE, JSON.stringify(executedAdminCommandOrder));
  } catch {
    // Ignore storage quota errors
  }
}

function populateAdminCommandManualBalls() {
  if (!adminCmdBallList) return;
  adminCmdBallList.innerHTML = '';
  for (const ball of Object.values(BALL_CATALOG)) {
    const chip = document.createElement('span');
    chip.className = 'admin-cmd-ball-chip';
    chip.textContent = ball.name;
    chip.title = `${ball.name} (${ball.id})`;
    adminCmdBallList.appendChild(chip);
  }
}

function setAdminCmdFeedback(message, isError = false) {
  if (!adminCmdFeedback) return;
  if (!message) {
    adminCmdFeedback.textContent = '';
    adminCmdFeedback.classList.add('hidden');
    adminCmdFeedback.classList.remove('survey-feedback-error');
    return;
  }
  adminCmdFeedback.textContent = message;
  adminCmdFeedback.classList.toggle('survey-feedback-error', Boolean(isError));
  adminCmdFeedback.classList.remove('hidden');
}

// Operator mode state initialized near STORAGE_KEY

const PLAYER_BAN_STORAGE_KEY = 'ball_typing_player_ban_until_ms';
const PLAYER_BAN_ISSUER_KEY = 'ball_typing_player_ban_issuer';
let playerBanCountdownInterval = null;

function getPlayerBanRemainingMs() {
  try {
    const raw = localStorage.getItem(PLAYER_BAN_STORAGE_KEY);
    if (!raw) return 0;
    const untilMs = Number(raw) || 0;
    const diff = untilMs - Date.now();
    return diff > 0 ? diff : 0;
  } catch {
    return 0;
  }
}

function formatBanRemainingTime(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  if (days > 0) {
    return `${days}日 ${hours}時間 ${minutes}分`;
  }
  if (hours > 0) {
    return `${hours}時間 ${minutes}分 ${seconds}秒`;
  }
  return `${String(minutes).padStart(2, '0')}分 ${String(seconds).padStart(2, '0')}秒`;
}

function showPlayerBanOverlay(untilMs, issuerName = '') {
  const modal = document.getElementById('player-ban-modal');
  const timerEl = document.getElementById('player-ban-timer');
  const issuerEl = document.getElementById('player-ban-issuer');
  if (!modal) return;

  let storedIssuer = '';
  try {
    storedIssuer = localStorage.getItem(PLAYER_BAN_ISSUER_KEY) || '';
  } catch {
    storedIssuer = '';
  }
  const resolvedIssuer = issuerName || storedIssuer || '管理者';
  if (issuerEl) {
    issuerEl.textContent = `管理者「${resolvedIssuer}」によりアクセスが一時的に制限されています。`;
  }

  modal.classList.remove('hidden');

  if (playerBanCountdownInterval) {
    clearInterval(playerBanCountdownInterval);
    playerBanCountdownInterval = null;
  }

  const updateTimer = () => {
    const diff = untilMs - Date.now();
    if (diff <= 0) {
      clearPlayerBan();
      return;
    }
    if (timerEl) {
      timerEl.textContent = `残り時間: ${formatBanRemainingTime(diff)}`;
    }
  };

  updateTimer();
  playerBanCountdownInterval = setInterval(updateTimer, 1000);
}

function hidePlayerBanOverlay() {
  const modal = document.getElementById('player-ban-modal');
  if (modal) {
    modal.classList.add('hidden');
  }
  if (playerBanCountdownInterval) {
    clearInterval(playerBanCountdownInterval);
    playerBanCountdownInterval = null;
  }
}

function applyPlayerBan(durationSec, issuerName = '') {
  const sec = Math.max(0, Math.round(Number(durationSec) || 0));
  if (sec <= 0) return;
  const untilMs = Date.now() + sec * 1000;
  try {
    localStorage.setItem(PLAYER_BAN_STORAGE_KEY, String(untilMs));
    localStorage.setItem(PLAYER_BAN_ISSUER_KEY, String(issuerName || '管理者'));
  } catch {}

  if (currentPartyRoom) {
    leaveCurrentPartyRoomIfJoined();
  }
  if (currentScreen === 'battle') {
    setScreen('home');
  }

  showPlayerBanOverlay(untilMs, issuerName);
}

function openPermBanIdb() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      const req = indexedDB.open(PERM_BAN_IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(PERM_BAN_IDB_STORE)) {
          db.createObjectStore(PERM_BAN_IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readPermBanFromIdb() {
  const db = await openPermBanIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(PERM_BAN_IDB_STORE, 'readonly');
      const store = tx.objectStore(PERM_BAN_IDB_STORE);
      const req = store.get(PERM_BAN_IDB_KEY);
      req.onsuccess = () => resolve(normalizePermanentBanRecord(req.result));
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writePermBanToIdb(record) {
  const db = await openPermBanIdb();
  if (!db) return;
  try {
    const tx = db.transaction(PERM_BAN_IDB_STORE, 'readwrite');
    tx.objectStore(PERM_BAN_IDB_STORE).put(record, PERM_BAN_IDB_KEY);
  } catch {
    // Ignore IDB errors
  }
}

function readPermBanSyncLock() {
  const sources = [];
  try {
    sources.push(localStorage.getItem(PERM_BAN_STORAGE_KEY));
    sources.push(localStorage.getItem(PERM_BAN_BACKUP_KEY));
  } catch {}
  try {
    sources.push(sessionStorage.getItem(PERM_BAN_STORAGE_KEY));
  } catch {}
  for (const raw of sources) {
    if (!raw) continue;
    try {
      const parsed = normalizePermanentBanRecord(JSON.parse(raw));
      if (parsed) return parsed;
    } catch {}
  }
  return null;
}

function writePermBanClientLocks(record) {
  const serialized = JSON.stringify(record);
  try {
    localStorage.setItem(PERM_BAN_STORAGE_KEY, serialized);
    localStorage.setItem(PERM_BAN_BACKUP_KEY, serialized);
  } catch {}
  try {
    sessionStorage.setItem(PERM_BAN_STORAGE_KEY, serialized);
  } catch {}
  writePermBanToIdb(record).catch(() => {});
}

function showPermanentBanOverlay(record) {
  const normalized = normalizePermanentBanRecord(record);
  if (!normalized) return;
  activePermanentBanRecord = normalized;
  writePermBanClientLocks(normalized);

  if (playerBanCountdownInterval) {
    clearInterval(playerBanCountdownInterval);
    playerBanCountdownInterval = null;
  }
  stopStoryMoviesTimer();
  stopUpdatesShowcaseTimer();
  if (currentPartyRoom) {
    leaveCurrentPartyRoomIfJoined();
  }
  if (currentScreen === 'battle') {
    setScreen('home');
  }

  const modal = document.getElementById('player-ban-modal');
  const dialog = modal?.querySelector('.ban-dialog');
  const titleEl = document.getElementById('player-ban-title');
  const issuerEl = document.getElementById('player-ban-issuer');
  const timerEl = document.getElementById('player-ban-timer');
  const detectedEl = document.getElementById('player-ban-detected');
  const noticeEl = document.getElementById('player-ban-notice');
  if (!modal) return;

  if (dialog) dialog.classList.add('is-permanent');
  if (titleEl) titleEl.textContent = '⛔ 永久アクセス制限（永久BAN）';
  if (issuerEl) issuerEl.textContent = normalized.reason;
  if (timerEl) timerEl.textContent = '解除不可 · 永久BAN（BANデータは厳重に保存済み）';
  if (detectedEl) {
    const names = (normalized.detectedBalls || []).map((id) => BALL_CATALOG[id]?.name || id);
    if (names.length > 0) {
      detectedEl.textContent = `検出された禁止ボール: ${names.join(' / ')}`;
      detectedEl.classList.remove('hidden');
    } else {
      detectedEl.classList.add('hidden');
    }
  }
  if (noticeEl) {
    noticeEl.textContent = 'この制限は管理者コマンド（/ban remove）やデータ消去では解除できません。';
  }

  const unlockPanel = document.getElementById('perm-ban-unlock-panel');
  const unlockFeedback = document.getElementById('perm-ban-unlock-feedback');
  if (unlockPanel) {
    const allowedInAiStudio = isGoogleAiStudioContext({
      hostname: window.location?.hostname || '',
      referrer: document.referrer || '',
      ancestorOrigins: window.location?.ancestorOrigins || [],
    });
    unlockPanel.classList.toggle('hidden', !allowedInAiStudio);
    if (unlockFeedback) {
      unlockFeedback.textContent = '';
      unlockFeedback.classList.add('hidden');
      unlockFeedback.classList.remove('is-success');
    }
  }

  modal.classList.remove('hidden');
}

async function clearPermBanFromIdb() {
  const db = await openPermBanIdb();
  if (!db) return;
  try {
    const tx = db.transaction(PERM_BAN_IDB_STORE, 'readwrite');
    tx.objectStore(PERM_BAN_IDB_STORE).delete(PERM_BAN_IDB_KEY);
  } catch {
    // Ignore IDB errors
  }
}

function clearPermBanClientLocks() {
  try {
    localStorage.removeItem(PERM_BAN_STORAGE_KEY);
    localStorage.removeItem(PERM_BAN_BACKUP_KEY);
  } catch {}
  try {
    sessionStorage.removeItem(PERM_BAN_STORAGE_KEY);
  } catch {}
  return clearPermBanFromIdb();
}

let permBanUnlockBusy = false;

function initPermBanUnlockHandlers() {
  const inputEl = document.getElementById('perm-ban-unlock-input');
  const btnEl = document.getElementById('perm-ban-unlock-btn');
  const feedbackEl = document.getElementById('perm-ban-unlock-feedback');
  if (!inputEl || !btnEl) return;

  const showUnlockMsg = (msg, isSuccess = false) => {
    if (!feedbackEl) return;
    feedbackEl.textContent = msg;
    feedbackEl.classList.toggle('is-success', isSuccess);
    feedbackEl.classList.remove('hidden');
  };

  const handleSubmit = async () => {
    if (permBanUnlockBusy) return;
    const allowedInAiStudio = isGoogleAiStudioContext({
      hostname: window.location?.hostname || '',
      referrer: document.referrer || '',
      ancestorOrigins: window.location?.ancestorOrigins || [],
    });
    if (!allowedInAiStudio) {
      showUnlockMsg('この解除コードはGoogle AI Studioでのみ利用できます。');
      return;
    }
    const code = String(inputEl.value || '').trim();
    if (!code) {
      showUnlockMsg('解除コードを入力してください。');
      return;
    }
    permBanUnlockBusy = true;
    btnEl.disabled = true;
    try {
      const res = await unlockPermanentBanInAiStudio({
        visitorId: getSelfVisitorId(),
        code,
      });
      if (!res.ok) {
        showUnlockMsg(res.error || '解除コードが正しくありません。');
        return;
      }

      activePermanentBanRecord = null;
      await clearPermBanClientLocks();

      if (typeof profile !== 'undefined' && profile) {
        const cleaned = stripForbiddenNewYearBallsFromProfile(profile);
        profile = cleaned.nextProfile;
        saveProfile(profile);
        if (typeof renderHud === 'function') renderHud();
        if (currentScreen === 'equip' && typeof renderEquipScreen === 'function') {
          renderEquipScreen();
        }
      }

      const modal = document.getElementById('player-ban-modal');
      const dialog = modal?.querySelector('.ban-dialog');
      const detectedEl = document.getElementById('player-ban-detected');
      const unlockPanel = document.getElementById('perm-ban-unlock-panel');
      if (dialog) dialog.classList.remove('is-permanent');
      if (detectedEl) detectedEl.classList.add('hidden');
      if (unlockPanel) unlockPanel.classList.add('hidden');
      inputEl.value = '';
      showUnlockMsg('解除しました！', true);
      hidePlayerBanOverlay();
      showAdminGrantToast('Google AI Studio解除コードで永久アクセス停止を解除しました。');
    } finally {
      permBanUnlockBusy = false;
      btnEl.disabled = false;
    }
  };

  btnEl.addEventListener('click', handleSubmit);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  });
}

initPermBanUnlockHandlers();

function triggerPermanentBanIfViolated(profileState) {
  if (activePermanentBanRecord) {
    showPermanentBanOverlay(activePermanentBanRecord);
    return true;
  }
  const check = shouldTriggerNewYearPermBan(profileState);
  if (!check.shouldBan) return false;

  const visitorId = getSelfVisitorId();
  const record = normalizePermanentBanRecord({
    visitorId,
    username: profileState?.username || 'プレイヤー',
    reason: check.reason,
    detectedBalls: check.detectedBalls,
    permanent: true,
    bannedAtMs: Date.now(),
  });
  if (!record) return false;

  showPermanentBanOverlay(record);
  if (!permBanEnforcementInFlight) {
    permBanEnforcementInFlight = true;
    recordPermanentBan(record)
      .catch(() => {})
      .finally(() => {
        permBanEnforcementInFlight = false;
      });
  }
  return true;
}

function clearPlayerBan(issuerName = '') {
  if (activePermanentBanRecord || readPermBanSyncLock()) {
    showPermanentBanOverlay(activePermanentBanRecord || readPermBanSyncLock());
    return;
  }
  try {
    localStorage.removeItem(PLAYER_BAN_STORAGE_KEY);
    localStorage.removeItem(PLAYER_BAN_ISSUER_KEY);
  } catch {}

  hidePlayerBanOverlay();
  showAdminGrantToast(
    issuerName
      ? `管理者（${issuerName}）によりBANが解除されました。`
      : 'BANが解除されました。'
  );
}

function checkInitialPlayerBan() {
  permBanReady = true;
  const localPerm = readPermBanSyncLock();
  if (localPerm) {
    showPermanentBanOverlay(localPerm);
    recordPermanentBan(localPerm).catch(() => {});
    return;
  }
  if (typeof profile !== 'undefined' && triggerPermanentBanIfViolated(profile)) {
    return;
  }
  readPermBanFromIdb()
    .then((idbBan) => {
      if (idbBan) {
        showPermanentBanOverlay(idbBan);
        recordPermanentBan(idbBan).catch(() => {});
      }
    })
    .catch(() => {});

  const vid = typeof getSelfVisitorId === 'function' ? getSelfVisitorId() : '';
  if (vid) {
    fetchPermanentBan(vid)
      .then((remoteBan) => {
        if (remoteBan) {
          showPermanentBanOverlay(remoteBan);
        }
      })
      .catch(() => {});
  }

  const remainingMs = getPlayerBanRemainingMs();
  if (remainingMs > 0) {
    const untilMs = Date.now() + remainingMs;
    let issuer = '管理者';
    try {
      issuer = localStorage.getItem(PLAYER_BAN_ISSUER_KEY) || '管理者';
    } catch {
      issuer = '管理者';
    }
    showPlayerBanOverlay(untilMs, issuer);
  } else {
    try {
      localStorage.removeItem(PLAYER_BAN_STORAGE_KEY);
      localStorage.removeItem(PLAYER_BAN_ISSUER_KEY);
    } catch {}
  }
}

function insertTextIntoAdminCmd(snippet, { replaceTrailingY = false } = {}) {
  if (!adminCmdScriptInput) return;
  const val = adminCmdScriptInput.value || '';
  const start = Number.isInteger(adminCmdScriptInput.selectionStart) ? adminCmdScriptInput.selectionStart : val.length;
  const end = Number.isInteger(adminCmdScriptInput.selectionEnd) ? adminCmdScriptInput.selectionEnd : val.length;

  let nextBefore = val.slice(0, start);
  const after = val.slice(end);
  if (replaceTrailingY) {
    nextBefore = nextBefore.replace(/[@＠][yｙ]$/i, '');
  }
  adminCmdScriptInput.value = `${nextBefore}${snippet}${after}`;
  const cursorPos = nextBefore.length + snippet.length;
  adminCmdScriptInput.focus();
  adminCmdScriptInput.setSelectionRange(cursorPos, cursorPos);
  updateAdminCmdScriptStatus();
}

function collectKnownExtraPlayerRecords() {
  const extras = [];
  if (Array.isArray(allEndlessScores)) {
    for (const e of allEndlessScores) {
      if (e && e.visitorId && e.username) {
        extras.push({
          visitorId: String(e.visitorId),
          username: String(e.username),
          activeNow: false,
          lastSeenAtMs: Number(e.updatedAtMs) || Number(e.createdAtMs) || 0,
        });
      }
    }
  }
  if (Array.isArray(marketListings)) {
    for (const m of marketListings) {
      if (m && m.sellerVisitorId && m.sellerName) {
        extras.push({
          visitorId: String(m.sellerVisitorId),
          username: String(m.sellerName),
          activeNow: false,
          lastSeenAtMs: Number(m.createdAtMs) || 0,
        });
      }
    }
  }
  const mergedPosts = getMergedAdminPosts();
  for (const p of mergedPosts) {
    if (p && p.targetVisitorId && p.targetVisitorId !== '*' && p.targetName) {
      extras.push({
        visitorId: String(p.targetVisitorId),
        username: String(p.targetName),
        activeNow: false,
        lastSeenAtMs: Number(p.createdAtMs) || 0,
      });
    }
    if (p && p.issuerVisitorId && p.issuerName) {
      extras.push({
        visitorId: String(p.issuerVisitorId),
        username: String(p.issuerName),
        activeNow: false,
        lastSeenAtMs: Number(p.createdAtMs) || 0,
      });
    }
  }
  return extras;
}

function renderAdminCmdPlayerPicker() {
  if (!adminCmdPlayerList) return;
  adminCmdPlayerList.innerHTML = '';

  const split = splitPresenceRecords(latestPresenceRecords, getSyncedNowMs(), getSelfVisitorId());
  const mergedMap = new Map();
  for (const r of [
    ...split.onlineUsers,
    ...split.todayLogins,
    ...(Array.isArray(latestPresenceRecords) ? latestPresenceRecords : []),
    ...(Array.isArray(tradeOnlinePlayers) ? tradeOnlinePlayers : []),
    ...collectKnownExtraPlayerRecords(),
  ]) {
    if (!r || !r.username) continue;
    if (!mergedMap.has(r.username)) {
      mergedMap.set(r.username, r);
    }
  }
  const players = Array.from(mergedMap.values());
  if (players.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'admin-cmd-picker-empty';
    empty.textContent = 'プレイヤー情報がまだ読み込まれていません。';
    adminCmdPlayerList.appendChild(empty);
    return;
  }

  players.forEach((p) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'admin-cmd-picker-chip';
    const statusDot = p.activeNow ? '🟢' : '⚪';
    chip.textContent = `${statusDot} ${p.username}${p.isSelf ? ' (自分)' : ''}`;
    chip.addEventListener('click', () => {
      playClickSound(profile.volume);
      const val = adminCmdScriptInput?.value || '';
      const pos = Number.isInteger(adminCmdScriptInput?.selectionStart)
        ? adminCmdScriptInput.selectionStart
        : val.length;
      const before = val.slice(0, pos);
      const replaceTrailingY = /[@＠][yｙ]$/i.test(before);
      const snippet = /\s/.test(p.username) ? `@y:"${p.username}"` : `@y:${p.username}`;
      insertTextIntoAdminCmd(snippet, { replaceTrailingY });
      if (adminCmdPlayerPicker) adminCmdPlayerPicker.classList.add('hidden');
    });
    adminCmdPlayerList.appendChild(chip);
  });
}

function renderAdminCmdEndlessPicker() {
  if (!adminCmdEndlessList) return;
  adminCmdEndlessList.innerHTML = '';
  const weekId = getJstSaturdayWeekKey(getSyncedNowMs());
  const weekEntries = (Array.isArray(allEndlessScores) ? allEndlessScores : []).filter(
    (e) => e && e.weekId === weekId && e.boardScope !== 'deleted_endless'
  );
  const top5 = rankEndlessLeaderboard(weekEntries, 5);
  if (top5.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'admin-cmd-picker-empty';
    empty.textContent = '今週のエンドレス1〜5位の記録はありません。';
    adminCmdEndlessList.appendChild(empty);
    return;
  }

  top5.forEach((entry) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'admin-cmd-picker-chip';
    chip.textContent = `#${entry.rank} ${entry.username} (Wave ${entry.bestWave}) 🗑`;
    chip.addEventListener('click', () => {
      playClickSound(profile.volume);
      const val = adminCmdScriptInput?.value || '';
      const prefix = val && !val.endsWith('\n') ? '\n' : '';
      const hasStart = /^\s*\/start\s+true/im.test(val);
      const cmdLine = `${hasStart ? '' : '/start true\n'}/endless ${entry.rank} remove`;
      insertTextIntoAdminCmd(`${prefix}${cmdLine}`);
      if (adminCmdEndlessPicker) adminCmdEndlessPicker.classList.add('hidden');
    });
    adminCmdEndlessList.appendChild(chip);
  });
}

function updateAdminCmdScriptStatus() {
  if (!adminCmdScriptInput || !adminCmdExecBtn || !adminCmdModeStatus) return;
  const state = inspectAdminScriptState(adminCmdScriptInput.value);
  if (state.hasOperatorTag) {
    isOperatorMode = true;
    try {
      sessionStorage.setItem(OPERATOR_SESSION_KEY, 'true');
    } catch {}
  } else if (state.latestTagState === 'remove') {
    isOperatorMode = false;
    try {
      sessionStorage.removeItem(OPERATOR_SESSION_KEY);
    } catch {}
    enforceNonOperatorCloneCleanup({ save: true, notify: true });
  }

  adminCmdExecBtn.classList.toggle('hidden', !state.isExecuteVisible);
  adminCmdModeStatus.classList.toggle('admin-cmd-status-active', state.isExecuteVisible && !isOperatorMode);
  adminCmdModeStatus.classList.toggle('admin-cmd-status-operator', isOperatorMode);
  adminCmdModeStatus.classList.toggle('admin-cmd-status-stopped', !state.isExecuteVisible && !isOperatorMode);

  if (isOperatorMode) {
    adminCmdModeStatus.textContent = state.isExecuteVisible
      ? '★ オペレーター権限 有効（実行可能）'
      : '★ オペレーター権限 有効（/start true が必要）';
  } else if (state.isExecuteVisible) {
    adminCmdModeStatus.textContent = 'コマンド有効（実行可能）';
  } else if (state.latestStartState === 'false') {
    adminCmdModeStatus.textContent = 'コマンド停止中（/start false）';
  } else {
    adminCmdModeStatus.textContent = 'コマンド停止中（/start true が必要）';
  }

  const opeGuide = document.getElementById('admin-cmd-operator-guide');
  if (opeGuide) {
    opeGuide.classList.toggle('hidden', !isOperatorMode);
  }
}

function openAdminCommandModal() {
  if (!isAdminAuthenticated) return;
  playOpenSound(profile.volume);
  adminCrownModal.classList.add('hidden');
  setAdminCmdFeedback('');
  updateAdminCmdScriptStatus();
  if (adminCmdPlayerPicker) adminCmdPlayerPicker.classList.add('hidden');
  if (adminCmdEndlessPicker) adminCmdEndlessPicker.classList.add('hidden');
  adminCommandModal.classList.remove('hidden');
  refreshPresenceFromServer().then(() => {
    renderAdminCmdPlayerPicker();
  });
  refreshEndlessLeaderboardFromServer().then(() => {
    renderAdminCmdEndlessPicker();
  });
  ensurePresenceSubscription().catch(() => {});
  adminCmdScriptInput.focus();
}

function closeAdminCommandModal() {
  if (!adminCommandModal || adminCommandModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  setAdminCmdFeedback('');
  adminCommandModal.classList.add('hidden');
  if (
    presenceModal.classList.contains('hidden') &&
    (!partyInviteModal || partyInviteModal.classList.contains('hidden'))
  ) {
    stopPresenceSubscription();
  }
}

function showAdminGrantToast(message) {
  if (!adminGrantToast || !message) return;
  if (adminGrantToastTimer) {
    clearTimeout(adminGrantToastTimer);
    adminGrantToastTimer = null;
  }
  adminGrantToast.textContent = message;
  adminGrantToast.classList.remove('hidden');
  adminGrantToastTimer = setTimeout(() => {
    adminGrantToast.classList.add('hidden');
    adminGrantToastTimer = null;
  }, 4200);
}

function showAdminTitleBanner(titleText, durationSec, issuerName = '') {
  if (!adminTitleBanner || !adminTitleBannerText || !titleText) return;
  if (adminTitleBannerTimer) {
    clearTimeout(adminTitleBannerTimer);
    adminTitleBannerTimer = null;
  }
  const parsedSec = Number(durationSec);
  const clampedSec = Number.isFinite(parsedSec)
    ? Math.max(TITLE_DURATION_MIN_SEC, Math.min(TITLE_DURATION_MAX_SEC, Math.round(parsedSec)))
    : TITLE_DURATION_DEFAULT_SEC;

  adminTitleBannerText.textContent = titleText;
  if (adminTitleBannerMeta) {
    adminTitleBannerMeta.textContent = issuerName
      ? `${issuerName} からのメッセージ（${clampedSec}秒間表示）`
      : `${clampedSec}秒間表示`;
  }
  adminTitleBanner.classList.remove('hidden');
  adminTitleBanner.style.animation = 'none';
  void adminTitleBanner.offsetWidth;
  adminTitleBanner.style.animation = '';

  adminTitleBannerTimer = setTimeout(() => {
    adminTitleBanner.classList.add('hidden');
    adminTitleBannerTimer = null;
  }, clampedSec * 1000);
}

function grantBallToLocalPlayer(ballId, ballName, issuerName = '') {
  const ballSpec = resolveBallSpec(getBaseBallId(ballId), BALL_CATALOG);
  if (!ballSpec) return;
  const cloneId = toClonedBallId(ballSpec.id);
  if (!profile.ownedBalls.includes(cloneId)) {
    profile.ownedBalls = [...profile.ownedBalls, cloneId];
  }
  profile.ballCounts = {
    ...profile.ballCounts,
    [cloneId]: (profile.ballCounts[cloneId] || 0) + 1,
  };
  if (!profile.ballLevels || typeof profile.ballLevels !== 'object') {
    profile.ballLevels = {};
  }
  if (!profile.ballLevels[cloneId] || profile.ballLevels[cloneId] < 1) {
    profile.ballLevels[cloneId] = 1;
  }
  saveProfile(profile);
  if (currentScreen === 'equip') {
    renderEquipScreen();
  }
  if (currentPartyRoom) {
    syncCurrentPartyMemberProfile();
  }
  playSaveSound(profile.volume);
  const label = ballName || ballSpec.name;
  showAdminGrantToast(
    issuerName
      ? `管理者（${issuerName}）のコマンドで「${label}（複製）」を獲得しました！`
      : `「${label}（複製）」を獲得しました！`
  );
}

function removeClonedBallFromLocalPlayer(ballId, ballName, issuerName = '') {
  const ballSpec = resolveBallSpec(getBaseBallId(ballId), BALL_CATALOG);
  if (!ballSpec) return;
  const cloneId = toClonedBallId(ballSpec.id);
  let changed = false;

  if (profile.ownedBalls && profile.ownedBalls.includes(cloneId)) {
    profile.ownedBalls = profile.ownedBalls.filter((id) => id !== cloneId);
    changed = true;
  }
  if (profile.equippedBalls && profile.equippedBalls.includes(cloneId)) {
    profile.equippedBalls = profile.equippedBalls.filter((id) => id !== cloneId);
    if (profile.equippedBalls.length === 0) {
      const fallbackId = profile.ownedBalls[0] || 'sponge_ball';
      profile.equippedBalls = [fallbackId];
    }
    changed = true;
  }
  if (profile.ballCounts && profile.ballCounts[cloneId] !== undefined) {
    delete profile.ballCounts[cloneId];
    changed = true;
  }
  if (profile.ballLevels && profile.ballLevels[cloneId] !== undefined) {
    delete profile.ballLevels[cloneId];
    changed = true;
  }

  if (changed) {
    saveProfile(profile);
    if (currentScreen === 'equip') {
      renderEquipScreen();
    }
    if (currentPartyRoom) {
      syncCurrentPartyMemberProfile();
    }
    const label = ballName || ballSpec.name;
    showAdminGrantToast(
      issuerName
        ? `管理者（${issuerName}）のコマンドで「${label}（複製）」が削除されました。`
        : `「${label}（複製）」が削除されました。`
    );
  }
}

let inventorySyncTimer = null;
let lastSyncedInventoryHash = '';

function schedulePlayerInventorySync(targetProfile = profile, delayMs = 2000) {
  if (!targetProfile || typeof targetProfile !== 'object') return;
  if (inventorySyncTimer) {
    clearTimeout(inventorySyncTimer);
  }
  inventorySyncTimer = setTimeout(() => {
    inventorySyncTimer = null;
    const isBrowserOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (!isBrowserOnline) return;
    const visitorId = getSelfVisitorId();
    if (!visitorId) return;
    const { ballsJson, totalBalls } = serializeCompactInventory(targetProfile);
    const username = String(targetProfile.username || 'プレイヤー').trim().slice(0, 20) || 'プレイヤー';
    const nextHash = `${visitorId}|${username}|${ballsJson}`;
    if (nextHash === lastSyncedInventoryHash) return;
    lastSyncedInventoryHash = nextHash;
    syncPlayerInventory({ visitorId, username, ballsJson, totalBalls }).catch(() => {
      lastSyncedInventoryHash = '';
    });
  }, Math.max(0, Number(delayMs) || 0));
}

function removeBallCountFromLocalPlayer(ballId, ballName, removeCount, issuerName = '') {
  const cleanId = String(ballId || '').trim();
  const countToRemove = Math.max(1, Math.min(9999, Math.floor(Number(removeCount) || 1)));
  if (!cleanId) return;
  if (!profile.ownedBalls || !profile.ownedBalls.includes(cleanId)) return;

  const currentCount = Math.max(1, Math.floor(Number(profile.ballCounts?.[cleanId]) || 1));
  const actualRemoved = Math.min(currentCount, countToRemove);
  const nextCount = currentCount - actualRemoved;

  if (nextCount <= 0) {
    profile.ownedBalls = profile.ownedBalls.filter((id) => id !== cleanId);
    if (profile.ballCounts) delete profile.ballCounts[cleanId];
    if (profile.ballLevels) delete profile.ballLevels[cleanId];
    if (profile.mutatedBallCounts) delete profile.mutatedBallCounts[cleanId];
    if (profile.equippedBalls && profile.equippedBalls.includes(cleanId)) {
      profile.equippedBalls = profile.equippedBalls.filter((id) => id !== cleanId);
      if (profile.equippedBalls.length === 0) {
        profile.equippedBalls = [profile.ownedBalls[0] || DEFAULT_BALL_ID];
      }
    }
    if (!profile.ownedBalls || profile.ownedBalls.length === 0) {
      profile.ownedBalls = [DEFAULT_BALL_ID];
      profile.ballCounts = { [DEFAULT_BALL_ID]: 1 };
      profile.ballLevels = { [DEFAULT_BALL_ID]: 1 };
      profile.equippedBalls = [DEFAULT_BALL_ID];
    }
  } else {
    profile.ballCounts = {
      ...profile.ballCounts,
      [cleanId]: nextCount,
    };
    if (profile.mutatedBallCounts && profile.mutatedBallCounts[cleanId] > nextCount) {
      profile.mutatedBallCounts = {
        ...profile.mutatedBallCounts,
        [cleanId]: nextCount,
      };
    }
  }

  saveProfile(profile);
  schedulePlayerInventorySync(profile, 300);
  if (currentScreen === 'equip') {
    renderEquipScreen();
  }
  if (currentPartyRoom) {
    syncCurrentPartyMemberProfile();
  }
  const spec = resolveBallSpec(cleanId, BALL_CATALOG);
  const label = ballName || spec?.name || cleanId;
  showAdminGrantToast(
    issuerName
      ? `管理者（${issuerName}）により「${label}」が ${actualRemoved}個 削除されました。`
      : `「${label}」を ${actualRemoved}個 削除しました。`
  );
}

let adminRemovePlayers = [];
let adminRemoveDirectoryTradeProfiles = [];
let adminRemoveSelectedPlayer = null;
let adminRemoveSelectedBall = null;
let adminRemoveSearchQuery = '';
let unsubscribeAdminRemoveInventories = null;
let isAdminRemoveDeleting = false;

function setAdminRemoveFeedback(msg, isError = false) {
  if (!adminRemoveListFeedback) return;
  if (!msg) {
    adminRemoveListFeedback.textContent = '';
    adminRemoveListFeedback.classList.add('hidden');
    adminRemoveListFeedback.classList.remove('is-error', 'is-success');
    return;
  }
  adminRemoveListFeedback.textContent = msg;
  adminRemoveListFeedback.classList.remove('hidden');
  adminRemoveListFeedback.classList.toggle('is-error', Boolean(isError));
  adminRemoveListFeedback.classList.toggle('is-success', !isError);
}

function populateAdminRemoveManualBallSelect() {
  if (!adminRemoveManualBallSelect) return;
  const sortedCatalog = Object.values(BALL_CATALOG)
    .filter((b) => b && b.id && b.name)
    .sort((a, b) => {
      const tierA = RARITY_STYLES[a.rarity || 'common']?.tier ?? 0;
      const tierB = RARITY_STYLES[b.rarity || 'common']?.tier ?? 0;
      if (tierA !== tierB) return tierB - tierA;
      return String(a.name).localeCompare(String(b.name), 'ja');
    });
  adminRemoveManualBallSelect.innerHTML = '';
  for (const ball of sortedCatalog) {
    const rLabel = RARITY_STYLES[ball.rarity || 'common']?.label || ball.rarity || '';
    const opt = document.createElement('option');
    opt.value = ball.id;
    opt.textContent = `[${rLabel}] ${ball.name}`;
    adminRemoveManualBallSelect.appendChild(opt);
  }
}

function buildMergedAdminRemovePlayers() {
  const selfVisitorId = getSelfVisitorId();
  const byId = new Map();

  const upsertPlayer = (raw, sourceTag) => {
    const vid = String(raw?.visitorId || '').trim();
    if (!vid) return;
    const prev = byId.get(vid);
    const nextName = String(raw?.username || '').trim().slice(0, 20) || prev?.username || 'プレイヤー';
    const nextUpdated = Math.max(Number(prev?.updatedAtMs) || 0, Number(raw?.updatedAtMs || raw?.lastSeenAtMs) || 0);
    const hasIncomingInv = sourceTag === 'inventory' && Array.isArray(raw?.balls);
    const keepOnline = Boolean(prev?.isOnline || raw?.activeNow || raw?.isOnline);

    if (!prev) {
      byId.set(vid, {
        visitorId: vid,
        username: nextName,
        balls: hasIncomingInv ? raw.balls : [],
        totalBalls: hasIncomingInv ? Math.max(0, Number(raw.totalBalls) || 0) : 0,
        inventorySynced: hasIncomingInv,
        isOnline: keepOnline,
        updatedAtMs: nextUpdated,
      });
      return;
    }

    const useIncomingName =
      Boolean(raw?.username && String(raw.username).trim()) &&
      (hasIncomingInv || (Number(raw?.updatedAtMs || raw?.lastSeenAtMs) || 0) >= (prev.updatedAtMs || 0));
    byId.set(vid, {
      ...prev,
      username: useIncomingName ? nextName : prev.username,
      balls: hasIncomingInv ? raw.balls : prev.balls,
      totalBalls: hasIncomingInv ? Math.max(0, Number(raw.totalBalls) || 0) : prev.totalBalls,
      inventorySynced: Boolean(prev.inventorySynced || hasIncomingInv),
      isOnline: keepOnline,
      updatedAtMs: nextUpdated,
    });
  };

  // 1. Synced inventories (authoritative ball lists)
  for (const p of adminRemovePlayers) {
    upsertPlayer(p, 'inventory');
  }
  // 2. Presence records (all online & recently active players)
  for (const rec of latestPresenceRecords || []) {
    upsertPlayer(rec, 'presence');
  }
  // 3. Trade directory (online + offline players who opened Trade Plaza)
  for (const tp of adminRemoveDirectoryTradeProfiles || []) {
    upsertPlayer(tp, 'trade');
  }
  for (const tp of tradeOnlinePlayers || []) {
    upsertPlayer({ ...tp, isOnline: true }, 'trade');
  }
  // 4. Endless leaderboard players
  for (const es of allEndlessScores || []) {
    upsertPlayer(es, 'endless');
  }
  // 5. Extra known players (parties, etc.)
  if (typeof collectKnownExtraPlayerRecords === 'function') {
    for (const ep of collectKnownExtraPlayerRecords() || []) {
      upsertPlayer(ep, 'extra');
    }
  }
  // 6. Self latest local snapshot
  if (selfVisitorId) {
    const { ballsJson, totalBalls } = serializeCompactInventory(profile);
    let parsedSelf = [];
    try {
      parsedSelf = JSON.parse(ballsJson).map((item) => ({
        id: item.id,
        count: item.c,
        level: item.l,
        mutatedCount: item.m || 0,
      }));
    } catch {}
    byId.set(selfVisitorId, {
      visitorId: selfVisitorId,
      username: profile.username || 'プレイヤー',
      balls: parsedSelf,
      totalBalls,
      inventorySynced: true,
      isOnline: true,
      updatedAtMs: Date.now(),
    });
  }

  return Array.from(byId.values()).sort((a, b) => {
    if (a.visitorId === selfVisitorId && b.visitorId !== selfVisitorId) return -1;
    if (b.visitorId === selfVisitorId && a.visitorId !== selfVisitorId) return 1;
    if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1;
    if (a.inventorySynced !== b.inventorySynced) return a.inventorySynced ? -1 : 1;
    return (b.updatedAtMs || 0) - (a.updatedAtMs || 0);
  });
}

function renderAdminRemovePlayersList() {
  if (!adminRemovePlayersList) return;
  const selfVisitorId = getSelfVisitorId();
  const q = adminRemoveSearchQuery.trim().toLowerCase();
  const merged = buildMergedAdminRemovePlayers();
  const list = merged.filter((p) => !q || String(p.username || '').toLowerCase().includes(q));

  adminRemovePlayersList.innerHTML = '';
  if (list.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'ball-empty-msg';
    empty.textContent = 'プレイヤーが見つかりませんでした。';
    adminRemovePlayersList.appendChild(empty);
    return;
  }

  list.forEach((player) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'admin-remove-player-row';
    const selfLabel = player.visitorId === selfVisitorId ? '（あなた）' : '';
    const onlineDot = player.isOnline ? '🟢 ' : '';
    const nameSpan = document.createElement('span');
    nameSpan.className = 'admin-remove-player-name';
    nameSpan.textContent = `${onlineDot}${player.username}${selfLabel}`;
    const metaSpan = document.createElement('span');
    metaSpan.className = 'admin-remove-player-meta';
    if (player.inventorySynced) {
      const typesCount = Array.isArray(player.balls) ? player.balls.length : 0;
      metaSpan.textContent = `${typesCount}種類 / 合計 ${player.totalBalls}個 ▶`;
    } else {
      metaSpan.textContent = player.isOnline ? 'オンライン・未同期（直接指定可）▶' : '未同期（直接指定可）▶';
    }
    row.appendChild(nameSpan);
    row.appendChild(metaSpan);
    row.addEventListener('click', () => {
      playClickSound(profile.volume);
      adminRemoveSelectedPlayer = player;
      adminRemoveSelectedBall = null;
      renderAdminRemoveBallsView();
    });
    adminRemovePlayersList.appendChild(row);
  });
}

function renderAdminRemoveConfirmPanel() {
  if (!adminRemoveConfirmPanel) return;
  if (!adminRemoveSelectedBall || !adminRemoveSelectedPlayer) {
    adminRemoveConfirmPanel.classList.add('hidden');
    return;
  }
  const spec = resolveBallSpec(adminRemoveSelectedBall.id, BALL_CATALOG);
  const label = spec ? `${spec.name}${spec.isCloned ? '（複製）' : ''}` : adminRemoveSelectedBall.id;
  const isManual = Boolean(adminRemoveSelectedBall.isManual);
  if (adminRemoveSelectedName) {
    adminRemoveSelectedName.textContent = isManual
      ? `${label}（直接指定）`
      : `${label} Lv.${adminRemoveSelectedBall.level}`;
  }
  if (adminRemoveSelectedOwned) {
    adminRemoveSelectedOwned.textContent = isManual
      ? '最大 9999個 まで指定可'
      : `所持数: ×${adminRemoveSelectedBall.count}`;
  }
  if (adminRemoveCountInput) {
    adminRemoveCountInput.max = String(isManual ? 9999 : adminRemoveSelectedBall.count);
    const cur = Math.max(
      1,
      Math.min(isManual ? 9999 : adminRemoveSelectedBall.count, Math.floor(Number(adminRemoveCountInput.value) || 1))
    );
    adminRemoveCountInput.value = String(cur);
  }
  adminRemoveConfirmPanel.classList.remove('hidden');
}

function renderAdminRemoveBallsView() {
  if (!adminRemovePlayersView || !adminRemoveBallsView || !adminRemoveBallsGrid) return;
  if (!adminRemoveSelectedPlayer) {
    adminRemovePlayersView.classList.remove('hidden');
    adminRemoveBallsView.classList.add('hidden');
    return;
  }
  adminRemovePlayersView.classList.add('hidden');
  adminRemoveBallsView.classList.remove('hidden');
  if (adminRemoveTargetName) {
    adminRemoveTargetName.textContent = adminRemoveSelectedPlayer.username;
  }
  const isSynced = adminRemoveSelectedPlayer.inventorySynced !== false;
  if (adminRemoveTargetSummary) {
    adminRemoveTargetSummary.textContent = isSynced
      ? `${adminRemoveSelectedPlayer.balls.length}種類 / 合計 ${adminRemoveSelectedPlayer.totalBalls}個`
      : '所持ボールデータ未同期（ボールを直接指定して削除可能）';
  }
  if (adminRemoveUnsyncedPanel) {
    adminRemoveUnsyncedPanel.classList.toggle('hidden', isSynced);
    if (!isSynced && adminRemoveManualBallSelect && adminRemoveManualBallSelect.options.length === 0) {
      populateAdminRemoveManualBallSelect();
    }
  }

  const sortedBalls = [...(adminRemoveSelectedPlayer.balls || [])].sort((a, b) => {
    const specA = resolveBallSpec(a.id, BALL_CATALOG);
    const specB = resolveBallSpec(b.id, BALL_CATALOG);
    const tierA = RARITY_STYLES[specA?.rarity || 'common']?.tier ?? 0;
    const tierB = RARITY_STYLES[specB?.rarity || 'common']?.tier ?? 0;
    if (tierA !== tierB) return tierB - tierA;
    const nameCmp = String(specA?.name || a.id).localeCompare(String(specB?.name || b.id), 'ja');
    if (nameCmp !== 0) return nameCmp;
    return (specA?.isCloned ? 1 : 0) - (specB?.isCloned ? 1 : 0);
  });

  adminRemoveBallsGrid.innerHTML = '';
  if (!isSynced) {
    adminRemoveBallsGrid.classList.add('hidden');
  } else {
    adminRemoveBallsGrid.classList.remove('hidden');
    if (sortedBalls.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'ball-empty-msg';
      empty.textContent = 'このプレイヤーはボールを所持していません。';
      adminRemoveBallsGrid.appendChild(empty);
    } else {
      sortedBalls.forEach((entry) => {
        const spec = resolveBallSpec(entry.id, BALL_CATALOG);
        if (!spec) return;
        const displayBall = {
          ...spec,
          level: entry.level,
          ramoMutated: entry.mutatedCount > 0,
        };
        const btn = document.createElement('button');
        const card = createBallCardHTML(displayBall, `${spec.name} ×${entry.count}`, {
          isCloned: Boolean(spec.isCloned || isClonedBallId(entry.id)),
          ramoMutated: entry.mutatedCount > 0,
        });
        btn.type = 'button';
        const isSelected = adminRemoveSelectedBall && adminRemoveSelectedBall.id === entry.id && !adminRemoveSelectedBall.isManual;
        btn.className = `ball-card ${getBallCardRarityClass(spec.rarity)} ${entry.mutatedCount > 0 ? 'ramo-mutated-card' : ''} ${isSelected ? 'ball-card-equipped-highlight' : ''}`.trim();
        btn.style.background = card.bg;
        btn.innerHTML = card.html;
        btn.addEventListener('click', () => {
          playClickSound(profile.volume);
          adminRemoveSelectedBall = entry;
          if (adminRemoveCountInput) adminRemoveCountInput.value = '1';
          renderAdminRemoveBallsView();
        });
        adminRemoveBallsGrid.appendChild(btn);
      });
    }
  }
  renderAdminRemoveConfirmPanel();
}

async function refreshAdminRemoveInventories() {
  const [invRes, presRes, tradeRes] = await Promise.allSettled([
    fetchAllPlayerInventories(),
    fetchPresenceSnapshot(),
    fetchAllTradeDirectoryPlayers(),
    refreshEndlessLeaderboardFromServer().catch(() => {}),
  ]);
  if (invRes.status === 'fulfilled' && invRes.value?.ok && Array.isArray(invRes.value.players)) {
    adminRemovePlayers = invRes.value.players;
  }
  if (presRes.status === 'fulfilled' && presRes.value && Array.isArray(presRes.value.records)) {
    applyPresenceSnapshotRecords(presRes.value.records);
  }
  if (tradeRes.status === 'fulfilled' && tradeRes.value?.ok && Array.isArray(tradeRes.value.players)) {
    adminRemoveDirectoryTradeProfiles = tradeRes.value.players;
  }
  const merged = buildMergedAdminRemovePlayers();
  if (adminRemoveSelectedPlayer) {
    const updated = merged.find((p) => p.visitorId === adminRemoveSelectedPlayer.visitorId);
    if (updated) {
      adminRemoveSelectedPlayer = updated;
      if (adminRemoveSelectedBall && !adminRemoveSelectedBall.isManual) {
        adminRemoveSelectedBall = updated.balls.find((b) => b.id === adminRemoveSelectedBall.id) || null;
      }
    }
  }
  renderAdminRemovePlayersList();
  if (adminRemoveSelectedPlayer) renderAdminRemoveBallsView();
}

function openAdminRemoveListModal() {
  if (!adminRemoveListModal || !isAdminAuthenticated) return;
  playOpenSound(profile.volume);
  adminRemoveSelectedPlayer = null;
  adminRemoveSelectedBall = null;
  adminRemoveSearchQuery = '';
  if (adminRemovePlayerSearch) adminRemovePlayerSearch.value = '';
  populateAdminRemoveManualBallSelect();
  setAdminRemoveFeedback('');
  renderAdminRemovePlayersList();
  renderAdminRemoveBallsView();
  adminRemoveListModal.classList.remove('hidden');
  refreshAdminRemoveInventories().catch(() => {});
  if (!unsubscribeAdminRemoveInventories) {
    subscribePlayerInventories((players) => {
      adminRemovePlayers = players;
      if (adminRemoveSelectedPlayer && adminRemoveSelectedPlayer.visitorId !== getSelfVisitorId()) {
        const merged = buildMergedAdminRemovePlayers();
        const updated = merged.find((p) => p.visitorId === adminRemoveSelectedPlayer.visitorId);
        if (updated) adminRemoveSelectedPlayer = updated;
      }
      if (adminRemoveListModal && !adminRemoveListModal.classList.contains('hidden')) {
        renderAdminRemovePlayersList();
        if (adminRemoveSelectedPlayer) renderAdminRemoveBallsView();
      }
    }).then((unsub) => {
      unsubscribeAdminRemoveInventories = unsub;
    }).catch(() => {});
  }
}

function closeAdminRemoveListModal() {
  if (!adminRemoveListModal || adminRemoveListModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  adminRemoveListModal.classList.add('hidden');
  if (typeof unsubscribeAdminRemoveInventories === 'function') {
    unsubscribeAdminRemoveInventories();
    unsubscribeAdminRemoveInventories = null;
  }
}

async function handleExecuteAdminRemoveListDelete() {
  if (!isAdminAuthenticated || !adminRemoveSelectedPlayer || !adminRemoveSelectedBall || isAdminRemoveDeleting) return;
  const isManual = Boolean(adminRemoveSelectedBall.isManual);
  const maxOwned = isManual ? 9999 : Math.max(1, adminRemoveSelectedBall.count);
  const count = Math.max(1, Math.min(maxOwned, Math.floor(Number(adminRemoveCountInput?.value) || 1)));
  const target = adminRemoveSelectedPlayer;
  const ballEntry = adminRemoveSelectedBall;
  const spec = resolveBallSpec(ballEntry.id, BALL_CATALOG);
  const ballName = spec ? spec.name : ballEntry.id;
  const selfVisitorId = getSelfVisitorId();

  isAdminRemoveDeleting = true;
  if (adminRemoveExecBtn) adminRemoveExecBtn.disabled = true;
  setAdminRemoveFeedback('削除コマンドを送信中...', false);

  try {
    if (target.visitorId === selfVisitorId) {
      removeBallCountFromLocalPlayer(ballEntry.id, ballName, count, profile.username);
      const { ballsJson, totalBalls } = serializeCompactInventory(profile);
      let parsedSelf = [];
      try {
        parsedSelf = JSON.parse(ballsJson).map((item) => ({
          id: item.id,
          count: item.c,
          level: item.l,
          mutatedCount: item.m || 0,
        }));
      } catch {}
      adminRemoveSelectedPlayer = {
        ...target,
        balls: parsedSelf,
        totalBalls,
        inventorySynced: true,
      };
      adminRemoveSelectedBall = parsedSelf.find((b) => b.id === ballEntry.id) || null;
    } else {
      const ensuredActorId = await ensureAdminFirestoreRecord(profile.username);
      const commandId = generateClientAdminCommandId();
      const docDraft = buildAdminCommandDoc({
        commandId,
        type: 'remove',
        selectorType: 'player',
        targetVisitorId: target.visitorId,
        targetName: target.username,
        ballId: ballEntry.id,
        ballName,
        titleText: '',
        durationSec: count,
        issuerVisitorId: ensuredActorId || selfVisitorId,
        issuerName: profile.username,
      });
      await submitAdminCommandDocs([docDraft]);
      if (!isManual) {
        const nextBalls = target.balls
          .map((b) =>
            b.id === ballEntry.id
              ? { ...b, count: b.count - count, mutatedCount: Math.min(b.mutatedCount || 0, b.count - count) }
              : b
          )
          .filter((b) => b.count > 0);
        adminRemoveSelectedPlayer = {
          ...target,
          balls: nextBalls,
          totalBalls: nextBalls.reduce((sum, b) => sum + b.count, 0),
        };
        adminRemoveSelectedBall = nextBalls.find((b) => b.id === ballEntry.id) || null;
      }
    }
    playSaveSound(profile.volume);
    setAdminRemoveFeedback(`「${target.username}」の「${ballName}」を ${count}個 削除しました。`, false);
    renderAdminRemovePlayersList();
    renderAdminRemoveBallsView();
  } catch (err) {
    playErrorSound(profile.volume);
    setAdminRemoveFeedback(err instanceof Error ? err.message : '削除に失敗しました。', true);
  } finally {
    isAdminRemoveDeleting = false;
    if (adminRemoveExecBtn) adminRemoveExecBtn.disabled = false;
  }
}

if (adminRemoveListXBtn) adminRemoveListXBtn.addEventListener('click', closeAdminRemoveListModal);
if (adminRemoveListModal) {
  adminRemoveListModal.addEventListener('click', (e) => {
    if (e.target === adminRemoveListModal) closeAdminRemoveListModal();
  });
}
if (adminRemovePlayerSearch) {
  adminRemovePlayerSearch.addEventListener('input', (e) => {
    adminRemoveSearchQuery = String(e.target.value || '');
    renderAdminRemovePlayersList();
  });
}
if (adminRemoveRefreshBtn) {
  adminRemoveRefreshBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    refreshAdminRemoveInventories().catch(() => {});
  });
}
if (adminRemoveBackBtn) {
  adminRemoveBackBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    adminRemoveSelectedPlayer = null;
    adminRemoveSelectedBall = null;
    renderAdminRemoveBallsView();
  });
}
if (adminRemoveManualPickBtn) {
  adminRemoveManualPickBtn.addEventListener('click', () => {
    if (!adminRemoveManualBallSelect || !adminRemoveSelectedPlayer) return;
    const pickedId = String(adminRemoveManualBallSelect.value || '').trim();
    if (!pickedId) return;
    playClickSound(profile.volume);
    adminRemoveSelectedBall = { id: pickedId, count: 9999, level: 1, mutatedCount: 0, isManual: true };
    if (adminRemoveCountInput) adminRemoveCountInput.value = '1';
    renderAdminRemoveConfirmPanel();
  });
}
if (adminRemoveDecBtn) {
  adminRemoveDecBtn.addEventListener('click', () => {
    if (!adminRemoveCountInput) return;
    const cur = Math.floor(Number(adminRemoveCountInput.value) || 1);
    adminRemoveCountInput.value = String(Math.max(1, cur - 1));
  });
}
if (adminRemoveIncBtn) {
  adminRemoveIncBtn.addEventListener('click', () => {
    if (!adminRemoveCountInput || !adminRemoveSelectedBall) return;
    const cur = Math.floor(Number(adminRemoveCountInput.value) || 1);
    const maxVal = adminRemoveSelectedBall.isManual ? 9999 : adminRemoveSelectedBall.count;
    adminRemoveCountInput.value = String(Math.min(maxVal, cur + 1));
  });
}
if (adminRemoveAllBtn) {
  adminRemoveAllBtn.addEventListener('click', () => {
    if (!adminRemoveCountInput || !adminRemoveSelectedBall) return;
    adminRemoveCountInput.value = String(adminRemoveSelectedBall.isManual ? 9999 : adminRemoveSelectedBall.count);
  });
}
if (adminRemoveCancelBtn) {
  adminRemoveCancelBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    adminRemoveSelectedBall = null;
    renderAdminRemoveBallsView();
  });
}
if (adminRemoveExecBtn) {
  adminRemoveExecBtn.addEventListener('click', handleExecuteAdminRemoveListDelete);
}

function grantCoinsToLocalPlayer(amount, issuerName = '') {
  const coinsToAdd = Math.max(0, Math.floor(Number(amount) || 0));
  if (coinsToAdd <= 0) return;
  profile.coins = Math.max(0, (Number(profile.coins) || 0) + coinsToAdd);
  saveProfile(profile);
  renderHud();
  if (currentScreen === 'shop') {
    renderShopScreen();
  }
  playSaveSound(profile.volume);
  showAdminGrantToast(
    issuerName
      ? `管理者（${issuerName}）から ${coinsToAdd.toLocaleString()} コインが付与されました！`
      : `${coinsToAdd.toLocaleString()} コインが付与されました！`
  );
}

let adminLinkTimer = null;

function showAdminLinkViewer(linkContent, linkSize, linkVisible, durationSec, issuerName = '') {
  if (!adminLinkOverlay || !adminLinkCard || !adminLinkBody) return;
  if (!linkVisible) {
    closeAdminLinkViewer();
    return;
  }

  if (adminLinkTimer) {
    clearTimeout(adminLinkTimer);
    adminLinkTimer = null;
  }

  adminLinkCard.className = `admin-link-card size-${linkSize || 'max'}`;
  if (adminLinkTitle) {
    adminLinkTitle.textContent = issuerName ? `管理者（${issuerName}）のリンク` : '管理者リンク';
  }

  adminLinkBody.innerHTML = '';
  const cleanContent = String(linkContent || '').trim();

  if (/^https?:\/\//i.test(cleanContent)) {
    const iframe = document.createElement('iframe');
    iframe.src = cleanContent;
    iframe.sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups';
    adminLinkBody.appendChild(iframe);
  } else {
    const lower = cleanContent.toLowerCase();
    if (lower === 'youtube' || lower.includes('youtube')) {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube.com/embed?autoplay=1';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      adminLinkBody.appendChild(iframe);
    } else {
      const div = document.createElement('div');
      div.className = 'admin-link-content-text';
      div.textContent = cleanContent;
      adminLinkBody.appendChild(div);
    }
  }

  adminLinkOverlay.classList.remove('hidden');
  playOpenSound(profile.volume);

  const dur = Number(durationSec) || 0;
  if (dur > 0) {
    adminLinkTimer = setTimeout(() => {
      closeAdminLinkViewer();
      adminLinkTimer = null;
    }, dur * 1000);
  }
}

function closeAdminLinkViewer() {
  if (!adminLinkOverlay) return;
  adminLinkOverlay.classList.add('hidden');
  if (adminLinkBody) {
    adminLinkBody.innerHTML = '';
  }
  if (adminLinkTimer) {
    clearTimeout(adminLinkTimer);
    adminLinkTimer = null;
  }
  playClickSound(profile.volume);
}

if (adminLinkDismissBtn) {
  adminLinkDismissBtn.addEventListener('click', closeAdminLinkViewer);
}
if (adminLinkOverlay) {
  adminLinkOverlay.addEventListener('click', (e) => {
    if (e.target === adminLinkOverlay) closeAdminLinkViewer();
  });
}

function giftAdminCrateToLocalPlayer(crateId, crateName, count, issuerName = '') {
  const spec = getCrateSpec(crateId);
  if (!spec) return;
  const qty = Math.max(1, Math.min(9999, Math.floor(Number(count) || 1)));
  const currentCrates = normalizeCrates(profile.crates);
  profile.crates = {
    ...currentCrates,
    [crateId]: (currentCrates[crateId] || 0) + qty,
  };
  saveProfile(profile);
  if (currentScreen === 'equip') {
    renderEquipScreen();
  }
  playSaveSound(profile.volume);
  const label = crateName || spec.name;
  showAdminGrantToast(
    issuerName
      ? `管理者（${issuerName}）のコマンドで「${label} ×${qty}」を獲得しました！`
      : `「${label} ×${qty}」を獲得しました！`
  );
}

function executeIncomingAdminCommand(cmd) {
  const selfVisitorId = getSelfVisitorId();
  if (
    !shouldProcessAdminCommand(cmd, {
      selfVisitorId,
      selfUsername: profile.username,
      nowMs: getSyncedNowMs(),
      bootNowMs: adminCommandBootNowMs,
      executedIds: executedAdminCommandIds,
    })
  ) {
    return;
  }
  markAdminCommandExecuted(cmd.commandId);
  if (cmd.type === 'giveball') {
    grantBallToLocalPlayer(cmd.ballId, cmd.ballName, cmd.issuerName);
  } else if (cmd.type === 'giftadmincrate') {
    giftAdminCrateToLocalPlayer(cmd.ballId, cmd.ballName, cmd.durationSec, cmd.issuerName);
  } else if (cmd.type === 'remove') {
    if ((Number(cmd.durationSec) || 0) >= 1) {
      removeBallCountFromLocalPlayer(cmd.ballId, cmd.ballName, cmd.durationSec, cmd.issuerName);
    } else {
      removeClonedBallFromLocalPlayer(cmd.ballId, cmd.ballName, cmd.issuerName);
    }
  } else if (cmd.type === 'givecoin') {
    grantCoinsToLocalPlayer(cmd.durationSec || Number(cmd.titleText), cmd.issuerName);
  } else if (cmd.type === 'ban') {
    if (cmd.titleText === 'remove' || cmd.durationSec === 0) {
      clearPlayerBan(cmd.issuerName);
    } else {
      applyPlayerBan(cmd.durationSec, cmd.issuerName);
    }
  } else if (cmd.type === 'title') {
    showAdminTitleBanner(cmd.titleText, cmd.durationSec, cmd.issuerName);
  } else if (cmd.type === 'link') {
    showAdminLinkViewer(cmd.linkContent, cmd.linkSize, cmd.linkVisible, cmd.durationSec, cmd.issuerName);
  }
}

async function startAdminCommandsSubscription() {
  if (typeof unsubscribeAdminCommands === 'function') return;
  unsubscribeAdminCommands = await subscribeAdminCommands(
    (commands) => {
      if (!Array.isArray(commands)) return;
      for (const cmd of commands) {
        executeIncomingAdminCommand(cmd);
      }
    },
    (err) => {
      console.error('[adminCommands] subscription failed:', err);
    }
  );
}

function generateClientAdminCommandId() {
  try {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `cmd_${Date.now().toString(36)}_${hex}`;
  } catch {
    return `cmd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

async function handleAdminCommandExecute() {
  if (isAdminCommandBusy) return;
  if (!isAdminAuthenticated) {
    playErrorSound(profile.volume);
    setAdminCmdFeedback('管理者認証が必要です。', true);
    return;
  }

  const parsed = parseAdminCommandScript(adminCmdScriptInput.value, BALL_CATALOG, {
    isOperator: isOperatorMode,
  });
  if (!parsed.ok) {
    playErrorSound(profile.volume);
    setAdminCmdFeedback(parsed.error, true);
    return;
  }

  if (parsed.commands.some((c) => c.type === 'remove_list')) {
    playSaveSound(profile.volume);
    setAdminCmdFeedback('プレイヤー所持ボール一覧を開きました。', false);
    openAdminRemoveListModal();
    return;
  }

  isAdminCommandBusy = true;
  adminCmdExecBtn.disabled = true;
  setAdminCmdFeedback('コマンドを実行中...', false);

  try {
    const isBrowserOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    let freshPresenceRecords = latestPresenceRecords;
    if (isBrowserOnline) {
      try {
        const snapshot = await fetchPresenceSnapshot();
        if (snapshot && Array.isArray(snapshot.records)) {
          applyPresenceSnapshotRecords(snapshot.records);
          freshPresenceRecords = latestPresenceRecords;
        }
      } catch {
        // Fallback to cached latestPresenceRecords
      }
      const hasPlayerSelector = parsed.commands.some((c) => c.selector?.selectorType === 'player');
      if (hasPlayerSelector) {
        await Promise.allSettled([
          refreshEndlessLeaderboardFromServer().catch(() => {}),
        ]);
      }
    }
    const extraPlayerRecords = collectKnownExtraPlayerRecords();

    const selfVisitorId = getSelfVisitorId();
    const initialActorId = getAdminCommandActorId() || selfVisitorId;
    const preparedItems = [];
    const preparedPosts = [];
    const endlessRemovalCommands = [];
    let hadOperatorTag = false;

    for (const cmd of parsed.commands) {
      if (cmd.type === 'tag_ope') {
        hadOperatorTag = true;
        if (cmd.action === 'add') {
          isOperatorMode = true;
          try {
            sessionStorage.setItem(OPERATOR_SESSION_KEY, 'true');
          } catch {}
          updateAdminCmdScriptStatus();
        } else if (cmd.action === 'remove') {
          isOperatorMode = false;
          try {
            sessionStorage.removeItem(OPERATOR_SESSION_KEY);
          } catch {}
          enforceNonOperatorCloneCleanup({ save: true, notify: true });
          updateAdminCmdScriptStatus();
        }
        continue;
      }

      if (cmd.type === 'endless_remove') {
        endlessRemovalCommands.push(cmd);
        continue;
      }

      if (cmd.type === 'link') {
        const commandId = generateClientAdminCommandId();
        const docDraft = buildAdminCommandDoc({
          commandId,
          type: 'link',
          selectorType: 'self',
          targetVisitorId: selfVisitorId,
          targetName: profile.username,
          linkContent: cmd.linkContent,
          linkSize: cmd.linkSize,
          linkVisible: cmd.linkVisible,
          durationSec: cmd.durationSec,
          issuerVisitorId: initialActorId,
          issuerName: profile.username,
        });
        preparedItems.push({ docDraft, isSelfTarget: true, needsRemoteBroadcast: false });
        continue;
      }

      const targetRes = resolveSelectorTargets(cmd.selector, {
        selfVisitorId,
        selfUsername: profile.username,
        presenceRecords: freshPresenceRecords,
        tradeProfiles: tradeOnlinePlayers,
        extraPlayers: extraPlayerRecords,
        allowOfflineNameFallback: true,
      });
      if (!targetRes.ok) {
        playErrorSound(profile.volume);
        setAdminCmdFeedback(`${cmd.lineNumber}行目: ${targetRes.error}`, true);
        return;
      }

      if (cmd.type === 'post') {
        for (const target of targetRes.targets) {
          const postId = `post_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
          const postDraft = buildAdminPostDoc({
            postId,
            selectorType: cmd.selector.selectorType,
            targetVisitorId: target.visitorId,
            targetName: target.username,
            itemType: cmd.itemType,
            ballId: cmd.ballId || '',
            ballName: cmd.ballName || '',
            coinAmount: cmd.coinAmount || 0,
            message: cmd.message || '',
            issuerVisitorId: initialActorId,
            issuerName: profile.username,
          });
          preparedPosts.push(postDraft);
        }
        continue;
      }

      const selfNameNorm = String(profile.username || '').normalize('NFKC').trim().toLowerCase();
      for (const target of targetRes.targets) {
        const commandId = generateClientAdminCommandId();
        const targetNameNorm = String(target.username || '').normalize('NFKC').trim().toLowerCase();
        const isSelfByName =
          cmd.selector.selectorType === 'player' && Boolean(selfNameNorm) && targetNameNorm === selfNameNorm;
        const isSelfTarget =
          cmd.selector.selectorType === 'all' || target.visitorId === selfVisitorId || isSelfByName;
        const needsRemoteBroadcast =
          cmd.selector.selectorType === 'all' ||
          cmd.selector.selectorType === 'player' ||
          target.visitorId !== selfVisitorId;

        const docDraft = buildAdminCommandDoc({
          commandId,
          type: cmd.type,
          selectorType: cmd.selector.selectorType,
          targetVisitorId: target.visitorId,
          targetName: target.username,
          ballId: cmd.ballId || '',
          ballName: cmd.ballName || '',
          titleText: cmd.titleText || '',
          durationSec: cmd.durationSec || 0,
          issuerVisitorId: initialActorId,
          issuerName: profile.username,
        });
        preparedItems.push({ docDraft, isSelfTarget, needsRemoteBroadcast });
      }
    }

    let removedEndlessCount = 0;
    if (endlessRemovalCommands.length > 0) {
      await refreshEndlessLeaderboardFromServer().catch(() => {});
      const ensuredActorId = await ensureAdminFirestoreRecord(profile.username);
      const currentWeekId = getJstSaturdayWeekKey(getSyncedNowMs());
      for (const cmd of endlessRemovalCommands) {
        const lookup = findEndlessRemovalTarget(allEndlessScores, {
          targetRank: cmd.targetRank,
          targetName: cmd.targetName,
          weekId: currentWeekId,
        });
        if (!lookup.ok || !lookup.entry) {
          playErrorSound(profile.volume);
          setAdminCmdFeedback(`${cmd.lineNumber}行目: ${lookup.error}`, true);
          return;
        }
        const targetEntry = lookup.entry;
        const scoreId = targetEntry.id || `${targetEntry.weekId}_${targetEntry.visitorId}`;
        await removeEndlessLeaderboardEntry({
          scoreId,
          weekId: targetEntry.weekId || currentWeekId,
          visitorId: targetEntry.visitorId,
          deletedByAdminId: ensuredActorId || initialActorId,
        });
        allEndlessScores = allEndlessScores.filter(
          (e) => e && e.id !== scoreId && `${e.weekId}_${e.visitorId}` !== scoreId
        );
        removedEndlessCount += 1;
      }
      refreshUnclaimedEndlessRewards();
      if (currentScreen === 'endless') {
        renderEndlessScreen();
      }
      renderAdminCmdEndlessPicker();
    }

    const remoteDocs = preparedItems
      .filter((item) => item.needsRemoteBroadcast)
      .map((item) => item.docDraft);

    let remoteBroadcastFailed = false;
    let remoteBroadcastError = '';
    if (remoteDocs.length > 0) {
      if (isBrowserOnline) {
        try {
          const ensuredActorId = await ensureAdminFirestoreRecord(profile.username);
          if (!ensuredActorId) {
            throw new Error('管理者IDの確認に失敗しました。');
          }
          for (const item of remoteDocs) {
            item.issuerVisitorId = ensuredActorId;
          }
          await submitAdminCommandDocs(remoteDocs);
        } catch (err) {
          remoteBroadcastFailed = true;
          remoteBroadcastError = err instanceof Error ? err.message : '通信エラー';
          console.error('[adminCommand] broadcast failed:', err);
        }
      } else {
        remoteBroadcastFailed = true;
        remoteBroadcastError = 'オフライン';
      }
    }

    for (const item of preparedItems) {
      markAdminCommandExecuted(item.docDraft.commandId);
    }

    let postsSavedOfflineOnly = false;
    let remotePostError = '';
    if (preparedPosts.length > 0) {
      const nowMs = getSyncedNowMs();
      let ensuredActorId = initialActorId || selfVisitorId || 'offline_operator';
      if (isBrowserOnline) {
        try {
          const ensured = await ensureAdminFirestoreRecord(profile.username);
          if (ensured) ensuredActorId = ensured;
        } catch (err) {
          remotePostError = err instanceof Error ? err.message : '管理者同期エラー';
          console.error('[adminPost] admin record sync failed:', err);
        }
      }
      const finalizedPosts = preparedPosts.map((p) => ({
        ...p,
        issuerVisitorId: ensuredActorId,
        createdAtMs: nowMs,
      }));
      if (isBrowserOnline) {
        try {
          await submitAdminPostDocs(finalizedPosts);
        } catch (err) {
          postsSavedOfflineOnly = true;
          remotePostError = err instanceof Error ? err.message : '通信エラー';
          console.error('[adminPost] submit failed:', err);
        }
      } else {
        postsSavedOfflineOnly = true;
        remotePostError = 'オフライン';
      }
      const normalized = finalizedPosts.map((p) => normalizeAdminPostDoc(p.postId, p));
      localAdminPosts = [...normalized, ...localAdminPosts].slice(0, 100);
      saveLocalAdminPosts();
      refreshUnclaimedEndlessRewards();
    }

    for (const item of preparedItems) {
      if (!item.isSelfTarget) continue;
      const d = item.docDraft;
      if (d.type === 'giveball') {
        grantBallToLocalPlayer(d.ballId, d.ballName, d.issuerName);
      } else if (d.type === 'giftadmincrate') {
        giftAdminCrateToLocalPlayer(d.ballId, d.ballName, d.durationSec, d.issuerName);
      } else if (d.type === 'remove') {
        if ((Number(d.durationSec) || 0) >= 1) {
          removeBallCountFromLocalPlayer(d.ballId, d.ballName, d.durationSec, d.issuerName);
        } else {
          removeClonedBallFromLocalPlayer(d.ballId, d.ballName, d.issuerName);
        }
      } else if (d.type === 'givecoin') {
        grantCoinsToLocalPlayer(d.durationSec || Number(d.titleText), d.issuerName);
      } else if (d.type === 'ban') {
        if (d.titleText === 'remove' || d.durationSec === 0) {
          clearPlayerBan(d.issuerName);
        } else {
          applyPlayerBan(d.durationSec, d.issuerName);
        }
      } else if (d.type === 'title') {
        showAdminTitleBanner(d.titleText, d.durationSec, d.issuerName);
      } else if (d.type === 'link') {
        showAdminLinkViewer(d.linkContent, d.linkSize, d.linkVisible, d.durationSec, d.issuerName);
      }
    }

    playSaveSound(profile.volume);
    const totalExec = preparedItems.length + preparedPosts.length + removedEndlessCount;
    if (totalExec > 0) {
      const notes = [];
      if (postsSavedOfflineOnly) {
        notes.push(
          remotePostError && remotePostError !== 'オフライン'
            ? `ポストの他プレイヤー配信失敗（${remotePostError}）・端末のみ保存`
            : 'ポストはオフラインのため端末に保存'
        );
      }
      if (remoteBroadcastFailed) {
        notes.push(
          remoteBroadcastError && remoteBroadcastError !== 'オフライン'
            ? `他プレイヤー送信失敗（${remoteBroadcastError}）・自分のみ反映`
            : '他プレイヤー送信失敗・自分のみ反映'
        );
      }
      const suffix = notes.length > 0 ? `（${notes.join('／')}）` : '';
      setAdminCmdFeedback(`${totalExec}件のコマンドを実行しました。${suffix}`, false);
    } else if (hadOperatorTag) {
      setAdminCmdFeedback(
        isOperatorMode
          ? 'オペレーター権限が付与されました（オペレーターコマンドが利用可能です）。'
          : 'オペレーター権限を解除しました。',
        false
      );
    }
  } catch (err) {
    playErrorSound(profile.volume);
    setAdminCmdFeedback(
      err instanceof Error ? err.message : 'コマンドの実行に失敗しました。',
      true
    );
  } finally {
    isAdminCommandBusy = false;
    adminCmdExecBtn.disabled = false;
  }
}

populateAdminCommandManualBalls();
if (openAdminCommandBtn) {
  openAdminCommandBtn.addEventListener('click', openAdminCommandModal);
}
if (adminCommandXBtn) {
  adminCommandXBtn.addEventListener('click', closeAdminCommandModal);
}
if (adminCommandCloseBtn) {
  adminCommandCloseBtn.addEventListener('click', closeAdminCommandModal);
}
if (adminCommandModal) {
  adminCommandModal.addEventListener('click', (e) => {
    if (e.target === adminCommandModal) closeAdminCommandModal();
  });
}
if (adminCmdPlayerPickerBtn) {
  adminCmdPlayerPickerBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    if (!adminCmdPlayerPicker) return;
    const willOpen = adminCmdPlayerPicker.classList.contains('hidden');
    adminCmdPlayerPicker.classList.toggle('hidden', !willOpen);
    if (willOpen) {
      renderAdminCmdPlayerPicker();
      refreshPresenceFromServer().then(() => renderAdminCmdPlayerPicker());
    }
  });
}
if (adminCmdEndlessPickerBtn) {
  adminCmdEndlessPickerBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    if (!adminCmdEndlessPicker) return;
    const willOpen = adminCmdEndlessPicker.classList.contains('hidden');
    adminCmdEndlessPicker.classList.toggle('hidden', !willOpen);
    if (willOpen) {
      renderAdminCmdEndlessPicker();
      refreshEndlessLeaderboardFromServer().then(() => renderAdminCmdEndlessPicker());
    }
  });
}
if (adminCmdScriptInput) {
  adminCmdScriptInput.addEventListener('input', () => {
    setAdminCmdFeedback('');
    updateAdminCmdScriptStatus();
    const pos = Number.isInteger(adminCmdScriptInput.selectionStart)
      ? adminCmdScriptInput.selectionStart
      : adminCmdScriptInput.value.length;
    const beforeCursor = adminCmdScriptInput.value.slice(0, pos);
    if (/[@＠][yｙ]$/i.test(beforeCursor) && adminCmdPlayerPicker) {
      renderAdminCmdPlayerPicker();
      adminCmdPlayerPicker.classList.remove('hidden');
    }
    if (/\/endless\s*$/i.test(beforeCursor) && adminCmdEndlessPicker) {
      renderAdminCmdEndlessPicker();
      adminCmdEndlessPicker.classList.remove('hidden');
    }
  });
}
if (adminCmdExecBtn) {
  adminCmdExecBtn.addEventListener('click', handleAdminCommandExecute);
}

// Survey & Admin Modal (No Google Login; Name uses profile.username from Settings)
function setSurveyFeedback(msg, isError) {
  if (!msg) {
    surveyFeedbackMsg.textContent = '';
    surveyFeedbackMsg.classList.add('hidden');
    surveyFeedbackMsg.classList.remove('survey-feedback-error');
    return;
  }
  surveyFeedbackMsg.textContent = msg;
  surveyFeedbackMsg.classList.toggle('survey-feedback-error', Boolean(isError));
  surveyFeedbackMsg.classList.remove('hidden');
}

function renderSurveyView() {
  surveyForm.classList.toggle('hidden', surveySubView !== 'form');
  adminListPanel.classList.toggle('hidden', surveySubView !== 'admin-list');

  const len = surveyContentInput.value.length;
  surveyContentCounter.textContent = `${len} / ${SURVEY_CONTENT_MAX}文字`;
  surveyQuotaBadge.textContent = `本日残り ${surveyQuota.remaining} / ${surveyQuota.limit}回`;
  surveySubmitBtn.disabled = isSurveyBusy || surveyQuota.remaining <= 0;
}

async function refreshSurveyQuota() {
  surveyQuota = await getTodaySurveyQuota();
  renderSurveyView();
}

async function openSurveyModal() {
  playOpenSound(profile.volume);
  surveySubView = 'form';
  setSurveyFeedback('', false);
  surveyModal.classList.remove('hidden');
  renderSurveyView();
  await refreshSurveyQuota();
}

let unsubscribeAdminSurveys = null;

function stopAdminSurveySubscription() {
  if (typeof unsubscribeAdminSurveys === 'function') {
    unsubscribeAdminSurveys();
    unsubscribeAdminSurveys = null;
  }
}

function closeSurveyModal() {
  if (surveyModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  stopAdminSurveySubscription();
  adminSurveyList.innerHTML = '';
  surveySubView = 'form';
  surveyModal.classList.add('hidden');
}

function formatSurveyDate(isoString) {
  if (!isoString) return '';
  try {
    const dateObj = new Date(isoString);
    return new Intl.DateTimeFormat('ja-JP', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(dateObj);
  } catch {
    return '';
  }
}

function createVerifiedBadgeElement() {
  const badge = document.createElement('span');
  badge.className = 'verified-badge verified-badge-sm';
  badge.title = '管理者認証済み';
  badge.setAttribute('aria-label', '管理者認証済み');
  badge.innerHTML = `
    <svg viewBox="0 0 24 24" class="verified-badge-svg" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#38BDF8" stroke="#000000" stroke-width="2.2" />
      <path d="M7.5 12.2 10.6 15.3 16.8 9.1" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `.trim();
  return badge;
}

function renderAdminSurveyItems(items) {
  adminSurveyList.innerHTML = '';
  if (!Array.isArray(items) || items.length === 0) {
    adminListStatus.textContent = 'まだアンケートは届いていません。';
    adminListStatus.classList.remove('survey-feedback-error', 'hidden');
    return;
  }
  adminListStatus.classList.add('hidden');
  items.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'admin-survey-item';

    const line = document.createElement('div');
    line.className = 'admin-survey-line';
    const nameSpan = document.createElement('span');
    nameSpan.textContent = item.authorName || 'プレイヤー';
    line.appendChild(nameSpan);
    if (item.isAdminVerified) {
      line.appendChild(document.createTextNode(' '));
      line.appendChild(createVerifiedBadgeElement());
    }
    line.appendChild(document.createTextNode(`：${item.content || ''}`));
    li.appendChild(line);

    const timeText = formatSurveyDate(item.createdAt);
    if (timeText) {
      const timeEl = document.createElement('div');
      timeEl.className = 'admin-survey-time';
      timeEl.textContent = timeText;
      li.appendChild(timeEl);
    }

    adminSurveyList.appendChild(li);
  });
}

async function startAdminSurveyRealtimeView() {
  stopAdminSurveySubscription();
  adminRefreshBtn.disabled = true;
  adminListStatus.textContent = 'リアルタイム読み込み中...';
  adminListStatus.classList.remove('survey-feedback-error', 'hidden');
  adminSurveyList.innerHTML = '';

  try {
    unsubscribeAdminSurveys = await subscribeAdminSurveys(
      (items) => {
        adminRefreshBtn.disabled = false;
        renderAdminSurveyItems(items);
      },
      async () => {
        try {
          const items = await fetchAdminSurveys();
          renderAdminSurveyItems(items);
        } catch (err) {
          if (err && err.status === 403) {
            isAdminAuthenticated = false;
            renderHud();
            surveySubView = 'form';
            renderSurveyView();
            setSurveyFeedback('管理者ではないため閲覧できません。', true);
            return;
          }
          adminListStatus.textContent =
            err instanceof Error ? err.message : 'アンケートの読み込みに失敗しました。';
          adminListStatus.classList.add('survey-feedback-error');
          adminListStatus.classList.remove('hidden');
        } finally {
          adminRefreshBtn.disabled = false;
        }
      }
    );
  } catch (err) {
    adminRefreshBtn.disabled = false;
    if (err && err.status === 403) {
      isAdminAuthenticated = false;
      renderHud();
      surveySubView = 'form';
      renderSurveyView();
      setSurveyFeedback('管理者ではないため閲覧できません。', true);
      return;
    }
    adminListStatus.textContent =
      err instanceof Error ? err.message : 'アンケートの読み込みに失敗しました。';
    adminListStatus.classList.add('survey-feedback-error');
    adminListStatus.classList.remove('hidden');
  }
}

async function loadAndRenderAdminSurveys() {
  adminRefreshBtn.disabled = true;
  adminListStatus.textContent = '読み込み中...';
  adminListStatus.classList.remove('survey-feedback-error', 'hidden');

  try {
    const items = await fetchAdminSurveys();
    renderAdminSurveyItems(items);
  } catch (err) {
    if (err && err.status === 403) {
      isAdminAuthenticated = false;
      renderHud();
      surveySubView = 'form';
      renderSurveyView();
      setSurveyFeedback('管理者ではないため閲覧できません。', true);
      return;
    }
    adminListStatus.textContent =
      err instanceof Error ? err.message : 'アンケートの読み込みに失敗しました。';
    adminListStatus.classList.add('survey-feedback-error');
    adminListStatus.classList.remove('hidden');
  } finally {
    adminRefreshBtn.disabled = false;
  }
}

openSurveyBtn.addEventListener('click', openSurveyModal);
surveyXBtn.addEventListener('click', closeSurveyModal);
surveyModal.addEventListener('click', (e) => {
  if (e.target === surveyModal) closeSurveyModal();
});

surveyContentInput.addEventListener('input', () => {
  const len = surveyContentInput.value.length;
  surveyContentCounter.textContent = `${len} / ${SURVEY_CONTENT_MAX}文字`;
});

surveyForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (isSurveyBusy) return;
  const content = surveyContentInput.value.trim();
  if (!content) {
    playErrorSound(profile.volume);
    setSurveyFeedback('追加して欲しい内容を入力してください。', true);
    return;
  }

  isSurveyBusy = true;
  setSurveyFeedback('', false);
  renderSurveyView();
  try {
    surveyQuota = await submitSurveyFeedback({
      authorName: profile.username,
      content,
    });
    playSaveSound(profile.volume);
    surveyContentInput.value = '';
    setSurveyFeedback(
      `アンケートを送信しました！ありがとうございます（本日残り ${surveyQuota.remaining} / ${surveyQuota.limit}回）`,
      false
    );
  } catch (err) {
    playErrorSound(profile.volume);
    setSurveyFeedback(
      err instanceof Error ? err.message : '送信に失敗しました。',
      true
    );
  } finally {
    isSurveyBusy = false;
    await refreshSurveyQuota();
  }
});

openAdminSurveyBtn.addEventListener('click', async () => {
  setSurveyFeedback('', false);
  isAdminAuthenticated = await fetchAdminStatus();
  renderHud();
  if (!isAdminAuthenticated) {
    playErrorSound(profile.volume);
    setSurveyFeedback('管理者ではないため閲覧できません。', true);
    return;
  }
  playOpenSound(profile.volume);
  surveySubView = 'admin-list';
  renderSurveyView();
  await startAdminSurveyRealtimeView();
});

adminRefreshBtn.addEventListener('click', () => {
  playClickSound(profile.volume);
  loadAndRenderAdminSurveys();
});

adminBackFromListBtn.addEventListener('click', () => {
  playClickSound(profile.volume);
  stopAdminSurveySubscription();
  surveySubView = 'form';
  renderSurveyView();
});

// News Announcements & Emoji Reactions Modal
function setNewsComposerFeedback(msg, isError = false) {
  if (!newsComposerFeedback) return;
  if (!msg) {
    newsComposerFeedback.textContent = '';
    newsComposerFeedback.classList.add('hidden');
    newsComposerFeedback.classList.remove('survey-feedback-error');
    return;
  }
  newsComposerFeedback.textContent = msg;
  newsComposerFeedback.classList.toggle('survey-feedback-error', Boolean(isError));
  newsComposerFeedback.classList.remove('hidden');
}

function setNewsFeedFeedback(msg, isError = false) {
  if (!newsFeedFeedback) return;
  if (!msg) {
    newsFeedFeedback.textContent = '';
    newsFeedFeedback.classList.add('hidden');
    newsFeedFeedback.classList.remove('survey-feedback-error');
    return;
  }
  newsFeedFeedback.textContent = msg;
  newsFeedFeedback.classList.toggle('survey-feedback-error', Boolean(isError));
  newsFeedFeedback.classList.remove('hidden');
}

function updateNewsComposerCounters() {
  if (newsTitleCounter && newsTitleInput) {
    newsTitleCounter.textContent = `${newsTitleInput.value.length} / ${NEWS_TITLE_MAX}文字`;
  }
  if (newsContentCounter && newsContentInput) {
    newsContentCounter.textContent = `${newsContentInput.value.length} / ${NEWS_BODY_MAX}文字`;
  }
  if (newsPostBtn) {
    newsPostBtn.disabled = isNewsPosting;
  }
}

function renderNewsComposerVisibility() {
  if (newsAdminComposer) {
    newsAdminComposer.classList.toggle('hidden', !isAdminAuthenticated);
  }
  if (newsModal && !newsModal.classList.contains('hidden')) {
    renderNewsFeed();
  }
}

function renderNewsFeed() {
  if (!newsPostsList) return;
  newsPostsList.innerHTML = '';

  const list = Array.isArray(newsPosts) ? newsPosts : [];
  if (list.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'news-empty-card';
    emptyCard.textContent = isAdminAuthenticated
      ? 'まだお知らせは投稿されていません。上のフォームから新しいニュースを投稿できます！'
      : 'まだお知らせはありません。運営からの最新情報をお待ちください！';
    newsPostsList.appendChild(emptyCard);
    return;
  }

  list.forEach((post) => {
    const card = document.createElement('article');
    card.className = 'news-post-card';

    const top = document.createElement('div');
    top.className = 'news-post-top';

    const titleEl = document.createElement('h3');
    titleEl.className = 'news-post-title';
    titleEl.textContent = post.title || 'お知らせ';
    top.appendChild(titleEl);

    if (isAdminAuthenticated) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'arcade-btn-sm news-delete-btn';
      delBtn.textContent = '🗑 削除';
      delBtn.addEventListener('click', () => handleDeleteNewsPost(post.postId));
      top.appendChild(delBtn);
    }
    card.appendChild(top);

    const meta = document.createElement('div');
    meta.className = 'news-post-meta';

    const authorWrap = document.createElement('span');
    authorWrap.className = 'news-post-author';
    const authorText = document.createElement('span');
    authorText.textContent = post.authorName || '運営者';
    authorWrap.appendChild(authorText);
    if (post.isAdminVerified) {
      authorWrap.appendChild(createVerifiedBadgeElement());
    }
    meta.appendChild(authorWrap);

    const timeText = formatNewsJstTimestamp(post.createdAtMs);
    if (timeText) {
      const timeSpan = document.createElement('span');
      timeSpan.textContent = timeText;
      meta.appendChild(timeSpan);
    }
    if (post.storageMode === 'web') {
      const webBadge = document.createElement('span');
      webBadge.className = 'news-storage-badge';
      webBadge.textContent = 'Web保存';
      meta.appendChild(webBadge);
    }
    card.appendChild(meta);

    const bodyEl = document.createElement('p');
    bodyEl.className = 'news-post-body';
    bodyEl.textContent = post.content || post.body || '';
    card.appendChild(bodyEl);

    const summary = newsReactionSummary?.[post.postId] || {
      counts: { like: 0, dislike: 0, heart: 0, laugh: 0, angry: 0 },
      myReaction: 'none',
    };

    const reactionsRow = document.createElement('div');
    reactionsRow.className = 'news-reactions-row';

    NEWS_REACTIONS.forEach((rType) => {
      const metaSpec = NEWS_REACTION_META[rType];
      if (!metaSpec) return;
      const isActive = summary.myReaction === rType;
      const count = Math.max(0, Number(summary.counts?.[rType]) || 0);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `news-reaction-btn ${isActive ? 'is-active' : ''}`.trim();
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.setAttribute('aria-label', `${metaSpec.label} (${count})`);
      btn.title = metaSpec.label;

      const emojiSpan = document.createElement('span');
      emojiSpan.textContent = metaSpec.emoji;
      const countSpan = document.createElement('span');
      countSpan.className = 'news-reaction-count';
      countSpan.textContent = String(count);

      btn.appendChild(emojiSpan);
      btn.appendChild(countSpan);
      btn.addEventListener('click', () => handleToggleNewsReaction(post.postId, rType));
      reactionsRow.appendChild(btn);
    });

    card.appendChild(reactionsRow);
    newsPostsList.appendChild(card);
  });
}

async function refreshNewsFeedFromServer() {
  try {
    const data = await fetchNewsFeed(getSelfVisitorId());
    if (data && Array.isArray(data.posts)) {
      newsPosts = data.posts;
      newsReactionSummary = data.reactionSummary || {};
      if (newsModal && !newsModal.classList.contains('hidden')) {
        renderNewsFeed();
      }
    }
  } catch {
    // Keep existing feed on transient error
  }
}

function stopNewsSubscription() {
  if (typeof unsubscribeNewsSub === 'function') {
    try {
      unsubscribeNewsSub();
    } catch {
      // Ignore unsubscribe error
    }
    unsubscribeNewsSub = null;
  }
}

async function ensureNewsSubscription() {
  if (typeof unsubscribeNewsSub === 'function') return;
  unsubscribeNewsSub = await subscribeNewsFeed(
    getSelfVisitorId(),
    (data) => {
      if (data && Array.isArray(data.posts)) {
        newsPosts = data.posts;
        newsReactionSummary = data.reactionSummary || {};
        if (newsModal && !newsModal.classList.contains('hidden')) {
          renderNewsFeed();
        }
      }
    },
    () => {
      refreshNewsFeedFromServer();
    }
  );
}

function openNewsModal() {
  if (!newsModal) return;
  playOpenSound(profile.volume);
  setNewsComposerFeedback('');
  setNewsFeedFeedback('');
  updateNewsComposerCounters();
  if (newsAdminComposer) {
    newsAdminComposer.classList.toggle('hidden', !isAdminAuthenticated);
  }
  renderNewsFeed();
  newsModal.classList.remove('hidden');
  ensureNewsSubscription().catch(() => {});
  refreshNewsFeedFromServer().catch(() => {});
}

function closeNewsModal() {
  if (!newsModal || newsModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  stopNewsSubscription();
  newsModal.classList.add('hidden');
}

async function handleDeleteNewsPost(postId) {
  if (!isAdminAuthenticated || !postId) return;
  setNewsFeedFeedback('');
  try {
    await deleteNewsPost(postId);
    newsPosts = (newsPosts || []).filter((p) => p.postId !== postId);
    renderNewsFeed();
    playClickSound(profile.volume);
    setNewsFeedFeedback('ニュースを削除しました。', false);
  } catch (err) {
    playErrorSound(profile.volume);
    setNewsFeedFeedback(err instanceof Error ? err.message : 'ニュースの削除に失敗しました。', true);
  }
}

async function handleToggleNewsReaction(postId, rType) {
  if (!postId || !rType || isNewsReacting) return;
  const current = newsReactionSummary?.[postId] || {
    counts: { like: 0, dislike: 0, heart: 0, laugh: 0, angry: 0 },
    myReaction: 'none',
  };
  const nextType = current.myReaction === rType ? 'none' : rType;
  const nextCounts = { ...(current.counts || {}) };
  if (current.myReaction && current.myReaction !== 'none' && nextCounts[current.myReaction] > 0) {
    nextCounts[current.myReaction] -= 1;
  }
  if (nextType !== 'none') {
    nextCounts[nextType] = (Number(nextCounts[nextType]) || 0) + 1;
  }
  newsReactionSummary = {
    ...(newsReactionSummary || {}),
    [postId]: {
      counts: nextCounts,
      myReaction: nextType,
    },
  };
  playClickSound(profile.volume);
  renderNewsFeed();

  isNewsReacting = true;
  try {
    await toggleNewsReaction({
      postId,
      reactionType: nextType,
      visitorId: getSelfVisitorId(),
    });
  } catch (err) {
    playErrorSound(profile.volume);
    setNewsFeedFeedback(err instanceof Error ? err.message : 'リアクションの送信に失敗しました。', true);
    await refreshNewsFeedFromServer();
  } finally {
    isNewsReacting = false;
  }
}

if (openNewsBtn) {
  openNewsBtn.addEventListener('click', openNewsModal);
}
if (newsXBtn) {
  newsXBtn.addEventListener('click', closeNewsModal);
}
if (newsModal) {
  newsModal.addEventListener('click', (e) => {
    if (e.target === newsModal) closeNewsModal();
  });
}
if (newsTitleInput) {
  newsTitleInput.addEventListener('input', updateNewsComposerCounters);
}
if (newsContentInput) {
  newsContentInput.addEventListener('input', updateNewsComposerCounters);
}
if (newsAdminComposer) {
  newsAdminComposer.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminAuthenticated || isNewsPosting) return;
    const title = (newsTitleInput?.value || '').trim();
    const content = (newsContentInput?.value || '').trim();
    if (!title || title.length > NEWS_TITLE_MAX) {
      playErrorSound(profile.volume);
      setNewsComposerFeedback(`タイトルを1〜${NEWS_TITLE_MAX}文字で入力してください。`, true);
      return;
    }
    if (!content || content.length > NEWS_BODY_MAX) {
      playErrorSound(profile.volume);
      setNewsComposerFeedback(`本文を1〜${NEWS_BODY_MAX}文字で入力してください。`, true);
      return;
    }

    isNewsPosting = true;
    setNewsComposerFeedback('');
    updateNewsComposerCounters();
    try {
      const storageMode = newsWebOnlyToggle?.checked ? 'web' : 'auto';
      const res = await createNewsPost({
        title,
        content,
        authorName: profile.username || '運営者',
        storageMode,
      });
      if (newsTitleInput) newsTitleInput.value = '';
      if (newsContentInput) newsContentInput.value = '';
      if (res?.post && res.post.postId) {
        newsPosts = [res.post, ...(newsPosts || []).filter((p) => p.postId !== res.post.postId)];
        if (!newsReactionSummary[res.post.postId]) {
          newsReactionSummary[res.post.postId] = {
            counts: { like: 0, dislike: 0, heart: 0, laugh: 0, angry: 0 },
            myReaction: 'none',
          };
        }
        renderNewsFeed();
      }
      playSaveSound(profile.volume);
      setNewsComposerFeedback(
        res?.storageMode === 'web'
          ? 'ニュースをWeb（このブラウザ）に保存しました！'
          : 'ニュースを投稿しました！',
        false
      );
    } catch (err) {
      playErrorSound(profile.volume);
      setNewsComposerFeedback(err instanceof Error ? err.message : 'ニュースの投稿に失敗しました。', true);
    } finally {
      isNewsPosting = false;
      updateNewsComposerCounters();
    }
  });
}

// Live Admin Events (online players auto-join, banner, news-like feed + reactions, online crate drops)
function setEventInlineFeedback(el, msg, isError = false) {
  if (!el) return;
  if (!msg) {
    el.textContent = '';
    el.classList.add('hidden');
    el.classList.remove('survey-feedback-error');
    return;
  }
  el.textContent = msg;
  el.classList.toggle('survey-feedback-error', Boolean(isError));
  el.classList.remove('hidden');
}

function getLiveEventOnlineParticipants() {
  const selfVisitorId = getSelfVisitorId();
  const split = splitPresenceRecords(latestPresenceRecords, getSyncedNowMs(), selfVisitorId);
  return resolveOnlineEventParticipants(split.onlineUsers, selfVisitorId, profile.username || 'プレイヤー');
}

function rebuildEventFeedFromRaw() {
  if (!isEventActive(liveEventState)) {
    eventPosts = [];
    eventReactionSummary = {};
    return;
  }
  const sorted = filterAndSortEventPostsForSession(eventRawPosts, liveEventState.sessionId);
  eventPosts = sorted;
  eventReactionSummary = aggregateEventReactionsForPosts(sorted, eventRawReactions, getSelfVisitorId());
}

function updateEventFormCounters() {
  if (eventNameCounter && eventNameInput) {
    eventNameCounter.textContent = `${eventNameInput.value.length} / ${EVENT_NAME_MAX}文字`;
  }
  if (eventStartBtn) {
    eventStartBtn.disabled = isEventStarting;
  }
  if (eventPostTitleCounter && eventPostTitleInput) {
    eventPostTitleCounter.textContent = `${eventPostTitleInput.value.length} / ${EVENT_POST_TITLE_MAX}文字`;
  }
  if (eventPostContentCounter && eventPostContentInput) {
    eventPostContentCounter.textContent = `${eventPostContentInput.value.length} / ${EVENT_POST_BODY_MAX}文字`;
  }
  if (eventPostSubmitBtn) {
    eventPostSubmitBtn.disabled = isEventPosting;
  }
  if (eventCrateSendBtn) {
    eventCrateSendBtn.disabled = isEventDistributingCrate;
  }
  if (eventEndConfirmBtn) {
    eventEndConfirmBtn.disabled = isEventEnding;
  }
}

function renderEventParticipants() {
  const participants = getLiveEventOnlineParticipants();
  if (eventParticipantsCount) {
    eventParticipantsCount.textContent = `オンライン ${participants.length}人`;
  }
  if (eventParticipantsList) {
    eventParticipantsList.innerHTML = '';
    participants.forEach((p) => {
      const tag = document.createElement('span');
      tag.className = `event-participant-tag ${p.isSelf ? 'is-self' : ''}`.trim();
      tag.textContent = p.isSelf ? `${p.username}（あなた）` : p.username;
      if (p.isAdminVerified) {
        tag.appendChild(createVerifiedBadgeElement());
      }
      eventParticipantsList.appendChild(tag);
    });
  }
  if (eventCratePlayerSelect) {
    const prevValue = eventCratePlayerSelect.value;
    eventCratePlayerSelect.innerHTML = '';
    participants.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.visitorId;
      opt.textContent = p.isSelf ? `${p.username}（自分）` : p.username;
      eventCratePlayerSelect.appendChild(opt);
    });
    if (prevValue && participants.some((p) => p.visitorId === prevValue)) {
      eventCratePlayerSelect.value = prevValue;
    }
  }
  if (liveEventBannerMeta && isEventActive(liveEventState)) {
    liveEventBannerMeta.textContent = `参加中・オンライン ${participants.length}人`;
  }
}

function renderEventCrateTargetVisibility() {
  const isSingle = eventCrateTargetMode && eventCrateTargetMode.value === 'single';
  if (eventCratePlayerWrap) {
    eventCratePlayerWrap.classList.toggle('hidden', !isSingle);
  }
}

function renderEventFeed() {
  if (!eventPostsList) return;
  eventPostsList.innerHTML = '';
  const list = Array.isArray(eventPosts) ? eventPosts : [];
  if (list.length === 0) {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'news-empty-card';
    emptyCard.textContent = isAdminAuthenticated
      ? 'まだイベントの書き込みはありません。上のフォームから参加者にメッセージを送れます！'
      : 'まだイベントの書き込みはありません。管理者からのお知らせをお待ちください！';
    eventPostsList.appendChild(emptyCard);
    return;
  }

  list.forEach((post) => {
    const card = document.createElement('article');
    card.className = 'news-post-card';

    const top = document.createElement('div');
    top.className = 'news-post-top';

    const titleEl = document.createElement('h3');
    titleEl.className = 'news-post-title';
    titleEl.textContent = post.title || 'イベント情報';
    top.appendChild(titleEl);

    if (isAdminAuthenticated) {
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'arcade-btn-sm news-delete-btn';
      delBtn.textContent = '🗑 削除';
      delBtn.addEventListener('click', () => handleDeleteEventPost(post.postId));
      top.appendChild(delBtn);
    }
    card.appendChild(top);

    const meta = document.createElement('div');
    meta.className = 'news-post-meta';

    const authorWrap = document.createElement('span');
    authorWrap.className = 'news-post-author';
    const authorText = document.createElement('span');
    authorText.textContent = post.authorName || '運営者';
    authorWrap.appendChild(authorText);
    if (post.isAdminVerified) {
      authorWrap.appendChild(createVerifiedBadgeElement());
    }
    meta.appendChild(authorWrap);

    const timeText = formatEventJstTimestamp(post.createdAtMs);
    if (timeText) {
      const timeSpan = document.createElement('span');
      timeSpan.textContent = timeText;
      meta.appendChild(timeSpan);
    }
    card.appendChild(meta);

    const bodyEl = document.createElement('p');
    bodyEl.className = 'news-post-body';
    bodyEl.textContent = post.content || post.body || '';
    card.appendChild(bodyEl);

    const summary = eventReactionSummary?.[post.postId] || {
      counts: { like: 0, dislike: 0, heart: 0, laugh: 0, angry: 0 },
      myReaction: 'none',
    };

    const reactionsRow = document.createElement('div');
    reactionsRow.className = 'news-reactions-row';

    EVENT_REACTIONS.forEach((rType) => {
      const metaSpec = EVENT_REACTION_META[rType];
      if (!metaSpec) return;
      const isActive = summary.myReaction === rType;
      const count = Math.max(0, Number(summary.counts?.[rType]) || 0);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `news-reaction-btn ${isActive ? 'is-active' : ''}`.trim();
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      btn.setAttribute('aria-label', `${metaSpec.label} (${count})`);
      btn.title = metaSpec.label;

      const emojiSpan = document.createElement('span');
      emojiSpan.textContent = metaSpec.emoji;
      const countSpan = document.createElement('span');
      countSpan.className = 'news-reaction-count';
      countSpan.textContent = String(count);

      btn.appendChild(emojiSpan);
      btn.appendChild(countSpan);
      btn.addEventListener('click', () => handleToggleEventReaction(post.postId, rType));
      reactionsRow.appendChild(btn);
    });

    card.appendChild(reactionsRow);
    eventPostsList.appendChild(card);
  });
}

function renderLiveEventUI() {
  const active = isEventActive(liveEventState);
  const participants = getLiveEventOnlineParticipants();

  if (openEventBtn) {
    openEventBtn.classList.toggle('is-live', active);
  }
  if (eventLiveDot) {
    eventLiveDot.classList.toggle('hidden', !active);
  }
  if (liveEventBanner) {
    liveEventBanner.classList.toggle('hidden', !active);
  }
  if (active) {
    if (liveEventBannerName) liveEventBannerName.textContent = liveEventState.name;
    if (liveEventBannerMeta) {
      liveEventBannerMeta.textContent = `参加中・オンライン ${participants.length}人`;
    }
  }

  if (eventStatusBadge) {
    eventStatusBadge.textContent = active ? '開催中' : '未開催';
    eventStatusBadge.classList.toggle('is-live', active);
  }

  if (eventInactivePanel) {
    eventInactivePanel.classList.toggle('hidden', active);
  }
  if (eventActivePanel) {
    eventActivePanel.classList.toggle('hidden', !active);
  }

  if (!active) {
    isEventConfirmingEnd = false;
    if (eventStartForm) eventStartForm.classList.toggle('hidden', !isAdminAuthenticated);
    if (eventInactiveEmpty) eventInactiveEmpty.classList.toggle('hidden', isAdminAuthenticated);
  } else {
    if (eventActiveName) eventActiveName.textContent = liveEventState.name;
    if (eventActiveMeta) {
      const parts = [];
      if (liveEventState.startedByName) parts.push(`主催：${liveEventState.startedByName}`);
      const startedText = formatEventJstTimestamp(liveEventState.startedAtMs);
      if (startedText) parts.push(`開始：${startedText}`);
      eventActiveMeta.textContent = parts.join(' ／ ');
    }
    if (eventEndControls) eventEndControls.classList.toggle('hidden', !isAdminAuthenticated);
    if (eventEndBtn) eventEndBtn.classList.toggle('hidden', isEventConfirmingEnd);
    if (eventEndConfirmRow) eventEndConfirmRow.classList.toggle('hidden', !isEventConfirmingEnd);
    if (eventCrateForm) eventCrateForm.classList.toggle('hidden', !isAdminAuthenticated);
    if (eventEffectsPanel) eventEffectsPanel.classList.toggle('hidden', !isAdminAuthenticated);
    if (eventPostComposer) eventPostComposer.classList.toggle('hidden', !isAdminAuthenticated);
    const ramoOn = isRamoAdminEffectActive(liveEventState);
    if (eventEffectRamoStatus) {
      eventEffectRamoStatus.textContent = ramoOn ? 'ON' : 'OFF';
      eventEffectRamoStatus.classList.toggle('is-on', ramoOn);
      eventEffectRamoStatus.classList.toggle('is-off', !ramoOn);
    }
    if (eventEffectRamoToggleBtn) {
      eventEffectRamoToggleBtn.textContent = ramoOn ? 'OFFにする' : 'ONにする';
      eventEffectRamoToggleBtn.setAttribute('aria-pressed', String(ramoOn));
      eventEffectRamoToggleBtn.classList.toggle('is-on', ramoOn);
      eventEffectRamoToggleBtn.classList.toggle('is-off', !ramoOn);
    }
    renderEventParticipants();
    renderEventCrateTargetVisibility();
    if (eventModal && !eventModal.classList.contains('hidden')) {
      renderEventFeed();
    }
  }
  if (ramoAdminEffectFab) {
    ramoAdminEffectFab.classList.toggle('hidden', !isRamoAdminEffectActive(liveEventState));
  }
  updateEventFormCounters();
}

function applyIncomingLiveEventState(nextEvent) {
  const prevActive = isEventActive(liveEventState);
  const prevSessionId = liveEventState?.sessionId || '';
  liveEventState = nextEvent ? nextEvent : createInactiveLiveEvent();
  const nowActive = isEventActive(liveEventState);
  const nextSessionId = liveEventState?.sessionId || '';

  if (nowActive && nextSessionId && nextSessionId !== eventLastActiveSessionId) {
    eventLastActiveSessionId = nextSessionId;
    if (prevSessionId !== nextSessionId && typeof showAdminGrantToast === 'function') {
      showAdminGrantToast(`🎉 イベント「${liveEventState.name}」が始まりました！（オンライン自動参加）`);
    }
    if (eventModal && !eventModal.classList.contains('hidden')) {
      refreshEventFeedFromServer().catch(() => {});
    }
  } else if (!nowActive && prevActive) {
    eventLastActiveSessionId = '';
    eventRawPosts = [];
    eventPosts = [];
    eventReactionSummary = {};
    if (typeof showAdminGrantToast === 'function') {
      showAdminGrantToast('イベントが終了しました。ご参加ありがとうございました！');
    }
  }

  rebuildEventFeedFromRaw();
  renderLiveEventUI();
}

async function refreshEventFeedFromServer() {
  if (!isEventActive(liveEventState)) return;
  try {
    const data = await fetchEventFeed(liveEventState.sessionId, getSelfVisitorId());
    if (data && Array.isArray(data.posts)) {
      eventPosts = data.posts;
      eventReactionSummary = data.reactionSummary || {};
      if (eventModal && !eventModal.classList.contains('hidden')) {
        renderEventFeed();
      }
    }
  } catch {
    // Keep existing feed on transient error
  }
}

function stopEventFeedSubscription() {
  if (typeof unsubscribeEventFeedSub === 'function') {
    try {
      unsubscribeEventFeedSub();
    } catch {}
    unsubscribeEventFeedSub = null;
  }
}

async function ensureEventFeedSubscription() {
  if (typeof unsubscribeEventFeedSub === 'function') return;
  unsubscribeEventFeedSub = await subscribeEventFeed(
    getSelfVisitorId(),
    (payload) => {
      if (!payload) return;
      eventRawPosts = Array.isArray(payload.rawPosts) ? payload.rawPosts : [];
      eventRawReactions = Array.isArray(payload.rawReactions) ? payload.rawReactions : [];
      rebuildEventFeedFromRaw();
      if (eventModal && !eventModal.classList.contains('hidden')) {
        renderEventFeed();
      }
    },
    () => {
      refreshEventFeedFromServer();
    }
  );
}

async function startLiveEventSubscription() {
  if (typeof unsubscribeLiveEventSub === 'function') return;
  const initial = await fetchLiveEventState();
  if (initial) {
    liveEventState = initial;
    if (isEventActive(initial)) {
      eventLastActiveSessionId = initial.sessionId;
    }
    renderLiveEventUI();
  }
  unsubscribeLiveEventSub = await subscribeLiveEvent(
    (nextState) => {
      applyIncomingLiveEventState(nextState);
    },
    () => {}
  );
}

function openEventModal() {
  if (!eventModal) return;
  playOpenSound(profile.volume);
  isEventConfirmingEnd = false;
  setEventInlineFeedback(eventStartFeedback, '');
  setEventInlineFeedback(eventCrateFeedback, '');
  setEventInlineFeedback(eventPostFeedback, '');
  setEventInlineFeedback(eventFeedFeedback, '');
  rebuildEventFeedFromRaw();
  renderLiveEventUI();
  eventModal.classList.remove('hidden');
  ensureEventFeedSubscription().catch(() => {});
  refreshPresenceFromServer().catch(() => {});
  if (isEventActive(liveEventState)) {
    refreshEventFeedFromServer().catch(() => {});
  }
}

function closeEventModal() {
  if (!eventModal || eventModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  isEventConfirmingEnd = false;
  stopEventFeedSubscription();
  eventModal.classList.add('hidden');
}

async function handleDeleteEventPost(postId) {
  if (!isAdminAuthenticated || !postId) return;
  setEventInlineFeedback(eventFeedFeedback, '');
  try {
    await deleteEventPost(postId);
    eventRawPosts = eventRawPosts.filter((p) => p.postId !== postId);
    rebuildEventFeedFromRaw();
    renderEventFeed();
    playClickSound(profile.volume);
    setEventInlineFeedback(eventFeedFeedback, '書き込みを削除しました。', false);
  } catch (err) {
    playErrorSound(profile.volume);
    setEventInlineFeedback(eventFeedFeedback, err instanceof Error ? err.message : '削除に失敗しました。', true);
  }
}

async function handleToggleEventReaction(postId, rType) {
  if (!postId || !rType || isEventReacting) return;
  const current = eventReactionSummary?.[postId] || {
    counts: { like: 0, dislike: 0, heart: 0, laugh: 0, angry: 0 },
    myReaction: 'none',
  };
  const nextType = current.myReaction === rType ? 'none' : rType;
  const nextCounts = { ...(current.counts || {}) };
  if (current.myReaction && current.myReaction !== 'none' && nextCounts[current.myReaction] > 0) {
    nextCounts[current.myReaction] -= 1;
  }
  if (nextType !== 'none') {
    nextCounts[nextType] = (Number(nextCounts[nextType]) || 0) + 1;
  }
  eventReactionSummary = {
    ...(eventReactionSummary || {}),
    [postId]: {
      counts: nextCounts,
      myReaction: nextType,
    },
  };
  playClickSound(profile.volume);
  renderEventFeed();

  isEventReacting = true;
  try {
    await toggleEventReaction({
      postId,
      reactionType: nextType,
      visitorId: getSelfVisitorId(),
    });
  } catch (err) {
    playErrorSound(profile.volume);
    setEventInlineFeedback(eventFeedFeedback, err instanceof Error ? err.message : 'リアクション送信に失敗しました。', true);
    await refreshEventFeedFromServer();
  } finally {
    isEventReacting = false;
  }
}

if (openEventBtn) {
  openEventBtn.addEventListener('click', openEventModal);
}
if (liveEventBannerBtn) {
  liveEventBannerBtn.addEventListener('click', openEventModal);
}
if (eventXBtn) {
  eventXBtn.addEventListener('click', closeEventModal);
}
if (eventModal) {
  eventModal.addEventListener('click', (e) => {
    if (e.target === eventModal) closeEventModal();
  });
}

function openRamoAdminEffectModal() {
  if (!ramoAdminEffectModal) return;
  playOpenSound(profile.volume);
  ramoAdminEffectModal.classList.remove('hidden');
}

function closeRamoAdminEffectModal() {
  if (!ramoAdminEffectModal || ramoAdminEffectModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  ramoAdminEffectModal.classList.add('hidden');
}

if (ramoAdminEffectFab) {
  ramoAdminEffectFab.addEventListener('click', openRamoAdminEffectModal);
}
if (ramoAdminEffectXBtn) {
  ramoAdminEffectXBtn.addEventListener('click', closeRamoAdminEffectModal);
}
if (ramoAdminEffectCloseBtn) {
  ramoAdminEffectCloseBtn.addEventListener('click', closeRamoAdminEffectModal);
}
if (ramoAdminEffectModal) {
  ramoAdminEffectModal.addEventListener('click', (e) => {
    if (e.target === ramoAdminEffectModal) closeRamoAdminEffectModal();
  });
}

let isTogglingRamoEffect = false;
if (eventEffectRamoToggleBtn) {
  eventEffectRamoToggleBtn.addEventListener('click', async () => {
    if (!isAdminAuthenticated || !isEventActive(liveEventState) || isTogglingRamoEffect) return;
    const nextEnabled = !isRamoAdminEffectActive(liveEventState);
    isTogglingRamoEffect = true;
    eventEffectRamoToggleBtn.disabled = true;
    setEventInlineFeedback(eventEffectFeedback, '');
    try {
      const res = await setLiveEventRamoAdminEffect(nextEnabled, { hostName: profile.username });
      if (res && res.event) {
        liveEventState = res.event;
      }
      playSaveSound(profile.volume);
      renderLiveEventUI();
      setEventInlineFeedback(
        eventEffectFeedback,
        nextEnabled ? '「らもAdmin」エフェクトをONにしました！' : '「らもAdmin」エフェクトをOFFにしました。',
        false
      );
    } catch (err) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(
        eventEffectFeedback,
        err instanceof Error ? err.message : 'エフェクトの変更に失敗しました。',
        true
      );
    } finally {
      isTogglingRamoEffect = false;
      eventEffectRamoToggleBtn.disabled = false;
    }
  });
}
if (eventNameInput) {
  eventNameInput.addEventListener('input', updateEventFormCounters);
}
if (eventPostTitleInput) {
  eventPostTitleInput.addEventListener('input', updateEventFormCounters);
}
if (eventPostContentInput) {
  eventPostContentInput.addEventListener('input', updateEventFormCounters);
}
if (eventCrateTargetMode) {
  eventCrateTargetMode.addEventListener('change', renderEventCrateTargetVisibility);
}
if (eventCrateRefreshBtn) {
  eventCrateRefreshBtn.addEventListener('click', async () => {
    playClickSound(profile.volume);
    await refreshPresenceFromServer();
    renderEventParticipants();
    setEventInlineFeedback(eventCrateFeedback, 'オンライン参加者を最新に更新しました。', false);
  });
}
if (eventEndBtn) {
  eventEndBtn.addEventListener('click', () => {
    if (!isAdminAuthenticated) return;
    playClickSound(profile.volume);
    isEventConfirmingEnd = true;
    renderLiveEventUI();
  });
}
if (eventEndCancelBtn) {
  eventEndCancelBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    isEventConfirmingEnd = false;
    renderLiveEventUI();
  });
}
if (eventEndConfirmBtn) {
  eventEndConfirmBtn.addEventListener('click', async () => {
    if (!isAdminAuthenticated || isEventEnding) return;
    isEventEnding = true;
    updateEventFormCounters();
    try {
      const res = await endLiveEvent({ hostName: profile.username || '運営者' });
      isEventConfirmingEnd = false;
      if (res?.event) {
        liveEventState = res.event;
      } else {
        liveEventState = createInactiveLiveEvent();
      }
      eventLastActiveSessionId = '';
      eventRawPosts = [];
      eventPosts = [];
      eventReactionSummary = {};
      playSaveSound(profile.volume);
      renderLiveEventUI();
      setEventInlineFeedback(eventStartFeedback, 'イベントを終了しました。', false);
    } catch (err) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(eventFeedFeedback, err instanceof Error ? err.message : 'イベント終了に失敗しました。', true);
    } finally {
      isEventEnding = false;
      updateEventFormCounters();
    }
  });
}
if (eventStartForm) {
  eventStartForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminAuthenticated || isEventStarting) return;
    const rawName = (eventNameInput?.value || '').trim();
    if (!rawName || rawName.length > EVENT_NAME_MAX) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(eventStartFeedback, `イベント名を1〜${EVENT_NAME_MAX}文字で入力してください。`, true);
      return;
    }
    isEventStarting = true;
    setEventInlineFeedback(eventStartFeedback, '');
    updateEventFormCounters();
    try {
      const res = await startLiveEvent({
        name: rawName,
        hostName: profile.username || '運営者',
      });
      if (eventNameInput) eventNameInput.value = '';
      if (res?.event) {
        liveEventState = res.event;
        eventLastActiveSessionId = res.event.sessionId;
      }
      eventRawPosts = [];
      eventPosts = [];
      eventReactionSummary = {};
      playSaveSound(profile.volume);
      renderLiveEventUI();
      refreshPresenceFromServer().catch(() => {});
      setEventInlineFeedback(eventFeedFeedback, 'イベントを開始しました！オンラインのプレイヤーが自動参加しています。', false);
    } catch (err) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(eventStartFeedback, err instanceof Error ? err.message : 'イベント開始に失敗しました。', true);
    } finally {
      isEventStarting = false;
      updateEventFormCounters();
    }
  });
}
if (eventPostComposer) {
  eventPostComposer.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminAuthenticated || !isEventActive(liveEventState) || isEventPosting) return;
    const title = (eventPostTitleInput?.value || '').trim();
    const content = (eventPostContentInput?.value || '').trim();
    if (!title || title.length > EVENT_POST_TITLE_MAX) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(eventPostFeedback, `タイトルを1〜${EVENT_POST_TITLE_MAX}文字で入力してください。`, true);
      return;
    }
    if (!content || content.length > EVENT_POST_BODY_MAX) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(eventPostFeedback, `本文を1〜${EVENT_POST_BODY_MAX}文字で入力してください。`, true);
      return;
    }

    isEventPosting = true;
    setEventInlineFeedback(eventPostFeedback, '');
    updateEventFormCounters();
    try {
      const res = await createEventPost({
        eventSessionId: liveEventState.sessionId,
        title,
        content,
        authorName: profile.username || '運営者',
      });
      if (eventPostTitleInput) eventPostTitleInput.value = '';
      if (eventPostContentInput) eventPostContentInput.value = '';
      if (res?.post && res.post.postId) {
        eventRawPosts = [res.post, ...eventRawPosts.filter((p) => p.postId !== res.post.postId)];
        rebuildEventFeedFromRaw();
        renderEventFeed();
      }
      playSaveSound(profile.volume);
      setEventInlineFeedback(eventPostFeedback, 'イベントに書き込みました！', false);
    } catch (err) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(eventPostFeedback, err instanceof Error ? err.message : '書き込みに失敗しました。', true);
    } finally {
      isEventPosting = false;
      updateEventFormCounters();
    }
  });
}
if (eventCrateForm) {
  eventCrateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!isAdminAuthenticated || !isEventActive(liveEventState) || isEventDistributingCrate) return;
    isEventDistributingCrate = true;
    setEventInlineFeedback(eventCrateFeedback, '');
    updateEventFormCounters();
    try {
      await refreshPresenceFromServer().catch(() => {});
      renderEventParticipants();
      const onlineParticipants = getLiveEventOnlineParticipants();
      const validation = validateCrateDistributionInput({
        crateId: eventCrateSelect?.value || '',
        count: eventCrateCountInput?.value || 1,
        targetMode: eventCrateTargetMode?.value || 'online_all',
        targetVisitorId: eventCratePlayerSelect?.value || '',
        onlineParticipants,
      });
      if (!validation.ok) {
        playErrorSound(profile.volume);
        setEventInlineFeedback(eventCrateFeedback, validation.error, true);
        return;
      }

      const actorId = (await ensureAdminFirestoreRecord(profile.username || '運営者')) || getAdminCommandActorId();
      if (!actorId) {
        throw new Error('管理者IDが確認できませんでした。再認証してください。');
      }
      const drafts = buildEventCrateCommandDrafts({
        crate: validation.crate,
        count: validation.count,
        targets: validation.targets,
        issuerVisitorId: actorId,
        issuerName: profile.username || '運営者',
        nowMs: getSyncedNowMs(),
      });
      if (drafts.length === 0) {
        throw new Error('配布データを作成できませんでした。');
      }

      const writtenIds = await submitAdminCommandDocs(drafts);
      const writtenSet = new Set(writtenIds);
      const selfVisitorId = getSelfVisitorId();
      drafts.forEach((d) => {
        if (!writtenSet.has(d.commandId)) return;
        if (d.targetVisitorId === selfVisitorId || d.targetVisitorId === actorId) {
          if (!executedAdminCommandIds.has(d.commandId)) {
            markAdminCommandExecuted(d.commandId);
            giftAdminCrateToLocalPlayer(d.ballId, d.ballName, d.durationSec, d.issuerName);
          }
        }
      });

      const sentCount = writtenIds.length;
      if (sentCount === 0) {
        throw new Error('クレートの配布送信に失敗しました。');
      }
      playSaveSound(profile.volume);
      const targetDesc =
        validation.targetMode === 'online_all'
          ? `オンライン全員（${sentCount}人）`
          : `${validation.targets[0]?.username || '対象プレイヤー'}`;
      setEventInlineFeedback(
        eventCrateFeedback,
        `🎁 ${targetDesc}に「${validation.crate.name} ×${validation.count}」を配布しました！`,
        false
      );
    } catch (err) {
      playErrorSound(profile.volume);
      setEventInlineFeedback(
        eventCrateFeedback,
        err instanceof Error ? err.message : 'クレートの配布に失敗しました。',
        true
      );
    } finally {
      isEventDistributingCrate = false;
      updateEventFormCounters();
    }
  });
}

// Real-Time Presence Modal (👥) & Heartbeat Lifecycle
let latestPresenceRecords = [];
let hasReceivedPresenceSnapshot = false;
let unsubscribePresence = null;
let presenceRefreshTimer = null;
let presenceHeartbeatTimer = null;
let presenceMidnightTimer = null;

function formatPresenceTime(isoString) {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('ja-JP', {
      timeZone: 'Asia/Tokyo',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return '';
  }
}

function buildPresenceListItem(record, showOnlineStyle) {
  const li = document.createElement('li');
  li.className = 'presence-item';

  const main = document.createElement('div');
  main.className = 'presence-item-main';

  const dot = document.createElement('span');
  dot.className = record.activeNow ? 'presence-dot-online' : 'presence-dot-offline';
  dot.setAttribute('aria-hidden', 'true');
  main.appendChild(dot);

  const nameEl = document.createElement('span');
  nameEl.className = 'presence-item-name';
  nameEl.textContent = record.username || 'プレイヤー';
  main.appendChild(nameEl);

  if (record.isAdminVerified) {
    main.appendChild(createVerifiedBadgeElement());
  }

  if (record.isSelf) {
    const selfTag = document.createElement('span');
    selfTag.className = 'presence-self-tag';
    selfTag.textContent = 'あなた';
    main.appendChild(selfTag);
  }

  li.appendChild(main);

  const meta = document.createElement('span');
  meta.className = 'presence-item-meta';
  if (showOnlineStyle || record.activeNow) {
    meta.textContent = 'オンライン';
  } else {
    const timeStr = formatPresenceTime(record.lastLoginAt || record.lastSeenAt);
    meta.textContent = timeStr ? `${timeStr} ログイン` : '本日ログイン';
  }
  li.appendChild(meta);

  return li;
}

function updateChristmasEventWidget(todayLoginsList = null) {
  const split =
    Array.isArray(todayLoginsList)
      ? null
      : splitPresenceRecords(latestPresenceRecords, getSyncedNowMs(), getSelfVisitorId());
  const logins = Array.isArray(todayLoginsList) ? todayLoginsList : split.todayLogins;
  if (split) {
    if (presenceOnlineCount) presenceOnlineCount.textContent = `${split.onlineUsers.length}人`;
    if (presenceTodayCount) presenceTodayCount.textContent = `${logins.length}人`;
  }
  const validChristmasLogins = logins.filter((r) => r && r.username !== 'プレイヤー1');
  const christmasCount = validChristmasLogins.length;
  const isChristmasReached = christmasCount >= 10;
  if (christmasProgressBar) {
    const pct = Math.min(100, Math.round((christmasCount / 10) * 100));
    christmasProgressBar.style.width = `${pct}%`;
  }
  if (christmasProgressText) {
    christmasProgressText.textContent = `${christmasCount} / 10 人`;
  }
  if (christmasProgressWrap) {
    christmasProgressWrap.classList.toggle('hidden', isChristmasReached);
  }
  if (christmasAchievedBadge) {
    christmasAchievedBadge.classList.toggle('hidden', !isChristmasReached);
  }
}

function renderPresenceLists() {
  const syncedNowMs = getSyncedNowMs();
  const { todayDayKey, onlineUsers, todayLogins } = splitPresenceRecords(
    latestPresenceRecords,
    syncedNowMs,
    getSelfVisitorId()
  );

  presenceDayBadge.textContent = `${todayDayKey}（00:00更新）`;
  presenceOnlineCount.textContent = `${onlineUsers.length}人`;
  presenceTodayCount.textContent = `${todayLogins.length}人`;

  presenceOnlineList.innerHTML = '';
  if (onlineUsers.length === 0) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'presence-empty';
    emptyEl.textContent = '現在ログインしている人はいません。';
    presenceOnlineList.appendChild(emptyEl);
  } else {
    onlineUsers.forEach((record) => {
      presenceOnlineList.appendChild(buildPresenceListItem(record, true));
    });
  }

  presenceTodayList.innerHTML = '';
  if (todayLogins.length === 0) {
    const emptyEl = document.createElement('li');
    emptyEl.className = 'presence-empty';
    emptyEl.textContent = '今日ログインした人はまだいません。';
    presenceTodayList.appendChild(emptyEl);
  } else {
    todayLogins.forEach((record) => {
      presenceTodayList.appendChild(buildPresenceListItem(record, false));
    });
  }

  updateChristmasEventWidget(todayLogins);
}

function applyPresenceSnapshotRecords(records) {
  if (!Array.isArray(records)) return;
  latestPresenceRecords = records.map((rec) => ({
    ...rec,
    lastLoginAtMs: rec.lastLoginAt ? Date.parse(rec.lastLoginAt) || 0 : 0,
    lastSeenAtMs: rec.lastSeenAt ? Date.parse(rec.lastSeenAt) || 0 : 0,
  }));
  updateChristmasEventWidget();
  if (!presenceModal.classList.contains('hidden')) {
    renderPresenceLists();
  }
  if (adminCmdPlayerPicker && !adminCmdPlayerPicker.classList.contains('hidden')) {
    renderAdminCmdPlayerPicker();
  }
  if (partyInviteModal && !partyInviteModal.classList.contains('hidden')) {
    renderPartyInviteUserList();
  }
  if (isEventActive(liveEventState)) {
    renderEventParticipants();
  }
}

function stopPresenceModalSync() {
  if (presenceRefreshTimer) {
    clearInterval(presenceRefreshTimer);
    presenceRefreshTimer = null;
  }
}

function stopPresenceSubscription() {
  if (typeof unsubscribePresence === 'function') {
    try {
      unsubscribePresence();
    } catch {
      // Ignore unsubscribe error
    }
    unsubscribePresence = null;
  }
}

async function ensurePresenceSubscription() {
  if (typeof unsubscribePresence === 'function') return;
  unsubscribePresence = await subscribePresence(
    (records) => {
      hasReceivedPresenceSnapshot = true;
      latestPresenceRecords = records;
      updateChristmasEventWidget();
      if (!presenceModal.classList.contains('hidden')) {
        renderPresenceLists();
      }
      if (adminCmdPlayerPicker && !adminCmdPlayerPicker.classList.contains('hidden')) {
        renderAdminCmdPlayerPicker();
      }
      if (partyInviteModal && !partyInviteModal.classList.contains('hidden')) {
        renderPartyInviteUserList();
      }
      if (isEventActive(liveEventState)) {
        renderEventParticipants();
      }
    },
    () => {
      refreshPresenceFromServer();
    }
  );
}

async function triggerPresenceHeartbeat() {
  syncSelfTradeMeta();
  const data = await sendPresenceHeartbeat(profile.username);
  if (data && data.record) {
    const idx = latestPresenceRecords.findIndex((item) => item.visitorId === data.record.visitorId);
    const updatedRecord = {
      ...data.record,
      lastLoginAtMs: data.record.lastLoginAt ? Date.parse(data.record.lastLoginAt) || 0 : 0,
      lastSeenAtMs: data.record.lastSeenAt ? Date.parse(data.record.lastSeenAt) || 0 : 0,
    };
    if (idx >= 0) {
      latestPresenceRecords = [
        ...latestPresenceRecords.slice(0, idx),
        updatedRecord,
        ...latestPresenceRecords.slice(idx + 1),
      ];
    } else {
      latestPresenceRecords = [updatedRecord, ...latestPresenceRecords];
    }
    updateChristmasEventWidget();
    if (!presenceModal.classList.contains('hidden')) {
      renderPresenceLists();
    }
  }
  return data;
}

async function refreshPresenceFromServer() {
  try {
    const snapshot = await fetchPresenceSnapshot();
    if (snapshot && Array.isArray(snapshot.records)) {
      applyPresenceSnapshotRecords(snapshot.records);
    }
  } catch {
    // Keep current list on transient polling error
  }
}

async function openPresenceModal() {
  playOpenSound(profile.volume);
  stopPresenceModalSync();
  presenceModal.classList.remove('hidden');
  presenceDayBadge.textContent = `${getJstDateParts(getSyncedNowMs()).dayKey}（00:00更新）`;
  renderPresenceLists();

  triggerPresenceHeartbeat().catch(() => {});
  refreshPresenceFromServer();
  ensurePresenceSubscription().catch(() => {});

  // Recalculate online window & midnight rollover smoothly without overwriting live onSnapshot
  presenceRefreshTimer = setInterval(() => {
    if (!presenceModal.classList.contains('hidden')) {
      renderPresenceLists();
    }
  }, 5000);
}

function closePresenceModal() {
  if (presenceModal.classList.contains('hidden')) return;
  playClickSound(profile.volume);
  stopPresenceModalSync();
  presenceModal.classList.add('hidden');
  if (
    (!adminCommandModal || adminCommandModal.classList.contains('hidden')) &&
    (!partyInviteModal || partyInviteModal.classList.contains('hidden'))
  ) {
    stopPresenceSubscription();
  }
}

function scheduleJstMidnightRollover() {
  if (presenceMidnightTimer) {
    clearTimeout(presenceMidnightTimer);
  }
  const waitMs = Math.max(1000, getMsUntilNextJstMidnight(getSyncedNowMs()) + 500);
  presenceMidnightTimer = setTimeout(() => {
    if (document.visibilityState !== 'hidden') {
      triggerPresenceHeartbeat().catch(() => {});
    }
    updateChristmasEventWidget();
    refreshUnclaimedEndlessRewards();
    if (currentScreen === 'endless') {
      renderEndlessScreen();
    }
    if (!presenceModal.classList.contains('hidden')) {
      renderPresenceLists();
    }
    scheduleJstMidnightRollover();
  }, waitMs);
}

function startPresenceLifecycle() {
  registerActiveTab();
  refreshPresenceFromServer().catch(() => {});
  triggerPresenceHeartbeat().catch(() => {});
  if (presenceHeartbeatTimer) {
    clearInterval(presenceHeartbeatTimer);
  }
  presenceHeartbeatTimer = setInterval(() => {
    if (document.visibilityState !== 'hidden') {
      triggerPresenceHeartbeat().catch(() => {});
    } else {
      registerActiveTab();
    }
  }, PRESENCE_HEARTBEAT_INTERVAL_MS);
  scheduleJstMidnightRollover();
}

let didUnloadCurrentTab = false;
function handleTabUnload() {
  if (currentPartyRoom) {
    sendPartyUnloadLeave();
  }
  if (currentScreen === 'battle' && battleState && !battleState.isParty && battleState.turn !== 'finished') {
    saveActiveBattleSnapshot();
  }
  saveProfileOnBackground(profile);
  if (didUnloadCurrentTab) return;
  didUnloadCurrentTab = true;
  const isLastTab = unregisterActiveTab();
  if (isLastTab) {
    sendPresenceLeave();
  }
}

openPresenceBtn.addEventListener('click', openPresenceModal);
presenceXBtn.addEventListener('click', closePresenceModal);
presenceCloseBtn.addEventListener('click', closePresenceModal);
presenceModal.addEventListener('click', (e) => {
  if (e.target === presenceModal) closePresenceModal();
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    saveProfileOnBackground(profile);
    if (currentScreen === 'battle' && battleState && !battleState.isParty && battleState.turn !== 'finished') {
      saveActiveBattleSnapshot();
    }
    return;
  }
  if (document.visibilityState === 'visible') {
    lastBoostTickAt = Date.now();
    didUnloadCurrentTab = false;
    registerActiveTab();
    triggerPresenceHeartbeat().catch(() => {});
    refreshUnclaimedEndlessRewards();
    if (!presenceModal.classList.contains('hidden')) {
      renderPresenceLists();
    }
    renderBoostTimerWidget();
  }
});

function tickBoostTimer() {
  const now = Date.now();
  const dt = Math.max(0, Math.min(1000, now - lastBoostTickAt));
  lastBoostTickAt = now;
  const running = isMatchBoostRunning();

  if (!profile.activeCoinBoost && !profile.activePresentBoost) {
    renderBoostTimerWidget();
    return;
  }

  let nextProfile = profile;
  let anyChanged = false;
  let anyExpired = false;

  if (profile.activeCoinBoost) {
    const coinRes = tickActiveCoinBoost(profile.activeCoinBoost, dt, running);
    if (coinRes.changed) {
      nextProfile = { ...nextProfile, activeCoinBoost: coinRes.activeCoinBoost };
      anyChanged = true;
      if (coinRes.expired) {
        anyExpired = true;
        showAdminGrantToast('コインブーストの効果時間が終了しました');
      }
    }
  }

  if (profile.activePresentBoost) {
    const presentRes = tickActivePresentBoost(profile.activePresentBoost, dt, running);
    if (presentRes.changed) {
      nextProfile = { ...nextProfile, activePresentBoost: presentRes.activePresentBoost };
      anyChanged = true;
      if (presentRes.expired) {
        anyExpired = true;
        showAdminGrantToast('プレゼントブーストの効果時間が終了しました');
      }
    }
  }

  if (anyChanged) {
    profile = nextProfile;
    if (anyExpired || now - lastBoostSaveAt >= 2000) {
      saveProfile(profile);
      lastBoostSaveAt = now;
    }
    if (anyExpired && currentScreen === 'equip' && equipMode === 'items') {
      renderEquipItemsPanel();
    }
  }
  renderBoostTimerWidget();
}

window.addEventListener('pagehide', handleTabUnload);
window.addEventListener('beforeunload', handleTabUnload);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    didUnloadCurrentTab = false;
    registerActiveTab();
    triggerPresenceHeartbeat().catch(() => {});
  }
});
window.addEventListener('resize', () => {
  if (currentScreen === 'battle' && battleState) {
    positionEatenUnitsAtEaterMouth();
  }
});

// =========================================================================
// Real-Time Trade Plaza (Online & Offline Coin Marketplace - GitHub Ready)
// =========================================================================
const completedTradeSessionIds = new Set();
let tradeSelfBubbleTimer = null;
let tradePartnerBubbleTimer = null;
let lastTradeSelfBubbleAt = 0;
let lastTradePartnerBubbleAt = 0;
let isTradeCompleting = false;

function saveTradeMutesToStorage() {
  try {
    localStorage.setItem(TRADE_MUTES_STORAGE_KEY, JSON.stringify(tradeMuteMap));
  } catch {
    // Ignore storage quota errors
  }
}

function syncSelfTradeMeta({ force = false } = {}) {
  syncTradeClientMeta({
    username: profile.username,
    highestRarity: getPlayerHighestRarity(profile, BALL_CATALOG),
    rarityCounts: getAllRarityCounts(profile, BALL_CATALOG),
    tradeRequestsEnabled: profile.tradeRequestsEnabled !== false,
    partyInvitesEnabled: profile.partyInvitesEnabled !== false,
    force,
  }).catch(() => {});
}

function showTradeFeedback(message, isError = false) {
  if (!tradeStatusMsg) return;
  if (tradeFeedbackTimer) {
    clearTimeout(tradeFeedbackTimer);
    tradeFeedbackTimer = null;
  }
  if (!message) {
    tradeStatusMsg.classList.add('hidden');
    tradeStatusMsg.textContent = '';
    return;
  }
  tradeStatusMsg.textContent = message;
  tradeStatusMsg.classList.remove('hidden', 'equip-feedback-error', 'equip-feedback-success');
  tradeStatusMsg.classList.add(isError ? 'equip-feedback-error' : 'equip-feedback-success');
  tradeFeedbackTimer = setTimeout(() => {
    if (tradeStatusMsg) tradeStatusMsg.classList.add('hidden');
  }, 4200);
}

function setTradePlazaMode(mode) {
  tradePlazaMode = mode === 'offline' ? 'offline' : 'online';
  const isOnline = tradePlazaMode === 'online';
  if (tradeTabOnlineBtn) {
    tradeTabOnlineBtn.classList.toggle('is-active', isOnline);
    tradeTabOnlineBtn.setAttribute('aria-selected', isOnline ? 'true' : 'false');
  }
  if (tradeTabOfflineBtn) {
    tradeTabOfflineBtn.classList.toggle('is-active', !isOnline);
    tradeTabOfflineBtn.setAttribute('aria-selected', !isOnline ? 'true' : 'false');
  }
  if (tradeOnlinePanelEl) {
    tradeOnlinePanelEl.classList.toggle('hidden', !isOnline);
  }
  if (tradeOfflinePanelEl) {
    tradeOfflinePanelEl.classList.toggle('hidden', isOnline);
  }
  if (tradePlazaSubtitleEl) {
    tradePlazaSubtitleEl.textContent = isOnline
      ? 'オンラインのプレイヤーとリアルタイム交換！'
      : 'コインでボール・クレートを売買！売れたコインは🎁から受取れます。';
  }
  if (isOnline) {
    renderTradeOnlineList();
  } else {
    renderOfflineMarketGrid();
  }
}

function stopTradeOnlinePlayersSubscription() {
  if (typeof unsubscribeTradeOnline === 'function') {
    try {
      unsubscribeTradeOnline();
    } catch {
      // Ignore
    }
    unsubscribeTradeOnline = null;
  }
}

async function startTradePlazaSubscriptions() {
  syncSelfTradeMeta({ force: true });
  if (!unsubscribeTradeOnline) {
    unsubscribeTradeOnline = await subscribeTradeOnlinePlayers(
      (players) => {
        tradeOnlinePlayers = Array.isArray(players) ? players : [];
        if (currentScreen === 'trade' && tradePlazaMode === 'online') {
          renderTradeOnlineList();
        }
      },
      () => {}
    );
  }
  if (!unsubscribeMarket) {
    unsubscribeMarket = await subscribeMarketListings(
      (items) => {
        marketListings = Array.isArray(items) ? items : [];
        refreshUnclaimedEndlessRewards();
        if (currentScreen === 'trade' && tradePlazaMode === 'offline') {
          renderOfflineMarketGrid();
        }
      },
      () => {}
    );
  }
}

async function startGlobalTradeAndMarketLifecycle() {
  if (!unsubscribeTradeLifecycle) {
    unsubscribeTradeLifecycle = await subscribeTradeLifecycle({
      onRequest: (req) => handleIncomingTradeRequestEvent(req),
      onRequestDeclined: (payload) => {
        isTradeRequestBusy = false;
        showTradeFeedback(
          payload.reason === 'blocked'
            ? `${payload.responderName || '相手'}さんに5分間拒否されました。`
            : `${payload.responderName || '相手'}さんにトレードリクエストを拒否されました。`,
          true
        );
        playErrorSound(profile.volume);
        if (currentScreen === 'trade') {
          renderTradeOnlineList();
        }
      },
      onSessionUpdate: (session) => handleTradeSessionSync(session),
      onSessionCancelled: (payload) => {
        if (activeTradeSession && activeTradeSession.tradeId === payload.tradeId) {
          const selfId = getPartyClientId();
          closeActiveTradeRoom({
            playSound: payload.cancelledBy !== selfId,
            notifyMessage:
              payload.cancelledBy === selfId
                ? 'トレードを終了しました。'
                : '相手がトレードを拒否/キャンセルしました。',
          });
        }
      },
      onSessionCompleted: (session) => handleTradeCompletedEvent(session),
    });
  }
  if (!unsubscribeMarket) {
    unsubscribeMarket = await subscribeMarketListings(
      (items) => {
        marketListings = Array.isArray(items) ? items : [];
        refreshUnclaimedEndlessRewards();
        if (currentScreen === 'trade' && tradePlazaMode === 'offline') {
          renderOfflineMarketGrid();
        }
      },
      () => {}
    );
  }
  fetchMarketListings()
    .then((items) => {
      if (Array.isArray(items)) {
        marketListings = items;
        refreshUnclaimedEndlessRewards();
        if (currentScreen === 'trade' && tradePlazaMode === 'offline') {
          renderOfflineMarketGrid();
        }
      }
    })
    .catch(() => {});
}

function renderTradeOnlineList() {
  if (!tradeOnlineList) return;
  if (tradeOnlineCountEl) {
    tradeOnlineCountEl.textContent = `${tradeOnlinePlayers.length}人`;
  }
  tradeOnlineList.innerHTML = '';

  if (tradeOnlinePlayers.length === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'trade-empty-online';
    emptyEl.textContent = '現在トレード可能なオンラインプレイヤーがいません。';
    tradeOnlineList.appendChild(emptyEl);
    return;
  }

  tradeOnlinePlayers.forEach((player) => {
    const row = document.createElement('div');
    row.className = 'trade-player-row';
    row.setAttribute('role', 'listitem');

    const info = document.createElement('div');
    info.className = 'trade-player-info';

    const avatar = document.createElement('canvas');
    avatar.width = GRID_SIZE;
    avatar.height = GRID_SIZE;
    avatar.className = 'pixelated trade-player-avatar';
    renderAvatarCanvas(avatar, createDefaultPixels());
    info.appendChild(avatar);

    const meta = document.createElement('div');
    meta.className = 'trade-player-meta';

    const nameLine = document.createElement('div');
    nameLine.className = 'trade-player-name';
    nameLine.textContent = player.username || 'プレイヤー';
    if (player.isAdminVerified) {
      nameLine.appendChild(createVerifiedBadgeElement());
    }
    meta.appendChild(nameLine);

    const rarityInfo = RARITY_STYLES[player.highestRarity] || RARITY_STYLES.common;
    const rarityPill = document.createElement('span');
    rarityPill.className = 'trade-player-rarity';
    rarityPill.textContent = `最高: ${rarityInfo.label}`;
    rarityPill.style.background = rarityInfo.cardBg || '#e2e8f0';
    meta.appendChild(rarityPill);

    info.appendChild(meta);
    row.appendChild(info);

    const reqBtn = document.createElement('button');
    reqBtn.type = 'button';
    reqBtn.className = 'arcade-btn-sm btn-green';
    const isOff = player.tradeRequestsEnabled === false;
    const muteKey = player.visitorId || player.clientId;
    const isMuted =
      isTradeBlockedForSender(muteKey, tradeMuteMap) ||
      isTradeBlockedForSender(player.clientId, tradeMuteMap);
    if (isOff) {
      reqBtn.textContent = '受信OFF';
      reqBtn.disabled = true;
    } else if (isMuted) {
      reqBtn.textContent = '拒否設定中';
      reqBtn.disabled = true;
    } else if (isTradeRequestBusy || activeTradeSession) {
      reqBtn.textContent = '送信中...';
      reqBtn.disabled = true;
    } else {
      reqBtn.textContent = '🤝 トレード申請';
      reqBtn.addEventListener('click', () => handleSendTradeRequestToPlayer(player));
    }

    row.appendChild(reqBtn);
    tradeOnlineList.appendChild(row);
  });
}

function openTradeGuideModal() {
  if (!tradeGuideModal) return;
  playOpenSound(profile.volume);
  tradeGuideModal.classList.remove('hidden');
}

function closeTradeGuideModal({ playSound = true } = {}) {
  if (!tradeGuideModal || tradeGuideModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  tradeGuideModal.classList.add('hidden');
}

function openMarketCrateDetailModal(crateId) {
  if (!marketCrateDetailModal) return;
  const spec = getCrateSpec(crateId);
  if (!spec) return;
  if (marketCrateDetailNameEl) {
    marketCrateDetailNameEl.textContent = `${spec.icon || '🎁'} ${spec.name}`;
  }
  if (marketCrateDetailSvgEl) {
    marketCrateDetailSvgEl.innerHTML = getCrateSvg(spec.id);
  }
  if (marketCrateDetailDescEl) {
    marketCrateDetailDescEl.textContent = spec.description || spec.shortDesc || '';
  }
  if (marketCrateDetailDropsEl) {
    marketCrateDetailDropsEl.innerHTML = '';
    (spec.drops || []).forEach((drop) => {
      const bSpec = resolveBallSpec(drop.ballId, BALL_CATALOG);
      const rInfo = bSpec ? (RARITY_STYLES[bSpec.rarity] || RARITY_STYLES.common) : RARITY_STYLES.common;
      const row = document.createElement('div');
      row.className = 'market-crate-drop-row';
      row.innerHTML = `
        <div class="market-crate-drop-left">
          <div class="market-crate-drop-thumb" style="background: ${rInfo.cardBg || '#e2e8f0'};">${bSpec?.svg || ''}</div>
          <span>${bSpec?.name || drop.ballId}</span>
        </div>
        <span class="market-crate-drop-rate">${drop.label || `${Math.round((drop.rate || 0) * 10000) / 100}%`}</span>
      `;
      marketCrateDetailDropsEl.appendChild(row);
    });
  }
  playOpenSound(profile.volume);
  marketCrateDetailModal.classList.remove('hidden');
}

function closeMarketCrateDetailModal({ playSound = true } = {}) {
  if (!marketCrateDetailModal || marketCrateDetailModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  marketCrateDetailModal.classList.add('hidden');
}

function getCurrentPriceRangeBounds() {
  const val = marketPriceRangeEl ? marketPriceRangeEl.value : 'all';
  if (val === '500-1000') return { minPrice: 500, maxPrice: 1000 };
  if (val === '1001-5000') return { minPrice: 1001, maxPrice: 5000 };
  if (val === '5001-10000') return { minPrice: 5001, maxPrice: 10000 };
  if (val === '10000-50000') return { minPrice: 10000, maxPrice: 50000 };
  if (val === '50000-100000') return { minPrice: 50000, maxPrice: 100000 };
  if (val === '100000+') return { minPrice: 100000, maxPrice: null };
  return { minPrice: null, maxPrice: null };
}

function renderOfflineMarketGrid() {
  if (!marketListingsGrid) return;
  const selfVisitorId = getSelfVisitorId();
  const activeCountForMe = countActiveSellerListings(marketListings, selfVisitorId);
  if (marketMyCountEl) {
    marketMyCountEl.textContent = String(activeCountForMe);
  }
  if (marketOpenSellBtn) {
    marketOpenSellBtn.disabled = activeCountForMe >= MAX_MARKET_LISTINGS_PER_PLAYER;
    marketOpenSellBtn.textContent =
      activeCountForMe >= MAX_MARKET_LISTINGS_PER_PLAYER
        ? '出品上限 (5/5)'
        : '＋ 出品する';
  }
  if (marketClaimGiftBtn && marketClaimableCountEl) {
    marketClaimableCountEl.textContent = String(unclaimedMarketSales.length);
    marketClaimGiftBtn.classList.toggle('hidden', unclaimedMarketSales.length <= 0);
  }

  const { minPrice, maxPrice } = getCurrentPriceRangeBounds();
  const filtered = filterAndSortMarketListings(marketListings, {
    rarity: marketRarityFilterEl ? marketRarityFilterEl.value : 'all',
    minPrice,
    maxPrice,
    sortBy: marketPriceSortEl ? marketPriceSortEl.value : 'newest',
    onlyMine: Boolean(marketMineOnlyToggle && marketMineOnlyToggle.checked),
    selfVisitorId,
  });

  if (marketListingCountEl) {
    marketListingCountEl.textContent = `${filtered.length}件`;
  }
  marketListingsGrid.innerHTML = '';

  if (filtered.length === 0) {
    const emptyEl = document.createElement('div');
    emptyEl.className = 'trade-empty-online';
    emptyEl.textContent = '条件に一致する出品がありません。自分で出品してみよう！';
    marketListingsGrid.appendChild(emptyEl);
    return;
  }

  filtered.forEach((listing) => {
    const isCrate =
      listing.itemType === 'crate' || listing.ballRarity === 'crate' || isMarketCrateId(listing.ballId);
    const crateSpec = isCrate ? getCrateSpec(listing.ballId) : null;
    const spec = isCrate ? null : resolveBallSpec(listing.ballId, BALL_CATALOG);
    if (!isCrate && !spec) return;
    if (isCrate && !crateSpec) return;

    const isMine = listing.sellerVisitorId === selfVisitorId;
    const rarityInfo = isCrate
      ? { label: 'クレート', cardBg: '#fef3c7' }
      : RARITY_STYLES[spec.rarity] || RARITY_STYLES.common;
    const scaled = spec ? computeScaledStatsForLevel(spec.hp, spec.atk, listing.ballLevel) : null;
    const displayName = isCrate ? crateSpec.name : spec.name;

    const card = document.createElement('div');
    card.className = `market-item-card ${isMine ? 'is-mine' : ''}`;
    card.style.background = rarityInfo.cardBg || '#f1f5f9';
    card.setAttribute('role', 'listitem');

    const topRow = document.createElement('div');
    topRow.className = 'market-item-top';

    const rarityTag = document.createElement('span');
    rarityTag.className = 'market-rarity-tag';
    rarityTag.textContent = rarityInfo.label;

    const lvTag = document.createElement('span');
    lvTag.className = 'market-level-tag';
    lvTag.textContent = isCrate ? '🎁 開封可' : `Lv.${listing.ballLevel}`;

    topRow.appendChild(rarityTag);
    topRow.appendChild(lvTag);
    card.appendChild(topRow);

    // Item image button (clickable -> opens ball or crate description modal)
    const imgBtn = document.createElement('button');
    imgBtn.type = 'button';
    imgBtn.className = 'market-ball-img-btn';
    imgBtn.title = `${displayName} の説明を見る`;
    imgBtn.setAttribute('aria-label', `${displayName} の説明を見る`);
    imgBtn.innerHTML = isCrate ? getCrateSvg(listing.ballId) : spec.svg || '';
    imgBtn.addEventListener('click', () => {
      if (isCrate) {
        openMarketCrateDetailModal(listing.ballId);
      } else {
        openBallDetailModal({
          ...spec,
          hp: scaled.hp,
          atk: scaled.atk,
          level: listing.ballLevel,
          isCloned: false,
          _forceDisplaySpec: true,
        });
      }
    });
    card.appendChild(imgBtn);

    // Price directly beneath image
    const priceEl = document.createElement('div');
    priceEl.className = 'market-price-tag';
    priceEl.textContent = `🪙 ${Number(listing.priceCoins || 0).toLocaleString()} コイン`;
    card.appendChild(priceEl);

    const nameEl = document.createElement('div');
    nameEl.className = 'market-item-name';
    nameEl.textContent = displayName;
    card.appendChild(nameEl);

    const sellerEl = document.createElement('div');
    sellerEl.className = 'market-seller-name';
    sellerEl.textContent = isMine ? 'あなたの出品' : `出品: ${listing.sellerName || 'プレイヤー'}`;
    if (!isMine && listing.sellerIsAdminVerified) {
      sellerEl.appendChild(createVerifiedBadgeElement());
    }
    card.appendChild(sellerEl);

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `arcade-btn-sm market-item-action-btn ${isMine ? 'btn-danger' : 'btn-green'}`;
    let lockHintEl = null;
    if (isMine) {
      actionBtn.textContent = '↩️ 取り下げる';
      actionBtn.addEventListener('click', () => handleCancelMarketListing(listing));
    } else {
      const buyCheck = canBuyerPurchaseMarketListing(profile, listing, selfVisitorId, BALL_CATALOG);
      if (buyCheck.ok) {
        actionBtn.textContent = '🛒 買う';
        actionBtn.disabled = isMarketActionBusy;
        actionBtn.addEventListener('click', () => openMarketBuyConfirmModal(listing));
      } else if (buyCheck.reason === 'rarity_count_low') {
        const reqCount = buyCheck.requiredCount || getRequiredMarketCopiesForRarity(buyCheck.rarity, buyCheck.itemType);
        const unitWord = reqCount === 4 ? '体' : '個';
        actionBtn.textContent = `🔒 ${buyCheck.ownedInRarity}/${reqCount}${unitWord}未満`;
        actionBtn.disabled = true;
        actionBtn.title = buyCheck.error;
        lockHintEl = document.createElement('div');
        lockHintEl.className = 'market-rarity-lock-hint';
        lockHintEl.textContent = `※同レア${reqCount}${unitWord}以上で解禁`;
      } else if (buyCheck.reason === 'insufficient_coins') {
        actionBtn.textContent = 'コイン不足';
        actionBtn.disabled = true;
        actionBtn.title = buyCheck.error;
      } else {
        actionBtn.textContent = '購入不可';
        actionBtn.disabled = true;
      }
    }
    card.appendChild(actionBtn);
    if (lockHintEl) {
      card.appendChild(lockHintEl);
    }

    marketListingsGrid.appendChild(card);
  });
}

function renderMarketSellPresets(minPrice = MIN_MARKET_PRICE) {
  if (!marketSellPresetsEl) return;
  const min = Math.max(MIN_MARKET_PRICE, Number(minPrice) || MIN_MARKET_PRICE);
  const presets = getMarketPricePresetsForMin(min);
  marketSellPresetsEl.innerHTML = '';
  presets.forEach((val) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'arcade-btn-sm market-price-preset-btn';
    btn.dataset.marketPrice = String(val);
    btn.textContent = val >= 10000 ? `${val.toLocaleString()} (${formatMarketCoinShort(val)})` : val.toLocaleString();
    btn.addEventListener('click', () => {
      playClickSound(profile.volume);
      if (marketSellPriceInput) marketSellPriceInput.value = String(val);
      setMarketSellError('');
      updateMarketSellSelectedPreview();
    });
    marketSellPresetsEl.appendChild(btn);
  });
}

function updateMarketSellMinUi(rarity = 'common', itemType = 'ball', { adjustValue = false } = {}) {
  const minPrice = getMinMarketPrice(rarity, itemType);
  if (marketSellMinBadgeEl) {
    const shortStr = minPrice >= 1000 ? ` (${formatMarketCoinShort(minPrice)})` : '';
    marketSellMinBadgeEl.textContent = `最低 ${minPrice.toLocaleString()}🪙${shortStr}`;
  }
  if (marketSellPriceInput) {
    marketSellPriceInput.min = String(minPrice);
    if (adjustValue) {
      const curr = Number(marketSellPriceInput.value) || 0;
      if (curr < minPrice) {
        marketSellPriceInput.value = String(minPrice);
      }
    }
  }
  renderMarketSellPresets(minPrice);
  return minPrice;
}

function updateMarketSellSelectedPreview() {
  if (!marketSellSelectedPreview || !marketSellSubmitBtn) return;
  if (!selectedMarketSellBallId) {
    marketSellSelectedPreview.classList.remove('has-ball');
    marketSellSelectedPreview.innerHTML = '出品する商品を上の一覧から選んでください';
    marketSellSubmitBtn.disabled = true;
    return;
  }

  const isCrate = selectedMarketSellItemType === 'crate' || isMarketCrateId(selectedMarketSellBallId);
  if (isCrate) {
    const crateSpec = getCrateSpec(selectedMarketSellBallId);
    const ownedQty = normalizeCrates(profile.crates)[selectedMarketSellBallId] || 0;
    const minPrice = getMinMarketPrice('crate', 'crate');
    marketSellSelectedPreview.classList.add('has-ball');
    marketSellSelectedPreview.innerHTML = `
      <div class="market-sell-selected-thumb">${getCrateSvg(selectedMarketSellBallId)}</div>
      <div>
        <div>${crateSpec.name} <span style="font-size:11px;color:#475569;">(クレート / 所持 ${ownedQty}個)</span></div>
        <div style="font-size:11px;color:#64748b;">最低価格 ${minPrice.toLocaleString()}🪙以上で設定してください</div>
      </div>
    `;
    const priceCheck = validateMarketPrice(marketSellPriceInput ? marketSellPriceInput.value : 0, 'crate', 'crate');
    marketSellSubmitBtn.disabled = !priceCheck.valid || isMarketActionBusy;
    return;
  }

  const spec = resolveBallSpec(selectedMarketSellBallId, BALL_CATALOG);
  if (!spec) {
    marketSellSelectedPreview.classList.remove('has-ball');
    marketSellSelectedPreview.innerHTML = '出品する商品を上の一覧から選んでください';
    marketSellSubmitBtn.disabled = true;
    return;
  }
  const lv = Math.max(1, Math.floor(Number(profile.ballLevels?.[spec.id]) || 1));
  const rarityInfo = RARITY_STYLES[spec.rarity] || RARITY_STYLES.common;
  const minPrice = getMinMarketPrice(spec.rarity, 'ball');
  marketSellSelectedPreview.classList.add('has-ball');
  marketSellSelectedPreview.innerHTML = `
    <div class="market-sell-selected-thumb">${spec.svg || ''}</div>
    <div>
      <div>${spec.name} <span style="font-size:11px;color:#475569;">(${rarityInfo.label} / Lv.${lv})</span></div>
      <div style="font-size:11px;color:#64748b;">最低価格 ${minPrice.toLocaleString()}🪙以上で設定してください</div>
    </div>
  `;
  const priceCheck = validateMarketPrice(marketSellPriceInput ? marketSellPriceInput.value : 0, spec.rarity, 'ball');
  marketSellSubmitBtn.disabled = !priceCheck.valid || isMarketActionBusy;
}

function setMarketSellError(msg) {
  if (!marketSellErrorEl) return;
  if (!msg) {
    marketSellErrorEl.textContent = '';
    marketSellErrorEl.classList.add('hidden');
    return;
  }
  marketSellErrorEl.textContent = msg;
  marketSellErrorEl.classList.remove('hidden');
}

function renderMarketSellGrid() {
  if (!marketSellBallGrid) return;
  const isCrateTab = marketSellMode === 'crate';
  if (marketSellTabBallsBtn) {
    marketSellTabBallsBtn.classList.toggle('is-active', !isCrateTab);
    marketSellTabBallsBtn.setAttribute('aria-selected', !isCrateTab ? 'true' : 'false');
  }
  if (marketSellTabCratesBtn) {
    marketSellTabCratesBtn.classList.toggle('is-active', isCrateTab);
    marketSellTabCratesBtn.setAttribute('aria-selected', isCrateTab ? 'true' : 'false');
  }

  const activeCount = countActiveSellerListings(marketListings, getSelfVisitorId());
  marketSellBallGrid.innerHTML = '';

  if (isCrateTab) {
    const ownedCrates = normalizeCrates(profile.crates);
    Object.values(CRATE_SPECS).forEach((crateSpec) => {
      const qty = ownedCrates[crateSpec.id] || 0;
      if (qty <= 0) return;
      const minPrice = getMinMarketPrice('crate', 'crate');
      const check = validateCrateForMarketSale(crateSpec.id, profile, activeCount, minPrice);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `trade-pick-ball-card ${check.ok ? '' : 'is-disabled'} ${
        selectedMarketSellItemType === 'crate' && selectedMarketSellBallId === crateSpec.id ? 'is-selected' : ''
      }`;
      card.disabled = !check.ok;
      card.dataset.marketItemId = crateSpec.id;
      card.innerHTML = `
        <div class="card-thumb">${getCrateSvg(crateSpec.id)}</div>
        <div class="card-name">${crateSpec.name}</div>
        <span class="card-badge" style="background:#fef3c7;">所持 ${qty}個・最低500🪙</span>
      `;
      if (!check.ok && check.error) {
        card.title = check.error;
      }
      if (check.ok) {
        card.addEventListener('click', () => {
          playClickSound(profile.volume);
          selectedMarketSellItemType = 'crate';
          selectedMarketSellBallId = crateSpec.id;
          setMarketSellError('');
          marketSellBallGrid.querySelectorAll('.trade-pick-ball-card').forEach((c) => {
            c.classList.toggle('is-selected', c.dataset.marketItemId === crateSpec.id);
          });
          updateMarketSellMinUi('crate', 'crate', { adjustValue: true });
          updateMarketSellSelectedPreview();
        });
      }
      marketSellBallGrid.appendChild(card);
    });

    if (marketSellBallGrid.children.length === 0) {
      const empty = document.createElement('div');
      empty.style.gridColumn = '1 / -1';
      empty.style.textAlign = 'center';
      empty.style.padding = '20px';
      empty.style.fontWeight = '800';
      empty.style.color = '#64748b';
      empty.textContent = '出品可能なクレートがありません。';
      marketSellBallGrid.appendChild(empty);
    }
    return;
  }

  const ownedNonCloned = (profile.ownedBalls || []).filter((id) => !isClonedBallId(id));
  ownedNonCloned.forEach((ballId) => {
    const spec = resolveBallSpec(ballId, BALL_CATALOG);
    if (!spec) return;
    const minPrice = getMinMarketPrice(spec.rarity, 'ball');
    const check = validateBallForMarketSale(ballId, profile, activeCount, minPrice, BALL_CATALOG);
    const count = Math.max(0, Math.floor(Number(profile.ballCounts?.[ballId]) || 1));
    const lv = Math.max(1, Math.floor(Number(profile.ballLevels?.[ballId]) || 1));
    const rarityInfo = RARITY_STYLES[spec.rarity] || RARITY_STYLES.common;
    const minLabel = minPrice >= 1000 ? `${formatMarketCoinShort(minPrice)}〜` : `${minPrice}〜`;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `trade-pick-ball-card ${check.ok ? '' : 'is-disabled'} ${
      selectedMarketSellItemType === 'ball' && selectedMarketSellBallId === ballId ? 'is-selected' : ''
    }`;
    card.disabled = !check.ok;
    card.dataset.marketItemId = ballId;
    card.innerHTML = `
      <div class="card-thumb">${spec.svg || ''}</div>
      <div class="card-name">${spec.name}</div>
      <span class="card-badge" style="background:${rarityInfo.cardBg || '#e2e8f0'};">残${count}・Lv.${lv}・${minLabel}</span>
      ${
        check.ok
          ? ''
          : check.reason === 'rarity_count_low'
            ? `<span class="card-badge" style="background:#fee2e2;color:#b91c1c;">${check.requiredCount || 4}体以上で出品可</span>`
            : '<span class="card-badge" style="background:#fee2e2;color:#b91c1c;">出品不可</span>'
      }
    `;
    if (!check.ok && check.error) {
      card.title = check.error;
    }
    if (check.ok) {
      card.addEventListener('click', () => {
        playClickSound(profile.volume);
        selectedMarketSellItemType = 'ball';
        selectedMarketSellBallId = ballId;
        setMarketSellError('');
        marketSellBallGrid.querySelectorAll('.trade-pick-ball-card').forEach((c) => {
          c.classList.toggle('is-selected', c.dataset.marketItemId === ballId);
        });
        updateMarketSellMinUi(spec.rarity, 'ball', { adjustValue: true });
        updateMarketSellSelectedPreview();
      });
    }
    marketSellBallGrid.appendChild(card);
  });

  if (marketSellBallGrid.children.length === 0) {
    const empty = document.createElement('div');
    empty.style.gridColumn = '1 / -1';
    empty.style.textAlign = 'center';
    empty.style.padding = '20px';
    empty.style.fontWeight = '800';
    empty.style.color = '#64748b';
    empty.textContent = '出品可能な通常ボールがありません（複製ボールは出品不可）。';
    marketSellBallGrid.appendChild(empty);
  }
}

function setMarketSellTab(mode) {
  marketSellMode = mode === 'crate' ? 'crate' : 'ball';
  selectedMarketSellItemType = marketSellMode;
  selectedMarketSellBallId = '';
  setMarketSellError('');
  updateMarketSellMinUi(marketSellMode === 'crate' ? 'crate' : 'common', marketSellMode, { adjustValue: false });
  if (marketSellPriceInput) {
    marketSellPriceInput.value = String(MIN_MARKET_PRICE);
  }
  renderMarketSellGrid();
  updateMarketSellSelectedPreview();
}

function openMarketSellModal() {
  if (!marketSellModal || !marketSellBallGrid) return;
  const activeCount = countActiveSellerListings(marketListings, getSelfVisitorId());
  if (activeCount >= MAX_MARKET_LISTINGS_PER_PLAYER) {
    playErrorSound(profile.volume);
    showTradeFeedback(`同時に出品できるのは最大${MAX_MARKET_LISTINGS_PER_PLAYER}件までです。`, true);
    return;
  }
  playOpenSound(profile.volume);
  marketSellMode = 'ball';
  selectedMarketSellItemType = 'ball';
  selectedMarketSellBallId = '';
  setMarketSellError('');
  if (marketSellPriceInput) {
    marketSellPriceInput.value = String(MIN_MARKET_PRICE);
  }
  updateMarketSellMinUi('common', 'ball', { adjustValue: false });
  renderMarketSellGrid();
  updateMarketSellSelectedPreview();
  marketSellModal.classList.remove('hidden');
}

function closeMarketSellModal({ playSound = true } = {}) {
  if (!marketSellModal || marketSellModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  marketSellModal.classList.add('hidden');
  selectedMarketSellBallId = '';
  selectedMarketSellItemType = 'ball';
}

async function handleSubmitMarketSell() {
  if (isMarketActionBusy) return;
  const itemId = selectedMarketSellBallId;
  const isCrate = selectedMarketSellItemType === 'crate' || isMarketCrateId(itemId);
  const rawPrice = marketSellPriceInput ? marketSellPriceInput.value : 0;
  const activeCount = countActiveSellerListings(marketListings, getSelfVisitorId());

  const saleCheck = isCrate
    ? validateCrateForMarketSale(itemId, profile, activeCount, rawPrice)
    : validateBallForMarketSale(itemId, profile, activeCount, rawPrice, BALL_CATALOG);
  if (!saleCheck.ok) {
    playErrorSound(profile.volume);
    setMarketSellError(saleCheck.error);
    return;
  }

  const crateSpec = isCrate ? getCrateSpec(itemId) : null;
  const spec = isCrate ? null : resolveBallSpec(itemId, BALL_CATALOG);
  const ballLevel = isCrate ? 1 : saleCheck.level;
  const ballRarity = isCrate ? 'crate' : spec?.rarity || 'common';
  const displayName = isCrate ? crateSpec?.name || itemId : spec?.name || itemId;

  isMarketActionBusy = true;
  if (marketSellSubmitBtn) marketSellSubmitBtn.disabled = true;
  setMarketSellError('');

  try {
    const res = await createMarketListing({
      itemType: isCrate ? 'crate' : 'ball',
      ballId: itemId,
      ballLevel,
      ballRarity,
      priceCoins: saleCheck.price,
      sellerName: profile.username,
      sellerIsAdminVerified: isAdminAuthenticated,
    });
    if (!res.ok) {
      playErrorSound(profile.volume);
      setMarketSellError(res.error || '出品に失敗しました。');
      return;
    }

    profile = isCrate
      ? deductCrateForMarketSale(profile, itemId)
      : deductBallForMarketSale(profile, itemId);
    saveProfile(profile);
    renderHud();
    if (currentScreen === 'equip') renderEquipScreen();
    if (currentPartyRoom) syncCurrentPartyMemberProfile();
    syncSelfTradeMeta();

    if (res.listing) {
      marketListings = [res.listing, ...marketListings.filter((m) => m.listingId !== res.listing.listingId)];
    }
    closeMarketSellModal({ playSound: false });
    playSaveSound(profile.volume);
    showTradeFeedback(`🏷️ 「${displayName}」を ${saleCheck.price.toLocaleString()} コインで出品しました！`);
    renderOfflineMarketGrid();
  } finally {
    isMarketActionBusy = false;
    updateMarketSellSelectedPreview();
  }
}

async function handleCancelMarketListing(listing) {
  if (!listing || !listing.listingId || isMarketActionBusy) return;
  isMarketActionBusy = true;
  renderOfflineMarketGrid();
  try {
    const res = await cancelMarketListing({ listingId: listing.listingId });
    if (!res.ok) {
      playErrorSound(profile.volume);
      showTradeFeedback(res.error || '出品の取り下げに失敗しました。', true);
      return;
    }
    profile = applyMarketCancelForSeller(profile, listing);
    saveProfile(profile);
    renderHud();
    if (currentScreen === 'equip') renderEquipScreen();
    if (currentPartyRoom) syncCurrentPartyMemberProfile();
    syncSelfTradeMeta();

    marketListings = marketListings.map((m) =>
      m.listingId === listing.listingId ? { ...m, status: 'cancelled' } : m
    );
    playClickSound(profile.volume);
    const isCrate =
      listing.itemType === 'crate' || listing.ballRarity === 'crate' || isMarketCrateId(listing.ballId);
    const displayName = isCrate
      ? getCrateSpec(listing.ballId)?.name || listing.ballId
      : resolveBallSpec(listing.ballId, BALL_CATALOG)?.name || listing.ballId;
    showTradeFeedback(`↩️ 「${displayName}」の出品を取り下げて手持ちに戻しました。`);
    renderOfflineMarketGrid();
  } finally {
    isMarketActionBusy = false;
    renderOfflineMarketGrid();
  }
}

function openMarketBuyConfirmModal(listing) {
  if (!marketBuyConfirmModal || !listing) return;
  const isCrate =
    listing.itemType === 'crate' || listing.ballRarity === 'crate' || isMarketCrateId(listing.ballId);
  const crateSpec = isCrate ? getCrateSpec(listing.ballId) : null;
  const spec = isCrate ? null : resolveBallSpec(listing.ballId, BALL_CATALOG);
  if (!isCrate && !spec) return;
  if (isCrate && !crateSpec) return;

  pendingMarketBuyListing = listing;
  const rarityInfo = isCrate
    ? { label: 'クレート', cardBg: '#fef3c7' }
    : RARITY_STYLES[spec.rarity] || RARITY_STYLES.common;
  const minPrice = getMinMarketPrice(isCrate ? 'crate' : spec.rarity, isCrate ? 'crate' : 'ball');
  const price = Math.max(minPrice, Number(listing.priceCoins) || minPrice);
  const currentCoins = Math.max(0, Math.floor(Number(profile.coins) || 0));
  const afterCoins = currentCoins - price;
  const buyCheck = canBuyerPurchaseMarketListing(profile, listing, getSelfVisitorId(), BALL_CATALOG);

  if (marketBuyPreview) {
    marketBuyPreview.style.background = rarityInfo.cardBg || '#f1f5f9';
    const titleStr = isCrate
      ? `${crateSpec.name}（クレート）`
      : `${spec.name}（Lv.${listing.ballLevel} / ${rarityInfo.label}）`;
    const svgHtml = isCrate ? getCrateSvg(listing.ballId) : spec.svg || '';
    marketBuyPreview.innerHTML = `
      <div class="market-buy-preview-svg">${svgHtml}</div>
      <div class="market-buy-preview-name">${titleStr}</div>
      <div class="market-buy-preview-price">🪙 ${price.toLocaleString()} コイン</div>
      <div style="font-size:12px;font-weight:800;color:#334155;">出品者: ${listing.sellerName || 'プレイヤー'}</div>
    `;
  }
  if (marketBuyBalanceInfo) {
    marketBuyBalanceInfo.textContent =
      afterCoins >= 0
        ? `所持コイン: ${currentCoins.toLocaleString()} → 購入後: ${afterCoins.toLocaleString()} コイン`
        : `所持コインが不足しています（所持: ${currentCoins.toLocaleString()} / 必要: ${price.toLocaleString()}）`;
  }
  if (marketBuyErrorEl) {
    if (!buyCheck.ok && buyCheck.error) {
      marketBuyErrorEl.textContent = buyCheck.error;
      marketBuyErrorEl.classList.remove('hidden');
    } else {
      marketBuyErrorEl.classList.add('hidden');
      marketBuyErrorEl.textContent = '';
    }
  }
  if (marketBuyConfirmBtn) {
    marketBuyConfirmBtn.disabled = !buyCheck.ok || isMarketActionBusy;
  }
  playOpenSound(profile.volume);
  marketBuyConfirmModal.classList.remove('hidden');
}

function closeMarketBuyConfirmModal({ playSound = true } = {}) {
  if (!marketBuyConfirmModal || marketBuyConfirmModal.classList.contains('hidden')) return;
  if (playSound) playClickSound(profile.volume);
  marketBuyConfirmModal.classList.add('hidden');
  pendingMarketBuyListing = null;
}

async function handleConfirmMarketBuy() {
  const listing = pendingMarketBuyListing;
  if (!listing || isMarketActionBusy) return;
  const selfVisitorId = getSelfVisitorId();
  const buyCheck = canBuyerPurchaseMarketListing(profile, listing, selfVisitorId, BALL_CATALOG);
  if (!buyCheck.ok) {
    if (marketBuyErrorEl) {
      marketBuyErrorEl.textContent = buyCheck.error || '購入条件を満たしていません。';
      marketBuyErrorEl.classList.remove('hidden');
    }
    playErrorSound(profile.volume);
    return;
  }

  isMarketActionBusy = true;
  if (marketBuyConfirmBtn) marketBuyConfirmBtn.disabled = true;

  try {
    const res = await buyMarketListing({
      listingId: listing.listingId,
      buyerName: profile.username,
    });
    if (!res.ok) {
      playErrorSound(profile.volume);
      if (marketBuyErrorEl) {
        marketBuyErrorEl.textContent = res.error || '購入に失敗しました。';
        marketBuyErrorEl.classList.remove('hidden');
      }
      return;
    }

    const purchaseRes = applyMarketPurchaseForBuyer(profile, listing, selfVisitorId, BALL_CATALOG);
    if (!purchaseRes.ok || !purchaseRes.nextProfile) {
      playErrorSound(profile.volume);
      if (marketBuyErrorEl) {
        marketBuyErrorEl.textContent = purchaseRes.error || '購入反映に失敗しました。';
        marketBuyErrorEl.classList.remove('hidden');
      }
      return;
    }

    profile = purchaseRes.nextProfile;
    saveProfile(profile);
    renderHud();
    if (currentScreen === 'equip') renderEquipScreen();
    if (currentPartyRoom) syncCurrentPartyMemberProfile();
    syncSelfTradeMeta();

    marketListings = marketListings.map((m) =>
      m.listingId === listing.listingId ? { ...m, status: 'sold' } : m
    );
    closeMarketBuyConfirmModal({ playSound: false });
    playVictoryFanfare(profile.volume);
    const isCrate =
      listing.itemType === 'crate' || listing.ballRarity === 'crate' || isMarketCrateId(listing.ballId);
    const displayName = isCrate
      ? getCrateSpec(listing.ballId)?.name || listing.ballId
      : resolveBallSpec(listing.ballId, BALL_CATALOG)?.name || listing.ballId;
    showTradeFeedback(`🎉 「${displayName}」を ${purchaseRes.paidCoins.toLocaleString()} コインで購入しました！`);
    renderOfflineMarketGrid();
  } finally {
    isMarketActionBusy = false;
    if (marketBuyConfirmBtn) marketBuyConfirmBtn.disabled = false;
  }
}

async function renderTradePlaza() {
  if (!tradeScreenEl) return;
  syncSelfTradeMeta({ force: true });
  setTradePlazaMode(tradePlazaMode);
  try {
    const [playersRes, marketItems] = await Promise.all([
      fetchTradeOnlinePlayers(),
      fetchMarketListings(),
    ]);
    if (playersRes.ok && playersRes.data?.ok && Array.isArray(playersRes.data.players)) {
      tradeOnlinePlayers = playersRes.data.players;
    }
    if (Array.isArray(marketItems)) {
      marketListings = marketItems;
      refreshUnclaimedEndlessRewards();
    }
  } catch {
    // Keep existing cached state on transient error
  }
  if (tradePlazaMode === 'online') {
    renderTradeOnlineList();
  } else {
    renderOfflineMarketGrid();
  }
}

async function handleSendTradeRequestToPlayer(targetPlayer) {
  if (!targetPlayer || isTradeRequestBusy || activeTradeSession) return;
  isTradeRequestBusy = true;
  renderTradeOnlineList();
  try {
    const res = await sendTradeRequest({
      targetId: targetPlayer.clientId,
      targetVisitorId: targetPlayer.visitorId,
      senderName: profile.username,
      senderHighestRarity: getPlayerHighestRarity(profile, BALL_CATALOG),
      senderRarityCounts: getAllRarityCounts(profile, BALL_CATALOG),
    });
    if (!res.ok || !res.data?.ok) {
      playErrorSound(profile.volume);
      showTradeFeedback(res.data?.error || 'トレードリクエストの送信に失敗しました。', true);
      isTradeRequestBusy = false;
      renderTradeOnlineList();
      return;
    }
    playOpenSound(profile.volume);
    showTradeFeedback(`🤝 ${targetPlayer.username} さんにトレードリクエストを送信しました！相手の応答を待っています...`);
    setTimeout(() => {
      if (isTradeRequestBusy && !activeTradeSession) {
        isTradeRequestBusy = false;
        if (currentScreen === 'trade') renderTradeOnlineList();
      }
    }, 25000);
  } catch {
    playErrorSound(profile.volume);
    showTradeFeedback('トレードリクエストの送信に失敗しました。', true);
    isTradeRequestBusy = false;
    renderTradeOnlineList();
  }
}

function dismissPendingTradeRequestBanner(notifyServer = false, block5m = false) {
  const req = pendingTradeRequest;
  pendingTradeRequest = null;
  if (tradeRequestTimerInterval) {
    clearInterval(tradeRequestTimerInterval);
    tradeRequestTimerInterval = null;
  }
  if (tradeRequestBanner) {
    tradeRequestBanner.classList.add('hidden');
  }
  if (notifyServer && req) {
    respondTradeRequest({
      tradeId: req.tradeId,
      accepted: false,
      block5m: Boolean(block5m),
      responderName: profile.username,
      responderHighestRarity: getPlayerHighestRarity(profile, BALL_CATALOG),
      responderRarityCounts: getAllRarityCounts(profile, BALL_CATALOG),
    }).catch(() => {});
  }
}

function handleIncomingTradeRequestEvent(payload) {
  const senderKey = payload?.senderVisitorId || payload?.senderId;
  if (!payload || !payload.tradeId || !senderKey) return;
  if (profile.tradeRequestsEnabled === false || activeTradeSession) {
    respondTradeRequest({
      tradeId: payload.tradeId,
      accepted: false,
      block5m: false,
      responderName: profile.username,
      responderHighestRarity: getPlayerHighestRarity(profile, BALL_CATALOG),
      responderRarityCounts: getAllRarityCounts(profile, BALL_CATALOG),
    }).catch(() => {});
    return;
  }
  if (
    isTradeBlockedForSender(senderKey, tradeMuteMap) ||
    isTradeBlockedForSender(payload.senderId, tradeMuteMap)
  ) {
    respondTradeRequest({
      tradeId: payload.tradeId,
      accepted: false,
      block5m: false,
      responderName: profile.username,
      responderHighestRarity: getPlayerHighestRarity(profile, BALL_CATALOG),
      responderRarityCounts: getAllRarityCounts(profile, BALL_CATALOG),
    }).catch(() => {});
    return;
  }

  pendingTradeRequest = {
    tradeId: payload.tradeId,
    senderId: payload.senderId || senderKey,
    senderVisitorId: senderKey,
    senderName: payload.senderName || 'プレイヤー',
    senderHighestRarity: payload.senderHighestRarity || 'common',
    senderRarityCounts: payload.senderRarityCounts || {},
    expiresAtMs: Number(payload.expiresAtMs) || Date.now() + 20000,
  };

  if (tradeRequestSenderNameEl) {
    tradeRequestSenderNameEl.textContent = pendingTradeRequest.senderName;
  }
  if (tradeRequestBanner) {
    tradeRequestBanner.classList.remove('hidden');
  }
  playOpenSound(profile.volume);

  if (tradeRequestTimerInterval) {
    clearInterval(tradeRequestTimerInterval);
  }
  const updateTimerText = () => {
    if (!pendingTradeRequest) {
      dismissPendingTradeRequestBanner(false);
      return;
    }
    const remSec = Math.max(0, Math.ceil((pendingTradeRequest.expiresAtMs - Date.now()) / 1000));
    if (tradeRequestTimerEl) {
      tradeRequestTimerEl.textContent = `${remSec}s`;
    }
    if (remSec <= 0) {
      dismissPendingTradeRequestBanner(false);
    }
  };
  updateTimerText();
  tradeRequestTimerInterval = setInterval(updateTimerText, 500);
}

function canPartnerReceiveBallSpec(partner, spec) {
  if (!spec || !spec.rarity) return false;
  const ballRank = RARITY_RANK[spec.rarity] ?? 0;
  const partnerHighestRank = RARITY_RANK[partner?.highestRarity || 'common'] ?? 0;
  if (ballRank <= partnerHighestRank) return true;
  const reqCopies = getRequiredTradeCopiesForRarity(spec.rarity);
  return (Number(partner?.rarityCounts?.[spec.rarity]) || 0) >= reqCopies;
}

function getTradeSelfAndPartner(session) {
  if (!session) return { self: null, partner: null };
  const selfId = getPartyClientId();
  const selfVisitorId = getSelfVisitorId();
  const isPlayerA =
    session.playerA?.id === selfId ||
    session.playerAVisitorId === selfVisitorId ||
    session.playerA?.visitorId === selfVisitorId;
  if (isPlayerA) {
    return { self: session.playerA, partner: session.playerB };
  }
  return { self: session.playerB, partner: session.playerA };
}

function renderTradeSlotsContainer(containerEl, ballsList, interactive) {
  if (!containerEl) return;
  const slots = Array.from(containerEl.querySelectorAll('.trade-slot'));
  const balls = Array.isArray(ballsList) ? ballsList : [];
  slots.forEach((slotEl, idx) => {
    const ballId = balls[idx] || '';
    const spec = ballId ? resolveBallSpec(ballId, BALL_CATALOG) : null;
    if (spec) {
      const rarityInfo = RARITY_STYLES[spec.rarity] || RARITY_STYLES.common;
      slotEl.classList.remove('trade-slot-empty');
      slotEl.style.background = rarityInfo.cardBg || '#ffffff';
      slotEl.innerHTML = `
        <div class="trade-slot-ball-svg">${spec.svg || ''}</div>
        <div class="trade-slot-ball-name">${spec.name}</div>
      `;
      slotEl.title = interactive ? `${spec.name}（タップで解除）` : spec.name;
    } else {
      slotEl.classList.add('trade-slot-empty');
      slotEl.style.background = '';
      slotEl.innerHTML = interactive ? '<span style="font-size:18px;color:#94a3b8;font-weight:900;">＋</span>' : '';
      slotEl.title = interactive ? 'タップしてキャラを選択' : '';
    }
  });
}

function showTradeBubble(bubbleEl, text, isSelf) {
  if (!bubbleEl || !text) return;
  bubbleEl.textContent = text;
  bubbleEl.classList.remove('hidden');
  if (isSelf) {
    if (tradeSelfBubbleTimer) clearTimeout(tradeSelfBubbleTimer);
    tradeSelfBubbleTimer = setTimeout(() => {
      if (tradeSelfBubbleEl) tradeSelfBubbleEl.classList.add('hidden');
    }, 5000);
  } else {
    if (tradePartnerBubbleTimer) clearTimeout(tradePartnerBubbleTimer);
    tradePartnerBubbleTimer = setTimeout(() => {
      if (tradePartnerBubbleEl) tradePartnerBubbleEl.classList.add('hidden');
    }, 5000);
  }
}

function renderTradeCratesContainer(containerEl, cratesMap, interactive) {
  if (!containerEl) return;
  const cleanCrates = sanitizeTradeCratesMap(cratesMap);
  const entries = Object.entries(cleanCrates);
  containerEl.innerHTML = '';
  if (entries.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'trade-crates-empty';
    empty.textContent = 'なし';
    containerEl.appendChild(empty);
    return;
  }
  entries.forEach(([crateId, qty]) => {
    const spec = getCrateSpec(crateId);
    const chip = document.createElement(interactive ? 'button' : 'div');
    if (interactive) chip.type = 'button';
    chip.className = `trade-crate-chip ${interactive ? 'trade-crate-chip-interactive' : ''}`;
    chip.innerHTML = `
      <span class="trade-crate-chip-svg">${getCrateSvg(crateId)}</span>
      <span>${spec.name} ×${qty}</span>
      ${interactive ? '<span class="trade-crate-chip-remove">－</span>' : ''}
    `;
    if (interactive) {
      chip.title = `${spec.name} を1個外す`;
      chip.addEventListener('click', () => {
        if (!activeTradeSession) return;
        const { self } = getTradeSelfAndPartner(activeTradeSession);
        const currentBalls = Array.isArray(self?.offer?.balls) ? [...self.offer.balls] : [];
        const currentCoins = Math.min(Number(profile.coins) || 0, Number(self?.offer?.coins) || 0);
        const nextCrates = sanitizeTradeCratesMap(self?.offer?.crates);
        const nextQty = (nextCrates[crateId] || 0) - 1;
        if (nextQty > 0) {
          nextCrates[crateId] = nextQty;
        } else {
          delete nextCrates[crateId];
        }
        playClickSound(profile.volume);
        updateTradeOffer({
          tradeId: activeTradeSession.tradeId,
          offer: {
            balls: currentBalls,
            coins: currentCoins,
            ballLevels: buildSelfTradeBallLevelsMap(currentBalls),
            crates: nextCrates,
          },
        }).then((res) => {
          if (res.ok && res.data?.session) handleTradeSessionSync(res.data.session);
        }).catch(() => {});
      });
    }
    containerEl.appendChild(chip);
  });
}

function renderTradeRoomModal() {
  if (!tradeRoomModal || !activeTradeSession) return;
  const { self, partner } = getTradeSelfAndPartner(activeTradeSession);
  if (!self || !partner) return;

  if (tradePartnerNameEl) tradePartnerNameEl.textContent = partner.name || '相手プレイヤー';
  const partnerRarity = RARITY_STYLES[partner.highestRarity] || RARITY_STYLES.common;
  if (tradePartnerRarityPill) {
    tradePartnerRarityPill.textContent = `最高: ${partnerRarity.label}`;
  }
  renderTradeSlotsContainer(tradePartnerSlotsEl, partner.offer?.balls, false);
  renderTradeCratesContainer(tradePartnerCratesEl, partner.offer?.crates, false);
  if (tradePartnerCoinsValEl) {
    tradePartnerCoinsValEl.textContent = (Number(partner.offer?.coins) || 0).toLocaleString();
  }
  if (tradePartnerReadyBadge) {
    tradePartnerReadyBadge.classList.toggle('is-ready', Boolean(partner.ready));
    tradePartnerReadyBadge.classList.toggle('is-waiting', !partner.ready);
    tradePartnerReadyBadge.textContent = partner.ready ? '✅ 許可済み！' : '🤔 考慮中';
  }
  if (partner.presetMessage?.text && partner.presetMessage.sentAtMs > lastTradePartnerBubbleAt) {
    lastTradePartnerBubbleAt = partner.presetMessage.sentAtMs;
    showTradeBubble(tradePartnerBubbleEl, partner.presetMessage.text, false);
  }

  if (tradeSelfNameEl) tradeSelfNameEl.textContent = self.name || profile.username;
  const selfRarity = RARITY_STYLES[self.highestRarity || getPlayerHighestRarity(profile, BALL_CATALOG)] || RARITY_STYLES.common;
  if (tradeSelfRarityPill) {
    tradeSelfRarityPill.textContent = `最高: ${selfRarity.label}`;
  }
  renderTradeSlotsContainer(tradeSelfSlotsEl, self.offer?.balls, true);
  renderTradeCratesContainer(tradeSelfCratesEl, self.offer?.crates, true);
  if (tradeAddCrateBtn) {
    const ownedCrates = normalizeCrates(profile.crates);
    const currentOffered = sanitizeTradeCratesMap(self.offer?.crates);
    const hasRemainingCrate = Object.keys(ownedCrates).some(
      (id) => (ownedCrates[id] || 0) - (currentOffered[id] || 0) > 0
    );
    tradeAddCrateBtn.disabled = !hasRemainingCrate;
  }
  if (tradeSelfCoinBalanceEl) {
    tradeSelfCoinBalanceEl.textContent = `/ 所持 ${(Number(profile.coins) || 0).toLocaleString()}`;
  }
  if (tradeSelfCoinsInput && document.activeElement !== tradeSelfCoinsInput) {
    tradeSelfCoinsInput.value = String(Number(self.offer?.coins) || 0);
  }
  if (tradeSelfReadyBadge) {
    tradeSelfReadyBadge.classList.toggle('is-ready', Boolean(self.ready));
    tradeSelfReadyBadge.classList.toggle('is-waiting', !self.ready);
    tradeSelfReadyBadge.textContent = self.ready ? '✅ 許可済み！' : '🤔 考慮中';
  }
  if (tradeAcceptBtn) {
    tradeAcceptBtn.textContent = self.ready ? '↩️ 許可を取消' : '✅ 許可';
  }
  if (self.presetMessage?.text && self.presetMessage.sentAtMs > lastTradeSelfBubbleAt) {
    lastTradeSelfBubbleAt = self.presetMessage.sentAtMs;
    showTradeBubble(tradeSelfBubbleEl, self.presetMessage.text, true);
  }

  const isCountdown = activeTradeSession.status === 'countdown' && activeTradeSession.countdownEndsAt;
  if (tradeRoomSessionStatus) {
    tradeRoomSessionStatus.textContent = isCountdown ? '成立カウントダウン中！' : 'トレード中';
  }
  if (tradeCountdownBanner) {
    tradeCountdownBanner.classList.toggle('hidden', !isCountdown);
  }

  if (tradeCountdownInterval) {
    clearInterval(tradeCountdownInterval);
    tradeCountdownInterval = null;
  }
  if (isCountdown) {
    const tickCountdown = () => {
      if (!activeTradeSession || activeTradeSession.status !== 'countdown') {
        if (tradeCountdownInterval) {
          clearInterval(tradeCountdownInterval);
          tradeCountdownInterval = null;
        }
        return;
      }
      const remSec = Math.max(0, Math.ceil((activeTradeSession.countdownEndsAt - Date.now()) / 1000));
      if (tradeCountdownSecondsEl) {
        tradeCountdownSecondsEl.textContent = String(remSec);
      }
      if (remSec <= 0 && !isTradeCompleting) {
        isTradeCompleting = true;
        if (tradeCountdownInterval) {
          clearInterval(tradeCountdownInterval);
          tradeCountdownInterval = null;
        }
        completeTradeSession({ tradeId: activeTradeSession.tradeId }).catch(() => {
          isTradeCompleting = false;
        });
      }
    };
    tickCountdown();
    tradeCountdownInterval = setInterval(tickCountdown, 120);
  }
}

function handleTradeSessionSync(session) {
  if (!session || session.status === 'cancelled' || session.status === 'completed') return;
  const isNewSession = !activeTradeSession || activeTradeSession.tradeId !== session.tradeId;
  activeTradeSession = session;
  isTradeRequestBusy = false;
  isTradeCompleting = false;
  dismissPendingTradeRequestBanner(false);
  if (isNewSession) {
    lastTradeSelfBubbleAt = 0;
    lastTradePartnerBubbleAt = 0;
    if (tradeSelfBubbleEl) tradeSelfBubbleEl.classList.add('hidden');
    if (tradePartnerBubbleEl) tradePartnerBubbleEl.classList.add('hidden');
    playOpenSound(profile.volume);
  }
  if (tradeRoomModal) {
    tradeRoomModal.classList.remove('hidden');
  }
  renderTradeRoomModal();
}

function closeTradeBallPickerModal() {
  if (tradeBallPickerModal) tradeBallPickerModal.classList.add('hidden');
}

function closeTradeWantPickerModal() {
  if (tradeWantPickerModal) tradeWantPickerModal.classList.add('hidden');
}

function closeActiveTradeRoom({ playSound = false, notifyMessage = '' } = {}) {
  if (tradeCountdownInterval) {
    clearInterval(tradeCountdownInterval);
    tradeCountdownInterval = null;
  }
  if (tradeCoinInputDebounceTimer) {
    clearTimeout(tradeCoinInputDebounceTimer);
    tradeCoinInputDebounceTimer = null;
  }
  activeTradeSession = null;
  isTradeCompleting = false;
  isTradeRequestBusy = false;
  closeTradeBallPickerModal();
  closeTradeWantPickerModal();
  if (tradeRoomModal) tradeRoomModal.classList.add('hidden');
  if (playSound) playErrorSound(profile.volume);
  if (notifyMessage) {
    showTradeFeedback(notifyMessage, true);
    showAdminGrantToast(notifyMessage);
  }
  if (currentScreen === 'trade') {
    renderTradeOnlineList();
  }
}

function handleTradeCompletedEvent(session) {
  if (!session || completedTradeSessionIds.has(session.tradeId)) return;
  completedTradeSessionIds.add(session.tradeId);

  const { self, partner } = getTradeSelfAndPartner(session);
  if (self && partner) {
    profile = applyTradeSwapForSelf(
      profile,
      self.offer,
      partner.offer,
      partner.offer?.ballLevels || {}
    );
    saveProfile(profile);
    renderHud();
    if (currentScreen === 'equip') renderEquipScreen();
    syncSelfTradeMeta({ force: true });
    syncCurrentPartyMemberProfile();
  }
  closeActiveTradeRoom({ playSound: false });
  playVictoryFanfare(profile.volume);
  showTradeFeedback('🎉 トレードが成立しました！');
  showAdminGrantToast('🤝 トレードが成立しました！');
  if (currentScreen === 'trade') {
    renderTradePlaza();
  }
}

function buildSelfTradeBallLevelsMap(ballsList) {
  const map = {};
  for (const bId of ballsList || []) {
    map[bId] = Math.max(1, Math.floor(Number(profile.ballLevels?.[bId]) || 1));
  }
  return map;
}

function renderTradePickerGrid() {
  if (!activeTradeSession || !tradeBallPickerGrid) return;
  const { self, partner } = getTradeSelfAndPartner(activeTradeSession);
  if (!self || !partner) return;

  const isCrateMode = tradePickerMode === 'crates';
  if (tradePickTabBallsBtn) {
    tradePickTabBallsBtn.classList.toggle('is-active', !isCrateMode);
    tradePickTabBallsBtn.setAttribute('aria-selected', !isCrateMode ? 'true' : 'false');
  }
  if (tradePickTabCratesBtn) {
    tradePickTabCratesBtn.classList.toggle('is-active', isCrateMode);
    tradePickTabCratesBtn.setAttribute('aria-selected', isCrateMode ? 'true' : 'false');
  }
  if (tradePickerNoticeEl) {
    tradePickerNoticeEl.textContent = isCrateMode
      ? '※ 所持しているクレートをタップして1個ずつ追加できます。'
      : '※ 複製ボールや相手の最高レアリティ（通常10体 / レジェンド・ミシック4体未満）を超えるボールは提示できません。';
  }

  const currentBalls = Array.isArray(self.offer?.balls) ? [...self.offer.balls] : [];
  const currentCrates = sanitizeTradeCratesMap(self.offer?.crates);
  tradeBallPickerGrid.innerHTML = '';

  if (isCrateMode) {
    const ownedCrates = normalizeCrates(profile.crates);
    Object.values(CRATE_SPECS).forEach((crateSpec) => {
      const totalOwned = ownedCrates[crateSpec.id] || 0;
      const available = totalOwned - (currentCrates[crateSpec.id] || 0);
      if (available <= 0) return;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'trade-pick-ball-card';
      card.innerHTML = `
        <div class="card-thumb">${getCrateSvg(crateSpec.id)}</div>
        <div class="card-name">${crateSpec.name}</div>
        <span class="card-badge" style="background:#fef3c7;">残 ${available}個</span>
      `;
      card.addEventListener('click', () => {
        if (!activeTradeSession) return;
        const nextQty = (currentCrates[crateSpec.id] || 0) + 1;
        const check = validateCrateForTrade(crateSpec.id, nextQty, profile);
        if (!check.valid) return;
        playClickSound(profile.volume);
        const nextCrates = { ...currentCrates, [crateSpec.id]: nextQty };
        const nextCoins = Math.min(Number(profile.coins) || 0, Number(self.offer?.coins) || 0);
        closeTradeBallPickerModal();
        updateTradeOffer({
          tradeId: activeTradeSession.tradeId,
          offer: {
            balls: currentBalls,
            coins: nextCoins,
            ballLevels: buildSelfTradeBallLevelsMap(currentBalls),
            crates: nextCrates,
          },
        }).then((res) => {
          if (res.ok && res.data?.session) handleTradeSessionSync(res.data.session);
        }).catch(() => {});
      });
      tradeBallPickerGrid.appendChild(card);
    });

    if (tradeBallPickerGrid.children.length === 0) {
      const empty = document.createElement('div');
      empty.style.gridColumn = '1 / -1';
      empty.style.textAlign = 'center';
      empty.style.padding = '24px';
      empty.style.fontWeight = '800';
      empty.style.color = '#64748b';
      empty.textContent = '追加できる所持クレートがありません。';
      tradeBallPickerGrid.appendChild(empty);
    }
    return;
  }

  const usedCounts = {};
  for (const id of currentBalls) {
    usedCounts[id] = (usedCounts[id] || 0) + 1;
  }
  const ownedIds = (profile.ownedBalls || []).filter((id) => !isClonedBallId(id));

  ownedIds.forEach((ballId) => {
    const spec = resolveBallSpec(ballId, BALL_CATALOG);
    if (!spec) return;
    const totalOwned = Math.max(1, Math.floor(Number(profile.ballCounts?.[ballId]) || 1));
    const available = totalOwned - (usedCounts[ballId] || 0);
    if (available <= 0) return;

    const partnerCanReceive = canPartnerReceiveBallSpec(partner, spec);
    const canAddSlot = currentBalls.length < MAX_TRADE_BALLS;
    const canSelect = partnerCanReceive && canAddSlot;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `trade-pick-ball-card ${canSelect ? '' : 'is-disabled'}`;
    card.disabled = !canSelect;

    const rarityInfo = RARITY_STYLES[spec.rarity] || RARITY_STYLES.common;
    card.innerHTML = `
      <div class="card-thumb">${spec.svg || ''}</div>
      <div class="card-name">${spec.name}</div>
      <span class="card-badge" style="background:${rarityInfo.cardBg || '#e2e8f0'};">残${available}・Lv.${profile.ballLevels?.[ballId] || 1}</span>
      ${
        !partnerCanReceive
          ? '<span class="card-badge" style="background:#fee2e2;color:#b91c1c;">相手上限</span>'
          : !canAddSlot
            ? '<span class="card-badge" style="background:#fee2e2;color:#b91c1c;">枠いっぱい</span>'
            : ''
      }
    `;

    if (canSelect) {
      card.addEventListener('click', () => {
        if (!activeTradeSession || currentBalls.length >= MAX_TRADE_BALLS) return;
        playClickSound(profile.volume);
        const nextBalls = [...currentBalls, ballId].slice(0, MAX_TRADE_BALLS);
        const nextCoins = Math.min(Number(profile.coins) || 0, Number(self.offer?.coins) || 0);
        closeTradeBallPickerModal();
        updateTradeOffer({
          tradeId: activeTradeSession.tradeId,
          offer: {
            balls: nextBalls,
            coins: nextCoins,
            ballLevels: buildSelfTradeBallLevelsMap(nextBalls),
            crates: currentCrates,
          },
        }).then((res) => {
          if (res.ok && res.data?.session) {
            handleTradeSessionSync(res.data.session);
          }
        }).catch(() => {});
      });
    }

    tradeBallPickerGrid.appendChild(card);
  });

  if (tradeBallPickerGrid.children.length === 0) {
    const empty = document.createElement('div');
    empty.style.gridColumn = '1 / -1';
    empty.style.textAlign = 'center';
    empty.style.padding = '24px';
    empty.style.fontWeight = '800';
    empty.style.color = '#64748b';
    empty.textContent = '追加できる通常ボールがありません（複製ボールは不可）。';
    tradeBallPickerGrid.appendChild(empty);
  }
}

function openTradeBallPickerModal(initialMode = 'balls') {
  if (!activeTradeSession || !tradeBallPickerModal || !tradeBallPickerGrid) return;
  tradePickerMode = initialMode === 'crates' ? 'crates' : 'balls';
  renderTradePickerGrid();
  playOpenSound(profile.volume);
  tradeBallPickerModal.classList.remove('hidden');
}

function openTradeWantPickerModal() {
  if (!activeTradeSession || !tradeWantPickerModal || !tradeWantPickerGrid) return;
  tradeWantPickerGrid.innerHTML = '';
  Object.values(BALL_CATALOG).forEach((ball) => {
    if (!ball || !ball.id) return;
    const rarityInfo = RARITY_STYLES[ball.rarity] || RARITY_STYLES.common;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'trade-pick-ball-card';
    card.innerHTML = `
      <div class="card-thumb">${ball.svg || ''}</div>
      <div class="card-name">${ball.name}</div>
      <span class="card-badge" style="background:${rarityInfo.cardBg || '#e2e8f0'};">${rarityInfo.label}</span>
    `;
    card.addEventListener('click', () => {
      if (!activeTradeSession) return;
      playClickSound(profile.volume);
      closeTradeWantPickerModal();
      updateTradeOffer({
        tradeId: activeTradeSession.tradeId,
        presetMessage: `🎯 I want ${ball.name}!`,
      }).then((res) => {
        if (res.ok && res.data?.session) {
          handleTradeSessionSync(res.data.session);
        }
      }).catch(() => {});
    });
    tradeWantPickerGrid.appendChild(card);
  });
  playOpenSound(profile.volume);
  tradeWantPickerModal.classList.remove('hidden');
}

if (tradeTabOnlineBtn) {
  tradeTabOnlineBtn.addEventListener('click', () => {
    if (tradePlazaMode === 'online') return;
    playClickSound(profile.volume);
    setTradePlazaMode('online');
  });
}
if (tradeTabOfflineBtn) {
  tradeTabOfflineBtn.addEventListener('click', () => {
    if (tradePlazaMode === 'offline') return;
    playClickSound(profile.volume);
    setTradePlazaMode('offline');
  });
}
if (tradeGuideBtn) {
  tradeGuideBtn.addEventListener('click', openTradeGuideModal);
}
if (tradeGuideCloseBtn) {
  tradeGuideCloseBtn.addEventListener('click', () => closeTradeGuideModal({ playSound: true }));
}
if (tradeGuideOkBtn) {
  tradeGuideOkBtn.addEventListener('click', () => closeTradeGuideModal({ playSound: true }));
}
if (tradeGuideModal) {
  tradeGuideModal.addEventListener('click', (e) => {
    if (e.target === tradeGuideModal) closeTradeGuideModal({ playSound: true });
  });
}
if (marketCrateDetailCloseBtn) {
  marketCrateDetailCloseBtn.addEventListener('click', () => closeMarketCrateDetailModal({ playSound: true }));
}
if (marketCrateDetailOkBtn) {
  marketCrateDetailOkBtn.addEventListener('click', () => closeMarketCrateDetailModal({ playSound: true }));
}
if (marketCrateDetailModal) {
  marketCrateDetailModal.addEventListener('click', (e) => {
    if (e.target === marketCrateDetailModal) closeMarketCrateDetailModal({ playSound: true });
  });
}
if (marketOpenSellBtn) {
  marketOpenSellBtn.addEventListener('click', openMarketSellModal);
}
if (marketSellTabBallsBtn) {
  marketSellTabBallsBtn.addEventListener('click', () => {
    if (marketSellMode === 'ball') return;
    playClickSound(profile.volume);
    setMarketSellTab('ball');
  });
}
if (marketSellTabCratesBtn) {
  marketSellTabCratesBtn.addEventListener('click', () => {
    if (marketSellMode === 'crate') return;
    playClickSound(profile.volume);
    setMarketSellTab('crate');
  });
}
if (marketClaimGiftBtn) {
  marketClaimGiftBtn.addEventListener('click', openGiftModal);
}
[marketRarityFilterEl, marketPriceRangeEl, marketPriceSortEl, marketMineOnlyToggle].forEach((el) => {
  if (!el) return;
  el.addEventListener('change', () => {
    if (currentScreen === 'trade' && tradePlazaMode === 'offline') {
      renderOfflineMarketGrid();
    }
  });
});

if (marketSellCloseBtn) {
  marketSellCloseBtn.addEventListener('click', () => closeMarketSellModal({ playSound: true }));
}
if (marketSellCancelBtn) {
  marketSellCancelBtn.addEventListener('click', () => closeMarketSellModal({ playSound: true }));
}
if (marketSellModal) {
  marketSellModal.addEventListener('click', (e) => {
    if (e.target === marketSellModal) closeMarketSellModal({ playSound: true });
  });
}
if (marketSellPriceInput) {
  marketSellPriceInput.addEventListener('input', () => {
    setMarketSellError('');
    updateMarketSellSelectedPreview();
  });
}
if (marketSellSubmitBtn) {
  marketSellSubmitBtn.addEventListener('click', handleSubmitMarketSell);
}
if (marketBuyCloseBtn) {
  marketBuyCloseBtn.addEventListener('click', () => closeMarketBuyConfirmModal({ playSound: true }));
}
if (marketBuyCancelBtn) {
  marketBuyCancelBtn.addEventListener('click', () => closeMarketBuyConfirmModal({ playSound: true }));
}
if (marketBuyConfirmModal) {
  marketBuyConfirmModal.addEventListener('click', (e) => {
    if (e.target === marketBuyConfirmModal) closeMarketBuyConfirmModal({ playSound: true });
  });
}
if (marketBuyConfirmBtn) {
  marketBuyConfirmBtn.addEventListener('click', handleConfirmMarketBuy);
}

if (tradeRequestAcceptBtn) {
  tradeRequestAcceptBtn.addEventListener('click', async () => {
    const req = pendingTradeRequest;
    if (!req) return;
    playClickSound(profile.volume);
    dismissPendingTradeRequestBanner(false);
    try {
      const res = await respondTradeRequest({
        tradeId: req.tradeId,
        accepted: true,
        block5m: false,
        responderName: profile.username,
        responderHighestRarity: getPlayerHighestRarity(profile, BALL_CATALOG),
        responderRarityCounts: getAllRarityCounts(profile, BALL_CATALOG),
      });
      if (res.ok && res.data?.session) {
        handleTradeSessionSync(res.data.session);
      } else if (!res.ok) {
        playErrorSound(profile.volume);
        showAdminGrantToast(res.data?.error || 'トレードの開始に失敗しました。');
      }
    } catch {
      playErrorSound(profile.volume);
    }
  });
}

if (tradeRequestDeclineBtn) {
  tradeRequestDeclineBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    dismissPendingTradeRequestBanner(true, false);
  });
}

if (tradeRequestBlock5mBtn) {
  tradeRequestBlock5mBtn.addEventListener('click', () => {
    const req = pendingTradeRequest;
    playErrorSound(profile.volume);
    const muteKey = req?.senderVisitorId || req?.senderId;
    if (muteKey) {
      tradeMuteMap = addMuteTradeSender(muteKey, tradeMuteMap, 5 * 60 * 1000);
      saveTradeMutesToStorage();
    }
    dismissPendingTradeRequestBanner(true, true);
    showAdminGrantToast(`${req?.senderName || '相手'}さんからのリクエストを5分間拒否しました`);
    if (currentScreen === 'trade') renderTradeOnlineList();
  });
}

if (tradeAddCrateBtn) {
  tradeAddCrateBtn.addEventListener('click', () => {
    if (!activeTradeSession) return;
    openTradeBallPickerModal('crates');
  });
}

if (tradePickTabBallsBtn) {
  tradePickTabBallsBtn.addEventListener('click', () => {
    if (tradePickerMode === 'balls') return;
    playClickSound(profile.volume);
    tradePickerMode = 'balls';
    renderTradePickerGrid();
  });
}

if (tradePickTabCratesBtn) {
  tradePickTabCratesBtn.addEventListener('click', () => {
    if (tradePickerMode === 'crates') return;
    playClickSound(profile.volume);
    tradePickerMode = 'crates';
    renderTradePickerGrid();
  });
}

if (tradeSelfSlotsEl) {
  tradeSelfSlotsEl.querySelectorAll('.trade-slot-interactive').forEach((slotEl) => {
    slotEl.addEventListener('click', () => {
      if (!activeTradeSession) return;
      const idx = Number(slotEl.dataset.slotIndex) || 0;
      const { self } = getTradeSelfAndPartner(activeTradeSession);
      const currentBalls = Array.isArray(self?.offer?.balls) ? [...self.offer.balls] : [];
      const currentCrates = sanitizeTradeCratesMap(self?.offer?.crates);
      if (idx < currentBalls.length && currentBalls[idx]) {
        playClickSound(profile.volume);
        currentBalls.splice(idx, 1);
        const nextCoins = Math.min(Number(profile.coins) || 0, Number(self?.offer?.coins) || 0);
        updateTradeOffer({
          tradeId: activeTradeSession.tradeId,
          offer: {
            balls: currentBalls,
            coins: nextCoins,
            ballLevels: buildSelfTradeBallLevelsMap(currentBalls),
            crates: currentCrates,
          },
        }).then((res) => {
          if (res.ok && res.data?.session) handleTradeSessionSync(res.data.session);
        }).catch(() => {});
      } else if (currentBalls.length < MAX_TRADE_BALLS) {
        openTradeBallPickerModal('balls');
      }
    });
  });
}

if (tradeSelfCoinsInput) {
  tradeSelfCoinsInput.addEventListener('input', () => {
    if (!activeTradeSession) return;
    const maxCoins = Math.max(0, Math.floor(Number(profile.coins) || 0));
    let val = Math.max(0, Math.floor(Number(tradeSelfCoinsInput.value) || 0));
    if (val > maxCoins) {
      val = maxCoins;
      tradeSelfCoinsInput.value = String(val);
    }
    if (tradeCoinInputDebounceTimer) clearTimeout(tradeCoinInputDebounceTimer);
    tradeCoinInputDebounceTimer = setTimeout(() => {
      if (!activeTradeSession) return;
      const { self } = getTradeSelfAndPartner(activeTradeSession);
      const currentBalls = Array.isArray(self?.offer?.balls) ? [...self.offer.balls] : [];
      const currentCrates = sanitizeTradeCratesMap(self?.offer?.crates);
      updateTradeOffer({
        tradeId: activeTradeSession.tradeId,
        offer: {
          balls: currentBalls,
          coins: val,
          ballLevels: buildSelfTradeBallLevelsMap(currentBalls),
          crates: currentCrates,
        },
      }).then((res) => {
        if (res.ok && res.data?.session) handleTradeSessionSync(res.data.session);
      }).catch(() => {});
    }, 120);
  });
}

tradePresetButtons.forEach((btn) => {
  const presetKey = btn.dataset.tradePreset;
  if (!presetKey) return;
  btn.addEventListener('click', () => {
    if (!activeTradeSession) return;
    playClickSound(profile.volume);
    const labelMap = {
      add: '➕ add (もっと増やして)',
      remove: '➖ remove (減らして)',
      what: '❓ what (何が欲しい？)',
    };
    updateTradeOffer({
      tradeId: activeTradeSession.tradeId,
      presetMessage: labelMap[presetKey] || presetKey,
    }).then((res) => {
      if (res.ok && res.data?.session) handleTradeSessionSync(res.data.session);
    }).catch(() => {});
  });
});

if (tradePresetWantBtn) {
  tradePresetWantBtn.addEventListener('click', openTradeWantPickerModal);
}

if (tradeAcceptBtn) {
  tradeAcceptBtn.addEventListener('click', () => {
    if (!activeTradeSession) return;
    playClickSound(profile.volume);
    const { self } = getTradeSelfAndPartner(activeTradeSession);
    updateTradeOffer({
      tradeId: activeTradeSession.tradeId,
      ready: !self?.ready,
    }).then((res) => {
      if (res.ok && res.data?.session) handleTradeSessionSync(res.data.session);
    }).catch(() => {});
  });
}

if (tradeDeclineBtn) {
  tradeDeclineBtn.addEventListener('click', () => {
    if (!activeTradeSession) return;
    const tid = activeTradeSession.tradeId;
    cancelTradeSession({ tradeId: tid }).catch(() => {});
    closeActiveTradeRoom({ playSound: true, notifyMessage: 'トレードをキャンセルしました。' });
  });
}

if (tradeBallPickerCloseBtn) {
  tradeBallPickerCloseBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    closeTradeBallPickerModal();
  });
}
if (tradeBallPickerModal) {
  tradeBallPickerModal.addEventListener('click', (e) => {
    if (e.target === tradeBallPickerModal) closeTradeBallPickerModal();
  });
}
if (tradeWantPickerCloseBtn) {
  tradeWantPickerCloseBtn.addEventListener('click', () => {
    playClickSound(profile.volume);
    closeTradeWantPickerModal();
  });
}
if (tradeWantPickerModal) {
  tradeWantPickerModal.addEventListener('click', (e) => {
    if (e.target === tradeWantPickerModal) closeTradeWantPickerModal();
  });
}

// Initialize
checkInitialPlayerBan();
buildEditorDOM();
applyScreenScale(profile.screenScale);
applyBgTheme(profile.bgTheme);
enforceNonOperatorCloneCleanup({ save: true, notify: false });
renderHud();
updateChristmasEventWidget();
setInterval(tickBoostTimer, 250);
const savedBattleOnLoad = loadActiveBattleSnapshot();
if (savedBattleOnLoad) {
  openBattleResumeModal(savedBattleOnLoad);
}
ensureFirebase().catch(() => {});
ensurePartyStreamConnected();
cleanupStaleStaticPartyOnBoot().catch(() => {});
startAdminCommandsSubscription().catch(() => {});
startAdminPostsSubscription().catch(() => {});
startLiveEventSubscription().catch(() => {});
schedulePlayerInventorySync(profile, 800);
if (isLikelyEmptyProfile(profile)) {
  const bootWk = sanitizeWebKey(getSelfVisitorId());
  if (bootWk) {
    fetchWebKeyProfileBackup(bootWk)
      .then((res) => {
        if (!res || !res.ok || !res.found) return;
        if (!isLikelyEmptyProfile(profile)) return;
        // Re-check localStorage in case another tab or action saved progress while fetching
        try {
          const latestRaw = localStorage.getItem(STORAGE_KEY);
          if (latestRaw) {
            const latestParsed = normalizeParsedProfile(JSON.parse(latestRaw));
            if (!isLikelyEmptyProfile(latestParsed)) return;
          }
        } catch {
          // Proceed with recovery
        }
        if (!res.partial && res.profile && !isLikelyEmptyProfile(res.profile)) {
          applyRestoredProfile(normalizeParsedProfile(res.profile));
        } else if (res.partial && res.inventoryRecord) {
          const rec = applyPartialInventoryRecovery(profile, res.inventoryRecord, (id) =>
            Boolean(resolveBallSpec(id, BALL_CATALOG))
          );
          if (rec.recoveredCount > 0 && !isLikelyEmptyProfile(rec.profile)) {
            applyRestoredProfile(normalizeParsedProfile(rec.profile));
          }
        }
      })
      .catch(() => {});
  }
} else {
  scheduleWebKeyBackup(profile, 1500);
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('online', () => {
    schedulePlayerInventorySync(profile, 250);
    scheduleWebKeyBackup(profile, 500);
  });
}
refreshEndlessLeaderboardFromServer().catch(() => {});
startPresenceLifecycle();
startPartyInvitesLifecycle().catch(() => {});
startGlobalTradeAndMarketLifecycle().catch(() => {});
syncSelfTradeMeta({ force: true });
const initialStatusSeq = ++adminStatusReqSeq;
fetchAdminStatus()
  .then((authed) => {
    if (initialStatusSeq === adminStatusReqSeq && !isVerifyingCrownCode) {
      isAdminAuthenticated = authed;
      renderHud();
    }
  })
  .catch(() => {});
