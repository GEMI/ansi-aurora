// ansi-aurora: ultra-fast ANSI colors for terminal output.
//
// The whole library is deliberately ONE module: every extra ES module costs a separate resolve,
// read, parse and link step at import time (measured: 4 modules -> 1 cut import time by ~26%).
// For the same reason everything per style is generated from the one table below instead of being
// written out: the file is read and parsed on every start, so its size is start-up time.

// ---- Functions compiled together with the module ----

// V8 compiles a function when it is first called: it reads the function's source a second time
// and builds its code right then, in the middle of the program's first color call. That, not the
// work the functions do, was most of the cost of first use (the first chain: 55 of 60 microseconds).
// A function expression in parentheses is compiled together with the module instead, in the one
// pass that reads the file anyway.
//
// eager() marks the functions that run while the module is imported or on the first color call
// and the first chain. Here it only returns its argument; scripts/build.js replaces every call of
// it by a pair of parentheses in dist/index.js (written out in this file the parentheses would
// not survive the formatter, nor the minifier). Functions that many programs never call stay
// unmarked: compiling them up front would be paid by every program.
const eager = fn => fn;

// ---- The style table ----

// What runs while the module is imported is start-up time of every program that uses it, so this
// section is plain loops over one flat list: no helper functions to compile, nothing built twice.

const FG_RESET = '\x1b[39m';
const BG_RESET = '\x1b[49m';
const sgr = code => `\x1b[${code}m`;

// name, open code, close code
const STYLE_CODES = [
  ...['reset', 0, 0, 'bold', 1, 22, 'dim', 2, 22, 'italic', 3, 23, 'underline', 4, 24],
  ...['blink', 5, 25, 'reverse', 7, 27, 'inverse', 7, 27, 'hidden', 8, 28, 'strikethrough', 9, 29],
  ...['gray', 90, 39, 'grey', 90, 39, 'bgGray', 100, 49, 'bgGrey', 100, 49],
];
// Every color exists as red / brightRed / redBright / bgRed / bgBrightRed / bgRedBright
const COLOR_NAMES = ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White'];
for (let i = 0; i < 8; i++) {
  const Color = COLOR_NAMES[i];
  const color = Color.toLowerCase();
  STYLE_CODES.push(color, 30 + i, 39, `bright${Color}`, 90 + i, 39, `${color}Bright`, 90 + i, 39);
  STYLE_CODES.push(`bg${Color}`, 40 + i, 49, `bgBright${Color}`, 100 + i, 49);
  STYLE_CODES.push(`bg${Color}Bright`, 100 + i, 49);
}

// name -> { open, close, replace }. `replace` is what an outer style writes where an inner style
// closed it: its own open code, except for bold and dim. Those two share close code 22, so the
// outer one has to be closed and opened again.
const STYLES = {};
const STYLE_NAMES = [];
for (let i = 0; i < STYLE_CODES.length; i += 3) {
  const openCode = STYLE_CODES[i + 1];
  const open = `\x1b[${openCode}m`;
  const close = `\x1b[${STYLE_CODES[i + 2]}m`;
  STYLE_NAMES.push(STYLE_CODES[i]);
  STYLES[STYLE_CODES[i]] = {
    open,
    close,
    replace: openCode === 1 || openCode === 2 ? close + open : open,
  };
}

// ---- Color-space conversions ----

