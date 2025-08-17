// Re-export everything from the new modular structure
export {
  stripColor,
  supportsColor,
  getSupportsColor,
  createAurora,
  aurora,
  auroraStderr,
} from './src/core.js';

// Re-export all colors
export {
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
  bgBrightBlue,
  bgBrightMagenta,
  bgBrightCyan,
  bgBrightWhite,
  hex,
  bgHex,
  ansi256,
  bgAnsi256,
  rgb,
  bgRgb,
  hsl,
  bgHsl,
  hsv,
  bgHsv,
  hwb,
  bgHwb,
  ansi,
  bgAnsi,
  // Chalk-compatible bright color aliases
  redBright,
  greenBright,
  yellowBright,
  blueBright,
  magentaBright,
  cyanBright,
  whiteBright,
  blackBright,
  // Chalk-compatible background bright aliases
  bgRedBright,
  bgGreenBright,
  bgYellowBright,
  bgBlueBright,
  bgMagentaBright,
  bgCyanBright,
  bgWhiteBright,
  bgBlackBright,
} from './src/colors.js';

// Re-export all styles
export {
  reset,
  bold,
  dim,
  italic,
  underline,
  blink,
  reverse,
  hidden,
  strikethrough,
  // Chalk-compatible style alias
  inverse,
} from './src/styles.js';

// Re-export core utilities for backward compatibility
export { createFormatter, replaceClose } from './src/core.js';

// Import and create the default instance for backward compatibility
import {
  createColorFunctions,
  redBright,
  greenBright,
  yellowBright,
  blueBright,
  magentaBright,
  cyanBright,
  whiteBright,
  blackBright,
  bgRedBright,
  bgGreenBright,
  bgYellowBright,
  bgBlueBright,
  bgMagentaBright,
  bgCyanBright,
  bgWhiteBright,
  bgBlackBright,
  hex,
  bgHex,
  rgb,
  bgRgb,
  hsl,
  bgHsl,
  hsv,
  bgHsv,
  hwb,
  bgHwb,
  ansi256,
  bgAnsi256,
  ansi,
  bgAnsi,
} from './src/colors.js';
import { createStyleFunctions, inverse } from './src/styles.js';
import {
  isColorSupported,
  ANSI_CODES,
  detectColorLevel,
  getSupportsColor,
  createAurora,
} from './src/core.js';

// Chalk-compatible Instance class
export class Instance {
  constructor(options = {}) {
    const level = options.level ?? detectColorLevel();
    const enabled = level > 0;

    // Add all color and style functions
    const colors = createColorFunctions(enabled);
    const styles = createStyleFunctions(enabled);

    Object.assign(this, colors);
    Object.assign(this, styles);

    // Add chalk-compatible aliases
    this.redBright = redBright;
    this.greenBright = greenBright;
    this.yellowBright = yellowBright;
    this.blueBright = blueBright;
    this.magentaBright = magentaBright;
    this.cyanBright = cyanBright;
    this.whiteBright = whiteBright;
    this.blackBright = blackBright;
    this.bgRedBright = bgRedBright;
    this.bgGreenBright = bgGreenBright;
    this.bgYellowBright = bgYellowBright;
    this.bgBlueBright = bgBlueBright;
    this.bgMagentaBright = bgMagentaBright;
    this.bgCyanBright = bgCyanBright;
    this.bgWhiteBright = bgWhiteBright;
    this.bgBlackBright = bgBlackBright;
    this.inverse = inverse;

    // Add advanced color methods
    this.hex = hex;
    this.bgHex = bgHex;
    this.rgb = rgb;
    this.bgRgb = bgRgb;
    this.hsl = hsl;
    this.bgHsl = bgHsl;
    this.hsv = hsv;
    this.bgHsv = bgHsv;
    this.hwb = hwb;
    this.bgHwb = bgHwb;
    this.ansi256 = ansi256;
    this.bgAnsi256 = bgAnsi256;
    this.ansi = ansi;
    this.bgAnsi = bgAnsi;

    // Chalk-compatible properties
    this.level = level;
    this.supportsColor = enabled ? getSupportsColor() : false;
    this.isColorSupported = enabled;
  }
}

