import { ALL_BOOST_LIST, normalizeBoostInventory } from './shopBoostHelpers.js';

export const ADVENT_EVENT_YEAR = 2026;
export const ADVENT_EVENT_MONTH = 12;
export const ADVENT_START_DAY = 11;
export const ADVENT_END_DAY = 25;

export const GAME_ITEMS = Object.freeze({
  eve_ticket: Object.freeze({
    id: 'eve_ticket',
    name: 'イブチケット',
    icon: '🎫',
    badge: 'ネームカラー',
    description: 'アイテムとして装備すると、自分の名前の色がクリスマスカラー（赤と緑色）になります！',
  }),
});

export const GAME_ITEM_LIST = Object.freeze([GAME_ITEMS.eve_ticket]);

export const ADVENT_CALENDAR_REWARDS = Object.freeze([
  Object.freeze({
    day: 11,
    type: 'coins',
    amount: 1000,
    label: '1,000C',
    fullLabel: '1,000コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 12,
    type: 'presents',
    amount: 200,
    label: '200P',
    fullLabel: '200プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 13,
    type: 'coins',
    amount: 1500,
    label: '1,500C',
    fullLabel: '1,500コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 14,
    type: 'presents',
    amount: 300,
    label: '300P',
    fullLabel: '300プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 15,
    type: 'coins',
    amount: 1750,
    label: '1,750C',
    fullLabel: '1,750コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 16,
    type: 'presents',
    amount: 350,
    label: '350P',
    fullLabel: '350プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 17,
    type: 'boost',
    boostId: 'normal_present_boost',
    amount: 2,
    label: 'ノーマルプレゼントブースト×2',
    fullLabel: 'ノーマルプレゼントブースト ×2個（30分間 2倍）',
    icon: '🎄',
  }),
  Object.freeze({
    day: 18,
    type: 'presents',
    amount: 400,
    label: '400P',
    fullLabel: '400プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 19,
    type: 'coins',
    amount: 5000,
    label: '5,000C',
    fullLabel: '5,000コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 20,
    type: 'presents',
    amount: 400,
    label: '400P',
    fullLabel: '400プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 21,
    type: 'coins',
    amount: 5000,
    label: '5,000C',
    fullLabel: '5,000コイン',
    icon: '🪙',
  }),
  Object.freeze({
    day: 22,
    type: 'presents',
    amount: 400,
    label: '400P',
    fullLabel: '400プレゼント',
    icon: '🎁',
  }),
  Object.freeze({
    day: 23,
    type: 'boost',
    boostId: 'normal_present_boost',
    amount: 4,
    label: 'ノーマルプレゼントブースト×4',
    fullLabel: 'ノーマルプレゼントブースト ×4個（30分間 2倍）',
    icon: '🎄',
  }),
  Object.freeze({
    day: 24,
    type: 'item',
    itemId: 'eve_ticket',
    amount: 1,
    label: 'イブチケット',
    fullLabel: 'イブチケット（装備で名前がクリスマス色）',
    icon: '🎫',
  }),
  Object.freeze({
    day: 25,
    type: 'ball',
    ballId: 'present_elf_ball',
    amount: 1,
    label: 'プレゼントエルフボール',
    fullLabel: 'プレゼントエルフボール（レジェンド）',
    icon: '🎅',
  }),
]);

export function getAdventRewardByDay(day) {
  const numDay = Math.floor(Number(day));
  return ADVENT_CALENDAR_REWARDS.find((entry) => entry.day === numDay) || null;
}

export function getJstCalendarDate(nowMs = Date.now()) {
  const ts = Number.isFinite(nowMs) ? nowMs : Date.now();
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Tokyo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    const parts = fmt.formatToParts(new Date(ts));
    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    if (Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day)) {
      return { year, month, day };
    }
  } catch {
    // Fallback to fixed +9h offset
  }
  const jstDate = new Date(ts + 9 * 60 * 60 * 1000);
  return {
    year: jstDate.getUTCFullYear(),
    month: jstDate.getUTCMonth() + 1,
    day: jstDate.getUTCDate(),
  };
}

export function isAdventDayUnlocked(day, nowMs = Date.now()) {
  const numDay = Math.floor(Number(day));
  if (!Number.isFinite(numDay) || numDay < ADVENT_START_DAY || numDay > ADVENT_END_DAY) {
    return false;
  }
  const { year, month, day: jstDay } = getJstCalendarDate(nowMs);
  if (year > ADVENT_EVENT_YEAR) return true;
  if (year < ADVENT_EVENT_YEAR) return false;
  if (month > ADVENT_EVENT_MONTH) return true;
  if (month < ADVENT_EVENT_MONTH) return false;
  return jstDay >= numDay;
}