// Shared by every hue-based color: chroma c, second component x and offset m -> rounded [r, g, b]
function hueToRgb(h, c, x, m) {
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

const secondComponent = (h, c) => c * (1 - Math.abs(((h / 60) % 2) - 1));
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const wrapHue = h => ((h % 360) + 360) % 360;

// The hue is an angle and wraps around (-120 is 240); the percentages are kept within 0-100
function hslToRgb(h, s, l) {
  h = wrapHue(h);
  s = clamp01(s / 100);
  l = clamp01(l / 100);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  return hueToRgb(h, c, secondComponent(h, c), l - c / 2);
}

function hsvToRgb(h, s, v) {
  h = wrapHue(h);
  s = clamp01(s / 100);
  v = clamp01(v / 100);
  const c = v * s;
  return hueToRgb(h, c, secondComponent(h, c), v - c);
}

function hwbToRgb(h, w, bl) {
  h = wrapHue(h);
  w = clamp01(w / 100);
  bl = clamp01(bl / 100);
  // Whiteness and blackness that add up to more than 100% are scaled down to 100%: a gray
  const sum = w + bl;
  if (sum > 1) {
    w /= sum;
    bl /= sum;
  }
  // The pure hue, mixed with white and black
  const scale = 1 - w - bl;
  return hsvToRgb(h, 100, 100).map(x => Math.round(x * scale + w * 255));
}

// The 16 basic colors as [open, close, [r, g, b]] (the xterm palette), for mapping richer colors
// down to them. Built when the first color is mapped: most programs never need it.
let BASIC_FG;
let BASIC_BG;
function basicPalette(isBg) {
  if (BASIC_FG === undefined) {
    const BASIC_RGB = [
      [0, 0, 0],
      [205, 0, 0],
      [0, 205, 0],
      [205, 205, 0],
      [0, 0, 238],
      [205, 0, 205],
      [0, 205, 205],
      [229, 229, 229],
      [127, 127, 127],
      [255, 0, 0],
      [0, 255, 0],
      [255, 255, 0],
      [92, 92, 255],
      [255, 0, 255],
      [0, 255, 255],
      [255, 255, 255],
    ];
    BASIC_FG = BASIC_RGB.map((rgb, i) => [sgr(i < 8 ? 30 + i : 82 + i), FG_RESET, rgb]);
    BASIC_BG = BASIC_RGB.map((rgb, i) => [sgr(i < 8 ? 40 + i : 92 + i), BG_RESET, rgb]);
  }
  return isBg ? BASIC_BG : BASIC_FG;
}

// The basic color closest to [r, g, b]
function nearestBasicMeta(isBg, r, g, b) {
  const list = basicPalette(isBg);
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const [r2, g2, b2] = list[i][2];
    const d = (r - r2) * (r - r2) + (g - g2) * (g - g2) + (b - b2) * (b - b2);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  const [open, close] = list[best];
  return { open, close, replace: open };
}

// The 256-color palette: 16 basic colors, a 6x6x6 color cube (16-231) and 24 grays (232-255,
// from 8 to 238 in steps of 10).
function rgbToAnsi256(r, g, b) {
  // Only a real gray goes to the gray ramp. (Choosing it by the average of the channels turned
  // every pure color into a gray: red, green and blue all average 85.)
  if (r === g && g === b) {
    if (r < 4) return 16;
    if (r > 246) return 231;
    return 232 + Math.min(23, Math.max(0, Math.round((r - 8) / 10)));
  }
  const to6 = v => Math.round((v / 255) * 5);
  return 16 + 36 * to6(r) + 6 * to6(g) + to6(b);
}

// '#f80', 'f80', '#ff8800' -> [r, g, b]; null for anything that is not a hex color. (parseInt
// alone reads 'fz' as 15 and an empty piece as NaN, which then ended up inside an escape code.)
const HEX_COLOR = /^#?(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
function parseHexColor(hex) {
  if (typeof hex !== 'string') return null;
  let s = hex.trim();
  if (!HEX_COLOR.test(s)) return null;
  if (s[0] === '#') s = s.slice(1);
  if (s.length === 3) {
    return [parseInt(s[0] + s[0], 16), parseInt(s[1] + s[1], 16), parseInt(s[2] + s[2], 16)];
  }
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}

// A color channel or palette index as an integer from 0 to 255 (NaN and undefined become 0)
const byte = v => (v < 0 ? 0 : v > 255 ? 255 : v | 0);

const NO_STYLE = { open: '', close: '', replace: '' };
const dynamicMeta = (isBg, params) => {
  const open = `\x1b[${isBg ? 48 : 38};${params}m`;
  return { open, close: isBg ? BG_RESET : FG_RESET, replace: open };
};

function metaFromRgb(isBg, r, g, b, level) {
  if (level <= 0) return NO_STYLE;
  if (level === 1) return nearestBasicMeta(isBg, r, g, b);
  if (level === 2) return dynamicMeta(isBg, `5;${rgbToAnsi256(r, g, b)}`);
  return dynamicMeta(isBg, `2;${r};${g};${b}`);
}

function metaFromAnsi256(isBg, n, level) {
  if (level <= 0) return NO_STYLE;
  if (level >= 2) return dynamicMeta(isBg, `5;${n}`);
  if (n >= 232) {
    const c = 8 + (n - 232) * 10;
    return nearestBasicMeta(isBg, c, c, c);
  }
  if (n >= 16) {
    const i = n - 16;
    const to255 = v => (v === 0 ? 0 : Math.round((v * 255) / 5));
    return nearestBasicMeta(
      isBg,
      to255(Math.floor(i / 36) % 6),
      to255(Math.floor(i / 6) % 6),
      to255(i % 6)
    );
  }
  const palette = basicPalette(isBg);
  const [open, close] = palette[n % palette.length];
  return { open, close, replace: open };
}

// ---- Color support detection ----

const p = typeof process !== 'undefined' ? process : {};

const argv = p.argv || [];
const env = p.env || {};

// --no-color, --color, --color=256 and --color=16m on the command line of the program. The
// arguments of a process do not change, so they are looked at once (-1: none of them).
const FLAG_LEVEL = argv.includes('--no-color')
  ? 0
  : argv.includes('--color=16m')
    ? 3
    : argv.includes('--color=256')
      ? 2
      : argv.includes('--color')
        ? 1
        : -1;

// What the environment says about the terminal the program was started from. Only asked where a
// stream cannot tell how many colors it has, or where colors are wanted for something that is not
// a terminal.
const terminalColorLevel = eager(function terminalColorLevel() {
  const term = env.TERM || '';
  if (term === 'dumb') return 0;
  if (env.COLORTERM && /^(truecolor|24bit)$/i.test(env.COLORTERM)) return 3;
  return /256(color)?/i.test(term) ? 2 : 1;
});

// What the user asked for decides before anything is detected (undefined: no level was asked
// for). NO_COLOR and --no-color switch colors off; FORCE_COLOR, --color=256 and --color=16m name
// a level, also where the output is not a terminal. A bare --color names none: see below.
const forcedColorLevel = eager(function forcedColorLevel() {
  if (env.NO_COLOR || FLAG_LEVEL === 0) return 0;
  const force = env.FORCE_COLOR;
  if (force !== undefined) {
    if (force === '' || force === 'true') return 1;
    if (force === 'false') return 0;
    const n = Number(force);
    if (Number.isInteger(n)) return Math.max(0, Math.min(3, n));
  }
  if (FLAG_LEVEL > 1) return FLAG_LEVEL;
  return undefined;
});

// What a stream can show. Colors only go to a terminal: output that is piped into another program
// or redirected to a file stays plain text, whatever the environment says about the terminal the
// program was started from (COLORTERM and TERM are set there too).
const streamColors = eager(function streamColors(stream) {
  if (!stream) return 0;
  // A terminal stream of Node knows how many colors it has: 1 bit is two colors (a monochrome
  // or dumb terminal: no colors), 4 bits are the 16 basic ones
  if (typeof stream.getColorDepth === 'function') {
    try {
      const depth = stream.getColorDepth();
      if (typeof depth === 'number') return depth >= 24 ? 3 : depth >= 8 ? 2 : depth >= 4 ? 1 : 0;
    } catch {}
  }
  return stream.isTTY ? terminalColorLevel() : 0;
});

// The level of a stream when no level was asked for. A bare --color switches colors on, also
// where the output is not a terminal: with what the stream can show, else with what the
// environment says, and with the 16 basic colors at least. (It used to look at the environment
// only, and gave a terminal fewer colors than the same terminal got without the flag wherever
// TERM says less than the stream knows.)
const streamColorLevel = eager(function streamColorLevel(stream) {
  const level = streamColors(stream);
  return FLAG_LEVEL === 1 ? level || terminalColorLevel() || 1 : level;
});

const detectColorLevelForStream = eager(function detectColorLevelForStream(stream) {
  const forced = forcedColorLevel();
  return forced !== undefined ? forced : streamColorLevel(stream);
});

// The level of the process: that of process.stdout. It is what the default instance has, what
// the supportsColor export says and what the hex(), rgb(), ... exports write. (The exports used
// to ask the environment only, and disagreed with the instance in every terminal whose stream
// knows more than TERM says: level 1 next to an instance at level 2 or 3.)
//
// NO_COLOR and FORCE_COLOR are read on every call. What the terminal can show is asked once: it
// does not change while the program runs, and asking costs more than a microsecond (Node reads a
// dozen environment variables), which every call of an export would pay.
// process.stdout is only touched when nothing else decides: creating the stream is not free.
let stdoutLevel;
const detectColorLevel = eager(function detectColorLevel() {
  const forced = forcedColorLevel();
  if (forced !== undefined) return forced;
  return (stdoutLevel ??= streamColorLevel(p.stdout));
});

const levelInfo = eager(function levelInfo(level) {
  return { level, hasBasic: level >= 1, has256: level >= 2, has16m: level >= 3 };
});

export const getSupportsColor = eager(function getSupportsColor() {
  return levelInfo(detectColorLevel());
});

export const supportsColor = getSupportsColor();

// ---- Nested styles: re-open the outer style after an inner close ----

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

const ANSI_PATTERN = /\x1B\[[0-?]*[ -\/]*[@-~]/g;

export function stripColor(input) {
  const s = `${input ?? ''}`;
  if (s.length === 0) return '';
  return s.replace(ANSI_PATTERN, '');
}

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
  // A program that never repeats a color (a gradient over time) must not grow the cache for good
  if (cache.size < MAX_CACHED_CHAINS) cache.set(key, result);
  return result;
}

// ---- Standalone color helpers: the hex(), rgb(), ... module exports ----
//
// They return chainable formatters (hex('#f00').bold.underline('x')) that also take several
// arguments and tagged templates, and they follow the color level of the process on every call.

const DYNAMIC_CACHE = new Map();
const MAX_CACHED_CHAINS = 4096;
// The styles a chain already has are part of the key: a named style by its name, a color by its
// open code. (Joining the list itself wrote every color as '[object Object]', so two chains that
// differed only in an earlier color shared one entry, and the second one got the first one's color.)
const buildCacheKey = (kind, val, isBg, level, base) => {
  let key = `${kind}:${isBg ? 1 : 0}:${level}:${val}|`;
  for (let i = 0; i < base.length; i++) {
    key += `${typeof base[i] === 'string' ? base[i] : base[i].open},`;
  }
  return key;
};

const CHAIN_PROTO = {};

// `level` is the color level the chain was made for. The chain keeps it (_aaLevel): what is added
// to the chain later belongs to the same level, so a chain made with colors off stays plain.
function makeChainFrom(styleKeys, perLineReopen, level) {
  const metas = styleKeys.map(k => (typeof k === 'string' ? STYLES[k] : k));
  const openCombined = metas.map(m => m.open).join('');
  const closeCombined = metas
    .slice()
    .reverse()
    .map(m => m.close)
    .join('');
  // Colors disabled: such a style has no codes at all, and searching for an empty close code
  // would never end
  const replacers = metas.filter(m => m.close).map(m => [m.close, m.replace || m.open]);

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
  Object.defineProperty(chainFormatter, '_aaLevel', {
    value: level,
    enumerable: false,
  });
  return Object.setPrototypeOf(chainFormatter, CHAIN_PROTO);
}

// hex / bgHex / ansi256 / bgAnsi256: one argument, the level is read before the argument is parsed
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
        const key = buildCacheKey(name, String(processedValue), isBg, level, base);

        return getCachedOrCreate(DYNAMIC_CACHE, key, () =>
          makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen), level)
        );
      };
    },
  };
}

