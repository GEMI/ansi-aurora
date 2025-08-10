// Ultra-fast ANSI color library with chalk-like raw performance
// Optimized for maximum speed with inline functions and direct string operations

// ANSI escape codes - pre-computed for maximum speed
const codes = {
  reset: '\x1b[0m',
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  brightBlack: '\x1b[90m',
  brightRed: '\x1b[91m',
  brightGreen: '\x1b[92m',
  brightYellow: '\x1b[93m',
  brightBlue: '\x1b[94m',
  brightMagenta: '\x1b[95m',
  brightCyan: '\x1b[96m',
  brightWhite: '\x1b[97m',
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m',
  bgBrightBlack: '\x1b[100m',
  bgBrightRed: '\x1b[101m',
  bgBrightGreen: '\x1b[102m',
  bgBrightYellow: '\x1b[103m',
  bgBrightBlue: '\x1b[104m',
  bgBrightMagenta: '\x1b[105m',
  bgBrightCyan: '\x1b[106m',
  bgBrightWhite: '\x1b[107m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  italic: '\x1b[3m',
  underline: '\x1b[4m',
  blink: '\x1b[5m',
  reverse: '\x1b[7m',
  hidden: '\x1b[8m',
  strikethrough: '\x1b[9m'
};

// Pre-computed reset code for faster access
const RESET_CODE = '\x1b[0m';

// Create the ansiAurora object with inline functions for maximum performance
const ansiAurora = {
  reset: (text) => '\x1b[0m' + String(text) + '\x1b[0m',
  
  // Basic colors - inline for maximum speed
  black: (text) => '\x1b[30m' + String(text) + RESET_CODE,
  red: (text) => '\x1b[31m' + String(text) + RESET_CODE,
  green: (text) => '\x1b[32m' + String(text) + RESET_CODE,
  yellow: (text) => '\x1b[33m' + String(text) + RESET_CODE,
  blue: (text) => '\x1b[34m' + String(text) + RESET_CODE,
  magenta: (text) => '\x1b[35m' + String(text) + RESET_CODE,
  cyan: (text) => '\x1b[36m' + String(text) + RESET_CODE,
  white: (text) => '\x1b[37m' + String(text) + RESET_CODE,
  
  // Bright colors - inline for maximum speed
  brightBlack: (text) => '\x1b[90m' + String(text) + RESET_CODE,
  brightRed: (text) => '\x1b[91m' + String(text) + RESET_CODE,
  brightGreen: (text) => '\x1b[92m' + String(text) + RESET_CODE,
  brightYellow: (text) => '\x1b[93m' + String(text) + RESET_CODE,
  brightBlue: (text) => '\x1b[94m' + String(text) + RESET_CODE,
  brightMagenta: (text) => '\x1b[95m' + String(text) + RESET_CODE,
  brightCyan: (text) => '\x1b[96m' + String(text) + RESET_CODE,
  brightWhite: (text) => '\x1b[97m' + String(text) + RESET_CODE,
  
  // Background colors - inline for maximum speed
  bgBlack: (text) => '\x1b[40m' + String(text) + RESET_CODE,
  bgRed: (text) => '\x1b[41m' + String(text) + RESET_CODE,
  bgGreen: (text) => '\x1b[42m' + String(text) + RESET_CODE,
  bgYellow: (text) => '\x1b[43m' + String(text) + RESET_CODE,
  bgBlue: (text) => '\x1b[44m' + String(text) + RESET_CODE,
  bgMagenta: (text) => '\x1b[45m' + String(text) + RESET_CODE,
  bgCyan: (text) => '\x1b[46m' + String(text) + RESET_CODE,
  bgWhite: (text) => '\x1b[47m' + String(text) + RESET_CODE,
  
  // Bright background colors - inline for maximum speed
  bgBrightBlack: (text) => '\x1b[100m' + String(text) + RESET_CODE,
  bgBrightRed: (text) => '\x1b[101m' + String(text) + RESET_CODE,
  bgBrightGreen: (text) => '\x1b[102m' + String(text) + RESET_CODE,
  bgBrightYellow: (text) => '\x1b[103m' + String(text) + RESET_CODE,
  bgBrightBlue: (text) => '\x1b[104m' + String(text) + RESET_CODE,
  bgBrightMagenta: (text) => '\x1b[105m' + String(text) + RESET_CODE,
  bgBrightCyan: (text) => '\x1b[106m' + String(text) + RESET_CODE,
  bgBrightWhite: (text) => '\x1b[107m' + String(text) + RESET_CODE,
  
  // Modifiers - inline for maximum speed
  bold: (text) => '\x1b[1m' + String(text) + RESET_CODE,
  dim: (text) => '\x1b[2m' + String(text) + RESET_CODE,
  italic: (text) => '\x1b[3m' + String(text) + RESET_CODE,
  underline: (text) => '\x1b[4m' + String(text) + RESET_CODE,
  blink: (text) => '\x1b[5m' + String(text) + RESET_CODE,
  reverse: (text) => '\x1b[7m' + String(text) + RESET_CODE,
  hidden: (text) => '\x1b[8m' + String(text) + RESET_CODE,
  strikethrough: (text) => '\x1b[9m' + String(text) + RESET_CODE
};

// Export the color functions
export default ansiAurora;

// Also export individual functions for direct access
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
  bgBrightBlue,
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
  strikethrough
} = ansiAurora;

// Export the codes object for reference
export { codes };
