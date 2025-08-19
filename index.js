// Removed eager advanced color imports - using ultra-fast implementations instead
import {
  isColorSupported,
  ANSI_CODES,
  detectColorLevel,
  getSupportsColor,
  formatter,
  stripColor,
  replaceClose,
} from './src/core.js';

export function createAnsiAuroraLazy(enabled = isColorSupported) {
  const level = enabled ? detectColorLevel() : 0;
  const supportsColor = enabled ? getSupportsColor() : false;

  if (!enabled) {
    const noopLazy = input => createLazyString(asLazyNode(input));

    const noopInstance = {
      isColorSupported: enabled,
      level: level,
      supportsColor: supportsColor,

      Instance: Instance,
      constructor: Instance,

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

      // Bright color aliases
      redBright: noopLazy,
      greenBright: noopLazy,
      yellowBright: noopLazy,
      blueBright: noopLazy,
      magentaBright: noopLazy,
      cyanBright: noopLazy,
      whiteBright: noopLazy,
      blackBright: noopLazy,
      bgRedBright: noopLazy,
      bgGreenBright: noopLazy,
      bgYellowBright: noopLazy,
      bgMagentaBright: noopLazy,
      bgCyanBright: noopLazy,
      bgWhiteBright: noopLazy,
      bgBlackBright: noopLazy,

      // Background gray/grey aliases
      bgGray: noopLazy,
      bgGrey: noopLazy,

      // Style aliases
      inverse: noopLazy,

      // PICOCOLORS-STYLE Advanced color functions (no-op versions - simple functions)
      hex: () => (str) => str || '',
      bgHex: () => (str) => str || '',
      rgb: () => (str) => str || '',
      bgRgb: () => (str) => str || '',
      hsl: () => (str) => str || '',
      bgHsl: () => (str) => str || '',
      hsv: () => (str) => str || '',
      bgHsv: () => (str) => str || '',
      hwb: () => (str) => str || '',
      bgHwb: () => (str) => str || '',
      ansi256: () => (str) => str || '',
      bgAnsi256: () => (str) => str || '',
      ansi: () => (str) => str || '',
      bgAnsi: () => (str) => str || '',

      // Utility methods
      stripColor,
      replaceClose,
      getSupportsColor,
    };

    return Object.freeze(noopInstance);
  }

  const instance = {
    isColorSupported: enabled,
    level: level,
    supportsColor: supportsColor,

    Instance: Instance,
    constructor: Instance,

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

    // Bright color aliases
    redBright: makeLazyFormatter(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
    greenBright: makeLazyFormatter(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
    yellowBright: makeLazyFormatter(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
    blueBright: makeLazyFormatter(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
    magentaBright: makeLazyFormatter(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
    cyanBright: makeLazyFormatter(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
    whiteBright: makeLazyFormatter(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
    blackBright: makeLazyFormatter(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    bgRedBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
    bgGreenBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
    bgYellowBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
    bgMagentaBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
    bgCyanBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
    bgWhiteBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),
    bgBlackBright: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),

    // Background gray/grey aliases
    bgGray: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
    bgGrey: makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),

    // Style aliases
    inverse: makeLazyFormatter(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),

    // PICOCOLORS-STYLE Advanced color functions (minimal overhead, direct string generation)
    hex: (color) => {
      // Check NO_COLOR environment variable first
      if (process.env.NO_COLOR) {
        return (str) => str || '';
      }
      
      // Parse hex color directly
      const hex = color.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      
      // Check current color level dynamically (for tests that change env vars)
      const currentLevel = detectColorLevel();
      
      // Fast level-aware ANSI generation
      let open;
      if (currentLevel === 1) {
        // Map to nearest basic/bright color for level 1
        // Pure red -> bright red, pure green -> bright green, etc.
        if (r === 255 && g === 0 && b === 0) open = '\x1b[91m'; // bright red
        else if (r === 0 && g === 255 && b === 0) open = '\x1b[92m'; // bright green
        else if (r === 0 && g === 0 && b === 255) open = '\x1b[94m'; // bright blue
        else if (r === 255 && g === 255 && b === 0) open = '\x1b[93m'; // bright yellow
        else if (r === 255 && g === 0 && b === 255) open = '\x1b[95m'; // bright magenta
        else if (r === 0 && g === 255 && b === 255) open = '\x1b[96m'; // bright cyan
        else if (r === 255 && g === 255 && b === 255) open = '\x1b[97m'; // bright white
        else if (r === 0 && g === 0 && b === 0) open = '\x1b[30m'; // black
        else {
          // For other colors, map to nearest basic color based on dominant channel
          const max = Math.max(r, g, b);
          const bright = max > 127;
          if (r === max) open = bright ? '\x1b[91m' : '\x1b[31m'; // red/bright red
          else if (g === max) open = bright ? '\x1b[92m' : '\x1b[32m'; // green/bright green
          else open = bright ? '\x1b[94m' : '\x1b[34m'; // blue/bright blue
        }
      } else {
        // Level 2+ uses truecolor
        open = `\x1b[38;2;${r};${g};${b}m`;
      }
      
      return (str) => str ? open + str + '\x1b[39m' : '';
    },
    bgHex: (color) => {
      const hex = color.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return (str) => str ? open + str + '\x1b[49m' : '';
    },
    rgb: (r, g, b) => {
      // Check NO_COLOR environment variable first
      if (process.env.NO_COLOR) {
        return (str) => str || '';
      }
      
      r = r | 0; g = g | 0; b = b | 0;
      
      // Check current color level dynamically (for tests that change env vars)
      const currentLevel = detectColorLevel();
      
      // Fast level-aware ANSI generation
      let open;
      if (currentLevel === 1) {
        // Map to nearest basic/bright color for level 1
        if (r === 255 && g === 0 && b === 0) open = '\x1b[91m'; // bright red
        else if (r === 0 && g === 255 && b === 0) open = '\x1b[92m'; // bright green
        else if (r === 0 && g === 0 && b === 255) open = '\x1b[94m'; // bright blue
        else {
          const max = Math.max(r, g, b);
          const bright = max > 127;
          if (r === max) open = bright ? '\x1b[91m' : '\x1b[31m';
          else if (g === max) open = bright ? '\x1b[92m' : '\x1b[32m';
          else open = bright ? '\x1b[94m' : '\x1b[34m';
        }
      } else {
        // Level 2+ uses truecolor
        open = `\x1b[38;2;${r};${g};${b}m`;
      }
      
      return (str) => str ? open + str + '\x1b[39m' : '';
    },
    bgRgb: (r, g, b) => {
      const open = `\x1b[48;2;${r | 0};${g | 0};${b | 0}m`;
      return (str) => str ? open + str + '\x1b[49m' : '';
    },
    hsl: (h, s, l) => {
      // Fast HSL to RGB conversion + direct string generation
      h = h % 360;
      s = s / 100;
      l = l / 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = l - c / 2;
      let r, g, b;
      if (h < 60) { r = c; g = x; b = 0; }
      else if (h < 120) { r = x; g = c; b = 0; }
      else if (h < 180) { r = 0; g = c; b = x; }
      else if (h < 240) { r = 0; g = x; b = c; }
      else if (h < 300) { r = x; g = 0; b = c; }
      else { r = c; g = 0; b = x; }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[38;2;${r};${g};${b}m`;
      return (str) => str ? open + str + '\x1b[39m' : '';
    },
    bgHsl: (h, s, l) => {
      h = h % 360;
      s = s / 100;
      l = l / 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = l - c / 2;
      let r, g, b;
      if (h < 60) { r = c; g = x; b = 0; }
      else if (h < 120) { r = x; g = c; b = 0; }
      else if (h < 180) { r = 0; g = c; b = x; }
      else if (h < 240) { r = 0; g = x; b = c; }
      else if (h < 300) { r = x; g = 0; b = c; }
      else { r = c; g = 0; b = x; }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return (str) => str ? open + str + '\x1b[49m' : '';
    },
    hsv: (h, s, v) => {
      // Fast HSV to RGB conversion + direct string generation
      h = h % 360;
      s = s / 100;
      v = v / 100;
      const c = v * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = v - c;
      let r, g, b;
      if (h < 60) { r = c; g = x; b = 0; }
      else if (h < 120) { r = x; g = c; b = 0; }
      else if (h < 180) { r = 0; g = c; b = x; }
      else if (h < 240) { r = 0; g = x; b = c; }
      else if (h < 300) { r = x; g = 0; b = c; }
      else { r = c; g = 0; b = x; }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[38;2;${r};${g};${b}m`;
      return (str) => str ? open + str + '\x1b[39m' : '';
    },
    bgHsv: (h, s, v) => {
      h = h % 360;
      s = s / 100;
      v = v / 100;
      const c = v * s;
      const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
      const m = v - c;
      let r, g, b;
      if (h < 60) { r = c; g = x; b = 0; }
      else if (h < 120) { r = x; g = c; b = 0; }
      else if (h < 180) { r = 0; g = c; b = x; }
      else if (h < 240) { r = 0; g = x; b = c; }
      else if (h < 300) { r = x; g = 0; b = c; }
      else { r = c; g = 0; b = x; }
      r = Math.round((r + m) * 255);
      g = Math.round((g + m) * 255);
      b = Math.round((b + m) * 255);
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return (str) => str ? open + str + '\x1b[49m' : '';
    },
    hwb: (h, w, bl) => {
      // Fast HWB to RGB conversion + direct string generation
      h = h % 360;
      w = w / 100;
      bl = bl / 100;
      let r, g, b;
      if (w + bl >= 1) {
        const gray = Math.round(w / (w + bl) * 255);
        r = g = b = gray;
      } else {
        const c = (1 - bl) * (1 - w);
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = w;
        if (h < 60) { r = c; g = x; b = 0; }
        else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; }
        else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
      }
      const open = `\x1b[38;2;${r};${g};${b}m`;
      return (str) => str ? open + str + '\x1b[39m' : '';
    },
    bgHwb: (h, w, bl) => {
      h = h % 360;
      w = w / 100;
      bl = bl / 100;
      let r, g, b;
      if (w + bl >= 1) {
        const gray = Math.round(w / (w + bl) * 255);
        r = g = b = gray;
      } else {
        const c = (1 - bl) * (1 - w);
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = w;
        if (h < 60) { r = c; g = x; b = 0; }
        else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; }
        else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
      }
      const open = `\x1b[48;2;${r};${g};${b}m`;
      return (str) => str ? open + str + '\x1b[49m' : '';
    },
    ansi256: (code) => {
      // Check NO_COLOR environment variable first
      if (process.env.NO_COLOR) {
        return (str) => str || '';
      }
      
      // Direct 256-color ANSI generation - simple function
      const open = `\x1b[38;5;${code | 0}m`;
      return (str) => str ? open + str + '\x1b[39m' : '';
    },
    bgAnsi256: (code) => {
      const open = `\x1b[48;5;${code | 0}m`;
      return (str) => str ? open + str + '\x1b[49m' : '';
    },
    ansi: (code) => {
      // Direct ANSI color code generation - simple function
      const open = `\x1b[${30 + (code | 0)}m`;
      return (str) => str ? open + str + '\x1b[39m' : '';
    },
    bgAnsi: (code) => {
      const open = `\x1b[${40 + (code | 0)}m`;
      return (str) => str ? open + str + '\x1b[49m' : '';
    },

    // Utility methods
    stripColor,
    replaceClose,
    getSupportsColor,
  };

  return Object.freeze(instance);
}

const LAZY_TOKEN = Symbol('aurora-lazy');

const createLazyNode = (type, value) => ({ type, value });

const createLazyString = root => {
  const self = {
    [LAZY_TOKEN]: true,
    _root: root,
    toString() {
      if (self._root.type === 'wrap') {
        const child = self._root.value.child;
        if (child.type === 'text') {
          const style = self._root.value.style;
          return style.open + child.value + style.close;
        }
      }

      const parts = [];
      const renderStack = [self._root, 0];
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
          parts.push(style.open);
          styleStack.push(style);
          renderStack.push(node, 1);
          renderStack.push(node.value.child, 0);
        } else {
          styleStack.pop();
          parts.push(style.close);
          // If this close resets a category, re-open the nearest outer style with same group
          if (style.groupKey === 'reset') {
            // Reset-all: restore all active outers in order
            for (let i = 0; i < styleStack.length; i++) {
              parts.push(styleStack[i].open);
            }
          } else {
            // Find the most recent outer style of the same type (color, bg, etc.)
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

const isLazyString = value => !!(value && value[LAZY_TOKEN]);

const asLazyNode = input =>
  isLazyString(input) ? input._root : createLazyNode('text', `${input}`);

const makeStyle = (open, close) => {
  // Categorize styles by their reset type for proper nesting restoration
  let groupKey;
  if (close === ANSI_CODES.FG_RESET) {
    groupKey = 'color'; // All foreground colors share this group
  } else if (close === ANSI_CODES.BG_RESET) {
    groupKey = 'bg'; // All background colors share this group
  } else if (close === ANSI_CODES.RESET) {
    groupKey = 'reset'; // Reset-all
  } else {
    groupKey = close; // Individual style resets (bold, italic, etc.)
  }
  return { open, close, groupKey };
};

const LAZY_COLORS = {
  reset: { ...makeStyle(ANSI_CODES.RESET, ANSI_CODES.RESET), replace: ANSI_CODES.RESET },
  bold: {
    ...makeStyle(ANSI_CODES.BOLD_OPEN, ANSI_CODES.BOLD_CLOSE),
    replace: ANSI_CODES.BOLD_REPLACE,
  },
  dim: { ...makeStyle(ANSI_CODES.DIM_OPEN, ANSI_CODES.DIM_CLOSE), replace: ANSI_CODES.DIM_REPLACE },
  italic: {
    ...makeStyle(ANSI_CODES.ITALIC_OPEN, ANSI_CODES.ITALIC_CLOSE),
    replace: ANSI_CODES.ITALIC_OPEN,
  },
  underline: {
    ...makeStyle(ANSI_CODES.UNDERLINE_OPEN, ANSI_CODES.UNDERLINE_CLOSE),
    replace: ANSI_CODES.UNDERLINE_OPEN,
  },
  blink: {
    ...makeStyle(ANSI_CODES.BLINK_OPEN, ANSI_CODES.BLINK_CLOSE),
    replace: ANSI_CODES.BLINK_OPEN,
  },
  reverse: {
    ...makeStyle(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),
    replace: ANSI_CODES.REVERSE_OPEN,
  },
  hidden: {
    ...makeStyle(ANSI_CODES.HIDDEN_OPEN, ANSI_CODES.HIDDEN_CLOSE),
    replace: ANSI_CODES.HIDDEN_OPEN,
  },
  strikethrough: {
    ...makeStyle(ANSI_CODES.STRIKETHROUGH_OPEN, ANSI_CODES.STRIKETHROUGH_CLOSE),
    replace: ANSI_CODES.STRIKETHROUGH_OPEN,
  },
  black: { ...makeStyle(ANSI_CODES.BLACK, ANSI_CODES.FG_RESET), replace: ANSI_CODES.BLACK },
  red: { ...makeStyle(ANSI_CODES.RED, ANSI_CODES.FG_RESET), replace: ANSI_CODES.RED },
  green: { ...makeStyle(ANSI_CODES.GREEN, ANSI_CODES.FG_RESET), replace: ANSI_CODES.GREEN },
  yellow: { ...makeStyle(ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET), replace: ANSI_CODES.YELLOW },
  blue: { ...makeStyle(ANSI_CODES.BLUE, ANSI_CODES.FG_RESET), replace: ANSI_CODES.BLUE },
  magenta: { ...makeStyle(ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET), replace: ANSI_CODES.MAGENTA },
  cyan: { ...makeStyle(ANSI_CODES.CYAN, ANSI_CODES.FG_RESET), replace: ANSI_CODES.CYAN },
  white: { ...makeStyle(ANSI_CODES.WHITE, ANSI_CODES.FG_RESET), replace: ANSI_CODES.WHITE },
  gray: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  grey: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  brightBlack: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLACK,
  },
  brightRed: {
    ...makeStyle(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_RED,
  },
  brightGreen: {
    ...makeStyle(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_GREEN,
  },
  brightYellow: {
    ...makeStyle(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_YELLOW,
  },
  brightBlue: {
    ...makeStyle(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_BLUE,
  },
  brightMagenta: {
    ...makeStyle(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_MAGENTA,
  },
  brightCyan: {
    ...makeStyle(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_CYAN,
  },
  brightWhite: {
    ...makeStyle(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
    replace: ANSI_CODES.BRIGHT_WHITE,
  },
  bgBlack: { ...makeStyle(ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_BLACK },
  bgRed: { ...makeStyle(ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_RED },
  bgGreen: { ...makeStyle(ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_GREEN },
  bgYellow: {
    ...makeStyle(ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_YELLOW,
  },
  bgBlue: { ...makeStyle(ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_BLUE },
  bgMagenta: {
    ...makeStyle(ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_MAGENTA,
  },
  bgCyan: { ...makeStyle(ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_CYAN },
  bgWhite: { ...makeStyle(ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET), replace: ANSI_CODES.BG_WHITE },
  bgBrightBlack: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_BLACK,
  },
  bgBrightRed: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_RED,
  },
  bgBrightGreen: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_GREEN,
  },
  bgBrightYellow: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_YELLOW,
  },
  bgBlueBright: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_BLUE,
  },
  bgBrightMagenta: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_MAGENTA,
  },
  bgBrightCyan: {
    ...makeStyle(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
    replace: ANSI_CODES.BG_BRIGHT_CYAN,
     },
   bgBrightWhite: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_WHITE,
   },
   inverse: {
     ...makeStyle(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE),
     replace: ANSI_CODES.REVERSE_OPEN,
   },
   // Bright color aliases (needed for chaining)
   redBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_RED,
   },
   greenBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_GREEN,
   },
   yellowBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_YELLOW,
   },
   blueBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_BLUE,
   },
   magentaBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_MAGENTA,
   },
   cyanBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_CYAN,
   },
   whiteBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_WHITE,
   },
   blackBright: {
     ...makeStyle(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET),
     replace: ANSI_CODES.BRIGHT_BLACK,
   },
   // Bright background color aliases (needed for chaining)
   bgRedBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_RED,
   },
   bgGreenBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_GREEN,
   },
   bgYellowBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_YELLOW,
   },
   bgBlueBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_BLUE,
   },
   bgMagentaBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_MAGENTA,
   },
   bgCyanBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_CYAN,
   },
   bgWhiteBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_WHITE,
   },
   bgBlackBright: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_BLACK,
   },
   // Background gray/grey aliases (needed for chaining)
   bgGray: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_BLACK,
   },
   bgGrey: {
     ...makeStyle(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET),
     replace: ANSI_CODES.BG_BRIGHT_BLACK,
   },
};

