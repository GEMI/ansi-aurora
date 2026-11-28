// ansi-aurora: ultra-fast ANSI colors for terminal output.
//
// The whole library is deliberately ONE module: every extra ES module costs a separate resolve,
// read, parse and link step at import time (measured: 4 modules -> 1 cut import time by ~26%).

// ---- ANSI codes and color-space conversions ----

const ANSI_CODES = {
  // Reset
  RESET: '\x1b[0m',

  // Styles
  BOLD_OPEN: '\x1b[1m',
  BOLD_CLOSE: '\x1b[22m',
  BOLD_REPLACE: '\x1b[22m\x1b[1m',

  DIM_OPEN: '\x1b[2m',
  DIM_CLOSE: '\x1b[22m',
  DIM_REPLACE: '\x1b[22m\x1b[2m',

  ITALIC_OPEN: '\x1b[3m',
  ITALIC_CLOSE: '\x1b[23m',

  UNDERLINE_OPEN: '\x1b[4m',
  UNDERLINE_CLOSE: '\x1b[24m',

  BLINK_OPEN: '\x1b[5m',
  BLINK_CLOSE: '\x1b[25m',

  REVERSE_OPEN: '\x1b[7m',
  REVERSE_CLOSE: '\x1b[27m',

  HIDDEN_OPEN: '\x1b[8m',
  HIDDEN_CLOSE: '\x1b[28m',

  STRIKETHROUGH_OPEN: '\x1b[9m',
  STRIKETHROUGH_CLOSE: '\x1b[29m',

  // Foreground colors
  BLACK: '\x1b[30m',
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
  MAGENTA: '\x1b[35m',
  CYAN: '\x1b[36m',
  WHITE: '\x1b[37m',
  FG_RESET: '\x1b[39m',

  // Bright foreground colors
  BRIGHT_BLACK: '\x1b[90m',
  BRIGHT_RED: '\x1b[91m',
  BRIGHT_GREEN: '\x1b[92m',
  BRIGHT_YELLOW: '\x1b[93m',
  BRIGHT_BLUE: '\x1b[94m',
  BRIGHT_MAGENTA: '\x1b[95m',
  BRIGHT_CYAN: '\x1b[96m',
  BRIGHT_WHITE: '\x1b[97m',

  // Background colors
  BG_BLACK: '\x1b[40m',
  BG_RED: '\x1b[41m',
  BG_GREEN: '\x1b[42m',
  BG_YELLOW: '\x1b[43m',
  BG_BLUE: '\x1b[44m',
  BG_MAGENTA: '\x1b[45m',
  BG_CYAN: '\x1b[46m',
  BG_WHITE: '\x1b[47m',
  BG_RESET: '\x1b[49m',

  // Bright background colors
  BG_BRIGHT_BLACK: '\x1b[100m',
  BG_BRIGHT_RED: '\x1b[101m',
  BG_BRIGHT_GREEN: '\x1b[102m',
  BG_BRIGHT_YELLOW: '\x1b[103m',
  BG_BRIGHT_BLUE: '\x1b[104m',
  BG_BRIGHT_MAGENTA: '\x1b[105m',
  BG_BRIGHT_CYAN: '\x1b[106m',
  BG_BRIGHT_WHITE: '\x1b[107m',
};

const BASIC_FG = [
  [ANSI_CODES.BLACK, ANSI_CODES.FG_RESET, [0, 0, 0]],
  [ANSI_CODES.RED, ANSI_CODES.FG_RESET, [205, 0, 0]],
  [ANSI_CODES.GREEN, ANSI_CODES.FG_RESET, [0, 205, 0]],
  [ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET, [205, 205, 0]],
  [ANSI_CODES.BLUE, ANSI_CODES.FG_RESET, [0, 0, 238]],
  [ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET, [205, 0, 205]],
  [ANSI_CODES.CYAN, ANSI_CODES.FG_RESET, [0, 205, 205]],
  [ANSI_CODES.WHITE, ANSI_CODES.FG_RESET, [229, 229, 229]],
  [ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET, [127, 127, 127]],
  [ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET, [255, 0, 0]],
  [ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET, [0, 255, 0]],
  [ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET, [255, 255, 0]],
  [ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET, [92, 92, 255]],
  [ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET, [255, 0, 255]],
  [ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET, [0, 255, 255]],
  [ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET, [255, 255, 255]],
];

