// test-suite.js - Explicit test cases for maximum readability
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
  resetColor: "\x1b[39m",
  resetBackground: "\x1b[49m",
  resetBold: "\x1b[22m"
}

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
// BASIC COLOR TESTS - EXPLICIT
// ============================================================================

class BasicColorTests {
  static run(runner) {
    console.log("\n🎯 Testing Basic Colors:")
    
    this.testRedColor(runner)
    this.testGreenColor(runner)
    this.testBlueColor(runner)
    this.testYellowColor(runner)
    this.testMagentaColor(runner)
    this.testCyanColor(runner)
    this.testBlackColor(runner)
    this.testWhiteColor(runner)
  }

  static testRedColor(runner) {
    const result = c.red("This is red text")
    runner.assertEqual(
      result.includes(ANSI_CODES.red), 
      true, 
      "red() contains red ANSI code"
    )
  }

  static testGreenColor(runner) {
    const result = c.green("This is green text")
    runner.assertEqual(
      result.includes(ANSI_CODES.green), 
      true, 
      "green() contains green ANSI code"
    )
  }

  static testBlueColor(runner) {
    const result = c.blue("This is blue text")
    runner.assertEqual(
      result.includes(ANSI_CODES.blue), 
      true, 
      "blue() contains blue ANSI code"
    )
  }

  static testYellowColor(runner) {
    const result = c.yellow("This is yellow text")
    runner.assertEqual(
      result.includes(ANSI_CODES.yellow), 
      true, 
      "yellow() contains yellow ANSI code"
    )
  }

  static testMagentaColor(runner) {
    const result = c.magenta("This is magenta text")
    runner.assertEqual(
      result.includes(ANSI_CODES.magenta), 
      true, 
      "magenta() contains magenta ANSI code"
    )
  }

  static testCyanColor(runner) {
    const result = c.cyan("This is cyan text")
    runner.assertEqual(
      result.includes(ANSI_CODES.cyan), 
      true, 
      "cyan() contains cyan ANSI code"
    )
  }

  static testBlackColor(runner) {
    const result = c.black("This is black text")
    runner.assertEqual(
      result.includes(ANSI_CODES.black), 
      true, 
      "black() contains black ANSI code"
    )
  }

  static testWhiteColor(runner) {
    const result = c.white("This is white text")
    runner.assertEqual(
      result.includes(ANSI_CODES.white), 
      true, 
      "white() contains white ANSI code"
    )
  }
}

// ============================================================================
// MODIFIER TESTS - EXPLICIT
// ============================================================================

class ModifierTests {
  static run(runner) {
    console.log("\n✨ Testing Modifiers:")
    
    this.testBoldModifier(runner)
    this.testUnderlineModifier(runner)
    this.testItalicModifier(runner)
  }

  static testBoldModifier(runner) {
    const result = c.bold("This is bold text")
    runner.assertEqual(
      result.includes(ANSI_CODES.bold), 
      true, 
      "bold() contains bold ANSI code"
    )
  }

  static testUnderlineModifier(runner) {
    const result = c.underline("This is underlined text")
    runner.assertEqual(
      result.includes(ANSI_CODES.underline), 
      true, 
      "underline() contains underline ANSI code"
    )
  }

  static testItalicModifier(runner) {
    const result = c.italic("This is italic text")
    runner.assertEqual(
      result.includes(ANSI_CODES.italic), 
      true, 
      "italic() contains italic ANSI code"
    )
  }
}

// ============================================================================
// BACKGROUND COLOR TESTS - EXPLICIT
// ============================================================================

class BackgroundColorTests {
  static run(runner) {
    console.log("\n🎨 Testing Background Colors:")
    
    this.testBgRedColor(runner)
    this.testBgBlueColor(runner)
  }

  static testBgRedColor(runner) {
    const result = c.bgRed("This has red background")
    runner.assertEqual(
      result.includes(ANSI_CODES.bgRed), 
      true, 
      "bgRed() contains red background ANSI code"
    )
  }

