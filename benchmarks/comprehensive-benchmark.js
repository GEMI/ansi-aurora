import ansiAurora from "../index.js";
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

console.log("🎨 ANSI Color Library Performance Test Suite");
console.log("=" .repeat(60));

// Test scenarios
const scenarios = {
  // Simple single color
  simple: (lib) => lib.red("Hello World"),
  
  // Short nested (original test)
  shortNested: (lib) => lib.red(`${lib.bold(`${lib.cyan(`${lib.yellow("yellow")}cyan`)}`)}red`),
  
  // Medium nested with more colors
  mediumNested: (lib) => {
    return lib.bgBlue(
      lib.bold(
        lib.red(
          `${lib.cyan("cyan")} ${lib.yellow("yellow")} ${lib.green("green")} ${lib.magenta("magenta")}`
        )
      )
    );
  },
  
  // Deep nesting (5+ levels)
  deepNested: (lib) => {
    return lib.bold(
      lib.red(
        lib.bgBlue(
          lib.cyan(
            lib.yellow(
              lib.bgGreen(
                lib.magenta(
                  lib.underline(
                    lib.dim("deeply nested text")
                  )
                )
              )
            )
          )
        )
      )
    );
  },
  
  // Long strings with colors
  longString: (lib) => {
    const longText = "This is a very long string that contains many characters and should test how well each library handles longer text content. We want to see if there are any performance differences when dealing with substantial amounts of text that need to be colored.";
    return lib.red(lib.bold(lib.cyan(longText)));
  },
  
  // Multiple color operations in sequence
  sequential: (lib) => {
    let result = "";
    for (let i = 0; i < 10; i++) {
      result += lib.red("red") + " " + lib.blue("blue") + " " + lib.green("green") + " ";
    }
    return result;
  },
  
  // Complex mixed operations
  complexMixed: (lib) => {
    return lib.bgRed(
      lib.white(
        lib.bold(
          `${lib.cyan("Header")} ${lib.yellow("Title")} ${lib.green("Status")} ${lib.magenta("Info")}`
        )
      )
    ) + "\n" +
    lib.bgBlue(
      lib.white(
        `${lib.red("Error")} ${lib.yellow("Warning")} ${lib.green("Success")} ${lib.cyan("Debug")}`
      )
    );
  },
  
  // High frequency simple operations
  highFrequency: (lib) => {
    let result = "";
    for (let i = 0; i < 50; i++) {
      result += lib.red("R") + lib.green("G") + lib.blue("B");
    }
    return result;
  },
  
  // Background + foreground combinations
  bgFgCombos: (lib) => {
    return lib.bgRed(lib.white("white on red")) + " " +
           lib.bgGreen(lib.black("black on green")) + " " +
           lib.bgBlue(lib.yellow("yellow on blue")) + " " +
           lib.bgYellow(lib.black("black on yellow"));
  },
  
  // Modifier combinations
  modifierCombos: (lib) => {
    return lib.bold(lib.italic(lib.underline("bold italic underline"))) + " " +
           lib.dim(lib.strikethrough("dim strikethrough")) + " " +
           lib.reverse(lib.hidden("reverse hidden"));
  },
  
  // Real-world log message simulation
  logMessage: (lib) => {
    return `[${lib.cyan("INFO")}] ${lib.yellow("User")} ${lib.green("logged in")} from ${lib.blue("192.168.1.100")}`;
  }
};

// Libraries to test
const libraries = {
  "ansi-aurora": ansiAurora,
  "chalk": chalk,
  "kleur": kleur,
  "colors": colors,
  "picocolors": picocolors,
  "ansi-colors": ansicolors,
  "cli-color": clicolor,
  "colorette": colorette,
  "nanocolors": nanocolors
  , "yoctocolors": yoctocolors
};