const BASIC_BG = [
  [ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET, [0, 0, 0]],
  [ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET, [205, 0, 0]],
  [ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET, [0, 205, 0]],
  [ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET, [205, 205, 0]],
  [ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET, [0, 0, 238]],
  [ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET, [205, 0, 205]],
  [ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET, [0, 205, 205]],
  [ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET, [229, 229, 229]],
  [ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET, [127, 127, 127]],
  [ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET, [255, 0, 0]],
  [ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET, [0, 255, 0]],
  [ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET, [255, 255, 0]],
  [ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET, [92, 92, 255]],
  [ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET, [255, 0, 255]],
  [ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET, [0, 255, 255]],
  [ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET, [255, 255, 255]],
];
function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = clamp01(s / 100);
  l = clamp01(l / 100);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0,
    g = 0,
    b = 0;
  if (hp < 1) {
    r = c;
    g = x;
  } else if (hp < 2) {
    r = x;
    g = c;
  } else if (hp < 3) {
    g = c;
    b = x;
  } else if (hp < 4) {
    g = x;
    b = c;
  } else if (hp < 5) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const m = l - c / 2;
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function hsvToRgb(h, s, v) {
  h = ((h % 360) + 360) % 360;
  s = clamp01(s / 100);
  v = clamp01(v / 100);
  const c = v * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0,
    g = 0,
    b = 0;
  if (hp < 1) {
    r = c;
    g = x;
  } else if (hp < 2) {
    r = x;
    g = c;
  } else if (hp < 3) {
    g = c;
    b = x;
  } else if (hp < 4) {
    g = x;
    b = c;
  } else if (hp < 5) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const m = v - c;
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function hwbToRgb(h, w, bl) {
  h = ((h % 360) + 360) % 360;
  w = clamp01(w / 100);
  bl = clamp01(bl / 100);
  const [ri, gi, bi] = hsvToRgb(h, 100, 100).map(x => x / 255);
  const inv = w + bl;
  const f = inv > 1 ? 1 / inv : 1;
  const r = (ri * (1 - w - bl) + w) * 255 * f;
  const g = (gi * (1 - w - bl) + w) * 255 * f;
  const b = (bi * (1 - w - bl) + w) * 255 * f;
  return [Math.round(r), Math.round(g), Math.round(b)];
}

const sq = x => x * x;
function distanceRGB(a, b) {
  return sq(a[0] - b[0]) + sq(a[1] - b[1]) + sq(a[2] - b[2]);
}

function nearestBasicMeta(isBg, r, g, b, backgrounds, foregrounds) {
  const list = isBg ? backgrounds : foregrounds;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const d = distanceRGB([r, g, b], list[i][2]);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  const [open, close] = list[best];
  return { open, close, replace: open };
}

function rgbToAnsi256(r, g, b) {
  const gray = Math.round(((r + g + b) / 3 - 8) / 10);
  if (gray >= 0 && gray <= 23) return 232 + gray;
  const to6 = v => Math.round((v / 255) * 5);
  const ri = to6(r),
    gi = to6(g),
    bi = to6(b);
  return 16 + 36 * ri + 6 * gi + bi;
}

function parseHexColor(hex) {
  if (typeof hex !== 'string') return null;
  let s = hex.trim();
  if (s[0] === '#') s = s.slice(1);
  if (s.length === 3) {
    const r = parseInt(s[0] + s[0], 16);
    const g = parseInt(s[1] + s[1], 16);
    const b = parseInt(s[2] + s[2], 16);
    return [r, g, b];
  }
  if (s.length === 6) {
    const r = parseInt(s.slice(0, 2), 16);
    const g = parseInt(s.slice(2, 4), 16);
    const b = parseInt(s.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

function metaFromRgb(isBg, r, g, b, level, backgrounds, foregrounds, ANSI_CODES) {
  if (level <= 0) return { open: '', close: '', replace: '' };
  if (level === 1) {
    return nearestBasicMeta(isBg, r, g, b, backgrounds, foregrounds);
  }
  if (level === 2) {
    const idx = rgbToAnsi256(r, g, b);
    const open = isBg ? `\x1b[48;5;${idx}m` : `\x1b[38;5;${idx}m`;
    const close = isBg ? ANSI_CODES.BG_RESET : ANSI_CODES.FG_RESET;
    return { open, close, replace: open };
  }
  const open = isBg ? `\x1b[48;2;${r};${g};${b}m` : `\x1b[38;2;${r};${g};${b}m`;
  const close = isBg ? ANSI_CODES.BG_RESET : ANSI_CODES.FG_RESET;
  return { open, close, replace: open };
}

function metaFromAnsi256(isBg, n, level, backgrounds, foregrounds, ANSI_CODES) {
  if (level <= 0) return { open: '', close: '', replace: '' };
  if (level >= 2) {
    const open = isBg ? `\x1b[48;5;${n}m` : `\x1b[38;5;${n}m`;
    const close = isBg ? ANSI_CODES.BG_RESET : ANSI_CODES.FG_RESET;
    return { open, close, replace: open };
  }
  let r = 0,
    g = 0,
    b = 0;
  if (n >= 232) {
    const c = 8 + (n - 232) * 10;
    r = g = b = c;
  } else if (n >= 16) {
    const i = n - 16;
    const ri = Math.floor(i / 36) % 6;
    const gi = Math.floor(i / 6) % 6;
    const bi = i % 6;
    const to255 = v => (v === 0 ? 0 : Math.round((v * 255) / 5));
    r = to255(ri);
    g = to255(gi);
    b = to255(bi);
  } else {
    const palette = isBg ? backgrounds : foregrounds;
    const [open, close] = palette[n % palette.length];
    return { open, close, replace: open };
  }
  return nearestBasicMeta(isBg, r, g, b, backgrounds, foregrounds);
}

// ---- Styles, chains and instances ----

const p = typeof process !== 'undefined' ? process : {};

const argv = p.argv || [];
const env = p.env || {};

const isColorSupported =
  !(!!env.NO_COLOR || argv.includes('--no-color')) &&
  (!!env.FORCE_COLOR ||
    argv.includes('--color') ||
    p.platform === 'win32' ||
    ((p.stdout || {}).isTTY && env.TERM !== 'dumb') ||
    !!env.CI);

function replaceClose(str, close, replace, firstIndex) {
  // Fast path: no replacements needed
  if (firstIndex === -1) return str;

  let cursor = firstIndex + close.length;
  let next = str.indexOf(close, cursor);

  // Single replacement fast-path (no other occurrences in the tail)
  if (next === -1) return str.slice(0, firstIndex) + replace + str.slice(cursor);

  // Several occurrences: one substring loop (about 2x faster than split/join on Node 24)
  let result = str.slice(0, firstIndex) + replace;
  while (next !== -1) {
    result += str.slice(cursor, next) + replace;
    cursor = next + close.length;
    next = str.indexOf(close, cursor);
  }
  return result + str.slice(cursor);
}

function replaceStyles(input, open, close, replace = open) {
  // Faster string coercion that avoids prototype chain lookups
  const str = `${input}`;

  // Preserve behavior: empty string should produce empty output
  if (str.length === 0) return '';

  // Find first occurrence of the close sequence after the open length
  const index = str.indexOf(close, open.length);

  if (index === -1) {
    return open + str + close;
  }

  return open + replaceClose(str, close, replace, index) + close;
}

const DYNAMIC_CACHE = new Map();
const buildCacheKey = (kind, val, isBg, level, base) =>
  `${kind}:${isBg ? 1 : 0}:${level}:${val}|${base.join(',')}`;

const ANSI_PATTERN = /\x1B\[[0-?]*[ -\/]*[@-~]/g;

export function stripColor(input) {
  const s = `${input ?? ''}`;
  if (s.length === 0) return '';
  return s.replace(ANSI_PATTERN, '');
}

const STYLE_META = {
  reset: {
    open: ANSI_CODES.RESET,
    close: ANSI_CODES.RESET,
    replace: ANSI_CODES.RESET,
  },
  bold: {
    open: ANSI_CODES.BOLD_OPEN,
    close: ANSI_CODES.BOLD_CLOSE,
    replace: ANSI_CODES.BOLD_REPLACE,
  },
  dim: {
    open: ANSI_CODES.DIM_OPEN,
    close: ANSI_CODES.DIM_CLOSE,
    replace: ANSI_CODES.DIM_REPLACE,
  },
  italic: {
    open: ANSI_CODES.ITALIC_OPEN,
    close: ANSI_CODES.ITALIC_CLOSE,
    replace: ANSI_CODES.ITALIC_OPEN,
  },
  underline: {
    open: ANSI_CODES.UNDERLINE_OPEN,
    close: ANSI_CODES.UNDERLINE_CLOSE,
    replace: ANSI_CODES.UNDERLINE_OPEN,
  },
  blink: {
    open: ANSI_CODES.BLINK_OPEN,
    close: ANSI_CODES.BLINK_CLOSE,
    replace: ANSI_CODES.BLINK_OPEN,
  },
  reverse: {
    open: ANSI_CODES.REVERSE_OPEN,
    close: ANSI_CODES.REVERSE_CLOSE,
    replace: ANSI_CODES.REVERSE_OPEN,
  },
  hidden: {
    open: ANSI_CODES.HIDDEN_OPEN,
    close: ANSI_CODES.HIDDEN_CLOSE,
    replace: ANSI_CODES.HIDDEN_OPEN,
  },
  strikethrough: {
    open: ANSI_CODES.STRIKETHROUGH_OPEN,
    close: ANSI_CODES.STRIKETHROUGH_CLOSE,
    replace: ANSI_CODES.STRIKETHROUGH_OPEN,
  },
  // Foreground colors
  black: {
    open: ANSI_CODES.BLACK,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BLACK,
  },
  red: {
    open: ANSI_CODES.RED,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.RED,
  },
  green: {
    open: ANSI_CODES.GREEN,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.GREEN,
  },
  yellow: {
    open: ANSI_CODES.YELLOW,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.YELLOW,
  },
  blue: {
    open: ANSI_CODES.BLUE,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BLUE,
  },
  magenta: {
    open: ANSI_CODES.MAGENTA,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.MAGENTA,
  },
  cyan: {
    open: ANSI_CODES.CYAN,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.CYAN,
  },
  white: {
    open: ANSI_CODES.WHITE,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.WHITE,
  },
  // Aliases for bright black
  gray: {
    open: ANSI_CODES.BRIGHT_BLACK,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  grey: {
    open: ANSI_CODES.BRIGHT_BLACK,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  brightBlack: {
    open: ANSI_CODES.BRIGHT_BLACK,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  brightRed: {
    open: ANSI_CODES.BRIGHT_RED,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_RED,
  },
  brightGreen: {
    open: ANSI_CODES.BRIGHT_GREEN,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_GREEN,
  },
  brightYellow: {
    open: ANSI_CODES.BRIGHT_YELLOW,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_YELLOW,
  },
  brightBlue: {
    open: ANSI_CODES.BRIGHT_BLUE,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_BLUE,
  },
  brightMagenta: {
    open: ANSI_CODES.BRIGHT_MAGENTA,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_MAGENTA,
  },
  brightCyan: {
    open: ANSI_CODES.BRIGHT_CYAN,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_CYAN,
  },
  brightWhite: {
    open: ANSI_CODES.BRIGHT_WHITE,
    close: ANSI_CODES.FG_RESET,
    replace: ANSI_CODES.BRIGHT_WHITE,
  },
  // Background colors
  bgBlack: {
    open: ANSI_CODES.BG_BLACK,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BLACK,
  },
  bgRed: {
    open: ANSI_CODES.BG_RED,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_RED,
  },
  bgGreen: {
    open: ANSI_CODES.BG_GREEN,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_GREEN,
  },
  bgYellow: {
    open: ANSI_CODES.BG_YELLOW,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_YELLOW,
  },
  bgBlue: {
    open: ANSI_CODES.BG_BLUE,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BLUE,
  },
  bgMagenta: {
    open: ANSI_CODES.BG_MAGENTA,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_MAGENTA,
  },
  bgCyan: {
    open: ANSI_CODES.BG_CYAN,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_CYAN,
  },
  bgWhite: {
    open: ANSI_CODES.BG_WHITE,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_WHITE,
  },
  // Bright background colors
  bgBrightBlack: {
    open: ANSI_CODES.BG_BRIGHT_BLACK,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_BLACK,
  },
  bgBrightRed: {
    open: ANSI_CODES.BG_BRIGHT_RED,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_RED,
  },
  bgBrightGreen: {
    open: ANSI_CODES.BG_BRIGHT_GREEN,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_GREEN,
  },
  bgBrightYellow: {
    open: ANSI_CODES.BG_BRIGHT_YELLOW,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_YELLOW,
  },
  bgBlueBright: {
    open: ANSI_CODES.BG_BRIGHT_BLUE,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_BLUE,
  },
  bgBrightMagenta: {
    open: ANSI_CODES.BG_BRIGHT_MAGENTA,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_MAGENTA,
  },
  bgBrightCyan: {
    open: ANSI_CODES.BG_BRIGHT_CYAN,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_CYAN,
  },
  bgBrightWhite: {
    open: ANSI_CODES.BG_BRIGHT_WHITE,
    close: ANSI_CODES.BG_RESET,
    replace: ANSI_CODES.BG_BRIGHT_WHITE,
  },
};

const CHAIN_PROTO = {};

function cacheProperty(obj, propName, value) {
  Object.defineProperty(obj, propName, {
    value,
    writable: false,
    enumerable: false,
    configurable: false,
  });
}

function getCachedOrCreate(cache, key, factory) {
  const cached = cache.get(key);
  if (cached) return cached;

  const result = factory();
  cache.set(key, result);
  return result;
}

function makeChainFrom(styleKeys, perLineReopen = false) {
  const metas = styleKeys.map(k => (typeof k === 'string' ? STYLE_META[k] : k));
  const openCombined = metas.map(m => m.open).join('');
  const closeCombined = metas
    .slice()
    .reverse()
    .map(m => m.close)
    .join('');
  const replacers = metas.map(m => [m.close, m.replace || m.open]);

  function chainFormatter(input) {
    // Handle tagged template literals (chalk-style)
    if (Array.isArray(input) && input.raw) {
      let result = input[0];
      for (let i = 1; i < input.length; i++) {
        result += (arguments[i] ?? '') + input[i];
      }
      input = result;
    }
    // Varargs join for chalk-compat: join with space when multiple args
    else if (arguments.length > 1) {
      let combined = '';
      for (let i = 0; i < arguments.length; i++) {
        if (i) combined += ' ';
        combined += `${arguments[i] ?? ''}`;
      }
      input = combined;
    }
    const strInput = `${input}`;
    if (strInput.length === 0) return '';
    let body = strInput;
    // Preserve outer styles across inner resets for all involved groups
    for (let i = 0; i < replacers.length; i++) {
      const [close, repl] = replacers[i];
      const first = body.indexOf(close);
      if (first !== -1) body = replaceClose(body, close, repl, first);
    }
    if (perLineReopen) {
      body = body.replace(/\r?\n/g, `${closeCombined}$&${openCombined}`);
    }
    return openCombined + body + closeCombined;
  }

  Object.defineProperty(chainFormatter, '_aaStyles', {
    value: styleKeys,
    enumerable: false,
  });
  Object.defineProperty(chainFormatter, '_aaPerLineReopen', {
    value: perLineReopen,
    enumerable: false,
  });
  return Object.setPrototypeOf(chainFormatter, CHAIN_PROTO);
}

for (const key of Object.keys(STYLE_META)) {
  Object.defineProperty(CHAIN_PROTO, key, {
    enumerable: false,
    configurable: true, // Must be configurable to allow defineProperty caching
    get: function () {
      const base = this && this._aaStyles ? this._aaStyles : [];
      const perLine = !!(this && this._aaPerLineReopen);
      const cached = makeChainFrom(base.concat(key), perLine);

      cacheProperty(this, key, cached);

      return cached;
    },
  });
}

function detectColorLevel() {
  const force = env.FORCE_COLOR;
  if (env.NO_COLOR || argv.includes('--no-color')) return 0;
  if (typeof force !== 'undefined') {
    if (force === '' || force === 'true') return 1;
    const n = Number(force);
    if (Number.isInteger(n)) return Math.max(0, Math.min(3, n));
  }
  if (env.COLORTERM && /^(truecolor|24bit)$/i.test(env.COLORTERM)) return 3;
  const term = env.TERM || '';
  if (/256(color)?/i.test(term)) return 2;
  if (p.platform === 'win32') return 1;
  if ((p.stdout || {}).isTTY) return 1;
  return 0;
}

function detectColorLevelForStream(stream) {
  const force = env.FORCE_COLOR;
  if (env.NO_COLOR || argv.includes('--no-color')) return 0;
  if (typeof force !== 'undefined') {
    if (force === '' || force === 'true') return 1;
    const n = Number(force);
    if (Number.isInteger(n)) return Math.max(0, Math.min(3, n));
  }
  // Prefer Node stream getColorDepth if available
  try {
    const depth = typeof stream?.getColorDepth === 'function' ? stream.getColorDepth() : undefined;
    if (typeof depth === 'number') {
      if (depth >= 24) return 3;
      if (depth >= 8) return 2;
      if (depth >= 1) return 1;
      return 0;
    }
  } catch {}
  if (env.COLORTERM && /^(truecolor|24bit)$/i.test(env.COLORTERM)) return 3;
  const term = env.TERM || '';
  if (/256(color)?/i.test(term)) return 2;
  if (p.platform === 'win32') return 1;
  if (stream && stream.isTTY) return 1;
  return 0;
}

export function getSupportsColor() {
  const level = detectColorLevel();
  return level > 0
    ? { level, hasBasic: level >= 1, has256: level >= 2, has16m: level >= 3 }
    : { level: 0, hasBasic: false, has256: false, has16m: false };
}

export const supportsColor = getSupportsColor();

function createCachedColorFunction(name, metaGenerator, valueProcessor, isBg) {
  return {
    enumerable: false,
    get() {
      const self = this;
      return function dynamicColorFn(value) {
        const base = self && self._aaStyles ? self._aaStyles : [];
        const level =
          self && typeof self._aaLevel === 'number' ? self._aaLevel : detectColorLevel();
        const processedValue = valueProcessor(value);
        const meta = metaGenerator(isBg, processedValue, level);
        const key = buildCacheKey(name, processedValue.toString(), isBg, level, base);

        return getCachedOrCreate(DYNAMIC_CACHE, key, () =>
          makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen))
        );
      };
    },
  };
}

Object.defineProperty(CHAIN_PROTO, 'ansi', createBasicAnsiFunction('ansi', BASIC_FG, false));
Object.defineProperty(CHAIN_PROTO, 'bgAnsi', createBasicAnsiFunction('bgAnsi', BASIC_BG, true));

// Expose dynamic color methods via chain prototype
Object.defineProperties(CHAIN_PROTO, {
  hex: createCachedColorFunction(
    'hex',
    (isBg, rgb, level) =>
      metaFromRgb(isBg, rgb[0], rgb[1], rgb[2], level, BASIC_BG, BASIC_FG, ANSI_CODES),
    color => parseHexColor(color) || [255, 255, 255],
    false
  ),
  bgHex: createCachedColorFunction(
    'bgHex',
    (isBg, rgb, level) =>
      metaFromRgb(isBg, rgb[0], rgb[1], rgb[2], level, BASIC_BG, BASIC_FG, ANSI_CODES),
    color => parseHexColor(color) || [255, 255, 255],
    true
  ),
  ansi256: createCachedColorFunction(
    'ansi256',
    (isBg, n, level) => metaFromAnsi256(isBg, n, level, BASIC_BG, BASIC_FG, ANSI_CODES),
    n => n | 0,
    false
  ),
  bgAnsi256: createCachedColorFunction(
    'bgAnsi256',
    (isBg, n, level) => metaFromAnsi256(isBg, n, level, BASIC_BG, BASIC_FG, ANSI_CODES),
    n => n | 0,
    true
  ),
});

function addDynamicBuilder(name, toRgb, isBg) {
  Object.defineProperty(CHAIN_PROTO, name, {
    enumerable: false,
    get() {
      const self = this;
      return function dyn(...params) {
        const base = self && self._aaStyles ? self._aaStyles : [];
        const [r, g, b] = toRgb(...params);
        const level =
          self && typeof self._aaLevel === 'number' ? self._aaLevel : detectColorLevel();
        const meta = metaFromRgb(!!isBg, r, g, b, level, BASIC_BG, BASIC_FG, ANSI_CODES);
        const key = buildCacheKey(name, `${r},${g},${b}`, !!isBg, level, base);
        const cached = DYNAMIC_CACHE.get(key);
        if (cached) return cached;
        const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
        DYNAMIC_CACHE.set(key, fn);
        return fn;
      };
    },
  });
}

addDynamicBuilder('rgb', (r, g, b) => [r | 0, g | 0, b | 0], false);
addDynamicBuilder('bgRgb', (r, g, b) => [r | 0, g | 0, b | 0], true);
addDynamicBuilder('hsl', (h, s, l) => hslToRgb(h, s, l), false);
addDynamicBuilder('bgHsl', (h, s, l) => hslToRgb(h, s, l), true);
addDynamicBuilder('hsv', (h, s, v) => hsvToRgb(h, s, v), false);
addDynamicBuilder('bgHsv', (h, s, v) => hsvToRgb(h, s, v), true);
addDynamicBuilder('hwb', (h, w, b) => hwbToRgb(h, w, b), false);
addDynamicBuilder('bgHwb', (h, w, b) => hwbToRgb(h, w, b), true);

function createBasicAnsiFunction(name, palette, isBg) {
  return {
    enumerable: false,
    get() {
      const self = this;
      return function ansiColorFn(n) {
        const base = self && self._aaStyles ? self._aaStyles : [];
        const idx = (n | 0) % 16;
        const paletteEntry = palette[idx];
        const meta = { open: paletteEntry[0], close: paletteEntry[1], replace: paletteEntry[0] };
        const key = buildCacheKey(name, idx, isBg, (self && self._aaLevel) || 1, base);

        return getCachedOrCreate(DYNAMIC_CACHE, key, () =>
          makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen))
        );
      };
    },
  };
}

const makeStyle = (open, close) => {
  // Categorize styles by their reset type for proper nesting restoration
  let groupKey;
  if (close === ANSI_CODES.FG_RESET) {
    groupKey = 'color'; // All foreground colors share this group
  } else if (close === ANSI_CODES.BG_RESET) {
    groupKey = 'bg'; // All background colors share this group
  } else if (close === ANSI_CODES.RESET) {
    groupKey = 'reset'; // Reset-all
  } else {
    groupKey = close; // Individual style resets (bold, italic, etc.)
  }
  return { open, close, groupKey };
};

const LAZY_COLORS = {
  reset: { ...makeStyle(ANSI_CODES.RESET, ANSI_CODES.RESET), replace: ANSI_CODES.RESET },
  bold: {
    ...makeStyle(ANSI_CODES.BOLD_OPEN, ANSI_CODES.BOLD_CLOSE),
    replace: ANSI_CODES.BOLD_REPLACE,
  },
  dim: { ...makeStyle(ANSI_CODES.DIM_OPEN, ANSI_CODES.DIM_CLOSE), replace: ANSI_CODES.DIM_REPLACE },
  italic: {
    ...makeStyle(ANSI_CODES.ITALIC_OPEN, ANSI_CODES.ITALIC_CLOSE),
    replace: ANSI_CODES.ITALIC_OPEN,
  },
  underline: {
    ...makeStyle(ANSI_CODES.UNDERLINE_OPEN, ANSI_CODES.UNDERLINE_CLOSE),
    replace: ANSI_CODES.UNDERLINE_OPEN,
  },
  blink: {
    ...makeStyle(ANSI_CODES.BLINK_OPEN, ANSI_CODES.BLINK_CLOSE),
    replace: ANSI_CODES.BLINK_OPEN,
  },
  reverse: {
    ...makeStyle(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),
    replace: ANSI_CODES.REVERSE_OPEN,
  },
  hidden: {
    ...makeStyle(ANSI_CODES.HIDDEN_OPEN, ANSI_CODES.HIDDEN_CLOSE),
    replace: ANSI_CODES.HIDDEN_OPEN,
  },
  strikethrough: {
    ...makeStyle(ANSI_CODES.STRIKETHROUGH_OPEN, ANSI_CODES.STRIKETHROUGH_CLOSE),
    replace: ANSI_CODES.STRIKETHROUGH_OPEN,
  },
  black: { ...makeStyle(ANSI_CODES.BLACK, ANSI_CODES.FG_RESET), replace: ANSI_CODES.BLACK },
  red: { ...makeStyle(ANSI_CODES.RED, ANSI_CODES.FG_RESET), replace: ANSI_CODES.RED },
  green: { ...makeStyle(ANSI_CODES.GREEN, ANSI_CODES.FG_RESET), replace: ANSI_CODES.GREEN },
  yellow: { ...makeStyle(ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET), replace: ANSI_CODES.YELLOW },
  blue: { ...makeStyle(ANSI_CODES.BLUE, ANSI_CODES.FG_RESET), replace: ANSI_CODES.BLUE },
  magenta: { ...makeStyle(ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET), replace: ANSI_CODES.MAGENTA },
  cyan: { ...makeStyle(ANSI_CODES.CYAN, ANSI_CODES.FG_RESET), replace: ANSI_CODES.CYAN },
  white: { ...makeStyle(ANSI_CODES.WHITE, ANSI_CODES.FG_RESET), replace: ANSI_CODES.WHITE },
  gray: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  grey: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  brightBlack: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  brightRed: {
    ...makeStyle(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_RED,
  },
  brightGreen: {
    ...makeStyle(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_GREEN,
  },
  brightYellow: {
    ...makeStyle(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_YELLOW,
  },
  brightBlue: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLUE,
  },
  brightMagenta: {
    ...makeStyle(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_MAGENTA,
  },
  brightCyan: {
    ...makeStyle(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_CYAN,
  },
  brightWhite: {
    ...makeStyle(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_WHITE,
  },
  bgBlack: { ...makeStyle(ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_BLACK },
  bgRed: { ...makeStyle(ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_RED },
  bgGreen: { ...makeStyle(ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_GREEN },
  bgYellow: {
    ...makeStyle(ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_YELLOW,
  },
  bgBlue: { ...makeStyle(ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_BLUE },
  bgMagenta: {
    ...makeStyle(ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_MAGENTA,
  },
  bgCyan: { ...makeStyle(ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_CYAN },
  bgWhite: { ...makeStyle(ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_WHITE },
  bgBrightBlack: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_BLACK,
  },
  bgBrightRed: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_RED,
  },
  bgBrightGreen: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_GREEN,
  },
  bgBrightYellow: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_YELLOW,
  },

  bgBrightMagenta: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_MAGENTA,
  },
  bgBrightCyan: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_CYAN,
  },
  bgBrightWhite: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_WHITE,
  },
  inverse: {
    ...makeStyle(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),
    replace: ANSI_CODES.REVERSE_OPEN,
  },
  // Bright color aliases (needed for chaining)
  redBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_RED,
  },
  greenBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_GREEN,
  },
  yellowBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_YELLOW,
  },
  blueBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLUE,
  },
  magentaBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_MAGENTA,
  },
  cyanBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_CYAN,
  },
  whiteBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_WHITE,
  },
  blackBright: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  // Bright background color aliases (needed for chaining)
  bgRedBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_RED,
  },
  bgGreenBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_GREEN,
  },
  bgYellowBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_YELLOW,
  },
  bgBlueBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_BLUE,
  },
  bgMagentaBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_MAGENTA,
  },
  bgCyanBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_CYAN,
  },
  bgWhiteBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_WHITE,
  },
  bgBlackBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_BLACK,
  },
  // Background gray/grey aliases (needed for chaining)
  bgGray: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_BLACK,
  },
  bgGrey: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_BLACK,
  },
};

