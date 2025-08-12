// test-suite.js - Explicit test cases for maximum readability
import * as c from "../index.js";

// ============================================================================
// TEST CONFIGURATION & UTILITIES
// ============================================================================

const TEST_CONFIG = {
  title: "🧪 ansi-aurora Complete Test Suite",
  separator: "=".repeat(60),
};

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
  resetBold: "\x1b[22m",
};

// ============================================================================
// TEST RUNNER STATE
// ============================================================================

class TestRunner {
  constructor() {
    this.passedTests = 0;
    this.totalTests = 0;
  }

  assertEqual(actual, expected, testName) {
    this.totalTests++;

    if (actual === expected) {
      console.log(`✅ ${testName}`);
      this.passedTests++;
    } else {
      console.log(`❌ ${testName}`);
      console.log(`   Expected: ${JSON.stringify(expected)}`);
      console.log(`   Actual:   ${JSON.stringify(actual)}`);
    }
  }

  printSummary() {
    console.log(`\n${TEST_CONFIG.separator}`);
    console.log(
      `📊 Final Test Results: ${this.passedTests}/${this.totalTests} tests passed`
    );

    if (this.passedTests === this.totalTests) {
      console.log("🎉 All tests passed! ansi-aurora is working correctly.");
      console.log("✨ The library is ready for production use.");
    } else {
      console.log("❌ Some tests failed. Please check the output above.");
      console.log("🔧 Fix the failing tests before proceeding.");
    }

    return this.passedTests === this.totalTests;
  }
}

class CompatibilityTests {
  static run(runner) {
    console.log("\n✨ Testing Compatibility:");

    runner.assertEqual(
      c.bold(["foo", "bar"]),
      "\u001B[1mfoo,bar\u001B[22m",
      "should cast to array to string"
    );

    runner.assertEqual(
      c.red(1234),
      "\u001b[31m1234\u001b[39m",
      "should cast to number to string"
    );

    runner.assertEqual(
      c.underline("foo"),
      "\u001B[4mfoo\u001B[24m",
      "should apply underline"
    );

    runner.assertEqual(
      c.red("foo"),
      "\u001B[31mfoo\u001B[39m",
      "should apply red"
    );

    // Callable root instance tests
    const a = c.createAurora ? c.createAurora({ level: 3, joinArgs: true }) : null;
    if (a) {
      runner.assertEqual(typeof a, 'function', 'createAurora returns callable');
      runner.assertEqual(a.level, 3, 'instance has level');
      runner.assertEqual(a.supportsColor, true, 'supportsColor reflects level');
      runner.assertEqual(a.red.bold('x'), '\u001b[31m\u001b[1mx\u001b[22m\u001b[39m', 'instance getters work');
      runner.assertEqual(a('foo','bar'), 'foo bar', 'varargs join on callable root');
      // tagged template basic concat
      const tagOut = a`A ${'B'} C`;
      runner.assertEqual(tagOut, 'A B C', 'tagged template concatenates values');
      // Per-instance level toggling
      a.level = 0;
      runner.assertEqual(a.hex('#ff0000')('x'), 'x', 'level=0 disables dynamic color');
    }

    // stripColor and supportsColor
    const colored = c.red.bold('x');
    runner.assertEqual(c.stripColor(colored), 'x', 'stripColor removes SGR');
    const sc = c.supportsColor || c.getSupportsColor?.();
    if (sc) {
      runner.assertEqual(typeof sc.level === 'number', true, 'supportsColor has level');
    }

    // Stream-aware instances
    if (c.aurora && c.auroraStderr) {
      runner.assertEqual(typeof c.aurora, 'function', 'aurora (stdout) is callable');
      runner.assertEqual(typeof c.auroraStderr, 'function', 'auroraStderr is callable');
      // They can differ in level if stdout is piped and stderr is TTY; we only check that level is a number
      runner.assertEqual(typeof c.aurora.level === 'number', true, 'aurora has level');
      runner.assertEqual(typeof c.auroraStderr.level === 'number', true, 'auroraStderr has level');
      // Basic usage
      const out = c.aurora.red('x');
      const err = c.auroraStderr.red('y');
      runner.assertEqual(typeof out, 'string', 'aurora.red returns string');
      runner.assertEqual(typeof err, 'string', 'auroraStderr.red returns string');
    }
  }
}

