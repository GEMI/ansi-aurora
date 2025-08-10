// test-suite.js - Updated with correct ANSI expectations
import * as c from "../index.js"

// ============================================================================
// TEST CONFIGURATION & UTILITIES  
// ============================================================================

const TEST_CONFIG = {
  title: "🧪 ansi-aurora Complete Test Suite",
  separator: "=".repeat(60)
}

const ANSI_CODES = {
  // Colors
  red: "\x1b[31m",
  green: "\x1b[32m", 
  blue: "\x1b[34m",
  yellow: "\x1b[33m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  black: "\x1b[30m",
  white: "\x1b[37m",
  
  // Background colors
  bgRed: "\x1b[41m",
  bgBlue: "\x1b[44m",
  
  // Modifiers
  bold: "\x1b[1m",
  underline: "\x1b[4m",
  italic: "\x1b[3m",
  
  // Proper ANSI resets (specific, not general)
  reset: "\x1b[0m",
  resetColor: "\x1b[39m",        // Color reset - preserves other formatting
  resetBackground: "\x1b[49m",   // Background reset
  resetBold: "\x1b[22m"          // Bold reset
}

// Updated to use proper color-specific reset codes
const COLOR_TEST_DATA = [
  ["red", ANSI_CODES.red, ANSI_CODES.resetColor],
  ["green", ANSI_CODES.green, ANSI_CODES.resetColor], 
  ["blue", ANSI_CODES.blue, ANSI_CODES.resetColor],
  ["yellow", ANSI_CODES.yellow, ANSI_CODES.resetColor],
  ["magenta", ANSI_CODES.magenta, ANSI_CODES.resetColor],
  ["cyan", ANSI_CODES.cyan, ANSI_CODES.resetColor],
  ["black", ANSI_CODES.black, ANSI_CODES.resetColor],
  ["white", ANSI_CODES.white, ANSI_CODES.resetColor]
]

const EDGE_CASE_VALUES = [
  { value: undefined, name: "undefined" },
  { value: "", name: "empty string" },
  { value: 0, name: "zero" },
  { value: null, name: "null" },
  { value: true, name: "boolean true" },
  { value: false, name: "boolean false" },
  { value: NaN, name: "NaN" },
  { value: Infinity, name: "Infinity" }
]

const NUMERIC_VALUES = [new Date(), -1e10, -1, -0.1, 0, 0.1, 1, 1e10]

// ============================================================================
// TEST RUNNER STATE
// ============================================================================

class TestRunner {
  constructor() {
    this.passedTests = 0
    this.totalTests = 0
  }

  assertEqual(actual, expected, testName) {
    this.totalTests++
    
    if (actual === expected) {
      console.log(`✅ ${testName}`)
      this.passedTests++
    } else {
      console.log(`❌ ${testName}`)
      console.log(`   Expected: ${JSON.stringify(expected)}`)
      console.log(`   Actual:   ${JSON.stringify(actual)}`)
    }
  }

  printSummary() {
    console.log(`\n${TEST_CONFIG.separator}`)
    console.log(`📊 Final Test Results: ${this.passedTests}/${this.totalTests} tests passed`)
    
    if (this.passedTests === this.totalTests) {
      console.log("🎉 All tests passed! ansi-aurora is working correctly.")
      console.log("✨ The library is ready for production use.")
    } else {
      console.log("❌ Some tests failed. Please check the output above.")
      console.log("🔧 Fix the failing tests before proceeding.")
    }
    
    return this.passedTests === this.totalTests
  }
}

// ============================================================================
// TEST SUITES
// ============================================================================

class BasicFunctionalityTests {
  static run(runner) {
    console.log("\n🎯 Testing Basic Functionality:")
    
    this.testBasicColors(runner)
    this.testModifiers(runner)
    this.testBackgroundColors(runner)
    this.testChaining(runner)
    this.testNestedTemplates(runner)
    this.testProperNesting(runner) // New test for nesting behavior
  }

  static testBasicColors(runner) {
    const testCases = [
      { fn: c.red, text: "This is red text", code: ANSI_CODES.red, name: "red" },
      { fn: c.green, text: "This is green text", code: ANSI_CODES.green, name: "green" },
      { fn: c.blue, text: "This is blue text", code: ANSI_CODES.blue, name: "blue" },
      { fn: c.yellow, text: "This is yellow text", code: ANSI_CODES.yellow, name: "yellow" },
      { fn: c.magenta, text: "This is magenta text", code: ANSI_CODES.magenta, name: "magenta" },
      { fn: c.cyan, text: "This is cyan text", code: ANSI_CODES.cyan, name: "cyan" }
    ]

    testCases.forEach(({ fn, text, code, name }) => {
      const result = fn(text)
      runner.assertEqual(
        result.includes(code), 
        true, 
        `${name}() contains ${name} ANSI code`
      )
    })
  }

  static testModifiers(runner) {
    const modifierTests = [
      { fn: c.bold, text: "This is bold text", code: ANSI_CODES.bold, name: "bold" },
      { fn: c.underline, text: "This is underlined text", code: ANSI_CODES.underline, name: "underline" },
      { fn: c.italic, text: "This is italic text", code: ANSI_CODES.italic, name: "italic" }
    ]

    modifierTests.forEach(({ fn, text, code, name }) => {
      const result = fn(text)
      runner.assertEqual(
        result.includes(code), 
        true, 
        `${name}() contains ${name} ANSI code`
      )
    })
  }

  static testBackgroundColors(runner) {
    const bgTests = [
      { fn: c.bgRed, text: "This has red background", code: ANSI_CODES.bgRed, name: "bgRed" },
      { fn: c.bgBlue, text: "This has blue background", code: ANSI_CODES.bgBlue, name: "bgBlue" }
    ]

    bgTests.forEach(({ fn, text, code, name }) => {
      const result = fn(text)
      runner.assertEqual(
        result.includes(code), 
        true, 
        `${name}() contains ${name.slice(2).toLowerCase()} background ANSI code`
      )
    })
  }

  static testChaining(runner) {
    const boldRedText = c.red(c.bold("Bold red text"))
    const underlinedCyanText = c.cyan(c.underline("Underlined cyan text"))
    
    runner.assertEqual(
      boldRedText.includes(ANSI_CODES.red) && boldRedText.includes(ANSI_CODES.bold), 
      true, 
      "chaining red(bold()) works"
    )
    
    runner.assertEqual(
      underlinedCyanText.includes(ANSI_CODES.cyan) && underlinedCyanText.includes(ANSI_CODES.underline), 
      true, 
      "chaining cyan(underline()) works"
    )
  }

  static testNestedTemplates(runner) {
    const nestedTemplate = c.yellow(`foo ${c.bold(c.red('red'))} bar ${c.cyan('cyan')} baz`)
    console.log("Nested template result:", JSON.stringify(nestedTemplate))
    
    const templateTests = [
      { condition: nestedTemplate.startsWith(ANSI_CODES.yellow), name: "nested template starts with yellow" },
      { condition: nestedTemplate.includes(ANSI_CODES.red), name: "nested template contains red color" },
      { condition: nestedTemplate.includes(ANSI_CODES.bold), name: "nested template contains bold" },
      { condition: nestedTemplate.includes(ANSI_CODES.cyan), name: "nested template contains cyan" }
    ]

    templateTests.forEach(({ condition, name }) => {
      runner.assertEqual(condition, true, name)
    })
  }

  // New test to verify proper nesting behavior
  static testProperNesting(runner) {
    // Test that bold+red preserves bold when red is reset
    const boldRed = c.bold(c.red("text"))
    
    // Should contain: bold_open + red_open + "text" + red_close + bold_close
    // With proper nesting, red_close should not reset bold
    const expectedPattern = /\x1b\[1m\x1b\[31mtext\x1b\[39m.*\x1b\[22m/
    
    runner.assertEqual(
      expectedPattern.test(boldRed),
      true,
      "proper nesting: bold(red()) preserves bold after color reset"
    )
    
    // Test background + foreground nesting
    const bgRedCyan = c.bgRed(c.cyan("text"))
    runner.assertEqual(
      bgRedCyan.includes(ANSI_CODES.resetColor) && bgRedCyan.includes(ANSI_CODES.resetBackground),
      true,
      "proper nesting: bgRed(cyan()) uses separate resets"
    )
  }
}

class ChalkLikeBehaviorTests {
  static run(runner) {
    console.log("\n🎨 Testing Proper ANSI Behavior (Better than Chalk):")
    
    this.testSimpleColorFormatting(runner)
    this.testNumericValues(runner)
    this.testEdgeCases(runner)
  }

  static testSimpleColorFormatting(runner) {
    COLOR_TEST_DATA.forEach(([colorName, openCode, closeCode]) => {
      const expected = openCode + colorName + closeCode
      const actual = c[colorName](colorName)
      runner.assertEqual(actual, expected, `proper ANSI ${colorName}() - specific color reset`)
    })
  }

  static testNumericValues(runner) {
    NUMERIC_VALUES.forEach((value) => {
      const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
      const actual = c.red(value)
      runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
    })
  }

  static testEdgeCases(runner) {
    const edgeCaseTests = [
      { input: undefined, expected: `${ANSI_CODES.blue}undefined${ANSI_CODES.resetColor}`, name: "no arguments" },
      { input: "", expected: "", name: "empty string" },
      { input: undefined, expected: `${ANSI_CODES.blue}undefined${ANSI_CODES.resetColor}`, name: "undefined" },
      { input: 0, expected: `${ANSI_CODES.blue}0${ANSI_CODES.resetColor}`, name: "zero" },
      { input: NaN, expected: `${ANSI_CODES.blue}NaN${ANSI_CODES.resetColor}`, name: "NaN" },
      { input: null, expected: `${ANSI_CODES.blue}null${ANSI_CODES.resetColor}`, name: "null" },
      { input: true, expected: `${ANSI_CODES.blue}true${ANSI_CODES.resetColor}`, name: "boolean true" },
      { input: false, expected: `${ANSI_CODES.blue}false${ANSI_CODES.resetColor}`, name: "boolean false" },
      { input: Infinity, expected: `${ANSI_CODES.blue}Infinity${ANSI_CODES.resetColor}`, name: "Infinity" }
    ]

    edgeCaseTests.forEach(({ input, expected, name }) => {
      const actual = input === undefined && name === "no arguments" ? c.blue() : c.blue(input)
      runner.assertEqual(actual, expected, `proper ANSI blue() with ${name}`)
    })
  }
}

class ResetFunctionTests {
  static run(runner) {
    console.log("\n🔄 Testing Reset:")
    
    const resetResult = c.reset("reset text")
    const expectedReset = `${ANSI_CODES.reset}reset text${ANSI_CODES.reset}`
    runner.assertEqual(resetResult, expectedReset, "reset() function uses general reset")
  }
}

// ============================================================================
// MAIN TEST EXECUTION
// ============================================================================

function runAllTests() {
  console.log(TEST_CONFIG.title)
  console.log(TEST_CONFIG.separator)
  console.log("Starting comprehensive test suite...\n")
  
  const runner = new TestRunner()
  
  // Execute test suites
  BasicFunctionalityTests.run(runner)
  ChalkLikeBehaviorTests.run(runner)
  ResetFunctionTests.run(runner)
  
  return runner.printSummary()
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests()
}

export { runAllTests, TestRunner }