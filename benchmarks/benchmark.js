import * as aurora from "../index.js";
import bench from "benchmark";
import chalk from "chalk";
import kleur from "kleur";
import colors from "colors";
import picocolors from "picocolors";
import ansicolors from "ansi-colors";
import clicolor from "cli-color";
import * as colorette from "colorette";
import * as nanocolors from "nanocolors";
import yoctocolors from "yoctocolors";


const eager = aurora;
const lazy = aurora.createAnsiAuroraLazy(true);


const deeplyNested = (c) => {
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


const simpleStringReplaceTest = (c) => {
  const ts = '2025-01-01 12:34:56';
  return `[${c.cyan('INFO')}] ${c.gray(ts)} ${c.green('Server started')} on ${c.yellow('http://localhost:3000')}`;
};

const nestedStringReplaceTest = (c) => {
  const user = 'alice';
  const action = 'logged in';
  const ip = '192.168.1.100';
  return `[${c.blue('AUTH')}] ${c.gray('user')} ${c.bold(c.green(user))} ${c.gray('action')} ${c.bold(c.cyan(action))} ${c.gray('from')} ${c.yellow(ip)}`;
};

const manyStrings = (c) => {
  const lines = [
    `${c.gray('12:00:00')} ${c.bold.underline.magenta('GET')} /health ${c.green('200')} ${c.gray('3ms')}`,
    `${c.gray('12:00:01')} ${c.magenta('POST')} /api/login ${c.yellow('302')} ${c.gray('15ms')}`,
    `${c.gray('12:00:02')} ${c.magenta('GET')} /api/data ${c.red('500')} ${c.gray('21ms')}`,
    `${c.gray('12:00:00')} ${c.bold.underline.magenta('GET')} /health ${c.green('200')} ${c.gray('3ms')}`,
    `${c.gray('12:00:01')} ${c.magenta('POST')} /api/login ${c.yellow('302')} ${c.gray('15ms')}`,
    `${c.gray('12:00:02')} ${c.magenta('GET')} /api/data ${c.red('500')} ${c.gray('21ms')}`,
    `${c.gray('12:00:00')} ${c.bold.underline.magenta('GET')} /health ${c.green('200')} ${c.gray('3ms')}`,
    `${c.gray('12:00:01')} ${c.magenta('POST')} /api/login ${c.yellow('302')} ${c.gray('15ms')}`,
    `${c.gray('12:00:02')} ${c.magenta('GET')} /api/data ${c.red('500')} ${c.gray('21ms')}`,
  ];
  return lines.join('\n');
};

// JSON pretty-print with colors (keys, strings, numbers, booleans, null)
function colorizeJson(c, json) {
  // Keys
  json = json.replace(/^(\s*)"([^"\\]+)"\s*:/gm, (m, ind, key) => `${ind}${c.cyan('"' + key + '"')}:`);
  // Strings (values)
  json = json.replace(/: "([^"\\]*)"/g, (m, s) => `: ${c.green('"' + s + '"')}`);
  // Numbers
  json = json.replace(/: (-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)/gi, (m, n) => `: ${c.yellow(n)}`);
  // Booleans
  json = json.replace(/: (true|false)/g, (m, b) => `: ${c.magenta(b)}`);
  // null
  json = json.replace(/: null/g, (m) => `: ${c.dim('null')}`);
  return json;
}

const jsonPrettyPrintTest = (c) => {
  const obj = {
    service: 'orders',
    version: 3,
    healthy: true,
    users: [
      { id: 1, name: 'Alice', roles: ['admin', 'ops'] },
      { id: 2, name: 'Bob', roles: ['user'] }
    ],
    meta: { region: 'eu-west-1', latencyMs: 12.34, error: null }
  };
  const json = JSON.stringify(obj, null, 2);
  return colorizeJson(c, json);
};


