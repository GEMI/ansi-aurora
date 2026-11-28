import fs from 'node:fs';
import path from 'node:path';

const WIDTH = 600;
const HEIGHT = 280;
const OUT_DIR = process.cwd();

async function getCanvas(width, height) {
  try {
    const { createCanvas } = await import('canvas');
    return createCanvas(width, height);
  } catch {
    const { Canvas } = await import('skia-canvas');
    return new Canvas(width, height);
  }
}

const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
const lerp = (a, b, t) => a + (b - a) * t;

function hash2d(x, y, seed) {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 13.37) * 43758.5453;
  return s - Math.floor(s);
}

function noise2d(x, y, seed) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const sx = x - x0;
  const sy = y - y0;
  const n00 = hash2d(x0, y0, seed);
  const n10 = hash2d(x1, y0, seed);
  const n01 = hash2d(x0, y1, seed);
  const n11 = hash2d(x1, y1, seed);
  const ix0 = lerp(n00, n10, sx);
  const ix1 = lerp(n01, n11, sx);
  return lerp(ix0, ix1, sy);
}

function mixColor(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t)),
  ];
}

function auroraColor(palette, t, y) {
  const [c1, c2, c3] = palette;
  const base = t < 0.5 ? mixColor(c1, c2, t * 2) : mixColor(c2, c3, (t - 0.5) * 2);
  const fade = 0.6 + 0.4 * Math.sin((1 - y) * Math.PI);
  return base.map(v => Math.round(clamp(v * fade, 0, 255)));
}

// Reduce overall background blending/blur by ~30%
const BLEND_REDUCTION = 0.7;

