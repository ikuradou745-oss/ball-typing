// Story Mode Chapter 1 animated movie scripts and deterministic frame calculator.
// All ball IDs match assets/ballImages.js BALL_CATALOG.

export const STORY_MOVIES = Object.freeze([
  Object.freeze({
    id: 'ch1_ep1',
    episodeNum: 1,
    tabLabel: '第1話 · 1〜10',
    title: '第1話：平和な草原と10の試練',
    subtitle: '穏やかな日常から、タイタンツリー決戦まで',
    stageRange: 'STAGE 1 – 10',
    accent: '#22c55e',
    scenes: Object.freeze([
      Object.freeze({
        id: 'ep1_peace',
        stageLabel: 'PROLOGUE · 平和な草原',
        bgTheme: 'peace',
        durationMs: 4600,
        caption: '風がそよぐ穏やかな草原。ボールたちは平和に暮らしていた。',
        narration: 'チャプター1：ある日の草原 — すべての始まり。',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'sponge_ball', label: 'スポンジ', levelText: 'Lv.1', maxHp: 10, hpStart: 10, hpEnd: 10 }),
          Object.freeze({ id: 'grass_ball', label: '草ボール', levelText: 'Lv.1', maxHp: 12, hpStart: 12, hpEnd: 12 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'stone_ball', label: '石ボール', levelText: 'Lv.1', maxHp: 14, hpStart: 14, hpEnd: 14 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: 'スポンジ',
          text: '今日もいい天気だな〜！みんなでタイピング練習しようぜ！',
          mood: 'calm',
        }),
      }),
      Object.freeze({
        id: 'ep1_st1_4',
        stageLabel: 'STAGE 1–4 · スポンジ軍団襲来',
        bgTheme: 'peace',
        durationMs: 5600,
        caption: '突如、草原の向こうから暴走したスポンジの大群が押し寄せる！',
        narration: 'ステージ1〜4：次々と現れるスポンジたちをタイピングで食い止めろ！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'sponge_ball', label: 'スポンジ', levelText: '味方', maxHp: 18, hpStart: 18, hpEnd: 16 }),
          Object.freeze({ id: 'sword_ball', label: 'ソード', levelText: '味方', maxHp: 15, hpStart: 15, hpEnd: 15 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'sponge_ball', label: 'スポンジ×4', levelText: 'Lv.1', maxHp: 16, hpStart: 16, hpEnd: 0 }),
          Object.freeze({ id: 'sponge_ball', label: 'スポンジ×6', levelText: 'Lv.25', maxHp: 22, hpStart: 22, hpEnd: 8 }),
        ]),
        dialogue: Object.freeze({
          side: 'right',
          speaker: '暴走スポンジ',
          text: 'ボヨンッ！この草原は今日からオレたちのものだ！',
          mood: 'angry',
        }),
        typingBattle: Object.freeze({
          kana: 'そうげんをまもれ',
          romaji: 'sougenwomamore',
          combo: '4 COMBO!',
          badge: 'TYPING SLASH',
          dmgText: '-16!',
          fxKind: 'slash',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep1_st5_titan',
        stageLabel: 'STAGE 5 · 中ボス出現',
        bgTheme: 'dusk',
        durationMs: 6000,
        caption: '地響きとともに、巨大な「タイタンスポンジ」2体が立ちはだかる！',
        narration: 'ステージ5：最初の中ボス戦！連撃タイピングで押し返せ！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'sponge_ball', label: 'スポンジ', levelText: '味方', maxHp: 20, hpStart: 16, hpEnd: 14 }),
          Object.freeze({ id: 'spear_ball', label: '槍ボール', levelText: '味方', maxHp: 18, hpStart: 18, hpEnd: 18 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'titan_sponge_ball', label: 'タイタンスポンジ', levelText: 'Lv.15', maxHp: 30, hpStart: 30, hpEnd: 0 }),
          Object.freeze({ id: 'titan_sponge_ball', label: 'タイタンスポンジ', levelText: 'Lv.15', maxHp: 30, hpStart: 30, hpEnd: 10 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: '槍ボール',
          text: 'デカいのが2体も…！息を合わせて一気に撃ち抜くぞ！',
          mood: 'heroic',
        }),
        typingBattle: Object.freeze({
          kana: 'たいぴんぐれんだ',
          romaji: 'taipingurenda',
          combo: '8 COMBO!!',
          badge: 'CRITICAL BEAM',
          dmgText: '-30 KO!',
          fxKind: 'laser',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep1_st6_9_forest',
        stageLabel: 'STAGE 6–9 · 草石木ツリー地帯',
        bgTheme: 'peace',
        durationMs: 5600,
        caption: '草原の奥は深い森。草・石・木材、そして巨大なツリーが道を塞ぐ！',
        narration: 'ステージ6〜9：自然の防壁を高速タイピングで突破せよ！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'magician_ball', label: 'マジシャン', levelText: '味方', maxHp: 24, hpStart: 24, hpEnd: 24 }),
          Object.freeze({ id: 'shield_ball', label: '盾ボール', levelText: '味方', maxHp: 28, hpStart: 28, hpEnd: 26 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'grass_ball', label: '草・石', levelText: 'Lv.25', maxHp: 24, hpStart: 24, hpEnd: 0 }),
          Object.freeze({ id: 'wood_ball', label: '木材', levelText: 'Lv.25', maxHp: 26, hpStart: 26, hpEnd: 10 }),
          Object.freeze({ id: 'tree_ball', label: 'ツリー', levelText: 'Lv.1', maxHp: 30, hpStart: 30, hpEnd: 16 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: 'マジシャン',
          text: '石の守りに木の壁か…なら魔力タイピングで吹き飛ばそう！',
          mood: 'excited',
        }),
        typingBattle: Object.freeze({
          kana: 'もりのかべとっぱ',
          romaji: 'morinokabetoppa',
          combo: '12 COMBO!!',
          badge: 'ARCANE BURST',
          dmgText: '-24!',
          fxKind: 'burst',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep1_st10_climax',
        stageLabel: 'STAGE 10 · 中ボス「タイタンツリー」',
        bgTheme: 'dusk',
        durationMs: 6400,
        caption: '空を覆う巨木「タイタンツリー」が咆哮！第1章前半のクライマックス！',
        narration: 'ステージ10：タイタンツリーを打ち破れば、夕日の戦場が姿を現す——！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'sword_ball', label: 'ソード', levelText: '味方', maxHp: 22, hpStart: 22, hpEnd: 18 }),
          Object.freeze({ id: 'magician_ball', label: 'マジシャン', levelText: '味方', maxHp: 26, hpStart: 26, hpEnd: 26 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'titan_tree_ball', label: 'タイタンツリー', levelText: 'Lv.25', maxHp: 45, hpStart: 45, hpEnd: 0 }),
          Object.freeze({ id: 'titan_tree_ball', label: 'タイタンツリー', levelText: 'Lv.25', maxHp: 45, hpStart: 45, hpEnd: 14 }),
        ]),
        dialogue: Object.freeze({
          side: 'right',
          speaker: 'タイタンツリー',
          text: 'ズゴゴゴ…！これより先、戦場の門は通さんぞ…！',
          mood: 'boss',
        }),
        typingBattle: Object.freeze({
          kana: 'たいぴんぐでうちぬけ',
          romaji: 'taipingudeuchinuke',
          combo: '15 COMBO MAX!',
          badge: 'ULTIMATE STRIKE',
          dmgText: '-45 KO!!',
          fxKind: 'boss',
          targetSide: 'right',
          shake: true,
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'ch1_ep2',
    episodeNum: 2,
    tabLabel: '第2話 · 11〜15',
    title: '第2話：夕日の戦場とエリートスポンジ',
    subtitle: '激戦のステージ11〜14、そしてボス決戦！',
    stageRange: 'STAGE 11 – 15',
    accent: '#fb923c',
    scenes: Object.freeze([
      Object.freeze({
        id: 'ep2_war_start',
        stageLabel: 'STAGE 11 · 夕日の戦場',
        bgTheme: 'war',
        durationMs: 5600,
        caption: '空が赤く染まり、草原は激戦の戦場へ。ソードと盾の精鋭が立ちふさがる！',
        narration: 'ステージ11：戦場フェーズ突入！固い盾をタイピングで貫け！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'spear_ball', label: '槍ボール', levelText: '味方', maxHp: 24, hpStart: 24, hpEnd: 20 }),
          Object.freeze({ id: 'shield_ball', label: '盾ボール', levelText: '味方', maxHp: 30, hpStart: 30, hpEnd: 28 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'sword_ball', label: 'ソード×4', levelText: 'Lv.15', maxHp: 24, hpStart: 24, hpEnd: 0 }),
          Object.freeze({ id: 'shield_ball', label: '盾×2', levelText: 'Lv.15', maxHp: 36, hpStart: 36, hpEnd: 16 }),
        ]),
        dialogue: Object.freeze({
          side: 'right',
          speaker: '戦場のソード',
          text: 'ここから先は本気の戦場だ！半端なタイピングでは斬られるぞ！',
          mood: 'angry',
        }),
        typingBattle: Object.freeze({
          kana: 'せんじょうをとっぱ',
          romaji: 'senjouwotoppa',
          combo: '6 COMBO!',
          badge: 'PIERCE COMBO',
          dmgText: '-24 KO!',
          fxKind: 'slash',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep2_st12_13',
        stageLabel: 'STAGE 12–13 · 魔導と鋼鉄の包囲網',
        bgTheme: 'war',
        durationMs: 5800,
        caption: '6体のマジシャン、続いて鉄×4と槍×2の鋼鉄部隊が襲いかかる！',
        narration: 'ステージ12〜13：魔法と鋼の猛攻！シールドを張って反撃だ！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'iron_ball', label: '鉄ボール', levelText: '味方', maxHp: 32, hpStart: 28, hpEnd: 25 }),
          Object.freeze({ id: 'magician_ball', label: 'マジシャン', levelText: '味方', maxHp: 28, hpStart: 28, hpEnd: 28 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'magician_ball', label: 'マジシャン', levelText: 'Lv.15', maxHp: 28, hpStart: 28, hpEnd: 0 }),
          Object.freeze({ id: 'iron_ball', label: '鉄×4', levelText: 'Lv.15', maxHp: 34, hpStart: 34, hpEnd: 10 }),
          Object.freeze({ id: 'spear_ball', label: '槍×2', levelText: 'Lv.25', maxHp: 26, hpStart: 26, hpEnd: 14 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: '鉄ボール',
          text: '攻撃をガードしたぞ！今だ、タイピングで一気に突き崩せ！',
          mood: 'heroic',
        }),
        typingBattle: Object.freeze({
          kana: 'てっぺきをくずせ',
          romaji: 'teppekiwokuzuse',
          combo: '11 COMBO!!',
          badge: 'SHIELD BREAK',
          dmgText: '-28!',
          fxKind: 'shield',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep2_st14_dj',
        stageLabel: 'STAGE 14 · Lv.100スポンジ＆DJ',
        bgTheme: 'war',
        durationMs: 6000,
        caption: 'なんとLv.100に鍛え上げられたスポンジと、音撃のDJが立ちはだかる！',
        narration: 'ステージ14：ボス直前の大関門！重低音ビートに負けず打ち込め！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'upgraded_titan_sponge_ball', label: 'UPタイタン', levelText: '味方', maxHp: 45, hpStart: 45, hpEnd: 38 }),
          Object.freeze({ id: 'dj_fanbot_ball', label: 'DJファン', levelText: '味方', maxHp: 40, hpStart: 40, hpEnd: 40 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'sponge_ball', label: 'スポンジ×4', levelText: 'Lv.100', maxHp: 38, hpStart: 38, hpEnd: 0 }),
          Object.freeze({ id: 'dj_ball', label: 'DJボール', levelText: 'Lv.15', maxHp: 36, hpStart: 36, hpEnd: 6 }),
        ]),
        dialogue: Object.freeze({
          side: 'right',
          speaker: 'DJボール',
          text: 'ヒャッハー！Lv.100のビートで吹き飛ばしてやるぜェ！',
          mood: 'excited',
        }),
        typingBattle: Object.freeze({
          kana: 'びーとをうちかえせ',
          romaji: 'bi-towouchikaese',
          combo: '14 COMBO!!',
          badge: 'SONIC COUNTER',
          dmgText: '-38 KO!',
          fxKind: 'laser',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep2_st15_boss_intro',
        stageLabel: 'STAGE 15 · ボス降臨',
        bgTheme: 'boss',
        durationMs: 5600,
        caption: '轟音とともに、チャプター1最強のボス「エリートスポンジボール」降臨！',
        narration: 'ステージ15：HP120の巨体。倒しても一度だけ復活する恐怖の能力を持つ！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'upgraded_titan_sponge_ball', label: 'UPタイタン', levelText: '味方', maxHp: 45, hpStart: 38, hpEnd: 26 }),
          Object.freeze({ id: 'dj_fanbot_ball', label: 'DJファン', levelText: '味方', maxHp: 40, hpStart: 40, hpEnd: 34 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'elite_sponge_ball', label: 'エリートスポンジ', levelText: 'BOSS', maxHp: 120, hpStart: 120, hpEnd: 60 }),
        ]),
        dialogue: Object.freeze({
          side: 'right',
          speaker: 'エリートスポンジ',
          text: 'フハハハ！貴様らのタイピングが、余の吸収シールドを貫けるかな？',
          mood: 'boss',
        }),
        typingBattle: Object.freeze({
          kana: 'えりーとをたおせ',
          romaji: 'eri-towotaose',
          combo: '18 COMBO!!',
          badge: 'BOSS ASSAULT',
          dmgText: '-60!',
          fxKind: 'burst',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep2_st15_revive',
        stageLabel: 'STAGE 15 · 決着の一撃！',
        bgTheme: 'boss',
        durationMs: 6600,
        caption: '倒れたはずのボスがATK1.5倍で復活！全員の想いを乗せた一撃で決着だ！',
        narration: '光が戦場を包み込み、チャプター1はついにクリアへ——だが、さらなる闇が待つ。',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'upgraded_titan_sponge_ball', label: 'UPタイタン', levelText: '味方', maxHp: 45, hpStart: 26, hpEnd: 26 }),
          Object.freeze({ id: 'dj_fanbot_ball', label: 'DJファン', levelText: '味方', maxHp: 40, hpStart: 34, hpEnd: 34 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'elite_sponge_ball', label: 'エリート（復活）', levelText: 'ATK×1.5', maxHp: 120, hpStart: 60, hpEnd: 0 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: 'UPタイタン',
          text: '復活しても関係ない！全員のコンボを乗せて——トドメだぁぁ！！',
          mood: 'heroic',
        }),
        typingBattle: Object.freeze({
          kana: 'しょうりのいちげき',
          romaji: 'shourinoichigeki',
          combo: '25 COMBO MAX!!',
          badge: 'FINAL FINISH',
          dmgText: '-60 FINISH!!',
          fxKind: 'boss',
          targetSide: 'right',
          shake: true,
        }),
      }),
    ]),
  }),

  Object.freeze({
    id: 'ch1_ep3',
    episodeNum: 3,
    tabLabel: '第3話 · ハード',
    title: '第3話：ハードモード覚醒・紅蓮の決戦',
    subtitle: 'HP1.5倍 / 攻1.25倍の狂気、そして報酬の奇跡！',
    stageRange: 'HARD MODE',
    accent: '#ef4444',
    scenes: Object.freeze([
      Object.freeze({
        id: 'ep3_awaken',
        stageLabel: 'HARD MODE · 紅蓮の警報',
        bgTheme: 'hard',
        durationMs: 5200,
        caption: '全15ステージを制覇した瞬間、戦場が深紅のオーラに包まれ再起動する！',
        narration: 'ハードモード解放：すべての敵が HP 1.5倍・攻撃力 1.25倍 に強化された！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'upgraded_titan_sponge_ball', label: 'UPタイタン', levelText: '挑戦者', maxHp: 45, hpStart: 45, hpEnd: 45 }),
          Object.freeze({ id: 'announcer_fanbot_ball', label: 'アナウンサー', levelText: '支援', maxHp: 30, hpStart: 30, hpEnd: 30 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'titan_tree_ball', label: '強化タイタンツリー', levelText: 'HARD', maxHp: 68, hpStart: 68, hpEnd: 68 }),
          Object.freeze({ id: 'elite_sponge_ball', label: '真・エリート', levelText: 'HARD', maxHp: 180, hpStart: 180, hpEnd: 180 }),
        ]),
        dialogue: Object.freeze({
          side: 'right',
          speaker: '真・エリート',
          text: 'ここからが本番だ…HP1.5倍、火力1.25倍の絶望を味わえ！',
          mood: 'boss',
        }),
      }),
      Object.freeze({
        id: 'ep3_hard_rush',
        stageLabel: 'HARD STAGE 10–14 · 極限連打',
        bgTheme: 'hard',
        durationMs: 6000,
        caption: '強化された敵軍団が怒涛の猛攻！ミス1つ許されない限界スピード勝負！',
        narration: 'パーフェクトコンボを繋ぎ続け、攻撃力を極限まで跳ね上げろ！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'dj_fanbot_ball', label: 'DJファン', levelText: 'フルバフ', maxHp: 56, hpStart: 56, hpEnd: 44 }),
          Object.freeze({ id: 'radio_fanbot_ball', label: 'ラジオ', levelText: '×1.2', maxHp: 28, hpStart: 28, hpEnd: 28 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'titan_tree_ball', label: '強化ツリー', levelText: 'HP×1.5', maxHp: 68, hpStart: 68, hpEnd: 0 }),
          Object.freeze({ id: 'iron_ball', label: '強化鉄', levelText: 'ATK×1.25', maxHp: 52, hpStart: 52, hpEnd: 14 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: 'DJファン',
          text: 'コンボが途切れない限り、オレたちの火力が勝つ！打ち抜け！',
          mood: 'excited',
        }),
        typingBattle: Object.freeze({
          kana: 'きょくげんたいぴんぐ',
          romaji: 'kyokugentaipingu',
          combo: '30 COMBO!!!',
          badge: 'OVERDRIVE',
          dmgText: '-68 KO!!',
          fxKind: 'laser',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep3_hard_boss',
        stageLabel: 'HARD STAGE 15 · 最終決戦',
        bgTheme: 'boss',
        durationMs: 6600,
        caption: 'HP180の「真・エリートスポンジ」が立ち塞がる！最後のタイピング決戦！',
        narration: '一撃ごとに響くキーボード。勝利まで、あと一文字——！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'upgraded_titan_sponge_ball', label: 'UPタイタン', levelText: '限界突破', maxHp: 45, hpStart: 45, hpEnd: 18 }),
          Object.freeze({ id: 'dj_fanbot_ball', label: 'DJファン', levelText: 'ネオン', maxHp: 56, hpStart: 44, hpEnd: 32 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'elite_sponge_ball', label: '真・エリート', levelText: 'HP 180', maxHp: 180, hpStart: 95, hpEnd: 0 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: 'UPタイタン',
          text: '絶対に諦めない！この一打でハードモードを制覇する！！',
          mood: 'heroic',
        }),
        typingBattle: Object.freeze({
          kana: 'でんせつをこえていけ',
          romaji: 'densetsuwokoeteike',
          combo: '50 COMBO GOD!!',
          badge: 'GODLIKE FINISHER',
          dmgText: '-95 CLEAR!!',
          fxKind: 'boss',
          targetSide: 'right',
          shake: true,
        }),
      }),
      Object.freeze({
        id: 'ep3_reward_finale',
        stageLabel: 'HARD CLEAR · 奇跡の報酬',
        bgTheme: 'victory',
        durationMs: 5600,
        caption: '紅蓮の空が晴れ渡り、伝説の証「リル・エリートスポンジボール」が仲間に！',
        narration: 'チャプター1 完全制覇！復活と吸収を受け継ぐ新パートナーと共に次の物語へ——！',
        leftTeam: Object.freeze([
          Object.freeze({ id: 'lil_elite_sponge_ball', label: 'リル・エリート', levelText: '報酬獲得!', maxHp: 40, hpStart: 40, hpEnd: 40 }),
          Object.freeze({ id: 'sponge_ball', label: 'スポンジ', levelText: '相棒', maxHp: 18, hpStart: 18, hpEnd: 18 }),
        ]),
        rightTeam: Object.freeze([
          Object.freeze({ id: 'radio_fanbot_ball', label: 'ラジオ', levelText: '祝福', maxHp: 28, hpStart: 28, hpEnd: 28 }),
        ]),
        dialogue: Object.freeze({
          side: 'left',
          speaker: 'リル・エリート',
          text: 'よくぞハードを制覇したね！これからはキミの相棒として戦うよ！',
          mood: 'excited',
        }),
      }),
    ]),
  }),
]);

export function getStoryMovieById(movieId) {
  return STORY_MOVIES.find((m) => m.id === movieId) || STORY_MOVIES[0] || null;
}

/**
 * Deterministic animation frame calculator for Story Movie playback.
 * progress01 ∈ [0, 1] maps smoothly through entrance -> dialogue -> typing -> strike -> settle.
 */
export function getStoryMovieFrame(movie, sceneIndex = 0, progress01 = 0) {
  const safeMovie = movie && Array.isArray(movie.scenes) ? movie : STORY_MOVIES[0];
  const scenes = safeMovie.scenes;
  const idx = Math.max(0, Math.min(scenes.length - 1, Math.floor(Number(sceneIndex) || 0)));
  const scene = scenes[idx];
  const p = Math.max(0, Math.min(1, Number(progress01) || 0));
  const hasBattle = Boolean(scene.typingBattle);

  let phase = 'enter';
  if (hasBattle) {
    if (p >= 0.84) phase = 'settle';
    else if (p >= 0.64) phase = 'strike';
    else if (p >= 0.28) phase = 'typing';
    else if (p >= 0.1) phase = 'talk';
  } else {
    if (p >= 0.85) phase = 'settle';
    else if (p >= 0.12) phase = 'talk';
  }

  const showDialogue = Boolean(scene.dialogue) && p >= 0.08 && p <= (hasBattle ? 0.62 : 0.96);

  let typedRomaji = '';
  let remainingRomaji = '';
  let typingPct = 0;
  let typingComplete = false;
  if (hasBattle) {
    const romaji = String(scene.typingBattle.romaji || '');
    const t = Math.max(0, Math.min(1, (p - 0.26) / 0.36));
    const count = p < 0.26 ? 0 : p >= 0.62 ? romaji.length : Math.floor(t * (romaji.length + 0.3));
    const safeCount = Math.max(0, Math.min(romaji.length, count));
    typedRomaji = romaji.slice(0, safeCount);
    remainingRomaji = romaji.slice(safeCount);
    typingPct = romaji.length > 0 ? Math.round((safeCount / romaji.length) * 100) : 100;
    typingComplete = safeCount >= romaji.length;
  }

  const showFx = hasBattle && p >= 0.62 && p < 0.84;
  const showDmg = hasBattle && p >= 0.66 && p < 0.98;
  const targetSide = hasBattle ? scene.typingBattle.targetSide || 'right' : 'none';
  const lungeSide = showFx ? (targetSide === 'right' ? 'left' : 'right') : 'none';
  const shakeTarget = showFx && scene.typingBattle.shake ? targetSide : 'none';
  const flashTarget = hasBattle && p >= 0.65 && p < 0.78 ? targetSide : 'none';

  const interpolateTeamHp = (team) =>
    (Array.isArray(team) ? team : []).map((unit) => {
      const start = Number(unit.hpStart ?? unit.maxHp ?? 10);
      const end = Number(unit.hpEnd ?? start);
      if (!hasBattle || start === end) return start;
      if (p < 0.64) return start;
      if (p >= 0.82) return end;
      const t = (p - 0.64) / 0.18;
      return Math.round(start + (end - start) * t);
    });

  const leftHpValues = interpolateTeamHp(scene.leftTeam);
  const rightHpValues = interpolateTeamHp(scene.rightTeam);

  return {
    movieId: safeMovie.id,
    sceneIndex: idx,
    scene,
    progress: p,
    phase,
    hasBattle,
    showDialogue,
    typedRomaji,
    remainingRomaji,
    typingPct,
    typingComplete,
    showFx,
    showDmg,
    fxKind: showFx ? scene.typingBattle.fxKind || 'slash' : 'none',
    lungeSide,
    shakeTarget,
    flashTarget,
    leftHpValues,
    rightHpValues,
    leftKo: leftHpValues.map((hp) => hp <= 0),
    rightKo: rightHpValues.map((hp) => hp <= 0),
  };
}