// rgb / hsl / hsv / hwb and their bg variants: three arguments converted to RGB first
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
        const meta = metaFromRgb(isBg, r, g, b, level);
        const key = buildCacheKey(name, `${r},${g},${b}`, isBg, level, base);

        return getCachedOrCreate(DYNAMIC_CACHE, key, () =>
          makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen), level)
        );
      };
    },
  });
}

// ansi / bgAnsi: one of the 16 basic colors by index (0-7 normal, 8-15 bright; other numbers
// wrap around). Like every other helper it gives plain text when colors are off.
function createBasicAnsiFunction(name, isBg) {
  return {
    enumerable: false,
    get() {
      const self = this;
      return function ansiColorFn(n) {
        const base = self && self._aaStyles ? self._aaStyles : [];
        const level =
          self && typeof self._aaLevel === 'number' ? self._aaLevel : detectColorLevel();
        const idx = (((n | 0) % 16) + 16) % 16;
        let meta = NO_STYLE;
        if (level > 0) {
          const [open, close] = basicPalette(isBg)[idx];
          meta = { open, close, replace: open };
        }
        // The codes are the same at every level with colors, but the chain is not: it keeps
        // its level for the colors that are added to it
        const key = buildCacheKey(name, idx, isBg, level, base);

        return getCachedOrCreate(DYNAMIC_CACHE, key, () =>
          makeChainFrom(base.concat(meta), !!(self && self._aaPerLineReopen), level)
        );
      };
    },
  };
}