async function drawVariant(idx, cfg) {
  const canvas = await getCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, cfg.bg[0]);
  sky.addColorStop(1, cfg.bg[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // ASCII aurora
  const cellW = cfg.cellW;
  const cellH = cfg.cellH;
  const cols = Math.floor(WIDTH / cellW);
  const rows = Math.floor(HEIGHT / cellH);
  ctx.font = `${Math.max(10, cellH - 1)}px ${cfg.mono}`;
  ctx.textBaseline = 'top';

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = i / cols;
      const y = j / rows;

      const n =
        cfg.octaves[0] * noise2d(i * cfg.freq[0] + cfg.seed, j * cfg.freq[1], cfg.seed) +
        cfg.octaves[1] * noise2d(i * cfg.freq[2], j * cfg.freq[3] + cfg.seed * 2, cfg.seed) +
        cfg.octaves[2] * noise2d(i * cfg.freq[4] + cfg.seed * 3, j * cfg.freq[5], cfg.seed);

      const ribbon =
        cfg.ribbonBase +
        cfg.ribbonAmp1 * Math.sin(x * cfg.ribbonFreq1 + n * cfg.ribbonNoise) +
        cfg.ribbonAmp2 * Math.sin(x * cfg.ribbonFreq2);
      const d = Math.abs(y - ribbon);
      let intensity = clamp(1 - d * cfg.falloff, 0, 1);
      intensity = Math.pow(intensity, cfg.gamma);

      const ramp = cfg.ramp;
      const idxChar = clamp(Math.floor(intensity * (ramp.length - 1)), 0, ramp.length - 1);
      const ch = ramp[idxChar];

      const [r, g, b] = auroraColor(cfg.palette, x, y);
      // Reduce blending so ASCII background appears crisper
      ctx.fillStyle = `rgba(${r},${g},${b},${clamp(cfg.alpha * BLEND_REDUCTION, 0, 1) * intensity})`;
      ctx.fillText(ch, i * cellW, j * cellH);
    }
  }

  // Title
  ctx.font = `${cfg.titleWeight} ${cfg.titleSize}px ${cfg.titleFont}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = cfg.titleGlowColor;
  // Slightly reduce title glow blur for less bleed into background
  ctx.shadowBlur = Math.max(0, cfg.titleGlow * BLEND_REDUCTION);
  ctx.fillStyle = cfg.titleColor;
  ctx.fillText(cfg.title, WIDTH / 2, HEIGHT / 2);
  if (cfg.stroke) {
    ctx.shadowBlur = 0;
    ctx.lineWidth = cfg.strokeWidth;
    ctx.strokeStyle = cfg.stroke;
    ctx.strokeText(cfg.title, WIDTH / 2, HEIGHT / 2);
  }

  // Export
  let buf;
  if (typeof canvas.toBuffer === 'function') {
    const out = canvas.toBuffer('image/png');
    buf = out && typeof out.then === 'function' ? await out : out;
  } else if (typeof canvas.png === 'function') {
    const out = canvas.png();
    buf = out && typeof out.then === 'function' ? await out : out;
  } else {
    throw new Error('No supported PNG export on canvas implementation');
  }
  const file = path.resolve(OUT_DIR, `ansi-aurora-banner-${String(idx + 1).padStart(2, '0')}.png`);
  fs.writeFileSync(file, buf);
  console.log(`Wrote ${file}`);
}

const baseMono = 'Menlo, Monaco, Consolas, "Liberation Mono", monospace';
const baseTitle =
  'Inter, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Helvetica, Arial, sans-serif';

const VARIANTS = [
  {
    title: 'ansi-aurora',
    ramp: ' .,:;i1tfLCG08@',
    palette: [
      [60, 255, 120],
      [80, 220, 255],
      [200, 60, 255],
    ],
    bg: ['#060816', '#0a1028'],
    cellW: 8,
    cellH: 12,
    alpha: 0.85,
    mono: baseMono,
    octaves: [0.6, 0.25, 0.15],
    freq: [0.1, 0.35, 0.04, 0.18, 0.2, 0.07],
    ribbonBase: 0.35,
    ribbonAmp1: 0.3,
    ribbonAmp2: 0.1,
    ribbonFreq1: 10.0,
    ribbonFreq2: 25.0,
    ribbonNoise: 6.0,
    falloff: 4.0,
    gamma: 1.6,
    titleFont: baseTitle,
    titleSize: 60,
    titleWeight: 'bold',
    titleColor: 'rgba(255,255,255,0.95)',
    titleGlow: 14,
    titleGlowColor: 'rgba(255,255,255,0.35)',
    stroke: 'rgba(20,25,60,0.9)',
    strokeWidth: 2,
    seed: 1,
  },
  {
    title: 'ansi-aurora',
    ramp: ' .-:=+*#%@',
    palette: [
      [80, 255, 160],
      [120, 200, 255],
      [255, 90, 200],
    ],
    bg: ['#05070f', '#0a1333'],
    cellW: 9,
    cellH: 13,
    alpha: 0.9,
    mono: baseMono,
    octaves: [0.55, 0.3, 0.15],
    freq: [0.12, 0.32, 0.05, 0.16, 0.18, 0.06],
    ribbonBase: 0.4,
    ribbonAmp1: 0.28,
    ribbonAmp2: 0.12,
    ribbonFreq1: 9.0,
    ribbonFreq2: 22.0,
    ribbonNoise: 7.5,
    falloff: 3.6,
    gamma: 1.5,
    titleFont: baseTitle,
    titleSize: 64,
    titleWeight: 800,
    titleColor: 'white',
    titleGlow: 10,
    titleGlowColor: 'rgba(255,255,255,0.25)',
    stroke: 'rgba(10,10,30,0.9)',
    strokeWidth: 3,
    seed: 2,
  },
  {
    title: 'ansi-aurora',
    ramp: '`^",:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
    palette: [
      [120, 255, 160],
      [60, 180, 255],
      [255, 120, 220],
    ],
    bg: ['#0a0f25', '#070b18'],
    cellW: 7,
    cellH: 11,
    alpha: 0.8,
    mono: baseMono,
    octaves: [0.65, 0.25, 0.1],
    freq: [0.08, 0.28, 0.03, 0.14, 0.22, 0.05],
    ribbonBase: 0.3,
    ribbonAmp1: 0.32,
    ribbonAmp2: 0.08,
    ribbonFreq1: 11.0,
    ribbonFreq2: 26.0,
    ribbonNoise: 5.0,
    falloff: 4.5,
    gamma: 1.7,
    titleFont: baseTitle,
    titleSize: 58,
    titleWeight: 900,
    titleColor: 'rgba(250,250,255,0.96)',
    titleGlow: 16,
    titleGlowColor: 'rgba(120,150,255,0.35)',
    stroke: 'rgba(0,0,0,0.6)',
    strokeWidth: 2,
    seed: 3,
  },
  {
    title: 'ansi-aurora',
    ramp: ' ░▒▓█',
    palette: [
      [50, 255, 180],
      [120, 220, 255],
      [255, 80, 170],
    ],
    bg: ['#04060f', '#050d22'],
    cellW: 10,
    cellH: 14,
    alpha: 0.7,
    mono: baseMono,
    octaves: [0.5, 0.35, 0.15],
    freq: [0.11, 0.34, 0.06, 0.18, 0.19, 0.07],
    ribbonBase: 0.36,
    ribbonAmp1: 0.28,
    ribbonAmp2: 0.12,
    ribbonFreq1: 8.5,
    ribbonFreq2: 23.0,
    ribbonNoise: 6.5,
    falloff: 3.2,
    gamma: 1.4,
    titleFont: baseTitle,
    titleSize: 66,
    titleWeight: 800,
    titleColor: 'white',
    titleGlow: 8,
    titleGlowColor: 'rgba(255,255,255,0.2)',
    stroke: 'rgba(10,15,30,0.9)',
    strokeWidth: 3,
    seed: 4,
  },
  {
    title: 'ansi-aurora',
    ramp: ' .oO0@',
    palette: [
      [80, 255, 120],
      [80, 200, 255],
      [240, 100, 255],
    ],
    bg: ['#0b0e23', '#0b0f2a'],
    cellW: 8,
    cellH: 12,
    alpha: 0.85,
    mono: baseMono,
    octaves: [0.62, 0.23, 0.15],
    freq: [0.09, 0.31, 0.05, 0.17, 0.21, 0.06],
    ribbonBase: 0.33,
    ribbonAmp1: 0.34,
    ribbonAmp2: 0.1,
    ribbonFreq1: 12.0,
    ribbonFreq2: 27.0,
    ribbonNoise: 7.0,
    falloff: 4.2,
    gamma: 1.6,
    titleFont: baseTitle,
    titleSize: 60,
    titleWeight: 'bold',
    titleColor: 'rgba(245,245,255,0.96)',
    titleGlow: 15,
    titleGlowColor: 'rgba(255,255,255,0.30)',
    stroke: 'rgba(20,20,40,0.85)',
    strokeWidth: 2,
    seed: 5,
  },
  {
    title: 'ANSI-Aurora',
    ramp: ' .:-=+*#%@',
    palette: [
      [40, 240, 160],
      [120, 210, 255],
      [255, 110, 210],
    ],
    bg: ['#06060f', '#08122a'],
    cellW: 6,
    cellH: 10,
    alpha: 0.8,
    mono: baseMono,
    octaves: [0.58, 0.28, 0.14],
    freq: [0.1, 0.38, 0.04, 0.16, 0.2, 0.06],
    ribbonBase: 0.38,
    ribbonAmp1: 0.26,
    ribbonAmp2: 0.09,
    ribbonFreq1: 9.5,
    ribbonFreq2: 24.0,
    ribbonNoise: 6.0,
    falloff: 3.8,
    gamma: 1.5,
    titleFont: baseTitle,
    titleSize: 56,
    titleWeight: 900,
    titleColor: 'white',
    titleGlow: 12,
    titleGlowColor: 'rgba(200,220,255,0.35)',
    stroke: 'rgba(0,0,0,0.5)',
    strokeWidth: 2,
    seed: 6,
  },
  {
    title: 'ansi-aurora',
    ramp: ' ░▒▓█',
    palette: [
      [70, 255, 170],
      [90, 210, 255],
      [255, 140, 230],
    ],
    bg: ['#05060d', '#0a1532'],
    cellW: 9,
    cellH: 13,
    alpha: 0.75,
    mono: baseMono,
    octaves: [0.52, 0.3, 0.18],
    freq: [0.13, 0.36, 0.06, 0.2, 0.17, 0.07],
    ribbonBase: 0.34,
    ribbonAmp1: 0.3,
    ribbonAmp2: 0.14,
    ribbonFreq1: 8.0,
    ribbonFreq2: 21.0,
    ribbonNoise: 7.0,
    falloff: 3.4,
    gamma: 1.45,
    titleFont: baseTitle,
    titleSize: 62,
    titleWeight: 800,
    titleColor: 'rgba(255,255,255,0.96)',
    titleGlow: 10,
    titleGlowColor: 'rgba(255,255,255,0.25)',
    stroke: 'rgba(10,10,30,0.9)',
    strokeWidth: 3,
    seed: 7,
  },
  {
    title: 'ansi-aurora',
    ramp: '`^",:;Il!i~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$',
    palette: [
      [90, 255, 170],
      [100, 200, 255],
      [255, 120, 200],
    ],
    bg: ['#03070f', '#0c122c'],
    cellW: 8,
    cellH: 12,
    alpha: 0.85,
    mono: baseMono,
    octaves: [0.64, 0.22, 0.14],
    freq: [0.07, 0.33, 0.05, 0.16, 0.22, 0.05],
    ribbonBase: 0.31,
    ribbonAmp1: 0.33,
    ribbonAmp2: 0.11,
    ribbonFreq1: 11.5,
    ribbonFreq2: 24.0,
    ribbonNoise: 6.5,
    falloff: 4.0,
    gamma: 1.6,
    titleFont: baseTitle,
    titleSize: 60,
    titleWeight: 'bold',
    titleColor: 'rgba(250,250,255,0.96)',
    titleGlow: 14,
    titleGlowColor: 'rgba(200,220,255,0.35)',
    stroke: 'rgba(0,0,0,0.55)',
    strokeWidth: 2,
    seed: 8,
  },
  {
    title: 'ansi-aurora',
    ramp: ' .oO0@',
    palette: [
      [90, 255, 150],
      [110, 210, 255],
      [255, 90, 180],
    ],
    bg: ['#090d1d', '#0a1530'],
    cellW: 7,
    cellH: 11,
    alpha: 0.9,
    mono: baseMono,
    octaves: [0.6, 0.27, 0.13],
    freq: [0.09, 0.29, 0.04, 0.15, 0.21, 0.06],
    ribbonBase: 0.37,
    ribbonAmp1: 0.26,
    ribbonAmp2: 0.1,
    ribbonFreq1: 10.5,
    ribbonFreq2: 22.0,
    ribbonNoise: 7.2,
    falloff: 3.5,
    gamma: 1.45,
    titleFont: baseTitle,
    titleSize: 64,
    titleWeight: 800,
    titleColor: 'white',
    titleGlow: 12,
    titleGlowColor: 'rgba(255,255,255,0.25)',
    stroke: 'rgba(10,10,30,0.85)',
    strokeWidth: 3,
    seed: 9,
  },
  {
    title: 'ansi-aurora',
    ramp: ' .,:;i1tfLCG08@',
    palette: [
      [70, 255, 160],
      [120, 210, 255],
      [250, 100, 230],
    ],
    bg: ['#060916', '#0a132e'],
    cellW: 9,
    cellH: 13,
    alpha: 0.8,
    mono: baseMono,
    octaves: [0.57, 0.28, 0.15],
    freq: [0.1, 0.35, 0.05, 0.18, 0.18, 0.06],
    ribbonBase: 0.35,
    ribbonAmp1: 0.3,
    ribbonAmp2: 0.12,
    ribbonFreq1: 9.0,
    ribbonFreq2: 26.0,
    ribbonNoise: 6.8,
    falloff: 3.9,
    gamma: 1.55,
    titleFont: baseTitle,
    titleSize: 62,
    titleWeight: 900,
    titleColor: 'rgba(255,255,255,0.98)',
    titleGlow: 10,
    titleGlowColor: 'rgba(220,230,255,0.35)',
    stroke: 'rgba(0,0,0,0.6)',
    strokeWidth: 2,
    seed: 10,
  },
];

for (let i = 0; i < VARIANTS.length; i++) {
  await drawVariant(i, VARIANTS[i]);
}
