// Bias-free benchmark driver.
//
// Why not one Benchmark.js suite per scenario (the old approach)?
//  1. Order bias: one scenario function shared by every library in one process means the first
//     library gets monomorphic, inlined call sites and the rest inherit polymorphic ones.
//     Measured: aurora first 625k vs picocolors 440k ops/s; aurora last 345k vs 638k.
//  2. Constant folding: literal inputs let V8 pre-compute the library's work.
//  3. Silent no-ops: without a TTY most libraries disable colors; crashes were shown as 0 ops/sec.
//
// So: every (library, scenario) pair runs in its own fresh process (worker.js), libraries run in
// a new random order each round, inputs are opaque, FORCE_COLOR=3 is set for everyone, output is
// validated, and each library is compared with the reference as a PAIRED ratio per round (both
// measured back to back), reported as the median over rounds plus per-round geomeans.
//
// Usage:
//   node benchmarks/benchmark.js [options]
//   --libs=aurora,picocolors,chalk   libraries (aurora | git:<ref> | dir:<path> | npm package)
//                                    default: aurora + all competitors
//   --ref=<lib>                      ratios are relative to this lib (default: first in --libs)
//   --scenarios=all|a,b|tag:<tag>    default: all (tags: nesting, chaining, stress, simple, hot, ...)
//   --rounds=3                       independent rounds (each pair = new process per round)
//   --quick                          1 round, shorter samples (smoke test, not for decisions)
//   --literal                        keep literal inputs (lets V8 constant-fold; not realistic)
//   --sink=store|consume|length      what is done with every result (default store):
//                                    store keeps the string, consume also flattens + UTF-8 encodes
//                                    it (terminal-write cost), length only reads .length (lets V8
//                                    skip building the string: not for decisions)
//   --consume                        same as --sink=consume
//   --nocolor                        NO_COLOR=1 for every library (measures the disabled path)
//   --cold                           run without TurboFan/Maglev (short-lived CLI behaviour)
//   --stat=min|median|p95            per-process statistic (default min: least affected by load;
//                                    p95 = slow tail, measured over 40 shorter batches)
//   --json=<file>                    write raw per-round results
//
// A/B example (working tree vs last commit):  npm run bench:ab
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { cpus, loadavg } from 'node:os';
import { fileURLToPath, URL } from 'node:url';
import { COMPETITORS, resolveLib } from './libs.js';
import { SCENARIOS, TAGS } from './scenarios.js';

const args = Object.fromEntries(
  process.argv.slice(2).map(arg => {
    const [key, ...rest] = arg.replace(/^--/, '').split('=');
    return [key, rest.length ? rest.join('=') : true];
  })
);

const libNames = args.libs ? String(args.libs).split(',') : ['aurora', ...COMPETITORS];
const refName = args.ref ? String(args.ref) : libNames[0];
if (!libNames.includes(refName)) libNames.unshift(refName);

function selectScenarios(sel) {
  if (!sel || sel === 'all') return Object.keys(SCENARIOS);
  return String(sel)
    .split(',')
    .flatMap(s => {
      if (s.startsWith('tag:')) return Object.keys(TAGS).filter(k => TAGS[k].includes(s.slice(4)));
      if (!SCENARIOS[s]) throw new Error(`unknown scenario: ${s}`);
      return [s];
    });
}
const scenarios = [...new Set(selectScenarios(args.scenarios))];

const quick = !!args.quick;
const rounds = Number(args.rounds ?? (quick ? 1 : 3));
// Interference (other processes, efficiency cores) only ever adds time, so the fastest of the
// calibrated ~80 ms batches is the most stable estimate on a shared machine. --stat=median also
// works; --stat=p95 looks at the slow tail and needs more (shorter) batches to mean anything.
const stat = String(args.stat ?? 'min');
if (!['min', 'median', 'p95'].includes(stat)) throw new Error('--stat must be min, median or p95');
const sink = String(args.sink ?? (args.consume ? 'consume' : 'store'));
if (!['store', 'consume', 'length'].includes(sink)) {
  throw new Error('--sink must be store, consume or length');
}
const tail = stat === 'p95';
const opts = {
  literal: !!args.literal,
  sink,
  nocolor: !!args.nocolor,
  warmMs: Number(args.warm ?? (quick ? 150 : 300)),
  sampleMs: Number(args.sample ?? (quick ? 40 : tail ? 25 : 80)),
  samples: Number(args.samples ?? (quick ? 7 : tail ? 40 : 12)),
};
const nodeFlags = args.cold ? ['--no-opt', '--no-maglev'] : [];