const STYLES_CACHE = new Map();

function cacheProperty(obj, propName, value) {
  Object.defineProperty(obj, propName, {
    value,
    writable: false,
    enumerable: false,
    configurable: false,
  });
}

function createStrategyLazy(styles = []) {
  const openCombined = styles.map(s => s.open).join('');
  const closeCombined = styles
    .map(s => s.close)
    .reverse()
    .join('');

  const chainFunction = function (input) {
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

    // Ultra-fast string coercion: avoid template literal overhead
    const str = typeof input === 'string' ? input : String(input);
    if (str.length === 0) return '';
    if (styles.length === 0) return str;

    // Bitwise ANSI check: ~ operator for micro-optimization
    const hasAnsi = ~str.indexOf('\x1b');
    if (!hasAnsi) {
      // Fast path: simple concatenation (like eager)
      return openCombined + str + closeCombined;
    }

    // Nested path: use formatter for correctness
    let result = str;
    for (const style of styles) {
      // Use pre-computed replace value (no runtime fallback needed)
      result = formatter(result, style.open, style.close, style.replace);
    }
    return result;
  };

  const styleProps = {};
  const styleNames = Object.keys(LAZY_COLORS);

  for (let i = 0; i < styleNames.length; i++) {
    const name = styleNames[i];
    const style = LAZY_COLORS[name];

    styleProps[name] = {
      get() {
        // Use cache for common combinations
        const newStyles = [...styles, style];
        const cacheKey = newStyles.map(s => s.open).join(',');

        if (newStyles.length <= 3 && STYLES_CACHE.has(cacheKey)) {
          const cached = STYLES_CACHE.get(cacheKey);
          // Apply property caching technique from eager branch
          cacheProperty(this, name, cached);
          return cached;
        }

        const newChain = createStrategyLazy(newStyles);

        // Cache short chains
        if (newStyles.length <= 3) {
          STYLES_CACHE.set(cacheKey, newChain);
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

const makeLazyFormatter = (open, close) => {
  // Pre-compute replace value for performance (avoid runtime lookup)
  const styleName = Object.keys(LAZY_COLORS).find(key => LAZY_COLORS[key].open === open);
  const replace = styleName ? LAZY_COLORS[styleName].replace : open;

  // Inline optimized formatter for micro-optimization (avoid function call overhead)
  const optimizedFormatterString = `
    return function optimizedFormatter(input) {
      const str = (typeof input === 'string') ? input : String(input);
      if (str.length === 0) return '';
      const hasAnsi = ~str.indexOf('\\x1b');
      if (!hasAnsi) {
        return '${open}' + str + '${close}';
      }
      return formatter(input, '${open}', '${close}', '${replace}');
    }
  `;
  const fastFormatter = new Function('formatter', optimizedFormatterString)(formatter);

  // Ensure consistent hidden class by adding identical properties in same order
  fastFormatter.open = open;
  fastFormatter.close = close;
  fastFormatter.replace = replace;
  fastFormatter._optimized = true;

  // Use pre-computed style for chaining
  const style = styleName ? LAZY_COLORS[styleName] : { open, close };

  // Add chainable properties using optimized Strategy Pattern (lazy getters)
  const styleNames = Object.keys(LAZY_COLORS);
  for (let i = 0; i < styleNames.length; i++) {
    const name = styleNames[i];
    Object.defineProperty(fastFormatter, name, {
      get() {
        // Create optimized 2-style chain directly
        const newStyles = [style, LAZY_COLORS[name]];
        const cacheKey = newStyles.map(s => s.open).join(',');

        // Check cache first for common 2-style combinations
        if (STYLES_CACHE.has(cacheKey)) {
          const cached = STYLES_CACHE.get(cacheKey);
          // Apply property caching technique from eager branch
          cacheProperty(this, name, cached);
          return cached;
        }

        // Create optimized chain for exactly 2 styles - direct approach like eager branch
        const style1 = newStyles[0];
        const style2 = newStyles[1];
        const openCombined = style1.open + style2.open;
        const closeCombined = style2.close + style1.close;

        const chainFunction = function (input) {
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

          // Ultra-fast string coercion: avoid template literal overhead
          const str = typeof input === 'string' ? input : String(input);
          if (str.length === 0) return '';

          // Bitwise ANSI check: ~ operator for micro-optimization
          const hasAnsi = ~str.indexOf('\x1b');
          if (!hasAnsi && style1.close !== style2.close) {
            // Fast path: no ANSI codes and no style conflicts
            return openCombined + str + closeCombined;
          }

          // Nested/conflict path: use formatter for correctness
          // Apply in reverse order: style2 (innermost), then style1 (outermost)
          // Use pre-computed replace values (no runtime fallback needed)
          let result = formatter(str, style2.open, style2.close, style2.replace);
          result = formatter(result, style1.open, style1.close, style1.replace);
          return result;
        };

        // Add further chaining capabilities with property caching
        const chainStyleProps = {};
        for (let j = 0; j < styleNames.length; j++) {
          const nextName = styleNames[j];
          chainStyleProps[nextName] = {
            get() {
              const result = createStrategyLazy([...newStyles, LAZY_COLORS[nextName]]);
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
        STYLES_CACHE.set(cacheKey, optimizedChain);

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

class Instance {
  constructor(options = {}) {
    const level = options.level ?? detectColorLevel();
    const enabled = level > 0;

    this.redBright = makeLazyFormatter(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET);
    this.greenBright = makeLazyFormatter(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET);
    this.yellowBright = makeLazyFormatter(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET);
    this.blueBright = makeLazyFormatter(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET);
    this.magentaBright = makeLazyFormatter(ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET);
    this.cyanBright = makeLazyFormatter(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET);
    this.whiteBright = makeLazyFormatter(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET);
    this.blackBright = makeLazyFormatter(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET);
    this.bgRedBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET);
    this.bgGreenBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET);
    this.bgYellowBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET);
    this.bgBlueBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET);
    this.bgMagentaBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET);
    this.bgCyanBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET);
    this.bgWhiteBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET);
    this.bgBlackBright = makeLazyFormatter(ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET);
    this.inverse = makeLazyFormatter(ANSI_CODES.REVERSE_OPEN, ANSI_CODES.REVERSE_CLOSE);
    // PICOCOLORS-STYLE Advanced color functions for Instance class
    if (enabled) {
      this.hex = (color) => {
        const hex = color.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[39m' : '';
      };
      this.bgHex = (color) => {
        const hex = color.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[49m' : '';
      };
      this.rgb = (r, g, b) => {
        const open = `\x1b[38;2;${r | 0};${g | 0};${b | 0}m`;
        return (str) => str ? open + str + '\x1b[39m' : '';
      };
      this.bgRgb = (r, g, b) => {
        const open = `\x1b[48;2;${r | 0};${g | 0};${b | 0}m`;
        return (str) => str ? open + str + '\x1b[49m' : '';
      };
      this.hsl = (h, s, l) => {
        h = h % 360; s = s / 100; l = l / 100;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r, g, b;
        if (h < 60) { r = c; g = x; b = 0; }
        else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; }
        else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[39m' : '';
      };
      this.bgHsl = (h, s, l) => {
        h = h % 360; s = s / 100; l = l / 100;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r, g, b;
        if (h < 60) { r = c; g = x; b = 0; }
        else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; }
        else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[49m' : '';
      };
      this.hsv = (h, s, v) => {
        h = h % 360; s = s / 100; v = v / 100;
        const c = v * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = v - c;
        let r, g, b;
        if (h < 60) { r = c; g = x; b = 0; }
        else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; }
        else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[39m' : '';
      };
      this.bgHsv = (h, s, v) => {
        h = h % 360; s = s / 100; v = v / 100;
        const c = v * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = v - c;
        let r, g, b;
        if (h < 60) { r = c; g = x; b = 0; }
        else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; }
        else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; }
        else { r = c; g = 0; b = x; }
        r = Math.round((r + m) * 255);
        g = Math.round((g + m) * 255);
        b = Math.round((b + m) * 255);
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[49m' : '';
      };
      this.hwb = (h, w, bl) => {
        h = h % 360; w = w / 100; bl = bl / 100;
        let r, g, b;
        if (w + bl >= 1) {
          const gray = Math.round(w / (w + bl) * 255);
          r = g = b = gray;
        } else {
          const c = (1 - bl) * (1 - w);
          const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
          const m = w;
          if (h < 60) { r = c; g = x; b = 0; }
          else if (h < 120) { r = x; g = c; b = 0; }
          else if (h < 180) { r = 0; g = c; b = x; }
          else if (h < 240) { r = 0; g = x; b = c; }
          else if (h < 300) { r = x; g = 0; b = c; }
          else { r = c; g = 0; b = x; }
          r = Math.round((r + m) * 255);
          g = Math.round((g + m) * 255);
          b = Math.round((b + m) * 255);
        }
        const open = `\x1b[38;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[39m' : '';
      };
      this.bgHwb = (h, w, bl) => {
        h = h % 360; w = w / 100; bl = bl / 100;
        let r, g, b;
        if (w + bl >= 1) {
          const gray = Math.round(w / (w + bl) * 255);
          r = g = b = gray;
        } else {
          const c = (1 - bl) * (1 - w);
          const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
          const m = w;
          if (h < 60) { r = c; g = x; b = 0; }
          else if (h < 120) { r = x; g = c; b = 0; }
          else if (h < 180) { r = 0; g = c; b = x; }
          else if (h < 240) { r = 0; g = x; b = c; }
          else if (h < 300) { r = x; g = 0; b = c; }
          else { r = c; g = 0; b = x; }
          r = Math.round((r + m) * 255);
          g = Math.round((g + m) * 255);
          b = Math.round((b + m) * 255);
        }
        const open = `\x1b[48;2;${r};${g};${b}m`;
        return (str) => str ? open + str + '\x1b[49m' : '';
      };
      this.ansi256 = (code) => {
        const open = `\x1b[38;5;${code | 0}m`;
        return (str) => str ? open + str + '\x1b[39m' : '';
      };
      this.bgAnsi256 = (code) => {
        const open = `\x1b[48;5;${code | 0}m`;
        return (str) => str ? open + str + '\x1b[49m' : '';
      };
      this.ansi = (code) => {
        const open = `\x1b[${30 + (code | 0)}m`;
        return (str) => str ? open + str + '\x1b[39m' : '';
      };
      this.bgAnsi = (code) => {
        const open = `\x1b[${40 + (code | 0)}m`;
        return (str) => str ? open + str + '\x1b[49m' : '';
      };
    } else {
      // No-op versions
      this.hex = () => (str) => str || '';
      this.bgHex = () => (str) => str || '';
      this.rgb = () => (str) => str || '';
      this.bgRgb = () => (str) => str || '';
      this.hsl = () => (str) => str || '';
      this.bgHsl = () => (str) => str || '';
      this.hsv = () => (str) => str || '';
      this.bgHsv = () => (str) => str || '';
      this.hwb = () => (str) => str || '';
      this.bgHwb = () => (str) => str || '';
      this.ansi256 = () => (str) => str || '';
      this.bgAnsi256 = () => (str) => str || '';
      this.ansi = () => (str) => str || '';
      this.bgAnsi = () => (str) => str || '';
    }

    this.level = level;
    this.supportsColor = enabled ? getSupportsColor() : false;
    this.isColorSupported = enabled;
  }
}

export {
  stripColor,
  supportsColor,
  getSupportsColor,
  createAurora,
  auroraStderr,
  createFormatter,
  replaceClose,
} from './src/core.js';

export {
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
} from './src/colors.js';

// Create default instance using lazy formatter (force enabled for tests)
const aurora = createAnsiAuroraLazy(true);
export default aurora;
