// Output-equivalence gate for performance work: the working tree must produce exactly the same
// output as a reference version of ansi-aurora.
//
//   node tests/equivalence.js [--ref=git:HEAD|dir:<path>] [--cases=20000] [--allow-byte-diffs]
//                             [--show=10]   how many differences to print (a bug fix changes
//                                           output on purpose: list them all and read them)
//
// 1. Every benchmark scenario, byte-compared (stateful scenarios skipped).
// 2. Random trees of nested calls, chains, concatenations and odd inputs (empty strings, numbers,
//    null/undefined, newlines, emoji, text that already contains a close code), byte-compared.
// 3. When bytes differ, the SGR sequences are replayed per character; with --allow-byte-diffs only
//    differences in what a terminal would display fail.
// 4. Disabled mode: the colors-off instance must return exactly the enabled output with every ANSI
//    code stripped (checked on the working tree alone).
// 5. The rest of the API surface (all levels, dynamic colors, Instance, standalone helpers).
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { resolveLib, ROOT } from '../benchmarks/libs.js';
import { SCENARIOS, TAGS } from '../benchmarks/scenarios.js';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  })
);
const refName = String(args.ref ?? 'git:HEAD');
const CASES = Number(args.cases ?? 20000);
const allowByteDiffs = !!args['allow-byte-diffs'];
const SHOW = Number(args.show ?? 10);

// Environment-dependent paths (hex()/rgb() re-read env per call) must see the same env
delete process.env.NO_COLOR;
process.env.FORCE_COLOR = '3';

const candMod = await import(pathToFileURL(join(ROOT, 'index.js')).href);
const refMod = await import(resolveLib(refName).url);
// createAurora() was called createAnsiAuroraLazy() before the first release
const create = mod => mod.createAurora ?? mod.createAnsiAuroraLazy;
const cand = create(candMod)({ level: 3 });
const ref = create(refMod)({ level: 3 });
const candOff = create(candMod)(false);

// ---- SGR replay: what would a terminal display, character by character? ----
const RESET = { fg: 'd', bg: 'd', b: 0, d: 0, i: 0, u: 0, k: 0, v: 0, h: 0, x: 0 };
const SIMPLE = {
  1: ['b', 1],
  2: ['d', 1],
  3: ['i', 1],
  23: ['i', 0],
  4: ['u', 1],
  24: ['u', 0],
  5: ['k', 1],
  25: ['k', 0],
  7: ['v', 1],
  27: ['v', 0],
  8: ['h', 1],
  28: ['h', 0],
  9: ['x', 1],
  29: ['x', 0],
};
export function render(s) {
  const st = { ...RESET };
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (s.charCodeAt(i) === 27 && s[i + 1] === '[') {
      let j = i + 2;
      while (j < s.length && !/[@-~]/.test(s[j])) j++;
      if (s[j] === 'm') {
        const ps = s
          .slice(i + 2, j)
          .split(';')
          .map(x => (x === '' ? 0 : Number(x)));
        for (let k = 0; k < ps.length; k++) {
          const p = ps[k];
          if (p === 0) Object.assign(st, RESET);
          else if (p === 22) st.b = st.d = 0;
          else if (SIMPLE[p]) st[SIMPLE[p][0]] = SIMPLE[p][1];
          else if ((p >= 30 && p <= 37) || (p >= 90 && p <= 97)) st.fg = String(p);
          else if (p === 39) st.fg = 'd';
          else if ((p >= 40 && p <= 47) || (p >= 100 && p <= 107)) st.bg = String(p);
          else if (p === 49) st.bg = 'd';
          else if (p === 38 || p === 48) {
            const key = p === 38 ? 'fg' : 'bg';
            if (ps[k + 1] === 5) {
              st[key] = `5:${ps[k + 2]}`;
              k += 2;
            } else if (ps[k + 1] === 2) {
              st[key] = `2:${ps[k + 2]},${ps[k + 3]},${ps[k + 4]}`;
              k += 4;
            }
          }
        }
      }
      i = j;
      continue;
    }
    out.push(s[i] + JSON.stringify(st));
  }
  return out.join('\n');
}

const failures = [];
let byteDiffs = 0;
let checks = 0;
function compare(label, expected, actual) {
  checks++;
  if (expected === actual) return;
  byteDiffs++;
  if (allowByteDiffs && render(expected) === render(actual)) return;
  failures.push(
    `${label}\n    expected ${JSON.stringify(expected).slice(0, 200)}\n    actual   ${JSON.stringify(actual).slice(0, 200)}`
  );
}
const attempt = f => {
  try {
    return String(f());
  } catch (e) {
    return `THROWS ${e.constructor.name}`;
  }
};

// 1. scenarios
for (const [name, fn] of Object.entries(SCENARIOS)) {
  if (TAGS[name].includes('stateful')) continue;
  compare(
    `scenario ${name}`,
    attempt(() => fn(ref)),
    attempt(() => fn(cand))
  );
}