  static testBgBlueColor(runner) {
    const result = c.bgBlue("This has blue background")
    runner.assertEqual(
      result.includes(ANSI_CODES.bgBlue), 
      true, 
      "bgBlue() contains blue background ANSI code"
    )
  }
}

// ============================================================================
// CHAINING TESTS - EXPLICIT
// ============================================================================

class ChainingTests {
  static run(runner) {
    console.log("\n🔗 Testing Chaining:")
    
    this.testBoldRedChaining(runner)
    this.testUnderlineCyanChaining(runner)
  }

  static testBoldRedChaining(runner) {
    const boldRedText = c.red(c.bold("Bold red text"))
    runner.assertEqual(
      boldRedText.includes(ANSI_CODES.red) && boldRedText.includes(ANSI_CODES.bold), 
      true, 
      "chaining red(bold()) works correctly"
    )
  }
  
  static testBoldRedChaining(runner) {
    const yellowWords = c.yellow(`foo ${c.red('red')} bar ${c.cyan('cyan')} baz`)
    runner.assertEqual(
      yellowWords,
      '\u001b[33mfoo \u001b[31mred\u001b[39m\u001b[33m bar \u001b[36mcyan\u001b[39m\u001b[33m baz\u001b[39m',
      "chaining yellow(red(), cyan()) works correctly"
    )
  }

  static testUnderlineCyanChaining(runner) {
    const underlinedCyanText = c.cyan(c.underline("Underlined cyan text"))
    runner.assertEqual(
      underlinedCyanText.includes(ANSI_CODES.cyan) && underlinedCyanText.includes(ANSI_CODES.underline), 
      true, 
      "chaining cyan(underline()) works correctly"
    )
  }
}

// ============================================================================
// NESTING TESTS - EXPLICIT
// ============================================================================

class NestingTests {
  static run(runner) {
    console.log("\n🪆 Testing Nested Templates:")
    
    this.testNestedTemplateStructure(runner)
    this.testProperBoldRedNesting(runner)
    this.testBackgroundForegroundNesting(runner)
  }

  static testNestedTemplateStructure(runner) {
    const nestedTemplate = c.yellow(`foo ${c.bold(c.red('red'))} bar ${c.cyan('cyan')} baz`)
    console.log("Nested template result:", JSON.stringify(nestedTemplate))
    
    runner.assertEqual(
      nestedTemplate.startsWith(ANSI_CODES.yellow), 
      true, 
      "nested template starts with yellow"
    )
    
    runner.assertEqual(
      nestedTemplate.includes(ANSI_CODES.red), 
      true, 
      "nested template contains red color"
    )
    
    runner.assertEqual(
      nestedTemplate.includes(ANSI_CODES.bold), 
      true, 
      "nested template contains bold"
    )
    
    runner.assertEqual(
      nestedTemplate.includes(ANSI_CODES.cyan), 
      true, 
      "nested template contains cyan"
    )
  }

