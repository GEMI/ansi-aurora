import { createAnsiAuroraLazy, p } from './src/core.js';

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

export {
  stripColor,
  supportsColor,
  getSupportsColor,
  createAnsiAuroraLazy,
} from './src/core.js';

// Stream-aware singletons akin to chalk/chalkStderr (lazy implementation)
export const auroraStdout = createAnsiAuroraLazy({
  stream: p.stdout || process.stdout,
});
export const auroraStderr = createAnsiAuroraLazy({
  stream: p.stderr || process.stderr,
});

// Alias for common usage: stdout
export const aurora = auroraStdout;

// Default export is the stdout-configured lazy instance
export default auroraStdout;
