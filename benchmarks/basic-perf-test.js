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

console.log("⚡ BASIC PERFORMANCE TEST - ansi-aurora vs Competitors");
console.log("=" .repeat(60));

// Essential test scenarios for quick performance validation
const basicScenarios = {
  // Simple single color (baseline)
  simple: (lib) => lib.red("Hello World"),
  
  // Original nested test (your benchmark)
  shortNested: (lib) => lib.red(`${lib.bold(`${lib.cyan(`${lib.yellow("yellow")}cyan`)}`)}red`),
  
  // Medium complexity
  mediumNested: (lib) => {
    return lib.bgBlue(
      lib.bold(
        lib.red(
          `${lib.cyan("cyan")} ${lib.yellow("yellow")} ${lib.green("green")} ${lib.magenta("magenta")}`
        )
      )
    );
  },
  
  // Long string test
  longString: (lib) => {
    const longText = "This is a very long string that contains many characters and should test how well each library handles longer text content.";
    return lib.red(lib.bold(lib.cyan(longText)));
  },
  
  // Real-world log message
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
};

// Run basic benchmarks
async function runBasicBenchmarks() {
  const results = {};
  
  for (const [scenarioName, scenarioFn] of Object.entries(basicScenarios)) {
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
  
  // Print basic summary
  printBasicSummary(results);
}

function printBasicSummary(results) {
  console.log("\n" + "=".repeat(60));
  console.log("📈 BASIC PERFORMANCE SUMMARY");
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
  
  // Performance analysis
  const winner = sortedLibraries[0];
  const runnerUp = sortedLibraries[1];
  
  if (winner && runnerUp) {
    const winnerScore = parseFloat(winner[1]);
    const runnerUpScore = parseFloat(runnerUp[1]);
    const advantage = ((winnerScore - runnerUpScore) / runnerUpScore * 100).toFixed(1);
    
    console.log(`\n💪 ${winner[0]} is ${advantage}% faster than ${runnerUp[0]}`);
  }
  
  console.log("\n📊 DETAILED BREAKDOWN:");
  console.log("-".repeat(40));
  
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
  
  // Quick verdict
  console.log("\n" + "=".repeat(60));
  console.log("🎯 QUICK VERDICT");
  console.log("=".repeat(60));
  
  if (sortedLibraries[0][0] === "ansi-aurora") {
    console.log("✅ ansi-aurora is the fastest library in basic tests!");
    console.log("🚀 Ready for production use with maximum performance.");
  } else {
    console.log(`⚠️  ${sortedLibraries[0][0]} is currently the fastest library.`);
    console.log("🔍 Run full tests for comprehensive analysis.");
  }
  
  console.log("\n💡 Run 'node full-perf-test.js' for comprehensive testing.");
}

// Run basic benchmarks
runBasicBenchmarks().catch(console.error);