// Most programs never call a standalone helper, so nothing above is set up until one is called:
// the chain getters and the color factories.
let standaloneReady = false;

function setUpStandaloneHelpers() {
  standaloneReady = true;

  for (const key of STYLE_NAMES) {
    Object.defineProperty(CHAIN_PROTO, key, {
      enumerable: false,
      configurable: true, // Must be configurable to allow defineProperty caching
      get() {
        const base = this && this._aaStyles ? this._aaStyles : [];
        // With colors off a named style has no codes either: hex('#f00').bold(text) is the
        // text, like aurora.bold(text) of an instance without colors. (The chain used to
        // write the codes of its named styles to pipes, files and under NO_COLOR.)
        const level =
          this && typeof this._aaLevel === 'number' ? this._aaLevel : detectColorLevel();
        const cached = makeChainFrom(
          base.concat(level > 0 ? key : NO_STYLE),
          !!(this && this._aaPerLineReopen),
          level
        );

        cacheProperty(this, key, cached);

        return cached;
      },
    });
  }

  // Text in a color that cannot be read is left as it is
  const hexToMeta = (isBg, rgb, level) =>
    rgb === null ? NO_STYLE : metaFromRgb(isBg, rgb[0], rgb[1], rgb[2], level);
  const intsToRgb = (r, g, b) => [byte(r), byte(g), byte(b)];

  Object.defineProperties(CHAIN_PROTO, {
    ansi: createBasicAnsiFunction('ansi', false),
    bgAnsi: createBasicAnsiFunction('bgAnsi', true),
    hex: createCachedColorFunction('hex', hexToMeta, parseHexColor, false),
    bgHex: createCachedColorFunction('bgHex', hexToMeta, parseHexColor, true),
    ansi256: createCachedColorFunction('ansi256', metaFromAnsi256, byte, false),
    bgAnsi256: createCachedColorFunction('bgAnsi256', metaFromAnsi256, byte, true),
  });

  addDynamicBuilder('rgb', intsToRgb, false);
  addDynamicBuilder('bgRgb', intsToRgb, true);
  addDynamicBuilder('hsl', hslToRgb, false);
  addDynamicBuilder('bgHsl', hslToRgb, true);
  addDynamicBuilder('hsv', hsvToRgb, false);
  addDynamicBuilder('bgHsv', hsvToRgb, true);
  addDynamicBuilder('hwb', hwbToRgb, false);
  addDynamicBuilder('bgHwb', hwbToRgb, true);
}

// ---- Formatters and chains of an instance ----

// Chain getters (`aurora.red.bold`) live on one shared prototype instead of 60+ accessors defined
// on every function. Per-function accessors pushed each formatter into V8's slow dictionary mode,
// making every chain lookup a hash lookup. A resolved chain is still cached as an own (fast) data
// property on first access.
const FORMATTER_PROTO = Object.create(Function.prototype);

// Text that is already styled, chain without two styles sharing a close code: every style looks
// for its own close code in the text and re-opens after it, then the text is wrapped ONCE.
// Applying the styles one after the other (wrap, search the wrapped text, wrap again, ...) gives
// the same string but copies the text for every style.
function restyleChain(str, plan) {
  const { order, starts } = plan;
  let body = str;
  for (let i = 0; i < order.length; i++) {
    const style = order[i];
    const at = body.indexOf(style.close, starts[i]);
    if (at !== -1) body = replaceClose(body, style.close, style.replace, at);
  }
  return plan.open + body + plan.close;
}

// Styles that share a close code (bold.dim, red.blue) affect each other's codes, so they are
// applied one after the other, each to the result of the previous one.
function restyleOneByOne(str, order) {
  let result = str;
  for (let i = 0; i < order.length; i++) {
    const style = order[i];
    result = replaceStyles(result, style.open, style.close, style.replace);
  }
  return result;
}

// What a chain needs to know to style text that is already styled.
function planStyledChain(styles) {
  const count = styles.length;
  // The order in which the styles wrap the text, innermost first. Two styles nest like the chain
  // reads (red.bold = red around bold). Longer chains have always nested the other way round for
  // styled text; that is kept, so that their output stays the same.
  const order = count === 2 ? [styles[1], styles[0]] : styles;
  // The codes around the text, and where each style starts looking for its close code. A style
  // applied on its own skips as many characters as its open code is long; inside a chain the
  // open codes of the styles within it count towards that.
  let innerOpens = 0;
  const starts = order.map(style => {
    const start = Math.max(0, style.open.length - innerOpens);
    innerOpens += style.open.length;
    return start;
  });
  return {
    order,
    starts,
    distinct: new Set(styles.map(s => s.close)).size === count,
    open: order
      .map(s => s.open)
      .reverse()
      .join(''),
    close: order.map(s => s.close).join(''),
  };
}

