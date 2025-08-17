import { isColorSupported, noop, makeChainFrom } from "./core.js";

function createStyleFunctions(enabled = isColorSupported) {
  if (!enabled) {
    // Return frozen object with noops for better V8 optimization
    return Object.freeze({
      reset: noop,
      bold: noop,
      dim: noop,
      italic: noop,
      underline: noop,
      blink: noop,
      reverse: noop,
      hidden: noop,
      strikethrough: noop,
    });
  }

  // Use pre-created formatters for better V8 optimization
  return Object.freeze({
    // Style formatters (now chainable)
    reset: makeChainFrom(["reset"]),
    bold: makeChainFrom(["bold"]),
    dim: makeChainFrom(["dim"]),
    italic: makeChainFrom(["italic"]),
    underline: makeChainFrom(["underline"]),
    blink: makeChainFrom(["blink"]),
    reverse: makeChainFrom(["reverse"]),
    hidden: makeChainFrom(["hidden"]),
    strikethrough: makeChainFrom(["strikethrough"]),
  });
}

const styleFunctions = createStyleFunctions();

// Export individual style functions
export const {
  reset,
  bold,
  dim,
  italic,
  underline,
  blink,
  reverse,
  hidden,
  strikethrough,
} = styleFunctions;

// Chalk-compatible style alias
export const inverse = reverse;

export { createStyleFunctions };
