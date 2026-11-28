// Output-equivalence gate for performance work: the working tree must produce exactly the same
// output as a reference version of ansi-aurora.
//
//   node tests/equivalence.js [--ref=git:HEAD|dir:<path>] [--cases=20000] [--allow-byte-diffs]
//
// 1. Every benchmark scenario, byte-compared (stateful scenarios skipped).
// 2. Random trees of nested calls, chains, concatenations and odd inputs (empty strings, numbers,
//    null/undefined, newlines, emoji, text that already contains a close code), byte-compared.
// 3. When bytes differ, the SGR sequences are replayed per character; with --allow-byte-diffs only
//    differences in what a terminal would display fail.
// 4. Disabled mode: the colors-off instance must return exactly the enabled output with every ANSI
//    code stripped (checked on the working tree alone).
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

// Environment-dependent paths (hex()/rgb() re-read env per call) must see the same env
delete process.env.NO_COLOR;
process.env.FORCE_COLOR = '3';

const candMod = await import(pathToFileURL(join(ROOT, 'index.js')).href);
const refMod = await import(resolveLib(refName).url);
const cand = candMod.createAnsiAuroraLazy({ level: 3 });
const ref = refMod.createAnsiAuroraLazy({ level: 3 });
const candOff = candMod.createAnsiAuroraLazy(false);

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

console.log(`reference: ${refName}`);
console.log(
  `enabled:  ${checks} comparisons, ${byteDiffs} byte differences${allowByteDiffs ? ' (allowed if rendering is identical)' : ''}`
);
console.log(`disabled: ${disabledFailures} cases differ from the stripped enabled output`);
if (failures.length) {
  console.log(
    `\nFAILED (${failures.length} shown below, max 10):\n${failures.slice(0, 10).join('\n')}`
  );
  process.exitCode = 1;
} else {
  console.log('\nOK');
}