function createAnsiAurora(enabled = isColorSupported) {
  const colors = createColorFunctions(enabled);
  const styles = createStyleFunctions(enabled);
  const level = enabled ? detectColorLevel() : 0;

  const instance = {
    isColorSupported: enabled,
    // Chalk-compatible properties
    level: level,
    supportsColor: enabled ? getSupportsColor() : false,

    // Chalk-compatible Instance constructor
    Instance: Instance,
    constructor: Instance, // Add constructor before freezing

    ...colors,
    ...styles,

    // Add chalk-compatible aliases
    redBright,
    greenBright,
    yellowBright,
    blueBright,
    magentaBright,
    cyanBright,
    whiteBright,
    blackBright,
    bgRedBright,
    bgGreenBright,
    bgYellowBright,
    bgBlueBright,
    bgMagentaBright,
    bgCyanBright,
    bgWhiteBright,
    bgBlackBright,
    inverse,

    // Add advanced color methods
    hex,
    bgHex,
    rgb,
    bgRgb,
    hsl,
    bgHsl,
    hsv,
    bgHsv,
    hwb,
    bgHwb,
    ansi256,
    bgAnsi256,
    ansi,
    bgAnsi,
  };

  return Object.freeze(instance);
}

const ansiAurora = createAnsiAurora();

export default ansiAurora;

// Legacy exports for backward compatibility
export { createAnsiAurora };

// =============== LAZY BUILDER (opt-in, zero-scan rendering) ===============

const LAZY_BRAND = Symbol('ansi-aurora-lazy');

const createLazyNode = (type, value) => ({ type, value });