// One formatter for every chain. A call with plain text (the usual case) is one ESC scan and one
// concatenation with two codes that are put together here, once.
//
// Creating a chain is start-up cost for a short-lived program (every `aurora.red.bold` it uses
// is created once per run, in code that has not been compiled yet), so this function does as
// little as it can and calls nothing: the plan for styled text is made when styled text arrives.
const createChain = eager(function createChain(styles) {
  const count = styles.length;
  let open;
  let close;
  if (count === 2 && styles[0].close !== styles[1].close) {
    // Two short codes: + gives a flat string here (below V8's 13-character rope threshold)
    open = styles[0].open + styles[1].open;
    close = styles[1].close + styles[0].close;
  } else {
    // Longer codes are joined, not added up with +: a + chain leaves a rope (a tree of string
    // pieces) behind, and every string built from it would walk that tree again when written.
    const opens = [];
    const closes = [];
    for (let i = 0; i < count; i++) {
      opens.push(styles[i].open);
      closes.push(styles[count - 1 - i].close);
    }
    open = opens.join('');
    // Two styles with one close code: the inner close also closes the outer style, which
    // therefore re-opens before it closes (what nesting the two calls gives)
    close = count === 2 ? [styles[0].replace, styles[0].close].join('') : closes.join('');
  }
  // The formatter must close over constants: V8 builds the codes into the compiled call only when
  // it knows they never change. With the `let` variables above every chain call was 5% slower
  // (18% for a bare three-style chain).
  const plainOpen = open;
  const plainClose = close;

  let plan;
  const chainFunction = eager(function (input) {
    const str = typeof input === 'string' ? input : String(input);
    if (str.length === 0) return '';
    if (str.indexOf('\x1b') === -1) return plainOpen + str + plainClose;
    if (plan === undefined) plan = planStyledChain(styles);
    return plan.distinct ? restyleChain(str, plan) : restyleOneByOne(str, plan.order);
  });

  chainFunction._styles = styles;
  return Object.setPrototypeOf(chainFunction, FORMATTER_PROTO);
});

// The descriptor that caches a resolved chain on its parent; reused for every chain
const CACHED_CHAIN = { value: undefined, writable: false, enumerable: false, configurable: false };

// Every single-style formatter comes from this one closure factory (instead of one
// `new Function` script per style), so all of them share one compiled function: the module loads
// faster and the formatters warm up together.
// The close code is searched directly, starting after where an open code would sit: one scan
// per call. (A separate ESC pre-scan only looked faster with literal inputs that V8
// constant-folds; with real inputs it scanned every nested string twice.)
// Text shorter than an open code plus the close code cannot contain the close code where it is
// searched, so short tokens ('INFO', '200', '3ms') skip the search altogether.
//
// The formatter is written to be SMALL, not only fast. V8 builds a formatter into the code that
// calls it only while everything built into that caller stays within a fixed amount of bytecode
// (about 920 bytes); a line with several colors is at that limit quickly, and whichever call no
// longer fits is made as a real call. 25 bytes more here pushed a chain out of a line with three
// chains and one color, which made that line 4% slower. Hence:
// - openLength and minLength are parameters: a `const` of the enclosing function costs a check
//   ("is it initialized yet?") in the formatter's bytecode every time it is read;
// - the argument is converted in place, there is one `open + text + close`, and the empty-text
//   test sits on the short path only.
const createFormatter = eager(
  function createFormatter(open, close, replace, openLength, minLength) {
    return eager(function optimizedFormatter(input) {
      if (typeof input !== 'string') input = String(input);
      const length = input.length;
      if (length >= minLength) {
        const index = input.indexOf(close, openLength);
        if (index !== -1) return open + replaceClose(input, close, replace, index) + close;
      } else if (length === 0) return '';
      return open + input + close;
    });
  }
);

// The formatters are built when the first instance with colors is created, and shared by all of
// them. A process whose output has no colors (piped, NO_COLOR, CI logs) never builds them, and
// one with colors never builds the no-op set below.
// They are kept as [name, formatter] entries: an instance is built from entries in one step, and
// building an intermediate object with 60+ properties first would cost about as much again.
let FORMATTER_ENTRIES;
const colorFormatters = eager(function colorFormatters() {
  if (FORMATTER_ENTRIES !== undefined) return FORMATTER_ENTRIES;

  FORMATTER_ENTRIES = [];
  for (const name of STYLE_NAMES) {
    const style = STYLES[name];
    Object.defineProperty(FORMATTER_PROTO, name, {
      // `parent.name`: a single formatter (it has _style) starts a chain of two styles, a chain
      // (it has _styles) grows by one
      get: eager(function () {
        const single = this._style;
        const chain = createChain(
          single === undefined ? this._styles.concat(style) : [single, style]
        );
        CACHED_CHAIN.value = chain;
        Object.defineProperty(this, name, CACHED_CHAIN);
        CACHED_CHAIN.value = undefined;
        return chain;
      }),
      configurable: true,
    });

    const openLength = style.open.length;
    const formatter = createFormatter(
      style.open,
      style.close,
      style.replace,
      openLength,
      openLength + style.close.length
    );

    // Ensure consistent hidden class by adding identical properties in same order
    formatter.open = style.open;
    formatter.close = style.close;
    formatter.replace = style.replace;
    formatter._optimized = true;
    formatter._style = style;

    FORMATTER_ENTRIES.push([name, Object.setPrototypeOf(formatter, FORMATTER_PROTO)]);
  }
  return FORMATTER_ENTRIES;
});