const env = { ...process.env };
delete env.NO_COLOR;
delete env.FORCE_COLOR;
if (opts.nocolor) env.NO_COLOR = '1';
else env.FORCE_COLOR = '3';

const specs = Object.fromEntries(libNames.map(n => [n, resolveLib(n)]));
const worker = fileURLToPath(new URL('./worker.js', import.meta.url));

const mode = [
  opts.literal ? 'literal inputs' : 'opaque inputs',
  opts.nocolor ? 'NO_COLOR=1' : 'FORCE_COLOR=3',
  args.cold ? 'cold (no TurboFan/Maglev)' : 'optimizing JIT',
  `sink: ${sink}`,
]
  .filter(Boolean)
  .join(', ');
console.log(`node ${process.version} | ${cpus()[0]?.model ?? 'unknown CPU'} | ${mode}`);
console.log(
  `${libNames.length} libs x ${scenarios.length} scenarios x ${rounds} rounds, one process per pair\n`
);

const loadBefore = loadavg()[0];
const STATS = ['min', 'median', 'p95'];
// stat -> scenario -> lib -> [time per round] (index = round, NaN if unsupported)
const allResults = Object.fromEntries(STATS.map(k => [k, {}]));
const results = allResults[stat];
const errors = {}; // lib -> scenario -> message
for (let r = 0; r < rounds; r++) {
  for (const sc of scenarios) {
    const order = [...libNames].sort(() => Math.random() - 0.5);
    for (const name of order) {
      const out = execFileSync(
        process.execPath,
        [...nodeFlags, worker, JSON.stringify(specs[name]), sc, JSON.stringify(opts)],
        { env, encoding: 'utf8' }
      );
      const res = JSON.parse(out.trim().split('\n').pop());
      if (res.error) (errors[name] ??= {})[sc] = res.error;
      for (const k of STATS) {
        ((allResults[k][sc] ??= {})[name] ??= []).push(res.error ? NaN : res[k]);
      }
    }
    process.stderr.write(`\rround ${r + 1}/${rounds}  ${sc.padEnd(34)}`);
  }
}
process.stderr.write(`\r${' '.repeat(60)}\r`);

const median = xs => {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b);
  return s.length ? s[s.length >> 1] : NaN;
};
const spread = xs => (xs.length > 1 ? (Math.max(...xs) - Math.min(...xs)) / median(xs) : 0);
const fmtTime = ns =>
  !Number.isFinite(ns) ? '-' : ns >= 1000 ? `${(ns / 1000).toFixed(2)}µs` : `${ns.toFixed(0)}ns`;
const geomean = xs => Math.exp(xs.reduce((sum, x) => sum + Math.log(x), 0) / xs.length);

// Paired ratios: in every round lib and ref ran back to back (random order), so ratio[r] cancels
// slow drift such as other load starting or stopping. A scenario's ratio = median over rounds.
const others = libNames.filter(n => n !== refName);
const pairedRatios = (sc, n) =>
  results[sc][n].map((t, r) => t / results[sc][refName][r]).filter(Number.isFinite);

