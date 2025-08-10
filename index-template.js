// Ultra-fast ANSI color library with template literals
// Optimized for maximum performance with minimal overhead

// Create color functions with template literals for maximum performance
// This approach uses template literals instead of string concatenation
const ansiAurora = {
  reset: (text) => `\x1b[0m${text}\x1b[0m`,
  black: (text) => `\x1b[30m${text}\x1b[0m`,
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
  magenta: (text) => `\x1b[35m${text}\x1b[0m`,
  cyan: (text) => `\x1b[36m${text}\x1b[0m`,
  white: (text) => `\x1b[37m${text}\x1b[0m`,
  
  brightBlack: (text) => `\x1b[90m${text}\x1b[0m`,
  brightRed: (text) => `\x1b[91m${text}\x1b[0m`,
  brightGreen: (text) => `\x1b[92m${text}\x1b[0m`,
  brightYellow: (text) => `\x1b[93m${text}\x1b[0m`,
  brightBlue: (text) => `\x1b[94m${text}\x1b[0m`,
  brightMagenta: (text) => `\x1b[95m${text}\x1b[0m`,
  brightCyan: (text) => `\x1b[96m${text}\x1b[0m`,
  brightWhite: (text) => `\x1b[97m${text}\x1b[0m`,
  
  bgBlack: (text) => `\x1b[40m${text}\x1b[0m`,
  bgRed: (text) => `\x1b[41m${text}\x1b[0m`,
  bgGreen: (text) => `\x1b[42m${text}\x1b[0m`,
  bgYellow: (text) => `\x1b[43m${text}\x1b[0m`,
  bgBlue: (text) => `\x1b[44m${text}\x1b[0m`,
  bgMagenta: (text) => `\x1b[45m${text}\x1b[0m`,
  bgCyan: (text) => `\x1b[46m${text}\x1b[0m`,
  bgWhite: (text) => `\x1b[47m${text}\x1b[0m`,
  
  bgBrightBlack: (text) => `\x1b[100m${text}\x1b[0m`,
  bgBrightRed: (text) => `\x1b[101m${text}\x1b[0m`,
  bgBrightGreen: (text) => `\x1b[102m${text}\x1b[0m`,
  bgBrightYellow: (text) => `\x1b[103m${text}\x1b[0m`,
  bgBrightBlue: (text) => `\x1b[104m${text}\x1b[0m`,
  bgBrightMagenta: (text) => `\x1b[105m${text}\x1b[0m`,
  bgBrightCyan: (text) => `\x1b[106m${text}\x1b[0m`,
  bgBrightWhite: (text) => `\x1b[107m${text}\x1b[0m`,
  
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
  dim: (text) => `\x1b[2m${text}\x1b[0m`,
  italic: (text) => `\x1b[3m${text}\x1b[0m`,
  underline: (text) => `\x1b[4m${text}\x1b[0m`,
  blink: (text) => `\x1b[5m${text}\x1b[0m`,
  reverse: (text) => `\x1b[7m${text}\x1b[0m`,
  hidden: (text) => `\x1b[8m${text}\x1b[0m`,
  strikethrough: (text) => `\x1b[9m${text}\x1b[0m`
};

export default ansiAurora;
