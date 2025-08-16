import { isColorSupported, noop, makeChainFrom, CHAIN_PROTO } from "./core.js";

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

  // Use pre-created formatters for better V8 optimization
  return Object.freeze({
    // Foreground colors (chainable)
    black: makeChainFrom(["black"]),
    red: makeChainFrom(["red"]),
    green: makeChainFrom(["green"]),
    yellow: makeChainFrom(["yellow"]),
    blue: makeChainFrom(["blue"]),
    magenta: makeChainFrom(["magenta"]),
    cyan: makeChainFrom(["cyan"]),
    white: makeChainFrom(["white"]),
    gray: makeChainFrom(["gray"]),
    grey: makeChainFrom(["grey"]),

    // Bright foreground colors (chainable)
    brightBlack: makeChainFrom(["brightBlack"]),
    brightRed: makeChainFrom(["brightRed"]),
    brightGreen: makeChainFrom(["brightGreen"]),
    brightYellow: makeChainFrom(["brightYellow"]),
    brightBlue: makeChainFrom(["brightBlue"]),
    brightMagenta: makeChainFrom(["brightMagenta"]),
    brightCyan: makeChainFrom(["brightCyan"]),
    brightWhite: makeChainFrom(["brightWhite"]),

    // Background colors (chainable)
    bgBlack: makeChainFrom(["bgBlack"]),
    bgRed: makeChainFrom(["bgRed"]),
    bgGreen: makeChainFrom(["bgGreen"]),
    bgYellow: makeChainFrom(["bgYellow"]),
    bgBlue: makeChainFrom(["bgBlue"]),
    bgMagenta: makeChainFrom(["bgMagenta"]),
    bgCyan: makeChainFrom(["bgCyan"]),
    bgWhite: makeChainFrom(["bgWhite"]),

    // Bright background colors (chainable)
    bgBrightBlack: makeChainFrom(["bgBrightBlack"]),
    bgBrightRed: makeChainFrom(["bgBrightRed"]),
    bgBrightGreen: makeChainFrom(["bgBrightGreen"]),
    bgBrightYellow: makeChainFrom(["bgBrightYellow"]),
    bgBlueBright: makeChainFrom(["bgBlueBright"]),
    bgBrightMagenta: makeChainFrom(["bgBrightMagenta"]),
    bgBrightCyan: makeChainFrom(["bgBrightCyan"]),
    bgBrightWhite: makeChainFrom(["bgBrightWhite"]),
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
  bgBlueBright,
  bgBrightMagenta,
  bgBrightCyan,
  bgBrightWhite,
} = colorFunctions;

// Export dynamic color helpers by binding to chain proto root
export const hex = CHAIN_PROTO.hex.bind({ _aaStyles: [] });
export const bgHex = CHAIN_PROTO.bgHex.bind({ _aaStyles: [] });
export const ansi256 = CHAIN_PROTO.ansi256.bind({ _aaStyles: [] });
export const bgAnsi256 = CHAIN_PROTO.bgAnsi256.bind({ _aaStyles: [] });

// Export dynamic color helpers
export const rgb = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "rgb"
)?.get?.call({ _aaStyles: [] });
export const bgRgb = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "bgRgb"
)?.get?.call({ _aaStyles: [] });
export const hsl = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "hsl"
)?.get?.call({ _aaStyles: [] });
export const bgHsl = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "bgHsl"
)?.get?.call({ _aaStyles: [] });
export const hsv = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "hsv"
)?.get?.call({ _aaStyles: [] });
export const bgHsv = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "bgHsv"
)?.get?.call({ _aaStyles: [] });
export const hwb = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "hwb"
)?.get?.call({ _aaStyles: [] });
export const bgHwb = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "bgHwb"
)?.get?.call({ _aaStyles: [] });
export const ansi = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "ansi"
)?.get?.call({ _aaStyles: [] });
export const bgAnsi = Object.getOwnPropertyDescriptor(
  CHAIN_PROTO,
  "bgAnsi"
)?.get?.call({ _aaStyles: [] });

// Export the factory function for custom instances
export { createColorFunctions };
