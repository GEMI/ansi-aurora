// Builds dist/index.js, the file that `import 'ansi-aurora'` loads: index.js, minified.
//
// Why ship a different file than the source: a module is read and parsed on every start of every
// program that imports it, and that cost follows its size. The minified file is a third of the
// source and imports about 9% faster (npm run bench:import -- --libs=aurora,dist); once running
// it is exactly as fast, and tests/equivalence.js compares its output with the source
// (npm run test:dist).
//
// Only names local to the module are shortened: property names (and so the whole API) stay.
//
// The build also makes V8 compile the functions marked with eager() in index.js together with the
// module: every `eager(function ...)` becomes `(function ...)`. A function expression that starts
// right after an opening parenthesis is compiled in the pass that reads the file; any other
// function is only skimmed there and compiled when it is first called, in the middle of the
// program's first color call. The marker travels through the minifier as a call of a name the
// minifier knows nothing about (so it can neither inline nor rename it), and is taken out again
// afterwards; what is left of each call are exactly the parentheses.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import { minify } from 'terser';

const MARK = '__AURORA_EAGER__';
const count = (text, part) => text.split(part).length - 1;

const source = readFileSync(new URL('../index.js', import.meta.url), 'utf8');
// The formatter may break the line after `eager(`, so white space is allowed there. Every other
// use of the name would stay behind as a call that does nothing: refuse to build with one.
// (`eager()` with nothing in it is how the comments refer to it.)
const MARKED = /\beager\(\s*function\b/g;
const marked = (source.match(MARKED) ?? []).length;
const stray = source.match(/\beager\((?!\s*function\b|\))/g);
if (marked === 0 || stray) {
  throw new Error('build: eager() must be called with a function expression written in place');
}
const { code: minified } = await minify(source.replace(MARKED, `${MARK}(function`), {
  module: true,
  compress: true,
  mangle: true,
  format: { comments: false },
});
const code = minified.replaceAll(`${MARK}(function`, '(function');
if (count(minified, `${MARK}(function`) !== marked || code.includes(MARK)) {
  throw new Error(
    `build: ${marked} functions are marked with eager() in index.js, but ` +
      `${count(minified, `${MARK}(function`)} markers came out of the minifier in a usable form`
  );
}

mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('../dist/index.js', import.meta.url), `${code}\n`);
console.log(
  `dist/index.js: ${code.length + 1} bytes (index.js: ${source.length} bytes), ` +
    `${marked} functions compiled with the module`
);
