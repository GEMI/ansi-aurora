// End-to-end cost of printing colored lines: formatting + handing them to stdout.
//
//   node benchmarks/writer.js [--lines=200000] [--runs=15] [--target=file|pipe]
//
// Compares one stream.write() per line with createWriter() (lines collected and written in
// blocks). Every run is a fresh process whose stdout is /dev/null (--target=file, what
// `program > out.log` does) or a pipe that the parent drains (--target=pipe, `program | less`).
// Reported: nanoseconds per line, median and 95th percentile over the runs.
import { spawnSync } from 'node:child_process';
import { openSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { ROOT } from './libs.js';

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const [k, ...v] = a.replace(/^--/, '').split('=');
    return [k, v.length ? v.join('=') : true];
  })
);
const lines = Number(args.lines ?? 200000);
const runs = Number(args.runs ?? 15);
const target = String(args.target ?? 'file');
const lib = pathToFileURL(join(ROOT, 'index.js')).href;

const PRINT = { writer: 'out.line(line);', direct: 'process.stdout.write(line + "\\n");' };
const script = mode => `
import aurora, { createWriter } from ${JSON.stringify(lib)};
const out = createWriter(process.stdout);
const start = process.hrtime.bigint();
for (let i = 0; i < ${lines}; i++) {
  const line = \`\${aurora.gray(\`12:00:\${i % 60}\`)} \${aurora.cyan('INFO')} \${aurora.green(\`request #\${i} served\`)} \${aurora.yellow.bold(\`\${(i * 7) % 1000}ms\`)}\`;
  ${PRINT[mode]}
}
out.flush();
const elapsed = Number(process.hrtime.bigint() - start);
process.stderr.write(String(elapsed / ${lines}));`;

const env = { ...process.env, FORCE_COLOR: '3' };
delete env.NO_COLOR;
const stdout = target === 'pipe' ? 'pipe' : openSync('/dev/null', 'w');
const results = { 'write per line': [], 'createWriter()': [] };
for (let r = 0; r < runs; r++) {
  for (const name of Object.keys(results).sort(() => Math.random() - 0.5)) {
    const mode = name === 'createWriter()' ? 'writer' : 'direct';
    const res = spawnSync(process.execPath, ['--input-type=module', '-e', script(mode)], {
      env,
      stdio: ['ignore', stdout, 'pipe'],
      maxBuffer: 1 << 30,
    });
    if (res.status !== 0) throw new Error(String(res.stderr));
    results[name].push(Number(String(res.stderr)));
  }
}

const sorted = xs => [...xs].sort((a, b) => a - b);
const median = xs => sorted(xs)[xs.length >> 1];
const p95 = xs => sorted(xs)[Math.min(xs.length - 1, Math.ceil(xs.length * 0.95) - 1)];
console.log(`node ${process.version}, ${lines} lines to a ${target}, ${runs} processes each\n`);
console.log(`${''.padEnd(18)}${'ns/line: median'.padStart(18)}${'p95'.padStart(10)}`);
for (const [name, xs] of Object.entries(results)) {
  console.log(
    name.padEnd(18) + median(xs).toFixed(0).padStart(18) + p95(xs).toFixed(0).padStart(10)
  );
}
const [direct, writer] = [results['write per line'], results['createWriter()']];
console.log(
  `\ncreateWriter() vs write per line: ${(median(direct) / median(writer)).toFixed(1)}x faster (median), ` +
    `${(p95(direct) / p95(writer)).toFixed(1)}x (p95)`
);
