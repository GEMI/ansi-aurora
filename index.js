// Re-export everything from the new modular structure
export { stripColor, supportsColor, getSupportsColor, createAurora, aurora, auroraStderr } from './src/core.js';

// Re-export all colors
export {
  black, red, green, yellow, blue, magenta, cyan, white,
  gray, grey, brightBlack, brightRed, brightGreen, brightYellow,
  brightBlue, brightMagenta, brightCyan, brightWhite,
  bgBlack, bgRed, bgGreen, bgYellow, bgBlue, bgMagenta,
  bgCyan, bgWhite, bgBrightBlack, bgBrightRed, bgBrightGreen,
  bgBrightYellow, bgBlueBright, bgBrightMagenta, bgBrightCyan,
  bgBrightWhite, hex, bgHex, ansi256, bgAnsi256, rgb, bgRgb,
  hsl, bgHsl, hsv, bgHsv, hwb, bgHwb, ansi, bgAnsi
} from './src/colors.js';

// Re-export all styles
export {
  reset, bold, dim, italic, underline, blink,
  reverse, hidden, strikethrough
} from './src/styles.js';

// Re-export core utilities for backward compatibility
export { createFormatter, replaceClose } from './src/core.js';

// Import and create the default instance for backward compatibility
import { createColorFunctions } from './src/colors.js';
import { createStyleFunctions } from './src/styles.js';
import { isColorSupported, ANSI_CODES } from './src/core.js';

function createAnsiAurora(enabled = isColorSupported) {
  const colors = createColorFunctions(enabled);
  const styles = createStyleFunctions(enabled);
  
  return Object.freeze({
    isColorSupported: enabled,
    ...colors,
    ...styles,
  });
}

const ansiAuroraFixed = createAnsiAurora();
export default ansiAuroraFixed;

// Legacy exports for backward compatibility
export { createAnsiAurora };

// =============== LAZY BUILDER (opt-in, zero-scan rendering) ===============

const LAZY_BRAND = Symbol('ansi-aurora-lazy');

const createLazyNode = (type, value) => ({ type, value });

const createLazyString = (root) => {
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

const isLazyString = (value) => !!(value && value[LAZY_BRAND]);

const asLazyNode = (input) =>
  isLazyString(input)
    ? input._root
    : createLazyNode('text', input + '');

const makeStyle = (open, close) => ({ open, close, groupKey: close });
const makeLazyFormatter = (open, close) => (input = '') => {
  if (isLazyString(input)) {
    return createLazyString(createLazyNode('wrap', { style: makeStyle(open, close), child: input._root }));
  }
  const s = input + '';
  if (s.length === 0) return '';
  // Direct eager form for primitive/text input keeps trivial cases fast
  return open + s + close;
};

function createAnsiAuroraLazy(enabled = isColorSupported) {
  if (!enabled) {
    const noopLazy = (input) => createLazyString(asLazyNode(input));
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

export { createAnsiAuroraLazy };
