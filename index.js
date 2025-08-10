// Ultra-fast ANSI color library with chalk-like raw performance
// Implements simple nesting with \x1b[0m resets and string conversion for falsy values

// ANSI escape codes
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

// Helper function to handle falsy values (chalk-like behavior)
function handleFalsy(text) {
  // Convert all falsy values to strings for chalk-like compatibility
  return String(text);
}

// Helper function to create color functions with \x1b[0m resets
function createColorFunction(openCode) {
  return (text) => {
    const processedText = handleFalsy(text);
    return openCode + processedText + codes.reset;
  };
}

// Helper function to create modifier functions with \x1b[0m resets
function createModifierFunction(openCode) {
  return (text) => {
    const processedText = handleFalsy(text);
    return openCode + processedText + codes.reset;
  };
}

// Create the ansiAurora object with chalk-like behavior
const ansiAurora = {
  reset: (text) => {
    const processedText = handleFalsy(text);
    return codes.reset + processedText + codes.reset;
  },
  
  // Basic colors
  black: createColorFunction(codes.black),
  red: createColorFunction(codes.red),
  green: createColorFunction(codes.green),
  yellow: createColorFunction(codes.yellow),
  blue: createColorFunction(codes.blue),
  magenta: createColorFunction(codes.magenta),
  cyan: createColorFunction(codes.cyan),
  white: createColorFunction(codes.white),
  
  // Bright colors
  brightBlack: createColorFunction(codes.brightBlack),
  brightRed: createColorFunction(codes.brightRed),
  brightGreen: createColorFunction(codes.brightGreen),
  brightYellow: createColorFunction(codes.brightYellow),
  brightBlue: createColorFunction(codes.brightBlue),
  brightMagenta: createColorFunction(codes.brightMagenta),
  brightCyan: createColorFunction(codes.brightCyan),
  brightWhite: createColorFunction(codes.brightWhite),
  
  // Background colors
  bgBlack: createColorFunction(codes.bgBlack),
  bgRed: createColorFunction(codes.bgRed),
  bgGreen: createColorFunction(codes.bgGreen),
  bgYellow: createColorFunction(codes.bgYellow),
  bgBlue: createColorFunction(codes.bgBlue),
  bgMagenta: createColorFunction(codes.bgMagenta),
  bgCyan: createColorFunction(codes.bgCyan),
  bgWhite: createColorFunction(codes.bgWhite),
  
  // Bright background colors
  bgBrightBlack: createColorFunction(codes.bgBrightBlack),
  bgBrightRed: createColorFunction(codes.bgBrightRed),
  bgBrightGreen: createColorFunction(codes.bgBrightGreen),
  bgBrightYellow: createColorFunction(codes.bgBrightYellow),
  bgBrightBlue: createColorFunction(codes.bgBrightBlue),
  bgBrightMagenta: createColorFunction(codes.bgBrightMagenta),
  bgBrightCyan: createColorFunction(codes.bgBrightCyan),
  bgBrightWhite: createColorFunction(codes.bgBrightWhite),
  
  // Modifiers
  bold: createModifierFunction(codes.bold),
  dim: createModifierFunction(codes.dim),
  italic: createModifierFunction(codes.italic),
  underline: createModifierFunction(codes.underline),
  blink: createModifierFunction(codes.blink),
  reverse: createModifierFunction(codes.reverse),
  hidden: createModifierFunction(codes.hidden),
  strikethrough: createModifierFunction(codes.strikethrough)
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
