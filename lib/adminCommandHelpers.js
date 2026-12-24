export const ADMIN_COMMAND_SCOPE = 'public_command';
export const POST_SCOPE = 'public_post';
export const POST_MESSAGE_MAX = 20;
export const TITLE_DURATION_DEFAULT_SEC = 5;
export const TITLE_DURATION_MIN_SEC = 1;
export const TITLE_DURATION_MAX_SEC = 15;
export const TITLE_CONTENT_MAX = 120;
export const MAX_ADMIN_COMMAND_SCRIPT_CHARS = 4000;
export const MAX_COMMANDS_PER_RUN = 25;

export function sanitizePostMessage(raw) {
  return String(raw ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, POST_MESSAGE_MAX);
}

export function sanitizeCommandTokenId(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_\-]/g, '');
  return cleaned.slice(0, 128);
}

function normalizeLookupText(text) {
  return String(text || '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, '')
    .toLowerCase();
}

export function resolveBallByQuery(queryText, catalog) {
  const raw = String(queryText || '').trim();
  if (!raw || !catalog || typeof catalog !== 'object') return null;

  if (catalog[raw]) {
    return catalog[raw];
  }

  const normalizedQuery = normalizeLookupText(raw);
  if (!normalizedQuery) return null;

  for (const ball of Object.values(catalog)) {
    if (!ball) continue;
    if (normalizeLookupText(ball.id) === normalizedQuery) {
      return ball;
    }
    if (normalizeLookupText(ball.name) === normalizedQuery) {
      return ball;
    }
  }
  return null;
}

export const ADMIN_CRATE_TYPE_MAP = Object.freeze({
  こたろ: { crateId: 'admin_kotaro_crate', crateName: 'Adminこたろクレート' },
  コタロ: { crateId: 'admin_kotaro_crate', crateName: 'Adminこたろクレート' },
  kotaro: { crateId: 'admin_kotaro_crate', crateName: 'Adminこたろクレート' },
  くろこう: { crateId: 'admin_kotaro_crate', crateName: 'Adminこたろクレート' },
  kurokou: { crateId: 'admin_kotaro_crate', crateName: 'Adminこたろクレート' },
  adminこたろクレート: { crateId: 'admin_kotaro_crate', crateName: 'Adminこたろクレート' },
  admin_kotaro_crate: { crateId: 'admin_kotaro_crate', crateName: 'Adminこたろクレート' },
  らも: { crateId: 'admin_ramo_crate', crateName: 'Adminらもクレート' },
  ラモ: { crateId: 'admin_ramo_crate', crateName: 'Adminらもクレート' },
  ramo: { crateId: 'admin_ramo_crate', crateName: 'Adminらもクレート' },
  adminらもクレート: { crateId: 'admin_ramo_crate', crateName: 'Adminらもクレート' },
  admin_ramo_crate: { crateId: 'admin_ramo_crate', crateName: 'Adminらもクレート' },
  ドラゴン: { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
  どらごん: { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
  dragon: { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
  rioto: { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
  リオト: { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
  adminドラゴンクレート: { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
  'adminドラゴンクレート(rioto)': { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
  admin_dragon_crate: { crateId: 'admin_dragon_crate', crateName: 'Adminドラゴンクレート（Rioto）' },
});

export function resolveAdminCrateType(rawType) {
  const key = normalizeLookupText(rawType);
  if (!key) return null;
  return ADMIN_CRATE_TYPE_MAP[key] || null;
}

/**
 * Tokenizes a single command line while preserving:
 * - Quoted segments ("..." or '...')
 * - Bracket selectors containing spaces (e.g. @y[name=Player 1] or @y[name="Player 1"])
 */
export function tokenizeCommandLine(line) {
  const src = String(line || '').trim();
  const tokens = [];
  let i = 0;

  while (i < src.length) {
    while (i < src.length && /\s/.test(src[i])) {
      i += 1;
    }
    if (i >= src.length) break;

    const ch = src[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      let buf = '';
      while (i < src.length && src[i] !== quote) {
        if (src[i] === '\\' && i + 1 < src.length) {
          buf += src[i + 1];
          i += 2;
        } else {
          buf += src[i];
          i += 1;
        }
      }
      if (i < src.length && src[i] === quote) {
        i += 1;
      }
      tokens.push({ value: buf, quoted: true });
      continue;
    }

    let buf = '';
    let bracketDepth = 0;
    let inInnerQuote = '';
    while (i < src.length) {
      const c = src[i];
      if (inInnerQuote) {
        buf += c;
        if (c === inInnerQuote) {
          inInnerQuote = '';
        }
        i += 1;
        continue;
      }
      if (
        (c === '"' || c === "'") &&
        (bracketDepth > 0 ||
          ((buf.endsWith(':') || buf.endsWith('=') || buf.endsWith('：') || buf.endsWith('＝')) &&
            (buf.startsWith('@') || buf.startsWith('＠'))))
      ) {
        inInnerQuote = c;
        buf += c;
        i += 1;
        continue;
      }
      if (c === '[' || c === '［') {
        bracketDepth += 1;
        buf += '[';
        i += 1;
        continue;
      }
      if ((c === ']' || c === '］') && bracketDepth > 0) {
        bracketDepth -= 1;
        buf += ']';
        i += 1;
        continue;
      }
      if (/\s/.test(c) && bracketDepth === 0) {
        break;
      }
      buf += c;
      i += 1;
    }
    tokens.push({ value: buf, quoted: false });
  }

  return tokens;
}

export function parseBanTimeToken(rawToken) {
  const raw = String(rawToken || '').trim();
  if (!raw) {
    return { ok: false, error: 'BAN時間または remove を指定してください。', seconds: 0, text: '' };
  }
  const lower = raw.toLowerCase();
  if (lower === 'remove' || lower === 'unban' || lower === 'clear') {
    return { ok: true, isRemove: true, seconds: 0, text: 'remove' };
  }

  // Days: e.g. "1D", "1d", "0.5D"
  const dayMatch = raw.match(/^([0-9]+(?:\.[0-9]+)?)[dD]$/);
  if (dayMatch) {
    const days = parseFloat(dayMatch[1]);
    if (!Number.isFinite(days) || days <= 0) {
      return { ok: false, error: '日数は0より大きい数値を指定してください。', seconds: 0, text: raw };
    }
    const seconds = Math.round(days * 86400);
    return { ok: true, isRemove: false, seconds, text: raw };
  }

  // Minutes: e.g. "1", "0.5", "100" (or with m/min/分)
  const minMatch = raw.match(/^([0-9]+(?:\.[0-9]+)?)(?:m|min|分)?$/i);
  if (minMatch) {
    const mins = parseFloat(minMatch[1]);
    if (!Number.isFinite(mins) || mins <= 0) {
      return { ok: false, error: '時間は0より大きい数値を指定してください。', seconds: 0, text: raw };
    }
    const seconds = Math.round(mins * 60);
    return { ok: true, isRemove: false, seconds, text: raw };
  }

  return {
    ok: false,
    error: 'BAN時間は分数（例: 1, 0.5, 100）、日数（例: 1D）、または「remove」を指定してください。',
    seconds: 0,
    text: raw,
  };
}

export function buildOfflinePlayerTargetId(playerName) {
  const norm = String(playerName || '')
    .normalize('NFKC')
    .trim()
    .toLowerCase();
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < norm.length; i += 1) {
    const ch = norm.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + ((i + 1) * 31);
    h2 = Math.imul(h2, 0x85ebca6b) >>> 0;
  }
  return `name_${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function isOfflineNameFallbackId(visitorId) {
  return typeof visitorId === 'string' && /^name_[a-f0-9]{16}$/.test(visitorId);
}

export function parseCommandSelector(selectorToken) {
  const rawInput = String(selectorToken || '').trim();
  const raw = rawInput.normalize('NFKC').trim();
  if (!raw) {
    return {
      ok: false,
      error: 'セレクター（@m / @a / @y:プレイヤー名）を指定してください。',
    };
  }
  const lower = raw.toLowerCase();
  if (lower === '@m' || lower === '@s' || lower === '@self') {
    return { ok: true, selectorType: 'self', raw };
  }
  if (lower === '@a' || lower === '@all' || lower === '@everyone') {
    return { ok: true, selectorType: 'all', raw };
  }
  if (lower === '@y') {
    return {
      ok: false,
      error: '@y 単体は使えません。@y:プレイヤー名（例: @y:たろう）や @y[name=たろう] の形式で指定してください。',
    };
  }

  const colonMatch = raw.match(/^@y[:=]([\s\S]*)$/i);
  if (colonMatch) {
    let playerName = colonMatch[1].trim();
    if (
      (playerName.startsWith('"') && playerName.endsWith('"') && playerName.length >= 2) ||
      (playerName.startsWith("'") && playerName.endsWith("'") && playerName.length >= 2)
    ) {
      playerName = playerName.slice(1, -1).trim();
    }
    if (!playerName) {
      return {
        ok: false,
        error: '@y: の後にプレイヤー名を入力してください（例: @y:たろう）。',
      };
    }
    return {
      ok: true,
      selectorType: 'player',
      playerName: playerName.slice(0, 20),
      raw,
    };
  }

  const bracketMatch = raw.match(/^@y\[([\s\S]*)\]$/i) || raw.match(/^@\[([\s\S]*)\]$/i);
  if (bracketMatch) {
    const inner = bracketMatch[1].trim();
    if (!inner) {
      return {
        ok: false,
        error: '@y[...] にプレイヤー名を入力してください。',
      };
    }
    let playerName = '';
    if (/^name\s*=/i.test(inner)) {
      const nameMatch = inner.match(/^name\s*=\s*([\s\S]+)$/i);
      if (!nameMatch) {
        return {
          ok: false,
          error: '@y[name=...] にプレイヤー名を入力してください。',
        };
      }
      playerName = nameMatch[1].trim();
    } else {
      playerName = inner;
    }
    if (
      (playerName.startsWith('"') && playerName.endsWith('"') && playerName.length >= 2) ||
      (playerName.startsWith("'") && playerName.endsWith("'") && playerName.length >= 2)
    ) {
      playerName = playerName.slice(1, -1).trim();
    }
    if (!playerName) {
      return {
        ok: false,
        error: '@y[name=...] にプレイヤー名を入力してください。',
      };
    }
    return {
      ok: true,
      selectorType: 'player',
      playerName: playerName.slice(0, 20),
      raw,
    };
  }

  if (raw.startsWith('@')) {
    return {
      ok: false,
      error: `未対応のセレクター「${raw}」です。@m / @a / @y:プレイヤー名 を使ってください。`,
    };
  }

  let directName = raw;
  if (
    (directName.startsWith('"') && directName.endsWith('"') && directName.length >= 2) ||
    (directName.startsWith("'") && directName.endsWith("'") && directName.length >= 2)
  ) {
    directName = directName.slice(1, -1).trim();
  }
  if (directName) {
    return {
      ok: true,
      selectorType: 'player',
      playerName: directName.slice(0, 20),
      raw,
    };
  }

  return {
    ok: false,
    error: `未対応のセレクター「${raw}」です。@m / @a / @y:プレイヤー名 を使ってください。`,
  };
}

export function inspectAdminScriptState(scriptText) {
  const lines = String(scriptText || '').split(/\r?\n/);
  let hasAnyStart = false;
  let hasEverTrue = false;
  let latestStartState = 'none'; // 'none' | 'true' | 'false'
  let hasOperatorTag = false;
  const warnings = [];

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) return;
    const tokens = tokenizeCommandLine(trimmed);
    if (tokens.length === 0) return;
    const cmd = tokens[0].value.toLowerCase();
    if (cmd === '/start') {
      hasAnyStart = true;
      const arg = tokens[1] ? tokens[1].value.toLowerCase() : '';
      if (arg === 'true' && tokens.length === 2) {
        hasEverTrue = true;
        latestStartState = 'true';
      } else if (arg === 'false' && tokens.length === 2) {
        latestStartState = 'false';
      } else {
        warnings.push(`${idx + 1}行目: /start true または /start false を入力してください。`);
      }
    } else if (cmd === '/tag') {
      const action = tokens[1] ? tokens[1].value.toLowerCase() : '';
      const tag = tokens[2] ? tokens[2].value.toLowerCase() : '';
      if (action === 'add' && tag === 'ope') {
        hasOperatorTag = true;
      }
    }
  });

  return {
    hasAnyStart,
    hasEverTrue,
    latestStartState,
    isExecuteVisible: latestStartState === 'true' || hasOperatorTag,
    hasOperatorTag,
    warnings,
  };
}

function parseOptionalDurationToken(rawToken) {
  const match = String(rawToken || '')
    .trim()
    .match(/^(-?\d+)(?:秒|s)?$/i);
  if (!match) return { matched: false, valid: false, value: null };
  const n = Number(match[1]);
  if (!Number.isInteger(n) || n < TITLE_DURATION_MIN_SEC || n > TITLE_DURATION_MAX_SEC) {
    return { matched: true, valid: false, value: n };
  }
  return { matched: true, valid: true, value: n };
}

export function parseAdminCommandScript(scriptText, catalog, options = {}) {
  const text = String(scriptText || '');
  if (text.length > MAX_ADMIN_COMMAND_SCRIPT_CHARS) {
    return {
      ok: false,
      error: `スクリプトは${MAX_ADMIN_COMMAND_SCRIPT_CHARS}文字以内で入力してください。`,
      commands: [],
      skippedInactiveCount: 0,
      hasActiveStart: false,
      isOperator: false,
    };
  }

  const stateInfo = inspectAdminScriptState(text);
  const lines = text.split(/\r?\n/);
  let isStartActive = false;
  let skippedInactiveCount = 0;
  let isOperatorActive = Boolean(options.isOperator || stateInfo.hasOperatorTag);
  const commands = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const lineNumber = idx + 1;
    const trimmed = lines[idx].trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;

    const tokens = tokenizeCommandLine(trimmed);
    if (tokens.length === 0) continue;

    const cmdName = tokens[0].value.normalize('NFKC').toLowerCase();
    // Helper: supports both "@y:name" and "@y name" forms across commands
    const readCommandSelector = (reservedNext = []) => {
      const firstRaw = String(tokens[1]?.value || '').normalize('NFKC').trim();
      const firstLower = firstRaw.toLowerCase();
      if (firstLower === '@y' && tokens.length >= 3) {
        const nextVal = String(tokens[2]?.value || '').trim();
        const nextLower = nextVal.normalize('NFKC').toLowerCase();
        if (nextVal && !reservedNext.includes(nextLower)) {
          return { selectorRes: parseCommandSelector(`@y:${nextVal}`), argStartIdx: 3 };
        }
      }
      return { selectorRes: parseCommandSelector(tokens[1]?.value || ''), argStartIdx: 2 };
    };
    if (cmdName === '/start') {
      const arg = tokens[1] ? tokens[1].value.toLowerCase() : '';
      if (arg === 'true' && tokens.length === 2) {
        isStartActive = true;
        continue;
      }
      if (arg === 'false' && tokens.length === 2) {
        isStartActive = false;
        continue;
      }
      return {
        ok: false,
        error: `${lineNumber}行目: /start は "/start true" または "/start false" を指定してください。`,
        commands: [],
        skippedInactiveCount,
        hasActiveStart: stateInfo.isExecuteVisible,
        isOperator: isOperatorActive,
      };
    }

    if (cmdName === '/tag') {
      const action = tokens[1] ? tokens[1].value.toLowerCase() : '';
      const tag = tokens[2] ? tokens[2].value.toLowerCase() : '';
      if (action === 'add' && tag === 'ope') {
        isOperatorActive = true;
        commands.push({
          type: 'tag_ope',
          action: 'add',
          lineNumber,
        });
        continue;
      }
      if (action === 'remove' && tag === 'ope') {
        isOperatorActive = false;
        commands.push({
          type: 'tag_ope',
          action: 'remove',
          lineNumber,
        });
        continue;
      }
      return {
        ok: false,
        error: `${lineNumber}行目: /tag コマンドの書式が正しくありません。`,
        commands: [],
        skippedInactiveCount,
        hasActiveStart: stateInfo.isExecuteVisible,
        isOperator: isOperatorActive,
      };
    }

    if (!cmdName.startsWith('/')) {
      return {
        ok: false,
        error: `${lineNumber}行目: コマンドは「/」から始めてください。`,
        commands: [],
        skippedInactiveCount,
        hasActiveStart: stateInfo.isExecuteVisible,
        isOperator: isOperatorActive,
      };
    }

    if (!isStartActive) {
      skippedInactiveCount += 1;
      continue;
    }

    if (cmdName === '/giveball') {
      if (!isOperatorActive) {
        return {
          ok: false,
          error: `${lineNumber}行目: /giveball の実行にはオペレーター権限が必要です。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: false,
        };
      }
      if (tokens.length < 3) {
        return {
          ok: false,
          error: `${lineNumber}行目: /giveball <セレクター> <ボール名> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const { selectorRes, argStartIdx } = readCommandSelector();
      if (!selectorRes.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${selectorRes.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const ballQuery = tokens
        .slice(argStartIdx)
        .map((t) => t.value)
        .join(' ')
        .trim();
      if (!ballQuery) {
        return {
          ok: false,
          error: `${lineNumber}行目: /giveball <セレクター> <ボール名> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const ball = resolveBallByQuery(ballQuery, catalog);
      if (!ball) {
        return {
          ok: false,
          error: `${lineNumber}行目: ボール「${ballQuery}」が見つかりません。取扱書のボール名を確認してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      commands.push({
        type: 'giveball',
        lineNumber,
        selector: selectorRes,
        ballId: ball.id,
        ballName: ball.name,
      });
      continue;
    }

    if (cmdName === '/endless') {
      if (tokens.length < 3 || tokens[tokens.length - 1].value.toLowerCase() !== 'remove') {
        return {
          ok: false,
          error: `${lineNumber}行目: /endless <1〜5またはプレイヤー名> remove の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const rawTarget = tokens.slice(1, -1).map((t) => t.value).join(' ').trim();
      let targetRank = null;
      const rankMatch = rawTarget.match(/^#?([1-5])(?:位)?$/);
      if (rankMatch) {
        targetRank = Number(rankMatch[1]);
      }
      commands.push({
        type: 'endless_remove',
        lineNumber,
        targetRank,
        targetName: rawTarget,
        action: 'remove',
      });
      continue;
    }

    if (cmdName === '/remove') {
      if (tokens.length === 2 && String(tokens[1].value || '').toLowerCase() === 'list') {
        commands.push({
          type: 'remove_list',
          lineNumber,
        });
        continue;
      }
      if (tokens.length < 3) {
        return {
          ok: false,
          error: `${lineNumber}行目: /remove list または /remove <セレクター> <ボール名> [個数|all] [複製] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const { selectorRes, argStartIdx } = readCommandSelector();
      if (!selectorRes.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${selectorRes.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const argTokens = tokens.slice(argStartIdx);
      if (argTokens.length === 0) {
        return {
          ok: false,
          error: `${lineNumber}行目: /remove <セレクター> <ボール名> [個数|all] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }

      let removeCount = 1;
      let removeClone = false;
      let endIdx = argTokens.length;

      // Support optional trailing clone/複製 keyword or count/all token in either order
      for (let pass = 0; pass < 2 && endIdx > 1; pass++) {
        const lastTok = argTokens[endIdx - 1];
        const rawLast = String(lastTok?.value || '').normalize('NFKC').trim();
        const lowLast = rawLast.toLowerCase();
        if (!lastTok.quoted && !removeClone && (lowLast === 'clone' || rawLast === '複製')) {
          removeClone = true;
          endIdx -= 1;
          continue;
        }
        if (!lastTok.quoted && (lowLast === 'all' || rawLast === '全削除' || rawLast === 'すべて' || rawLast === '全部')) {
          removeCount = 9999;
          endIdx -= 1;
          continue;
        }
        if (!lastTok.quoted && /^\d+$/.test(rawLast)) {
          const parsedCount = Number(rawLast);
          if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 9999) {
            return {
              ok: false,
              error: `${lineNumber}行目: 削除個数は 1〜9999（または all / 全削除）で指定してください。`,
              commands: [],
              skippedInactiveCount,
              hasActiveStart: stateInfo.isExecuteVisible,
              isOperator: isOperatorActive,
            };
          }
          removeCount = parsedCount;
          endIdx -= 1;
          continue;
        }
        break;
      }

      const ballQuery = argTokens
        .slice(0, endIdx)
        .map((t) => t.value)
        .join(' ')
        .trim();
      if (!ballQuery) {
        return {
          ok: false,
          error: `${lineNumber}行目: /remove <セレクター> <ボール名> [個数|all] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const ball = resolveBallByQuery(ballQuery, catalog);
      if (!ball) {
        return {
          ok: false,
          error: `${lineNumber}行目: ボール「${ballQuery}」が見つかりません。取扱書のボール名を確認してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const resolvedBallId = removeClone ? `${ball.id}__clone` : ball.id;
      commands.push({
        type: 'remove',
        lineNumber,
        selector: selectorRes,
        ballId: resolvedBallId,
        ballName: ball.name,
        removeCount,
        removeClone,
        durationSec: removeCount,
      });
      continue;
    }

    if (cmdName === '/givecoin') {
      if (!isOperatorActive) {
        return {
          ok: false,
          error: `${lineNumber}行目: /givecoin の実行にはオペレーター権限が必要です。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: false,
        };
      }
      if (tokens.length < 3) {
        return {
          ok: false,
          error: `${lineNumber}行目: /givecoin <セレクター> <コイン数> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const { selectorRes, argStartIdx } = readCommandSelector();
      if (!selectorRes.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${selectorRes.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      if (argStartIdx >= tokens.length) {
        return {
          ok: false,
          error: `${lineNumber}行目: /givecoin <セレクター> <コイン数> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const coinRaw = tokens[argStartIdx].value.replace(/,/g, '').trim();
      const coinNum = Number(coinRaw);
      if (!Number.isInteger(coinNum) || coinNum <= 0 || coinNum > 100_000_000) {
        return {
          ok: false,
          error: `${lineNumber}行目: コイン数は1〜100,000,000の整数で指定してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      commands.push({
        type: 'givecoin',
        lineNumber,
        selector: selectorRes,
        coinAmount: coinNum,
        titleText: String(coinNum),
        durationSec: coinNum,
      });
      continue;
    }

    if (cmdName === '/ban') {
      if (!isOperatorActive) {
        return {
          ok: false,
          error: `${lineNumber}行目: /ban の実行にはオペレーター権限が必要です。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: false,
        };
      }
      if (tokens.length < 3) {
        return {
          ok: false,
          error: `${lineNumber}行目: /ban <セレクター> <時間|remove> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const { selectorRes, argStartIdx } = readCommandSelector(['remove']);
      if (!selectorRes.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${selectorRes.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const timeToken = tokens.slice(argStartIdx).map((t) => t.value).join(' ').trim();
      if (!timeToken) {
        return {
          ok: false,
          error: `${lineNumber}行目: /ban <セレクター> <時間|remove> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const banTime = parseBanTimeToken(timeToken);
      if (!banTime.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${banTime.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      commands.push({
        type: 'ban',
        lineNumber,
        selector: selectorRes,
        isRemove: banTime.isRemove,
        banDurationSec: banTime.seconds,
        banDurationText: banTime.text,
        titleText: banTime.text,
        durationSec: banTime.seconds,
      });
      continue;
    }

    if (cmdName === '/title') {
      if (tokens.length < 3) {
        return {
          ok: false,
          error: `${lineNumber}行目: /title <セレクター> <内容> [表示時間] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const { selectorRes, argStartIdx } = readCommandSelector();
      if (!selectorRes.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${selectorRes.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }

      const restTokens = tokens.slice(argStartIdx);
      if (restTokens.length === 0) {
        return {
          ok: false,
          error: `${lineNumber}行目: /title <セレクター> <内容> [表示時間] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      let durationSec = TITLE_DURATION_DEFAULT_SEC;
      let contentTokens = restTokens;

      if (restTokens.length >= 2) {
        const lastToken = restTokens[restTokens.length - 1];
        if (!lastToken.quoted) {
          const durationCheck = parseOptionalDurationToken(lastToken.value);
          if (durationCheck.matched) {
            if (!durationCheck.valid) {
              return {
                ok: false,
                error: `${lineNumber}行目: 表示時間は${TITLE_DURATION_MIN_SEC}〜${TITLE_DURATION_MAX_SEC}秒で指定してください。`,
                commands: [],
                skippedInactiveCount,
                hasActiveStart: stateInfo.isExecuteVisible,
                isOperator: isOperatorActive,
              };
            }
            durationSec = durationCheck.value;
            contentTokens = restTokens.slice(0, -1);
          }
        }
      }

      const titleText = contentTokens
        .map((t) => t.value)
        .join(' ')
        .trim();
      if (!titleText) {
        return {
          ok: false,
          error: `${lineNumber}行目: /title の表示内容を入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      if (titleText.length > TITLE_CONTENT_MAX) {
        return {
          ok: false,
          error: `${lineNumber}行目: /title の内容は${TITLE_CONTENT_MAX}文字以内で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }

      commands.push({
        type: 'title',
        lineNumber,
        selector: selectorRes,
        titleText,
        durationSec,
      });
      continue;
    }

    if (cmdName === '/link') {
      if (tokens.length < 4) {
        return {
          ok: false,
          error: `${lineNumber}行目: /link <コンテンツ> <サイズ> <true/false> [表示秒数] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const linkContent = String(tokens[1].value || '').trim();
      if (!linkContent) {
        return {
          ok: false,
          error: `${lineNumber}行目: /link のコンテンツまたはURLを入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const linkSize = String(tokens[2].value || 'max').trim().toLowerCase();
      const visRaw = String(tokens[3].value || '').trim().toLowerCase();
      if (visRaw !== 'true' && visRaw !== 'false') {
        return {
          ok: false,
          error: `${lineNumber}行目: /link の表示状態は true または false を指定してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const linkVisible = visRaw === 'true';

      let durationSec = 0; // 0 = infinite
      if (tokens.length >= 5) {
        const durMatch = String(tokens[4].value || '').trim().match(/^(\d+)(?:秒|s)?$/i);
        if (!durMatch) {
          return {
            ok: false,
            error: `${lineNumber}行目: 表示秒数は正の整数で指定してください（例: 10000）。`,
            commands: [],
            skippedInactiveCount,
            hasActiveStart: stateInfo.isExecuteVisible,
            isOperator: isOperatorActive,
          };
        }
        const parsedDur = Number(durMatch[1]);
        if (!Number.isInteger(parsedDur) || parsedDur <= 0) {
          return {
            ok: false,
            error: `${lineNumber}行目: 表示秒数は1以上の整数で指定してください。`,
            commands: [],
            skippedInactiveCount,
            hasActiveStart: stateInfo.isExecuteVisible,
            isOperator: isOperatorActive,
          };
        }
        durationSec = parsedDur;
      }

      commands.push({
        type: 'link',
        lineNumber,
        linkContent,
        linkSize,
        linkVisible,
        durationSec,
      });
      continue;
    }

    if (cmdName === '/post') {
      if (!isOperatorActive) {
        return {
          ok: false,
          error: `${lineNumber}行目: /post の実行にはオペレーター権限が必要です。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: false,
        };
      }
      if (tokens.length < 4) {
        return {
          ok: false,
          error: `${lineNumber}行目: /post <セレクター> <ball ボール名 | coin 金額> [メッセージ20文字まで] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const { selectorRes, argStartIdx } = readCommandSelector(['ball', 'coin', 'coins']);
      if (!selectorRes.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${selectorRes.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      if (tokens.length < argStartIdx + 2) {
        return {
          ok: false,
          error: `${lineNumber}行目: /post <セレクター> <ball ボール名 | coin 金額> [メッセージ20文字まで] の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const itemType = tokens[argStartIdx].value.normalize('NFKC').toLowerCase();
      const valueIdx = argStartIdx + 1;
      if (itemType === 'ball') {
        let matchedBall = null;
        let msgStartIdx = valueIdx + 1;
        for (let endIdx = tokens.length; endIdx >= valueIdx + 1; endIdx--) {
          const candidateQuery = tokens.slice(valueIdx, endIdx).map((t) => t.value).join(' ').trim();
          const found = resolveBallByQuery(candidateQuery, catalog);
          if (found) {
            matchedBall = found;
            msgStartIdx = endIdx;
            break;
          }
        }
        if (!matchedBall) {
          const ballQuery = tokens[valueIdx].value;
          return {
            ok: false,
            error: `${lineNumber}行目: ボール「${ballQuery}」が見つかりません。正しいボール名を指定してください。`,
            commands: [],
            skippedInactiveCount,
            hasActiveStart: stateInfo.isExecuteVisible,
            isOperator: isOperatorActive,
          };
        }
        const rawMessage = tokens.slice(msgStartIdx).map((t) => t.value).join(' ').trim();
        if (rawMessage.length > POST_MESSAGE_MAX) {
          return {
            ok: false,
            error: `${lineNumber}行目: メッセージは${POST_MESSAGE_MAX}文字以内で入力してください。`,
            commands: [],
            skippedInactiveCount,
            hasActiveStart: stateInfo.isExecuteVisible,
            isOperator: isOperatorActive,
          };
        }
        commands.push({
          type: 'post',
          lineNumber,
          selector: selectorRes,
          itemType: 'ball',
          ballId: matchedBall.id,
          ballName: matchedBall.name,
          coinAmount: 0,
          message: sanitizePostMessage(rawMessage),
        });
        continue;
      }
      if (itemType === 'coin' || itemType === 'coins') {
        const coinRaw = tokens[valueIdx].value.normalize('NFKC').replace(/,/g, '').trim();
        const coinNum = Number(coinRaw);
        if (!Number.isInteger(coinNum) || coinNum <= 0 || coinNum > 100_000_000) {
          return {
            ok: false,
            error: `${lineNumber}行目: コイン数は1〜100,000,000の整数で指定してください。`,
            commands: [],
            skippedInactiveCount,
            hasActiveStart: stateInfo.isExecuteVisible,
            isOperator: isOperatorActive,
          };
        }
        const rawMessage = tokens.slice(valueIdx + 1).map((t) => t.value).join(' ').trim();
        if (rawMessage.length > POST_MESSAGE_MAX) {
          return {
            ok: false,
            error: `${lineNumber}行目: メッセージは${POST_MESSAGE_MAX}文字以内で入力してください。`,
            commands: [],
            skippedInactiveCount,
            hasActiveStart: stateInfo.isExecuteVisible,
            isOperator: isOperatorActive,
          };
        }
        commands.push({
          type: 'post',
          lineNumber,
          selector: selectorRes,
          itemType: 'coin',
          ballId: '',
          ballName: '',
          coinAmount: coinNum,
          message: sanitizePostMessage(rawMessage),
        });
        continue;
      }
      return {
        ok: false,
        error: `${lineNumber}行目: 送るものは「ball ボール名」または「coin 金額」を指定してください。`,
        commands: [],
        skippedInactiveCount,
        hasActiveStart: stateInfo.isExecuteVisible,
        isOperator: isOperatorActive,
      };
    }

    if (cmdName === '/giftadmincrate') {
      if (tokens.length < 4) {
        return {
          ok: false,
          error: `${lineNumber}行目: /giftadmincrate <セレクター> <こたろ|らも|ドラゴン> <個数> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const { selectorRes, argStartIdx } = readCommandSelector([
        'こたろ',
        'コタロ',
        'kotaro',
        'らも',
        'ラモ',
        'ramo',
        'ドラゴン',
        'どらごん',
        'dragon',
        'rioto',
      ]);
      if (!selectorRes.ok) {
        return {
          ok: false,
          error: `${lineNumber}行目: ${selectorRes.error}`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      if (tokens.length < argStartIdx + 2) {
        return {
          ok: false,
          error: `${lineNumber}行目: /giftadmincrate <セレクター> <こたろ|らも|ドラゴン> <個数> の形式で入力してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const crateTypeRaw = tokens[argStartIdx].value;
      const crateSpec = resolveAdminCrateType(crateTypeRaw);
      if (!crateSpec) {
        return {
          ok: false,
          error: `${lineNumber}行目: クレート種類「${crateTypeRaw}」が見つかりません（こたろ / らも / ドラゴン を指定してください）。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      const countRaw = tokens[argStartIdx + 1].value.normalize('NFKC').replace(/,/g, '').trim();
      const countNum = Number(countRaw);
      if (!Number.isInteger(countNum) || countNum < 1 || countNum > 9999) {
        return {
          ok: false,
          error: `${lineNumber}行目: 個数は1〜9999の整数で指定してください。`,
          commands: [],
          skippedInactiveCount,
          hasActiveStart: stateInfo.isExecuteVisible,
          isOperator: isOperatorActive,
        };
      }
      commands.push({
        type: 'giftadmincrate',
        lineNumber,
        selector: selectorRes,
        ballId: crateSpec.crateId,
        ballName: crateSpec.crateName,
        durationSec: countNum,
      });
      continue;
    }

    return {
      ok: false,
      error: isOperatorActive
        ? `${lineNumber}行目: 未対応のコマンド「${cmdName}」です（/start, /giftadmincrate, /post, /giveball, /remove, /remove list, /title, /link, /givecoin, /ban, /endless が使えます）。`
        : `${lineNumber}行目: 未対応のコマンド「${cmdName}」です（/start, /giftadmincrate, /remove, /remove list, /title, /link, /endless が使えます）。`,
      commands: [],
      skippedInactiveCount,
      hasActiveStart: stateInfo.isExecuteVisible,
      isOperator: isOperatorActive,
    };
  }

  if (!stateInfo.isExecuteVisible) {
    return {
      ok: false,
      error:
        stateInfo.latestStartState === 'false'
          ? '/start false のためコマンド機能は停止しています。'
          : '/start true がないためコマンドは実行できません。',
      commands: [],
      skippedInactiveCount,
      hasActiveStart: false,
      isOperator: isOperatorActive,
    };
  }

  if (commands.length === 0) {
    return {
      ok: false,
      error:
        skippedInactiveCount > 0
          ? '/start true の後ろに実行するコマンドを入力してください。'
          : '実行するコマンド（/remove, /title, /link, /endless）を入力してください。',
      commands: [],
      skippedInactiveCount,
      hasActiveStart: true,
      isOperator: isOperatorActive,
    };
  }

  if (commands.length > MAX_COMMANDS_PER_RUN) {
    return {
      ok: false,
      error: `1回の実行で送信できるコマンドは最大${MAX_COMMANDS_PER_RUN}個までです。`,
      commands: [],
      skippedInactiveCount,
      hasActiveStart: true,
      isOperator: isOperatorActive,
    };
  }

  return {
    ok: true,
    error: '',
    commands,
    skippedInactiveCount,
    hasActiveStart: true,
    isOperator: isOperatorActive,
  };
}

export function resolveSelectorTargets(selector, context = {}) {
  const {
    selfVisitorId = '',
    selfUsername = 'プレイヤー',
    presenceRecords = [],
    tradeProfiles = [],
    extraPlayers = [],
    allowOfflineNameFallback = false,
  } = context;

  if (!selector || typeof selector !== 'object') {
    return { ok: false, error: 'セレクターが指定されていません。', targets: [] };
  }

  if (selector.selectorType === 'self') {
    const cleanSelf = sanitizeCommandTokenId(selfVisitorId) || buildOfflinePlayerTargetId(selfUsername || 'self');
    return {
      ok: true,
      targets: [{ visitorId: cleanSelf, username: String(selfUsername || 'プレイヤー').slice(0, 20) }],
    };
  }

  if (selector.selectorType === 'all') {
    return {
      ok: true,
      targets: [{ visitorId: '*', username: '全員' }],
    };
  }

  if (selector.selectorType === 'player') {
    const targetRaw = String(selector.playerName || '').trim();
    const targetNorm = targetRaw.normalize('NFKC').trim().toLowerCase();
    const combinedRecords = [
      ...(Array.isArray(presenceRecords) ? presenceRecords : []),
      ...(Array.isArray(tradeProfiles) ? tradeProfiles : []),
      ...(Array.isArray(extraPlayers) ? extraPlayers : []),
    ].filter((r) => {
      if (!r || typeof r.username !== 'string' || !r.visitorId) return false;
      return !isOfflineNameFallbackId(r.visitorId);
    });

    const exactMatches = combinedRecords.filter(
      (r) => r.username.trim() === targetRaw
    );
    const nfkcMatches =
      exactMatches.length > 0
        ? exactMatches
        : combinedRecords.filter(
            (r) => r.username.normalize('NFKC').trim().toLowerCase() === targetNorm
          );

    const sorted = [...nfkcMatches].sort((a, b) => {
      if (Boolean(b.activeNow) !== Boolean(a.activeNow)) {
        return b.activeNow ? 1 : -1;
      }
      return (Number(b.lastSeenAtMs) || 0) - (Number(a.lastSeenAtMs) || 0);
    });

    if (sorted.length > 0) {
      const top = sorted[0];
      const cleanTargetId = sanitizeCommandTokenId(top.visitorId);
      if (cleanTargetId) {
        return {
          ok: true,
          targets: [
            {
              visitorId: cleanTargetId,
              username: String(top.username || targetRaw).trim().slice(0, 20),
            },
          ],
        };
      }
    }

    const cleanSelf = sanitizeCommandTokenId(selfVisitorId);
    if (cleanSelf && String(selfUsername || '').normalize('NFKC').trim().toLowerCase() === targetNorm) {
      return {
        ok: true,
        targets: [
          {
            visitorId: cleanSelf,
            username: String(selfUsername).trim().slice(0, 20),
          },
        ],
      };
    }

    if (allowOfflineNameFallback && targetRaw) {
      return {
        ok: true,
        targets: [
          {
            visitorId: buildOfflinePlayerTargetId(targetRaw),
            username: targetRaw.slice(0, 20),
            isNameFallback: true,
          },
        ],
      };
    }

    return {
      ok: false,
      error: `プレイヤー「${targetRaw}」が見つかりません（現在・過去ログ・ランキング履歴に見つかりませんでした）。`,
      targets: [],
    };
  }

  return { ok: false, error: '未対応のセレクターです。', targets: [] };
}

export function buildAdminCommandDoc({
  commandId,
  type,
  selectorType,
  targetVisitorId,
  targetName,
  ballId = '',
  ballName = '',
  titleText = '',
  durationSec = 0,
  linkContent = '',
  linkSize = '',
  linkVisible = true,
  issuerVisitorId,
  issuerName,
  serverAuth,
  adminChannel,
}) {
  const cleanCommandId = sanitizeCommandTokenId(commandId);
  const cleanIssuerId = sanitizeCommandTokenId(issuerVisitorId);
  const cleanTargetId =
    type === 'link'
      ? cleanIssuerId
      : targetVisitorId === '*' ? '*' : sanitizeCommandTokenId(targetVisitorId);
  const cleanIssuerName = String(issuerName || '管理者').trim().slice(0, 20) || '管理者';
  const cleanTargetName = String(targetName || 'プレイヤー').trim().slice(0, 20) || 'プレイヤー';

  const validTypes = ['giveball', 'remove', 'title', 'link', 'givecoin', 'ban', 'giftadmincrate'];
  const normalizedType = validTypes.includes(type) ? type : 'title';

  const baseDoc = {
    commandId: cleanCommandId,
    type: normalizedType,
    selectorType: type === 'link' ? 'self' : selectorType === 'all' ? 'all' : selectorType === 'player' ? 'player' : 'self',
    targetVisitorId: cleanTargetId,
    targetName: cleanTargetName,
    ballId:
      normalizedType === 'giveball' || normalizedType === 'remove' || normalizedType === 'giftadmincrate'
        ? String(ballId || '').slice(0, 64)
        : '',
    ballName:
      normalizedType === 'giveball' || normalizedType === 'remove' || normalizedType === 'giftadmincrate'
        ? String(ballName || '').slice(0, 40)
        : '',
    titleText:
      normalizedType === 'title'
        ? String(titleText || '').slice(0, TITLE_CONTENT_MAX)
        : (normalizedType === 'givecoin' || normalizedType === 'ban')
          ? String(titleText || '').slice(0, 40)
          : '',
    durationSec:
      normalizedType === 'title'
        ? Math.max(TITLE_DURATION_MIN_SEC, Math.min(TITLE_DURATION_MAX_SEC, Math.round(Number(durationSec) || TITLE_DURATION_DEFAULT_SEC)))
        : normalizedType === 'giftadmincrate'
          ? Math.max(1, Math.min(9999, Math.round(Number(durationSec) || 1)))
          : normalizedType === 'remove'
            ? Math.max(0, Math.min(9999, Math.round(Number(durationSec) || 0)))
            : normalizedType === 'link'
              ? Math.max(0, Math.round(Number(durationSec) || 0))
              : (normalizedType === 'givecoin' || normalizedType === 'ban')
                ? Math.max(0, Math.round(Number(durationSec) || 0))
                : 0,
    issuerVisitorId: cleanIssuerId,
    issuerName: cleanIssuerName,
    commandScope: ADMIN_COMMAND_SCOPE,
    adminChannel: String(adminChannel || ''),
    serverAuth: String(serverAuth || ''),
  };

  if (normalizedType === 'link') {
    baseDoc.linkContent = String(linkContent || '').slice(0, 500);
    baseDoc.linkSize = String(linkSize || 'max').slice(0, 32);
    baseDoc.linkVisible = Boolean(linkVisible);
  }

  return baseDoc;
}

export function normalizeAdminCommandDoc(docId, rawData) {
  const data = rawData && typeof rawData === 'object' ? rawData : {};
  let createdAtMs = 0;
  if (data.createdAt && typeof data.createdAt.toMillis === 'function') {
    createdAtMs = data.createdAt.toMillis();
  } else if (typeof data.createdAt === 'string') {
    const parsed = Date.parse(data.createdAt);
    if (Number.isFinite(parsed)) createdAtMs = parsed;
  } else if (typeof data.createdAtMs === 'number') {
    createdAtMs = data.createdAtMs;
  }

  const validTypes = ['giveball', 'remove', 'title', 'link', 'givecoin', 'ban', 'giftadmincrate'];
  const rawType = String(data.type || '');
  const type = validTypes.includes(rawType) ? rawType : 'title';

  return {
    commandId: sanitizeCommandTokenId(data.commandId || docId),
    type,
    selectorType: data.selectorType === 'all' ? 'all' : data.selectorType === 'player' ? 'player' : 'self',
    targetVisitorId: data.targetVisitorId === '*' ? '*' : sanitizeCommandTokenId(data.targetVisitorId),
    targetName: String(data.targetName || ''),
    ballId: String(data.ballId || ''),
    ballName: String(data.ballName || ''),
    titleText: String(data.titleText || ''),
    durationSec: Number(data.durationSec) || 0,
    linkContent: String(data.linkContent || ''),
    linkSize: String(data.linkSize || 'max'),
    linkVisible: Boolean(data.linkVisible ?? true),
    issuerVisitorId: sanitizeCommandTokenId(data.issuerVisitorId),
    issuerName: String(data.issuerName || ''),
    createdAtMs,
  };
}

export function shouldProcessAdminCommand(cmd, context = {}) {
  const {
    selfVisitorId = '',
    selfUsername = '',
    nowMs = Date.now(),
    bootNowMs = nowMs,
    executedIds = new Set(),
  } = context;

  if (!cmd || !cmd.commandId) return false;
  if (executedIds && typeof executedIds.has === 'function' && executedIds.has(cmd.commandId)) {
    return false;
  }

  const targetsEveryone = cmd.selectorType === 'all' || cmd.targetVisitorId === '*';
  const targetsMe = Boolean(selfVisitorId) && cmd.targetVisitorId === selfVisitorId;
  const targetsMeByName =
    cmd.selectorType === 'player' &&
    typeof selfUsername === 'string' &&
    selfUsername.trim() &&
    typeof cmd.targetName === 'string' &&
    cmd.targetName.trim() &&
    cmd.targetName.normalize('NFKC').trim().toLowerCase() ===
      selfUsername.normalize('NFKC').trim().toLowerCase();
  if (!targetsEveryone && !targetsMe && !targetsMeByName) {
    return false;
  }

  if (cmd.createdAtMs > 0) {
    if (cmd.type === 'title') {
      const maxWindowMs = Math.max(25000, ((Number(cmd.durationSec) || TITLE_DURATION_DEFAULT_SEC) + 10) * 1000);
      if (nowMs - cmd.createdAtMs > maxWindowMs) {
        return false;
      }
    } else if (cmd.type === 'link') {
      const dur = Number(cmd.durationSec) || 0;
      if (dur > 0 && nowMs - cmd.createdAtMs > (dur + 60) * 1000) {
        return false;
      }
    } else if (cmd.type === 'giftadmincrate') {
      const grantWindowMs = 24 * 60 * 60 * 1000;
      if (cmd.createdAtMs < bootNowMs - grantWindowMs) {
        return false;
      }
    } else if (
      cmd.type === 'giveball' ||
      cmd.type === 'remove' ||
      cmd.type === 'givecoin' ||
      cmd.type === 'ban'
    ) {
      const grantWindowMs = 24 * 60 * 60 * 1000;
      if (cmd.createdAtMs < bootNowMs - grantWindowMs) {
        return false;
      }
    }
  }

  return true;
}

export function buildAdminPostDoc({
  postId,
  selectorType,
  targetVisitorId,
  targetName,
  itemType,
  ballId = '',
  ballName = '',
  coinAmount = 0,
  message = '',
  issuerVisitorId,
  issuerName,
  serverAuth = '',
  adminChannel = '',
}) {
  const cleanPostId = sanitizeCommandTokenId(postId);
  const cleanIssuerId = sanitizeCommandTokenId(issuerVisitorId);
  const normalizedSelector =
    selectorType === 'all' ? 'all' : selectorType === 'player' ? 'player' : 'self';
  const cleanTargetId =
    normalizedSelector === 'all' || targetVisitorId === '*'
      ? '*'
      : sanitizeCommandTokenId(targetVisitorId);
  const cleanItemType = itemType === 'coin' ? 'coin' : 'ball';
  return {
    postId: cleanPostId,
    selectorType: normalizedSelector,
    targetVisitorId: cleanTargetId,
    targetName: String(targetName || (normalizedSelector === 'all' ? '全員' : 'プレイヤー')).trim().slice(0, 20) || 'プレイヤー',
    itemType: cleanItemType,
    ballId: cleanItemType === 'ball' ? String(ballId || '').slice(0, 64) : '',
    ballName: cleanItemType === 'ball' ? String(ballName || '').slice(0, 40) : '',
    coinAmount: cleanItemType === 'coin' ? Math.max(1, Math.min(100_000_000, Math.round(Number(coinAmount) || 0))) : 0,
    message: sanitizePostMessage(message),
    issuerVisitorId: cleanIssuerId,
    issuerName: String(issuerName || '運営者').trim().slice(0, 20) || '運営者',
    postScope: POST_SCOPE,
    adminChannel: String(adminChannel || ''),
    serverAuth: String(serverAuth || ''),
  };
}

export function normalizeAdminPostDoc(docId, rawData) {
  const data = rawData && typeof rawData === 'object' ? rawData : {};
  let createdAtMs = 0;
  if (data.createdAt && typeof data.createdAt.toMillis === 'function') {
    createdAtMs = data.createdAt.toMillis();
  } else if (typeof data.createdAt === 'string') {
    const parsed = Date.parse(data.createdAt);
    if (Number.isFinite(parsed)) createdAtMs = parsed;
  } else if (typeof data.createdAtMs === 'number') {
    createdAtMs = data.createdAtMs;
  }
  const normalizedSelector =
    data.selectorType === 'all' ? 'all' : data.selectorType === 'player' ? 'player' : 'self';
  return {
    postId: sanitizeCommandTokenId(data.postId || docId),
    selectorType: normalizedSelector,
    targetVisitorId: data.targetVisitorId === '*' ? '*' : sanitizeCommandTokenId(data.targetVisitorId),
    targetName: String(data.targetName || ''),
    itemType: data.itemType === 'coin' ? 'coin' : 'ball',
    ballId: String(data.ballId || ''),
    ballName: String(data.ballName || ''),
    coinAmount: Math.max(0, Math.round(Number(data.coinAmount) || 0)),
    message: sanitizePostMessage(data.message || ''),
    issuerVisitorId: sanitizeCommandTokenId(data.issuerVisitorId),
    issuerName: String(data.issuerName || '運営者'),
    createdAtMs,
  };
}

export function shouldReceiveAdminPost(post, { selfVisitorId = '', selfUsername = '', claimedPostIds = [] } = {}) {
  if (!post || !post.postId) return false;
  const claimedSet =
    claimedPostIds instanceof Set
      ? claimedPostIds
      : new Set(Array.isArray(claimedPostIds) ? claimedPostIds : []);
  if (claimedSet.has(post.postId)) return false;
  if (post.selectorType === 'all' || post.targetVisitorId === '*') return true;
  if (Boolean(selfVisitorId) && post.targetVisitorId === selfVisitorId) return true;
  if (
    post.selectorType === 'player' &&
    typeof selfUsername === 'string' &&
    selfUsername.trim() &&
    typeof post.targetName === 'string' &&
    post.targetName.trim()
  ) {
    return (
      post.targetName.normalize('NFKC').trim().toLowerCase() ===
      selfUsername.normalize('NFKC').trim().toLowerCase()
    );
  }
  return false;
}
