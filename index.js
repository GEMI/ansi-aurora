import { createAnsiAuroraLazy, p, createAurora } from './src/core.js';

export {
  stripColor,
  supportsColor,
  getSupportsColor,
  createAurora,
  createFormatter,
  replaceClose,
  createAnsiAuroraLazy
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

// Stream-aware singletons akin to chalk/chalkStderr
// export const aurora = createAurora({ stream: p.stdout || process.stdout });
export const auroraStderr = createAurora({
  stream: p.stderr || process.stderr,
});

// Create default instance using lazy formatter (force enabled for tests)
const aurora = createAnsiAuroraLazy(true);
export default aurora;
