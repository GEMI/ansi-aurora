// Measures ONE (library, scenario) pair in a fresh process and prints one JSON line.
// Spawned by benchmarks/benchmark.js; not meant to be run by hand.
//
// argv: <libJSON> <scenario> <optsJSON>
//   opts: { literal, sink, nocolor, warmMs, sampleMs, samples, scenarios }
//   sink: store (default) | consume | length - what happens to every result, see run() below
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { pickApi } from './libs.js';

const [libJSON, scenario, optsJSON] = process.argv.slice(2);
const spec = JSON.parse(libJSON);
const opts = JSON.parse(optsJSON);

// By default every literal/identifier argument `a.x('lit')` / `a.x(name)` is rewritten to
// `a.x(S('lit'))`, where S is a Map lookup V8 cannot see through. The output is identical, but
// the JIT can no longer pre-compute the library's work at compile time (with literal inputs,
// `a.red('test')` measures ~3 ns instead of the real ~20 ns).
async function loadScenarios(literal) {
  // opts.scenarios: another scenario file with the same exports (e.g. a rewritten copy)
  const url = new URL(opts.scenarios ?? './scenarios.js', import.meta.url);
  if (literal) return import(url.href);
  const src = readFileSync(url, 'utf8').replace(
    /(\ba\.[\w.]+\()('(?:[^'\\\n]|\\.)*'|[A-Za-z_$][\w$]*)\)/g,
    '$1S($2))'
  );
  const header = 'const __opaque = new Map();\nconst S = s => __opaque.get(s) ?? s;\n';
  return import(`data:text/javascript,${encodeURIComponent(header + src)}`);
}

const { SCENARIOS } = await loadScenarios(opts.literal);
const fn = SCENARIOS[scenario];
if (!fn) throw new Error(`unknown scenario ${scenario}`);
const lib = pickApi(await import(spec.url), spec.kind);

const now = () => Number(process.hrtime.bigint());
// What happens to each result decides what is measured:
//   store    the string is kept (it escapes), so the library really has to build it. Default.
//   consume  also flattens + UTF-8 encodes it, like writing to a terminal would. Use for decisions.
//   length   only reads .length. Kept for comparison, NOT for decisions: V8 can then delete the
//            string building altogether (a formatter measured 5 ns here and 17 ns with store).
let sink = 0;
let slot = 0;
const kept = new Array(16);
const run = {
  store: () => {
    kept[slot++ & 15] = String(fn(lib));
  },
  consume: () => {
    sink += Buffer.byteLength(String(fn(lib)), 'utf8');
  },
  length: () => {
    sink += String(fn(lib)).length;
  },
}[opts.sink ?? 'store'];
if (!run) throw new Error(`unknown sink ${opts.sink}`);

// Validate before measuring: crashes are "unsupported", and a library that silently returns
// uncolored text (e.g. because stdout is not a TTY) must not be benchmarked as if it worked.
let sample;
try {
  sample = String(fn(lib));
} catch (e) {
  console.log(JSON.stringify({ error: `${e.constructor.name}: ${e.message}`.slice(0, 140) }));
  process.exit(0);
}
const hasAnsi = sample.includes('\x1b[');
if (!opts.nocolor && !hasAnsi) {
  console.log(JSON.stringify({ error: 'output has no ANSI codes (colors disabled?)' }));
  process.exit(0);
}
if (opts.nocolor && hasAnsi) {
  console.log(JSON.stringify({ error: 'output has ANSI codes although colors are disabled' }));
  process.exit(0);
}

// Warm up until the JIT has settled, then calibrate batches to ~sampleMs each
const t0 = now();
let iterations = 0;
while (now() - t0 < opts.warmMs * 1e6) {
  for (let i = 0; i < 50; i++) run();
  iterations += 50;
}
const batch = Math.max(1, Math.round((opts.sampleMs * 1e6) / ((now() - t0) / iterations)));

const samples = [];
for (let s = 0; s < opts.samples; s++) {
  const t = now();
  for (let i = 0; i < batch; i++) run();
  samples.push((now() - t) / batch);
}
samples.sort((x, y) => x - y);
// p95 = the slow tail of the batches (GC pauses, deopts, interference); min = the quiet-machine cost
const p95 = samples[Math.min(samples.length - 1, Math.ceil(samples.length * 0.95) - 1)];
console.log(
  JSON.stringify({ median: samples[samples.length >> 1], min: samples[0], p95, batch, sink })
);