export function normalizeAdventClaimedDays(raw) {
  if (!Array.isArray(raw)) return [];
  const valid = new Set();
  for (const val of raw) {
    const num = Math.floor(Number(val));
    if (num >= ADVENT_START_DAY && num <= ADVENT_END_DAY) {
      valid.add(num);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

export function normalizeOwnedItems(raw) {
  const result = {};
  for (const item of GAME_ITEM_LIST) {
    const count = raw && typeof raw[item.id] === 'number' ? Math.floor(raw[item.id]) : 0;
    result[item.id] = Math.max(0, count);
  }
  return result;
}

export function normalizeEquippedItems(rawEquipped, ownedItems) {
  const owned = normalizeOwnedItems(ownedItems);
  if (!Array.isArray(rawEquipped)) return [];
  const unique = [];
  for (const id of rawEquipped) {
    if (typeof id !== 'string' || !GAME_ITEMS[id]) continue;
    if ((owned[id] || 0) <= 0) continue;
    if (!unique.includes(id)) {
      unique.push(id);
    }
  }
  return unique;
}

export function hasEquippedItem(profileState, itemId) {
  if (!profileState || typeof profileState !== 'object') return false;
  const equipped = Array.isArray(profileState.equippedItems) ? profileState.equippedItems : [];
  const owned = profileState.ownedItems && typeof profileState.ownedItems === 'object' ? profileState.ownedItems : {};
  return equipped.includes(itemId) && Number(owned[itemId] || 0) > 0;
}

export function toggleEquipItem(profileState, itemId) {
  const spec = GAME_ITEMS[itemId];
  if (!spec) {
    return { ok: false, reason: 'unknown_item', message: 'アイテムが見つかりません' };
  }
  const ownedItems = normalizeOwnedItems(profileState?.ownedItems);
  if ((ownedItems[itemId] || 0) <= 0) {
    return {
      ok: false,
      reason: 'not_owned',
      message: `${spec.name}を持っていません`,
      equippedItems: normalizeEquippedItems(profileState?.equippedItems, ownedItems),
    };
  }
  const currentEquipped = normalizeEquippedItems(profileState?.equippedItems, ownedItems);
  const alreadyEquipped = currentEquipped.includes(itemId);
  const nextEquipped = alreadyEquipped
    ? currentEquipped.filter((id) => id !== itemId)
    : [...currentEquipped, itemId];

  return {
    ok: true,
    item: spec,
    equipped: !alreadyEquipped,
    equippedItems: nextEquipped,
    message: !alreadyEquipped
      ? `「${spec.name}」を装備しました！名前がクリスマスカラーになります`
      : `「${spec.name}」を外しました`,
  };
}

export function canClaimAdventDay(day, claimedDays, nowMs = Date.now()) {
  const reward = getAdventRewardByDay(day);
  if (!reward) {
    return { ok: false, reason: 'invalid_day', message: '対象の日付が見つかりません' };
  }
  const normalizedClaimed = normalizeAdventClaimedDays(claimedDays);
  if (normalizedClaimed.includes(reward.day)) {
    return { ok: false, reason: 'already_claimed', message: `12月${reward.day}日の報酬は受け取り済みです` };
  }
  if (!isAdventDayUnlocked(reward.day, nowMs)) {
    return { ok: false, reason: 'locked', message: `12月${reward.day}日（日本時間）になると受け取れます` };
  }
  return { ok: true, reward };
}

export function claimAdventCalendarDay(profileState, day, nowMs = Date.now()) {
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const check = canClaimAdventDay(day, baseProfile.adventClaimedDays, nowMs);
  if (!check.ok) {
    return check;
  }
  const reward = check.reward;
  const nextClaimed = normalizeAdventClaimedDays([...(baseProfile.adventClaimedDays || []), reward.day]);
  const nextProfile = {
    ...baseProfile,
    coins: Math.max(0, Math.floor(Number(baseProfile.coins) || 0)),
    presents: Math.max(0, Math.floor(Number(baseProfile.presents) || 0)),
    boostInventory: { ...(baseProfile.boostInventory || {}) },
    ownedItems: normalizeOwnedItems(baseProfile.ownedItems),
    ownedBalls: Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [],
    ballCounts: { ...(baseProfile.ballCounts || {}) },
    ballLevels: { ...(baseProfile.ballLevels || {}) },
    adventClaimedDays: nextClaimed,
  };

  if (reward.type === 'coins') {
    nextProfile.coins += reward.amount;
  } else if (reward.type === 'presents') {
    nextProfile.presents += reward.amount;
  } else if (reward.type === 'boost') {
    nextProfile.boostInventory[reward.boostId] =
      Math.max(0, Math.floor(Number(nextProfile.boostInventory[reward.boostId]) || 0)) + reward.amount;
  } else if (reward.type === 'item') {
    nextProfile.ownedItems[reward.itemId] =
      Math.max(0, Math.floor(Number(nextProfile.ownedItems[reward.itemId]) || 0)) + reward.amount;
  } else if (reward.type === 'ball') {
    if (!nextProfile.ownedBalls.includes(reward.ballId)) {
      nextProfile.ownedBalls.push(reward.ballId);
    }
    nextProfile.ballCounts[reward.ballId] =
      Math.max(0, Math.floor(Number(nextProfile.ballCounts[reward.ballId]) || 0)) + reward.amount;
    if (!(Number(nextProfile.ballLevels[reward.ballId]) >= 1)) {
      nextProfile.ballLevels[reward.ballId] = 1;
    }
  }

  return {
    ok: true,
    reward,
    nextProfile,
    message: `12月${reward.day}日の報酬「${reward.fullLabel}」を受け取りました！`,
  };
}

export function splitChristmasNameChars(name) {
  const chars = Array.from(String(name || ''));
  let colorCursor = 0;
  return chars.map((ch) => {
    if (/\s/.test(ch)) {
      return { char: ch, color: 'space' };
    }
    const color = colorCursor % 2 === 0 ? 'red' : 'green';
    colorCursor += 1;
    return { char: ch, color };
  });
}

export const XMAS_EASY_CLEAR_PRESENTS = 50;
export const XMAS_EASY_ENEMY_BALL_IDS = Object.freeze([
  'snow_ball',
  'snow_ball',
  'snow_ball',
  'snow_ball',
  'snow_sponge_ball',
  'snow_sponge_ball',
  'snow_sponge_ball',
  'snow_sponge_ball',
]);

export const XMAS_NORMAL_CLEAR_PRESENTS = 100;
export const XMAS_NORMAL_ENEMIES = Object.freeze({
  ballId: 'snow_sponge_ball',
  level: 25,
  count: 6,
  secondaryBallId: 'icicle_ball',
  secondaryLevel: 15,
  secondaryCount: 2,
});

export const XMAS_HARD_CLEAR_PRESENTS = 250;
export const XMAS_HARD_ENEMIES = Object.freeze({
  ballId: 'icicle_ball',
  level: 11,
  count: 8,
});

export const XMAS_NIGHTMARE_CLEAR_PRESENTS = 800;
export const XMAS_NIGHTMARE_ENEMIES = Object.freeze({
  ballId: 'christmas_tree_ball',
  level: 11,
  count: 2,
  secondaryBallId: 'santa_ball',
  secondaryLevel: 35,
  secondaryCount: 2,
});

export function formatAdventRewardDisplay(reward, isClaimed) {
  if (isClaimed) {
    return {
      icon: reward?.icon || '🎁',
      label: reward?.label || '',
      fullLabel: reward?.fullLabel || '',
      revealed: true,
    };
  }
  return {
    icon: '🎁',
    label: '？？？',
    fullLabel: 'ひみつ',
    revealed: false,
  };
}

export function computeChristmasClearPresents(basePresents = XMAS_EASY_CLEAR_PRESENTS, presentBoostMultiplier = 1) {
  const mult = Math.max(1, Number(presentBoostMultiplier) || 1);
  return Math.round(basePresents * mult);
}

export const CHRISTMAS_CRATE_ID = 'christmas_crate';
export const CHRISTMAS_CRATE_PRICE = 100;
export const CHRISTMAS_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'snow_ball', rate: 0.75, label: '75%' }),
  Object.freeze({ ballId: 'snow_sponge_ball', rate: 0.2, label: '20%' }),
  Object.freeze({ ballId: 'icicle_ball', rate: 0.04, label: '4%' }),
  Object.freeze({ ballId: 'blizzard_ball', rate: 0.009, label: '0.9%' }),
  Object.freeze({ ballId: 'christmas_tree_ball', rate: 0.001, label: '0.1%' }),
]);