  static testProperBoldRedNesting(runner) {
    const boldRed = c.bold(c.red("text"))
    const expectedPattern = /\x1b\[1m\x1b\[31mtext\x1b\[39m.*\x1b\[22m/
    
    runner.assertEqual(
      expectedPattern.test(boldRed),
      true,
      "proper nesting: bold(red()) preserves bold after color reset"
    )
  }

  static testBackgroundForegroundNesting(runner) {
    const bgRedCyan = c.bgRed(c.cyan("text"))
    runner.assertEqual(
      bgRedCyan.includes(ANSI_CODES.resetColor) && bgRedCyan.includes(ANSI_CODES.resetBackground),
      true,
      "proper nesting: bgRed(cyan()) uses separate resets"
    )
  }
}

// ============================================================================
// ANSI FORMATTING TESTS - EXPLICIT
// ============================================================================

class AnsiFormattingTests {
  static run(runner) {
    console.log("\n🎯 Testing Proper ANSI Formatting:")
    
    this.testRedAnsiFormatting(runner)
    this.testGreenAnsiFormatting(runner)
    this.testBlueAnsiFormatting(runner)
    this.testYellowAnsiFormatting(runner)
    this.testMagentaAnsiFormatting(runner)
    this.testCyanAnsiFormatting(runner)
    this.testBlackAnsiFormatting(runner)
    this.testWhiteAnsiFormatting(runner)
  }

  static testRedAnsiFormatting(runner) {
    const expected = ANSI_CODES.red + "red" + ANSI_CODES.resetColor
    const actual = c.red("red")
    runner.assertEqual(actual, expected, "proper ANSI red() - specific color reset")
  }

  static testGreenAnsiFormatting(runner) {
    const expected = ANSI_CODES.green + "green" + ANSI_CODES.resetColor
    const actual = c.green("green")
    runner.assertEqual(actual, expected, "proper ANSI green() - specific color reset")
  }

  static testBlueAnsiFormatting(runner) {
    const expected = ANSI_CODES.blue + "blue" + ANSI_CODES.resetColor
    const actual = c.blue("blue")
    runner.assertEqual(actual, expected, "proper ANSI blue() - specific color reset")
  }

  static testYellowAnsiFormatting(runner) {
    const expected = ANSI_CODES.yellow + "yellow" + ANSI_CODES.resetColor
    const actual = c.yellow("yellow")
    runner.assertEqual(actual, expected, "proper ANSI yellow() - specific color reset")
  }

  static testMagentaAnsiFormatting(runner) {
    const expected = ANSI_CODES.magenta + "magenta" + ANSI_CODES.resetColor
    const actual = c.magenta("magenta")
    runner.assertEqual(actual, expected, "proper ANSI magenta() - specific color reset")
  }

  static testCyanAnsiFormatting(runner) {
    const expected = ANSI_CODES.cyan + "cyan" + ANSI_CODES.resetColor
    const actual = c.cyan("cyan")
    runner.assertEqual(actual, expected, "proper ANSI cyan() - specific color reset")
  }

  static testBlackAnsiFormatting(runner) {
    const expected = ANSI_CODES.black + "black" + ANSI_CODES.resetColor
    const actual = c.black("black")
    runner.assertEqual(actual, expected, "proper ANSI black() - specific color reset")
  }

  static testWhiteAnsiFormatting(runner) {
    const expected = ANSI_CODES.white + "white" + ANSI_CODES.resetColor
    const actual = c.white("white")
    runner.assertEqual(actual, expected, "proper ANSI white() - specific color reset")
  }
}

// ============================================================================
// NUMERIC VALUE TESTS - EXPLICIT
// ============================================================================

class NumericValueTests {
  static run(runner) {
    console.log("\n🔢 Testing Numeric Values:")
    
    this.testDateValue(runner)
    this.testLargeNegativeValue(runner)
    this.testNegativeOneValue(runner)
    this.testNegativeDecimalValue(runner)
    this.testZeroValue(runner)
    this.testPositiveDecimalValue(runner)
    this.testPositiveOneValue(runner)
    this.testLargePositiveValue(runner)
  }

  static testDateValue(runner) {
    const testDate = new Date()
    const expected = `${ANSI_CODES.red}${testDate}${ANSI_CODES.resetColor}`
    const actual = c.red(testDate)
    runner.assertEqual(actual, expected, `proper ANSI red() with Date object`)
  }

  static testLargeNegativeValue(runner) {
    const value = -1e10
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
    const actual = c.red(value)
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
  }

  static testNegativeOneValue(runner) {
    const value = -1
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
    const actual = c.red(value)
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
  }

  static testNegativeDecimalValue(runner) {
    const value = -0.1
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
    const actual = c.red(value)
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
  }

  static testZeroValue(runner) {
    const value = 0
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
    const actual = c.red(value)
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
  }

  static testPositiveDecimalValue(runner) {
    const value = 0.1
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
    const actual = c.red(value)
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
  }

  static testPositiveOneValue(runner) {
    const value = 1
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
    const actual = c.red(value)
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
  }

  static testLargePositiveValue(runner) {
    const value = 1e10
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`
    const actual = c.red(value)
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`)
  }
}

// ============================================================================
// EDGE CASE TESTS - EXPLICIT
// ============================================================================

class EdgeCaseTests {
  static run(runner) {
    console.log("\n🧪 Testing Edge Cases:")
    
    this.testNoArguments(runner)
    this.testEmptyString(runner)
    this.testUndefinedValue(runner)
    this.testZeroValue(runner)
    this.testNaNValue(runner)
    this.testNullValue(runner)
    this.testBooleanTrue(runner)
    this.testBooleanFalse(runner)
    this.testInfinityValue(runner)
  }

  static testNoArguments(runner) {
    const expected = `${ANSI_CODES.blue}undefined${ANSI_CODES.resetColor}`
    const actual = c.blue()
    runner.assertEqual(actual, expected, "proper ANSI blue() with no arguments")
  }

  static testEmptyString(runner) {
    const expected = ""
    const actual = c.blue("")
    runner.assertEqual(actual, expected, "proper ANSI blue() with empty string")
  }

  static testUndefinedValue(runner) {
    const expected = `${ANSI_CODES.blue}undefined${ANSI_CODES.resetColor}`
    const actual = c.blue(undefined)
    runner.assertEqual(actual, expected, "proper ANSI blue() with undefined")
  }

  static testZeroValue(runner) {
    const expected = `${ANSI_CODES.blue}0${ANSI_CODES.resetColor}`
    const actual = c.blue(0)
    runner.assertEqual(actual, expected, "proper ANSI blue() with zero")
  }

  static testNaNValue(runner) {
    const expected = `${ANSI_CODES.blue}NaN${ANSI_CODES.resetColor}`
    const actual = c.blue(NaN)
    runner.assertEqual(actual, expected, "proper ANSI blue() with NaN")
  }

  static testNullValue(runner) {
    const expected = `${ANSI_CODES.blue}null${ANSI_CODES.resetColor}`
    const actual = c.blue(null)
    runner.assertEqual(actual, expected, "proper ANSI blue() with null")
  }

  static testBooleanTrue(runner) {
    const expected = `${ANSI_CODES.blue}true${ANSI_CODES.resetColor}`
    const actual = c.blue(true)
    runner.assertEqual(actual, expected, "proper ANSI blue() with boolean true")
  }

  static testBooleanFalse(runner) {
    const expected = `${ANSI_CODES.blue}false${ANSI_CODES.resetColor}`
    const actual = c.blue(false)
    runner.assertEqual(actual, expected, "proper ANSI blue() with boolean false")
  }

  static testInfinityValue(runner) {
    const expected = `${ANSI_CODES.blue}Infinity${ANSI_CODES.resetColor}`
    const actual = c.blue(Infinity)
    runner.assertEqual(actual, expected, "proper ANSI blue() with Infinity")
  }
}

// ============================================================================
// RESET FUNCTION TESTS - EXPLICIT
// ============================================================================

class ResetFunctionTests {
  static run(runner) {
    console.log("\n🔄 Testing Reset Function:")
    
    this.testResetFunction(runner)
  }

  static testResetFunction(runner) {
    const resetResult = c.reset("reset text")
    const expectedReset = `${ANSI_CODES.reset}reset text${ANSI_CODES.reset}`
    runner.assertEqual(resetResult, expectedReset, "reset() function uses general reset")
  }
}

class ReplaceCloseFunctionTests {
  static run(runner) {
    console.log("\n🔄 Testing Replace Close Function:")
    
    this.testReplaceCloseFunction(runner)
  }

  static testReplaceCloseFunction(runner) {
    const replaceResult = c.replaceClose("replace CLOSE text", "CLOSE", "ABC", "8")
    const expectedReplace = 'replace ABC'
    runner.assertEqual(replaceResult, expectedReplace, "replaceClose() function replaces text correctly")
  }

  static testResetFunction(runner) {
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
  
  // Execute all test suites
  BasicColorTests.run(runner)
  ModifierTests.run(runner)
  BackgroundColorTests.run(runner)
  ChainingTests.run(runner)
  NestingTests.run(runner)
  AnsiFormattingTests.run(runner)
  NumericValueTests.run(runner)
  EdgeCaseTests.run(runner)
  ResetFunctionTests.run(runner)
  ReplaceCloseFunctionTests.run(runner)

  return runner.printSummary()
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests()
}

export { runAllTests, TestRunner }