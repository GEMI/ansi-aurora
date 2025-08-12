const p = typeof process !== "undefined" ? process : {};
const argv = p.argv || [];
const env = p.env || {};

const isColorSupported =
  !(!!env.NO_COLOR || argv.includes("--no-color")) &&
  (!!env.FORCE_COLOR ||
    argv.includes("--color") ||
    p.platform === "win32" ||
    ((p.stdout || {}).isTTY && env.TERM !== "dumb") ||
    !!env.CI);

// Ultra-optimized replacement algorithm with minimal JS-level scanning
const replaceClose = (str, close, replace, firstIndex) => {
  // Fast path: no replacements needed
  if (firstIndex === -1) return str;

  const closeLen = close.length;

  // Replace the first occurrence, then handle the tail in one C++-optimized pass
  const before = str.slice(0, firstIndex);
  let after = str.slice(firstIndex + closeLen);

  // Single replacement fast-path (no other occurrences in the tail)
  if (after.indexOf(close) === -1) {
    return before + replace + after;
  }

  // Many occurrences: split/join on the tail is very fast in V8
  after = after.split(close).join(replace);
  return before + replace + after;
};

// Optimized formatter with string coercion improvements
function formatter(input, open, close, replace = open) {
  // Faster string coercion that avoids prototype chain lookups
  const str = input + '';

  // Preserve behavior: empty string should produce empty output
  if (str.length === 0) return '';

  // Find first occurrence of the close sequence after the open length
  const index = str.indexOf(close, open.length);

  if (index === -1) {
    return open + str + close;
  }

  return open + replaceClose(str, close, replace, index) + close;
}

// Highly optimized noop with minimal branching
const noop = (input) => input ?? '';

// Pre-computed ANSI codes as constants for better V8 optimization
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

// Create formatters using pre-defined constants for better optimization
const createFormatter = (open, close, replace) => 
  (input) => formatter(input, open, close, replace);

// ===================== COLOR LEVEL SUPPORT (0/1/2/3) =====================
// 0: none, 1: basic (16), 2: 256, 3: truecolor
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
  if (((p.stdout || {}).isTTY)) return 1;
  return 0;
}

const DEFAULT_COLOR_LEVEL = detectColorLevel();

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

const sq = (x) => x * x;
function distanceRGB(a, b) { return sq(a[0]-b[0]) + sq(a[1]-b[1]) + sq(a[2]-b[2]); }

function rgbToAnsi256(r, g, b) {
  const gray = Math.round((((r + g + b) / 3) - 8) / 10);
  if (gray >= 0 && gray <= 23) return 232 + gray;
  const to6 = (v) => Math.round((v / 255) * 5);
  const ri = to6(r), gi = to6(g), bi = to6(b);
  return 16 + (36 * ri) + (6 * gi) + bi;
}

const BASIC_FG = [
  [ANSI_CODES.BLACK, ANSI_CODES.FG_RESET, [0,0,0]],
  [ANSI_CODES.RED, ANSI_CODES.FG_RESET, [205,0,0]],
  [ANSI_CODES.GREEN, ANSI_CODES.FG_RESET, [0,205,0]],
  [ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET, [205,205,0]],
  [ANSI_CODES.BLUE, ANSI_CODES.FG_RESET, [0,0,238]],
  [ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET, [205,0,205]],
  [ANSI_CODES.CYAN, ANSI_CODES.FG_RESET, [0,205,205]],
  [ANSI_CODES.WHITE, ANSI_CODES.FG_RESET, [229,229,229]],
  [ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET, [127,127,127]],
  [ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET, [255,0,0]],
  [ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET, [0,255,0]],
  [ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET, [255,255,0]],
  [ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET, [92,92,255]],
  [ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET, [255,0,255]],
  [ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET, [0,255,255]],
  [ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET, [255,255,255]],
];
const BASIC_BG = [
  [ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET, [0,0,0]],
  [ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET, [205,0,0]],
  [ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET, [0,205,0]],
  [ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET, [205,205,0]],
  [ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET, [0,0,238]],
  [ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET, [205,0,205]],
  [ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET, [0,205,205]],
  [ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET, [229,229,229]],
  [ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET, [127,127,127]],
  [ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET, [255,0,0]],
  [ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET, [0,255,0]],
  [ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET, [255,255,0]],
  [ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET, [92,92,255]],
  [ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET, [255,0,255]],
  [ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET, [0,255,255]],
  [ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET, [255,255,255]],
];

