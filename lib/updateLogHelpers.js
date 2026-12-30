export const BASE_VERSION_HUNDREDTHS = 100;

export const VERSION_INCREMENT_BY_KIND = Object.freeze({
  base: 0,
  bugfix: 1, // +0.01
  event: 10, // +0.1
  feature: 10, // +0.1
});

export const UPDATE_KIND_META = Object.freeze({
  base: Object.freeze({ label: '初期リリース', shortDelta: 'Ver 1.0', colorClass: 'kind-base' }),
  feature: Object.freeze({ label: '仕様追加', shortDelta: '+0.1', colorClass: 'kind-feature' }),
  event: Object.freeze({ label: 'イベント追加', shortDelta: '+0.1', colorClass: 'kind-event' }),
  bugfix: Object.freeze({ label: 'バグ修正', shortDelta: '+0.01', colorClass: 'kind-bugfix' }),
});

/**
 * Raw chronological update entries.
 * Add new updates at the END of this array — version numbers auto-increment from Ver 1.0
 * according to kind:
 *   - 'bugfix'  -> +0.01
 *   - 'event'   -> +0.1
 *   - 'feature' -> +0.1
 */
export const UPDATE_ENTRIES_RAW = Object.freeze([
  Object.freeze({
    id: 'v1_0_launch',
    kind: 'base',
    date: 'リリース',
    title: 'ボールタイピング 初期バージョン公開',
    summary: 'タイピングでボールを戦わせる基本システムを公開しました。',
    changes: Object.freeze([
      '対戦モード・ショップ・装備システムを実装',
      'コモン〜レジェンドまでの基本ボールを収録',
    ]),
  }),
  Object.freeze({
    id: 'v1_1_fanbot_xmas',
    kind: 'event',
    date: '12月イベント',
    title: 'クリスマスイベント＆ファンボット登場！',
    summary: 'ファンボットクレートや限定ボール、アドベントカレンダーを追加しました。',
    showcaseReelId: 'fanbot',
    changes: Object.freeze([
      'ファンボットシリーズ3体（ラジオ / アナウンサー / DJ）登場',
      'クリスマスバトル・アドベントカレンダー・限定ショップを開催',
      '最終セール＆限定ボールを追加',
    ]),
  }),
  Object.freeze({
    id: 'v1_2_story_ch1',
    kind: 'feature',
    date: '12月アプデ',
    title: 'ストーリーモード チャプター1 実装',
    summary: '草原から戦場へ進む全15ステージ＆ハードモードを追加しました。',
    changes: Object.freeze([
      '横スクロール草原マップ（ステージ1〜15・報酬: ステージ数×1,000コイン）',
      'ステージ11以降は夕日の戦場背景、15はボス「エリートスポンジボール」',
      '全クリアでハードモード解放＆「リル・エリートスポンジボール」獲得可能',
    ]),
  }),
  Object.freeze({
    id: 'v1_3_mythic_glider',
    kind: 'feature',
    date: '12月アプデ',
    title: 'ミシック4種追加＆ドラゴングライダーボール登場',
    summary: 'レイドを廃止し、新ミシックとショップ限定ボールを追加しました。',
    changes: Object.freeze([
      'ミシック「アップグレードタイタン」4種を実装＆「📕」図鑑に対応',
      'ショップ「ボール」に「ドラゴングライダーボール」（100,000コイン）を追加',
      'レイドモードとレイド関連ボールを削除して整理',
    ]),
  }),
  Object.freeze({
    id: 'v1_4_craft_materials',
    kind: 'feature',
    date: '12月アプデ',
    title: '素材ドロップ＆クラフト機能 追加',
    summary: '対戦モードで素材を集めてアイテムを作れるようになりました。',
    changes: Object.freeze([
      'スポンジ系を倒すと50%で「スポンジのかけら」1〜3個ドロップ',
      'クラフトに「スポンジの精霊」（かけら10個／ドロップ率50%→100%）を追加',
      'モード選択「📕」の右に素材ガイド「🛍️」ボタンを追加',
    ]),
  }),
  Object.freeze({
    id: 'v1_41_bugfixes',
    kind: 'bugfix',
    date: '12月修正',
    title: '戦闘処理・ボタン操作の不具合修正',
    summary: '未定義関数エラーやモーダル操作の不具合を修正しました。',
    changes: Object.freeze([
      'DJボール衝撃波発動時のエラーを修正',
      'パーティモードに残っていた旧レイド処理をクリーンアップ',
      '注意事項や各モーダルの「閉じる」操作を安定化',
    ]),
  }),
  Object.freeze({
    id: 'v1_51_index_menu',
    kind: 'feature',
    date: '12月アプデ',
    title: 'ボール「インデックス」＆「➕」メニュー追加',
    summary: 'レアリティ順の図鑑と、すっきり整理されたロビーメニューを実装しました。',
    changes: Object.freeze([
      '全ボールをレアリティ順に一覧できる「インデックス」を追加（未所持は真っ黒）',
      '左上「❓」下の「➕」ボタンからインデックス・クラフト・トレードを開閉可能に',
      'ロビー下部に「1月1日から正月イベントの制作スタート！」の告知を追加',
    ]),
  }),
  Object.freeze({
    id: 'v1_61_updates_theater',
    kind: 'feature',
    date: '最新',
    title: '「アップデート内容」＆紹介映像シアター追加',
    summary: '更新履歴のバージョン管理と、アニメーション付き紹介映像を楽しめるようになりました。',
    showcaseReelId: 'latest',
    changes: Object.freeze([
      '「➕」メニューに「アップデート内容」を追加（Ver 1.0基準で自動加算）',
      '仕様追加・イベント追加は +0.1、バグ修正は +0.01 でバージョン表示',
      '「ファンボット紹介映像」「最新アプデ紹介」を再生できるシアターを収録',
    ]),
  }),
]);

