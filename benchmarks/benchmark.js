import * as ansiAurora from "../index.js";
import bench from "benchmark";
import chalk from "chalk";
import kleur from "kleur";
import colors from "colors";
import picocolors from "picocolors";
import ansicolors from "ansi-colors";
import clicolor from "cli-color";
import * as colorette from "colorette";
import * as nanocolors from "nanocolors";


const longString = "lorem ipsum ".repeat(1000); // ~12KB
const manyClosers = "\x1b[39m".repeat(100) + "text"; // Many close codes

const deeplyNested = (c) =>
  c.yellow(
    `foasdf${"x".repeat(1000)}${c.red(
      `rea asdf asdf asf asfs daf sf${"y".repeat(1000)}${c.cyan(
        `cyas asdfas sdf asdf ${"zasdasdasdas".repeat(1000)}${c.green(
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

const edgeCases = [
  "", // Empty string
  "simple text", // Short, no ANSI codes
  "\x1b[31m\x1b[39m".repeat(50), // Many ANSI codes
  longString, // Large string
];

// Test functions
const simpleTest = (c) =>
  c.red(`this is a very long sample string with no replacements ${c.bold(`${c.cyan(`${c.yellow(longString)} cyan sdasfsafasfsadfadsfadsfdsaf asf asf asdf adsf adsf adsf asfcolor test`)}`)} red color test`);

const manyClosersTest = (c) =>
  c.red(c.bold(c.cyan(manyClosers)));

const edgeCaseTest = (c) =>
  edgeCases.map((input) => c.red(c.bold(c.cyan(input))));

// Benchmark suites
new bench.Suite("Simple Test (Long String)")
  .add("+ ansi-aurora", () => simpleTest(ansiAurora))
  .add("picocolors  ", () => simpleTest(picocolors))
  .add("colorette   ", () => simpleTest(colorette))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Deeply Nested Test")
  .add("+ ansi-aurora", () => deeplyNested(ansiAurora))
  .add("picocolors  ", () => deeplyNested(picocolors))
  .add("colorette   ", () => deeplyNested(colorette))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Many Close Codes Test")
  .add("+ ansi-aurora", () => manyClosersTest(ansiAurora))
  .add("picocolors  ", () => manyClosersTest(picocolors))
  .add("colorette   ", () => manyClosersTest(colorette))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .on("complete", () => console.log("\n"))
  .run();

new bench.Suite("Edge Cases Test")
  .add("+ ansi-aurora", () => edgeCaseTest(ansiAurora))
  .add("picocolors  ", () => edgeCaseTest(picocolors))
  .add("colorette   ", () => edgeCaseTest(colorette))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
  )
  .run();