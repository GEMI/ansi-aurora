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

// Ultra-fast replacement using manual character iteration
const replaceClose = (str, close, replace, firstIndex) => {
  const strLen = str.length;
  const closeLen = close.length;
  
  // Fast path: single character replacement
  if (closeLen === 1) {
    const closeChar = close.charCodeAt(0);
    const chars = [];
    let lastIdx = 0;
    
    for (let i = firstIndex; i < strLen; i++) {
      if (str.charCodeAt(i) === closeChar) {
        if (i > lastIdx) chars.push(str.slice(lastIdx, i));
        chars.push(replace);
        lastIdx = i + 1;
      }
    }
    
    if (lastIdx < strLen) chars.push(str.slice(lastIdx));
    return chars.join('');
  }
  
  // Multi-character close sequence
  let result = '';
  let lastIdx = 0;
  let idx = firstIndex;
  
  while (idx !== -1) {
    result += str.slice(lastIdx, idx) + replace;
    lastIdx = idx + closeLen;
    idx = str.indexOf(close, lastIdx);
  }
  
  return result + str.slice(lastIdx);
};

// Optimized formatter with minimal allocations
function formatter(input, open, close, replace = open) {
  // Fastest string coercion
  if (typeof input !== 'string') {
    input = String(input);
  }
  
  const openLen = open.length;
  const closeIndex = input.indexOf(close, openLen);
  
  // No replacements needed
  if (closeIndex === -1) {
    return open + input + close;
  }
  
  return open + replaceClose(input, close, replace, closeIndex) + close;
}

// Optimized noop
const noop = (input) => typeof input === 'string' ? input : String(input || '');

// Pre-computed ANSI codes stored as frozen constants
const CODES = Object.freeze({
  // Reset
  reset: ['\x1b[0m', '\x1b[0m'],
  
  // Styles  
  bold: ['\x1b[1m', '\x1b[22m', '\x1b[22m\x1b[1m'],
  dim: ['\x1b[2m', '\x1b[22m', '\x1b[22m\x1b[2m'],
  italic: ['\x1b[3m', '\x1b[23m'],
  underline: ['\x1b[4m', '\x1b[24m'],
  blink: ['\x1b[5m', '\x1b[25m'],
  reverse: ['\x1b[7m', '\x1b[27m'],
  hidden: ['\x1b[8m', '\x1b[28m'],
  strikethrough: ['\x1b[9m', '\x1b[29m'],
  
  // Foreground colors
  black: ['\x1b[30m', '\x1b[39m'],
  red: ['\x1b[31m', '\x1b[39m'],
  green: ['\x1b[32m', '\x1b[39m'],
  yellow: ['\x1b[33m', '\x1b[39m'],
  blue: ['\x1b[34m', '\x1b[39m'],
  magenta: ['\x1b[35m', '\x1b[39m'],
  cyan: ['\x1b[36m', '\x1b[39m'],
  white: ['\x1b[37m', '\x1b[39m'],
  
  // Bright colors
  brightBlack: ['\x1b[90m', '\x1b[39m'],
  brightRed: ['\x1b[91m', '\x1b[39m'],
  brightGreen: ['\x1b[92m', '\x1b[39m'],
  brightYellow: ['\x1b[93m', '\x1b[39m'],
  brightBlue: ['\x1b[94m', '\x1b[39m'],
  brightMagenta: ['\x1b[95m', '\x1b[39m'],
  brightCyan: ['\x1b[96m', '\x1b[39m'],
  brightWhite: ['\x1b[97m', '\x1b[39m'],
  
  // Background colors
  bgBlack: ['\x1b[40m', '\x1b[49m'],
  bgRed: ['\x1b[41m', '\x1b[49m'],
  bgGreen: ['\x1b[42m', '\x1b[49m'],
  bgYellow: ['\x1b[43m', '\x1b[49m'],
  bgBlue: ['\x1b[44m', '\x1b[49m'],
  bgMagenta: ['\x1b[45m', '\x1b[49m'],
  bgCyan: ['\x1b[46m', '\x1b[49m'],
  bgWhite: ['\x1b[47m', '\x1b[49m'],
  
  // Bright background colors
  bgBrightBlack: ['\x1b[100m', '\x1b[49m'],
  bgBrightRed: ['\x1b[101m', '\x1b[49m'],
  bgBrightGreen: ['\x1b[102m', '\x1b[49m'],
  bgBrightYellow: ['\x1b[103m', '\x1b[49m'],
  bgBlueBright: ['\x1b[104m', '\x1b[49m'],
  bgBrightMagenta: ['\x1b[105m', '\x1b[49m'],
  bgBrightCyan: ['\x1b[106m', '\x1b[49m'],
  bgBrightWhite: ['\x1b[107m', '\x1b[49m'],
});

// Fast formatter creator using array destructuring
const makeFormatter = (codes) => {
  const [open, close, replace] = codes;
  return replace 
    ? (input) => formatter(input, open, close, replace)
    : (input) => formatter(input, open, close);
};

function createAnsiAurora(enabled = isColorSupported) {
  if (!enabled) {
    // Create noop object with same structure
    const noops = {};
    for (const key in CODES) {
      noops[key] = noop;
    }
    return Object.freeze({ isColorSupported: false, ...noops });
  }

  // Create formatters efficiently
  const formatters = {};
  for (const [key, codes] of Object.entries(CODES)) {
    formatters[key] = makeFormatter(codes);
  }

  return Object.freeze({
    isColorSupported: enabled,
    ...formatters
  });
}

const ansiAuroraFixed = createAnsiAurora();

export default ansiAuroraFixed;

// Destructure once for export
export const {
  reset, black, red, green, yellow, blue, magenta, cyan, white,
  brightBlack, brightRed, brightGreen, brightYellow, brightBlue, 
  brightMagenta, brightCyan, brightWhite,
  bgBlack, bgRed, bgGreen, bgYellow, bgBlue, bgMagenta, bgCyan, bgWhite,
  bgBrightBlack, bgBrightRed, bgBrightGreen, bgBrightYellow, 
  bgBlueBright, bgBrightMagenta, bgBrightCyan, bgBrightWhite,
  bold, dim, italic, underline, blink, reverse, hidden, strikethrough,
} = ansiAuroraFixed;

export { createAnsiAurora, replaceClose };