// Run comprehensive benchmarks
async function runComprehensiveBenchmarks() {
  const results = {};
  
  for (const [scenarioName, scenarioFn] of Object.entries(scenarios)) {
    console.log(`\n📊 Testing: ${scenarioName}`);
    console.log("-".repeat(40));
    
    const suite = new bench.Suite();
    
    // Add each library to the benchmark
    for (const [libName, lib] of Object.entries(libraries)) {
      suite.add(libName.padEnd(15), () => scenarioFn(lib));
    }
    
    // Run the benchmark for this scenario
    await new Promise((resolve) => {
      suite
        .on("cycle", ({ target: { name, hz } }) => {
          const ops = Math.floor(hz).toLocaleString();
          console.log(`${name} ${ops.padStart(12)} ops/sec`);
        })
        .on("complete", function() {
          const fastest = this.filter("fastest")[0];
          const slowest = this.filter("slowest")[0];
          
          console.log(`\n🏆 Fastest: ${fastest.name.trim()} (${Math.floor(fastest.hz).toLocaleString()} ops/sec)`);
          console.log(`🐌 Slowest: ${slowest.name.trim()} (${Math.floor(slowest.hz).toLocaleString()} ops/sec)`);
          
          // Calculate performance ratios
          const fastestHz = fastest.hz;
          this.forEach(({ name, hz }) => {
            const ratio = (hz / fastestHz * 100).toFixed(1);
            if (ratio < 100) {
              console.log(`   ${name.trim()}: ${ratio}% of fastest`);
            }
          });
          
          // Store results for summary
          if (!results[scenarioName]) results[scenarioName] = {};
          this.forEach(({ name, hz }) => {
            results[scenarioName][name.trim()] = hz;
          });
          
          resolve();
        })
        .run({ async: true });
    });
  }
  
  // Print comprehensive summary
  printSummary(results);
}

function printSummary(results) {
  console.log("\n" + "=".repeat(60));
  console.log("📈 COMPREHENSIVE PERFORMANCE SUMMARY");
  console.log("=".repeat(60));
  
  // Calculate overall performance scores
  const overallScores = {};
  
  for (const libName of Object.keys(libraries)) {
    let totalScore = 0;
    let scenarioCount = 0;
    
    for (const [scenarioName, scenarioResults] of Object.entries(results)) {
      if (scenarioResults[libName]) {
        const fastestInScenario = Math.max(...Object.values(scenarioResults));
        const score = (scenarioResults[libName] / fastestInScenario) * 100;
        totalScore += score;
        scenarioCount++;
      }
    }
    
    if (scenarioCount > 0) {
      overallScores[libName] = (totalScore / scenarioCount).toFixed(1);
    }
  }
  
  // Sort by overall performance
  const sortedLibraries = Object.entries(overallScores)
    .sort(([,a], [,b]) => parseFloat(b) - parseFloat(a));
  
  console.log("\n🏆 OVERALL PERFORMANCE RANKING:");
  console.log("-".repeat(40));
  
  sortedLibraries.forEach(([libName, score], index) => {
    const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
    console.log(`${medal} ${libName.padEnd(15)} ${score.padStart(6)}% of best`);
  });
  
  console.log("\n📊 DETAILED BREAKDOWN BY SCENARIO:");
  console.log("-".repeat(40));
  
  for (const [scenarioName, scenarioResults] of Object.entries(results)) {
    console.log(`\n${scenarioName}:`);
    const sorted = Object.entries(scenarioResults)
      .sort(([,a], [,b]) => b - a);
    
    sorted.forEach(([libName, hz], index) => {
      const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
      const ops = Math.floor(hz).toLocaleString();
      const fastest = sorted[0][1];
      const percentage = (hz / fastest * 100).toFixed(1);
      console.log(`  ${medal} ${libName.padEnd(15)} ${ops.padStart(12)} ops/sec (${percentage.padStart(5)}%)`);
    });
  }
}

// Run the comprehensive benchmarks
runComprehensiveBenchmarks().catch(console.error);