// 2. random trees
const STYLES = [
  'bold',
  'dim',
  'italic',
  'underline',
  'inverse',
  'strikethrough',
  'red',
  'green',
  'yellow',
  'blue',
  'magenta',
  'cyan',
  'white',
  'gray',
  'redBright',
  'bgRed',
  'bgGreen',
  'bgBlue',
  'bgYellow',
  'bgGray',
  'reset',
];
const TEXTS = [
  '',
  'x',
  'INFO',
  'hello world',
  'line1\nline2',
  '\x1b[39mraw-close',
  'α😀',
  42,
  null,
  undefined,
];
let seed = 12345;
const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
function gen(depth) {
  const r = rnd(depth > 3 ? 2 : 6);
  if (r < 2) return { t: 'text', v: TEXTS[rnd(r === 0 ? TEXTS.length : 4)] };
  if (r < 4) return { t: 'call', s: STYLES[rnd(STYLES.length)], c: gen(depth + 1) };
  if (r === 4) {
    const chain = Array.from({ length: 2 + rnd(4) }, () => STYLES[rnd(STYLES.length)]);
    return { t: 'chain', s: chain, c: gen(depth + 1) };
  }
  return { t: 'cat', a: gen(depth + 1), b: gen(depth + 1) };
}
function evaluate(lib, n) {
  if (n.t === 'text') return n.v;
  if (n.t === 'call') return lib[n.s](evaluate(lib, n.c));
  if (n.t === 'chain') return n.s.reduce((f, s) => f[s], lib)(evaluate(lib, n.c));
  return `${evaluate(lib, n.a)}${evaluate(lib, n.b)}`;
}
const trees = Array.from({ length: CASES }, () => gen(0));
trees.forEach((tree, k) =>
  compare(
    `random case #${k} ${JSON.stringify(tree).slice(0, 160)}`,
    attempt(() => evaluate(ref, tree)),
    attempt(() => evaluate(cand, tree))
  )
);