export const SHOWCASE_REELS = Object.freeze([
  Object.freeze({
    id: 'fanbot',
    tabLabel: '🎬 ファンボット紹介映像',
    title: 'ファンボット軍団 紹介トレーラー',
    badge: 'Ver 1.1〜 収録',
    theme: 'theme-fanbot',
    scenes: Object.freeze([
      Object.freeze({
        id: 'fb_intro',
        durationMs: 3800,
        kicker: 'SPECIAL SHOWCASE',
        headline: 'ファンボット軍団、参戦！',
        subline: '控えにいるだけで味方全体を強化する超サポートシリーズ！',
        caption: '今回はチームに編成するだけで大活躍する「ファンボット」3体を紹介します！',
        ballIds: Object.freeze(['radio_fanbot_ball', 'announcer_fanbot_ball', 'dj_fanbot_ball']),
        accent: '#38bdf8',
      }),
      Object.freeze({
        id: 'fb_radio',
        durationMs: 4200,
        kicker: 'SUPER RARE · ファンボット',
        headline: 'ラジオファンボットボール',
        subline: 'HP 20 / ATK 1 · 味方全員の攻撃力 ×1.2倍',
        caption: '先頭でも控えでも生きている限り、チーム全員の攻撃力を1.2倍にブースト！',
        ballIds: Object.freeze(['radio_fanbot_ball']),
        accent: '#a3e635',
      }),
      Object.freeze({
        id: 'fb_announcer',
        durationMs: 4200,
        kicker: 'LEGEND · ファンボット',
        headline: 'アナウンサーファンボットボール',
        subline: 'HP 25 / ATK 1.5 · 全員の攻撃＆最大HP ×1.15倍',
        caption: '実況ボイスで士気アップ！味方全員の攻撃力と最大HPを1.15倍に強化します。',
        ballIds: Object.freeze(['announcer_fanbot_ball']),
        accent: '#facc15',
      }),
      Object.freeze({
        id: 'fb_dj',
        durationMs: 4500,
        kicker: 'UNIQUE · ファンボット',
        headline: 'DJファンボットボール',
        subline: 'HP 40 / ATK 2 · 全員HP&攻撃×1.4倍＋4T毎×1.8倍',
        caption: '常時1.4倍バフに加え、4ターンに一度ネオンビートで味方全員の攻撃力を1.8倍！',
        ballIds: Object.freeze(['dj_fanbot_ball']),
        accent: '#f472b6',
      }),
    ]),
  }),
  Object.freeze({
    id: 'latest',
    tabLabel: '🎬 最新アプデ紹介 (Ver 1.61)',
    title: 'ボールタイピング 最新アップデート映像',
    badge: 'NEW · Ver 1.61',
    theme: 'theme-latest',
    scenes: Object.freeze([
      Object.freeze({
        id: 'lt_ver',
        durationMs: 3800,
        kicker: 'VERSION ROADMAP',
        headline: 'Ver 1.0 → Ver 1.61 へ進化！',
        subline: '仕様追加 +0.1 / イベント +0.1 / バグ修正 +0.01',
        caption: 'アップデートするたびに「アップデート内容」に最新情報と映像が追加されます！',
        ballIds: Object.freeze(['sponge_ball', 'dragon_glider_ball']),
        accent: '#a78bfa',
      }),
      Object.freeze({
        id: 'lt_craft',
        durationMs: 4200,
        kicker: 'CRAFT & MATERIAL',
        headline: 'スポンジのかけら ×10 → スポンジの精霊',
        subline: '対戦ドロップ率 50% → 100% にパワーアップ！',
        caption: '対戦モードでスポンジ系を倒してかけらを集め、「クラフト」で精霊を作ろう！',
        ballIds: Object.freeze(['sponge_ball', 'titan_sponge_ball']),
        accent: '#fb923c',
      }),
      Object.freeze({
        id: 'lt_index',
        durationMs: 4200,
        kicker: 'BALL INDEX',
        headline: 'レアリティ順「インデックス」登場！',
        subline: '未所持のボールは真っ黒シルエットで秘密表示！',
        caption: '「❓」下の「➕」ボタンからインデックス・クラフト・トレード・アプデ内容を開けます。',
        ballIds: Object.freeze(['dj_fanbot_ball', 'elite_sponge_ball']),
        accent: '#34d399',
        silhouetteLast: true,
      }),
      Object.freeze({
        id: 'lt_newyear',
        durationMs: 4200,
        kicker: 'COMING SOON · 2027',
        headline: '🎍 1月1日 正月イベント制作スタート！',
        subline: '次の大型アップデートもお楽しみに！',
        caption: '新年のイベントや新ボール・紹介映像をどんどん追加予定！お見逃しなく！',
        ballIds: Object.freeze(['upgraded_titan_sponge_ball']),
        accent: '#f87171',
      }),
    ]),
  }),
]);