export const RAID_CRATE_ID = 'raid_crate';
export const RAID_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'raid_sponge_ball', rate: 0.33, label: '33%' }),
  Object.freeze({ ballId: 'raid_laser_ball', rate: 0.33, label: '33%' }),
  Object.freeze({ ballId: 'raid_magician_ball', rate: 0.33, label: '33%' }),
  Object.freeze({ ballId: 'evo_titan_raid_ball', rate: 0.01, label: '1%' }),
]);

export const ADMIN_KOTARO_CRATE_ID = 'admin_kotaro_crate';
export const ADMIN_KOTARO_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'honey_ball', rate: 0.99, label: '99%' }),
  Object.freeze({ ballId: 'black_ore_ball', rate: 0.01, label: '1%' }),
]);

export const ADMIN_RAMO_CRATE_ID = 'admin_ramo_crate';
export const ADMIN_RAMO_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'lamb_meat_ball', rate: 0.999, label: '99.9%' }),
  Object.freeze({ ballId: 'admin_ramo_ball', rate: 0.001, label: '0.1%' }),
]);

export const ADMIN_DRAGON_CRATE_ID = 'admin_dragon_crate';
export const ADMIN_DRAGON_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'moyomoto_cube', rate: 0.99, label: '99%' }),
  Object.freeze({ ballId: 'rio_dark_ball', rate: 0.01, label: '1%' }),
]);

export const FROST_HEAL_CRATE_ID = 'frost_heal_crate';
export const FROST_HEAL_CRATE_PRICE = 1000;
export const FROST_HEAL_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'present_ball', rate: 0.99, label: '99%' }),
  Object.freeze({ ballId: 'upgraded_titan_present_ball', rate: 0.01, label: '1%' }),
]);

