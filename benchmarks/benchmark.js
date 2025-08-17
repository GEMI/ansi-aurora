import * as aurora from '../index.js';
import bench from 'benchmark';
import chalk from 'chalk';
import kleur from 'kleur';
import colors from 'colors';
import picocolors from 'picocolors';
import ansicolors from 'ansi-colors';
import clicolor from 'cli-color';
import * as colorette from 'colorette';
import * as nanocolors from 'nanocolors';
import yoctocolors from 'yoctocolors';

const eager = aurora;
const lazy = aurora.createAnsiAuroraLazy(true);

const simpleStringReplaceTest = c => {
  const ts = '2025-01-01 12:34:56';
  return `[${c.cyan('INFO')}] ${c.gray(ts)} ${c.green('Server started')} on ${c.yellow('http://localhost:3000')}`;
};

const simpleStringReplaceChainedTest = c => {
  const ts = '2025-01-01 12:34:56';
  return `[${c.cyan.bold('INFO')}] ${c.gray.underline(ts)} ${c.green.bgRed('Server started')} on ${c.yellow('http://localhost:3000')}`;
};

const deeplyNested = c => {
  const ts = c.gray('2025-01-01 12:34:56');
  const scope = c.magenta('[db]');
  const level = c.bold(c.underline(c.red('ERROR')));
  const msg = c.bold('Failed to connect to database');
  const header = `${ts} ${scope} ${level} ${msg}`;

  const detail = `host=${c.yellow('db.prod.internal')} port=${c.yellow('5432')} user=${c.cyan('service')}`;
  const hint = c.dim('Retrying in ') + c.bold(c.yellow('5s')) + c.dim(' ...');
  const caret = c.dim('    at ') + c.bold(c.cyan('connect (src/db.ts:42:13)'));

  return `${header}\n  ${detail}\n  ${hint}\n  ${caret}`;
};

const nestedStringReplaceTest = c => {
  const user = 'alice';
  const action = 'logged in';
  const ip = '192.168.1.100';
  return `[${c.blue('AUTH')}] ${c.gray('user')} ${c.bold(c.green(user))} ${c.gray('action')} ${c.bold(c.cyan(action))} ${c.gray('from')} ${c.yellow(ip)}`;
};

const manyStrings = c => {
  const lines = [
    `${c.gray('12:00:00')} ${c.bold.magenta('GET')} /health ${c.green('200')} ${c.gray('3ms')}`,
    `${c.gray('12:00:01')} ${c.magenta('POST')} /api/login ${c.yellow('302')} ${c.gray('15ms')}`,
    `${c.gray('12:00:02')} ${c.magenta('GET')} /api/data ${c.red('500')} ${c.gray('21ms')}`,
    `${c.gray('12:00:00')} ${c.bold.magenta('GET')} /health ${c.green('200')} ${c.gray('3ms')}`,
    `${c.gray('12:00:01')} ${c.magenta('POST')} /api/login ${c.yellow('302')} ${c.gray('15ms')}`,
    `${c.gray('12:00:02')} ${c.magenta('GET')} /api/data ${c.red('500')} ${c.gray('21ms')}`,
    `${c.gray('12:00:00')} ${c.bold.magenta('GET')} /health ${c.green('200')} ${c.gray('3ms')}`,
    `${c.gray('12:00:01')} ${c.magenta('POST')} /api/login ${c.yellow('302')} ${c.gray('15ms')}`,
    `${c.gray('12:00:02')} ${c.magenta('GET')} /api/data ${c.red('500')} ${c.gray('21ms')}`,
  ];
  return lines.join('\n');
};