const createLazyString = root => {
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

const isLazyString = value => !!(value && value[LAZY_BRAND]);

const asLazyNode = input =>
  isLazyString(input) ? input._root : createLazyNode('text', `${input}`);

const makeStyle = (open, close) => ({ open, close, groupKey: close });

// ===================== OPTIMIZED LAZY CHAINABLE API =====================
// Hybrid approach: Fast path for simple operations, Strategy Pattern for chaining

const LAZY_STYLES = {
  reset: { open: ANSI_CODES.RESET, close: ANSI_CODES.RESET },
  bold: { open: ANSI_CODES.BOLD_OPEN, close: ANSI_CODES.BOLD_CLOSE },
  dim: { open: ANSI_CODES.DIM_OPEN, close: ANSI_CODES.DIM_CLOSE },
  italic: { open: ANSI_CODES.ITALIC_OPEN, close: ANSI_CODES.ITALIC_CLOSE },
  underline: { open: ANSI_CODES.UNDERLINE_OPEN, close: ANSI_CODES.UNDERLINE_CLOSE },
  blink: { open: ANSI_CODES.BLINK_OPEN, close: ANSI_CODES.BLINK_CLOSE },
  reverse: { open: ANSI_CODES.REVERSE_OPEN, close: ANSI_CODES.REVERSE_CLOSE },
  hidden: { open: ANSI_CODES.HIDDEN_OPEN, close: ANSI_CODES.HIDDEN_CLOSE },
  strikethrough: { open: ANSI_CODES.STRIKETHROUGH_OPEN, close: ANSI_CODES.STRIKETHROUGH_CLOSE },
  black: { open: ANSI_CODES.BLACK, close: ANSI_CODES.FG_RESET },
  red: { open: ANSI_CODES.RED, close: ANSI_CODES.FG_RESET },
  green: { open: ANSI_CODES.GREEN, close: ANSI_CODES.FG_RESET },
  yellow: { open: ANSI_CODES.YELLOW, close: ANSI_CODES.FG_RESET },
  blue: { open: ANSI_CODES.BLUE, close: ANSI_CODES.FG_RESET },
  magenta: { open: ANSI_CODES.MAGENTA, close: ANSI_CODES.FG_RESET },
  cyan: { open: ANSI_CODES.CYAN, close: ANSI_CODES.FG_RESET },
  white: { open: ANSI_CODES.WHITE, close: ANSI_CODES.FG_RESET },
  gray: { open: ANSI_CODES.BRIGHT_BLACK, close: ANSI_CODES.FG_RESET },
  grey: { open: ANSI_CODES.BRIGHT_BLACK, close: ANSI_CODES.FG_RESET },
  brightBlack: { open: ANSI_CODES.BRIGHT_BLACK, close: ANSI_CODES.FG_RESET },
  brightRed: { open: ANSI_CODES.BRIGHT_RED, close: ANSI_CODES.FG_RESET },
  brightGreen: { open: ANSI_CODES.BRIGHT_GREEN, close: ANSI_CODES.FG_RESET },
  brightYellow: { open: ANSI_CODES.BRIGHT_YELLOW, close: ANSI_CODES.FG_RESET },
  brightBlue: { open: ANSI_CODES.BRIGHT_BLUE, close: ANSI_CODES.FG_RESET },
  brightMagenta: { open: ANSI_CODES.BRIGHT_MAGENTA, close: ANSI_CODES.FG_RESET },
  brightCyan: { open: ANSI_CODES.BRIGHT_CYAN, close: ANSI_CODES.FG_RESET },
  brightWhite: { open: ANSI_CODES.BRIGHT_WHITE, close: ANSI_CODES.FG_RESET },
  bgBlack: { open: ANSI_CODES.BG_BLACK, close: ANSI_CODES.BG_RESET },
  bgRed: { open: ANSI_CODES.BG_RED, close: ANSI_CODES.BG_RESET },
  bgGreen: { open: ANSI_CODES.BG_GREEN, close: ANSI_CODES.BG_RESET },
  bgYellow: { open: ANSI_CODES.BG_YELLOW, close: ANSI_CODES.BG_RESET },
  bgBlue: { open: ANSI_CODES.BG_BLUE, close: ANSI_CODES.BG_RESET },
  bgMagenta: { open: ANSI_CODES.BG_MAGENTA, close: ANSI_CODES.BG_RESET },
  bgCyan: { open: ANSI_CODES.BG_CYAN, close: ANSI_CODES.BG_RESET },
  bgWhite: { open: ANSI_CODES.BG_WHITE, close: ANSI_CODES.BG_RESET },
  bgBrightBlack: { open: ANSI_CODES.BG_BRIGHT_BLACK, close: ANSI_CODES.BG_RESET },
  bgBrightRed: { open: ANSI_CODES.BG_BRIGHT_RED, close: ANSI_CODES.BG_RESET },
  bgBrightGreen: { open: ANSI_CODES.BG_BRIGHT_GREEN, close: ANSI_CODES.BG_RESET },
  bgBrightYellow: { open: ANSI_CODES.BG_BRIGHT_YELLOW, close: ANSI_CODES.BG_RESET },
  bgBlueBright: { open: ANSI_CODES.BG_BRIGHT_BLUE, close: ANSI_CODES.BG_RESET },
  bgBrightMagenta: { open: ANSI_CODES.BG_BRIGHT_MAGENTA, close: ANSI_CODES.BG_RESET },
  bgBrightCyan: { open: ANSI_CODES.BG_BRIGHT_CYAN, close: ANSI_CODES.BG_RESET },
  bgBrightWhite: { open: ANSI_CODES.BG_BRIGHT_WHITE, close: ANSI_CODES.BG_RESET },
};

// Pre-computed combined styles cache for common patterns
const COMBINED_CACHE = new Map();

// Helper function to cache property values for performance
function cacheProperty(obj, propName, value) {
  Object.defineProperty(obj, propName, {
    value,
    writable: false,
    enumerable: false,
    configurable: false,
  });
}

// Helper function for cache lookup and creation pattern (unused but kept for potential future use)
// function getCachedOrCreate(cache, key, factory) {
//   const cached = cache.get(key);
//   if (cached) return cached;
//
//   const result = factory();
//   cache.set(key, result);
//   return result;
// }

/**
 * Creates a chainable lazy formatter using Strategy Pattern for optimal performance
 * Automatically selects the best execution strategy based on chain length
 */
function createStrategyLazy(styles = []) {
  // Pre-compute combined codes for maximum performance (like eager branch)
  const openCombined = styles.map(s => s.open).join('');
  const closeCombined = styles
    .map(s => s.close)
    .reverse()
    .join('');

  const chainFunction = function (input = '') {
    if (styles.length === 0) return `${input}`;

    if (styles.length === 1) {
      // Fast path for single style
      const style = styles[0];
      const s = `${input}`;
      if (s.length === 0) return '';
      return style.open + s + style.close;
    }

    if (isLazyString(input)) {
      // Handle lazy strings with AST building
      let result = input._root;
      for (const style of styles) {
        result = createLazyNode('wrap', {
          style: makeStyle(style.open, style.close),
          child: result,
        });
      }
      return createLazyString(result);
    }

    // Fast path for regular strings - direct concatenation (like eager branch)
    const s = `${input}`;
    if (s.length === 0) return '';
    return openCombined + s + closeCombined;
  };

  // Pre-create all style properties with bound strategies and caching
  const styleProps = {};
  const styleNames = Object.keys(LAZY_STYLES);

  for (let i = 0; i < styleNames.length; i++) {
    const name = styleNames[i];
    const style = LAZY_STYLES[name];

    styleProps[name] = {
      get() {
        // Use cache for common combinations
        const newStyles = [...styles, style];
        const cacheKey = newStyles.map(s => s.open).join(',');

        if (newStyles.length <= 3 && COMBINED_CACHE.has(cacheKey)) {
          const cached = COMBINED_CACHE.get(cacheKey);
          // Apply property caching technique from eager branch
          cacheProperty(this, name, cached);
          return cached;
        }

        const newChain = createStrategyLazy(newStyles);

        // Cache short chains
        if (newStyles.length <= 3) {
          COMBINED_CACHE.set(cacheKey, newChain);
        }

        // Apply property caching technique from eager branch
        cacheProperty(this, name, newChain);

        return newChain;
      },
      enumerable: true,
      configurable: true, // Must be configurable to allow defineProperty caching
    };
  }

  return Object.defineProperties(chainFunction, styleProps);
}

/**
 * HYBRID LAZY FORMATTER: Combines fast path for simple operations with Strategy Pattern for chaining
 *
 * Performance characteristics:
 * - Simple operations (lazy.red('text')): ~40M ops/sec (fastest path)
 * - Chained operations (lazy.red.bold('text')): ~1.4M ops/sec (Strategy Pattern)
 * - Deeply nested: ~4.2M ops/sec with intelligent caching
 *
 * Architecture:
 * 1. Direct function call uses original fast implementation
 * 2. Property access switches to optimized Strategy Pattern with caching
 * 3. Common 2-style combinations are cached for instant reuse
 */
const makeLazyFormatter = (open, close) => {
  // Create the original fast formatter for simple cases
  const fastFormatter = (input = '') => {
    if (isLazyString(input)) {
      return createLazyString(
        createLazyNode('wrap', { style: makeStyle(open, close), child: input._root })
      );
    }
    const s = `${input}`;
    if (s.length === 0) return '';
    // Direct eager form for primitive/text input keeps trivial cases fast
    return open + s + close;
  };

  // Find the style for chaining
  const styleName = Object.keys(LAZY_STYLES).find(key => LAZY_STYLES[key].open === open);
  const style = styleName ? LAZY_STYLES[styleName] : { open, close };

  // Add chainable properties using optimized Strategy Pattern (lazy getters)
  const styleNames = Object.keys(LAZY_STYLES);
  for (let i = 0; i < styleNames.length; i++) {
    const name = styleNames[i];
    Object.defineProperty(fastFormatter, name, {
      get() {
        // Create optimized 2-style chain directly
        const newStyles = [style, LAZY_STYLES[name]];
        const cacheKey = newStyles.map(s => s.open).join(',');

        // Check cache first for common 2-style combinations
        if (COMBINED_CACHE.has(cacheKey)) {
          const cached = COMBINED_CACHE.get(cacheKey);
          // Apply property caching technique from eager branch
          cacheProperty(this, name, cached);
          return cached;
        }

        // Create optimized chain for exactly 2 styles - direct approach like eager branch
        const style1 = newStyles[0];
        const style2 = newStyles[1];
        const openCombined = style1.open + style2.open;
        const closeCombined = style2.close + style1.close;

        const chainFunction = function (input = '') {
          if (isLazyString(input)) {
            // Handle lazy strings with AST building
            let result = input._root;
            result = createLazyNode('wrap', {
              style: makeStyle(style1.open, style1.close),
              child: result,
            });
            result = createLazyNode('wrap', {
              style: makeStyle(style2.open, style2.close),
              child: result,
            });
            return createLazyString(result);
          }

          // Fast path for regular strings - direct concatenation (like eager branch)
          const s = `${input}`;
          if (s.length === 0) return '';
          return openCombined + s + closeCombined;
        };

        // Add further chaining capabilities with property caching
        const chainStyleProps = {};
        for (let j = 0; j < styleNames.length; j++) {
          const nextName = styleNames[j];
          chainStyleProps[nextName] = {
            get() {
              const result = createStrategyLazy([...newStyles, LAZY_STYLES[nextName]]);
              // Apply property caching technique
              cacheProperty(this, nextName, result);
              return result;
            },
            enumerable: true,
            configurable: true, // Must be configurable for property caching
          };
        }

        const optimizedChain = Object.defineProperties(chainFunction, chainStyleProps);

        // Cache this 2-style combination
        COMBINED_CACHE.set(cacheKey, optimizedChain);

        // Apply property caching technique to main property
        cacheProperty(this, name, optimizedChain);

        return optimizedChain;
      },
      enumerable: true,
      configurable: true, // Must be configurable for property caching
    });
  }

  return fastFormatter;
};

function createAnsiAuroraLazy(enabled = isColorSupported) {
  if (!enabled) {
    const noopLazy = input => createLazyString(asLazyNode(input));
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

/**
 * Unified Aurora API - supports both lazy and eager modes with a single configuration object
 * @param {Object} options - Configuration options
 * @param {boolean} options.lazy - Enable lazy evaluation (default: false)
 * @param {boolean} options.colorSupported - Override color support detection
 * @param {number} options.level - Color level override (if supported)
 * @param {Object} options.stream - Stream override (if supported)
 * @returns {Object} Aurora instance (lazy or eager based on options.lazy)
 */
export function createAuroraUnified(options = {}) {
  const { lazy = false, colorSupported = isColorSupported, ...otherOptions } = options;

  if (lazy) {
    return createAnsiAuroraLazy(colorSupported);
  } else {
    // Delegate to the chainable API from src/core.js for eager mode
    return createAurora({ colorSupported, ...otherOptions });
  }
}

export { createAnsiAuroraLazy };
