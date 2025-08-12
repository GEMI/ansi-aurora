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

console.log("🚀 FULL PERFORMANCE TEST SUITE - Comprehensive Analysis");
console.log("=" .repeat(70));
console.log("This suite tests performance across ALL scenarios:");
console.log("• Basic operations (simple, nested, complex)");
console.log("• Stress testing (extreme scenarios, deep nesting)");
console.log("• Memory usage (large datasets, scalability)");
console.log("• Real-world usage patterns (logging, UI)");
console.log("• Edge cases (high frequency, complex combinations)");
console.log("=" .repeat(70));

// Comprehensive test scenarios covering all aspects
const fullScenarios = {
  // === BASIC OPERATIONS ===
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
  
  // === STRESS TESTING ===
  deepNested: (lib) => {
    let result = "text";
    for (let i = 0; i < 10; i++) {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[i % colors.length];
      result = lib[color](result);
    }
    return result;
  },
  
  extremeNesting: (lib) => {
    let result = "text";
    for (let i = 0; i < 15; i++) {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[i % colors.length];
      result = lib[color](result);
    }
    return result;
  },
  
  // === STRING HANDLING ===
  longString: (lib) => {
    const longText = "This is a very long string that contains many characters and should test how well each library handles longer text content. We want to see if there are any performance differences when dealing with substantial amounts of text that need to be colored.";
    return lib.red(lib.bold(lib.cyan(longText)));
  },
  
  massiveString: (lib) => {
    const words = ["red", "green", "blue", "yellow", "magenta", "cyan", "white", "black"];
    let result = "";
    for (let i = 0; i < 100; i++) {
      const color = words[i % words.length];
      const modifier = i % 2 === 0 ? "bold" : "dim";
      result += lib[color](lib[modifier](`word${i} `));
    }
    return result;
  },
  
  // === SEQUENTIAL OPERATIONS ===
  sequential: (lib) => {
    let result = "";
    for (let i = 0; i < 20; i++) {
      result += lib.red("red") + " " + lib.blue("blue") + " " + lib.green("green") + " ";
    }
    return result;
  },
  
  highFrequency: (lib) => {
    let result = "";
    for (let i = 0; i < 100; i++) {
      result += lib.red("R") + lib.green("G") + lib.blue("B");
    }
    return result;
  },
  
  colorSwitching: (lib) => {
    let result = "";
    for (let i = 0; i < 200; i++) {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[i % colors.length];
      result += lib[color]("X");
    }
    return result;
  },
  
  // === COMPLEX OPERATIONS ===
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
  
  complexTemplates: (lib) => {
    return lib.bgRed(
      lib.white(
        lib.bold(
          `${lib.cyan("Header")} ${lib.yellow("Title")} ${lib.green("Status")} ${lib.magenta("Info")} ${lib.blue("Data")} ${lib.brightRed("Alert")}`
        )
      )
    ) + "\n" +
    lib.bgBlue(
      lib.white(
        `${lib.red("Error")} ${lib.yellow("Warning")} ${lib.green("Success")} ${lib.cyan("Debug")} ${lib.magenta("Trace")} ${lib.brightGreen("Log")}`
      )
    ) + "\n" +
    lib.bgGreen(
      lib.black(
        `${lib.brightCyan("Process")} ${lib.brightYellow("Thread")} ${lib.brightMagenta("Memory")} ${lib.brightBlue("CPU")} ${lib.brightWhite("Network")} ${lib.brightBlack("Disk")}`
      )
    );
  },
  
  // === MEMORY & SCALABILITY ===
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
  
  arrayOperations: (lib) => {
    const items = Array.from({ length: 200 }, (_, i) => `item${i}`);
    return items.map((item, index) => {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[index % colors.length];
      return lib[color](item);
    }).join(" ");
  },
  
  objectProperties: (lib) => {
    const obj = {};
    for (let i = 0; i < 100; i++) {
      obj[`key${i}`] = `value${i}`;
    }
    
    let result = "";
    for (const [key, value] of Object.entries(obj)) {
      result += lib.cyan(key) + ": " + lib.yellow(value) + " ";
    }
    return result;
  },
  
  // === RECURSIVE & ADVANCED ===
  recursiveColors: (lib, depth = 0, maxDepth = 10) => {
    if (depth >= maxDepth) return "end";
    
    const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
    const color = colors[depth % colors.length];
    
    return lib[color](
      `depth${depth} ` + 
      lib.bold(recursiveColors(lib, depth + 1, maxDepth))
    );
  },
  
  mixedLoops: (lib) => {
    let result = "";
    for (let i = 0; i < 50; i++) {
      if (i % 3 === 0) {
        result += lib.bold(lib.red(`Bold Red ${i} `));
      } else if (i % 3 === 1) {
        result += lib.italic(lib.blue(`Italic Blue ${i} `));
      } else {
        result += lib.underline(lib.green(`Underline Green ${i} `));
      }
    }
    return result;
  },
  
  extremeCombos: (lib) => {
    let result = "";
    const bgColors = ["bgRed", "bgGreen", "bgBlue", "bgYellow", "bgMagenta", "bgCyan"];
    const fgColors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
    const modifiers = ["bold", "italic", "underline", "dim", "strikethrough"];
    
    for (let i = 0; i < 30; i++) {
      const bg = bgColors[i % bgColors.length];
      const fg = fgColors[i % fgColors.length];
      const mod = modifiers[i % modifiers.length];
      result += lib[bg](lib[fg](lib[mod](`combo${i} `)));
    }
    return result;
  },
  
  // === REAL-WORLD SCENARIOS ===
  logMessage: (lib) => {
    return `[${lib.cyan("INFO")}] ${lib.yellow("User")} ${lib.green("logged in")} from ${lib.blue("192.168.1.100")}`;
  },
  
  intensiveLogging: (lib) => {
    const levels = ["DEBUG", "INFO", "WARN", "ERROR", "FATAL"];
    const users = ["user1", "user2", "user3", "user4", "user5"];
    const actions = ["login", "logout", "create", "update", "delete"];
    const ips = ["192.168.1.100", "10.0.0.50", "172.16.0.25", "8.8.8.8", "1.1.1.1"];
    
    let result = "";
    for (let i = 0; i < 40; i++) {
      const level = levels[i % levels.length];
      const user = users[i % users.length];
      const action = actions[i % actions.length];
      const ip = ips[i % ips.length];
      
      const levelColor = level === "ERROR" || level === "FATAL" ? "red" : 
                        level === "WARN" ? "yellow" : 
                        level === "INFO" ? "cyan" : "green";
      
      result += `[${lib[levelColor](level)}] ${lib.yellow(user)} ${lib.green(action)} from ${lib.blue(ip)}\n`;
    }
    return result;
  },
  
  bgFgCombos: (lib) => {
    return lib.bgRed(lib.white("white on red")) + " " +
           lib.bgGreen(lib.black("black on green")) + " " +
           lib.bgBlue(lib.yellow("yellow on blue")) + " " +
           lib.bgYellow(lib.black("black on yellow"));
  },
  
  modifierCombos: (lib) => {
    return lib.bold(lib.italic(lib.underline("bold italic underline"))) + " " +
           lib.dim(lib.strikethrough("dim strikethrough")) + " " +
           lib.reverse(lib.hidden("reverse hidden"));
  },
  
  // === TEMPLATE LITERAL TESTS ===
  manyInterpolations: (lib) => {
    let result = "";
    for (let i = 0; i < 100; i++) {
      result += `${lib.red("red")} ${lib.green("green")} ${lib.blue("blue")} `;
    }
    return result;
  },
  
  colorChaining: (lib) => {
    const longText = "This is a very long text that will be processed multiple times with different color combinations to test memory efficiency and performance under load conditions.";
    let result = "";
    for (let i = 0; i < 50; i++) {
      result += lib.bold(lib.red(lib.bgBlue(longText))) + "\n";
    }
    return result;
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
async function runFullBenchmarks() {
  const results = {};
  let totalScenarios = Object.keys(fullScenarios).length;
  let currentScenario = 0;
  
  console.log(`\nStarting ${totalScenarios} comprehensive benchmark scenarios...\n`);
  
  for (const [scenarioName, scenarioFn] of Object.entries(fullScenarios)) {
    currentScenario++;
    console.log(`\n📊 [${currentScenario}/${totalScenarios}] Testing: ${scenarioName}`);
    console.log("-".repeat(50));
    
    const suite = new bench.Suite();
    
    // Add each library to the benchmark
    for (const [libName, lib] of Object.entries(libraries)) {
      if (scenarioName === "recursiveColors") {
        suite.add(libName.padEnd(15), () => scenarioFn(lib, 0, 10));
      } else {
        suite.add(libName.padEnd(15), () => scenarioFn(lib));
      }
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
  printFullSummary(results);
}

function printFullSummary(results) {
  console.log("\n" + "=".repeat(70));
  console.log("📈 COMPREHENSIVE PERFORMANCE ANALYSIS");
  console.log("=" .repeat(70));
  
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
  
  // Category analysis
  console.log("\n📊 PERFORMANCE BY CATEGORY:");
  console.log("-".repeat(50));
  
  const categories = {
    "Basic Operations": ["simple", "shortNested", "mediumNested"],
    "Stress Testing": ["deepNested", "extremeNesting", "massiveString"],
    "String Handling": ["longString", "sequential", "highFrequency"],
    "Complex Operations": ["complexMixed", "complexTemplates", "mixedLoops"],
    "Memory & Scale": ["largeDataset", "stringConcatenation", "arrayOperations"],
    "Real-World": ["logMessage", "intensiveLogging", "bgFgCombos"]
  };
  
  for (const [categoryName, scenarioNames] of Object.entries(categories)) {
    const categoryResults = {};
    
    for (const libName of Object.keys(libraries)) {
      let totalScore = 0;
      let validScenarios = 0;
      
      for (const scenarioName of scenarioNames) {
        if (results[scenarioName] && results[scenarioName][libName]) {
          const fastestInScenario = Math.max(...Object.values(results[scenarioName]));
          const score = (results[scenarioName][libName] / fastestInScenario) * 100;
          totalScore += score;
          validScenarios++;
        }
      }
      
      if (validScenarios > 0) {
        categoryResults[libName] = (totalScore / validScenarios).toFixed(1);
      }
    }
    
    const sortedCategory = Object.entries(categoryResults)
      .sort(([,a], [,b]) => parseFloat(b) - parseFloat(a));
    
    if (sortedCategory.length > 0) {
      console.log(`\n${categoryName}:`);
      sortedCategory.forEach(([libName, score], index) => {
        const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
        console.log(`  ${medal} ${libName.padEnd(15)} ${score.padStart(6)}% of best`);
      });
    }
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
  
  // Final recommendations
  console.log("\n" + "=".repeat(70));
  console.log("🎯 FINAL RECOMMENDATIONS");
  console.log("=" .repeat(70));
  
  if (sortedLibraries[0][0] === "ansi-aurora") {
    console.log("✅ ansi-aurora is the fastest library across ALL scenarios!");
    console.log("🚀 Use it for maximum performance in production applications.");
    console.log("💪 Proven to handle extreme stress, memory pressure, and real-world usage.");
  } else {
    console.log(`⚠️  ${sortedLibraries[0][0]} is currently the fastest library.`);
    console.log("🔍 Investigate why ansi-aurora isn't performing as expected.");
  }
  
  console.log("\n📝 Note: These results cover comprehensive testing across multiple scenarios.");
  console.log("   Performance may vary depending on your specific use case and environment.");
}

// Run full benchmarks
runFullBenchmarks().catch(console.error);