// Colors disabled: every style is this one function. It returns a plain string, exactly the
// enabled output without ANSI codes (previously a lazy object, which broke .length/.padEnd), and
// every chained style resolves back to it, so aurora.red.bold(x) is a single call.
// A string is handed back as it is: converting it with a template literal alone made every call
// go through V8's generic to-string routine, strings included. The `+ ''` changes nothing in the
// result but tells the compiler that this branch returns a string too; without it the caller
// converts the result once more when it lands in a template literal (measured: lines built with
// template literals 3-6% slower than before instead of 10% faster).
const NOOP_FORMATTER = eager(function NOOP_FORMATTER(input) {
  // eslint-disable-next-line prefer-template -- a template literal here is the generic routine again
  return typeof input === 'string' ? input + '' : `${input}`;
});

let NOOP_ENTRIES;
const plainFormatters = eager(function plainFormatters() {
  if (NOOP_ENTRIES !== undefined) return NOOP_ENTRIES;

  const noopProto = Object.create(Function.prototype);
  NOOP_ENTRIES = [];
  for (const name of STYLE_NAMES) {
    Object.defineProperty(noopProto, name, { value: NOOP_FORMATTER });
    NOOP_ENTRIES.push([name, NOOP_FORMATTER]);
  }
  Object.setPrototypeOf(NOOP_FORMATTER, noopProto);
  return NOOP_ENTRIES;
});

// ---- Compiled lines ----

// compile(fn) runs fn ONCE with placeholder arguments, cuts the result at the placeholders and
// returns a function that only joins the pre-built pieces with its arguments: every color call,
// close-code scan and constant concatenation inside fn is paid at compile time instead of per call.
//
// The result is exactly fn's result. Anything the pieces cannot reproduce goes through fn itself:
// arguments that are empty, contain an escape code or are not plain strings (or numbers, when fn
// places numbers unchanged). If fn does more than place its arguments (it measures, transforms,
// repeats work per call), compile() returns fn unchanged where probing shows it (see SHAPE_MARKS
// below). What probing cannot see is a branch on an argument's VALUE
// (`x === 'ERROR' ? red(x) : green(x)`): keep such decisions outside the compiled function.
//
// The placeholders are one-byte control characters on purpose: a placeholder outside Latin-1 would
// turn every piece cut from the probe output into a two-byte string, and with it every line built
// from them (twice the memory, and a much slower UTF-8 encode when the line is written).
// The second one starts and ends with a letter: a function that capitalizes changes it.
const HOLE_MARKS = [i => `\x1ea${i}\x1f`, i => `bb\x1c${i}\x1dzz`, i => 918273645.25 + i];

// A function that changes its arguments must not be compiled, and the two placeholders above
// only show a change that depends on their own shape: padEnd(6) pads the first and not the
// second. Whatever leaves both alone went unnoticed (trim(), padEnd(4), a cut after 20 characters,
// toLowerCase()), and the compiled function then left that step out. So fn is also run with
// arguments of two more shapes, and each must come out as it went in:
// - a single character: padding to any width and every "shorter than" test change it;
// - a long one with white space around it and in it, letters of both cases, a line break, and
//   the characters that escaping and replace() patterns treat specially: trimming, cutting,
//   "longer than" tests, case changes, white-space clean-up and escaping change it.
// This finds the usual transformations, not every possible one: fn is still expected to only
// place its arguments.
const SHAPE_MARKS = [
  // \x01-\x08 and \x0e-\x15: no white space, no ESC
  i => String.fromCharCode(i < 8 ? 1 + i : 6 + i),
  i => ` \t\x1caZ${i}zA  &<>"'$&\n${'x'.repeat(4096)}\x1d\t `,
];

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

