import { isColorSupported, noop, CHAIN_PROTO, ANSI_CODES, formatter } from './core.js';

function createColorFunctions(enabled = isColorSupported) {
  if (!enabled) {
    // Return frozen object with noops for better V8 optimization
    return Object.freeze({
      // Foreground colors
      black: noop,
      red: noop,
      green: noop,
      yellow: noop,
      blue: noop,
      magenta: noop,
      cyan: noop,
      white: noop,
      gray: noop,
      grey: noop,
      brightBlack: noop,
      brightRed: noop,
      brightGreen: noop,
      brightYellow: noop,
      brightBlue: noop,
      brightMagenta: noop,
      brightCyan: noop,
      brightWhite: noop,
      // Background colors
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
    });
  }

  // Use smart formatter that handles both hot path and nesting correctly
  const createHybridColor = (open, close, styleName) => {
    // Smart formatter: fast for simple strings, correct for nested ANSI codes, supports tagged templates
    const smartFn = (input, ...values) => {
      // Handle tagged template literals (chalk-style)
      if (Array.isArray(input) && input.raw) {
        let result = input[0];
        for (let i = 1; i < input.length; i++) {
          result += (values[i - 1] ?? '') + input[i];
        }
        return smartFn(result);
      }

      const str = `${input}`;
      if (str.length === 0) return '';

      // Check if string contains ANSI codes - if not, use fast path
      const hasAnsi = str.indexOf('\x1b') !== -1;
      if (!hasAnsi) {
        // Fast path: no nested ANSI codes
        return open + str + close;
      }

      // Nested path: use full formatter logic for correctness
      return formatter(input, open, close, open);
    };

    // Add needed properties for chainable functionality
    smartFn._aaStyles = [styleName];
    smartFn._aaPerLineReopen = false;

    // Add chainable properties for complex cases: red.bold('text')
    return Object.setPrototypeOf(smartFn, CHAIN_PROTO);
  };

  return Object.freeze({
    // Foreground colors (hot path optimized)
    black: createHybridColor(ANSI_CODES.BLACK, ANSI_CODES.FG_RESET, 'black'),
    red: createHybridColor(ANSI_CODES.RED, ANSI_CODES.FG_RESET, 'red'),
    green: createHybridColor(ANSI_CODES.GREEN, ANSI_CODES.FG_RESET, 'green'),
    yellow: createHybridColor(ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET, 'yellow'),
    blue: createHybridColor(ANSI_CODES.BLUE, ANSI_CODES.FG_RESET, 'blue'),
    magenta: createHybridColor(ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET, 'magenta'),
    cyan: createHybridColor(ANSI_CODES.CYAN, ANSI_CODES.FG_RESET, 'cyan'),
    white: createHybridColor(ANSI_CODES.WHITE, ANSI_CODES.FG_RESET, 'white'),
    gray: createHybridColor(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET, 'gray'),
    grey: createHybridColor(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET, 'grey'),

    // Bright foreground colors (hot path optimized)
    brightBlack: createHybridColor(ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET, 'brightBlack'),
    brightRed: createHybridColor(ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET, 'brightRed'),
    brightGreen: createHybridColor(ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET, 'brightGreen'),
    brightYellow: createHybridColor(ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET, 'brightYellow'),
    brightBlue: createHybridColor(ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET, 'brightBlue'),
    brightMagenta: createHybridColor(
      ANSI_CODES.BRIGHT_MAGENTA,
      ANSI_CODES.FG_RESET,
      'brightMagenta'
    ),
    brightCyan: createHybridColor(ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET, 'brightCyan'),
    brightWhite: createHybridColor(ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET, 'brightWhite'),

    // Background colors (hot path optimized)
    bgBlack: createHybridColor(ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET, 'bgBlack'),
    bgRed: createHybridColor(ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET, 'bgRed'),
    bgGreen: createHybridColor(ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET, 'bgGreen'),
    bgYellow: createHybridColor(ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET, 'bgYellow'),
    bgBlue: createHybridColor(ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET, 'bgBlue'),
    bgMagenta: createHybridColor(ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET, 'bgMagenta'),
    bgCyan: createHybridColor(ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET, 'bgCyan'),
    bgWhite: createHybridColor(ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET, 'bgWhite'),

    // Bright background colors (hot path optimized)
    bgBrightBlack: createHybridColor(
      ANSI_CODES.BG_BRIGHT_BLACK,
      ANSI_CODES.BG_RESET,
      'bgBrightBlack'
    ),
    bgBrightRed: createHybridColor(ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET, 'bgBrightRed'),
    bgBrightGreen: createHybridColor(
      ANSI_CODES.BG_BRIGHT_GREEN,
      ANSI_CODES.BG_RESET,
      'bgBrightGreen'
    ),
    bgBrightYellow: createHybridColor(
      ANSI_CODES.BG_BRIGHT_YELLOW,
      ANSI_CODES.BG_RESET,
      'bgBrightYellow'
    ),
    bgBrightBlue: createHybridColor(ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET, 'bgBrightBlue'),
    bgBrightMagenta: createHybridColor(
      ANSI_CODES.BG_BRIGHT_MAGENTA,
      ANSI_CODES.BG_RESET,
      'bgBrightMagenta'
    ),
    bgBrightCyan: createHybridColor(ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET, 'bgBrightCyan'),
    bgBrightWhite: createHybridColor(
      ANSI_CODES.BG_BRIGHT_WHITE,
      ANSI_CODES.BG_RESET,
      'bgBrightWhite'
    ),
  });
}