// JSON pretty-print (token-driven) to focus on styling cost, not stringify/regex
const jsonTokenDoc = [
  { t: 'punct', v: '{\n' },
  { t: 'ws', v: '  ' },
  { t: 'key', v: '"service"' },
  { t: 'punct', v: ': ' },
  { t: 'string', v: '"orders"' },
  { t: 'punct', v: ',\n' },
  { t: 'ws', v: '  ' },
  { t: 'key', v: '"version"' },
  { t: 'punct', v: ': ' },
  { t: 'number', v: '3' },
  { t: 'punct', v: ',\n' },
  { t: 'ws', v: '  ' },
  { t: 'key', v: '"healthy"' },
  { t: 'punct', v: ': ' },
  { t: 'bool', v: 'true' },
  { t: 'punct', v: ',\n' },
  { t: 'ws', v: '  ' },
  { t: 'key', v: '"users"' },
  { t: 'punct', v: ': [\n' },
  { t: 'ws', v: '    ' },
  { t: 'punct', v: '{' },
  { t: 'key', v: '"id"' },
  { t: 'punct', v: ': ' },
  { t: 'number', v: '1' },
  { t: 'punct', v: ', ' },
  { t: 'key', v: '"name"' },
  { t: 'punct', v: ': ' },
  { t: 'string', v: '"Alice"' },
  { t: 'punct', v: ', ' },
  { t: 'key', v: '"roles"' },
  { t: 'punct', v: ': [' },
  { t: 'string', v: '"admin"' },
  { t: 'punct', v: ', ' },
  { t: 'string', v: '"ops"' },
  { t: 'punct', v: ']' },
  { t: 'punct', v: '}' },
  { t: 'punct', v: ',\n' },
  { t: 'ws', v: '    ' },
  { t: 'punct', v: '{' },
  { t: 'key', v: '"id"' },
  { t: 'punct', v: ': ' },
  { t: 'number', v: '2' },
  { t: 'punct', v: ', ' },
  { t: 'key', v: '"name"' },
  { t: 'punct', v: ': ' },
  { t: 'string', v: '"Bob"' },
  { t: 'punct', v: ', ' },
  { t: 'key', v: '"roles"' },
  { t: 'punct', v: ': [' },
  { t: 'string', v: '"user"' },
  { t: 'punct', v: ']' },
  { t: 'punct', v: '}' },
  { t: 'punct', v: '\n' },
  { t: 'ws', v: '  ' },
  { t: 'punct', v: ']' },
  { t: 'punct', v: ',\n' },
  { t: 'ws', v: '  ' },
  { t: 'key', v: '"meta"' },
  { t: 'punct', v: ': {' },
  { t: 'key', v: '"region"' },
  { t: 'punct', v: ': ' },
  { t: 'string', v: '"eu-west-1"' },
  { t: 'punct', v: ', ' },
  { t: 'key', v: '"latencyMs"' },
  { t: 'punct', v: ': ' },
  { t: 'number', v: '12.34' },
  { t: 'punct', v: ', ' },
  { t: 'key', v: '"error"' },
  { t: 'punct', v: ': ' },
  { t: 'null', v: 'null' },
  { t: 'punct', v: '}' },
  { t: 'punct', v: '\n' },
  { t: 'punct', v: '}' },
];

function colorizeTokens(c, tokens) {
  let out = '';
  for (let i = 0; i < tokens.length; i++) {
    const { t, v } = tokens[i];
    switch (t) {
      case 'key':
        out += c.cyan(v);
        break;
      case 'string':
        out += c.green(v);
        break;
      case 'number':
        out += c.yellow(v);
        break;
      case 'bool':
        out += c.magenta(v);
        break;
      case 'null':
        out += c.dim(v);
        break;
      default:
        out += v;
        break;
    }
  }
  return out;
}

const jsonPrettyPrintTest = c => {
  // Repeat document to amplify style overhead
  let out = '';
  for (let i = 0; i < 3; i++) {
    if (i) out += '\n';
    out += colorizeTokens(c, jsonTokenDoc);
  }
  return out;
};

