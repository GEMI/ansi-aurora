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

console.log("🔥 STRESS TESTING ANSI COLOR LIBRARIES");
console.log("=" .repeat(50));

// Extreme stress test scenarios
const stressScenarios = {
  // Massive string with many colors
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
  
  // Extremely deep nesting (10+ levels)
  extremeNesting: (lib) => {
    let result = "text";
    for (let i = 0; i < 15; i++) {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[i % colors.length];
      result = lib[color](result);
    }
    return result;
  },
  
  // High-frequency color switching
  colorSwitching: (lib) => {
    let result = "";
    for (let i = 0; i < 200; i++) {
      const colors = ["red", "green", "blue", "yellow", "magenta", "cyan"];
      const color = colors[i % colors.length];
      result += lib[color]("X");
    }
    return result;
  },
  
  // Complex nested template literals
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
  
  // Mixed operations with loops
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
  
  // Background + foreground + modifier combinations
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
  
  // Real-world logging simulation (intensive)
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

// Run stress tests
async function runStressTests() {
  const results = {};
  
  for (const [scenarioName, scenarioFn] of Object.entries(stressScenarios)) {
    console.log(`\n🔥 Stress Test: ${scenarioName}`);
    console.log("-".repeat(40));
    
    const suite = new bench.Suite();
    
    // Add each library to the stress test
    for (const [libName, lib] of Object.entries(libraries)) {
      suite.add(libName.padEnd(15), () => scenarioFn(lib));
    }
    
    // Run the stress test for this scenario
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
  
  // Print stress test summary
  printStressSummary(results);
}

function printStressSummary(results) {
  console.log("\n" + "=".repeat(50));
  console.log("🔥 STRESS TEST SUMMARY");
  console.log("=".repeat(50));
  
  // Calculate stress test performance scores
  const stressScores = {};
  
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
      stressScores[libName] = (totalScore / scenarioCount).toFixed(1);
    }
  }
  
  // Sort by stress test performance
  const sortedLibraries = Object.entries(stressScores)
    .sort(([,a], [,b]) => parseFloat(b) - parseFloat(a));
  
  console.log("\n🏆 STRESS TEST PERFORMANCE RANKING:");
  console.log("-".repeat(40));
  
  sortedLibraries.forEach(([libName, score], index) => {
    const medal = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : "  ";
    console.log(`${medal} ${libName.padEnd(15)} ${score.padStart(6)}% of best`);
  });
  
  console.log("\n📊 STRESS TEST BREAKDOWN:");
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

// Run the stress tests
runStressTests().catch(console.error);
