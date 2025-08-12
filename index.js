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

function makeChainFrom(styleKeys) {
  const metas = styleKeys.map((k) => STYLE_META[k]);
  const openCombined = metas.map((m) => m.open).join('');
  const closeCombined = metas.slice().reverse().map((m) => m.close).join('');
  const replacers = metas.map((m) => [m.close, m.replace || m.open]);

  function chainFormatter(input) {
    const strInput = input + '';
    if (strInput.length === 0) return '';
    let body = strInput;
    // Preserve outer styles across inner resets for all involved groups
    for (let i = 0; i < replacers.length; i++) {
      const [close, repl] = replacers[i];
      const first = body.indexOf(close);
      if (first !== -1) body = replaceClose(body, close, repl, first);
    }
    return openCombined + body + closeCombined;
  }

  Object.defineProperty(chainFormatter, '_aaStyles', { value: styleKeys, enumerable: false });
  return Object.setPrototypeOf(chainFormatter, CHAIN_PROTO);
}

for (const key of Object.keys(STYLE_META)) {
  Object.defineProperty(CHAIN_PROTO, key, {
    enumerable: false,
    configurable: false,
    get: function () {
      const base = this && this._aaStyles ? this._aaStyles : [];
      return makeChainFrom(base.concat(key));
    },
  });
}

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