function nearestBasicMeta(isBg, r, g, b) {
  const list = isBg ? BASIC_BG : BASIC_FG;
  let best = 0; let bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const d = distanceRGB([r,g,b], list[i][2]);
    if (d < bestD) { bestD = d; best = i; }
  }
  const [open, close] = list[best];
  return { open, close, replace: open };
}

function metaFromRgb(isBg, r, g, b, level) {
  if (level <= 0) return { open: '', close: '', replace: '' };
  if (level === 1) {
    return nearestBasicMeta(isBg, r, g, b);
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

function metaFromAnsi256(isBg, n, level) {
  if (level <= 0) return { open: '', close: '', replace: '' };
  if (level >= 2) {
    const open = isBg ? `\x1b[48;5;${n}m` : `\x1b[38;5;${n}m`;
    const close = isBg ? ANSI_CODES.BG_RESET : ANSI_CODES.FG_RESET;
    return { open, close, replace: open };
  }
  let r=0,g=0,b=0;
  if (n >= 232) {
    const c = 8 + (n-232)*10; r=g=b=c;
  } else if (n >= 16) {
    const i = n - 16;
    const ri = Math.floor(i / 36) % 6;
    const gi = Math.floor(i / 6) % 6;
    const bi = i % 6;
    const to255 = (v) => v === 0 ? 0 : Math.round((v * 255) / 5);
    r = to255(ri); g = to255(gi); b = to255(bi);
  } else {
    const palette = isBg ? BASIC_BG : BASIC_FG;
    const [open, close] = palette[n % palette.length];
    return { open, close, replace: open };
  }
  return nearestBasicMeta(isBg, r, g, b);
}

const DYNAMIC_CACHE = new Map();
const cacheKey = (kind, val, isBg, level, base) => `${kind}:${isBg?1:0}:${level}:${val}|${base.join(',')}`;

// Fast ANSI escape matcher (CSI, OSC, etc.) used for stripColor
// Covers common SGR/CSI sequences like \x1B[31m and resets, without heavy backtracking
const ANSI_PATTERN = /\x1B\[[0-?]*[ -\/]*[@-~]/g;

// Public: strip ANSI escape sequences from a string
export function stripColor(input) {
  const s = (input ?? '') + '';
  if (s.length === 0) return '';
  return s.replace(ANSI_PATTERN, '');
}

// Public: supportsColor helpers (chalk-like)
export function getSupportsColor() {
  const level = detectColorLevel();
  return level > 0
    ? { level, hasBasic: level >= 1, has256: level >= 2, has16m: level >= 3 }
    : { level: 0, hasBasic: false, has256: false, has16m: false };
}

export const supportsColor = getSupportsColor();

// Chainable fluent API (getter-based), minimal overhead
const STYLE_META = {
  // Modifiers
  reset:           { open: ANSI_CODES.RESET,           close: ANSI_CODES.RESET,           replace: ANSI_CODES.RESET },
  bold:            { open: ANSI_CODES.BOLD_OPEN,       close: ANSI_CODES.BOLD_CLOSE,      replace: ANSI_CODES.BOLD_REPLACE },
  dim:             { open: ANSI_CODES.DIM_OPEN,        close: ANSI_CODES.DIM_CLOSE,       replace: ANSI_CODES.DIM_REPLACE },
  italic:          { open: ANSI_CODES.ITALIC_OPEN,     close: ANSI_CODES.ITALIC_CLOSE,    replace: ANSI_CODES.ITALIC_OPEN },
  underline:       { open: ANSI_CODES.UNDERLINE_OPEN,  close: ANSI_CODES.UNDERLINE_CLOSE, replace: ANSI_CODES.UNDERLINE_OPEN },
  blink:           { open: ANSI_CODES.BLINK_OPEN,      close: ANSI_CODES.BLINK_CLOSE,     replace: ANSI_CODES.BLINK_OPEN },
  reverse:         { open: ANSI_CODES.REVERSE_OPEN,    close: ANSI_CODES.REVERSE_CLOSE,   replace: ANSI_CODES.REVERSE_OPEN },
  hidden:          { open: ANSI_CODES.HIDDEN_OPEN,     close: ANSI_CODES.HIDDEN_CLOSE,    replace: ANSI_CODES.HIDDEN_OPEN },
  strikethrough:   { open: ANSI_CODES.STRIKETHROUGH_OPEN, close: ANSI_CODES.STRIKETHROUGH_CLOSE, replace: ANSI_CODES.STRIKETHROUGH_OPEN },
  // Foreground colors
  black:           { open: ANSI_CODES.BLACK,           close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BLACK },
  red:             { open: ANSI_CODES.RED,             close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.RED },
  green:           { open: ANSI_CODES.GREEN,           close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.GREEN },
  yellow:          { open: ANSI_CODES.YELLOW,          close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.YELLOW },
  blue:            { open: ANSI_CODES.BLUE,            close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BLUE },
  magenta:         { open: ANSI_CODES.MAGENTA,         close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.MAGENTA },
  cyan:            { open: ANSI_CODES.CYAN,            close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.CYAN },
  white:           { open: ANSI_CODES.WHITE,           close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.WHITE },
  // Aliases for bright black
  gray:            { open: ANSI_CODES.BRIGHT_BLACK,    close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_BLACK },
  grey:            { open: ANSI_CODES.BRIGHT_BLACK,    close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_BLACK },
  brightBlack:     { open: ANSI_CODES.BRIGHT_BLACK,    close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_BLACK },
  brightRed:       { open: ANSI_CODES.BRIGHT_RED,      close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_RED },
  brightGreen:     { open: ANSI_CODES.BRIGHT_GREEN,    close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_GREEN },
  brightYellow:    { open: ANSI_CODES.BRIGHT_YELLOW,   close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_YELLOW },
  brightBlue:      { open: ANSI_CODES.BRIGHT_BLUE,     close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_BLUE },
  brightMagenta:   { open: ANSI_CODES.BRIGHT_MAGENTA,  close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_MAGENTA },
  brightCyan:      { open: ANSI_CODES.BRIGHT_CYAN,     close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_CYAN },
  brightWhite:     { open: ANSI_CODES.BRIGHT_WHITE,    close: ANSI_CODES.FG_RESET,        replace: ANSI_CODES.BRIGHT_WHITE },
  // Background colors
  bgBlack:         { open: ANSI_CODES.BG_BLACK,        close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BLACK },
  bgRed:           { open: ANSI_CODES.BG_RED,          close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_RED },
  bgGreen:         { open: ANSI_CODES.BG_GREEN,        close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_GREEN },
  bgYellow:        { open: ANSI_CODES.BG_YELLOW,       close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_YELLOW },
  bgBlue:          { open: ANSI_CODES.BG_BLUE,         close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BLUE },
  bgMagenta:       { open: ANSI_CODES.BG_MAGENTA,      close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_MAGENTA },
  bgCyan:          { open: ANSI_CODES.BG_CYAN,         close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_CYAN },
  bgWhite:         { open: ANSI_CODES.BG_WHITE,        close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_WHITE },
  // Bright background colors
  bgBrightBlack:   { open: ANSI_CODES.BG_BRIGHT_BLACK, close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BRIGHT_BLACK },
  bgBrightRed:     { open: ANSI_CODES.BG_BRIGHT_RED,   close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BRIGHT_RED },
  bgBrightGreen:   { open: ANSI_CODES.BG_BRIGHT_GREEN, close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BRIGHT_GREEN },
  bgBrightYellow:  { open: ANSI_CODES.BG_BRIGHT_YELLOW,close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BRIGHT_YELLOW },
  bgBlueBright:    { open: ANSI_CODES.BG_BRIGHT_BLUE,  close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BRIGHT_BLUE },
  bgBrightMagenta: { open: ANSI_CODES.BG_BRIGHT_MAGENTA, close: ANSI_CODES.BG_RESET,      replace: ANSI_CODES.BG_BRIGHT_MAGENTA },
  bgBrightCyan:    { open: ANSI_CODES.BG_BRIGHT_CYAN,  close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BRIGHT_CYAN },
  bgBrightWhite:   { open: ANSI_CODES.BG_BRIGHT_WHITE, close: ANSI_CODES.BG_RESET,        replace: ANSI_CODES.BG_BRIGHT_WHITE },
};

const CHAIN_PROTO = {};

function makeChainFrom(styleKeys, perLineReopen = false) {
  const metas = styleKeys.map((k) => typeof k === 'string' ? STYLE_META[k] : k);
  const openCombined = metas.map((m) => m.open).join('');
  const closeCombined = metas.slice().reverse().map((m) => m.close).join('');
  const replacers = metas.map((m) => [m.close, m.replace || m.open]);

  function chainFormatter(input) {
    // Varargs join for chalk-compat: join with space when multiple args
    if (arguments.length > 1) {
      let combined = '';
      for (let i = 0; i < arguments.length; i++) {
        if (i) combined += ' ';
        combined += (arguments[i] ?? '') + '';
      }
      input = combined;
    }
    const strInput = input + '';
    if (strInput.length === 0) return '';
    let body = strInput;
    // Preserve outer styles across inner resets for all involved groups
    for (let i = 0; i < replacers.length; i++) {
      const [close, repl] = replacers[i];
      const first = body.indexOf(close);
      if (first !== -1) body = replaceClose(body, close, repl, first);
    }
    if (perLineReopen) {
      body = body.replace(/\r?\n/g, closeCombined + '$&' + openCombined);
    }
    return openCombined + body + closeCombined;
  }

  Object.defineProperty(chainFormatter, '_aaStyles', { value: styleKeys, enumerable: false });
  Object.defineProperty(chainFormatter, '_aaPerLineReopen', { value: perLineReopen, enumerable: false });
  return Object.setPrototypeOf(chainFormatter, CHAIN_PROTO);
}

for (const key of Object.keys(STYLE_META)) {
  Object.defineProperty(CHAIN_PROTO, key, {
    enumerable: false,
    configurable: false,
    get: function () {
      const base = this && this._aaStyles ? this._aaStyles : [];
      const perLine = !!(this && this._aaPerLineReopen);
      return makeChainFrom(base.concat(key), perLine);
    },
  });
}

// Expose dynamic color methods via chain prototype
Object.defineProperties(CHAIN_PROTO, {
  hex: {
    enumerable: false,
    get() {
      const self = this;
      return function hexFn(color) {
        const base = (self && self._aaStyles) ? self._aaStyles : [];
        const rgb = parseHexColor(color) || [255,255,255];
        const level = (self && typeof self._aaLevel === 'number') ? self._aaLevel : detectColorLevel();
        const meta = metaFromRgb(false, rgb[0], rgb[1], rgb[2], level);
        const key = cacheKey('hex', `${rgb[0]},${rgb[1]},${rgb[2]}`, false, level, base);
        const cached = DYNAMIC_CACHE.get(key);
        if (cached) return cached;
        const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
        DYNAMIC_CACHE.set(key, fn);
        return fn;
      };
    }
  },
  bgHex: {
    enumerable: false,
    get() {
      const self = this;
      return function bgHexFn(color) {
        const base = (self && self._aaStyles) ? self._aaStyles : [];
        const rgb = parseHexColor(color) || [255,255,255];
        const level = (self && typeof self._aaLevel === 'number') ? self._aaLevel : detectColorLevel();
        const meta = metaFromRgb(true, rgb[0], rgb[1], rgb[2], level);
        const key = cacheKey('bgHex', `${rgb[0]},${rgb[1]},${rgb[2]}`, true, level, base);
        const cached = DYNAMIC_CACHE.get(key);
        if (cached) return cached;
        const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
        DYNAMIC_CACHE.set(key, fn);
        return fn;
      };
    }
  },
  ansi256: {
    enumerable: false,
    get() {
      const self = this;
      return function ansi256Fn(n) {
        const base = (self && self._aaStyles) ? self._aaStyles : [];
        const level = (self && typeof self._aaLevel === 'number') ? self._aaLevel : detectColorLevel();
        const meta = metaFromAnsi256(false, n|0, level);
        const key = cacheKey('ansi256', n|0, false, level, base);
        const cached = DYNAMIC_CACHE.get(key);
        if (cached) return cached;
        const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
        DYNAMIC_CACHE.set(key, fn);
        return fn;
      };
    }
  },
  bgAnsi256: {
    enumerable: false,
    get() {
      const self = this;
      return function bgAnsi256Fn(n) {
        const base = (self && self._aaStyles) ? self._aaStyles : [];
        const level = (self && typeof self._aaLevel === 'number') ? self._aaLevel : detectColorLevel();
        const meta = metaFromAnsi256(true, n|0, level);
        const key = cacheKey('bgAnsi256', n|0, true, level, base);
        const cached = DYNAMIC_CACHE.get(key);
        if (cached) return cached;
        const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
        DYNAMIC_CACHE.set(key, fn);
        return fn;
      };
    }
  }
});

// Additional dynamic color builders and simple color space conversions
function clamp01(x){ return x < 0 ? 0 : x > 1 ? 1 : x; }
function hslToRgb(h, s, l){
  h = ((h % 360) + 360) % 360; s = clamp01(s/100); l = clamp01(l/100);
  const c = (1 - Math.abs(2*l - 1)) * s; const hp = h/60; const x = c * (1 - Math.abs((hp % 2) - 1));
  let r=0,g=0,b=0;
  if (hp < 1){ r=c; g=x; } else if (hp < 2){ r=x; g=c; } else if (hp < 3){ g=c; b=x; } else if (hp < 4){ g=x; b=c; } else if (hp < 5){ r=x; b=c; } else { r=c; b=x; }
  const m = l - c/2; return [Math.round((r+m)*255), Math.round((g+m)*255), Math.round((b+m)*255)];
}
function hsvToRgb(h, s, v){ h=((h%360)+360)%360; s=clamp01(s/100); v=clamp01(v/100);
  const c=v*s; const hp=h/60; const x=c*(1-Math.abs((hp%2)-1)); let r=0,g=0,b=0;
  if (hp<1){ r=c; g=x; } else if (hp<2){ r=x; g=c; } else if (hp<3){ g=c; b=x; } else if (hp<4){ g=x; b=c; } else if (hp<5){ r=x; b=c; } else { r=c; b=x; }
  const m=v-c; return [Math.round((r+m)*255), Math.round((g+m)*255), Math.round((b+m)*255)];
}
function hwbToRgb(h, w, bl){ h=((h%360)+360)%360; w=clamp01(w/100); bl=clamp01(bl/100);
  const [ri,gi,bi]=hsvToRgb(h,100,100).map(x=>x/255); const inv=w+bl; const f=inv>1? (1/inv) : 1; const r=(ri*(1-w-bl)+w)*255*f; const g=(gi*(1-w-bl)+w)*255*f; const b=(bi*(1-w-bl)+w)*255*f; return [Math.round(r),Math.round(g),Math.round(b)];
}

function installDynamicBuilder(name, toRgb, isBg){
  Object.defineProperty(CHAIN_PROTO, name, {
    enumerable: false,
    get(){
      const self=this;
      return function dyn(...params){
        const base = (self && self._aaStyles) ? self._aaStyles : [];
        const [r,g,b] = toRgb(...params);
        const level = (self && typeof self._aaLevel === 'number') ? self._aaLevel : detectColorLevel();
        const meta = metaFromRgb(!!isBg, r, g, b, level);
        const key = cacheKey(name, `${r},${g},${b}`, !!isBg, level, base);
        const cached = DYNAMIC_CACHE.get(key); if (cached) return cached;
        const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
        DYNAMIC_CACHE.set(key, fn); return fn;
      };
    }
  });
}

installDynamicBuilder('rgb', (r,g,b)=>[r|0,g|0,b|0], false);
installDynamicBuilder('bgRgb', (r,g,b)=>[r|0,g|0,b|0], true);
installDynamicBuilder('hsl', (h,s,l)=>hslToRgb(h,s,l), false);
installDynamicBuilder('bgHsl', (h,s,l)=>hslToRgb(h,s,l), true);
installDynamicBuilder('hsv', (h,s,v)=>hsvToRgb(h,s,v), false);
installDynamicBuilder('bgHsv', (h,s,v)=>hsvToRgb(h,s,v), true);
installDynamicBuilder('hwb', (h,w,b)=>hwbToRgb(h,w,b), false);
installDynamicBuilder('bgHwb', (h,w,b)=>hwbToRgb(h,w,b), true);

Object.defineProperty(CHAIN_PROTO, 'ansi', {
  enumerable:false,
  get(){
    const self=this; return function ansi(n){
      const base = (self && self._aaStyles) ? self._aaStyles : [];
      const idx=(n|0)%16; const palette = BASIC_FG[idx];
      const meta = { open: palette[0], close: palette[1], replace: palette[0] };
      const key = cacheKey('ansi', idx, false, (self && self._aaLevel) || 1, base);
      const cached = DYNAMIC_CACHE.get(key); if (cached) return cached;
      const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
      DYNAMIC_CACHE.set(key, fn); return fn;
    };
  }
});
Object.defineProperty(CHAIN_PROTO, 'bgAnsi', {
  enumerable:false,
  get(){
    const self=this; return function bgAnsi(n){
      const base = (self && self._aaStyles) ? self._aaStyles : [];
      const idx=(n|0)%16; const palette = BASIC_BG[idx];
      const meta = { open: palette[0], close: palette[1], replace: palette[0] };
      const key = cacheKey('bgAnsi', idx, true, (self && self._aaLevel) || 1, base);
      const cached = DYNAMIC_CACHE.get(key); if (cached) return cached;
      const fn = makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen));
      DYNAMIC_CACHE.set(key, fn); return fn;
    };
  }
});

function createAnsiAurora(enabled = isColorSupported) {
  if (!enabled) {
    // Return frozen object with noops for better V8 optimization
    return Object.freeze({
      isColorSupported: false,
      reset: noop,
      bold: noop,
      dim: noop,
      italic: noop,
      underline: noop,
      blink: noop,
      reverse: noop,
      hidden: noop,
      strikethrough: noop,
      black: noop,
      red: noop,
      green: noop,
      yellow: noop,
      blue: noop,
      magenta: noop,
      cyan: noop,
      white: noop,
      gray: noop,
      grey: noop,
      brightBlack: noop,
      brightRed: noop,
      brightGreen: noop,
      brightYellow: noop,
      brightBlue: noop,
      brightMagenta: noop,
      brightCyan: noop,
      brightWhite: noop,
      bgBlack: noop,
      bgRed: noop,
      bgGreen: noop,
      bgYellow: noop,
      bgBlue: noop,
      bgMagenta: noop,
      bgCyan: noop,
      bgWhite: noop,
      bgBrightBlack: noop,
      bgBrightRed: noop,
      bgBrightGreen: noop,
      bgBrightYellow: noop,
      bgBlueBright: noop,
      bgBrightMagenta: noop,
      bgBrightCyan: noop,
      bgBrightWhite: noop,
    });
  }

  // Use pre-created formatters for better V8 optimization
  return Object.freeze({
    isColorSupported: enabled,
    
    // Style formatters (now chainable)
    reset: makeChainFrom(['reset']),
    bold: makeChainFrom(['bold']),
    dim: makeChainFrom(['dim']),
    italic: makeChainFrom(['italic']),
    underline: makeChainFrom(['underline']),
    blink: makeChainFrom(['blink']),
    reverse: makeChainFrom(['reverse']),
    hidden: makeChainFrom(['hidden']),
    strikethrough: makeChainFrom(['strikethrough']),
    
    // Foreground colors (chainable)
    black: makeChainFrom(['black']),
    red: makeChainFrom(['red']),
    green: makeChainFrom(['green']),
    yellow: makeChainFrom(['yellow']),
    blue: makeChainFrom(['blue']),
    magenta: makeChainFrom(['magenta']),
    cyan: makeChainFrom(['cyan']),
    white: makeChainFrom(['white']),
    gray: makeChainFrom(['gray']),
    grey: makeChainFrom(['grey']),
    
    // Bright foreground colors (chainable)
    brightBlack: makeChainFrom(['brightBlack']),
    brightRed: makeChainFrom(['brightRed']),
    brightGreen: makeChainFrom(['brightGreen']),
    brightYellow: makeChainFrom(['brightYellow']),
    brightBlue: makeChainFrom(['brightBlue']),
    brightMagenta: makeChainFrom(['brightMagenta']),
    brightCyan: makeChainFrom(['brightCyan']),
    brightWhite: makeChainFrom(['brightWhite']),
    
    // Background colors (chainable)
    bgBlack: makeChainFrom(['bgBlack']),
    bgRed: makeChainFrom(['bgRed']),
    bgGreen: makeChainFrom(['bgGreen']),
    bgYellow: makeChainFrom(['bgYellow']),
    bgBlue: makeChainFrom(['bgBlue']),
    bgMagenta: makeChainFrom(['bgMagenta']),
    bgCyan: makeChainFrom(['bgCyan']),
    bgWhite: makeChainFrom(['bgWhite']),
    
    // Bright background colors (chainable)
    bgBrightBlack: makeChainFrom(['bgBrightBlack']),
    bgBrightRed: makeChainFrom(['bgBrightRed']),
    bgBrightGreen: makeChainFrom(['bgBrightGreen']),
    bgBrightYellow: makeChainFrom(['bgBrightYellow']),
    bgBlueBright: makeChainFrom(['bgBlueBright']),
    bgBrightMagenta: makeChainFrom(['bgBrightMagenta']),
    bgBrightCyan: makeChainFrom(['bgBrightCyan']),
    bgBrightWhite: makeChainFrom(['bgBrightWhite']),
  });
}

const ansiAuroraFixed = createAnsiAurora();

export default ansiAuroraFixed;

export const {
  reset,
  black,
  red,
  green,
  yellow,
  blue,
  magenta,
  cyan,
  white,
  gray,
  grey,
  brightBlack,
  brightRed,
  brightGreen,
  brightYellow,
  brightBlue,
  brightMagenta,
  brightCyan,
  brightWhite,
  bgBlack,
  bgRed,
  bgGreen,
  bgYellow,
  bgBlue,
  bgMagenta,
  bgCyan,
  bgWhite,
  bgBrightBlack,
  bgBrightRed,
  bgBrightGreen,
  bgBrightYellow,
  bgBlueBright,
  bgBrightMagenta,
  bgBrightCyan,
  bgBrightWhite,
  bold,
  dim,
  italic,
  underline,
  blink,
  reverse,
  hidden,
  strikethrough,
} = ansiAuroraFixed;

export { createAnsiAurora, replaceClose };

// Export top-level dynamic color helpers by binding to chain proto root
export const hex = CHAIN_PROTO.hex.bind({ _aaStyles: [] });
export const bgHex = CHAIN_PROTO.bgHex.bind({ _aaStyles: [] });
export const ansi256 = CHAIN_PROTO.ansi256.bind({ _aaStyles: [] });
export const bgAnsi256 = CHAIN_PROTO.bgAnsi256.bind({ _aaStyles: [] });
// dynamic helpers (single export each)
export const rgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'rgb')?.get?.call({ _aaStyles: [] });
export const bgRgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgRgb')?.get?.call({ _aaStyles: [] });
export const hsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsl')?.get?.call({ _aaStyles: [] });
export const bgHsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsl')?.get?.call({ _aaStyles: [] });
export const hsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsv')?.get?.call({ _aaStyles: [] });
export const bgHsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsv')?.get?.call({ _aaStyles: [] });
export const hwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hwb')?.get?.call({ _aaStyles: [] });
export const bgHwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHwb')?.get?.call({ _aaStyles: [] });
export const ansi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'ansi')?.get?.call({ _aaStyles: [] });
export const bgAnsi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgAnsi')?.get?.call({ _aaStyles: [] });
// duplicate removed
// duplicates removed below