const STYLES_CACHE = new Map();
const STYLE_NAMES = Object.keys(LAZY_COLORS);

// Chain getters (`aurora.red.bold`) live on three shared prototypes instead of 80+ accessors
// defined on every function. Per-function accessors pushed each formatter into V8's slow
// dictionary mode, making every chain lookup a hash lookup. A resolved chain is still cached as
// an own (fast) data property on first access.
const SINGLE_PROTO = Object.create(Function.prototype);
const CHAIN2_PROTO = Object.create(Function.prototype);
const CHAINN_PROTO = Object.create(Function.prototype);

function defineChainGetters(proto, build) {
  for (const name of STYLE_NAMES) {
    Object.defineProperty(proto, name, {
      get() {
        const chain = build(this, name);
        cacheProperty(this, name, chain);
        return chain;
      },
      configurable: true,
    });
  }
}

function setChainState(fn, key, value, proto) {
  Object.defineProperty(fn, key, { value, enumerable: false });
  return Object.setPrototypeOf(fn, proto);
}

function createNewLazyChain(styles = []) {
  const openCombined = styles.map(s => s.open).join('');
  const closeCombined = styles
    .map(s => s.close)
    .reverse()
    .join('');

  const chainFunction = function (input) {
    // Ultra-fast string coercion: avoid template literal overhead
    const str = input + '';
    if (str.length === 0) return '';
    if (styles.length === 0) return str;

    // Bitwise ANSI check: ~ operator for micro-optimization
    const hasAnsi = ~str.indexOf('\x1b');
    if (!hasAnsi) {
      // Fast path: simple concatenation (like eager)
      return openCombined + str + closeCombined;
    }

    let result = str;
    for (let i = 0; i < styles.length; i++) {
      const style = styles[i];
      result = replaceStyles(result, style.open, style.close, style.replace);
    }
    return result;
  };

  return setChainState(chainFunction, '_styles', styles, CHAINN_PROTO);
}

