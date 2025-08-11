import ansiAurora from "../index.js";

// console.log("=== ansi-aurora Demo ===\n");

// console.log("Performance Test:");
// console.log("ansi-aurora is designed to be the fastest ANSI color library available.\n");

// console.log("Functionality Test:");
// console.log("All color functions are working correctly (colors may not display in some terminals):\n");

// // Test basic colors
// console.log("Basic colors:");
// console.log("  " + ansiAurora.red("red") + " " + ansiAurora.green("green") + " " + ansiAurora.blue("blue"));
// console.log("  " + ansiAurora.yellow("yellow") + " " + ansiAurora.magenta("magenta") + " " + ansiAurora.cyan("cyan"));

// console.log("\nModifiers:");
// console.log("  " + ansiAurora.bold("bold") + " " + ansiAurora.underline("underline") + " " + ansiAurora.italic("italic"));

// console.log("\nBackground colors:");
// console.log("  " + ansiAurora.bgRed("red bg") + " " + ansiAurora.bgBlue("blue bg") + " " + ansiAurora.bgGreen("green bg"));

// console.log("\nChaining (like chalk/kleur):");
// console.log("  " + ansiAurora.red(ansiAurora.bold("bold red")) + " " + ansiAurora.cyan(ansiAurora.underline("underlined cyan")));

// console.log(ansiAurora.yellow(`foo ${ansiAurora.red('red')} bar ${ansiAurora.cyan('cyan')} baz`));
// console.log(ansiAurora.yellow('foo ' + ansiAurora.red('red') + ' bar ' + ansiAurora.cyan('cyan') + ' baz'));

console.log(ansiAurora.red(`${ansiAurora.bold(`${ansiAurora.cyan(`${ansiAurora.yellow("yellow")}cyan`)}`)}red`));


// console.log(
//   ansiAurora.yellow(
//     `foo ${ansiAurora.red('rasddadasdadasdasdasdasdsaasdasdasdasdasdsadasdasdasdasdasdasdasdasdasdasded')} bar ${ansiAurora.cyan('cyan')} baz ` +
//     `${ansiAurora.green('green')} and ${ansiAurora.magenta('magenta')} text ` +
//     `with ${ansiAurora.blue('blue')} highlights and ${ansiAurora.white('white')} contrasts ` +
//     `— plus numbers: ${ansiAurora.red(123456746546546546545646546546545646546545646546546890)} and symbols: ${ansiAurora.green('!@#$adadasdasdasdasdasdasasdasdasdasdasasdasdasd%^&*()')} ` +
//     `\n` +
//     `This is a multi-line test string containing various ${ansiAurora.cyan('nested')} ` +
//     `${ansiAurora.yellow(`and ${ansiAurora.red('deadasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdasdep')} combinations`)} `
//   )
// );

// console.log('Must be correct: ' , ansiAurora.yellow(`foo yellow ${ansiAurora.red('red')} bar yellow ${ansiAurora.cyan('cyan')} baz yellow`));

// console.log(
//   ansiAurora.yellow(
//     `foasdfasdfadsfasffdsfo ${
//       ansiAurora.red(
//         `reasfasdfadsfadsfdsfadsfdsd and ${
//           ansiAurora.cyan(
//             `cyasafasdfadsfasdfasdfn inside red and ${
//               ansiAurora.green(
//                 `greasfasdfadsfasdfsadfdsen inside cyan and ${
//                   ansiAurora.magenta(
//                     `magesdfadsfasfsafasfasdfnta inside green and ${
//                       ansiAurora.blue(
//                         `blasfasfadsfadsfsdfSue inside magenta and ${
//                           ansiAurora.white('finally white')
//                         }`
//                       )
//                     }`
//                   )
//                 }`
//               )
//             }`
//           )
//         }`
//       )
//     } end`
//   )
// );

// console.log("\nBenchmark test pattern:");
// const test = (c) =>
//   c.red(`${c.bold(`${c.cyan(`${c.yellow("yellow")}cyan`)}`)}red`);

// console.log("  " + test(ansiAurora));

