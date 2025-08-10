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

const simpleTest = (c) =>
  c.red(`${c.bold(`${c.cyan(`${c.yellow("yellow color text")} cyan color test`)}`)} red color text`);


const deeplyNestedTest = (ansiAurora) =>
  ansiAurora.yellow(
    `foasdfasdfadsfasffdsfo ${
      ansiAurora.red(
        `reasfasdfadsfadsfdsfadsfdsd and ${
          ansiAurora.cyan(
            `cyasafasdfadsfasdfasdfn inside red and ${
              ansiAurora.green(
                `greasfasdfadsfasdfsadfdsen inside cyan and ${
                  ansiAurora.magenta(
                    `magesdfadsfasfsafasfasdfnta inside green and ${
                      ansiAurora.blue(
                        `blasfasfadsfadsfsdfSue inside magenta and ${
                          ansiAurora.white('finally white')
                        }`
                      )
                    }`
                  )
                }`
              )
            }`
          )
        }`
      )
    } end`
  );


new bench.Suite()
  .add("+ ansi-aurora ", () => simpleTest(ansiAurora))
  .add("  chalk       ", () => simpleTest(chalk))
  // .add("  kleur       ", () => test(kleur))
  // .add("  colors      ", () => test(colors))
  //.add("  ansi-colors ", () => test(ansicolors))
  .add("  picocolors  ", () => simpleTest(picocolors))

  //.add("  cli-color   ", () => test(clicolor))
  .add("  colorette   ", () => simpleTest(colorette))
  .add("  nanocolors  ", () => simpleTest(nanocolors))

  .on("cycle", ({ target: { name, hz } }) =>
    console.log(name, `${Math.floor(hz).toLocaleString()} ops/sec`.padStart(18))
  )
  .run();

new bench.Suite()
  .add("+ ansi-aurora ", () => deeplyNestedTest(ansiAurora))
  .add("  chalk       ", () => deeplyNestedTest(chalk))
  // .add("  kleur       ", () => deeplyNestedTest(kleur))
  // .add("  colors      ", () => deeplyNestedTest(colors))
  //.add("  ansi-colors ", () => deeplyNestedTest(ansicolors))
  .add("  picocolors  ", () => deeplyNestedTest(picocolors))
  
  //.add("  cli-color   ", () => deeplyNestedTest(clicolor))
  .add("  colorette   ", () => deeplyNestedTest(colorette))
  .add("  nanocolors  ", () => deeplyNestedTest(nanocolors))

  .on("cycle", ({ target: { name, hz } }) =>
    console.log(name, `${Math.floor(hz).toLocaleString()} ops/sec`.padStart(18))
  )
  .run();