defineChainGetters(CHAINN_PROTO, (parent, name) => {
  // Use cache for common combinations
  const newStyles = [...parent._styles, LAZY_COLORS[name]];
  const cacheKey = newStyles.map(s => s.open).join(',');
  if (newStyles.length <= 3 && STYLES_CACHE.has(cacheKey)) return STYLES_CACHE.get(cacheKey);

  const newChain = createNewLazyChain(newStyles);
  if (newStyles.length <= 3) STYLES_CACHE.set(cacheKey, newChain);
  return newChain;
});

// Optimized chain for exactly 2 styles
function createChain2(style1, style2) {
  const openCombined = style1.open + style2.open;
  const closeCombined = style2.close + style1.close;

  const chainFunction = function (input) {
    // Ultra-fast string coercion: avoid template literal overhead
    const str = typeof input === 'string' ? input : String(input);
    if (str.length === 0) return '';

    // Bitwise ANSI check: ~ operator for micro-optimization
    const hasAnsi = ~str.indexOf('\x1b');
    if (!hasAnsi && style1.close !== style2.close) {
      // Fast path: no ANSI codes and no style conflicts
      return openCombined + str + closeCombined;
    }

    // Nested/conflict path: use formatter for correctness
    // Apply in reverse order: style2 (innermost), then style1 (outermost)
    let result = replaceStyles(str, style2.open, style2.close, style2.replace);
    result = replaceStyles(result, style1.open, style1.close, style1.replace);
    return result;
  };

  return setChainState(chainFunction, '_styles', [style1, style2], CHAIN2_PROTO);
}