// 4. disabled mode == stripped enabled output (no raw ANSI in the input text for this check)
let disabledFailures = 0;
const strip = s => s.replace(/\x1b\[[0-9;]*m/g, '');
const plain = n => JSON.stringify(n).includes('\\u001b') === false;
trees.filter(plain).forEach((tree, k) => {
  const expected = attempt(() => strip(String(evaluate(cand, tree))));
  const actual = attempt(() => evaluate(candOff, tree));
  if (expected !== actual) {
    disabledFailures++;
    if (disabledFailures <= 3)
      failures.push(
        `disabled mode case #${k}\n    expected ${JSON.stringify(expected).slice(0, 120)}\n    actual   ${JSON.stringify(actual).slice(0, 120)}`
      );
  }
});

// 5. API surface: everything else a user can reach must behave like the reference too: every
//    level, every style and its metadata, the dynamic color factories, `new Instance()` and the
//    standalone helpers (which follow FORCE_COLOR on every call).
//    Names (exports, instance keys, chainable styles) may only be added, never removed.
function surface(mod) {
  const out = new Map();
  const put = (label, f) => out.set(label, attempt(f));
  const SAMPLES = ['x', '', 'a\x1b[39mb\x1b[49mc\x1b[22md', 42, null];
  const each = f => SAMPLES.map(t => attempt(() => f(t))).join(' | ');
  const label = args => args.map(String).join(',');

  let state = 99;
  const pick = xs => xs[(state = (state * 1103515245 + 12345) & 0x7fffffff) % xs.length];
  const triples = (a, b, c, n) => Array.from({ length: n }, () => [pick(a), pick(b), pick(c)]);
  const BYTES = [0, 1, 51, 87, 127, 128, 200, 255, 256, -20, 12.7, NaN];
  const HUES = [0, 30, 59.9, 60, 120, 180, 240, 300, 359, 360, 400, -30, 720.5, NaN];
  const PERCENT = [0, 25, 50, 75, 100, 120, -10];
  const HEX = [
    ...['#FF5733', 'ff0000', '#00ff00', '#0000FF', '#ffff00', '#ff00ff', '#00ffff', '#ffffff'],
    ...['#000000', '#f00', '#12', '', 'zzzzzz', '#804020', '#208040', '#204080', ' #abcdef '],
    ...[123, undefined],
  ].map(x => [x]);
  const CODES = [0, 1, 7, 8, 15, 16, 100, 196, 231, 232, 255, 256, -1, 3.7, NaN, '5'].map(x => [x]);
  const PURE = [0, 255].flatMap(r => [0, 255].flatMap(g => [0, 255].map(b => [r, g, b])));
  const RGB = [...PURE, ...triples(BYTES, BYTES, BYTES, 60)];
  const HUE = triples(HUES, PERCENT, PERCENT, 60);
  const ARGS = {
    ...{ hex: HEX, bgHex: HEX, rgb: RGB, bgRgb: RGB, hsl: HUE, bgHsl: HUE, hsv: HUE, bgHsv: HUE },
    ...{ hwb: HUE, bgHwb: HUE, ansi256: CODES, bgAnsi256: CODES, ansi: CODES, bgAnsi: CODES },
  };
  const DYNAMIC = Object.keys(ARGS);
  const NOT_STYLES = [...DYNAMIC, 'Instance', 'constructor', 'stripColor', 'replaceClose'];
  NOT_STYLES.push('getSupportsColor', 'compile');
  const names = o => Object.getOwnPropertyNames(o).sort().join();

  put('names:exports', () => Object.keys(mod).sort().join());
  put('supportsColor', () => JSON.stringify([mod.supportsColor, mod.getSupportsColor()]));
  put('stripColor', () => each(mod.stripColor));
  put(
    'default instances',
    () =>
      JSON.stringify([mod.default === mod.auroraStdout, mod.aurora === mod.auroraStdout]) +
      JSON.stringify([mod.auroraStdout.level, mod.auroraStderr.level, each(mod.auroraStderr.red)])
  );

  for (const level of [0, 1, 2, 3]) {
    const inst = create(mod)({ level });
    const L = `level ${level}`;
    put(`names:${L} keys`, () => Object.keys(inst).sort().join());
    put(`${L} meta`, () =>
      JSON.stringify([
        ...[inst.level, inst.isColorSupported, inst.supportsColor, typeof inst.Instance],
        ...[inst.constructor === inst.Instance, Object.isFrozen(inst)],
        inst.replaceClose('a-b-a-b', '-', '+', 1),
      ])
    );
    for (const k of Object.keys(inst)) {
      const f = inst[k];
      if (typeof f !== 'function' || NOT_STYLES.includes(k)) continue;
      const meta = [f.open, f.close, f.replace, f._optimized];
      if (f._style) meta.push(f._style.open, f._style.close, f._style.replace);
      put(`${L} ${k}`, () => each(f) + JSON.stringify(meta));
    }
    if (level) put(`names:${L} chainable`, () => names(Object.getPrototypeOf(inst.red)));
    put(`${L} chains`, () =>
      [inst.red.bold, inst.bold.dim, inst.gray.underline.bgBlue, inst.reset.red.reset.italic]
        .map(each)
        .concat(inst.red.bold === inst.red.bold)
        .join(' || ')
    );
    for (const name of DYNAMIC) {
      for (const args of ARGS[name]) {
        put(
          `${L} ${name}(${label(args)})`,
          () => each(inst[name](...args)) + (inst[name](...args) === inst[name](...args))
        );
      }
    }
    for (const options of [{ level }, undefined]) {
      const I = `${L} new Instance(${JSON.stringify(options)})`;
      put(`names:${I} keys`, () => Object.keys(new inst.Instance(options)).sort().join());
      put(I, () => {
        const i = new inst.Instance(options);
        return [
          JSON.stringify([i.level, i.isColorSupported, i.supportsColor, Object.isFrozen(i)]),
          each(i.red),
          each(i.red.bold),
          ...DYNAMIC.flatMap(name => ARGS[name].map(args => attempt(() => each(i[name](...args))))),
        ].join(' || ');
      });
    }
  }

  // FORCE_COLOR=0 is left out: the standalone helpers of older versions never return there
  for (const force of ['1', '2', '3']) {
    process.env.FORCE_COLOR = force;
    for (const name of DYNAMIC) {
      for (const args of ARGS[name]) {
        put(`FORCE_COLOR=${force} standalone ${name}(${label(args)})`, () => {
          const f = mod[name](...args);
          return [
            ...[each(f), f('a', 'b', 3), f`t ${1} u ${'v'}`, f.bold('x'), f.underline.red('y')],
            ...[f.bgBlue('p\x1b[49mq'), JSON.stringify(f._aaStyles), f._aaPerLineReopen],
            f.rgb(1, 2, 3).bgHex('#0000ff').ansi(3).bgAnsi256(7).hsl(10, 20, 30)('w'),
            f === mod[name](...args),
          ].join(' || ');
        });
      }
    }
    put(`names:FORCE_COLOR=${force} standalone chainable`, () =>
      names(Object.getPrototypeOf(mod.hex('#123456')))
    );
  }
  process.env.FORCE_COLOR = '3';
  return out;
}

const refSurface = surface(refMod);
const candSurface = surface(candMod);
let surfaceDiffs = 0;
for (const [key, expected] of refSurface) {
  const actual = candSurface.get(key);
  const same = key.startsWith('names:')
    ? actual !== undefined && expected.split(',').every(n => actual.split(',').includes(n))
    : expected === actual;
  if (same) continue;
  surfaceDiffs++;
  failures.push(
    `API surface: ${key}\n    expected ${JSON.stringify(expected).slice(0, 300)}\n    actual   ${JSON.stringify(actual).slice(0, 300)}`
  );
}

console.log(`reference: ${refName}`);
console.log(
  `enabled:  ${checks} comparisons, ${byteDiffs} byte differences${allowByteDiffs ? ' (allowed if rendering is identical)' : ''}`
);
console.log(`disabled: ${disabledFailures} cases differ from the stripped enabled output`);
console.log(`surface:  ${refSurface.size} API checks, ${surfaceDiffs} differences`);
if (failures.length) {
  console.log(
    `\nFAILED (${failures.length} shown below, max ${SHOW}):\n${failures.slice(0, SHOW).join('\n')}`
  );
  process.exitCode = 1;
} else {
  console.log('\nOK');
}