export function getVersionIncrement(kind) {
  return Object.prototype.hasOwnProperty.call(VERSION_INCREMENT_BY_KIND, kind)
    ? VERSION_INCREMENT_BY_KIND[kind]
    : 0;
}

export function formatVersionFromHundredths(hundredths) {
  const safe = Math.max(0, Math.round(Number(hundredths) || 0));
  const major = Math.floor(safe / 100);
  const minor = safe % 100;
  if (minor === 0) return `${major}.0`;
  if (minor % 10 === 0) return `${major}.${minor / 10}`;
  return `${major}.${String(minor).padStart(2, '0')}`;
}

export function buildUpdateLog(rawEntries = UPDATE_ENTRIES_RAW, startHundredths = BASE_VERSION_HUNDREDTHS) {
  const list = Array.isArray(rawEntries) ? rawEntries : [];
  let current = Math.max(0, Math.round(Number(startHundredths) || BASE_VERSION_HUNDREDTHS));
  const built = [];

  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue;
    const deltaHundredths = getVersionIncrement(raw.kind);
    current += deltaHundredths;
    const meta = UPDATE_KIND_META[raw.kind] || UPDATE_KIND_META.feature;
    built.push({
      ...raw,
      versionHundredths: current,
      version: formatVersionFromHundredths(current),
      deltaHundredths,
      deltaLabel: raw.kind === 'base' ? '初期' : meta.shortDelta,
      kindLabel: meta.label,
      kindColorClass: meta.colorClass,
    });
  }

  return built;
}

export function getCurrentAppVersion(rawEntries = UPDATE_ENTRIES_RAW) {
  const built = buildUpdateLog(rawEntries);
  if (built.length === 0) return formatVersionFromHundredths(BASE_VERSION_HUNDREDTHS);
  return built[built.length - 1].version;
}

export function filterUpdateLog(entries, kindFilter = 'all') {
  if (!Array.isArray(entries)) return [];
  if (!kindFilter || kindFilter === 'all') return entries;
  return entries.filter((entry) => entry.kind === kindFilter);
}

export function getShowcaseReelById(reelId) {
  return SHOWCASE_REELS.find((r) => r.id === reelId) || SHOWCASE_REELS[0] || null;
}
