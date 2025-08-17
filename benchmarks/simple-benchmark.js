import * as aurora from "../index.js";
import bench from "benchmark";
import chalk from "chalk";
import picocolors from "picocolors";
import * as colorette from "colorette";

const eager = aurora;
const lazy = aurora.createAnsiAuroraLazy(true);

const simpleStringReplaceTest = (c) => {
  const ts = "2025-01-01 12:34:56";
  return `[${c.cyan("INFO")}] ${c.gray(ts)} ${c.green(
    "Server started"
  )} on ${c.yellow("http://localhost:3000")}`;
};

const simpleStringReplaceChainedTest = (c) => {
  const ts = "2025-01-01 12:34:56";
  return `[${c.cyan.bold.underline("INFO")}] ${c.gray.underline(ts)} ${c.green.bgRed(
    "Server started"
  )} on ${c.yellow("http://localhost:3000")}`;
};

const gitDiffTest = (c) =>
  [
    c.red(c.bold("diff --git a/package.json b/package.json")),
    `c.red( ${c.cyan(c.red("--- a/package.json"))} )`,
    c.cyan("+++ b/package.json"),
    c.magenta("@@ -1,10 +1,11 @@"),
    c.red('- "version": "1.0.0"'),
    c.green('+ "version": "1.1.0"'),
    ' "name": "my-package"',
  ].join("\n");

// Benchmark suites
new bench.Suite("Simple Test")
  .add("ansi-aurora (eager)", () => gitDiffTest(eager))
  .add("ansi-aurora (lazy)", () => gitDiffTest(lazy))
  .add("picocolors  ", () => gitDiffTest(picocolors))
  .add("colorette   ", () => gitDiffTest(colorette))
  .add("chalk       ", () => gitDiffTest(chalk))

  .on("start", () => console.log("\n🚀 Starting: Simple Test"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", function () {
    const results = Array.from(this).sort((a, b) => b.hz - a.hz);
    const fastest = results[0];
    const second = results[1];
    const slowest = results[results.length - 1];
    const vs2nd = ((fastest.hz / second.hz - 1) * 100).toFixed(1);
    const vsSlowest = (fastest.hz / slowest.hz).toFixed(2);

    console.log(
      `\n🏆 Winner: ${fastest.name} (${vs2nd}% faster than 2nd place)`
    );
    console.log(`📊 ${vsSlowest}x faster than slowest (${slowest.name})`);
    console.log("");
  })
  .run();


  new bench.Suite("Simple Test v2")
  .add("ansi-aurora (eager)", () => simpleStringReplaceChainedTest(eager))
  .add("ansi-aurora (lazy)", () => simpleStringReplaceChainedTest(lazy))
  .add("picocolors  ", () => simpleStringReplaceChainedTest(picocolors))
  .add("colorette   ", () => simpleStringReplaceChainedTest(colorette))
  .add("chalk       ", () => simpleStringReplaceChainedTest(chalk))

  .on("start", () => console.log("\n🚀 Starting: Simple Test V2"))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", function () {
    const results = Array.from(this).sort((a, b) => b.hz - a.hz);
    const fastest = results[0];
    const second = results[1];
    const slowest = results[results.length - 1];
    const vs2nd = ((fastest.hz / second.hz - 1) * 100).toFixed(1);
    const vsSlowest = (fastest.hz / slowest.hz).toFixed(2);

    console.log(
      `\n🏆 Winner: ${fastest.name} (${vs2nd}% faster than 2nd place)`
    );
    console.log(`📊 ${vsSlowest}x faster than slowest (${slowest.name})`);
    console.log("");
  })
  .run();