defineChainGetters(CHAIN2_PROTO, (parent, name) =>
  createNewLazyChain([...parent._styles, LAZY_COLORS[name]])
);

defineChainGetters(SINGLE_PROTO, (parent, name) => {
  const newStyles = [parent._style, LAZY_COLORS[name]];
  const cacheKey = newStyles.map(s => s.open).join(',');
  // Check cache first for common 2-style combinations
  if (STYLES_CACHE.has(cacheKey)) return STYLES_CACHE.get(cacheKey);
  const chain = createChain2(newStyles[0], newStyles[1]);
  STYLES_CACHE.set(cacheKey, chain);
  return chain;
});

// Every single-style formatter comes from this one closure factory (instead of one
// `new Function` script per style), so all of them share one compiled function: the module loads
// faster and the formatters warm up together.
// The close code is searched directly, starting after where an open code would sit: one scan
// per call. (A separate ESC pre-scan only looked faster with literal inputs that V8
// constant-folds; with real inputs it scanned every nested string twice.)
function createFormatter(open, close, replace) {
  const openLength = open.length;
  return function optimizedFormatter(input) {
    const str = typeof input === 'string' ? input : String(input);
    if (str.length === 0) return '';
    const index = str.indexOf(close, openLength);
    if (index === -1) return open + str + close;
    return open + replaceClose(str, close, replace, index) + close;
  };
}

function makeLazyFormatter(open, close) {
  const styleName = Object.keys(LAZY_COLORS).find(key => LAZY_COLORS[key].open === open);
  const replace = styleName ? LAZY_COLORS[styleName].replace : open;

  const fastFormatter = createFormatter(open, close, replace);

  // Ensure consistent hidden class by adding identical properties in same order
  fastFormatter.open = open;
  fastFormatter.close = close;
  fastFormatter.replace = replace;
  fastFormatter._optimized = true;

  // Use pre-computed style for chaining
  const style = styleName ? LAZY_COLORS[styleName] : { open, close };
  return setChainState(fastFormatter, '_style', style, SINGLE_PROTO);
}