export function compile(fn, arity) {
  // Checked before fn.length is read: compile(null) must fail with this message
  if (typeof fn !== 'function') throw new TypeError('compile() expects a function');
  if (arity === undefined) arity = fn.length;
  if (!(arity >= 1 && arity <= 16)) return fn;
  const line = probeLine(fn, arity, HOLE_MARKS[0]);
  // Two different placeholder sets must give the same pieces, and every argument must be placed
  if (line === null || !sameLine(line, probeLine(fn, arity, HOLE_MARKS[1]))) return fn;
  const { pieces, order } = line;
  for (let i = 0; i < arity; i++) if (!order.includes(i)) return fn;
  // Arguments of other shapes must be placed the same way
  for (const mark of SHAPE_MARKS) if (!sameLine(line, probeLine(fn, arity, mark))) return fn;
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

// ---- Dynamic colors of an instance: aurora.hex(), aurora.rgb(), ... ----
//
// Each factory returns a plain formatter (no chaining, no nested re-open), built for the level
// the instance was created with.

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

// Empty text stays empty and nothing (null, undefined) gives nothing; every other value is
// colored, 0 and false included
const plainFormatter = (open, close) => str =>
  str === '' || str == null ? '' : open + str + close;

// A truecolor open code is put together from short cached pieces ('\x1b[38;2;255;' + '87;' + '51m')
// instead of one template literal. A template that reaches 13 characters leaves a rope several
// levels deep behind, and every string built from the code walks it again when it is written.
// Two short pieces joined to the head are one level, and a color whose parts were seen before
// converts no numbers. r, g and b are bytes: every caller clamps them.
const RGB_HEAD = [[], []];
const RGB_MID = [];
const RGB_TAIL = [];
const trueColor = (isBg, r, g, b) => {
  const heads = RGB_HEAD[isBg ? 1 : 0];
  const head = heads[r] ?? (heads[r] = `\x1b[${isBg ? 48 : 38};2;${r};`);
  const mid = RGB_MID[g] ?? (RGB_MID[g] = `${g};`);
  const tail = RGB_TAIL[b] ?? (RGB_TAIL[b] = `${b}m`);
  return plainFormatter(head + (mid + tail), isBg ? BG_RESET : FG_RESET);
};

// Colors disabled, or a color that cannot be read: the text as it is
const plainText = str => (typeof str === 'string' ? str : str == null ? '' : String(str));
const noColor = () => plainText;

// The factories of an instance of the given level (1-3). Every color is written in what that
// level can show: truecolor codes at level 3, the 256-color palette at level 2 and the closest
// of the 16 basic colors at level 1, for foregrounds and backgrounds alike.
function createDynamicColors(level) {
  const mapped = (isBg, r, g, b) => {
    const meta = metaFromRgb(isBg, r, g, b, level);
    return plainFormatter(meta.open, meta.close);
  };
  const fromRgb = level >= 3 ? trueColor : mapped;
  const fromHex = isBg => color => {
    const rgb = parseHexColor(color);
    return rgb === null ? plainText : fromRgb(isBg, rgb[0], rgb[1], rgb[2]);
  };
  const fromBytes = isBg => (r, g, b) => fromRgb(isBg, byte(r), byte(g), byte(b));
  const fromHue = (toRgb, isBg) => (h, x, y) => {
    const [r, g, b] = toRgb(h, x, y);
    return fromRgb(isBg, byte(r), byte(g), byte(b));
  };
  const from256 = isBg => code => {
    const meta = metaFromAnsi256(isBg, byte(code), level);
    return plainFormatter(meta.open, meta.close);
  };
  // ansi(n): the basic color with index n, 0-7 the normal and 8-15 the bright ones
  const fromBasic = isBg => code => {
    const [open, close] = basicPalette(isBg)[(((code | 0) % 16) + 16) % 16];
    return plainFormatter(open, close);
  };
  return {
    hex: fromHex(false),
    bgHex: fromHex(true),
    rgb: fromBytes(false),
    bgRgb: fromBytes(true),
    hsl: fromHue(hslToRgb, false),
    bgHsl: fromHue(hslToRgb, true),
    hsv: fromHue(hsvToRgb, false),
    bgHsv: fromHue(hsvToRgb, true),
    hwb: fromHue(hwbToRgb, false),
    bgHwb: fromHue(hwbToRgb, true),
    ansi256: from256(false),
    bgAnsi256: from256(true),
    ansi: fromBasic(false),
    bgAnsi: fromBasic(true),
  };
}

// The factories are built when the first of them is called (most programs only use the named
// styles) and shared by every instance of the same flavour.
const DYNAMIC_COLORS = [];
const dynamicColors = level => (DYNAMIC_COLORS[level] ??= createDynamicColors(level));

// Repeated aurora.hex('#FF5733') calls return the same formatter instead of re-parsing the color.
// The output depends only on the arguments: the color level is fixed when the instance is created.
const memoizedColor = eager(function memoizedColor(name, level) {
  let factory;
  let cache;
  return (a, b, c) => {
    if (factory === undefined) {
      factory = dynamicColors(level)[name];
      cache = new Map();
    }
    // The cache key of three small non-negative integers (rgb(255, 87, 51), hsl(120, 100, 50)) is
    // one integer: 10 bits each. Building and hashing a string key on every call cost more than
    // building the color itself. Everything else (fractions, negatives, strings) uses a string.
    let key;
    if (b === undefined) key = `${a}`;
    else if ((a & 1023) === a && (b & 1023) === b && (c & 1023) === c) {
      key = (a << 20) | (b << 10) | c;
    } else key = `${a},${b},${c}`;
    let formatter = cache.get(key);
    if (formatter === undefined) {
      formatter = factory(a, b, c);
      if (cache.size < MAX_CACHED_COLORS) cache.set(key, formatter);
    }
    return formatter;
  };
});

// ---- Instances ----

// `new aurora.Instance({ level })`: a mutable object with the same styles. Its dynamic colors are
// not cached.
const clampLevel = level => Math.max(0, Math.min(3, level | 0));

class Instance {
  constructor(options = {}) {
    const level = clampLevel(options.level ?? detectColorLevel());
    const enabled = level > 0;

    // Without colors every style returns its text, as on a frozen instance
    const formatters = enabled ? colorFormatters() : plainFormatters();
    for (const [name, formatter] of formatters) this[name] = formatter;
    const colors = enabled ? dynamicColors(level) : undefined;
    for (const name of DYNAMIC_COLOR_FACTORIES) this[name] = enabled ? colors[name] : noColor;

    this.level = level;
    // What this object supports, not what the process does
    this.supportsColor = enabled ? levelInfo(level) : false;
    this.isColorSupported = enabled;
  }
}

export const createAurora = eager(function createAurora(arg) {
  // An options object, or a boolean that switches colors on or off whatever is detected
  const options = typeof arg === 'object' && arg !== null ? arg : {};

  // 1) false => 0
  // 2) true => on: the detected level, or what the terminal seems to support (at least 1)
  // 3) options.level is a number => that level
  // 4) options.stream => detected for that stream
  // 5) otherwise => detected for the process (stdout)
  let level;
  if (arg === false) {
    level = 0;
  } else if (arg === true) {
    level = detectColorLevel() || terminalColorLevel() || 1;
  } else if (typeof options.level === 'number') {
    level = clampLevel(options.level);
  } else if (options.stream) {
    level = detectColorLevelForStream(options.stream);
  } else {
    level = detectColorLevel();
  }

  const isEnabled = level > 0;
  const entries = [
    ['isColorSupported', isEnabled],
    ['level', level],
    ['supportsColor', isEnabled ? levelInfo(level) : false],
    ['Instance', Instance],
    ['constructor', Instance],
    ...(isEnabled ? colorFormatters() : plainFormatters()),
  ];
  for (const name of DYNAMIC_COLOR_FACTORIES) {
    entries.push([name, isEnabled ? memoizedColor(name, level) : noColor]);
  }
  // Utility methods
  entries.push(['stripColor', stripColor], ['replaceClose', replaceClose]);
  entries.push(['getSupportsColor', getSupportsColor], ['compile', compile]);

  // Object.fromEntries keeps the instance in V8's fast-property mode (an `obj[name] = value`
  // loop would turn it into a hash table, and every aurora.red lookup into a hash lookup)
  return Object.freeze(Object.fromEntries(entries));
});

// The name createAurora() had before the first release
export const createAnsiAuroraLazy = createAurora;

// ---- Buffered output ----

// Formatting a colored line takes a fraction of a microsecond; handing it to the stream takes
// several (a system call per write). createWriter() collects what is written and hands it over
// in one piece: when the current run of synchronous code ends, when `size` characters have piled
// up, on flush() and when the process exits.
//
// Everything written through one writer stays in order. Text written to the same stream directly
// (console.log, stream.write) while lines are still collected comes out before them: call
// flush() first when mixing the two.
// A writer hands over what it still holds when the process exits (process.exit() right after a
// write would otherwise drop it). All writers share ONE 'exit' listener, and a writer is on its
// list only while it holds text: a listener per writer made Node warn about a leak at the
// eleventh writer and kept every writer alive for good.
let heldAtExit;
const exitList = () => {
  if (heldAtExit === undefined) {
    heldAtExit = new Set();
    if (typeof p.on === 'function') {
      p.on('exit', () => {
        for (const flush of [...heldAtExit]) flush();
      });
    }
  }
  return heldAtExit;
};
const ignoreError = () => {};

export function createWriter(stream = p.stdout, options = {}) {
  const size = options.size ?? 16384;
  const held = exitList();
  let pending = '';
  let scheduled = false;

  // A stream that fails (the reader of a pipe went away: `app | head`) emits 'error', and an
  // 'error' nobody listens for ends the program. Like console.log, the writer does not let one
  // of its writes do that: it takes the error that write caused, unless the program listens for
  // the errors of the stream itself. (The stream calls back before it emits the error.)
  const canListen = typeof stream.once === 'function' && typeof stream.listenerCount === 'function';
  const written = error => {
    if (error && canListen && stream.listenerCount('error') === 0)
      stream.once('error', ignoreError);
  };

  const flush = () => {
    if (scheduled) {
      scheduled = false;
      held.delete(flush);
    }
    if (pending.length === 0) return;
    const text = pending;
    pending = '';
    stream.write(text, written);
  };
  const write = text => {
    pending += text;
    if (pending.length >= size) flush();
    else if (!scheduled) {
      scheduled = true;
      held.add(flush);
      queueMicrotask(flush);
    }
  };

  return { write, line: (text = '') => write(`${text}\n`), flush };
}

// ---- Standalone dynamic color helpers ----

// Each export sets the helpers up when it is first called.
//
// A repeated call returns the formatter it returned before, found by the arguments as they were
// passed: parsing the color, building its codes and building the string key of the shared cache
// (most of a call) only happen for a color that is new. The color level is still read on every
// call, and the formatters are kept per level, so a helper keeps following the environment.
const standalone = eager(function standalone(name) {
  let helper;
  // What the helper is called on: an empty chain. The level read for a call is handed over in
  // `_aaLevel`, so that the helper does not read the environment a second time.
  const root = { _aaStyles: [], _aaLevel: 0 };
  // [level * 2]: one string or number, [level * 2 + 1]: three small integers (see memoizedColor)
  const caches = [];
  return (a, b, c) => {
    if (helper === undefined) {
      if (!standaloneReady) setUpStandaloneHelpers();
      helper = Object.getOwnPropertyDescriptor(CHAIN_PROTO, name).get.call(root);
    }
    const level = detectColorLevel();
    root._aaLevel = level;
    let key;
    let slot = level * 2;
    if (b === undefined && c === undefined && (typeof a === 'string' || typeof a === 'number')) {
      key = a;
    } else if ((a & 1023) === a && (b & 1023) === b && (c & 1023) === c) {
      key = (a << 20) | (b << 10) | c;
      slot++;
    } else return helper(a, b, c);
    const cache = (caches[slot] ??= new Map());
    let formatter = cache.get(key);
    if (formatter === undefined) {
      formatter = helper(a, b, c);
      if (cache.size < MAX_CACHED_COLORS) cache.set(key, formatter);
    }
    return formatter;
  };
});

export const hex = standalone('hex');
export const bgHex = standalone('bgHex');
export const ansi256 = standalone('ansi256');
export const bgAnsi256 = standalone('bgAnsi256');
export const rgb = standalone('rgb');
export const bgRgb = standalone('bgRgb');
export const hsl = standalone('hsl');
export const bgHsl = standalone('bgHsl');
export const hsv = standalone('hsv');
export const bgHsv = standalone('bgHsv');
export const hwb = standalone('hwb');
export const bgHwb = standalone('bgHwb');
export const ansi = standalone('ansi');
export const bgAnsi = standalone('bgAnsi');

// ---- Default instances ----

// Stream-aware singletons. Instances are frozen and hold no state besides their level, so when
// both streams support the same level (the usual case) they are one and the same instance.
export const auroraStdout = createAurora();

const stderrLevel = p.stderr ? detectColorLevelForStream(p.stderr) : detectColorLevel();
export const auroraStderr =
  stderrLevel === auroraStdout.level ? auroraStdout : createAurora({ level: stderrLevel });

// Alias for common usage: stdout
export const aurora = auroraStdout;

// Default export is the stdout-configured lazy instance
export default auroraStdout;
