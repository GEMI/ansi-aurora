// ansiAurora.js - Ultra-fast ANSI color library with nested support
// Fixed nested color parsing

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
}

// Pre-computed reset code for faster access
const RESET_CODE = '\x1b[0m'

// Fast check for ANSI codes - single indexOf is faster than regex for detection
const hasAnsiCodes = (text) => text.indexOf('\x1b[') !== -1

// Fixed: Create enhanced color function with proper nested support
const createColorFunction = (colorCode) => (text) => {
  const textStr = String(text)
  
  // Fast path: if no ANSI codes detected, use simple concatenation
  if (!hasAnsiCodes(textStr)) {
    return colorCode + textStr + RESET_CODE
  }
  
  // Slow path: parse nested colors correctly
  // Split by ANSI codes while preserving them
  const ansiRegex = /(\x1b\[[0-9;]*m)/g
  const parts = textStr.split(ansiRegex)
  
  let result = ''
  let isInColoredSegment = false
  
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]
    
    if (!part) continue
    
    // Check if this part is an ANSI code
    if (ansiRegex.test(part)) {
      // Reset regex state for next iteration
      ansiRegex.lastIndex = 0
      
      result += part
      // Track if we're entering or exiting a colored segment
      isInColoredSegment = part !== RESET_CODE
    } else {
      // This is text content
      if (isInColoredSegment) {
        // Text is already colored, don't wrap it
        result += part
      } else {
        // Text is not colored, wrap it with our color
        result += colorCode + part + RESET_CODE
      }
    }
  }
  
  return result
}

// Create the ansiAurora object with enhanced functions
const ansiAurora = {
  reset: (text) => RESET_CODE + String(text) + RESET_CODE,
  
  // Basic colors - enhanced with nested support
  black: createColorFunction(codes.black),
  red: createColorFunction(codes.red),
  green: createColorFunction(codes.green),
  yellow: createColorFunction(codes.yellow),
  blue: createColorFunction(codes.blue),
  magenta: createColorFunction(codes.magenta),
  cyan: createColorFunction(codes.cyan),
  white: createColorFunction(codes.white),
  
  // Bright colors - enhanced with nested support
  brightBlack: createColorFunction(codes.brightBlack),
  brightRed: createColorFunction(codes.brightRed),
  brightGreen: createColorFunction(codes.brightGreen),
  brightYellow: createColorFunction(codes.brightYellow),
  brightBlue: createColorFunction(codes.brightBlue),
  brightMagenta: createColorFunction(codes.brightMagenta),
  brightCyan: createColorFunction(codes.brightCyan),
  brightWhite: createColorFunction(codes.brightWhite),
  
  // Background colors - enhanced with nested support
  bgBlack: createColorFunction(codes.bgBlack),
  bgRed: createColorFunction(codes.bgRed),
  bgGreen: createColorFunction(codes.bgGreen),
  bgYellow: createColorFunction(codes.bgYellow),
  bgBlue: createColorFunction(codes.bgBlue),
  bgMagenta: createColorFunction(codes.bgMagenta),
  bgCyan: createColorFunction(codes.bgCyan),
  bgWhite: createColorFunction(codes.bgWhite),
  
  // Bright background colors - enhanced with nested support
  bgBrightBlack: createColorFunction(codes.bgBrightBlack),
  bgBrightRed: createColorFunction(codes.bgBrightRed),
  bgBrightGreen: createColorFunction(codes.bgBrightGreen),
  bgBrightYellow: createColorFunction(codes.bgBrightYellow),
  bgBrightBlue: createColorFunction(codes.bgBrightBlue),
  bgBrightMagenta: createColorFunction(codes.bgBrightMagenta),
  bgBrightCyan: createColorFunction(codes.bgBrightCyan),
  bgBrightWhite: createColorFunction(codes.bgBrightWhite),
  
  // Modifiers - enhanced with nested support
  bold: createColorFunction(codes.bold),
  dim: createColorFunction(codes.dim),
  italic: createColorFunction(codes.italic),
  underline: createColorFunction(codes.underline),
  blink: createColorFunction(codes.blink),
  reverse: createColorFunction(codes.reverse),
  hidden: createColorFunction(codes.hidden),
  strikethrough: createColorFunction(codes.strikethrough)
}

// Export the color functions
export default ansiAurora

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
} = ansiAurora

// Export the codes object for reference
export { codes }