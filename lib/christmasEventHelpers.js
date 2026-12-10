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
