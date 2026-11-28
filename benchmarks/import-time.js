// Start-up cost: what a short-lived CLI pays before and during its first colored lines.
//
//   node benchmarks/import-time.js [--libs=aurora,picocolors,...] [--runs=40]
//
// Each run is a fresh process that (1) creates process.stdout/stderr up front so their ~2 ms
// construction is not charged to whichever library touches them first, (2) times the dynamic
// import in-process (process start-up noise excluded), (3) times the first 40 color calls,
// (4) times the first use of 24 different chains (`c.red.bold(x)`), for libraries that have them.
// Reported numbers are the median and the 95th percentile over all runs; libraries run in a new
// random order each round.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { COMPETITORS, resolveLib, ROOT } from './libs.js';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  })
);
const libNames = args.libs ? String(args.libs).split(',') : ['aurora', ...COMPETITORS.slice(0, 5)];
const runs = Number(args.runs ?? 40);

// The working tree (and its build in dist/) is imported from a copy, not in place: the same file
// imports about 0.1 ms slower once its path is longer than roughly 80 characters (measured with
// identical copies in directories of different name lengths), and the paths of extracted refs and
// of packages in node_modules are that long. The copies sit next to the extracted refs, in
// directories whose names are as long as theirs, so that all versions compare like for like.
const SNAPSHOTS = {
  aurora: ['worktree-current', 'index.js'],
  dist: ['dist-min-current', 'dist/index.js'],
};
function snapshot(name) {
  const [dirName, source] = SNAPSHOTS[name];
  const dir = join(ROOT, '.bench-cache', dirName);
  mkdirSync(dir, { recursive: true });
  copyFileSync(join(ROOT, source), join(dir, 'index.js'));
  copyFileSync(join(ROOT, 'package.json'), join(dir, 'package.json'));
  return { name, url: pathToFileURL(join(dir, 'index.js')).href, kind: 'default' };
}
const specs = Object.fromEntries(
  libNames.map(n => [n, SNAPSHOTS[n] ? snapshot(n) : resolveLib(n)])
);

const script = spec => `
process.stdout; process.stderr;
const t0 = performance.now();
const mod = await import(${JSON.stringify(spec.url)});
const t1 = performance.now();
const c = ${spec.kind === 'namespace' ? 'mod' : 'mod.default'};
let n = 0;
for (let i = 0; i < 20; i++) n += c.red('line ' + i).length + c.bold(c.cyan('INFO ' + i)).length;
const t2 = performance.now();
let firstChainsUs = null;
try {
  for (const color of ['red', 'green', 'yellow', 'blue', 'magenta', 'cyan']) {
    for (const style of ['bold', 'dim', 'underline']) n += c[color][style]('x').length;
    n += c[color].bold.underline('y').length;
  }
  firstChainsUs = (performance.now() - t2) * 1000;
} catch {}
console.log(JSON.stringify({ importMs: t1 - t0, firstCallsUs: (t2 - t1) * 1000, firstChainsUs, n }));`;

const env = { ...process.env, FORCE_COLOR: '3' };
delete env.NO_COLOR;
const data = Object.fromEntries(
  libNames.map(n => [n, { importMs: [], firstCallsUs: [], firstChainsUs: [] }])
);
for (let r = 0; r < runs; r++) {
  for (const n of [...libNames].sort(() => Math.random() - 0.5)) {
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', script(specs[n])], {
      env,
      encoding: 'utf8',
    });
    const res = JSON.parse(out.trim().split('\n').pop());
    data[n].importMs.push(res.importMs);
    data[n].firstCallsUs.push(res.firstCallsUs);
    if (res.firstChainsUs !== null) data[n].firstChainsUs.push(res.firstChainsUs);
  }
}
const sorted = xs => [...xs].sort((a, b) => a - b);
const median = xs => sorted(xs)[xs.length >> 1];
const p95 = xs => sorted(xs)[Math.min(xs.length - 1, Math.ceil(xs.length * 0.95) - 1)];
console.log(`node ${process.version}, ${runs} fresh processes per library\n`);
console.log(
  `${'library'.padEnd(24)}${'import ms: median'.padStart(18)}${'p95'.padStart(8)}` +
    `${'first 40 calls µs: median'.padStart(28)}${'p95'.padStart(8)}` +
    `${'first 24 chains µs: median'.padStart(29)}${'p95'.padStart(8)}`
);
for (const n of libNames) {
  console.log(
    (n.startsWith('dir:') ? `dir:${n.split('/').filter(Boolean).pop()}` : n).padEnd(24) +
      median(data[n].importMs).toFixed(2).padStart(18) +
      p95(data[n].importMs).toFixed(2).padStart(8) +
      median(data[n].firstCallsUs).toFixed(1).padStart(28) +
      p95(data[n].firstCallsUs).toFixed(1).padStart(8) +
      (data[n].firstChainsUs.length
        ? median(data[n].firstChainsUs).toFixed(1).padStart(29) +
          p95(data[n].firstChainsUs).toFixed(1).padStart(8)
        : 'n/a'.padStart(29))
  );
}
