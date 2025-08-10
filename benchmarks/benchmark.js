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

const test = (c) =>
  c.red(`${c.bold(`${c.cyan(`${c.yellow("yellow")}cyan`)}`)}red`);

console.log("chalk - 2,609,666 ops/sec\npicocolors - 3,957,109 ops/sec");

new bench.Suite()
  //.add("  chalk       ", () => test(chalk))
  // .add("  kleur       ", () => test(kleur))
  // .add("  colors      ", () => test(colors))
  //.add("  ansi-colors ", () => test(ansicolors))
  //.add("  picocolors  ", () => test(picocolors))
  .add("+ ansi-aurora ", () => test(ansiAurora))
  //.add("  cli-color   ", () => test(clicolor))
  //.add("  colorette   ", () => test(colorette))
  // .add("  nanocolors  ", () => test(nanocolors))

  .on("cycle", ({ target: { name, hz } }) =>
    console.log(name, `${Math.floor(hz).toLocaleString()} ops/sec`.padStart(18))
  )
  .run();