class ModifierTests {
  static run(runner) {
    console.log("\n✨ Testing Modifiers:");

    this.testBoldModifier(runner);
  }

  static testBoldModifier(runner) {
    const result = c.bold("This is bold text");
    runner.assertEqual(
      result,
      `${ANSI_CODES.bold}This is bold text${ANSI_CODES.resetBold}`,
      "bold() wraps text in bold ANSI codes"
    );
  }
}

class ColorTests {
  static run(runner) {
    console.log("\n🎨 Testing Colors:");

    runner.assertEqual(
      c.bgBlack("string"),
      "\u001b[40mstring\u001b[49m",
      "Should apply black background"
    );
    runner.assertEqual(
      c.bgBlue("string"),
      "\u001b[44mstring\u001b[49m",
      "Should apply blue background"
    );
    runner.assertEqual(
      c.bgCyan("string"),
      "\u001b[46mstring\u001b[49m",
      "Should apply cyan background"
    );
    runner.assertEqual(
      c.bgGreen("string"),
      "\u001b[42mstring\u001b[49m",
      "Should apply green background"
    );
    runner.assertEqual(
      c.bgMagenta("string"),
      "\u001b[45mstring\u001b[49m",
      "Should apply magenta background"
    );
    runner.assertEqual(
      c.bgRed("string"),
      "\u001b[41mstring\u001b[49m",
      "Should apply red background"
    );
    runner.assertEqual(
      c.bgWhite("string"),
      "\u001b[47mstring\u001b[49m",
      "Should apply white background"
    );
    runner.assertEqual(
      c.bgYellow("string"),
      "\u001b[43mstring\u001b[49m",
      "Should apply yellow background"
    );
    runner.assertEqual(
      c.black("string"),
      "\u001b[30mstring\u001b[39m",
      "Should apply black color"
    );
    runner.assertEqual(
      c.blue("string"),
      "\u001b[34mstring\u001b[39m",
      "Should apply blue color"
    );
    runner.assertEqual(
      c.bold("string"),
      "\u001b[1mstring\u001b[22m",
      "Should apply bold style"
    );
    runner.assertEqual(
      c.cyan("string"),
      "\u001b[36mstring\u001b[39m",
      "Should apply cyan color"
    );
    runner.assertEqual(
      c.dim("string"),
      "\u001b[2mstring\u001b[22m",
      "Should apply dim style"
    );
    runner.assertEqual(
      c.green("string"),
      "\u001b[32mstring\u001b[39m",
      "Should apply green color"
    );
    runner.assertEqual(
      c.hidden("string"),
      "\u001b[8mstring\u001b[28m",
      "Should apply hidden style"
    );
    runner.assertEqual(
      c.italic("string"),
      "\u001b[3mstring\u001b[23m",
      "Should apply italic style"
    );
    runner.assertEqual(
      c.magenta("string"),
      "\u001b[35mstring\u001b[39m",
      "Should apply magenta color"
    );
    runner.assertEqual(
      c.red("string"),
      "\u001b[31mstring\u001b[39m",
      "Should apply red color"
    );
    runner.assertEqual(
      c.reset("string"),
      "\u001b[0mstring\u001b[0m",
      "Should apply reset style"
    );
    runner.assertEqual(
      c.strikethrough("string"),
      "\u001b[9mstring\u001b[29m",
      "Should apply strikethrough style"
    );
    runner.assertEqual(
      c.underline("string"),
      "\u001b[4mstring\u001b[24m",
      "Should apply underline style"
    );
    runner.assertEqual(
      c.white("string"),
      "\u001b[37mstring\u001b[39m",
      "Should apply white color"
    );
    runner.assertEqual(
      c.yellow("string"),
      "\u001b[33mstring\u001b[39m",
      "Should apply yellow color"
    );
  }
}

// ============================================================================
// CHAINING TESTS - EXPLICIT
// ============================================================================

