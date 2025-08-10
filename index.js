const p = typeof process !== 'undefined' ? process : {}
const argv = p.argv || []
const env = p.env || {}

const isColorSupported = 
  !(!!env.NO_COLOR || argv.includes("--no-color")) &&
  (!!env.FORCE_COLOR || argv.includes("--color") || 
   p.platform === "win32" || 
   ((p.stdout || {}).isTTY && env.TERM !== "dumb") || 
   !!env.CI)

// Elite optimization: Pre-computed ANSI codes with proper close codes
const codes = {
  // Foreground colors with proper close codes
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
  
  // Bright backgrounds
  bgBrightBlack: ['\x1b[100m', '\x1b[49m'],
  bgBrightRed: ['\x1b[101m', '\x1b[49m'],
  bgBrightGreen: ['\x1b[102m', '\x1b[49m'],
  bgBrightYellow: ['\x1b[103m', '\x1b[49m'],
  bgBrightBlue: ['\x1b[104m', '\x1b[49m'],
  bgBrightMagenta: ['\x1b[105m', '\x1b[49m'],
  bgBrightCyan: ['\x1b[106m', '\x1b[49m'],
  bgBrightWhite: ['\x1b[107m', '\x1b[49m'],
  
  // Modifiers with proper close codes
  bold: ['\x1b[1m', '\x1b[22m'],
  dim: ['\x1b[2m', '\x1b[22m'],
  italic: ['\x1b[3m', '\x1b[23m'],
  underline: ['\x1b[4m', '\x1b[24m'],
  blink: ['\x1b[5m', '\x1b[25m'],
  reverse: ['\x1b[7m', '\x1b[27m'],
  hidden: ['\x1b[8m', '\x1b[28m'],
  strikethrough: ['\x1b[9m', '\x1b[29m'],
  
  // Special reset
  reset: ['\x1b[0m', '\x1b[0m']
}

// Elite technique: Picocolors-style single-pass replacement algorithm
const replaceClose = (string, close, replace, index) => {
  let result = ""
  let cursor = 0
  
  do {
    result += string.substring(cursor, index) + replace
    cursor = index + close.length
    index = string.indexOf(close, cursor)
  } while (~index) // Bitwise optimization from picocolors
  
  return result + string.substring(cursor)
}

// Elite formatter combining picocolors algorithm with V8 optimizations
const createUltraFormatter = (open, close, replace = open) => {
  const openLength = open.length
  const closeLength = close.length
  
  // Return optimized function with closure over constants
  return (input) => {
    const string = String(input) // Fast coercion like picocolors
    const stringLength = string.length
    
    // Elite optimization: Early returns for common cases
    if (stringLength === 0) return open + close
    if (stringLength < 4) return open + string + close
    
    // Elite optimization: Fast indexOf check starting after open code
    const index = string.indexOf(close, openLength)
    
    // Picocolors bitwise trick: ~index is falsy only when index is -1
    return ~index
      ? open + replaceClose(string, close, replace, index) + close
      : open + string + close
  }
}

// Elite optimization: Specialized functions for modifiers with restart capability
const createModifierFormatter = (open, close) => {
  // For modifiers like bold, we want to restart the same formatting after nested content
  const replace = close + open // Close current, restart same
  return createUltraFormatter(open, close, replace)
}

// Elite factory function combining all techniques
const createAnsiAurora = (enabled = isColorSupported) => {
  // When disabled, return ultra-fast no-op functions
  if (!enabled) {
    const noop = (input) => String(input)
    return {
      isColorSupported: false,
      // Generate all color functions as no-ops
      ...Object.keys(codes).reduce((acc, key) => {
        acc[key] = noop
        return acc
      }, {})
    }
  }
  
  // When enabled, create optimized formatters
  const formatters = {}
  
  // Create formatters for each color/style
  Object.entries(codes).forEach(([name, [open, close]]) => {
    if (name === 'reset') {
      // Special case for reset
      formatters[name] = (input) => close + String(input) + close
    } else if (name.startsWith('bold') || name.startsWith('dim') || 
               name.startsWith('italic') || name.startsWith('underline') ||
               name.startsWith('blink') || name.startsWith('reverse') ||
               name.startsWith('hidden') || name.startsWith('strikethrough')) {
      // Modifiers should restart themselves after nested content
      formatters[name] = createModifierFormatter(open, close)
    } else {
      // Colors should restart themselves after nested content of same type
      const replace = close + open
      formatters[name] = createUltraFormatter(open, close, replace)
    }
  })
  
  return {
    isColorSupported: true,
    ...formatters
  }
}

// Elite optimization: Hot function specialization for most used colors
const createSpecializedRed = (enabled) => {
  if (!enabled) return (input) => String(input)
  
  // Inline the most common case for maximum performance
  const RED_OPEN = '\x1b[31m'
  const RED_CLOSE = '\x1b[39m'
  const RED_REPLACE = '\x1b[39m\x1b[31m'
  
  return (input) => {
    const string = String(input)
    const len = string.length
    
    if (len === 0) return RED_OPEN + RED_CLOSE
    if (len < 4) return RED_OPEN + string + RED_CLOSE
    
    const index = string.indexOf(RED_CLOSE, 5) // 5 is length of RED_OPEN
    return ~index
      ? RED_OPEN + replaceClose(string, RED_CLOSE, RED_REPLACE, index) + RED_CLOSE
      : RED_OPEN + string + RED_CLOSE
  }
}

// Create the main library instance
const ansiAuroraFixed = createAnsiAurora()

// Elite optimization: Override hot colors with specialized versions
ansiAuroraFixed.red = createSpecializedRed(isColorSupported)

// Export with tree-shaking support
export default ansiAuroraFixed

export const {
  reset, black, red, green, yellow, blue, magenta, cyan, white,
  brightBlack, brightRed, brightGreen, brightYellow, brightBlue, brightMagenta, brightCyan, brightWhite,
  bgBlack, bgRed, bgGreen, bgYellow, bgBlue, bgMagenta, bgCyan, bgWhite,
  bgBrightBlack, bgBrightRed, bgBrightGreen, bgBrightYellow, bgBrightBlue, bgBrightMagenta, bgBrightCyan, bgBrightWhite,
  bold, dim, italic, underline, blink, reverse, hidden, strikethrough,
} = ansiAuroraFixed

// Export factory for custom instances
export { createAnsiAurora, codes }