// Benchmark suites
new bench.Suite("Simple Test")
  .add("ansi-aurora (eager)", () => simpleStringReplaceTest(eager))
  .add("ansi-aurora (lazy)", () => simpleStringReplaceTest(lazy))
  .add("picocolors  ", () => simpleStringReplaceTest(picocolors))
  .add("nanocolors  ", () => simpleStringReplaceTest(nanocolors))
  .add("yoctocolors ", () => simpleStringReplaceTest(yoctocolors))
  .add("colorette   ", () => simpleStringReplaceTest(colorette))
  .add("chalk       ", () => simpleStringReplaceTest(chalk))
  .add("kleur       ", () => simpleStringReplaceTest(kleur))
  .add("ansi-colors ", () => simpleStringReplaceTest(ansicolors))
  .add("colors      ", () => simpleStringReplaceTest(colors))
  .add("cli-color   ", () => simpleStringReplaceTest(clicolor))
  .on("start", () => console.log("\nStarting: Simple Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Test for Nested String Replace")
  .add("ansi-aurora (eager)", () => nestedStringReplaceTest(eager))
  .add("ansi-aurora (lazy)", () => nestedStringReplaceTest(lazy))
  .add("picocolors  ", () => nestedStringReplaceTest(picocolors))
  .add("nanocolors  ", () => nestedStringReplaceTest(nanocolors))
  .add("yoctocolors ", () => nestedStringReplaceTest(yoctocolors))
  .add("colorette   ", () => nestedStringReplaceTest(colorette))
  .add("chalk       ", () => nestedStringReplaceTest(chalk))
  .add("kleur       ", () => nestedStringReplaceTest(kleur))
  .add("ansi-colors ", () => nestedStringReplaceTest(ansicolors))
  .add("colors      ", () => nestedStringReplaceTest(colors))
  .add("cli-color   ", () => nestedStringReplaceTest(clicolor))
  .on("start", () => console.log("\nStarting: Nested String Replace Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Test for dealing with many closers")
  .add("ansi-aurora (eager)", () => manyStrings(eager))
  .add("ansi-aurora (lazy)", () => manyStrings(lazy))
  .add("picocolors  ", () => manyStrings(picocolors))
  .add("nanocolors  ", () => manyStrings(nanocolors))
  .add("yoctocolors ", () => manyStrings(yoctocolors))
  .add("colorette   ", () => manyStrings(colorette))
  .add("chalk       ", () => manyStrings(chalk))
  .add("kleur       ", () => manyStrings(kleur))
  .add("ansi-colors ", () => manyStrings(ansicolors))
  .add("colors      ", () => manyStrings(colors))
  .add("cli-color   ", () => manyStrings(clicolor))
  .on("start", () => console.log("\nStarting: Many Closers Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("JSON Pretty-Print")
  .add("ansi-aurora (eager)", () => jsonPrettyPrintTest(eager))
  .add("ansi-aurora (lazy)", () => jsonPrettyPrintTest(lazy))
  .add("picocolors  ", () => jsonPrettyPrintTest(picocolors))
  .add("nanocolors  ", () => jsonPrettyPrintTest(nanocolors))
  .add("yoctocolors ", () => jsonPrettyPrintTest(yoctocolors))
  .add("colorette   ", () => jsonPrettyPrintTest(colorette))
  .add("chalk       ", () => jsonPrettyPrintTest(chalk))
  .add("kleur       ", () => jsonPrettyPrintTest(kleur))
  .add("ansi-colors ", () => jsonPrettyPrintTest(ansicolors))
  .add("colors      ", () => jsonPrettyPrintTest(colors))
  .add("cli-color   ", () => jsonPrettyPrintTest(clicolor))
  .on("start", () => console.log("\nStarting: JSON Pretty-Print"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Test for Deeply Nested structures")
  .add("ansi-aurora (eager)", () => deeplyNested(eager))
  .add("ansi-aurora (lazy)", () => deeplyNested(lazy))
  .add("picocolors  ", () => deeplyNested(picocolors))
  .add("colorette   ", () => deeplyNested(colorette))
  .add("yoctocolors ", () => deeplyNested(yoctocolors))
  .add("chalk       ", () => deeplyNested(chalk))
  .add("kleur       ", () => deeplyNested(kleur))
  .add("ansi-colors ", () => deeplyNested(ansicolors))
  .add("colors      ", () => deeplyNested(colors))
  .add("cli-color   ", () => deeplyNested(clicolor))
  .add("nanocolors  ", () => deeplyNested(nanocolors))
  .on("start", () => console.log("\nStarting: Deeply Nested structures Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();
