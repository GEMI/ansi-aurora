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

console.log("💾 MEMORY USAGE & SCALABILITY TEST");
console.log("=" .repeat(50));

// Memory-intensive test scenarios
const memoryScenarios = {
  // Large dataset processing
  largeDataset: (lib) => {
    const data = Array.from({ length: 1000 }, (_, i) => `item${i}`);
    let result = "";
    for (const item of data) {
      result += lib.cyan(lib.bold(item)) + " ";
    }
    return result;
  },
  
  // String concatenation with colors
  stringConcatenation: (lib) => {
    let result = "";
    for (let i = 0; i < 500; i++) {
      result += lib.red(`red${i}`) + lib.green(`green${i}`) + lib.blue(`blue${i}`);
    }
    return result;
  },
  
  // Array operations with colors
  arrayOperations: (lib) => {
    const items = Array.from({ length: 200 }, (_, i) => `item${i}`);
    return items.map((item, index) => {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[index % colors.length];
      return lib[color](item);
    }).join(" ");
  },
  
  // Object property access with colors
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
  
  // Recursive color application
  recursiveColors: (lib, depth = 0, maxDepth = 10) => {
    if (depth >= maxDepth) return "end";
    
    const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
    const color = colors[depth % colors.length];
    
    return lib[color](
      `depth${depth} ` + 
      lib.bold(recursiveColors(lib, depth + 1, maxDepth))
    );
  },
  
  // Template literal with many interpolations
  manyInterpolations: (lib) => {
    let result = "";
    for (let i = 0; i < 100; i++) {
      result += `${lib.red("red")} ${lib.green("green")} ${lib.blue("blue")} `;
    }
    return result;
  },
  
  // Color chaining with large text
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

// Run memory tests
async function runMemoryTests() {
  const results = {};
  
  for (const [scenarioName, scenarioFn] of Object.entries(memoryScenarios)) {
    console.log(`\n💾 Memory Test: ${scenarioName}`);
    console.log("-".repeat(40));
    
    const suite = new bench.Suite();
    
    // Add each library to the memory test
    for (const [libName, lib] of Object.entries(libraries)) {
      if (scenarioName === "recursiveColors") {
        suite.add(libName.padEnd(15), () => scenarioFn(lib, 0, 10));
      } else {
        suite.add(libName.padEnd(15), () => scenarioFn(lib));
      }
    }
    
    // Run the memory test for this scenario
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
  
  // Print memory test summary
  printMemorySummary(results);
}

function printMemorySummary(results) {
  console.log("\n" + "=".repeat(50));
  console.log("💾 MEMORY TEST SUMMARY");
  console.log("=".repeat(50));
  
  // Calculate memory test performance scores
  const memoryScores = {};
  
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
      memoryScores[libName] = (totalScore / scenarioCount).toFixed(1);
    }
  }
  
  // Sort by memory test performance
  const sortedLibraries = Object.entries(memoryScores)
    .sort(([,a], [,b]) => parseFloat(b) - parseFloat(a));
  
  console.log("\n🏆 MEMORY TEST PERFORMANCE RANKING:");
  console.log("-".repeat(40));
  
  sortedLibraries.forEach(([libName, score], index) => {
    const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
    console.log(`${medal} ${libName.padEnd(15)} ${score.padStart(6)}% of best`);
  });
  
  console.log("\n📊 MEMORY TEST BREAKDOWN:");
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

// Run the memory tests
runMemoryTests().catch(console.error);