class ChainingTests {
  static run(runner) {
    console.log("\n🔗 Testing Chaining:");

    runner.assertEqual(
      c.black(c.bold("string")),
      "\u001b[30m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply black color with bold"
    );
    runner.assertEqual(
      c.red(c.bold("Bold red text")),
      "\u001b[31m\u001b[1mBold red text\u001b[22m\u001b[39m",
      "Should apply red color with bold"
    );

    runner.assertEqual(
      c.black(c.bold("string")),
      "\u001b[30m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply black color with bold"
    );
    runner.assertEqual(
      c.blue(c.bold("string")),
      "\u001b[34m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply blue color with bold"
    );
    runner.assertEqual(
      c.cyan(c.bold("string")),
      "\u001b[36m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply cyan color with bold"
    );
    runner.assertEqual(
      c.dim(c.bold("string")),
      "\u001b[2m\u001b[1mstring\u001b[22m\u001b[2m\u001b[22m",
      "Should apply dim color with bold"
    );
    runner.assertEqual(
      c.green(c.bold("string")),
      "\u001b[32m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply green color with bold"
    );
    runner.assertEqual(
      c.magenta(c.bold("string")),
      "\u001b[35m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply magenta color with bold"
    );
    runner.assertEqual(
      c.red(c.bold("string")),
      "\u001b[31m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply red color with bold"
    );
    runner.assertEqual(
      c.white(c.bold("string")),
      "\u001b[37m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply white color with bold"
    );
    runner.assertEqual(
      c.yellow(c.bold("string")),
      "\u001b[33m\u001b[1mstring\u001b[22m\u001b[39m",
      "Should apply yellow color with bold"
    );

    runner.assertEqual(
      c.bold(c.black("string")),
      "\u001b[1m\u001b[30mstring\u001b[39m\u001b[22m",
      "Should apply bold with black color"
    );
    runner.assertEqual(
      c.bold(c.blue("string")),
      "\u001b[1m\u001b[34mstring\u001b[39m\u001b[22m",
      "Should apply bold with blue color"
    );
    runner.assertEqual(
      c.bold(c.cyan("string")),
      "\u001b[1m\u001b[36mstring\u001b[39m\u001b[22m",
      "Should apply bold with cyan color"
    );
    runner.assertEqual(
      c.bold(c.dim("string")),
      "\u001b[1m\u001b[2mstring\u001b[22m\u001b[1m\u001b[22m",
      "Should apply bold with dim color"
    );
    runner.assertEqual(
      c.bold(c.green("string")),
      "\u001b[1m\u001b[32mstring\u001b[39m\u001b[22m",
      "Should apply bold with green color"
    );
    runner.assertEqual(
      c.bold(c.magenta("string")),
      "\u001b[1m\u001b[35mstring\u001b[39m\u001b[22m",
      "Should apply bold with magenta color"
    );
    runner.assertEqual(
      c.bold(c.red("string")),
      "\u001b[1m\u001b[31mstring\u001b[39m\u001b[22m",
      "Should apply bold with red color"
    );
    runner.assertEqual(
      c.bold(c.white("string")),
      "\u001b[1m\u001b[37mstring\u001b[39m\u001b[22m",
      "Should apply bold with white color"
    );
    runner.assertEqual(
      c.bold(c.yellow("string")),
      "\u001b[1m\u001b[33mstring\u001b[39m\u001b[22m",
      "Should apply bold with yellow color"
    );

    runner.assertEqual(
      c.red.bgGreen.underline("foo"),
      "\u001B[31m\u001B[42m\u001B[4mfoo\u001B[24m\u001B[49m\u001B[39m",
      "Should apply red, green, and underline"
    );
    runner.assertEqual(
      c.underline.red.bgGreen("foo"),
      "\u001B[4m\u001B[31m\u001B[42mfoo\u001B[49m\u001B[39m\u001B[24m",
      "Should apply underline, red, and green"
    );

    runner.assertEqual(
      c.red("foo" + c.underline.bgBlue("bar") + "!"),
      "\u001B[31mfoo\u001B[4m\u001B[44mbar\u001B[49m\u001B[24m!\u001B[39m",
      "Should support nesting both syntaxes: chaining and nesting"
    );

    runner.assertEqual(
      c.red("a" + c.yellow("b" + c.green("c") + "b") + "c"),
      "\u001b[31ma\u001b[33mb\u001b[32mc\u001b[33mb\u001b[31mc\u001b[39m",
      "support nesting styles of the same type (color, underline, bg)"
    );

    runner.assertEqual(
      c.reset(c.red.bgGreen.underline("foo") + "foo"),
      "\u001B[0m\u001B[31m\u001B[42m\u001B[4mfoo\u001B[24m\u001B[49m\u001B[39mfoo\u001B[0m",
      "Should support resetting styles"
    );

    const { red, green } = c.red;
    const redBold = red.bold;
    const greenBold = green.bold;

    // Ensure getters return distinct functions (no shared references)
    runner.assertEqual(
      red !== green,
      true,
      "getters are distinct: red !== green"
    );
    runner.assertEqual(
      redBold !== greenBold,
      true,
      "chained getters are distinct: red.bold !== green.bold"
    );

    // And they produce different outputs, not the same reference
    runner.assertEqual(
      red("foo") !== green("foo"),
      true,
      "red('foo') !== green('foo')"
    );
    runner.assertEqual(
      redBold("bar") !== greenBold("bar"),
      true,
      "red.bold('bar') !== green.bold('bar')"
    );
    runner.assertEqual(
      green("baz") !== greenBold("baz"),
      true,
      "green('baz') !== green.bold('baz')"
    );

    // Converted from Chalk tests to ansi-aurora equivalents
    // gray/grey aliases (like Chalk)
    runner.assertEqual(
      c.gray("foo"),
      "\u001B[90mfoo\u001B[39m",
      "gray outputs 90/39 sequence"
    );
    runner.assertEqual(
      c.grey("foo"),
      "\u001B[90mfoo\u001B[39m",
      "grey outputs 90/39 sequence"
    );

    // TODO: Chalk supports variable args join; ansi-aurora does not. Skipped.
    // runner.assertEqual(c.red('foo', 'bar'), '\u001B[31mfoo bar\u001B[39m', 'variable args join');

    // Falsy values
    runner.assertEqual(
      c.red(0),
      "\u001B[31m0\u001B[39m",
      "support falsy values: 0"
    );

    // TODO: Chalk empty call returns empty; ansi-aurora functions coerce undefined. Skipped.
    // runner.assertEqual(c.red(), '', "don't output escape codes on empty input");
    // runner.assertEqual(c.red.blue.black(), '', "empty chained call yields empty");

    // TODO: Chalk exposes a callable "chalk" object retaining Function.prototype methods.
    // ansi-aurora style functions are plain functions; Reflect.apply/bind/call semantics differ. Skipped.
    // runner.assertEqual(Reflect.apply(c.brightBlack, null, ['foo']), '\\u001B[90mfoo\\u001B[39m', 'Reflect.apply works on style function');
    // runner.assertEqual(c.reset(c.red.bgGreen.underline.bind(null)('foo') + 'foo'), '\\u001B[0m\\u001B[31m\\u001B[42m\\u001B[4mfoo\\u001B[24m\\u001B[49m\\u001B[39mfoo\\u001B[0m', 'reset wraps chained result and plain text');
    // runner.assertEqual(c.red.blue.black.call(null), '', 'no-arg call returns empty');

    // TODO: Chalk reopens color per line on line breaks; ansi-aurora leaves open across lines. Skipped.
    // runner.assertEqual(c.brightBlack('hello\nworld'), '\\u001B[90mhello\\u001B[39m\n\\u001B[90mworld\\u001B[39m', 'line breaks reopen/close');
    // runner.assertEqual(c.brightBlack('hello\r\nworld'), '\\u001B[90mhello\\u001B[39m\r\n\\u001B[90mworld\\u001B[39m', 'CRLF handling');

    // TODO: Chalk color level and hex/bgHex not supported. Skipped.
    // new Chalk({level: 1}).hex('#FF0000')('hello') etc.

    // Equivalent of blackBright
    runner.assertEqual(
      c.brightBlack("foo"),
      "\u001B[90mfoo\u001B[39m",
      "supports brightBlack color"
    );

    // TODO: chalkStderr.level not applicable. Skipped.
    // TODO: chalk callable object .apply/.bind/.call not applicable. Skipped.
  }
}

