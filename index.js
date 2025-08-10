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

// Elite technique: Picocolors-style single-pass replacement algorithm
const replaceClose = (textString, close, replace, index) => {
  let result = "";
  let cursor = 0;

  do {
    result += textString.slice(cursor, index) + replace;
    cursor = index + close.length;
    index = textString.indexOf(close, cursor);
  } while (~index);

  return result + textString.slice(cursor);
};

function formatter(input, open, close, replace = open) {
  const string = "" + input;
  const index = string.indexOf(close, open.length);
  return ~index
    ? open + replaceClose(string, close, replace, index) + close
    : open + string + close;
}

function noop(input) {
  return input == null ? "" : input;
}

function createAnsiAurora(enabled = isColorSupported) {
  if (!enabled) {
    return {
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
    };
  }

  return {
    isColorSupported: enabled,
    reset: (input) => formatter(input, "\x1b[0m", "\x1b[0m"),
    bold: (input) =>
      formatter(input, "\x1b[1m", "\x1b[22m", "\x1b[22m\x1b[1m"),
    dim: (input) =>
      formatter(input, "\x1b[2m", "\x1b[22m", "\x1b[22m\x1b[2m"),
    italic: (input) => formatter(input, "\x1b[3m", "\x1b[23m"),
    underline: (input) => formatter(input, "\x1b[4m", "\x1b[24m"),
    blink: (input) => formatter(input, "\x1b[5m", "\x1b[25m"),
    reverse: (input) => formatter(input, "\x1b[7m", "\x1b[27m"),
    hidden: (input) => formatter(input, "\x1b[8m", "\x1b[28m"),
    strikethrough: (input) =>
      formatter(input, "\x1b[9m", "\x1b[29m"),
    black: (input) => formatter(input, "\x1b[30m", "\x1b[39m"),
    red: (input) => formatter(input, "\x1b[31m", "\x1b[39m"),
    green: (input) => formatter(input, "\x1b[32m", "\x1b[39m"),
    yellow: (input) => formatter(input, "\x1b[33m", "\x1b[39m"),
    blue: (input) => formatter(input, "\x1b[34m", "\x1b[39m"),
    magenta: (input) => formatter(input, "\x1b[35m", "\x1b[39m"),
    cyan: (input) => formatter(input, "\x1b[36m", "\x1b[39m"),
    white: (input) => formatter(input, "\x1b[37m", "\x1b[39m"),
    brightBlack: (input) => formatter(input, "\x1b[90m", "\x1b[39m"),
    brightRed: (input) => formatter(input, "\x1b[91m", "\x1b[39m"),
    brightGreen: (input) => formatter(input, "\x1b[92m", "\x1b[39m"),
    brightYellow: (input) =>
      formatter(input, "\x1b[93m", "\x1b[39m"),
    brightBlue: (input) => formatter(input, "\x1b[94m", "\x1b[39m"),
    brightMagenta: (input) =>
      formatter(input, "\x1b[95m", "\x1b[39m"),
    brightCyan: (input) => formatter(input, "\x1b[96m", "\x1b[39m"),
    brightWhite: (input) => formatter(input, "\x1b[97m", "\x1b[39m"),
    bgBlack: (input) => formatter(input, "\x1b[40m", "\x1b[49m"),
    bgRed: (input) => formatter(input, "\x1b[41m", "\x1b[49m"),
    bgGreen: (input) => formatter(input, "\x1b[42m", "\x1b[49m"),
    bgYellow: (input) => formatter(input, "\x1b[43m", "\x1b[49m"),
    bgBlue: (input) => formatter(input, "\x1b[44m", "\x1b[49m"),
    bgMagenta: (input) => formatter(input, "\x1b[45m", "\x1b[49m"),
    bgCyan: (input) => formatter(input, "\x1b[46m", "\x1b[49m"),
    bgWhite: (input) => formatter(input, "\x1b[47m", "\x1b[49m"),
    bgBrightBlack: (input) =>
      formatter(input, "\x1b[100m", "\x1b[49m"),
    bgBrightRed: (input) =>
      formatter(input, "\x1b[101m", "\x1b[49m"),
    bgBrightGreen: (input) =>
      formatter(input, "\x1b[102m", "\x1b[49m"),
    bgBrightYellow: (input) =>
      formatter(input, "\x1b[103m", "\x1b[49m"),
    bgBlueBright: (input) =>
      formatter(input, "\x1b[104m", "\x1b[49m"),
    bgBrightMagenta: (input) =>
      formatter(input, "\x1b[105m", "\x1b[49m"),
    bgBrightCyan: (input) =>
      formatter(input, "\x1b[106m", "\x1b[49m"),
    bgBrightWhite: (input) =>
      formatter(input, "\x1b[107m", "\x1b[49m"),
  };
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
