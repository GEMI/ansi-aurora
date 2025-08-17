import * as aurora from "../index.js";
import bench from "benchmark";
import chalk from "chalk";
import picocolors from "picocolors";
import * as colorette from "colorette";


const eager = aurora;
const lazy = aurora.createAnsiAuroraLazy(true);

const simpleStringReplaceTest = (c) => {
  const ts = '2025-01-01 12:34:56';
  return `[${c.cyan('INFO')}] ${c.gray(ts)} ${c.green('Server started')} on ${c.yellow('http://localhost:3000')}`;
};

const simpleStringReplaceChainedTest = (c) => {
  const ts = '2025-01-01 12:34:56';
  return `[${c.cyan.bold('INFO')}] ${c.gray.underline(ts)} ${c.green.bgRed('Server started')} on ${c.yellow('http://localhost:3000')}`;
};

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

// Benchmark suites
new bench.Suite("Simple Test")
  .add("ansi-aurora (eager)", () => simpleStringReplaceTest(eager))
  .add("ansi-aurora (lazy)", () => simpleStringReplaceTest(lazy))
  .add("colorette   ", () => simpleStringReplaceTest(colorette))
  .add("chalk       ", () => simpleStringReplaceTest(chalk))

  .on("start", () => console.log("\nStarting: Simple Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Simple Chained Test nested")
  .add("ansi-aurora (eager)", () => simpleStringReplaceChainedTest(eager))
  .add("ansi-aurora (lazy)", () => simpleStringReplaceChainedTest(lazy))
  .add("colorette   ", () => simpleStringReplaceChainedTest(colorette))
  .add("chalk       ", () => simpleStringReplaceChainedTest(chalk))

  .on("start", () => console.log("\nStarting: Simple Chained Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Simple Chained Test")
  .add("ansi-aurora (eager)", () => deeplyNested(eager))
  .add("ansi-aurora (lazy)", () => deeplyNested(lazy))
  .add("colorette   ", () => deeplyNested(colorette))
  .add("chalk       ", () => deeplyNested(chalk))

  .on("start", () => console.log("\nStarting: Simple Chained Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();