export const BOSS_SANTA_CRATE_ID = 'boss_santa_crate';
export const BOSS_SANTA_CRATE_PRICE = 100; // in blue presents
export const BOSS_SANTA_TICKET_PRICE = 5000; // in blue presents
export const UPGRADED_SANTA_TICKETS_COST = 10; // in boss tickets

export const BOSS_SANTA_CRATE_DROPS = Object.freeze([
  Object.freeze({ ballId: 'candy_cane_ball', rate: 0.60, label: '60%' }),
  Object.freeze({ ballId: 'led_light_ball', rate: 0.30, label: '30%' }),
  Object.freeze({ ballId: 'sock_ball', rate: 0.09, label: '9%' }),
  Object.freeze({ ballId: 'gingerbread_ball', rate: 0.009, label: '0.9%' }),
  Object.freeze({ ballId: 'present_titan_santa_ball', rate: 0.001, label: '0.1%' }),
]);

export const SLEIGH_SANTA_WIN_REWARDS = Object.freeze([
  Object.freeze({ type: 'blue_presents', amount: 100, rate: 0.55, label: '青プレゼント ×100' }),
  Object.freeze({ type: 'blue_presents', amount: 300, rate: 0.40, label: '青プレゼント ×300' }),
  Object.freeze({ type: 'crate', crateId: BOSS_SANTA_CRATE_ID, amount: 5, rate: 0.04, label: 'ボスサンタクレート ×5' }),
  Object.freeze({ type: 'ticket', amount: 1, rate: 0.01, label: 'ボスサンタチケット ×1' }),
]);

export const SLEIGH_SANTA_LOSS_REWARDS = Object.freeze([
  Object.freeze({ type: 'blue_presents', amount: 25, rate: 0.75, label: '青プレゼント ×25' }),
  Object.freeze({ type: 'blue_presents', amount: 100, rate: 0.20, label: '青プレゼント ×100' }),
  Object.freeze({ type: 'crate', crateId: BOSS_SANTA_CRATE_ID, amount: 1, rate: 0.04, label: 'ボスサンタクレート ×1' }),
  Object.freeze({ type: 'crate', crateId: BOSS_SANTA_CRATE_ID, amount: 3, rate: 0.0099, label: 'ボスサンタクレート ×3' }),
  Object.freeze({ type: 'ticket', amount: 1, rate: 0.0001, label: 'ボスサンタチケット ×1' }),
]);

export const SLEIGH_SANTA_CURSES = Object.freeze([
  Object.freeze({
    id: 'slot_limit_3',
    name: '手持ち3スロット化',
    badge: '編成制限',
    description: '手持ちを3スロットにする（先頭の3体のみで戦う）',
    icon: '📦',
  }),
  Object.freeze({
    id: 'hp_75_percent',
    name: '味方HP75%弱体化',
    badge: '耐久ダウン',
    description: 'ボールの最大HPを全部75%にする',
    icon: '💔',
  }),
  Object.freeze({
    id: 'disable_ability_5_turns',
    name: '5ターン能力封印',
    badge: '能力封じ',
    description: '最初の5ターンは能力を使えない',
    icon: '🔒',
  }),
  Object.freeze({
    id: 'atk_75_boss_atk_125',
    name: '5T攻75%＆ボス攻+25%',
    badge: '激化',
    description: '5ターン攻撃力が75%になり、ソリサンタの攻撃力が25%上がる',
    icon: '⚔️',
  }),
  Object.freeze({
    id: 'boss_hp_125',
    name: 'ボス最大HP+25%',
    badge: 'ボス強化',
    description: 'ソリサンタの最大HPが25%上がる',
    icon: '🛡️',
  }),
]);

export function dealSleighSantaCards(rng = Math.random) {
  const pool = [...SLEIGH_SANTA_CURSES];
  const shuffled = pool.sort(() => (typeof rng === 'function' ? rng() : Math.random()) - 0.5);
  return shuffled.slice(0, 3);
}

export function rollSleighSantaReward(didWin, rng = Math.random) {
  const table = didWin ? SLEIGH_SANTA_WIN_REWARDS : SLEIGH_SANTA_LOSS_REWARDS;
  const rawRoll = typeof rng === 'function' ? rng() : Math.random();
  const roll = Math.min(0.999999999, Math.max(0, Number(rawRoll) || 0));
  let cumulative = 0;
  for (const entry of table) {
    cumulative += entry.rate;
    if (roll < cumulative) {
      return { ...entry };
    }
  }
  return { ...table[table.length - 1] };
}

export function getAdjustedSleighSantaReward(reward, isEasy) {
  if (!isEasy || !reward) return reward;
  const adj = { ...reward };
  if (Number.isFinite(adj.amount)) {
    adj.amount = Math.max(1, Math.round(adj.amount / 2));
  }
  return adj;
}

export const SLEIGH_SANTA_WIN_BONUS_BLUE_PRESENTS = 500;

