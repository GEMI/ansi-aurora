// Builds dist/index.js, the file that `import 'ansi-aurora'` loads: index.js, minified.
//
// Why ship a different file than the source: a module is read and parsed on every start of every
// program that imports it, and that cost follows its size. The minified file is a third of the
// source and imports about 9% faster (npm run bench:import -- --libs=aurora,dist); once running
// it is exactly as fast, and tests/equivalence.js compares its output with the source
// (npm run test:dist).
//
// Only names local to the module are shortened: property names (and so the whole API) stay.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import { minify } from 'terser';

const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');
const { code } = await minify(source, {
  module: true,
  compress: true,
  mangle: true,
  format: { comments: false },
});

mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/index.js', import.meta.url), `${code}\n`);
console.log(`dist/index.js: ${code.length + 1} bytes (index.js: ${source.length} bytes)`);