// ============================================================================
// NESTING TESTS - EXPLICIT
// ============================================================================

class NestingTests {
  static run(runner) {
    console.log("\n🪆 Testing Nested Templates:");

    this.testNestedTemplateStructure(runner);
    this.testProperBoldRedNesting(runner);

    runner.assertEqual(
      c.red(c.blue(c.bold("Blue Bold"))),
      "\u001b[31m\u001b[34m\u001b[1mBlue Bold\u001b[22m\u001b[31m\u001b[39m",
      "should close nested styles in reverse order of how they were opened"
    );
    runner.assertEqual(
      c.red(c.bold("Red Bold")),
      "\u001b[31m\u001b[1mRed Bold\u001b[22m\u001b[39m",
      "should apply red and bold styles in nesting"
    );
    runner.assertEqual(
      c.red(`R${c.green(`G${c.blue("B")}G`)}R`),
      "\u001b[31mR\u001b[32mG\u001b[34mB\u001b[32mG\u001b[31mR\u001b[39m",
      "should apply red, green, and blue styles in nesting"
    );
    runner.assertEqual(
      c.bgRed("foo\nbar") + "baz qux",
      "\u001b[41mfoo\nbar\u001b[49mbaz qux",
      "should apply background red color"
    );
    runner.assertEqual(
      c.red(`Error: ${c.yellow("Warning")} continues in red`),
      "\u001B[31mError: \u001B[33mWarning\u001B[31m continues in red\u001B[39m",
      "should apply background red color"
    );
  }