const label = n => (n.startsWith('dir:') ? `dir:${n.split('/').filter(Boolean).pop()}` : n);
const short = n => (label(n).length > 11 ? `${label(n).slice(0, 10)}…` : label(n));
console.log(
  `time per scenario call (${stat} of samples) for ${label(refName)}; others as ratio to it`
);
console.log(
  'lower = faster; ~ = paired ratios spread more than 5% across rounds; n/a = unsupported\n'
);
console.log(
  'scenario'.padEnd(32) +
    short(refName).padStart(11) +
    others.map(n => short(n).padStart(12)).join('')
);
const summary = Object.fromEntries(others.map(n => [n, { ratios: [], perRound: [] }]));
for (const sc of scenarios) {
  const refMed = median(results[sc][refName]);
  const refCell = errors[refName]?.[sc] ? 'n/a' : fmtTime(refMed);
  let line = `${sc.padEnd(32)}${refCell.padStart(10)} `;
  for (const n of others) {
    const ratios = errors[n]?.[sc] || errors[refName]?.[sc] ? [] : pairedRatios(sc, n);
    if (!ratios.length) {
      line += 'n/a'.padStart(12);
      continue;
    }
    const ratio = median(ratios);
    summary[n].ratios.push(ratio);
    ratios.forEach((x, r) => (summary[n].perRound[r] ??= []).push(x));
    line += `${ratio.toFixed(2)}${spread(ratios) > 0.05 ? '~' : ' '}`.padStart(12);
  }
  console.log(line);
}

console.log(
  `\nsummary vs ${label(refName)} (geometric mean of per-scenario ratios; per-round geomeans in [])`
);
for (const n of others) {
  const { ratios, perRound } = summary[n];
  if (!ratios.length) {
    console.log(`  ${label(n).padEnd(22)} no comparable scenarios`);
    continue;
  }
  const geo = geomean(ratios);
  let verdict;
  if (geo < 0.5) verdict = `${(1 / geo).toFixed(1)}x faster`;
  else if (geo < 1) verdict = `${((1 / geo - 1) * 100).toFixed(1)}% faster`;
  else if (geo > 2) verdict = `${geo.toFixed(1)}x slower`;
  else verdict = `${((geo - 1) * 100).toFixed(1)}% slower`;
  const rounds = perRound.map(xs => geomean(xs).toFixed(3)).join(' ');
  const faster = ratios.filter(x => x < 0.97).length;
  const slower = ratios.filter(x => x > 1.03).length;
  console.log(
    `  ${label(n).padEnd(22)} ${geo.toFixed(3)}  ${verdict.padEnd(14)} [${rounds}]  ` +
      `${ratios.length} scenarios: >3% faster in ${faster}, >3% slower in ${slower}`
  );
}

// The same processes also yield the other statistics: a real change shows up in all of them,
// while a difference in only one (usually p95) is more likely interference.
const otherStats = STATS.filter(k => k !== stat);
for (const n of others) {
  const cells = otherStats.map(k => {
    const ratios = scenarios
      .filter(sc => !errors[n]?.[sc] && !errors[refName]?.[sc])
      .map(sc =>
        median(
          allResults[k][sc][n]
            .map((t, r) => t / allResults[k][sc][refName][r])
            .filter(Number.isFinite)
        )
      )
      .filter(Number.isFinite);
    return ratios.length ? `${k} ${geomean(ratios).toFixed(3)}` : `${k} n/a`;
  });
  console.log(`  ${label(n).padEnd(22)} same run, other statistics: ${cells.join(', ')}`);
}

const unsupported = Object.entries(errors);
if (unsupported.length) {
  console.log('\nunsupported:');
  for (const [lib, byScenario] of unsupported) {
    const first = Object.values(byScenario)[0];
    const count = Object.keys(byScenario).length;
    console.log(`  ${label(lib).padEnd(22)} ${count} scenarios (e.g. ${first})`);
  }
}

const loadAfter = loadavg()[0];
const cores = cpus().length;
console.log(
  `\nload average: ${loadBefore.toFixed(1)} before, ${loadAfter.toFixed(1)} after (${cores} cores)`
);
if (Math.max(loadBefore, loadAfter) > cores * 0.5) {
  console.log(
    'WARNING: the machine was busy; expect noise. Re-run on an idle machine for decisions.'
  );
}
if (args.json) {
  writeFileSync(
    String(args.json),
    JSON.stringify({ mode, stat, results, allResults, errors }, null, 1)
  );
}