const colorFunctions = createColorFunctions();

// Export individual color functions
export const {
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
} = colorFunctions;

// Chalk-compatible bright color aliases
export const redBright = brightRed;
export const greenBright = brightGreen;
export const yellowBright = brightYellow;
export const blueBright = brightBlue;
export const magentaBright = brightMagenta;
export const cyanBright = brightCyan;
export const whiteBright = brightWhite;
export const blackBright = brightBlack;

// Chalk-compatible background bright aliases
export const bgRedBright = bgBrightRed;
export const bgGreenBright = bgBrightGreen;
export const bgYellowBright = bgBrightYellow;
export const bgBlueBright = bgBrightBlue; // Alias for chalk compatibility
export const bgMagentaBright = bgBrightMagenta;
export const bgCyanBright = bgBrightCyan;
export const bgWhiteBright = bgBrightWhite;
export const bgBlackBright = bgBrightBlack;

// Export dynamic color helpers by binding to chain proto root
export const hex = CHAIN_PROTO.hex.bind({ _aaStyles: [] });
export const bgHex = CHAIN_PROTO.bgHex.bind({ _aaStyles: [] });
export const ansi256 = CHAIN_PROTO.ansi256.bind({ _aaStyles: [] });
export const bgAnsi256 = CHAIN_PROTO.bgAnsi256.bind({ _aaStyles: [] });

// Export dynamic color helpers
export const rgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'rgb')?.get?.call({
  _aaStyles: [],
});
export const bgRgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgRgb')?.get?.call({
  _aaStyles: [],
});
export const hsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsl')?.get?.call({
  _aaStyles: [],
});
export const bgHsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsl')?.get?.call({
  _aaStyles: [],
});
export const hsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsv')?.get?.call({
  _aaStyles: [],
});
export const bgHsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsv')?.get?.call({
  _aaStyles: [],
});
export const hwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hwb')?.get?.call({
  _aaStyles: [],
});
export const bgHwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHwb')?.get?.call({
  _aaStyles: [],
});
export const ansi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'ansi')?.get?.call({
  _aaStyles: [],
});
export const bgAnsi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgAnsi')?.get?.call({
  _aaStyles: [],
});

// Export the factory function for custom instances
export { createColorFunctions };