// Callable root factory with getters and instance-level options
export function createAurora(options = {}) {
  const context = {
    _aaStyles: [],
    _aaLevel: typeof options.level === 'number' ? options.level : (options.stream ? detectColorLevelForStream(options.stream) : DEFAULT_COLOR_LEVEL),
    _aaPerLineReopen: !!options.perLineReopen,
    _aaJoinArgs: options.joinArgs !== false,
  };

  function root() {
    // Tagged template support: root`a ${b} c`
    if (Array.isArray(arguments[0]) && Object.prototype.hasOwnProperty.call(arguments[0], 'raw')) {
      const strings = arguments[0];
      const values = Array.prototype.slice.call(arguments, 1);
      let out = '';
      for (let i = 0; i < strings.length; i++) {
        out += strings[i];
        if (i < values.length) out += values[i] + '';
      }
      return out;
    }
    if (context._aaJoinArgs && arguments.length > 1) {
      let combined = '';
      for (let i = 0; i < arguments.length; i++) {
        if (i) combined += ' ';
        combined += (arguments[i] ?? '') + '';
      }
      return combined;
    }
    return (arguments[0] ?? '') + '';
  }

  // Attach chain proto for getters and dynamic builders
  Object.setPrototypeOf(root, CHAIN_PROTO);
  // Attach instance context fields so getters can read level/per-line flags
  Object.assign(root, context);
  Object.defineProperty(root, 'level', {
    get() { return this._aaLevel; },
    set(v) { this._aaLevel = (v | 0); },
  });
  Object.defineProperty(root, 'supportsColor', {
    get() { return this._aaLevel > 0; },
  });
  return root;
}

