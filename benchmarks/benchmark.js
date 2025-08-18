import { createAnsiAuroraLazy } from '../index.js';
import aurora from '../index.js';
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
const lazy = createAnsiAuroraLazy(true);


const simpleStringReplaceTest = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')}`;
};

const simpleStringReplaceChainedTest = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')}`;
};

const deeplyNested = a => {
  const ts = a.gray('2025-01-01 12:34:56');
  const scope = a.magenta('[db]');
  const level = a.bold(a.underline(a.red('ERROR')));
  const msg = a.bold('Failed to connect to database');
  const header = `${ts} ${scope} ${level} ${msg}`;

  const detail = `host=${a.yellow('db.prod.internal')} port=${a.yellow('5432')} user=${a.cyan('service')}`;
  const hint = a.dim('Retrying in ') + a.bold(a.yellow('5s')) + a.dim(' ...');
  const caret = a.dim('    at ') + a.bold(a.cyan('connect (src/db.ts:42:13)'));

  return `${header}\n  ${detail}\n  ${hint}\n  ${caret}`;
};

const nestedStringReplaceTest = a => {
  const user = 'alice';
  const action = 'logged in';
  const ip = '192.168.1.100';
  return `[${a.blue('AUTH')}] ${a.gray('user')} ${a.bold(a.green(user))} ${a.gray('action')} ${a.bold(a.cyan(action))} ${a.gray('from')} ${a.yellow(ip)}`;
};

const manyStrings = a => {
  const lines = [
    `${a.gray('12:00:00')} ${a.bold.magenta('GET')} /health ${a.green('200')} ${a.gray('3ms')}`,
    `${a.gray('12:00:01')} ${a.underline.blue('POST')} /api/login ${a.bgYellow.black('302')} ${a.dim('15ms')}`,
    `${a.gray('12:00:02')} ${a.inverse.cyan('GET')} /api/data ${a.bgRed.white('500')} ${a.italic.gray('21ms')}`,
    `${a.gray('12:00:03')} ${a.bold.bgMagenta.white('PUT')} /api/user ${a.bgGreen.black('201')} ${a.strikethrough.red('7ms')}`,
    `${a.gray('12:00:04')} ${a.yellowBright('DELETE')} /api/item ${a.bold.redBright('404')} ${a.bgBlue.white('12ms')}`,
    `${a.gray('12:00:05')} ${a.bgCyan.black('PATCH')} /api/settings ${a.greenBright('204')} ${a.hidden('0ms')}`,
    `${a.gray('12:00:06')} ${a.bold.underline.redBright('HEAD')} /api/status ${a.bgWhite.black('301')} ${a.dim.blue('5ms')}`,
    `${a.gray('12:00:07')} ${a.bgGray.white('OPTIONS')} /api/help ${a.yellowBright('200')} ${a.bold.green('2ms')}`,
    `${a.gray('12:00:08')} ${a.bold.inverse.bgBlue.white('TRACE')} /api/debug ${a.magentaBright('418')} ${a.italic.cyan('42ms')}`,
  ];
  return lines.join('\n');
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
  .on('start', () => console.log('\nStarting: Many Strings Test'))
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
