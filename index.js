const p = typeof process !== 'undefined' ? process : {}
const argv = p.argv || []
const env = p.env || {}

const isColorSupported = 
  !(!!env.NO_COLOR || argv.includes("--no-color")) &&
  (!!env.FORCE_COLOR || argv.includes("--color") || 
   p.platform === "win32" || 
   ((p.stdout || {}).isTTY && env.TERM !== "dumb") || 
   !!env.CI)

// Elite technique: Picocolors-style single-pass replacement algorithm
const replaceClose = (textString, close, replace, index) => {
  let result = ""
  let cursor = 0

  if (index === -1) {
    return result + textString.slice(cursor)
  }

  do {
    result += textString.slice(cursor, index) + replace
    cursor = index + close.length
    index = textString.indexOf(close, cursor)
  } while (~index) // Bitwise optimization from picocolors
  
  return result + textString.slice(cursor)
}

// Elite formatter combining picocolors algorithm with V8 optimizations
const createUltraFormatter = (open, close, replace = open) => {
  return (input) => {
    const string = "" + input

    const index = string.indexOf(close, open.length)
    return ~index
      ? open + replaceClose(string, close, replace, index) + close
      : open + string + close
  }
}



const createAnsiAurora = (enabled = isColorSupported) => {
  const f = enabled ? createUltraFormatter : () => String;
  return {
    isColorSupported: enabled,
    reset: f('\x1b[0m', '\x1b[0m'),
    bold: f('\x1b[1m', '\x1b[22m', '\x1b[22m\x1b[1m'),
    dim: f('\x1b[2m', '\x1b[22m', '\x1b[22m\x1b[2m'),
    italic: f('\x1b[3m', '\x1b[23m'),
    underline: f('\x1b[4m', '\x1b[24m'),
    blink: f('\x1b[5m', '\x1b[25m'),
    reverse: f('\x1b[7m', '\x1b[27m'),
    hidden: f('\x1b[8m', '\x1b[28m'),
    strikethrough: f('\x1b[9m', '\x1b[29m'),
    black: f('\x1b[30m', '\x1b[39m'),
    red: f('\x1b[31m', '\x1b[39m'),
    green: f('\x1b[32m', '\x1b[39m'),
    yellow: f('\x1b[33m', '\x1b[39m'),
    blue: f('\x1b[34m', '\x1b[39m'),
    magenta: f('\x1b[35m', '\x1b[39m'),
    cyan: f('\x1b[36m', '\x1b[39m'),
    white: f('\x1b[37m', '\x1b[39m'),
    brightBlack: f('\x1b[90m', '\x1b[39m'),
    brightRed: f('\x1b[91m', '\x1b[39m'),
    brightGreen: f('\x1b[92m', '\x1b[39m'),
    brightYellow: f('\x1b[93m', '\x1b[39m'),
    brightBlue: f('\x1b[94m', '\x1b[39m'),
    brightMagenta: f('\x1b[95m', '\x1b[39m'),
    brightCyan: f('\x1b[96m', '\x1b[39m'),
    brightWhite: f('\x1b[97m', '\x1b[39m'),
    bgBlack: f('\x1b[40m', '\x1b[49m'),
    bgRed: f('\x1b[41m', '\x1b[49m'),
    bgGreen: f('\x1b[42m', '\x1b[49m'),
    bgYellow: f('\x1b[43m', '\x1b[49m'),
    bgBlue: f('\x1b[44m', '\x1b[49m'),
    bgMagenta: f('\x1b[45m', '\x1b[49m'),
    bgCyan: f('\x1b[46m', '\x1b[49m'),
    bgWhite: f('\x1b[47m', '\x1b[49m'),
    bgBrightBlack: f('\x1b[100m', '\x1b[49m'),
    bgBrightRed: f('\x1b[101m', '\x1b[49m'),
    bgBrightGreen: f('\x1b[102m', '\x1b[49m'),
    bgBrightYellow: f('\x1b[103m', '\x1b[49m'),
    bgBlueBright: f('\x1b[104m', '\x1b[49m'),
    bgBrightMagenta: f('\x1b[105m', '\x1b[49m'),
    bgBrightCyan: f('\x1b[106m', '\x1b[49m'),
    bgBrightWhite: f('\x1b[107m', '\x1b[49m'),
  };
};

const ansiAuroraFixed = createAnsiAurora();

export default ansiAuroraFixed;

export const {
  reset, black, red, green, yellow, blue, magenta, cyan, white,
  brightBlack, brightRed, brightGreen, brightYellow, brightBlue, brightMagenta, brightCyan, brightWhite,
  bgBlack, bgRed, bgGreen, bgYellow, bgBlue, bgMagenta, bgCyan, bgWhite,
  bgBrightBlack, bgBrightRed, bgBrightGreen, bgBrightYellow, bgBlueBright, bgBrightMagenta, bgBrightCyan, bgBrightWhite,
  bold, dim, italic, underline, blink, reverse, hidden, strikethrough,
} = ansiAuroraFixed;

export { createAnsiAurora, replaceClose };