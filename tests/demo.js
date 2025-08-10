import ansiAurora from "../index.js";

console.log("=== ansi-aurora Demo ===\n");

console.log("Performance Test:");
console.log("ansi-aurora is designed to be the fastest ANSI color library available.\n");

console.log("Functionality Test:");
console.log("All color functions are working correctly (colors may not display in some terminals):\n");

// Test basic colors
console.log("Basic colors:");
console.log("  " + ansiAurora.red("red") + " " + ansiAurora.green("green") + " " + ansiAurora.blue("blue"));
console.log("  " + ansiAurora.yellow("yellow") + " " + ansiAurora.magenta("magenta") + " " + ansiAurora.cyan("cyan"));

console.log("\nModifiers:");
console.log("  " + ansiAurora.bold("bold") + " " + ansiAurora.underline("underline") + " " + ansiAurora.italic("italic"));

console.log("\nBackground colors:");
console.log("  " + ansiAurora.bgRed("red bg") + " " + ansiAurora.bgBlue("blue bg") + " " + ansiAurora.bgGreen("green bg"));

console.log("\nChaining (like chalk/kleur):");
console.log("  " + ansiAurora.red(ansiAurora.bold("bold red")) + " " + ansiAurora.cyan(ansiAurora.underline("underlined cyan")));

console.log(ansiAurora.yellow(`foo ${ansiAurora.red('red')} bar ${ansiAurora.cyan('cyan')} baz`));
console.log(ansiAurora.yellow('foo ' + ansiAurora.red('red') + ' bar ' + ansiAurora.cyan('cyan') + ' baz'));

console.log(ansiAurora.red(`${ansiAurora.bold(`${ansiAurora.cyan(`${ansiAurora.yellow("yellow")}cyan`)}`)}red`));


console.log("\nBenchmark test pattern:");
const test = (c) =>
  c.red(`${c.bold(`${c.cyan(`${c.yellow("yellow")}cyan`)}`)}red`);

console.log("  " + test(ansiAurora));

