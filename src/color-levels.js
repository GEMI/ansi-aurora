export const ANSI_CODES = {
  // Reset
  RESET: '\x1b[0m',

  // Styles
  BOLD_OPEN: '\x1b[1m',
  BOLD_CLOSE: '\x1b[22m',
  BOLD_REPLACE: '\x1b[22m\x1b[1m',

  DIM_OPEN: '\x1b[2m',
  DIM_CLOSE: '\x1b[22m',
  DIM_REPLACE: '\x1b[22m\x1b[2m',

  ITALIC_OPEN: '\x1b[3m',
  ITALIC_CLOSE: '\x1b[23m',

  UNDERLINE_OPEN: '\x1b[4m',
  UNDERLINE_CLOSE: '\x1b[24m',

  BLINK_OPEN: '\x1b[5m',
  BLINK_CLOSE: '\x1b[25m',

  REVERSE_OPEN: '\x1b[7m',
  REVERSE_CLOSE: '\x1b[27m',

  HIDDEN_OPEN: '\x1b[8m',
  HIDDEN_CLOSE: '\x1b[28m',

  STRIKETHROUGH_OPEN: '\x1b[9m',
  STRIKETHROUGH_CLOSE: '\x1b[29m',

  // Foreground colors
  BLACK: '\x1b[30m',
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
  MAGENTA: '\x1b[35m',
  CYAN: '\x1b[36m',
  WHITE: '\x1b[37m',
  FG_RESET: '\x1b[39m',

  // Bright foreground colors
  BRIGHT_BLACK: '\x1b[90m',
  BRIGHT_RED: '\x1b[91m',
  BRIGHT_GREEN: '\x1b[92m',
  BRIGHT_YELLOW: '\x1b[93m',
  BRIGHT_BLUE: '\x1b[94m',
  BRIGHT_MAGENTA: '\x1b[95m',
  BRIGHT_CYAN: '\x1b[96m',
  BRIGHT_WHITE: '\x1b[97m',

  // Background colors
  BG_BLACK: '\x1b[40m',
  BG_RED: '\x1b[41m',
  BG_GREEN: '\x1b[42m',
  BG_YELLOW: '\x1b[43m',
  BG_BLUE: '\x1b[44m',
  BG_MAGENTA: '\x1b[45m',
  BG_CYAN: '\x1b[46m',
  BG_WHITE: '\x1b[47m',
  BG_RESET: '\x1b[49m',

  // Bright background colors
  BG_BRIGHT_BLACK: '\x1b[100m',
  BG_BRIGHT_RED: '\x1b[101m',
  BG_BRIGHT_GREEN: '\x1b[102m',
  BG_BRIGHT_YELLOW: '\x1b[103m',
  BG_BRIGHT_BLUE: '\x1b[104m',
  BG_BRIGHT_MAGENTA: '\x1b[105m',
  BG_BRIGHT_CYAN: '\x1b[106m',
  BG_BRIGHT_WHITE: '\x1b[107m',
};

export const BASIC_FG = [
  [ANSI_CODES.BLACK, ANSI_CODES.FG_RESET, [0, 0, 0]],
  [ANSI_CODES.RED, ANSI_CODES.FG_RESET, [205, 0, 0]],
  [ANSI_CODES.GREEN, ANSI_CODES.FG_RESET, [0, 205, 0]],
  [ANSI_CODES.YELLOW, ANSI_CODES.FG_RESET, [205, 205, 0]],
  [ANSI_CODES.BLUE, ANSI_CODES.FG_RESET, [0, 0, 238]],
  [ANSI_CODES.MAGENTA, ANSI_CODES.FG_RESET, [205, 0, 205]],
  [ANSI_CODES.CYAN, ANSI_CODES.FG_RESET, [0, 205, 205]],
  [ANSI_CODES.WHITE, ANSI_CODES.FG_RESET, [229, 229, 229]],
  [ANSI_CODES.BRIGHT_BLACK, ANSI_CODES.FG_RESET, [127, 127, 127]],
  [ANSI_CODES.BRIGHT_RED, ANSI_CODES.FG_RESET, [255, 0, 0]],
  [ANSI_CODES.BRIGHT_GREEN, ANSI_CODES.FG_RESET, [0, 255, 0]],
  [ANSI_CODES.BRIGHT_YELLOW, ANSI_CODES.FG_RESET, [255, 255, 0]],
  [ANSI_CODES.BRIGHT_BLUE, ANSI_CODES.FG_RESET, [92, 92, 255]],
  [ANSI_CODES.BRIGHT_MAGENTA, ANSI_CODES.FG_RESET, [255, 0, 255]],
  [ANSI_CODES.BRIGHT_CYAN, ANSI_CODES.FG_RESET, [0, 255, 255]],
  [ANSI_CODES.BRIGHT_WHITE, ANSI_CODES.FG_RESET, [255, 255, 255]],
];

