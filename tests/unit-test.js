import * as c from "../index.js";

console.log("🧪 ansi-aurora Complete Test Suite");
console.log("=" .repeat(60));

let passedTests = 0;
let totalTests = 0;

// Simple assertion function
function assertEqual(actual, expected, testName) {
  totalTests++;
  if (actual === expected) {
    console.log(`✅ ${testName}`);
    passedTests++;
  } else {
    console.log(`❌ ${testName}`);
    console.log(`   Expected: ${JSON.stringify(expected)}`);
    console.log(`   Actual:   ${JSON.stringify(actual)}`);
  }
}

// ============================================================================
// BASIC FUNCTIONALITY TESTS (from test.js)
// ============================================================================
function testBasicFunctionality() {
  console.log("\n🎯 Testing Basic Functionality:");
  
  // Test basic colors
  const redText = c.red("This is red text");
  const greenText = c.green("This is green text");
  const blueText = c.blue("This is blue text");
  const yellowText = c.yellow("This is yellow text");
  const magentaText = c.magenta("This is magenta text");
  const cyanText = c.cyan("This is cyan text");
  
  // Verify they contain the expected ANSI codes
  assertEqual(redText.includes("\x1b[31m"), true, "red() contains red ANSI code");
  assertEqual(greenText.includes("\x1b[32m"), true, "green() contains green ANSI code");
  assertEqual(blueText.includes("\x1b[34m"), true, "blue() contains blue ANSI code");
  assertEqual(yellowText.includes("\x1b[33m"), true, "yellow() contains yellow ANSI code");
  assertEqual(magentaText.includes("\x1b[35m"), true, "magenta() contains magenta ANSI code");
  assertEqual(cyanText.includes("\x1b[36m"), true, "cyan() contains cyan ANSI code");
  
  // Test modifiers
  const boldText = c.bold("This is bold text");
  const underlineText = c.underline("This is underlined text");
  const italicText = c.italic("This is italic text");
  
  assertEqual(boldText.includes("\x1b[1m"), true, "bold() contains bold ANSI code");
  assertEqual(underlineText.includes("\x1b[4m"), true, "underline() contains underline ANSI code");
  assertEqual(italicText.includes("\x1b[3m"), true, "italic() contains italic ANSI code");
  
  // Test background colors
  const bgRedText = c.bgRed("This has red background");
  const bgBlueText = c.bgBlue("This has blue background");
  
  assertEqual(bgRedText.includes("\x1b[41m"), true, "bgRed() contains red background ANSI code");
  assertEqual(bgBlueText.includes("\x1b[44m"), true, "bgBlue() contains blue background ANSI code");
  
  // Test chaining
  const boldRedText = c.red(c.bold("Bold red text"));
  const underlinedCyanText = c.cyan(c.underline("Underlined cyan text"));
  
  assertEqual(boldRedText.includes("\x1b[31m") && boldRedText.includes("\x1b[1m"), true, "chaining red(bold()) works");
  assertEqual(underlinedCyanText.includes("\x1b[36m") && underlinedCyanText.includes("\x1b[4m"), true, "chaining cyan(underline()) works");
}

// ============================================================================
// CHALK-LIKE BEHAVIOR TESTS
// ============================================================================
function testChalkLikeBehavior() {
  console.log("\n🎨 Testing Chalk-Like Behavior:");
  
  // Test simple colors with \x1b[0m resets
  const colors = [
    ["red", "\x1b[31m", "\x1b[0m"],
    ["green", "\x1b[32m", "\x1b[0m"],
    ["blue", "\x1b[34m", "\x1b[0m"],
    ["yellow", "\x1b[33m", "\x1b[0m"],
    ["magenta", "\x1b[35m", "\x1b[0m"],
    ["cyan", "\x1b[36m", "\x1b[0m"],
    ["black", "\x1b[30m", "\x1b[0m"],
    ["white", "\x1b[37m", "\x1b[0m"],
  ];

  colors.forEach(([name, open, close]) => {
    const expected = open + name + close;
    const actual = c[name](name);
    assertEqual(actual, expected, `chalk-like ${name}() - simple color`);
  });
  
  // Test numbers & others (chalk-like behavior)
  const testValues = [new Date(), -1e10, -1, -0.1, 0, 0.1, 1, 1e10];
  testValues.forEach((n) => {
    const expected = `\x1b[31m${n}\x1b[0m`;
    const actual = c.red(n);
    assertEqual(actual, expected, `chalk-like red() with ${n}`);
  });
  
  // Test empty & falsy values (chalk-like behavior)
  assertEqual(c.blue(), "\x1b[34mundefined\x1b[0m", "chalk-like blue() with no arguments");
  assertEqual(c.blue(""), "\x1b[34m\x1b[0m", "chalk-like blue() with empty string");
  assertEqual(c.blue(undefined), "\x1b[34mundefined\x1b[0m", "chalk-like blue() with undefined");
  assertEqual(c.blue(0), "\x1b[34m0\x1b[0m", "chalk-like blue() with zero");
  assertEqual(c.blue(NaN), "\x1b[34mNaN\x1b[0m", "chalk-like blue() with NaN");
  assertEqual(c.blue(null), "\x1b[34mnull\x1b[0m", "chalk-like blue() with null");
  assertEqual(c.blue(true), "\x1b[34mtrue\x1b[0m", "chalk-like blue() with boolean true");
  assertEqual(c.blue(false), "\x1b[34mfalse\x1b[0m", "chalk-like blue() with boolean false");
  assertEqual(c.blue(Infinity), "\x1b[34mInfinity\x1b[0m", "chalk-like blue() with Infinity");
}

// ============================================================================
// RESET FUNCTION TEST
// ============================================================================
function testReset() {
  console.log("\n🔄 Testing Reset:");
  
  const resetResult = c.reset("reset text");
  const expectedReset = "\x1b[0mreset text\x1b[0m";
  assertEqual(resetResult, expectedReset, "reset() function");
}

// ============================================================================
// MAIN TEST RUNNER
// ============================================================================
function runAllTests() {
  console.log("Starting comprehensive test suite...\n");
  
  // Basic functionality tests
  testBasicFunctionality();
  
  // Chalk-like behavior tests
  testChalkLikeBehavior();
  
  // Reset function test
  testReset();
  
  console.log("\n" + "=" .repeat(60));
  console.log(`📊 Final Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log("🎉 All tests passed! ansi-aurora is working correctly.");
    console.log("✨ The library is ready for production use.");
  } else {
    console.log("❌ Some tests failed. Please check the output above.");
    console.log("🔧 Fix the failing tests before proceeding.");
  }
  
  return passedTests === totalTests;
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests();
}

export { runAllTests, assertEqual };