// Stream-aware singletons akin to chalk/chalkStderr
export const aurora = createAurora({ stream: (p.stdout || process.stdout) });
export const auroraStderr = createAurora({ stream: (p.stderr || process.stderr) });

// =============== LAZY BUILDER (opt-in, zero-scan rendering) ===============

const LAZY_BRAND = Symbol('ansi-aurora-lazy');

const createLazyNode = (type, value) => ({ type, value });

const createLazyString = (root) => {
  const self = {
    [LAZY_BRAND]: true,
    _root: root,
    toString() {
      // Single wrap fast-path: open + text + close
      if (self._root.type === 'wrap') {
        const child = self._root.value.child;
        if (child.type === 'text') {
          const style = self._root.value.style;
          return style.open + child.value + style.close;
        }
      }
      // Iterative DFS with style stack to restore affected outers on close
      const parts = [];
      const renderStack = [self._root, 0]; // node, state: 0 enter, 1 exit
      const styleStack = [];

      while (renderStack.length) {
        const state = renderStack.pop();
        const node = renderStack.pop();
        if (node.type === 'text') {
          parts.push(node.value);
          continue;
        }
        const style = node.value.style;
        if (state === 0) {
          // enter
          parts.push(style.open);
          styleStack.push(style);
          renderStack.push(node, 1);
          renderStack.push(node.value.child, 0);
        } else {
          // exit
          styleStack.pop();
          parts.push(style.close);
          // If this close resets a category, re-open the nearest outer style with same group
          if (style.groupKey === '\x1b[0m') {
            // Reset-all: restore all active outers in order
            for (let i = 0; i < styleStack.length; i++) {
              parts.push(styleStack[i].open);
            }
          } else {
            for (let i = styleStack.length - 1; i >= 0; i--) {
              const outer = styleStack[i];
              if (outer.groupKey === style.groupKey) {
                parts.push(outer.open);
                break;
              }
            }
          }
        }
      }
      return parts.join('');
    },
    [Symbol.toPrimitive]() {
      return self.toString();
    },
  };
  return self;
};

const isLazyString = (value) => !!(value && value[LAZY_BRAND]);

const asLazyNode = (input) =>
  isLazyString(input)
    ? input._root
    : createLazyNode('text', input + '');

const makeStyle = (open, close) => ({ open, close, groupKey: close });
const makeLazyFormatter = (open, close) => (input = '') => {
  if (isLazyString(input)) {
    return createLazyString(createLazyNode('wrap', { style: makeStyle(open, close), child: input._root }));
  }
  const s = input + '';
  if (s.length === 0) return '';
  // Direct eager form for primitive/text input keeps trivial cases fast
  return open + s + close;
};

function createAnsiAuroraLazy(enabled = isColorSupported) {
  if (!enabled) {
    const noopLazy = (input) => createLazyString(asLazyNode(input));
    return Object.freeze({
      isColorSupported: false,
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
    });
  }

  return Object.freeze({
    isColorSupported: enabled,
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
  });
}

export { createAnsiAuroraLazy };