export const BASIC_BG = [
  [ANSI_CODES.BG_BLACK, ANSI_CODES.BG_RESET, [0, 0, 0]],
  [ANSI_CODES.BG_RED, ANSI_CODES.BG_RESET, [205, 0, 0]],
  [ANSI_CODES.BG_GREEN, ANSI_CODES.BG_RESET, [0, 205, 0]],
  [ANSI_CODES.BG_YELLOW, ANSI_CODES.BG_RESET, [205, 205, 0]],
  [ANSI_CODES.BG_BLUE, ANSI_CODES.BG_RESET, [0, 0, 238]],
  [ANSI_CODES.BG_MAGENTA, ANSI_CODES.BG_RESET, [205, 0, 205]],
  [ANSI_CODES.BG_CYAN, ANSI_CODES.BG_RESET, [0, 205, 205]],
  [ANSI_CODES.BG_WHITE, ANSI_CODES.BG_RESET, [229, 229, 229]],
  [ANSI_CODES.BG_BRIGHT_BLACK, ANSI_CODES.BG_RESET, [127, 127, 127]],
  [ANSI_CODES.BG_BRIGHT_RED, ANSI_CODES.BG_RESET, [255, 0, 0]],
  [ANSI_CODES.BG_BRIGHT_GREEN, ANSI_CODES.BG_RESET, [0, 255, 0]],
  [ANSI_CODES.BG_BRIGHT_YELLOW, ANSI_CODES.BG_RESET, [255, 255, 0]],
  [ANSI_CODES.BG_BRIGHT_BLUE, ANSI_CODES.BG_RESET, [92, 92, 255]],
  [ANSI_CODES.BG_BRIGHT_MAGENTA, ANSI_CODES.BG_RESET, [255, 0, 255]],
  [ANSI_CODES.BG_BRIGHT_CYAN, ANSI_CODES.BG_RESET, [0, 255, 255]],
  [ANSI_CODES.BG_BRIGHT_WHITE, ANSI_CODES.BG_RESET, [255, 255, 255]],
];
function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  s = clamp01(s / 100);
  l = clamp01(l / 100);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0,
    g = 0,
    b = 0;
  if (hp < 1) {
    r = c;
    g = x;
  } else if (hp < 2) {
    r = x;
    g = c;
  } else if (hp < 3) {
    g = c;
    b = x;
  } else if (hp < 4) {
    g = x;
    b = c;
  } else if (hp < 5) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const m = l - c / 2;
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function hsvToRgb(h, s, v) {
  h = ((h % 360) + 360) % 360;
  s = clamp01(s / 100);
  v = clamp01(v / 100);
  const c = v * s;
  const hp = h / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r = 0,
    g = 0,
    b = 0;
  if (hp < 1) {
    r = c;
    g = x;
  } else if (hp < 2) {
    r = x;
    g = c;
  } else if (hp < 3) {
    g = c;
    b = x;
  } else if (hp < 4) {
    g = x;
    b = c;
  } else if (hp < 5) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  const m = v - c;
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function hwbToRgb(h, w, bl) {
  h = ((h % 360) + 360) % 360;
  w = clamp01(w / 100);
  bl = clamp01(bl / 100);
  const [ri, gi, bi] = hsvToRgb(h, 100, 100).map(x => x / 255);
  const inv = w + bl;
  const f = inv > 1 ? 1 / inv : 1;
  const r = (ri * (1 - w - bl) + w) * 255 * f;
  const g = (gi * (1 - w - bl) + w) * 255 * f;
  const b = (bi * (1 - w - bl) + w) * 255 * f;
  return [Math.round(r), Math.round(g), Math.round(b)];
}

const sq = x => x * x;
function distanceRGB(a, b) {
  return sq(a[0] - b[0]) + sq(a[1] - b[1]) + sq(a[2] - b[2]);
}

function nearestBasicMeta(isBg, r, g, b, backgrounds, foregrounds) {
  const list = isBg ? backgrounds : foregrounds;
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const d = distanceRGB([r, g, b], list[i][2]);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  const [open, close] = list[best];
  return { open, close, replace: open };
}

function rgbToAnsi256(r, g, b) {
  const gray = Math.round(((r + g + b) / 3 - 8) / 10);
  if (gray >= 0 && gray <= 23) return 232 + gray;
  const to6 = v => Math.round((v / 255) * 5);
  const ri = to6(r),
    gi = to6(g),
    bi = to6(b);
  return 16 + 36 * ri + 6 * gi + bi;
}

function parseHexColor(hex) {
  if (typeof hex !== 'string') return null;
  let s = hex.trim();
  if (s[0] === '#') s = s.slice(1);
  if (s.length === 3) {
    const r = parseInt(s[0] + s[0], 16);
    const g = parseInt(s[1] + s[1], 16);
    const b = parseInt(s[2] + s[2], 16);
    return [r, g, b];
  }
  if (s.length === 6) {
    const r = parseInt(s.slice(0, 2), 16);
    const g = parseInt(s.slice(2, 4), 16);
    const b = parseInt(s.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

export {
  hslToRgb,
  hsvToRgb,
  hwbToRgb,
  distanceRGB,
  rgbToAnsi256,
  parseHexColor,
  nearestBasicMeta,
};

export function metaFromRgb(isBg, r, g, b, level, backgrounds, foregrounds, ANSI_CODES) {
  if (level <= 0) return { open: '', close: '', replace: '' };
  if (level === 1) {
    return nearestBasicMeta(isBg, r, g, b, backgrounds, foregrounds);
  }
  if (level === 2) {
    const idx = rgbToAnsi256(r, g, b);
    const open = isBg ? `\x1b[48;5;${idx}m` : `\x1b[38;5;${idx}m`;
    const close = isBg ? ANSI_CODES.BG_RESET : ANSI_CODES.FG_RESET;
    return { open, close, replace: open };
  }
  const open = isBg ? `\x1b[48;2;${r};${g};${b}m` : `\x1b[38;2;${r};${g};${b}m`;
  const close = isBg ? ANSI_CODES.BG_RESET : ANSI_CODES.FG_RESET;
  return { open, close, replace: open };
}

export function metaFromAnsi256(isBg, n, level, backgrounds, foregrounds, ANSI_CODES) {
  if (level <= 0) return { open: '', close: '', replace: '' };
  if (level >= 2) {
    const open = isBg ? `\x1b[48;5;${n}m` : `\x1b[38;5;${n}m`;
    const close = isBg ? ANSI_CODES.BG_RESET : ANSI_CODES.FG_RESET;
    return { open, close, replace: open };
  }
  let r = 0,
    g = 0,
    b = 0;
  if (n >= 232) {
    const c = 8 + (n - 232) * 10;
    r = g = b = c;
  } else if (n >= 16) {
    const i = n - 16;
    const ri = Math.floor(i / 36) % 6;
    const gi = Math.floor(i / 6) % 6;
    const bi = i % 6;
    const to255 = v => (v === 0 ? 0 : Math.round((v * 255) / 5));
    r = to255(ri);
    g = to255(gi);
    b = to255(bi);
  } else {
    const palette = isBg ? backgrounds : foregrounds;
    const [open, close] = palette[n % palette.length];
    return { open, close, replace: open };
  }
  return nearestBasicMeta(isBg, r, g, b, backgrounds, foregrounds);
}
