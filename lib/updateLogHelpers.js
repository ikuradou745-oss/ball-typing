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
    showcaseReelId: 'story_boss',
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
    title: '「アップデート内容」＆実戦映像シアター追加',
    summary: '更新履歴のバージョン管理と、実際の試合映像付きの紹介シアターを楽しめます。',
    showcaseReelId: 'latest',
    changes: Object.freeze([
      '「➕」メニューに「アップデート内容」を追加（Ver 1.0基準で自動加算）',
      '仕様追加・イベント追加は +0.1、バグ修正は +0.01 でバージョン表示',
      'ファンボット・最新アプデ・ストーリーボス戦の試合中アニメーション映像を収録',
    ]),
  }),
  Object.freeze({
    id: 'v1_71_newyear_event_hub',
    kind: 'event',
    date: '1月1日',
    title: '「正月イベント」ボタン＆メニュー追加（準備中）',
    summary: 'ロビー下部に「正月イベント」を追加し、各コンテンツの準備中メニューを公開しました。',
    changes: Object.freeze([
      'ロビー下部に「正月イベント」ボタンを追加',
      'イベント内に「プレイ」「ショップ」「タスク」のメニューを追加（現在準備中）',
    ]),
  }),
  Object.freeze({
    id: 'v1_81_newyear_shop_and_balls',
    kind: 'event',
    date: '1月1日',
    title: '正月ショップ・正月クレート＆新ボール6体追加！',
    summary: '専用通貨「🧧ポチ袋」で引ける正月クレートと、個性豊かな正月限定ボール6体を実装しました。',
    changes: Object.freeze([
      '正月イベントに「ショップ」をオープン（100🧧で正月クレート1個、10個/100個まとめ買い対応）',
      '新ボール6体：お餅(75%)・書き初め(20%)・神社(4%)・お年玉(0.9%)・おせち(0.09%)・初日の出(0.01%)',
      '「初日の出」全体攻撃アニメや「おせち」三段重切替などの専用能力を実装',
    ]),
  }),
  Object.freeze({
    id: 'v1_91_story_movies_and_permaban',
    kind: 'feature',
    date: '1月2日',
    title: '「ストーリームービー」3話公開＆不正対策強化！',
    summary: '「➕」メニューにチャプター1全3話の迫力アニメを追加し、未公開ボール所持時の永久BAN保護を厳重に実装しました。',
    changes: Object.freeze([
      '「➕」→「アップデート内容」の下に「ストーリームービー」を追加',
      '全3話収録：第1話(1〜10ステージ)／第2話(11〜15・ボス戦)／第3話(ハードモード)',
      '会話吹き出し・タイピング連打・必殺エフェクトが連動するシアター再生を実装',
      '正月イベント「プレイ」公開前に正月クレート限定ボールを所持した場合の永久BANと厳重保存を実装',
    ]),
  }),
]);

