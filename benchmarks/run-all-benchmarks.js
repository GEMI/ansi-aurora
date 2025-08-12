#!/usr/bin/env node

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

console.log("🚀 COMPREHENSIVE ANSI COLOR LIBRARY BENCHMARK SUITE");
console.log("=" .repeat(70));
console.log("This suite will test performance across multiple scenarios:");
console.log("• Basic operations (simple, nested, complex)");
console.log("• Stress testing (extreme scenarios)");
console.log("• Memory usage (large datasets, scalability)");
console.log("• Real-world usage patterns");
console.log("=" .repeat(70));

// All test scenarios combined
const allScenarios = {
  // Basic scenarios
  simple: (lib) => lib.red("Hello World"),
  shortNested: (lib) => lib.red(`${lib.bold(`${lib.cyan(`${lib.yellow("yellow")}cyan`)}`)}red`),
  mediumNested: (lib) => {
    return lib.bgBlue(
      lib.bold(
        lib.red(
          `${lib.cyan("cyan")} ${lib.yellow("yellow")} ${lib.green("green")} ${lib.magenta("magenta")}`
        )
      )
    );
  },
  
  // Stress scenarios
  deepNested: (lib) => {
    let result = "text";
    for (let i = 0; i < 8; i++) {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[i % colors.length];
      result = lib[color](result);
    }
    return result;
  },
  
  longString: (lib) => {
    const longText = "This is a very long string that contains many characters and should test how well each library handles longer text content. We want to see if there are any performance differences when dealing with substantial amounts of text that need to be colored.";
    return lib.red(lib.bold(lib.cyan(longText)));
  },
  
  sequential: (lib) => {
    let result = "";
    for (let i = 0; i < 20; i++) {
      result += lib.red("red") + " " + lib.blue("blue") + " " + lib.green("green") + " ";
    }
    return result;
  },
  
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
  
  highFrequency: (lib) => {
    let result = "";
    for (let i = 0; i < 100; i++) {
      result += lib.red("R") + lib.green("G") + lib.blue("B");
    }
    return result;
  },
  
  // Memory scenarios
  largeDataset: (lib) => {
    const data = Array.from({ length: 500 }, (_, i) => `item${i}`);
    let result = "";
    for (const item of data) {
      result += lib.cyan(lib.bold(item)) + " ";
    }
    return result;
  },
  
  stringConcatenation: (lib) => {
    let result = "";
    for (let i = 0; i < 200; i++) {
      result += lib.red(`red${i}`) + lib.green(`green${i}`) + lib.blue(`blue${i}`);
    }
    return result;
  },
  
  // Real-world scenarios
  logMessage: (lib) => {
    return `[${lib.cyan("INFO")}] ${lib.yellow("User")} ${lib.green("logged in")} from ${lib.blue("192.168.1.100")}`;
  },
  
  bgFgCombos: (lib) => {
    return lib.bgRed(lib.white("white on red")) + " " +
           lib.bgGreen(lib.black("black on green")) + " " +
           lib.bgBlue(lib.yellow("yellow on blue"));
  },
  
  modifierCombos: (lib) => {
    return lib.bold(lib.italic(lib.underline("bold italic underline"))) + " " +
           lib.dim(lib.strikethrough("dim strikethrough"));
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
async function runAllBenchmarks() {
  const results = {};
  let totalScenarios = Object.keys(allScenarios).length;
  let currentScenario = 0;
  
  console.log(`\nStarting ${totalScenarios} benchmark scenarios...\n`);
  
  for (const [scenarioName, scenarioFn] of Object.entries(allScenarios)) {
    currentScenario++;
    console.log(`\n📊 [${currentScenario}/${totalScenarios}] Testing: ${scenarioName}`);
    console.log("-".repeat(50));
    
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
  printComprehensiveSummary(results);
}

function printComprehensiveSummary(results) {
  console.log("\n" + "=".repeat(70));
  console.log("📈 COMPREHENSIVE PERFORMANCE ANALYSIS");
  console.log("=".repeat(70));
  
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
  console.log("-".repeat(50));
  
  sortedLibraries.forEach(([libName, score], index) => {
    const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
    console.log(`${medal} ${libName.padEnd(15)} ${score.padStart(6)}% of best`);
  });
  
  // Performance analysis
  const winner = sortedLibraries[0];
  const runnerUp = sortedLibraries[1];
  
  if (winner && runnerUp) {
    const winnerScore = parseFloat(winner[1]);
    const runnerUpScore = parseFloat(runnerUp[1]);
    const advantage = ((winnerScore - runnerUpScore) / runnerUpScore * 100).toFixed(1);
    
    console.log(`\n💪 ${winner[0]} is ${advantage}% faster than ${runnerUp[0]}`);
  }
  
  console.log("\n📊 DETAILED BREAKDOWN BY SCENARIO:");
  console.log("-".repeat(50));
  
  for (const [scenarioName, scenarioResults] of Object.entries(results)) {
    console.log(`\n${scenarioName}:`);
    const sorted = Object.entries(scenarioResults)
      .sort(([,a], [,b]) => b - a);
    
    sorted.forEach(({ name, hz }, index) => {
      const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
      const ops = Math.floor(hz).toLocaleString();
      const fastest = sorted[0][1];
      const percentage = (hz / fastest * 100).toFixed(1);
      console.log(`  ${medal} ${name.padEnd(15)} ${ops.padStart(12)} ops/sec (${percentage.padStart(5)}%)`);
    });
  }
  
  // Recommendations
  console.log("\n" + "=".repeat(70));
  console.log("🎯 RECOMMENDATIONS");
  console.log("=".repeat(70));
  
  if (sortedLibraries[0][0] === "ansi-aurora") {
    console.log("✅ ansi-aurora is the fastest library across all scenarios!");
    console.log("🚀 Use it for maximum performance in your applications.");
  } else {
    console.log(`⚠️  ${sortedLibraries[0][0]} is currently the fastest library.`);
    console.log("🔍 Consider investigating why ansi-aurora isn't performing as expected.");
  }
  
  console.log("\n📝 Note: These results are based on the specific test scenarios.");
  console.log("   Real-world performance may vary depending on your use case.");
}

// Run all benchmarks
runAllBenchmarks().catch(console.error);
