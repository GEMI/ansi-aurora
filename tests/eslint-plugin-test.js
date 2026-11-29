// Tests for the prefer-chain ESLint rule (eslint-plugin.js).
//
// Besides the usual RuleTester cases, every fix is checked for what the rule promises: the
// rewritten code must return exactly the same string as the original, also for arguments that
// are already styled, empty, or not strings.
import { Linter, RuleTester } from 'eslint';
import plugin from '../eslint-plugin.js';
import { createAurora } from '../index.js';

const rule = plugin.rules['prefer-chain'];
const importAs = (what, from = 'ansi-aurora') => `import ${what} from '${from}';\n`;
const header = importAs('a');
const q = text => `'${text}'`;
const fixed = (code, output, errors = 1) => ({
  code: header + code,
  output: header + output,
  errors,
});
const stderrHeader = importAs('{ auroraStderr as err }');
const factoryHeader = `${importAs('{ createAurora }')}const c = createAurora({ level: 3 });\n`;
// the name the factory had before the first release
const oldFactoryHeader = `${importAs('{ createAnsiAuroraLazy }')}const c = createAnsiAuroraLazy({ level: 3 });\n`;

new RuleTester({ languageOptions: { ecmaVersion: 'latest', sourceType: 'module' } }).run(
  'prefer-chain',
  rule,
  {
    valid: [
      `${header}a.red.bold(x);`,
      `${header}a.red(x);`,
      // not an ansi-aurora instance
      'pc.red(pc.bold(x));',
      `${importAs('pc', 'picocolors')}pc.red(pc.bold(x));`,
      // different instances
      `${importAs('a, { auroraStderr as e }')}a.red(e.bold(x));`,
      // more than two styles around text that may already be styled
      `${header}a.red.bold(a.underline(x));`,
      // more than two styles with a shared close code (bold and dim both close with 22)
      `${header}a.red.bold(a.dim('x'));`,
      // not a single plain argument
      `${header}a.red(a.bold(x, y));`,
      `${header}a.red(a.bold(...xs));`,
      `${header}a.red(a.bold(x), y);`,
      // dynamic colors and non-styles are left alone
      `${header}a.red(a.hex('#fff')(x));`,
      `${header}a.red(a.stripColor(x));`,
      `${header}a.red(a['bold'](x));`,
    ],
    invalid: [
      fixed('a.red(a.bold(x));', 'a.red.bold(x);'),
      fixed('a.bold(a.dim(x));', 'a.bold.dim(x);'),
      fixed('a.red(a.blue(`${x} y`));', 'a.red.blue(`${x} y`);'),
      fixed(`a.red.bold(a.underline(${q('INFO')}));`, `a.red.bold.underline(${q('INFO')});`),
      fixed('a.bgRed(a.white.bold(42));', 'a.bgRed.white.bold(42);'),
      // Three nested calls: both pairs are reported, one fix is applied per pass. Around a
      // variable the second pass stops here (three styles would no longer be exact) ...
      fixed('a.red(a.bold(a.underline(x)));', 'a.red.bold(a.underline(x));', 2),
      // ... around a plain literal it goes on to one chain
      fixed(`a.red(a.bold(a.underline(${q('x')})));`, `a.red.bold(a.underline(${q('x')}));`, 2),
      fixed(`a.red.bold(a.underline(${q('x')}));`, `a.red.bold.underline(${q('x')});`),
      {
        code: `${stderrHeader}err.red(err.bold(x));`,
        output: `${stderrHeader}err.red.bold(x);`,
        errors: 1,
      },
      {
        code: `${factoryHeader}c.red(c.bold(x));`,
        output: `${factoryHeader}c.red.bold(x);`,
        errors: 1,
      },
      {
        code: `${oldFactoryHeader}c.red(c.bold(x));`,
        output: `${oldFactoryHeader}c.red.bold(x);`,
        errors: 1,
      },
      {
        code: 'colors.red(colors.bold(x));',
        output: 'colors.red.bold(x);',
        options: [{ instances: ['colors'] }],
        errors: 1,
      },
      // a comment inside is reported but not rewritten
      { code: `${header}a.red(/* why */ a.bold(x));`, output: null, errors: 1 },
    ],
  }
);

// ---- Fixes keep the output: run the original and the fixed expression on real inputs ----
const a = createAurora({ level: 3 });
const linter = new Linter();
const config = [
  {
    plugins: { aurora: plugin },
    rules: { 'aurora/prefer-chain': 'error' },
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  },
];
const STYLES = ['red', 'blue', 'gray', 'bold', 'dim', 'italic', 'underline', 'bgRed', 'bgBlue'];
STYLES.push('reset', 'inverse', 'bgGray');
const INPUTS = ['x', '', 42, null, a.green('g'), `p${a.bold('b')}q${a.bgRed('r')}`];
INPUTS.push('\x1b[39mraw', '\x1b[22m\x1b[49m', a.dim.underline('du'));
let seed = 4242;
const rnd = n => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n;
const pick = () => STYLES[rnd(STYLES.length)];
const part = () => `a.${Array.from({ length: 1 + rnd(2) }, pick).join('.')}`;

let checked = 0;
let rewritten = 0;
const failures = [];
for (let i = 0; i < 4000; i++) {
  // 2-4 nested calls around a variable, or around a literal every third time
  const depth = 2 + rnd(3);
  const literal = i % 3 === 0;
  let expr = literal ? JSON.stringify('lit') : 'x';
  for (let d = 0; d < depth; d++) expr = `${part()}(${expr})`;
  const { output } = linter.verifyAndFix(`${header}out = ${expr};`, config);
  const fixedExpr = output.slice(header.length + 'out = '.length, -1);
  if (fixedExpr !== expr) rewritten++;
  for (const x of literal ? ['lit'] : INPUTS) {
    checked++;
    const before = new Function('a', 'x', `return ${expr}`)(a, x);
    const after = new Function('a', 'x', `return ${fixedExpr}`)(a, x);
    if (before !== after && failures.length < 5) {
      failures.push(`${expr}\n  -> ${fixedExpr}\n  with ${JSON.stringify(x)}`);
    }
  }
}

if (failures.length) {
  console.log(`❌ prefer-chain changed the output:\n${failures.join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(
    `✅ prefer-chain: rule cases pass; ${rewritten} of 4000 random expressions rewritten, ` +
      `${checked} outputs identical before and after the fix`
  );
}