  static testNestedTemplateStructure(runner) {
    const nestedTemplate = c.yellow(
      `foo ${c.bold(c.red("red"))} bar ${c.cyan("cyan")} baz`
    );
    console.log("Nested template result:", JSON.stringify(nestedTemplate));

    runner.assertEqual(
      nestedTemplate,
      `\u001b[33mfoo \u001b[1m\u001b[31mred\u001b[33m\u001b[22m bar \u001b[36mcyan\u001b[33m baz\u001b[39m`,
      "nested template starts with yellow"
    );
  }

  static testProperBoldRedNesting(runner) {
    const boldRed = c.bold(c.red("text"));
    const expectedPattern = /\x1b\[1m\x1b\[31mtext\x1b\[39m.*\x1b\[22m/;

    runner.assertEqual(
      expectedPattern.test(boldRed),
      true,
      "proper nesting: bold(red()) preserves bold after color reset"
    );
  }
}

class AnsiFormattingTests {
  static run(runner) {
    console.log("\n🎯 Testing Proper ANSI Formatting:");

    this.testRedAnsiFormatting(runner);
    this.testGreenAnsiFormatting(runner);
    this.testBlueAnsiFormatting(runner);
    this.testYellowAnsiFormatting(runner);
    this.testMagentaAnsiFormatting(runner);
    this.testCyanAnsiFormatting(runner);
    this.testBlackAnsiFormatting(runner);
    this.testWhiteAnsiFormatting(runner);
    this.testColorLevelBasic256Truecolor(runner);
    this.testDynamicColorSuite(runner);
  }

  static testRedAnsiFormatting(runner) {
    const expected = ANSI_CODES.red + "red" + ANSI_CODES.resetColor;
    const actual = c.red("red");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI red() - specific color reset"
    );
  }

  static testDynamicColorSuite(runner) {
    // Force truecolor for deterministic checks
    const prev = process.env.FORCE_COLOR; process.env.FORCE_COLOR = '3';
    runner.assertEqual(c.rgb(255,0,0)('x'), '\u001b[38;2;255;0;0mx\u001b[39m', 'rgb truecolor');
    runner.assertEqual(c.bgRgb(0,255,0)('x'), '\u001b[48;2;0;255;0mx\u001b[49m', 'bgRgb truecolor');
    runner.assertEqual(c.hsl(0,100,50)('x'), '\u001b[38;2;255;0;0mx\u001b[39m', 'hsl red');
    runner.assertEqual(c.hsv(120,100,100)('x'), '\u001b[38;2;0;255;0mx\u001b[39m', 'hsv green');
    runner.assertEqual(c.hwb(240,0,0)('x'), '\u001b[38;2;0;0;255mx\u001b[39m', 'hwb blue');
    runner.assertEqual(c.ansi(1)('x'), '\u001b[31mx\u001b[39m', 'ansi red');
    runner.assertEqual(c.bgAnsi(4)('x'), '\u001b[44mx\u001b[49m', 'bgAnsi blue');
    if (prev === undefined) delete process.env.FORCE_COLOR; else process.env.FORCE_COLOR = prev;
  }

  static testGreenAnsiFormatting(runner) {
    const expected = ANSI_CODES.green + "green" + ANSI_CODES.resetColor;
    const actual = c.green("green");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI green() - specific color reset"
    );
  }

  static testBlueAnsiFormatting(runner) {
    const expected = ANSI_CODES.blue + "blue" + ANSI_CODES.resetColor;
    const actual = c.blue("blue");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI blue() - specific color reset"
    );
  }

  static testYellowAnsiFormatting(runner) {
    const expected = ANSI_CODES.yellow + "yellow" + ANSI_CODES.resetColor;
    const actual = c.yellow("yellow");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI yellow() - specific color reset"
    );
  }

