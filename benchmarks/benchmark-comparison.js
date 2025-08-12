import ansiAuroraConcatenation from "../index.js";
import ansiAuroraTemplate from "../index-template.js";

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

const test = (c) =>
  c.red(`${c.bold(`${c.cyan(`${c.yellow("yellow")}cyan`)}`)}red`);

console.log("=== Performance Comparison: String Concatenation vs Template Literals ===\n");

new bench.Suite()
  .add("  chalk                    ", () => test(chalk))
  .add("  kleur                    ", () => test(kleur))
  .add("  colors                   ", () => test(colors))
  .add("  ansi-colors              ", () => test(ansicolors))
  .add("  picocolors               ", () => test(picocolors))
  .add("  yoctocolors              ", () => test(yoctocolors))
  .add("  cli-color                ", () => test(clicolor))
  .add("  colorette                ", () => test(colorette))
  .add("  nanocolors               ", () => test(nanocolors))
  .add("+ ansi-aurora (concat)     ", () => test(ansiAuroraConcatenation))
  .add("+ ansi-aurora (template)   ", () => test(ansiAuroraTemplate))
  .on("cycle", ({ target: { name, hz } }) =>
    console.log(name, `${Math.floor(hz).toLocaleString()} ops/sec`.padStart(18))
  )
  .on("complete", function() {
    console.log("\n=== Analysis ===");
    const results = this.map(({ name, hz }) => ({ name: name.trim(), hz }));
    
    const concatResult = results.find(r => r.name.includes("concat"));
    const templateResult = results.find(r => r.name.includes("template"));
    
    if (concatResult && templateResult) {
      const improvement = ((templateResult.hz - concatResult.hz) / concatResult.hz * 100).toFixed(2);
      const faster = templateResult.hz > concatResult.hz;
      
      console.log(`String concatenation: ${Math.floor(concatResult.hz).toLocaleString()} ops/sec`);
      console.log(`Template literals:    ${Math.floor(templateResult.hz).toLocaleString()} ops/sec`);
      console.log(`Performance difference: ${faster ? '+' : ''}${improvement}%`);
      console.log(`Winner: ${faster ? 'Template literals' : 'String concatenation'}`);
    }
    
    console.log("\nFastest overall:", this.filter('fastest').map('name')[0].trim());
  })
  .run();
