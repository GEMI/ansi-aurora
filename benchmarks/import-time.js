// Start-up cost: what a short-lived CLI pays before and during its first colored lines.
//
//   node benchmarks/import-time.js [--libs=aurora,picocolors,...] [--runs=40]
//
// Each run is a fresh process that (1) creates process.stdout/stderr up front so their ~2 ms
// construction is not charged to whichever library touches them first, (2) times the dynamic
// import in-process (process start-up noise excluded), (3) times the first 40 color calls.
// Reported numbers are medians over all runs; libraries run in a new random order each round.
import { execFileSync } from 'node:child_process';
import { COMPETITORS, resolveLib } from './libs.js';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  })
);
const libNames = args.libs ? String(args.libs).split(',') : ['aurora', ...COMPETITORS.slice(0, 5)];
const runs = Number(args.runs ?? 40);
const specs = Object.fromEntries(libNames.map(n => [n, resolveLib(n)]));

const script = spec => `
process.stdout; process.stderr;
const t0 = performance.now();
const mod = await import(${JSON.stringify(spec.url)});
const t1 = performance.now();
const c = ${spec.kind === 'namespace' ? 'mod' : 'mod.default'};
let n = 0;
for (let i = 0; i < 20; i++) n += c.red('line ' + i).length + c.bold(c.cyan('INFO ' + i)).length;
const t2 = performance.now();
console.log(JSON.stringify({ importMs: t1 - t0, firstCallsUs: (t2 - t1) * 1000, n }));`;

const env = { ...process.env, FORCE_COLOR: '3' };
delete env.NO_COLOR;
const data = Object.fromEntries(libNames.map(n => [n, { importMs: [], firstCallsUs: [] }]));
for (let r = 0; r < runs; r++) {
  for (const n of [...libNames].sort(() => Math.random() - 0.5)) {
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script(specs[n])], {
      env,
      encoding: 'utf8',
    });
    const res = JSON.parse(out.trim().split('\n').pop());
    data[n].importMs.push(res.importMs);
    data[n].firstCallsUs.push(res.firstCallsUs);
  }
}
const median = xs => [...xs].sort((a, b) => a - b)[xs.length >> 1];
console.log(`node ${process.version}, ${runs} fresh processes per library (medians)\n`);
console.log(
  `${'library'.padEnd(24)}${'import (ms)'.padStart(12)}${'first 40 calls (µs)'.padStart(22)}`
);
for (const n of libNames) {
  console.log(
    (n.startsWith('dir:') ? `dir:${n.split('/').filter(Boolean).pop()}` : n).padEnd(24) +
      median(data[n].importMs).toFixed(2).padStart(12) +
      median(data[n].firstCallsUs).toFixed(1).padStart(22)
  );
}