// Benchmark suites
new bench.Suite('Simple Test')
  .add('ansi-aurora (eager)', () => simpleStringReplaceTest(eager))
  .add('ansi-aurora (lazy)', () => simpleStringReplaceTest(lazy))
  .add('picocolors  ', () => simpleStringReplaceTest(picocolors))
  .add('nanocolors  ', () => simpleStringReplaceTest(nanocolors))
  .add('yoctocolors ', () => simpleStringReplaceTest(yoctocolors))
  .add('colorette   ', () => simpleStringReplaceTest(colorette))
  .add('chalk       ', () => simpleStringReplaceTest(chalk))
  .add('kleur       ', () => simpleStringReplaceTest(kleur))
  .add('ansi-colors ', () => simpleStringReplaceTest(ansicolors))
  .add('colors      ', () => simpleStringReplaceTest(colors))
  .add('cli-color   ', () => simpleStringReplaceTest(clicolor))
  .on('start', () => console.log('\nStarting: Simple Test'))
  .on('cycle', ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on('complete', () => console.log('\n'))
  .run();

new bench.Suite('Simple Chained Test')
  .add('ansi-aurora (eager)', () => simpleStringReplaceChainedTest(eager))
  .add('ansi-aurora (lazy)', () => simpleStringReplaceChainedTest(lazy))
  .add('picocolors  ', () => simpleStringReplaceChainedTest(picocolors))
  .add('nanocolors  ', () => simpleStringReplaceChainedTest(nanocolors))
  .add('yoctocolors ', () => simpleStringReplaceChainedTest(yoctocolors))
  .add('colorette   ', () => simpleStringReplaceChainedTest(colorette))
  .add('chalk       ', () => simpleStringReplaceChainedTest(chalk))
  .add('kleur       ', () => simpleStringReplaceChainedTest(kleur))
  .add('ansi-colors ', () => simpleStringReplaceChainedTest(ansicolors))
  .add('colors      ', () => simpleStringReplaceChainedTest(colors))
  .add('cli-color   ', () => simpleStringReplaceChainedTest(clicolor))
  .on('start', () => console.log('\nStarting: Simple Chained Test'))
  .on('cycle', ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on('complete', () => console.log('\n'))
  .run();

new bench.Suite('Test for Nested String Replace')
  .add('ansi-aurora (eager)', () => nestedStringReplaceTest(eager))
  .add('ansi-aurora (lazy)', () => nestedStringReplaceTest(lazy))
  .add('picocolors  ', () => nestedStringReplaceTest(picocolors))
  .add('nanocolors  ', () => nestedStringReplaceTest(nanocolors))
  .add('yoctocolors ', () => nestedStringReplaceTest(yoctocolors))
  .add('colorette   ', () => nestedStringReplaceTest(colorette))
  .add('chalk       ', () => nestedStringReplaceTest(chalk))
  .add('kleur       ', () => nestedStringReplaceTest(kleur))
  .add('ansi-colors ', () => nestedStringReplaceTest(ansicolors))
  .add('colors      ', () => nestedStringReplaceTest(colors))
  .add('cli-color   ', () => nestedStringReplaceTest(clicolor))
  .on('start', () => console.log('\nStarting: Nested String Replace Test'))
  .on('cycle', ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on('complete', () => console.log('\n'))
  .run();

new bench.Suite('Test for dealing with many closers')
  .add('ansi-aurora (eager)', () => manyStrings(eager))
  .add('ansi-aurora (lazy)', () => manyStrings(lazy))
  .add('picocolors  ', () => manyStrings(picocolors))
  .add('nanocolors  ', () => manyStrings(nanocolors))
  .add('yoctocolors ', () => manyStrings(yoctocolors))
  .add('colorette   ', () => manyStrings(colorette))
  .add('chalk       ', () => manyStrings(chalk))
  .add('kleur       ', () => manyStrings(kleur))
  .add('ansi-colors ', () => manyStrings(ansicolors))
  .add('colors      ', () => manyStrings(colors))
  .add('cli-color   ', () => manyStrings(clicolor))
  .on('start', () => console.log('\nStarting: Many Closers Test'))
  .on('cycle', ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on('complete', () => console.log('\n'))
  .run();

new bench.Suite('JSON Pretty-Print')
  .add('ansi-aurora (eager)', () => jsonPrettyPrintTest(eager))
  .add('ansi-aurora (lazy)', () => jsonPrettyPrintTest(lazy))
  .add('picocolors  ', () => jsonPrettyPrintTest(picocolors))
  .add('nanocolors  ', () => jsonPrettyPrintTest(nanocolors))
  .add('yoctocolors ', () => jsonPrettyPrintTest(yoctocolors))
  .add('colorette   ', () => jsonPrettyPrintTest(colorette))
  .add('chalk       ', () => jsonPrettyPrintTest(chalk))
  .add('kleur       ', () => jsonPrettyPrintTest(kleur))
  .add('ansi-colors ', () => jsonPrettyPrintTest(ansicolors))
  .add('colors      ', () => jsonPrettyPrintTest(colors))
  .add('cli-color   ', () => jsonPrettyPrintTest(clicolor))
  .on('start', () => console.log('\nStarting: JSON Pretty-Print'))
  .on('cycle', ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on('complete', () => console.log('\n'))
  .run();

new bench.Suite('Test for Deeply Nested structures')
  .add('ansi-aurora (eager)', () => deeplyNested(eager))
  .add('ansi-aurora (lazy)', () => deeplyNested(lazy))
  .add('picocolors  ', () => deeplyNested(picocolors))
  .add('colorette   ', () => deeplyNested(colorette))
  .add('yoctocolors ', () => deeplyNested(yoctocolors))
  .add('chalk       ', () => deeplyNested(chalk))
  .add('kleur       ', () => deeplyNested(kleur))
  .add('ansi-colors ', () => deeplyNested(ansicolors))
  .add('colors      ', () => deeplyNested(colors))
  .add('cli-color   ', () => deeplyNested(clicolor))
  .add('nanocolors  ', () => deeplyNested(nanocolors))
  .on('start', () => console.log('\nStarting: Deeply Nested structures Test'))
  .on('cycle', ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on('complete', () => console.log('\n'))
  .run();