  static testMagentaAnsiFormatting(runner) {
    const expected = ANSI_CODES.magenta + "magenta" + ANSI_CODES.resetColor;
    const actual = c.magenta("magenta");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI magenta() - specific color reset"
    );
  }

  static testCyanAnsiFormatting(runner) {
    const expected = ANSI_CODES.cyan + "cyan" + ANSI_CODES.resetColor;
    const actual = c.cyan("cyan");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI cyan() - specific color reset"
    );
  }

  static testBlackAnsiFormatting(runner) {
    const expected = ANSI_CODES.black + "black" + ANSI_CODES.resetColor;
    const actual = c.black("black");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI black() - specific color reset"
    );
  }

  static testWhiteAnsiFormatting(runner) {
    const expected = ANSI_CODES.white + "white" + ANSI_CODES.resetColor;
    const actual = c.white("white");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI white() - specific color reset"
    );
  }

  static testColorLevelBasic256Truecolor(runner) {
    // Simulate level via env var FORCE_COLOR. Our module reads level at load,
    // so we assert using the dynamic color builders which compute per call.
    process.env.FORCE_COLOR = "1";
    delete process.env.NO_COLOR;
    const basicRed = c.hex("#FF0000")("hello");
    runner.assertEqual(
      basicRed,
      "\u001B[91mhello\u001B[39m",
      "level 1 maps hex to bright red"
    );

    process.env.FORCE_COLOR = "2";
    const red256 = c.ansi256(196)("hello");
    runner.assertEqual(
      red256,
      "\u001B[38;5;196mhello\u001B[39m",
      "level 2 uses 256-color SGR"
    );

    process.env.FORCE_COLOR = "3";
    const trueRed = c.hex("#FF0000")("hello");
    runner.assertEqual(
      trueRed,
      "\u001B[38;2;255;0;0mhello\u001B[39m",
      "level 3 uses truecolor SGR"
    );

    delete process.env.FORCE_COLOR;
  }
}

// ============================================================================
// NUMERIC VALUE TESTS - EXPLICIT
// ============================================================================

class NumericValueTests {
  static run(runner) {
    console.log("\n🔢 Testing Numeric Values:");

    this.testDateValue(runner);
    this.testLargeNegativeValue(runner);
    this.testNegativeOneValue(runner);
    this.testNegativeDecimalValue(runner);
    this.testZeroValue(runner);
    this.testPositiveDecimalValue(runner);
    this.testPositiveOneValue(runner);
    this.testLargePositiveValue(runner);
  }

  static testDateValue(runner) {
    const testDate = new Date();
    const expected = `${ANSI_CODES.red}${testDate}${ANSI_CODES.resetColor}`;
    const actual = c.red(testDate);
    runner.assertEqual(actual, expected, `proper ANSI red() with Date object`);
  }