class Instance {
  constructor(options = {}) {
    const level = options.level ?? detectColorLevel();
    const enabled = level > 0;

    // Use pre-compiled formatters for better performance
    Object.assign(this, PRECOMPILED_LAZY_FORMATTERS);
    // PICOCOLORS-STYLE Advanced color functions for Instance class
    if (enabled) {
      this.hex = color => {
        const hex = color.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[39m' : '');
      };
      this.bgHex = color => {
        const hex = color.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[49m' : '');
      };
      this.rgb = (r, g, b) => {
        const open = `\x1b[38;2;${r | 0};${g | 0};${b | 0}m`;
        return str => (str ? open + str + '\x1b[39m' : '');
      };
      this.bgRgb = (r, g, b) => {
        const open = `\x1b[48;2;${r | 0};${g | 0};${b | 0}m`;
        return str => (str ? open + str + '\x1b[49m' : '');
      };
      this.hsl = (h, s, l) => {
        h = h % 360;
        s = s / 100;
        l = l / 100;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r, g, b;
        if (h < 60) {
          r = c;
          g = x;
          b = 0;
        } else if (h < 120) {
          r = x;
          g = c;
          b = 0;
        } else if (h < 180) {
          r = 0;
          g = c;
          b = x;
        } else if (h < 240) {
          r = 0;
          g = x;
          b = c;
        } else if (h < 300) {
          r = x;
          g = 0;
          b = c;
        } else {
          r = c;
          g = 0;
          b = x;
        }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[39m' : '');
      };
      this.bgHsl = (h, s, l) => {
        h = h % 360;
        s = s / 100;
        l = l / 100;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r, g, b;
        if (h < 60) {
          r = c;
          g = x;
          b = 0;
        } else if (h < 120) {
          r = x;
          g = c;
          b = 0;
        } else if (h < 180) {
          r = 0;
          g = c;
          b = x;
        } else if (h < 240) {
          r = 0;
          g = x;
          b = c;
        } else if (h < 300) {
          r = x;
          g = 0;
          b = c;
        } else {
          r = c;
          g = 0;
          b = x;
        }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[49m' : '');
      };
      this.hsv = (h, s, v) => {
        h = h % 360;
        s = s / 100;
        v = v / 100;
        const c = v * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = v - c;
        let r, g, b;
        if (h < 60) {
          r = c;
          g = x;
          b = 0;
        } else if (h < 120) {
          r = x;
          g = c;
          b = 0;
        } else if (h < 180) {
          r = 0;
          g = c;
          b = x;
        } else if (h < 240) {
          r = 0;
          g = x;
          b = c;
        } else if (h < 300) {
          r = x;
          g = 0;
          b = c;
        } else {
          r = c;
          g = 0;
          b = x;
        }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[39m' : '');
      };
      this.bgHsv = (h, s, v) => {
        h = h % 360;
        s = s / 100;
        v = v / 100;
        const c = v * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = v - c;
        let r, g, b;
        if (h < 60) {
          r = c;
          g = x;
          b = 0;
        } else if (h < 120) {
          r = x;
          g = c;
          b = 0;
        } else if (h < 180) {
          r = 0;
          g = c;
          b = x;
        } else if (h < 240) {
          r = 0;
          g = x;
          b = c;
        } else if (h < 300) {
          r = x;
          g = 0;
          b = c;
        } else {
          r = c;
          g = 0;
          b = x;
        }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[49m' : '');
      };
      this.hwb = (h, w, bl) => {
        h = h % 360;
        w = w / 100;
        bl = bl / 100;
        let r, g, b;
        if (w + bl >= 1) {
          const gray = Math.round((w / (w + bl)) * 255);
          r = g = b = gray;
        } else {
          const c = (1 - bl) * (1 - w);
          const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
          const m = w;
          if (h < 60) {
            r = c;
            g = x;
            b = 0;
          } else if (h < 120) {
            r = x;
            g = c;
            b = 0;
          } else if (h < 180) {
            r = 0;
            g = c;
            b = x;
          } else if (h < 240) {
            r = 0;
            g = x;
            b = c;
          } else if (h < 300) {
            r = x;
            g = 0;
            b = c;
          } else {
            r = c;
            g = 0;
            b = x;
          }
          r = Math.round((r + m) * 255);
          g = Math.round((g + m) * 255);
          b = Math.round((b + m) * 255);
        }
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[39m' : '');
      };
      this.bgHwb = (h, w, bl) => {
        h = h % 360;
        w = w / 100;
        bl = bl / 100;
        let r, g, b;
        if (w + bl >= 1) {
          const gray = Math.round((w / (w + bl)) * 255);
          r = g = b = gray;
        } else {
          const c = (1 - bl) * (1 - w);
          const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
          const m = w;
          if (h < 60) {
            r = c;
            g = x;
            b = 0;
          } else if (h < 120) {
            r = x;
            g = c;
            b = 0;
          } else if (h < 180) {
            r = 0;
            g = c;
            b = x;
          } else if (h < 240) {
            r = 0;
            g = x;
            b = c;
          } else if (h < 300) {
            r = x;
            g = 0;
            b = c;
          } else {
            r = c;
            g = 0;
            b = x;
          }
          r = Math.round((r + m) * 255);
          g = Math.round((g + m) * 255);
          b = Math.round((b + m) * 255);
        }
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return str => (str ? open + str + '\x1b[49m' : '');
      };
      this.ansi256 = code => {
        const open = `\x1b[38;5;${code | 0}m`;
        return str => (str ? open + str + '\x1b[39m' : '');
      };
      this.bgAnsi256 = code => {
        const open = `\x1b[48;5;${code | 0}m`;
        return str => (str ? open + str + '\x1b[49m' : '');
      };
      this.ansi = code => {
        const open = `\x1b[${30 + (code | 0)}m`;
        return str => (str ? open + str + '\x1b[39m' : '');
      };
      this.bgAnsi = code => {
        const open = `\x1b[${40 + (code | 0)}m`;
        return str => (str ? open + str + '\x1b[49m' : '');
      };
    } else {
      // No-op versions
      this.hex = () => str => str || '';
      this.bgHex = () => str => str || '';
      this.rgb = () => str => str || '';
      this.bgRgb = () => str => str || '';
      this.hsl = () => str => str || '';
      this.bgHsl = () => str => str || '';
      this.hsv = () => str => str || '';
      this.bgHsv = () => str => str || '';
      this.hwb = () => str => str || '';
      this.bgHwb = () => str => str || '';
      this.ansi256 = () => str => str || '';
      this.bgAnsi256 = () => str => str || '';
      this.ansi = () => str => str || '';
      this.bgAnsi = () => str => str || '';
    }

    this.level = level;
    this.supportsColor = enabled ? getSupportsColor() : false;
    this.isColorSupported = enabled;
  }
}

// Pre-compile all lazy formatters once at module load to avoid recreating 80+ functions
// on every createAnsiAuroraLazy() call - massive performance optimization!
const PRECOMPILED_LAZY_FORMATTERS = {
  reset: makeLazyFormatter(ANSI_CODES.RESET, ANSI_CODES.RESET),
  bold: makeLazyFormatter(ANSI_CODES.BOLD_OPEN, ANSI_CODES.BOLD_CLOSE),
  dim: makeLazyFormatter(ANSI_CODES.DIM_OPEN, ANSI_CODES.DIM_CLOSE),
  italic: makeLazyFormatter(ANSI_CODES.ITALIC_OPEN, ANSI_CODES.ITALIC_CLOSE),
  underline: makeLazyFormatter(ANSI_CODES.UNDERLINE_OPEN, ANSI_CODES.UNDERLINE_CLOSE),
  blink: makeLazyFormatter(ANSI_CODES.BLINK_OPEN, ANSI_CODES.BLINK_CLOSE),
  reverse: makeLazyFormatter(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),
  hidden: makeLazyFormatter(ANSI_CODES.HIDDEN_OPEN, ANSI_CODES.HIDDEN_CLOSE),
  strikethrough: makeLazyFormatter(ANSI_CODES.STRIKETHROUGH_OPEN, ANSI_CODES.STRIKETHROUGH_CLOSE),
  black: makeLazyFormatter(ANSI_CODES.BLACK, ANSI_CODES.FG_RESET),
  red: makeLazyFormatter(ANSI_CODES.RED, ANSI_CODES.FG_RESET),
  green: makeLazyFormatter(ANSI_CODES.GREEN, ANSI_CODES.FG_RESET),
  yellow: makeLazyFormatter(ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET),
  blue: makeLazyFormatter(ANSI_CODES.BLUE, ANSI_CODES.FG_RESET),
  magenta: makeLazyFormatter(ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET),
  cyan: makeLazyFormatter(ANSI_CODES.CYAN, ANSI_CODES.FG_RESET),
  white: makeLazyFormatter(ANSI_CODES.WHITE, ANSI_CODES.FG_RESET),
  gray: makeLazyFormatter(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
  grey: makeLazyFormatter(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
  brightBlack: makeLazyFormatter(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
  brightRed: makeLazyFormatter(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
  brightGreen: makeLazyFormatter(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
  brightYellow: makeLazyFormatter(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
  brightBlue: makeLazyFormatter(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
  brightMagenta: makeLazyFormatter(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
  brightCyan: makeLazyFormatter(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
  brightWhite: makeLazyFormatter(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
  bgBlack: makeLazyFormatter(ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET),
  bgRed: makeLazyFormatter(ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET),
  bgGreen: makeLazyFormatter(ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET),
  bgYellow: makeLazyFormatter(ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET),
  bgBlue: makeLazyFormatter(ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET),
  bgMagenta: makeLazyFormatter(ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET),
  bgCyan: makeLazyFormatter(ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET),
  bgWhite: makeLazyFormatter(ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET),
  bgBrightBlack: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
  bgBrightRed: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
  bgBrightGreen: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
  bgBrightYellow: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
  bgBlueBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET),
  bgBrightMagenta: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
  bgBrightCyan: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
  bgBrightWhite: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),

  // Bright color aliases
  redBright: makeLazyFormatter(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
  greenBright: makeLazyFormatter(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
  yellowBright: makeLazyFormatter(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
  blueBright: makeLazyFormatter(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
  magentaBright: makeLazyFormatter(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
  cyanBright: makeLazyFormatter(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
  whiteBright: makeLazyFormatter(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
  blackBright: makeLazyFormatter(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
  bgRedBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
  bgGreenBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
  bgYellowBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
  bgMagentaBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
  bgCyanBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
  bgWhiteBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),
  bgBlackBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),

  // Background gray/grey aliases
  bgGray: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
  bgGrey: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),

  // Style aliases
  inverse: makeLazyFormatter(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),
};

// Colors disabled: every style is this one function. It returns a plain string, exactly the
// enabled output without ANSI codes (previously a lazy object, which broke .length/.padEnd), and
// every chained style resolves back to it, so aurora.red.bold(x) is a single call.
function NOOP_FORMATTER(input) {
  return `${input}`;
}
{
  const noopProto = Object.create(Function.prototype);
  for (const name of new Set([...Object.keys(PRECOMPILED_LAZY_FORMATTERS), ...STYLE_NAMES])) {
    Object.defineProperty(noopProto, name, { value: NOOP_FORMATTER });
  }
  Object.setPrototypeOf(NOOP_FORMATTER, noopProto);
}

// ---- Compiled lines ----

// compile(fn) runs fn ONCE with placeholder arguments, cuts the result at the placeholders and
// returns a function that only joins the pre-built pieces with its arguments: every color call,
// close-code scan and constant concatenation inside fn is paid at compile time instead of per call.
//
// The result is exactly fn's result. Anything the pieces cannot reproduce goes through fn itself:
// arguments that are empty, contain an escape code or are not plain strings (or numbers, when fn
// places numbers unchanged). If fn does more than place its arguments (it measures, transforms,
// repeats work per call), compile() notices while probing and returns fn unchanged. The one thing
// probing cannot see is a branch on an argument's VALUE (`x === 'ERROR' ? red(x) : green(x)`):
// keep such decisions outside the compiled function.
//
// The placeholders are one-byte control characters on purpose: a placeholder outside Latin-1 would
// turn every piece cut from the probe output into a two-byte string, and with it every line built
// from them (twice the memory, and a much slower UTF-8 encode when the line is written).
const HOLE_MARKS = [i => `\x1ea${i}\x1f`, i => `\x1cbb${i}zz\x1d`, i => 918273645.25 + i];

function probeLine(fn, arity, mark) {
  const args = [];
  for (let i = 0; i < arity; i++) args.push(mark(i));
  let out;
  try {
    out = fn(...args);
  } catch {
    return null;
  }
  if (typeof out !== 'string') return null;
  const pieces = [];
  const order = [];
  let cursor = 0;
  for (;;) {
    let at = -1;
    let arg = -1;
    for (let i = 0; i < arity; i++) {
      const found = out.indexOf(`${args[i]}`, cursor);
      if (found !== -1 && (at === -1 || found < at)) {
        at = found;
        arg = i;
      }
    }
    if (at === -1) break;
    pieces.push(out.slice(cursor, at));
    order.push(arg);
    cursor = at + `${args[arg]}`.length;
  }
  pieces.push(out.slice(cursor));
  return { pieces, order };
}

const sameList = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const sameLine = (a, b) => b !== null && sameList(a.pieces, b.pieces) && sameList(a.order, b.order);

const isPlainText = x => typeof x === 'string' && x.length !== 0 && x.indexOf('\x1b') === -1;
const isPlainValue = x =>
  typeof x === 'string' ? x.length !== 0 && x.indexOf('\x1b') === -1 : typeof x === 'number';

export function compile(fn, arity = fn.length) {
  if (typeof fn !== 'function') throw new TypeError('compile() expects a function');
  if (!(arity >= 1 && arity <= 16)) return fn;
  const line = probeLine(fn, arity, HOLE_MARKS[0]);
  // Two different placeholder sets must give the same pieces, and every argument must be placed
  if (line === null || !sameLine(line, probeLine(fn, arity, HOLE_MARKS[1]))) return fn;
  const { pieces, order } = line;
  for (let i = 0; i < arity; i++) if (!order.includes(i)) return fn;
  const ok = sameLine(line, probeLine(fn, arity, HOLE_MARKS[2])) ? isPlainValue : isPlainText;

  // Hand-unrolled for the common shape (each argument placed once, in order): no loop, no array
  if (order.length === arity && order.every((arg, i) => arg === i)) {
    const [p0, p1, p2, p3, p4] = pieces;
    if (arity === 1) return a => (ok(a) ? p0 + a + p1 : fn(a));
    if (arity === 2) return (a, b) => (ok(a) && ok(b) ? p0 + a + p1 + b + p2 : fn(a, b));
    if (arity === 3) {
      return (a, b, c) => (ok(a) && ok(b) && ok(c) ? p0 + a + p1 + b + p2 + c + p3 : fn(a, b, c));
    }
    if (arity === 4) {
      return (a, b, c, d) =>
        ok(a) && ok(b) && ok(c) && ok(d) ? p0 + a + p1 + b + p2 + c + p3 + d + p4 : fn(a, b, c, d);
    }
  }
  const holes = order.length;
  return (...args) => {
    for (let i = 0; i < arity; i++) if (!ok(args[i])) return fn(...args);
    let out = pieces[0];
    for (let i = 0; i < holes; i++) out += args[order[i]] + pieces[i + 1];
    return out;
  };
}

const DYNAMIC_COLOR_FACTORIES = [
  'hex',
  'bgHex',
  'rgb',
  'bgRgb',
  'hsl',
  'bgHsl',
  'hsv',
  'bgHsv',
  'hwb',
  'bgHwb',
  'ansi256',
  'bgAnsi256',
  'ansi',
  'bgAnsi',
];
const MAX_CACHED_COLORS = 1024;

// Repeated aurora.hex('#FF5733') calls return the same formatter instead of re-parsing the color.
// The output depends only on the arguments: the color level is fixed when the instance is created.
function memoizeColorFactory(factory) {
  const cache = new Map();
  return (a, b, c) => {
    const key = b === undefined ? `${a}` : `${a},${b},${c}`;
    let formatter = cache.get(key);
    if (formatter === undefined) {
      formatter = factory(a, b, c);
      if (cache.size < MAX_CACHED_COLORS) cache.set(key, formatter);
    }
    return formatter;
  };
}

export function createAnsiAuroraLazy(arg = isColorSupported) {
  // Back-compat: accept boolean to force enable/disable, or options object
  const options = typeof arg === 'object' && arg !== null ? arg : {};
  const forceEnabled = typeof arg === 'boolean' ? arg : undefined;

  // Determine level using the same precedence as createAurora
  // 1) If explicitly disabled (forceEnabled === false) => 0
  // 2) If options.level is a number => use it
  // 3) If options.stream provided => detect from stream
  // 4) Else => detect from process
  let level;
  if (forceEnabled === false) {
    level = 0;
  } else if (typeof options.level === 'number') {
    level = options.level | 0;
  } else if (options.stream) {
    level = detectColorLevelForStream(options.stream);
  } else {
    level = detectColorLevel();
  }

  const isEnabled = level > 0;
  const supportsColor = isEnabled
    ? { level, hasBasic: level >= 1, has256: level >= 2, has16m: level >= 3 }
    : false;

  if (!isEnabled) {
    const noopLazy = NOOP_FORMATTER;

    const noopInstance = {
      isColorSupported: isEnabled,
      level: level,
      supportsColor: supportsColor,

      Instance: Instance,
      constructor: Instance,

      reset: noopLazy,
      bold: noopLazy,
      dim: noopLazy,
      italic: noopLazy,
      underline: noopLazy,
      blink: noopLazy,
      reverse: noopLazy,
      hidden: noopLazy,
      strikethrough: noopLazy,
      black: noopLazy,
      red: noopLazy,
      green: noopLazy,
      yellow: noopLazy,
      blue: noopLazy,
      magenta: noopLazy,
      cyan: noopLazy,
      white: noopLazy,
      brightBlack: noopLazy,
      brightRed: noopLazy,
      brightGreen: noopLazy,
      brightYellow: noopLazy,
      brightBlue: noopLazy,
      brightMagenta: noopLazy,
      brightCyan: noopLazy,
      brightWhite: noopLazy,
      bgBlack: noopLazy,
      bgRed: noopLazy,
      bgGreen: noopLazy,
      bgYellow: noopLazy,
      bgBlue: noopLazy,
      bgMagenta: noopLazy,
      bgCyan: noopLazy,
      bgWhite: noopLazy,
      bgBrightBlack: noopLazy,
      bgBrightRed: noopLazy,
      bgBrightGreen: noopLazy,
      bgBrightYellow: noopLazy,
      bgBlueBright: noopLazy,
      bgBrightMagenta: noopLazy,
      bgBrightCyan: noopLazy,
      bgBrightWhite: noopLazy,

      // Bright color aliases
      redBright: noopLazy,
      greenBright: noopLazy,
      yellowBright: noopLazy,
      blueBright: noopLazy,
      magentaBright: noopLazy,
      cyanBright: noopLazy,
      whiteBright: noopLazy,
      blackBright: noopLazy,
      bgRedBright: noopLazy,
      bgGreenBright: noopLazy,
      bgYellowBright: noopLazy,
      bgMagentaBright: noopLazy,
      bgCyanBright: noopLazy,
      bgWhiteBright: noopLazy,
      bgBlackBright: noopLazy,

      // Background gray/grey aliases
      bgGray: noopLazy,
      bgGrey: noopLazy,

      // Style aliases
      inverse: noopLazy,

      hex: () => str => str || '',
      bgHex: () => str => str || '',
      rgb: () => str => str || '',
      bgRgb: () => str => str || '',
      hsl: () => str => str || '',
      bgHsl: () => str => str || '',
      hsv: () => str => str || '',
      bgHsv: () => str => str || '',
      hwb: () => str => str || '',
      bgHwb: () => str => str || '',
      ansi256: () => str => str || '',
      bgAnsi256: () => str => str || '',
      ansi: () => str => str || '',
      bgAnsi: () => str => str || '',

      // Utility methods
      stripColor,
      replaceClose,
      getSupportsColor,
      compile,
    };

    // The hand-written list above misses some styles (e.g. gray/grey): fill from the enabled set
    for (const name of Object.keys(PRECOMPILED_LAZY_FORMATTERS)) {
      if (!(name in noopInstance)) noopInstance[name] = NOOP_FORMATTER;
    }
    return Object.freeze(noopInstance);
  }

  const instance = {
    isColorSupported: isEnabled,
    level: level,
    supportsColor: supportsColor,

    Instance: Instance,
    constructor: Instance,

    // Use pre-compiled formatters instead of creating 80+ functions every time!
    ...PRECOMPILED_LAZY_FORMATTERS,

    // PICOCOLORS-STYLE Advanced color functions (minimal overhead, direct string generation)
    hex: color => {
      // Parse hex color directly
      const hex = color.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);

      // Fast level-aware ANSI generation
      let open;
      if (level === 1) {
        // Map to nearest basic/bright color for level 1
        // Pure red -> bright red, pure green -> bright green, etc.
        if (r === 255 && g === 0 && b === 0)
          open = '\x1b[91m'; // bright red
        else if (r === 0 && g === 255 && b === 0)
          open = '\x1b[92m'; // bright green
        else if (r === 0 && g === 0 && b === 255)
          open = '\x1b[94m'; // bright blue
        else if (r === 255 && g === 255 && b === 0)
          open = '\x1b[93m'; // bright yellow
        else if (r === 255 && g === 0 && b === 255)
          open = '\x1b[95m'; // bright magenta
        else if (r === 0 && g === 255 && b === 255)
          open = '\x1b[96m'; // bright cyan
        else if (r === 255 && g === 255 && b === 255)
          open = '\x1b[97m'; // bright white
        else if (r === 0 && g === 0 && b === 0)
          open = '\x1b[30m'; // black
        else {
          // For other colors, map to nearest basic color based on dominant channel
          const max = Math.max(r, g, b);
          const bright = max > 127;
          if (r === max)
            open = bright ? '\x1b[91m' : '\x1b[31m'; // red/bright red
          else if (g === max)
            open = bright ? '\x1b[92m' : '\x1b[32m'; // green/bright green
          else open = bright ? '\x1b[94m' : '\x1b[34m'; // blue/bright blue
        }
      } else {
        // Level 2+ uses truecolor
        open = `\x1b[38;2;${r};${g};${b}m`;
      }

      return str => (str ? open + str + '\x1b[39m' : '');
    },
    bgHex: color => {
      const hex = color.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return str => (str ? open + str + '\x1b[49m' : '');
    },
    rgb: (r, g, b) => {
      r = r | 0;
      g = g | 0;
      b = b | 0;

      // Fast level-aware ANSI generation
      let open;
      if (level === 1) {
        // Map to nearest basic/bright color for level 1
        if (r === 255 && g === 0 && b === 0)
          open = '\x1b[91m'; // bright red
        else if (r === 0 && g === 255 && b === 0)
          open = '\x1b[92m'; // bright green
        else if (r === 0 && g === 0 && b === 255)
          open = '\x1b[94m'; // bright blue
        else {
          const max = Math.max(r, g, b);
          const bright = max > 127;
          if (r === max) open = bright ? '\x1b[91m' : '\x1b[31m';
          else if (g === max) open = bright ? '\x1b[92m' : '\x1b[32m';
          else open = bright ? '\x1b[94m' : '\x1b[34m';
        }
      } else {
        // Level 2+ uses truecolor
        open = `\x1b[38;2;${r};${g};${b}m`;
      }

      return str => (str ? open + str + '\x1b[39m' : '');
    },
    bgRgb: (r, g, b) => {
      const open = `\x1b[48;2;${r | 0};${g | 0};${b | 0}m`;
      return str => (str ? open + str + '\x1b[49m' : '');
    },
    hsl: (h, s, l) => {
      // Fast HSL to RGB conversion + direct string generation
      h = h % 360;
      s = s / 100;
      l = l / 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = l - c / 2;
      let r, g, b;
      if (h < 60) {
        r = c;
        g = x;
        b = 0;
      } else if (h < 120) {
        r = x;
        g = c;
        b = 0;
      } else if (h < 180) {
        r = 0;
        g = c;
        b = x;
      } else if (h < 240) {
        r = 0;
        g = x;
        b = c;
      } else if (h < 300) {
        r = x;
        g = 0;
        b = c;
      } else {
        r = c;
        g = 0;
        b = x;
      }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[38;2;${r};${g};${b}m`;
      return str => (str ? open + str + '\x1b[39m' : '');
    },
    bgHsl: (h, s, l) => {
      h = h % 360;
      s = s / 100;
      l = l / 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = l - c / 2;
      let r, g, b;
      if (h < 60) {
        r = c;
        g = x;
        b = 0;
      } else if (h < 120) {
        r = x;
        g = c;
        b = 0;
      } else if (h < 180) {
        r = 0;
        g = c;
        b = x;
      } else if (h < 240) {
        r = 0;
        g = x;
        b = c;
      } else if (h < 300) {
        r = x;
        g = 0;
        b = c;
      } else {
        r = c;
        g = 0;
        b = x;
      }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return str => (str ? open + str + '\x1b[49m' : '');
    },
    hsv: (h, s, v) => {
      // Fast HSV to RGB conversion + direct string generation
      h = h % 360;
      s = s / 100;
      v = v / 100;
      const c = v * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = v - c;
      let r, g, b;
      if (h < 60) {
        r = c;
        g = x;
        b = 0;
      } else if (h < 120) {
        r = x;
        g = c;
        b = 0;
      } else if (h < 180) {
        r = 0;
        g = c;
        b = x;
      } else if (h < 240) {
        r = 0;
        g = x;
        b = c;
      } else if (h < 300) {
        r = x;
        g = 0;
        b = c;
      } else {
        r = c;
        g = 0;
        b = x;
      }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[38;2;${r};${g};${b}m`;
      return str => (str ? open + str + '\x1b[39m' : '');
    },
    bgHsv: (h, s, v) => {
      h = h % 360;
      s = s / 100;
      v = v / 100;
      const c = v * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = v - c;
      let r, g, b;
      if (h < 60) {
        r = c;
        g = x;
        b = 0;
      } else if (h < 120) {
        r = x;
        g = c;
        b = 0;
      } else if (h < 180) {
        r = 0;
        g = c;
        b = x;
      } else if (h < 240) {
        r = 0;
        g = x;
        b = c;
      } else if (h < 300) {
        r = x;
        g = 0;
        b = c;
      } else {
        r = c;
        g = 0;
        b = x;
      }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return str => (str ? open + str + '\x1b[49m' : '');
    },
    hwb: (h, w, bl) => {
      // Fast HWB to RGB conversion + direct string generation
      h = h % 360;
      w = w / 100;
      bl = bl / 100;
      let r, g, b;
      if (w + bl >= 1) {
        const gray = Math.round((w / (w + bl)) * 255);
        r = g = b = gray;
      } else {
        const c = (1 - bl) * (1 - w);
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = w;
        if (h < 60) {
          r = c;
          g = x;
          b = 0;
        } else if (h < 120) {
          r = x;
          g = c;
          b = 0;
        } else if (h < 180) {
          r = 0;
          g = c;
          b = x;
        } else if (h < 240) {
          r = 0;
          g = x;
          b = c;
        } else if (h < 300) {
          r = x;
          g = 0;
          b = c;
        } else {
          r = c;
          g = 0;
          b = x;
        }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
      }
      const open = `\x1b[38;2;${r};${g};${b}m`;
      return str => (str ? open + str + '\x1b[39m' : '');
    },
    bgHwb: (h, w, bl) => {
      h = h % 360;
      w = w / 100;
      bl = bl / 100;
      let r, g, b;
      if (w + bl >= 1) {
        const gray = Math.round((w / (w + bl)) * 255);
        r = g = b = gray;
      } else {
        const c = (1 - bl) * (1 - w);
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = w;
        if (h < 60) {
          r = c;
          g = x;
          b = 0;
        } else if (h < 120) {
          r = x;
          g = c;
          b = 0;
        } else if (h < 180) {
          r = 0;
          g = c;
          b = x;
        } else if (h < 240) {
          r = 0;
          g = x;
          b = c;
        } else if (h < 300) {
          r = x;
          g = 0;
          b = c;
        } else {
          r = c;
          g = 0;
          b = x;
        }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
      }
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return str => (str ? open + str + '\x1b[49m' : '');
    },
    ansi256: code => {
      // Direct 256-color ANSI generation - simple function
      const open = `\x1b[38;5;${code | 0}m`;
      return str => (str ? open + str + '\x1b[39m' : '');
    },
    bgAnsi256: code => {
      const open = `\x1b[48;5;${code | 0}m`;
      return str => (str ? open + str + '\x1b[49m' : '');
    },
    ansi: code => {
      // Direct ANSI color code generation - simple function
      const open = `\x1b[${30 + (code | 0)}m`;
      return str => (str ? open + str + '\x1b[39m' : '');
    },
    bgAnsi: code => {
      const open = `\x1b[${40 + (code | 0)}m`;
      return str => (str ? open + str + '\x1b[49m' : '');
    },

    // Utility methods
    stripColor,
    replaceClose,
    getSupportsColor,
    compile,
  };

  for (const name of DYNAMIC_COLOR_FACTORIES) {
    instance[name] = memoizeColorFactory(instance[name]);
  }

  return Object.freeze(instance);
}

// ---- Standalone dynamic color helpers ----

export const hex = CHAIN_PROTO.hex.bind({ _aaStyles: [] });
export const bgHex = CHAIN_PROTO.bgHex.bind({ _aaStyles: [] });
export const ansi256 = CHAIN_PROTO.ansi256.bind({ _aaStyles: [] });
export const bgAnsi256 = CHAIN_PROTO.bgAnsi256.bind({ _aaStyles: [] });

// Export dynamic color helpers
export const rgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'rgb')?.get?.call({
  _aaStyles: [],
});
export const bgRgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgRgb')?.get?.call({
  _aaStyles: [],
});
export const hsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsl')?.get?.call({
  _aaStyles: [],
});
export const bgHsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsl')?.get?.call({
  _aaStyles: [],
});
export const hsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsv')?.get?.call({
  _aaStyles: [],
});
export const bgHsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsv')?.get?.call({
  _aaStyles: [],
});
export const hwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hwb')?.get?.call({
  _aaStyles: [],
});
export const bgHwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHwb')?.get?.call({
  _aaStyles: [],
});
export const ansi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'ansi')?.get?.call({
  _aaStyles: [],
});
export const bgAnsi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgAnsi')?.get?.call({
  _aaStyles: [],
});

// ---- Default instances ----

// Stream-aware singletons
export const auroraStdout = createAnsiAuroraLazy({
  stream: p.stdout,
});

export const auroraStderr = createAnsiAuroraLazy({
  stream: p.stderr,
});

// Alias for common usage: stdout
export const aurora = auroraStdout;

// Default export is the stdout-configured lazy instance
export default auroraStdout;
