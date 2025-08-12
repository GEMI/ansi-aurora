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

const manyClosers = "\x1b[39m".repeat(100) + "text"; // Many close codes
const deeplyNested = (c) =>
  c.yellow(
    `foasdf${"x".repeat(1000)}${c.red(
      `reasf${"y".repeat(1000)}${c.cyan(
        `cyas${"z".repeat(1000)}${c.green(
          `greas${"w".repeat(1000)}${c.magenta(
            `mages${"v".repeat(1000)}${c.blue(
              `blas${"u".repeat(1000)}${c.white(
                `whit${"t".repeat(1000)}`
              )}`
            )}`
          )}`
        )}`
      )}`
    )} end`
  );


const simpleStringReplaceTest = (c) => `Simple string with a few replaces ${c.red(' This text is red ')} red color test ${c.bgBlue("blue bg")}}`
const nestedStringReplaceTest = (c) => `Nested styles ${c.red(`${c.bold(`${c.cyan(`${c.yellow("string yellow")} cyan color test`)}`)} red color test`)} red color test ${c.bgBlue("blue bg")}}`;
const manyClosersTest = (c) => c.red(`${c.bold(`${c.cyan(manyClosers)}`)}`);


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
  .add("ansi-aurora (eager)", () => manyClosersTest(eager))
  .add("ansi-aurora (lazy)", () => manyClosersTest(lazy))
  .add("picocolors  ", () => manyClosersTest(picocolors))
  .add("nanocolors  ", () => manyClosersTest(nanocolors))
  .add("yoctocolors ", () => manyClosersTest(yoctocolors))
  .add("colorette   ", () => manyClosersTest(colorette))
  .add("chalk       ", () => manyClosersTest(chalk))
  .add("kleur       ", () => manyClosersTest(kleur))
  .add("ansi-colors ", () => manyClosersTest(ansicolors))
  .add("colors      ", () => manyClosersTest(colors))
  .add("cli-color   ", () => manyClosersTest(clicolor))
  .on("start", () => console.log("\nStarting: Many Closers Test"))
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
