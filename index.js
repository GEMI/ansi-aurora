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

// Ultra-optimized replacement algorithm with minimal allocations
const replaceClose = (str, close, replace, firstIndex) => {
  // Fast path: no replacements needed
  if (firstIndex === -1) return str;
  
  const closeLen = close.length;
  const strLen = str.length;
  
  // Count total occurrences in single pass to pre-allocate
  let count = 1;
  let pos = firstIndex;
  while ((pos = str.indexOf(close, pos + closeLen)) !== -1) {
    count++;
  }
  
  // Single replacement optimization
  if (count === 1) {
    return str.slice(0, firstIndex) + replace + str.slice(firstIndex + closeLen);
  }
  
  // Optimized array-based approach with exact sizing
  const parts = new Array(count * 2 + 1);
  let partIndex = 0;
  let lastIndex = 0;
  pos = firstIndex;
  
  do {
    // Add segment before replacement
    if (pos > lastIndex) {
      parts[partIndex++] = str.slice(lastIndex, pos);
    }
    // Add replacement
    parts[partIndex++] = replace;
    lastIndex = pos + closeLen;
    pos = str.indexOf(close, lastIndex);
  } while (pos !== -1);
  
  // Add final segment
  if (lastIndex < strLen) {
    parts[partIndex++] = str.slice(lastIndex);
  }
  
  return parts.join('');
};

// Optimized formatter with string coercion improvements
function formatter(input, open, close, replace = open) {

  // console.log("Str: ", JSON.stringify(input));
  // console.log("Open: ", JSON.stringify(open));
  // console.log("Close: ", JSON.stringify(close));
  // console.log("Replace: ", JSON.stringify(replace), ' \n');
  // Faster string coercion that avoids prototype chain lookups
  const str = input + '';
  const openLen = open.length;
  
  // Use lastIndexOf for better cache locality when close is near the end
  const index = str.indexOf(close, openLen);
  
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
    
    // Style formatters
    reset: createFormatter(ANSI_CODES.RESET, ANSI_CODES.RESET),
    bold: createFormatter(ANSI_CODES.BOLD_OPEN, ANSI_CODES.BOLD_CLOSE, ANSI_CODES.BOLD_REPLACE),
    dim: createFormatter(ANSI_CODES.DIM_OPEN, ANSI_CODES.DIM_CLOSE, ANSI_CODES.DIM_REPLACE),
    italic: createFormatter(ANSI_CODES.ITALIC_OPEN, ANSI_CODES.ITALIC_CLOSE),
    underline: createFormatter(ANSI_CODES.UNDERLINE_OPEN, ANSI_CODES.UNDERLINE_CLOSE),
    blink: createFormatter(ANSI_CODES.BLINK_OPEN, ANSI_CODES.BLINK_CLOSE),
    reverse: createFormatter(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),
    hidden: createFormatter(ANSI_CODES.HIDDEN_OPEN, ANSI_CODES.HIDDEN_CLOSE),
    strikethrough: createFormatter(ANSI_CODES.STRIKETHROUGH_OPEN, ANSI_CODES.STRIKETHROUGH_CLOSE),
    
    // Foreground colors
    black: createFormatter(ANSI_CODES.BLACK, ANSI_CODES.FG_RESET),
    red: createFormatter(ANSI_CODES.RED, ANSI_CODES.FG_RESET),
    green: createFormatter(ANSI_CODES.GREEN, ANSI_CODES.FG_RESET),
    yellow: createFormatter(ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET),
    blue: createFormatter(ANSI_CODES.BLUE, ANSI_CODES.FG_RESET),
    magenta: createFormatter(ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET),
    cyan: createFormatter(ANSI_CODES.CYAN, ANSI_CODES.FG_RESET),
    white: createFormatter(ANSI_CODES.WHITE, ANSI_CODES.FG_RESET),
    
    // Bright foreground colors
    brightBlack: createFormatter(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    brightRed: createFormatter(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
    brightGreen: createFormatter(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
    brightYellow: createFormatter(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
    brightBlue: createFormatter(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
    brightMagenta: createFormatter(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
    brightCyan: createFormatter(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
    brightWhite: createFormatter(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
    
    // Background colors
    bgBlack: createFormatter(ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET),
    bgRed: createFormatter(ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET),
    bgGreen: createFormatter(ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET),
    bgYellow: createFormatter(ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET),
    bgBlue: createFormatter(ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET),
    bgMagenta: createFormatter(ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET),
    bgCyan: createFormatter(ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET),
    bgWhite: createFormatter(ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET),
    
    // Bright background colors
    bgBrightBlack: createFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
    bgBrightRed: createFormatter(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
    bgBrightGreen: createFormatter(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
    bgBrightYellow: createFormatter(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
    bgBlueBright: createFormatter(ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET),
    bgBrightMagenta: createFormatter(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
    bgBrightCyan: createFormatter(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
    bgBrightWhite: createFormatter(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),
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