export function getSleighSantaWinBonusBluePresents(isEasy = false) {
  return isEasy ? Math.round(SLEIGH_SANTA_WIN_BONUS_BLUE_PRESENTS / 2) : SLEIGH_SANTA_WIN_BONUS_BLUE_PRESENTS;
}

export function applySleighSantaReward(profileState, reward, options = {}) {
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const currentBlue = Math.max(0, Math.floor(Number(baseProfile.bluePresents) || 0));
  const currentTickets = Math.max(0, Math.floor(Number(baseProfile.bossSantaTickets) || 0));
  const crates = normalizeCrates(baseProfile.crates);
  const winBonusBlue = Math.max(0, Math.floor(Number(options.winBonusBluePresents) || 0));

  const nextProfile = {
    ...baseProfile,
    bluePresents: currentBlue + winBonusBlue,
    bossSantaTickets: currentTickets,
    crates: { ...crates },
  };

  let message = '';
  if (reward.type === 'blue_presents') {
    nextProfile.bluePresents += reward.amount;
    message = `青プレゼント ×${reward.amount}`;
  } else if (reward.type === 'crate') {
    nextProfile.crates[reward.crateId] = (nextProfile.crates[reward.crateId] || 0) + reward.amount;
    message = `ボスサンタクレート ×${reward.amount}`;
  } else if (reward.type === 'ticket') {
    nextProfile.bossSantaTickets += reward.amount;
    message = `超激レア！ボスサンタチケット ×${reward.amount}`;
  }

  if (winBonusBlue > 0) {
    message = message
      ? `勝利報酬: 青プレゼント ×${winBonusBlue} ＋ ${message} を獲得しました！`
      : `勝利報酬: 青プレゼント ×${winBonusBlue} を獲得しました！`;
  } else {
    message = `${message} を獲得しました！`;
  }

  return {
    ok: true,
    reward,
    winBonusBluePresents: winBonusBlue,
    nextProfile,
    message,
  };
}

export const CRATE_SPECS = Object.freeze({
  [CHRISTMAS_CRATE_ID]: Object.freeze({
    id: CHRISTMAS_CRATE_ID,
    name: 'クリスマスクレート',
    icon: '🎁',
    price: CHRISTMAS_CRATE_PRICE,
    drops: CHRISTMAS_CRATE_DROPS,
    description:
      '冬限定ボールが出るクレート！スノーボール(75%)・スノースポンジボール(20%)・ツララボール(4%)・ブリザードボール(0.9%)・クリスマスツリーボール(0.1%)が入手できます。',
    shortDesc: '冬限定ボール5種が出現！（装備 → アイテム/ブーストで開封）',
  }),
  [RAID_CRATE_ID]: Object.freeze({
    id: RAID_CRATE_ID,
    name: 'レイドクレート',
    icon: '🎁',
    price: 0,
    drops: RAID_CRATE_DROPS,
    description:
      'レイドモードのランキング報酬で獲得できるクレート！レイドスポンジボール(33%)・レイドレーザーボール(33%)・レイドマジシャンボール(33%)・エボタイタンレイドボール(1%)が出現します。',
    shortDesc: 'スポンジ33% / レーザー33% / マジシャン33% / エボタイタン1%！（装備 → アイテム/ブーストで開封）',
  }),
  [FROST_HEAL_CRATE_ID]: Object.freeze({
    id: FROST_HEAL_CRATE_ID,
    name: 'フロストヒールクレート',
    icon: '🧊',
    price: FROST_HEAL_CRATE_PRICE,
    drops: FROST_HEAL_CRATE_DROPS,
    description:
      'プレゼントボール(99%)・アップグレードタイタンプレゼントボール(1%)が出現する特別なクレート！',
    shortDesc: 'プレゼントボール99% / アップグレードタイタンプレゼントボール1%！（装備 → アイテム/ブーストで開封）',
  }),
  [BOSS_SANTA_CRATE_ID]: Object.freeze({
    id: BOSS_SANTA_CRATE_ID,
    name: 'ボスサンタクレート',
    icon: '🎁',
    price: BOSS_SANTA_CRATE_PRICE,
    drops: BOSS_SANTA_CRATE_DROPS,
    description:
      'サンタショップ限定クレート！キャンディーケインボール(60%)・LEDライトボール(30%)・靴下ボール(9%)・ジンジャーブレッドボール(0.9%)・プレゼントタイタンサンタボール(0.1%)が出現します。',
    shortDesc: 'キャンディー60% / LED30% / 靴下9% / ジンジャー0.9% / プレゼントタイタン0.1%',
  }),
  [ADMIN_KOTARO_CRATE_ID]: Object.freeze({
    id: ADMIN_KOTARO_CRATE_ID,
    name: 'Adminこたろクレート',
    icon: '🍯',
    price: 0,
    isAdminCrate: true,
    creatorTag: '管理者：くろこう',
    drops: ADMIN_KOTARO_CRATE_DROPS,
    description:
      '管理者：くろこうの特別クレート！ハチミツボール(99%)・黒鉱ボール(1%)が出現します。',
    shortDesc: 'ハチミツ99% / 黒鉱1%（管理者：くろこう）',
  }),
  [ADMIN_RAMO_CRATE_ID]: Object.freeze({
    id: ADMIN_RAMO_CRATE_ID,
    name: 'Adminらもクレート',
    icon: '💻',
    price: 0,
    isAdminCrate: true,
    creatorTag: '管理者：らも',
    drops: ADMIN_RAMO_CRATE_DROPS,
    description:
      '管理者：らもの特別クレート！ラム肉ボール(99.9%)・アドミンらもボール(0.1%)が出現します。',
    shortDesc: 'ラム肉99.9% / アドミンらも0.1%（管理者：らも）',
  }),
  [ADMIN_DRAGON_CRATE_ID]: Object.freeze({
    id: ADMIN_DRAGON_CRATE_ID,
    name: 'Adminドラゴンクレート（Rioto）',
    icon: '🐉',
    price: 0,
    isAdminCrate: true,
    creatorTag: '管理者：Rioto',
    drops: ADMIN_DRAGON_CRATE_DROPS,
    description:
      '管理者：Riotoの特別クレート！もょもとキューブ(99%)・リオ・ダークボール(1%)が出現します。',
    shortDesc: 'もょもとキューブ99% / リオ・ダーク1%（管理者：Rioto）',
  }),
});

