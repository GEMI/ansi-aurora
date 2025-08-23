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

// meta helpers referencing ANSI codes and palettes remain in core.js

// color level detection remains in core.js to avoid env/process deps here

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

export { clamp01, hslToRgb, hsvToRgb, hwbToRgb, distanceRGB, rgbToAnsi256, parseHexColor, nearestBasicMeta };