  static testLargeNegativeValue(runner) {
    const value = -1e10;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = c.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testNegativeOneValue(runner) {
    const value = -1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = c.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testNegativeDecimalValue(runner) {
    const value = -0.1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = c.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testZeroValue(runner) {
    const value = 0;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = c.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testPositiveDecimalValue(runner) {
    const value = 0.1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = c.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testPositiveOneValue(runner) {
    const value = 1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = c.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testLargePositiveValue(runner) {
    const value = 1e10;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = c.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }
}

class AnsiAuroraLazyAPITests {
  static run(runner) {
    console.log("\n🔄 Testing AnsiAurora Lazy API:");

    // Public API guarantees: results are plain strings (lazy internals are not exposed)
    const nested = c.red(c.bold("x"));
    runner.assertEqual(
      typeof nested,
      "string",
      "nested style returns a string"
    );

    const chaining = c.red.bold("x");
    runner.assertEqual(typeof chaining, "string", "chain API returns a string");

    // Template literals and concatenation should produce correct strings
    runner.assertEqual(
      `${nested}`,
      "\x1b[31m\x1b[1mx\x1b[22m\x1b[39m",
      "template literal coerces nested composition"
    );

    runner.assertEqual(
      "" + nested,
      "\x1b[31m\x1b[1mx\x1b[22m\x1b[39m",
      "string concatenation coerces nested composition"
    );

    // Strict equality should succeed for public strings
    runner.assertEqual(
      chaining === "\x1b[31m\x1b[1mx\x1b[22m\x1b[39m",
      true,
      "eager equals expected bytes"
    );

    runner.assertEqual(
      nested === "\x1b[31m\x1b[1mx\x1b[22m\x1b[39m",
      true,
      "nested equals expected bytes"
    );

    // JSON serialization produces a JSON string
    runner.assertEqual(
      JSON.stringify(chaining),
      '"\\u001b[31m\\u001b[1mx\\u001b[22m\\u001b[39m"',
      "eager JSON is a string"
    );

    runner.assertEqual(
      JSON.stringify(nested),
      '"\\u001b[31m\\u001b[1mx\\u001b[22m\\u001b[39m"',
      "nested JSON is a string"
    );

    // Map/Set keys: equal strings refer to the same key
    const key = "\x1b[31m\x1b[1mx\x1b[22m\x1b[39m";
    const m = new Map();
    m.set(chaining, "E");
    m.set(nested, "N"); // same string key overrides previous value
    runner.assertEqual(m.get(key), "N", "map stores by string key; last wins");
    runner.assertEqual(m.size, 1, "map has a single string key");

    runner.assertEqual(m.has(key), true, "map has string key");
  }
}

// ============================================================================
// EDGE CASE TESTS - EXPLICIT
// ============================================================================

class EdgeCaseTests {
  static run(runner) {
    console.log("\n🧪 Testing Edge Cases:");

    this.testNoArguments(runner);
    this.testEmptyString(runner);
    this.testUndefinedValue(runner);
    this.testZeroValue(runner);
    this.testNaNValue(runner);
    this.testNullValue(runner);
    this.testBooleanTrue(runner);
    this.testBooleanFalse(runner);
    this.testInfinityValue(runner);
  }

  static testNoArguments(runner) {
    const expected = `${ANSI_CODES.blue}undefined${ANSI_CODES.resetColor}`;
    const actual = c.blue();
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI blue() with no arguments"
    );
  }

  static testEmptyString(runner) {
    const expected = "";
    const actual = c.blue("");
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI blue() with empty string"
    );
  }

  static testUndefinedValue(runner) {
    const expected = `${ANSI_CODES.blue}undefined${ANSI_CODES.resetColor}`;
    const actual = c.blue(undefined);
    runner.assertEqual(actual, expected, "proper ANSI blue() with undefined");
  }

  static testZeroValue(runner) {
    const expected = `${ANSI_CODES.blue}0${ANSI_CODES.resetColor}`;
    const actual = c.blue(0);
    runner.assertEqual(actual, expected, "proper ANSI blue() with zero");
  }

  static testNaNValue(runner) {
    const expected = `${ANSI_CODES.blue}NaN${ANSI_CODES.resetColor}`;
    const actual = c.blue(NaN);
    runner.assertEqual(actual, expected, "proper ANSI blue() with NaN");
  }

  static testNullValue(runner) {
    const expected = `${ANSI_CODES.blue}null${ANSI_CODES.resetColor}`;
    const actual = c.blue(null);
    runner.assertEqual(actual, expected, "proper ANSI blue() with null");
  }

  static testBooleanTrue(runner) {
    const expected = `${ANSI_CODES.blue}true${ANSI_CODES.resetColor}`;
    const actual = c.blue(true);
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI blue() with boolean true"
    );
  }

  static testBooleanFalse(runner) {
    const expected = `${ANSI_CODES.blue}false${ANSI_CODES.resetColor}`;
    const actual = c.blue(false);
    runner.assertEqual(
      actual,
      expected,
      "proper ANSI blue() with boolean false"
    );
  }

  static testInfinityValue(runner) {
    const expected = `${ANSI_CODES.blue}Infinity${ANSI_CODES.resetColor}`;
    const actual = c.blue(Infinity);
    runner.assertEqual(actual, expected, "proper ANSI blue() with Infinity");
  }
}

// ============================================================================
// RESET FUNCTION TESTS - EXPLICIT
// ============================================================================

class ResetFunctionTests {
  static run(runner) {
    console.log("\n🔄 Testing Reset Function:");

    this.testResetFunction(runner);
  }

  static testResetFunction(runner) {
    const resetResult = c.reset("reset text");
    const expectedReset = `${ANSI_CODES.reset}reset text${ANSI_CODES.reset}`;
    runner.assertEqual(
      resetResult,
      expectedReset,
      "reset() function uses general reset"
    );
  }
}

class ColorLevelTests {
  static run(runner) {
    console.log("\n🔄 Testing Color Level (env-driven):");

    const restore = {
      FORCE_COLOR: process.env.FORCE_COLOR,
      NO_COLOR: process.env.NO_COLOR,
    };

    // NO_COLOR should disable dynamic colors
    process.env.NO_COLOR = '1';
    delete process.env.FORCE_COLOR;
    const noColorHex = c.hex('#FF0000')('x');
    const noColor256 = c.ansi256(196)('x');
    runner.assertEqual(noColorHex, 'x', 'NO_COLOR disables hex colors');
    runner.assertEqual(noColor256, 'x', 'NO_COLOR disables 256 colors');

    // Toggling FORCE_COLOR should change output style
    delete process.env.NO_COLOR;
    process.env.FORCE_COLOR = '3';
    const truecolor = c.hex('#00ff00')('g');
    runner.assertEqual(truecolor, '\u001b[38;2;0;255;0mg\u001b[39m', 'level 3 truecolor green');

    process.env.FORCE_COLOR = '1';
    const basicGreen = c.hex('#00ff00')('g');
    runner.assertEqual(basicGreen, '\u001b[92mg\u001b[39m', 'level 1 maps to bright green');

    // Clean up env
    if (restore.FORCE_COLOR === undefined) delete process.env.FORCE_COLOR; else process.env.FORCE_COLOR = restore.FORCE_COLOR;
    if (restore.NO_COLOR === undefined) delete process.env.NO_COLOR; else process.env.NO_COLOR = restore.NO_COLOR;
  }
}

class ReplaceCloseFunctionTests {
  static run(runner) {
    console.log("\n🔄 Testing Replace Close Function:");

    this.testReplaceCloseFunction(runner);
  }

  static testReplaceCloseFunction(runner) {
    const replaceResult = c.replaceClose(
      "replace CLOSE text",
      "CLOSE",
      "ABC",
      "8"
    );
    const expectedReplace = "replace ABC";
    runner.assertEqual(
      replaceResult,
      expectedReplace,
      "replaceClose() function replaces text correctly"
    );
  }

  static testResetFunction(runner) {
    const resetResult = c.reset("reset text");
    const expectedReset = `${ANSI_CODES.reset}reset text${ANSI_CODES.reset}`;
    runner.assertEqual(
      resetResult,
      expectedReset,
      "reset() function uses general reset"
    );
  }
}

// ============================================================================
// MAIN TEST EXECUTION
// ============================================================================

function runAllTests() {
  console.log(TEST_CONFIG.title);
  console.log(TEST_CONFIG.separator);
  console.log("Starting comprehensive test suite...\n");

  const runner = new TestRunner();

  CompatibilityTests.run(runner);
  ModifierTests.run(runner);
  ColorTests.run(runner);
  ChainingTests.run(runner);
  NestingTests.run(runner);
  AnsiFormattingTests.run(runner);
  NumericValueTests.run(runner);
  EdgeCaseTests.run(runner);
  ResetFunctionTests.run(runner);
  ReplaceCloseFunctionTests.run(runner);
  AnsiAuroraLazyAPITests.run(runner);
  ColorLevelTests.run(runner);

  return runner.printSummary();
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests();
}

export { runAllTests, TestRunner };