export function getCrateSpec(crateId = CHRISTMAS_CRATE_ID) {
  return CRATE_SPECS[crateId] || CRATE_SPECS[CHRISTMAS_CRATE_ID];
}

export function getJstRaidHourKey(nowMs = Date.now()) {
  const { year, month, day } = getJstCalendarDate(nowMs);
  const ts = Number.isFinite(nowMs) ? nowMs : Date.now();
  const jstDate = new Date(ts + 9 * 60 * 60 * 1000);
  const hour = String(jstDate.getUTCHours()).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}-${hour}`;
}

export function getJstRaidHourWindowLabel(hourKey) {
  if (typeof hourKey !== 'string') return 'レイド (日本時間)';
  const parts = hourKey.split('-');
  if (parts.length < 4) return hourKey;
  const [, m, d, h] = parts;
  const numH = parseInt(h, 10);
  const nextH = String((numH + 1) % 24).padStart(2, '0');
  return `${Number(m)}月${Number(d)}日 ${h}:00 〜 ${nextH}:00 (日本時間)`;
}

export function calculateRaidRewardCrates(rank) {
  const r = Math.floor(Number(rank));
  if (r === 1) return 50;
  if (r === 2) return 25;
  if (r === 3) return 15;
  if (r >= 4 && r <= 10) return 5;
  return 0;
}

export function normalizeCrates(raw) {
  const result = {};
  for (const id of Object.keys(CRATE_SPECS)) {
    const count =
      raw && typeof raw === 'object' && typeof raw[id] === 'number'
        ? Math.max(0, Math.floor(raw[id]))
        : 0;
    result[id] = count;
  }
  return result;
}

export function purchaseCrate(profileState, crateId = CHRISTMAS_CRATE_ID, count = 1) {
  const spec = CRATE_SPECS[crateId];
  if (!spec) {
    return { ok: false, reason: 'unknown_crate', message: 'クレートが見つかりません' };
  }
  const qty = Math.max(1, Math.floor(Number(count) || 1));
  const cost = spec.price * qty;
  const currentPresents = Math.max(0, Math.floor(Number(profileState?.presents) || 0));
  if (currentPresents < cost) {
    return {
      ok: false,
      reason: 'insufficient_presents',
      message: `プレゼントが足りません（必要: ${cost} P）`,
    };
  }
  const currentCrates = normalizeCrates(profileState?.crates);
  const nextCrates = {
    ...currentCrates,
    [spec.id]: (currentCrates[spec.id] || 0) + qty,
  };
  return {
    ok: true,
    crateId: spec.id,
    presents: currentPresents - cost,
    crates: nextCrates,
    count: qty,
    cost,
    message: `${spec.name}を${qty}個購入しました！（所持: ${nextCrates[spec.id]}個）`,
  };
}

export function purchaseChristmasCrate(profileState, count = 1) {
  return purchaseCrate(profileState, CHRISTMAS_CRATE_ID, count);
}

export function purchaseFrostHealCrate(profileState, count = 1) {
  return purchaseCrate(profileState, FROST_HEAL_CRATE_ID, count);
}

export function rollCrateBallId(crateId = CHRISTMAS_CRATE_ID, rng = Math.random) {
  const spec = getCrateSpec(crateId);
  const drops = spec.drops;
  const rawRoll = typeof rng === 'function' ? rng() : Math.random();
  const roll = Math.min(0.999999999, Math.max(0, Number(rawRoll) || 0));
  let cumulative = 0;
  for (const drop of drops) {
    cumulative += drop.rate;
    if (roll < cumulative) {
      return drop.ballId;
    }
  }
  return drops[drops.length - 1].ballId;
}

export function rollChristmasCrateBallId(rng = Math.random) {
  return rollCrateBallId(CHRISTMAS_CRATE_ID, rng);
}

export function openCratesById(
  profileState,
  crateId = CHRISTMAS_CRATE_ID,
  openRequest = 1,
  rng = Math.random
) {
  const spec = CRATE_SPECS[crateId];
  if (!spec) {
    return {
      ok: false,
      reason: 'unknown_crate',
      message: 'クレートが見つかりません',
    };
  }
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const crates = normalizeCrates(baseProfile.crates);
  const ownedCount = crates[spec.id] || 0;
  if (ownedCount <= 0) {
    return {
      ok: false,
      reason: 'no_crates',
      message: `${spec.name}を持っていません`,
    };
  }

  const openCount =
    openRequest === 'all' ? ownedCount : Math.max(1, Math.floor(Number(openRequest) || 1));

  if (openCount > ownedCount) {
    return {
      ok: false,
      reason: 'not_enough_crates',
      message: `クレートが足りません（所持: ${ownedCount}個 / 必要: ${openCount}個）`,
    };
  }

  const nextCrates = {
    ...crates,
    [spec.id]: ownedCount - openCount,
  };
  const nextOwnedBalls = Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [];
  const nextBallCounts = { ...(baseProfile.ballCounts || {}) };
  const nextBallLevels = { ...(baseProfile.ballLevels || {}) };

  const pulledBallIds = [];
  const summaryCounts = {};

  for (let i = 0; i < openCount; i += 1) {
    const ballId = rollCrateBallId(spec.id, rng);
    pulledBallIds.push(ballId);
    summaryCounts[ballId] = (summaryCounts[ballId] || 0) + 1;
    if (!nextOwnedBalls.includes(ballId)) {
      nextOwnedBalls.push(ballId);
    }
    nextBallCounts[ballId] = Math.max(0, Math.floor(Number(nextBallCounts[ballId]) || 0)) + 1;
    if (!(Number(nextBallLevels[ballId]) >= 1)) {
      nextBallLevels[ballId] = 1;
    }
  }

  const nextProfile = {
    ...baseProfile,
    crates: nextCrates,
    ownedBalls: nextOwnedBalls,
    ballCounts: nextBallCounts,
    ballLevels: nextBallLevels,
  };

  return {
    ok: true,
    crateId: spec.id,
    openedCount: openCount,
    remainingCrates: nextCrates[spec.id],
    pulledBallIds,
    summaryCounts,
    nextProfile,
    message: `${spec.name}を${openCount}個開封しました！`,
  };
}

export function openChristmasCrates(profileState, openRequest = 1, rng = Math.random) {
  return openCratesById(profileState, CHRISTMAS_CRATE_ID, openRequest, rng);
}

export function openFrostHealCrates(profileState, openRequest = 1, rng = Math.random) {
  return openCratesById(profileState, FROST_HEAL_CRATE_ID, openRequest, rng);
}

export function openBossSantaCrates(profileState, openRequest = 1, rng = Math.random) {
  return openCratesById(profileState, BOSS_SANTA_CRATE_ID, openRequest, rng);
}

export function purchaseBossSantaCrates(profileState, count = 1) {
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const qty = Math.max(1, Math.floor(Number(count) || 1));
  const cost = BOSS_SANTA_CRATE_PRICE * qty;
  const currentBlue = Math.max(0, Math.floor(Number(baseProfile.bluePresents) || 0));
  if (currentBlue < cost) {
    return {
      ok: false,
      reason: 'insufficient_blue_presents',
      message: `青プレゼントが足りません（必要: ${cost.toLocaleString()} 青P / 所持: ${currentBlue.toLocaleString()} 青P）`,
    };
  }
  const currentCrates = normalizeCrates(baseProfile.crates);
  const nextCrates = {
    ...currentCrates,
    [BOSS_SANTA_CRATE_ID]: (currentCrates[BOSS_SANTA_CRATE_ID] || 0) + qty,
  };
  return {
    ok: true,
    crateId: BOSS_SANTA_CRATE_ID,
    count: qty,
    cost,
    bluePresents: currentBlue - cost,
    nextProfile: {
      ...baseProfile,
      bluePresents: currentBlue - cost,
      crates: nextCrates,
    },
    message: `ボスサンタクレートを${qty}個購入しました！（所持: ${nextCrates[BOSS_SANTA_CRATE_ID]}個）`,
  };
}

export function purchaseBossSantaTicket(profileState, count = 1) {
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const qty = Math.max(1, Math.floor(Number(count) || 1));
  const cost = BOSS_SANTA_TICKET_PRICE * qty;
  const currentBlue = Math.max(0, Math.floor(Number(baseProfile.bluePresents) || 0));
  if (currentBlue < cost) {
    return {
      ok: false,
      reason: 'insufficient_blue_presents',
      message: `青プレゼントが足りません（必要: ${cost.toLocaleString()} 青P / 所持: ${currentBlue.toLocaleString()} 青P）`,
    };
  }
  const currentTickets = Math.max(0, Math.floor(Number(baseProfile.bossSantaTickets) || 0));
  const nextTickets = currentTickets + qty;
  return {
    ok: true,
    count: qty,
    cost,
    bluePresents: currentBlue - cost,
    bossSantaTickets: nextTickets,
    nextProfile: {
      ...baseProfile,
      bluePresents: currentBlue - cost,
      bossSantaTickets: nextTickets,
    },
    message: `ボスサンタチケットを${qty}枚購入しました！（所持: ${nextTickets}枚）`,
  };
}

export function exchangeUpgradedSleighSantaBall(profileState) {
  const baseProfile = profileState && typeof profileState === 'object' ? profileState : {};
  const cost = UPGRADED_SANTA_TICKETS_COST;
  const currentTickets = Math.max(0, Math.floor(Number(baseProfile.bossSantaTickets) || 0));
  if (currentTickets < cost) {
    return {
      ok: false,
      reason: 'insufficient_tickets',
      message: `ボスサンタチケットが足りません（必要: ${cost}枚 / 所持: ${currentTickets}枚）`,
    };
  }
  const targetBallId = 'upgraded_sleigh_titan_santa_ball';
  const nextOwnedBalls = Array.isArray(baseProfile.ownedBalls) ? [...baseProfile.ownedBalls] : [];
  if (!nextOwnedBalls.includes(targetBallId)) {
    nextOwnedBalls.push(targetBallId);
  }
  const nextBallCounts = { ...(baseProfile.ballCounts || {}) };
  nextBallCounts[targetBallId] = Math.max(0, Math.floor(Number(nextBallCounts[targetBallId]) || 0)) + 1;
  const nextBallLevels = { ...(baseProfile.ballLevels || {}) };
  if (!(Number(nextBallLevels[targetBallId]) >= 1)) {
    nextBallLevels[targetBallId] = 1;
  }
  const nextTickets = currentTickets - cost;

  return {
    ok: true,
    ballId: targetBallId,
    cost,
    bossSantaTickets: nextTickets,
    nextProfile: {
      ...baseProfile,
      bossSantaTickets: nextTickets,
      ownedBalls: nextOwnedBalls,
      ballCounts: nextBallCounts,
      ballLevels: nextBallLevels,
    },
    message: `ボスサンタチケット10枚で「ソリをアップグレードしたタイタンサンタボール」を交換しました！`,
  };
}

export function getOwnedEquipItemEntries(profileState) {
  const base = profileState && typeof profileState === 'object' ? profileState : {};
  const boostInv = normalizeBoostInventory(base.boostInventory);
  const ownedItems = normalizeOwnedItems(base.ownedItems);
  const equippedItems = normalizeEquippedItems(base.equippedItems, ownedItems);
  const crates = normalizeCrates(base.crates);
  const entries = [];

  for (const crateSpec of Object.values(CRATE_SPECS)) {
    const crateCount = crates[crateSpec.id] || 0;
    if (crateCount > 0) {
      entries.push({
        kind: 'crate',
        id: crateSpec.id,
        category: 'crate',
        name: crateSpec.name,
        icon: crateSpec.icon,
        count: crateCount,
        description: crateSpec.description,
        badges: [
          'クレート',
          crateSpec.isAdminCrate
            ? 'Adminクレート'
            : crateSpec.id === RAID_CRATE_ID
              ? 'レイド報酬'
              : 'クリスマス限定',
        ],
        subLabel: crateSpec.creatorTag
          ? `${crateSpec.creatorTag} ／ 1個 / 3個 / 全部まとめて開封できます`
          : '1個 / 3個 / 全部まとめて開封できます',
        actionLabel: '開ける',
        isEquipped: false,
      });
    }
  }

  for (const boost of ALL_BOOST_LIST) {
    const count = Math.max(0, Math.floor(Number(boostInv[boost.id]) || 0));
    if (count <= 0) continue;
    const isPresent = boost.category === 'present';
    entries.push({
      kind: 'boost',
      id: boost.id,
      category: boost.category || 'coin',
      name: boost.name,
      icon: isPresent ? '🎄' : '🪙',
      count,
      description: boost.description,
      badges: [boost.durationLabel, `${isPresent ? 'プレゼント' : 'コイン'}${boost.multiplierLabel}`],
      subLabel: isPresent
        ? 'クリスマスショップ / アドベント報酬'
        : `ショップ価格: ${(Number(boost.price) || 0).toLocaleString()} 🪙`,
      actionLabel: '使う',
      isEquipped: false,
    });
  }

  for (const item of GAME_ITEM_LIST) {
    const count = Math.max(0, Math.floor(Number(ownedItems[item.id]) || 0));
    if (count <= 0) continue;
    const isEquipped = equippedItems.includes(item.id);
    entries.push({
      kind: 'item',
      id: item.id,
      category: 'item',
      name: item.name,
      icon: item.icon || '🎁',
      count,
      description: item.description,
      badges: [item.badge || 'アイテム', isEquipped ? '装備中' : '未装備'],
      subLabel: 'ネームカラーエフェクト',
      actionLabel: isEquipped ? '外す' : '装備する',
      isEquipped,
    });
  }

  return entries;
}