export const SHOWCASE_REELS = Object.freeze([
  Object.freeze({
    id: 'fanbot',
    tabLabel: '🎬 ファンボット紹介映像',
    title: 'ファンボット軍団 紹介トレーラー',
    badge: 'Ver 1.1〜 実戦収録',
    theme: 'theme-fanbot',
    scenes: Object.freeze([
      Object.freeze({
        id: 'fb_intro',
        kind: 'title',
        durationMs: 3200,
        kicker: 'SPECIAL SHOWCASE',
        headline: 'ファンボット軍団、参戦！',
        subline: '控えにいるだけで味方全体を強化する超サポートシリーズ',
        caption: 'まずは3体の実際の試合中シーンを順番に見てみよう！',
        ballIds: Object.freeze(['radio_fanbot_ball', 'announcer_fanbot_ball', 'dj_fanbot_ball']),
        accent: '#38bdf8',
      }),
      Object.freeze({
        id: 'fb_radio_match',
        kind: 'battle_demo',
        durationMs: 5200,
        kicker: 'MATCH FOOTAGE',
        headline: 'ラジオファンボット 実戦',
        caption: '控えのラジオファンボットが自動で味方全員の攻撃力を1.2倍に強化！タイピングで敵を撃破！',
        ballIds: Object.freeze(['sponge_ball', 'radio_fanbot_ball', 'sword_ball', 'shield_ball']),
        accent: '#a3e635',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-meadow',
          arenaLabel: '対戦モード · 草原',
          turnLabel: 'TURN 1',
          typingWord: 'radio',
          beamStyle: 'strike',
          allyBuffText: 'ラジオ効果: 全員 ATK ×1.2!',
          impactCallout: '-2.4',
          impactSub: 'ブースト命中!',
          allies: Object.freeze([
            Object.freeze({ id: 'radio_fanbot_ball', role: 'bench', label: 'ラジオ', hpBefore: 20, hpAfter: 20, maxHp: 20, atkText: 'ATK 1' }),
            Object.freeze({ id: 'sponge_ball', role: 'front', label: 'スポンジ', hpBefore: 10, hpAfter: 10, maxHp: 10, atkText: '1 → 1.2' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'sword_ball', role: 'front', label: 'ソード', hpBefore: 12, hpAfter: 9.6, maxHp: 12, atkText: 'ATK 1.7' }),
            Object.freeze({ id: 'shield_ball', role: 'bench', label: '盾', hpBefore: 24, hpAfter: 24, maxHp: 24, atkText: 'ATK 1.5' }),
          ]),
        }),
      }),
      Object.freeze({
        id: 'fb_announcer_match',
        kind: 'battle_demo',
        durationMs: 5400,
        kicker: 'MATCH FOOTAGE',
        headline: 'アナウンサーファンボット 実戦',
        caption: '実況オーラで味方全員の最大HPと攻撃力が1.15倍に上昇！耐久しながら高火力を叩き込もう！',
        ballIds: Object.freeze(['spear_ball', 'announcer_fanbot_ball', 'iron_ball', 'magician_ball']),
        accent: '#facc15',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-stadium',
          arenaLabel: '対戦モード · スタジアム',
          turnLabel: 'TURN 2',
          typingWord: 'voice',
          beamStyle: 'wave',
          allyBuffText: '実況オーラ: HP&ATK ×1.15!',
          impactCallout: '-4.2',
          impactSub: '強化アタック!',
          allies: Object.freeze([
            Object.freeze({ id: 'announcer_fanbot_ball', role: 'bench', label: 'アナウンサー', hpBefore: 25, hpAfter: 28.8, maxHp: 28.8, atkText: 'ATK 1.7' }),
            Object.freeze({ id: 'spear_ball', role: 'front', label: '槍', hpBefore: 15, hpAfter: 17.3, maxHp: 17.3, atkText: '1.2 → 1.4' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'iron_ball', role: 'front', label: '鉄', hpBefore: 25, hpAfter: 20.8, maxHp: 25, atkText: 'ATK 3' }),
            Object.freeze({ id: 'magician_ball', role: 'bench', label: 'マジシャン', hpBefore: 24, hpAfter: 24, maxHp: 24, atkText: 'ATK 1.9' }),
          ]),
        }),
      }),
      Object.freeze({
        id: 'fb_dj_match',
        kind: 'battle_demo',
        durationMs: 5800,
        kicker: 'MATCH FOOTAGE',
        headline: 'DJファンボット TURN 4 爆発！',
        caption: '常時1.4倍バフに加え、4ターン毎のネオンビートで攻撃力がさらに1.8倍！一撃KO級の大ダメージ！',
        ballIds: Object.freeze(['dj_fanbot_ball', 'radio_fanbot_ball', 'titan_sponge_ball', 'iron_ball']),
        accent: '#f472b6',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-neon',
          arenaLabel: 'ネオンステージ · TURN 4',
          turnLabel: 'TURN 4 BEAT!',
          typingWord: 'beat',
          beamStyle: 'laser',
          cutsceneBanner: 'DJネオンビート発動！全員 ATK ×1.8！',
          allyBuffText: '常時×1.4 × ビート×1.8!',
          impactCallout: '-24 KO!',
          impactSub: 'ネオン衝撃波!',
          allies: Object.freeze([
            Object.freeze({ id: 'radio_fanbot_ball', role: 'bench', label: 'ラジオ', hpBefore: 28, hpAfter: 28, maxHp: 28, atkText: 'ATK ×3.0' }),
            Object.freeze({ id: 'dj_fanbot_ball', role: 'front', label: 'DJファン', hpBefore: 40, hpAfter: 56, maxHp: 56, atkText: '2 → 6.0' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'titan_sponge_ball', role: 'front', label: 'タイタンスポンジ', hpBefore: 24, hpAfter: 0, maxHp: 24, atkText: 'ATK 3.6' }),
            Object.freeze({ id: 'iron_ball', role: 'bench', label: '鉄', hpBefore: 25, hpAfter: 16, maxHp: 25, atkText: 'ATK 3' }),
          ]),
        }),
      }),
      Object.freeze({
        id: 'fb_combo_match',
        kind: 'battle_demo',
        durationMs: 6000,
        kicker: 'MATCH FOOTAGE',
        headline: '3体フル編成コンボ！',
        caption: '3体すべて並べるとラジオ×アナウンサー×DJのバフが重複！ボス戦でも圧倒的火力が出せます！',
        ballIds: Object.freeze(['dj_fanbot_ball', 'announcer_fanbot_ball', 'radio_fanbot_ball', 'elite_sponge_ball']),
        accent: '#38bdf8',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-warzone',
          arenaLabel: '夕日の戦場 · BOSS',
          turnLabel: 'TURN 4 COMBO',
          typingWord: 'fanbot',
          beamStyle: 'laser',
          cutsceneBanner: 'ファンボット3体コンボ！総火力 ATK ×3.48！',
          allyBuffText: '×1.2 ×1.15 ×1.4 ×1.8',
          impactCallout: '-42!',
          impactSub: 'フルバフ直撃!',
          allies: Object.freeze([
            Object.freeze({ id: 'radio_fanbot_ball', role: 'bench', label: 'ラジオ', hpBefore: 32, hpAfter: 32, maxHp: 32, atkText: '×1.2' }),
            Object.freeze({ id: 'announcer_fanbot_ball', role: 'bench', label: 'アナウンサー', hpBefore: 40, hpAfter: 40, maxHp: 40, atkText: '×1.15' }),
            Object.freeze({ id: 'dj_fanbot_ball', role: 'front', label: 'DJファン', hpBefore: 64, hpAfter: 64, maxHp: 64, atkText: 'ATK 7.0' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'elite_sponge_ball', role: 'front', label: 'エリートスポンジ', hpBefore: 120, hpAfter: 78, maxHp: 120, atkText: 'BOSS ATK 4' }),
          ]),
        }),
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
        kind: 'title',
        durationMs: 3200,
        kicker: 'VERSION ROADMAP',
        headline: 'Ver 1.0 → Ver 1.61 へ進化！',
        subline: '仕様追加 +0.1 / イベント +0.1 / バグ修正 +0.01',
        caption: '新機能の試合中映像と、今後の予定まとめてチェック！',
        ballIds: Object.freeze(['sponge_ball', 'dragon_glider_ball']),
        accent: '#a78bfa',
      }),
      Object.freeze({
        id: 'lt_craft_match',
        kind: 'battle_demo',
        durationMs: 5600,
        kicker: 'MATCH FOOTAGE',
        headline: 'スポンジのかけら ドロップ実戦！',
        caption: '対戦モードでスポンジ系を倒すと50%でかけら出現！「スポンジの精霊」でドロップ率100%に！',
        ballIds: Object.freeze(['upgraded_titan_sponge_ball', 'sponge_ball', 'titan_sponge_ball']),
        accent: '#fb923c',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-meadow',
          arenaLabel: '対戦モード · 素材ドロップ',
          turnLabel: 'WAVE 3',
          typingWord: 'sponge',
          beamStyle: 'strike',
          allyBuffText: 'スポンジの精霊: DROP 100%!',
          impactCallout: '-12 KO!',
          impactSub: '撃破ボーナス!',
          lootPopup: 'スポンジのかけら ×2 獲得！',
          allies: Object.freeze([
            Object.freeze({ id: 'upgraded_titan_sponge_ball', role: 'front', label: 'UPタイタンスポンジ', hpBefore: 45, hpAfter: 45, maxHp: 45, atkText: 'ATK 3' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'sponge_ball', role: 'front', label: 'スポンジ', hpBefore: 10, hpAfter: 0, maxHp: 10, atkText: 'ATK 1' }),
            Object.freeze({ id: 'titan_sponge_ball', role: 'bench', label: 'タイタン', hpBefore: 24, hpAfter: 18, maxHp: 24, atkText: 'ATK 3.6' }),
          ]),
        }),
      }),
      Object.freeze({
        id: 'lt_glider_match',
        kind: 'battle_demo',
        durationMs: 5800,
        kicker: 'MATCH FOOTAGE',
        headline: 'ドラゴングライダー 演出＆スタン！',
        caption: '4ターンに一度「水に落ちて絶望…」カットシーン発動！攻撃力×1.75ダメージと1ターンスタン！',
        ballIds: Object.freeze(['dragon_glider_ball', 'iron_ball', 'shield_ball']),
        accent: '#38bdf8',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-stadium',
          arenaLabel: 'ショップ限定 · SR 100,000コイン',
          turnLabel: 'TURN 4 SKILL',
          typingWord: 'glider',
          beamStyle: 'despair',
          cutsceneBanner: 'ドラゴングライダー失敗… 水に落ちて絶望！',
          allyBuffText: 'SASUKE枠 · 4Tスキル発動!',
          impactCallout: '-4.9 STUN!',
          impactSub: 'ATK×1.75 + 1Tスタン',
          showStunOnImpact: true,
          allies: Object.freeze([
            Object.freeze({ id: 'dragon_glider_ball', role: 'front', label: 'ドラゴングライダー', hpBefore: 25, hpAfter: 25, maxHp: 25, atkText: 'ATK 2.8' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'iron_ball', role: 'front', label: '鉄', hpBefore: 25, hpAfter: 20.1, maxHp: 25, atkText: 'ATK 3' }),
            Object.freeze({ id: 'shield_ball', role: 'bench', label: '盾', hpBefore: 24, hpAfter: 24, maxHp: 24, atkText: 'ATK 1.5' }),
          ]),
        }),
      }),
      Object.freeze({
        id: 'lt_index',
        kind: 'title',
        durationMs: 3600,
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
        kind: 'title',
        durationMs: 3600,
        kicker: 'COMING SOON · 2027',
        headline: '🎍 1月1日 正月イベント制作スタート！',
        subline: '次の大型アップデートもお楽しみに！',
        caption: '新年のイベントや新ボール・試合映像をどんどん追加予定！お見逃しなく！',
        ballIds: Object.freeze(['upgraded_titan_sponge_ball']),
        accent: '#f87171',
      }),
    ]),
  }),
  Object.freeze({
    id: 'story_boss',
    tabLabel: '⚔ ストーリー・ボス戦映像',
    title: 'チャプター1 戦場＆ボス実戦映像',
    badge: 'CHAPTER 1 収録',
    theme: 'theme-latest',
    scenes: Object.freeze([
      Object.freeze({
        id: 'sb_warzone',
        kind: 'battle_demo',
        durationMs: 5200,
        kicker: 'STAGE 11-14',
        headline: '夕日の戦場バトル！',
        caption: 'ステージ11からは戦場が激化！夕日と焼けた建物の背景で高レベル敵チームと連戦だ！',
        ballIds: Object.freeze(['spear_ball', 'dj_fanbot_ball', 'sword_ball', 'shield_ball']),
        accent: '#fb923c',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-warzone',
          arenaLabel: 'ストーリー · STAGE 11',
          turnLabel: 'STAGE 11',
          typingWord: 'victory',
          beamStyle: 'strike',
          allyBuffText: '戦場背景 突入!',
          impactCallout: '-14!',
          impactSub: '先制クリティカル',
          allies: Object.freeze([
            Object.freeze({ id: 'dj_fanbot_ball', role: 'bench', label: 'DJファン', hpBefore: 56, hpAfter: 56, maxHp: 56, atkText: 'ATK ×1.4' }),
            Object.freeze({ id: 'spear_ball', role: 'front', label: '槍 Lv.25', hpBefore: 32, hpAfter: 32, maxHp: 32, atkText: 'ATK 3.8' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'sword_ball', role: 'front', label: 'ソード Lv.15', hpBefore: 24, hpAfter: 10, maxHp: 24, atkText: 'ATK 3.4' }),
            Object.freeze({ id: 'shield_ball', role: 'bench', label: '盾 Lv.15', hpBefore: 48, hpAfter: 48, maxHp: 48, atkText: 'ATK 3.0' }),
          ]),
        }),
      }),
      Object.freeze({
        id: 'sb_elite_boss',
        kind: 'battle_demo',
        durationMs: 6000,
        kicker: 'STAGE 15 BOSS',
        headline: 'エリートスポンジボール 復活＆吸収！',
        caption: 'HP120のボス！6ターン毎にダメージ吸収＋最大15回復、倒してもHP50%で復活し攻撃力1.5倍！',
        ballIds: Object.freeze(['upgraded_titan_sponge_ball', 'announcer_fanbot_ball', 'elite_sponge_ball']),
        accent: '#f87171',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-warzone',
          arenaLabel: 'STAGE 15 · ボスバトル',
          turnLabel: 'TURN 6 BOSS',
          typingWord: 'boss',
          beamStyle: 'absorb',
          cutsceneBanner: 'ボス能力: 復活(HP50% / ATK×1.5) & 6T吸収！',
          allyBuffText: '総攻撃チャンス!',
          impactCallout: 'HP +15 吸収!',
          impactSub: 'ダメージ吸収シールド',
          showAbsorbOnImpact: true,
          showReviveOnEnd: true,
          allies: Object.freeze([
            Object.freeze({ id: 'announcer_fanbot_ball', role: 'bench', label: 'アナウンサー', hpBefore: 25, hpAfter: 25, maxHp: 25, atkText: '×1.15' }),
            Object.freeze({ id: 'upgraded_titan_sponge_ball', role: 'front', label: 'UPタイタン', hpBefore: 45, hpAfter: 45, maxHp: 45, atkText: 'ATK 3.5' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'elite_sponge_ball', role: 'front', label: 'エリートスポンジ', hpBefore: 45, hpAfter: 60, maxHp: 120, atkText: 'ATK 4 → 6' }),
          ]),
        }),
      }),
      Object.freeze({
        id: 'sb_lil_reward',
        kind: 'battle_demo',
        durationMs: 5600,
        kicker: 'HARD MODE REWARD',
        headline: 'リル・エリートスポンジボール 参戦！',
        caption: 'ハードモード全15ステージ制覇で獲得！ボスと同じ復活＆吸収能力を持つ心強い味方だ！',
        ballIds: Object.freeze(['lil_elite_sponge_ball', 'radio_fanbot_ball', 'iron_ball', 'magician_ball']),
        accent: '#facc15',
        battleDemo: Object.freeze({
          arenaTheme: 'arena-hard_warzone',
          arenaLabel: 'ハードモード · 報酬ボール',
          turnLabel: 'HARD CLEAR',
          typingWord: 'elite',
          beamStyle: 'laser',
          cutsceneBanner: 'ハード15クリア報酬「リル・エリートスポンジボール」！',
          allyBuffText: '復活 & 吸収 継承!',
          impactCallout: '-22 KO!',
          impactSub: 'ATK 3.5 × 強化',
          allies: Object.freeze([
            Object.freeze({ id: 'radio_fanbot_ball', role: 'bench', label: 'ラジオ', hpBefore: 20, hpAfter: 20, maxHp: 20, atkText: '×1.2' }),
            Object.freeze({ id: 'lil_elite_sponge_ball', role: 'front', label: 'リル・エリート', hpBefore: 40, hpAfter: 40, maxHp: 40, atkText: 'ATK 3.5' }),
          ]),
          enemies: Object.freeze([
            Object.freeze({ id: 'iron_ball', role: 'front', label: '鉄', hpBefore: 22, hpAfter: 0, maxHp: 25, atkText: 'ATK 3' }),
            Object.freeze({ id: 'magician_ball', role: 'bench', label: 'マジシャン', hpBefore: 24, hpAfter: 16, maxHp: 24, atkText: 'ATK 1.9' }),
          ]),
        }),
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

/**
 * Pure frame calculator for animated in-match gameplay scenes (`kind: 'battle_demo'`).
 * Maps normalized progress [0..1] deterministically so Play, Pause, and Timeline Scrub
 * stay 100% synchronized like real video footage.
 */
export function computeBattleDemoFrame(battleDemo, progressRatio = 0) {
  const demo = battleDemo && typeof battleDemo === 'object' ? battleDemo : {};
  const p = Math.max(0, Math.min(1, Number(progressRatio) || 0));
  const word = String(demo.typingWord || 'attack');
  const allies = Array.isArray(demo.allies) ? demo.allies : [];
  const enemies = Array.isArray(demo.enemies) ? demo.enemies : [];

  let phase = 'intro';
  if (p >= 0.8) phase = 'ko';
  else if (p >= 0.62) phase = 'impact';
  else if (p >= 0.34) phase = 'typing';
  else if (p >= 0.14) phase = 'buff';

  // Typing progresses smoothly between 0.30 and 0.60
  const typingSpan = (p - 0.3) / 0.3;
  const typedCount = p < 0.3 ? 0 : p >= 0.6 ? word.length : Math.min(word.length, Math.max(0, Math.floor(typingSpan * (word.length + 0.25))));
  const typingDone = typedCount >= word.length;

  const showBuff = p >= 0.14 && p < 0.96;
  const showCutscene = Boolean(demo.cutsceneBanner) && p >= 0.18 && p < 0.56;
  const showBeam = p >= 0.6 && p < 0.8;
  const attackerLunge = p >= 0.58 && p < 0.78;
  const enemyFlash = p >= 0.64 && p < 0.76;
  const showImpact = p >= 0.63 && p < 0.98;
  const showLoot = Boolean(demo.lootPopup) && p >= 0.78;
  const showStunStars = Boolean(demo.showStunOnImpact) && p >= 0.66;
  const showAbsorbShield = Boolean(demo.showAbsorbOnImpact) && p >= 0.6 && p < 0.84;
  const showReviveAura = Boolean(demo.showReviveOnEnd) && p >= 0.78;

  // Interpolate ally & enemy HP smoothly across buff / impact phases
  const allyHpValues = allies.map((u) => {
    const start = Number(u.hpBefore ?? u.maxHp ?? 10);
    const end = Number(u.hpAfter ?? start);
    if (p < 0.16) return start;
    if (p >= 0.3) return end;
    const t = (p - 0.16) / 0.14;
    return Number((start + (end - start) * t).toFixed(1));
  });

  const enemyHpValues = enemies.map((u) => {
    const start = Number(u.hpBefore ?? u.maxHp ?? 10);
    const end = Number(u.hpAfter ?? start);
    if (p < 0.63) return start;
    if (p >= 0.78) return end;
    const t = (p - 0.63) / 0.15;
    return Number((start + (end - start) * t).toFixed(1));
  });

  return {
    progress: p,
    phase,
    word,
    typedCount,
    typedWord: word.slice(0, typedCount),
    remainingWord: word.slice(typedCount),
    typingDone,
    showBuff,
    showCutscene,
    showBeam,
    beamStyle: showBeam ? (demo.beamStyle || 'strike') : 'none',
    attackerLunge,
    enemyFlash,
    showImpact,
    showLoot,
    showStunStars,
    showAbsorbShield,
    showReviveAura,
    allyHpValues,
    enemyHpValues,
    enemyDefeated: enemyHpValues.map((hp) => hp <= 0),
  };
}
