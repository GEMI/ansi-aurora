// Library registry for the benchmark harness.
//
// Library names accepted everywhere (--libs, --ref):
//   aurora          the working tree (./index.js)
//   dist            the published build of the working tree (./dist/index.js, npm run build)
//   git:<ref>       ansi-aurora at a git ref (e.g. git:HEAD, git:master), extracted to .bench-cache/
//   dir:<path>      ansi-aurora from another checkout/copy (<path>/index.js)
//   <npm package>   a competitor from node_modules (picocolors, chalk, ...)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const COMPETITORS = [
  'picocolors',
  'yoctocolors',
  'colorette',
  'nanocolors',
  'chalk',
  'kleur',
  'ansi-colors',
  'colors',
  'cli-color',
];

// Packages whose API is the module namespace rather than the default export
const NAMESPACE_EXPORTS = new Set(['colorette', 'nanocolors']);

function extractGitRef(ref) {
  const sha = execFileSync('git', ['rev-parse', '--verify', `${ref}^{commit}`], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim();
  // Extracted next to the working-tree snapshot that import-time.js takes (see there): import
  // time depends on how long the module's path is, so versions must live at paths of one length.
  const dir = join(ROOT, '.bench-cache', `ref-${sha.slice(0, 12)}`);
  if (!existsSync(join(dir, 'index.js'))) {
    mkdirSync(dir, { recursive: true });
    // package.json is needed so the extracted .js files are treated as ES modules; src/ only
    // exists in refs from before the library became a single module
    const paths = execFileSync(
      'git',
      ['ls-tree', '--name-only', sha, 'index.js', 'package.json', 'src'],
      { cwd: ROOT, encoding: 'utf8' }
    )
      .split('\n')
      .filter(Boolean);
    const tar = execFileSync('git', ['archive', sha, ...paths], { cwd: ROOT });
    execFileSync('tar', ['-x', '-C', dir], { input: tar });
  }
  return dir;
}

/** Resolve a library name to { name, url, kind } that a worker process can import. */
export function resolveLib(name) {
  if (name === 'aurora') {
    return { name, url: pathToFileURL(join(ROOT, 'index.js')).href, kind: 'default' };
  }
  if (name === 'dist') {
    const file = join(ROOT, 'dist', 'index.js');
    if (!existsSync(file)) throw new Error('dist: no dist/index.js, run "npm run build" first');
    return { name, url: pathToFileURL(file).href, kind: 'default' };
  }
  if (name.startsWith('git:')) {
    const dir = extractGitRef(name.slice(4));
    return { name, url: pathToFileURL(join(dir, 'index.js')).href, kind: 'default' };
  }
  if (name.startsWith('dir:')) {
    const dir = resolve(name.slice(4));
    if (!existsSync(join(dir, 'index.js'))) throw new Error(`${name}: no index.js in ${dir}`);
    return { name, url: pathToFileURL(join(dir, 'index.js')).href, kind: 'default' };
  }
  return {
    name,
    url: import.meta.resolve(name),
    kind: NAMESPACE_EXPORTS.has(name) ? 'namespace' : 'default',
  };
}

/** Load the color API object from an imported module. */
export function pickApi(mod, kind) {
  return kind === 'namespace' ? mod : mod.default;
}
