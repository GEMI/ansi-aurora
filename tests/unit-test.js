// test-suite.js - Explicit test cases for maximum readability
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { Writable } from 'node:stream';
import { setImmediate } from 'node:timers';
import { pathToFileURL, URL } from 'node:url';

// The tests compare exact escape codes, so the color level must not depend on where they run
// (a terminal, a pipe, a CI job): it is fixed before the library is imported. Tests of the
// detection itself change the environment and put it back.
delete process.env.NO_COLOR;
process.env.FORCE_COLOR = '3';
const {
  default: aurora,
  auroraStdout,
  auroraStderr,
  compile,
  createAurora,
  createWriter,
  hex: standaloneHex,
  rgb: standaloneRgb,
  ansi: standaloneAnsi,
  bgAnsi: standaloneBgAnsi,
} = await import('../index.js');
const standalone = await import('../index.js');

// ============================================================================
// TEST CONFIGURATION & UTILITIES
// ============================================================================

const TEST_CONFIG = {
  title: '🧪 ansi-aurora Complete Test Suite',
  separator: '='.repeat(60),
};

const ANSI_CODES = {
  // Colors
  red: '\x1b[31m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  black: '\x1b[30m',
  white: '\x1b[37m',

  // Background colors
  bgRed: '\x1b[41m',
  bgBlue: '\x1b[44m',

  // Modifiers
  bold: '\x1b[1m',
  underline: '\x1b[4m',
  italic: '\x1b[3m',

  // Proper ANSI resets (specific, not general)
  reset: '\x1b[0m',
  resetColor: '\x1b[39m',
  resetBackground: '\x1b[49m',
  resetBold: '\x1b[22m',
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
    console.log(`📊 Final Test Results: ${this.passedTests}/${this.totalTests} tests passed`);

    if (this.passedTests === this.totalTests) {
      console.log('🎉 All tests passed! ansi-aurora is working correctly.');
      console.log('✨ The library is ready for production use.');
    } else {
      console.log('❌ Some tests failed. Please check the output above.');
      console.log('🔧 Fix the failing tests before proceeding.');
    }

    return this.passedTests === this.totalTests;
  }
}

class CompatibilityTests {
  static run(runner) {
    console.log('\n✨ Testing Compatibility:');

    runner.assertEqual(
      aurora.bold(['foo', 'bar']),
      '\u001B[1mfoo,bar\u001B[22m',
      'should cast to array to string'
    );

    runner.assertEqual(
      aurora.red(1234),
      '\u001b[31m1234\u001b[39m',
      'should cast to number to string'
    );

    runner.assertEqual(aurora.underline('foo'), '\u001B[4mfoo\u001B[24m', 'should apply underline');

    runner.assertEqual(aurora.red('foo'), '\u001B[31mfoo\u001B[39m', 'should apply red');

    // Callable root instance tests
    const a = aurora.createAurora ? aurora.createAurora({ level: 3, joinArgs: true }) : null;
    if (a) {
      runner.assertEqual(typeof a, 'function', 'createAurora returns callable');
      runner.assertEqual(a.level, 3, 'instance has level');
      runner.assertEqual(a.supportsColor, true, 'supportsColor reflects level');
      runner.assertEqual(
        a.red.bold('x'),
        '\u001b[31m\u001b[1mx\u001b[22m\u001b[39m',
        'instance getters work'
      );
      runner.assertEqual(a('foo', 'bar'), 'foo bar', 'varargs join on callable root');
      // tagged template basic concat
      const tagOut = a`A ${'B'} C`;
      runner.assertEqual(tagOut, 'A B C', 'tagged template concatenates values');
      // Per-instance level toggling
      a.level = 0;
      runner.assertEqual(a.hex('#ff0000')('x'), 'x', 'level=0 disables dynamic color');
    }

    // stripColor and supportsColor
    const colored = aurora.red.bold('x');
    runner.assertEqual(aurora.stripColor(colored), 'x', 'stripColor removes SGR');
    const sc = aurora.supportsColor || aurora.getSupportsColor?.();
    if (sc) {
      runner.assertEqual(typeof sc.level === 'number', true, 'supportsColor has level');
    }

    // Stream-aware instances
    if (aurora.auroraStdout && aurora.auroraStderr) {
      runner.assertEqual(
        typeof aurora.auroraStdout,
        'function',
        'auroraStdout (stdout) is callable'
      );
      runner.assertEqual(typeof aurora.auroraStderr, 'function', 'auroraStderr is callable');
      // They can differ in level if stdout is piped and stderr is TTY; we only check that level is a number
      runner.assertEqual(
        typeof aurora.auroraStdout.level === 'number',
        true,
        'auroraStdout has level'
      );
      runner.assertEqual(
        typeof aurora.auroraStderr.level === 'number',
        true,
        'auroraStderr has level'
      );
      // Basic usage
      const out = aurora.auroraStdout.red('x');
      const err = aurora.auroraStderr.red('y');
      runner.assertEqual(typeof out, 'string', 'auroraStdout.red returns string');
      runner.assertEqual(typeof err, 'string', 'auroraStderr.red returns string');
    }
  }
}

class ModifierTests {
  static run(runner) {
    console.log('\n✨ Testing Modifiers:');

    this.testBoldModifier(runner);
  }

  static testBoldModifier(runner) {
    const result = aurora.bold('This is bold text');
    runner.assertEqual(
      result,
      `${ANSI_CODES.bold}This is bold text${ANSI_CODES.resetBold}`,
      'bold() wraps text in bold ANSI codes'
    );
  }
}

class ColorTests {
  static run(runner) {
    console.log('\n🎨 Testing Colors:');

    runner.assertEqual(
      aurora.bgBlack('string'),
      '\u001b[40mstring\u001b[49m',
      'Should apply black background'
    );
    runner.assertEqual(
      aurora.bgBlue('string'),
      '\u001b[44mstring\u001b[49m',
      'Should apply blue background'
    );
    runner.assertEqual(
      aurora.bgCyan('string'),
      '\u001b[46mstring\u001b[49m',
      'Should apply cyan background'
    );
    runner.assertEqual(
      aurora.bgGreen('string'),
      '\u001b[42mstring\u001b[49m',
      'Should apply green background'
    );
    runner.assertEqual(
      aurora.bgMagenta('string'),
      '\u001b[45mstring\u001b[49m',
      'Should apply magenta background'
    );
    runner.assertEqual(
      aurora.bgRed('string'),
      '\u001b[41mstring\u001b[49m',
      'Should apply red background'
    );
    runner.assertEqual(
      aurora.bgWhite('string'),
      '\u001b[47mstring\u001b[49m',
      'Should apply white background'
    );
    runner.assertEqual(
      aurora.bgYellow('string'),
      '\u001b[43mstring\u001b[49m',
      'Should apply yellow background'
    );
    runner.assertEqual(
      aurora.black('string'),
      '\u001b[30mstring\u001b[39m',
      'Should apply black color'
    );
    runner.assertEqual(
      aurora.blue('string'),
      '\u001b[34mstring\u001b[39m',
      'Should apply blue color'
    );
    runner.assertEqual(
      aurora.bold('string'),
      '\u001b[1mstring\u001b[22m',
      'Should apply bold style'
    );
    runner.assertEqual(
      aurora.cyan('string'),
      '\u001b[36mstring\u001b[39m',
      'Should apply cyan color'
    );
    runner.assertEqual(aurora.dim('string'), '\u001b[2mstring\u001b[22m', 'Should apply dim style');
    runner.assertEqual(
      aurora.green('string'),
      '\u001b[32mstring\u001b[39m',
      'Should apply green color'
    );
    runner.assertEqual(
      aurora.hidden('string'),
      '\u001b[8mstring\u001b[28m',
      'Should apply hidden style'
    );
    runner.assertEqual(
      aurora.italic('string'),
      '\u001b[3mstring\u001b[23m',
      'Should apply italic style'
    );
    runner.assertEqual(
      aurora.magenta('string'),
      '\u001b[35mstring\u001b[39m',
      'Should apply magenta color'
    );
    runner.assertEqual(
      aurora.red('string'),
      '\u001b[31mstring\u001b[39m',
      'Should apply red color'
    );
    runner.assertEqual(
      aurora.reset('string'),
      '\u001b[0mstring\u001b[0m',
      'Should apply reset style'
    );
    runner.assertEqual(
      aurora.strikethrough('string'),
      '\u001b[9mstring\u001b[29m',
      'Should apply strikethrough style'
    );
    runner.assertEqual(
      aurora.underline('string'),
      '\u001b[4mstring\u001b[24m',
      'Should apply underline style'
    );
    runner.assertEqual(
      aurora.white('string'),
      '\u001b[37mstring\u001b[39m',
      'Should apply white color'
    );
    runner.assertEqual(
      aurora.yellow('string'),
      '\u001b[33mstring\u001b[39m',
      'Should apply yellow color'
    );
  }
}

// ============================================================================
// CHAINING TESTS - EXPLICIT
// ============================================================================

class ChainingTests {
  static run(runner) {
    console.log('\n🔗 Testing Chaining:');

    runner.assertEqual(
      aurora.black(aurora.bold('string')),
      '\u001b[30m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply black color with bold'
    );
    runner.assertEqual(
      aurora.red(aurora.bold('Bold red text')),
      '\u001b[31m\u001b[1mBold red text\u001b[22m\u001b[39m',
      'Should apply red color with bold'
    );

    runner.assertEqual(
      aurora.black(aurora.bold('string')),
      '\u001b[30m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply black color with bold'
    );
    runner.assertEqual(
      aurora.blue(aurora.bold('string')),
      '\u001b[34m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply blue color with bold'
    );
    runner.assertEqual(
      aurora.cyan(aurora.bold('string')),
      '\u001b[36m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply cyan color with bold'
    );
    runner.assertEqual(
      aurora.dim(aurora.bold('string')),
      '\u001b[2m\u001b[1mstring\u001b[22m\u001b[2m\u001b[22m',
      'Should apply dim color with bold'
    );
    runner.assertEqual(
      aurora.green(aurora.bold('string')),
      '\u001b[32m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply green color with bold'
    );
    runner.assertEqual(
      aurora.magenta(aurora.bold('string')),
      '\u001b[35m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply magenta color with bold'
    );
    runner.assertEqual(
      aurora.red(aurora.bold('string')),
      '\u001b[31m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply red color with bold'
    );
    runner.assertEqual(
      aurora.white(aurora.bold('string')),
      '\u001b[37m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply white color with bold'
    );
    runner.assertEqual(
      aurora.yellow(aurora.bold('string')),
      '\u001b[33m\u001b[1mstring\u001b[22m\u001b[39m',
      'Should apply yellow color with bold'
    );

    runner.assertEqual(
      aurora.bold(aurora.black('string')),
      '\u001b[1m\u001b[30mstring\u001b[39m\u001b[22m',
      'Should apply bold with black color'
    );
    runner.assertEqual(
      aurora.bold(aurora.blue('string')),
      '\u001b[1m\u001b[34mstring\u001b[39m\u001b[22m',
      'Should apply bold with blue color'
    );
    runner.assertEqual(
      aurora.bold(aurora.cyan('string')),
      '\u001b[1m\u001b[36mstring\u001b[39m\u001b[22m',
      'Should apply bold with cyan color'
    );
    runner.assertEqual(
      aurora.bold(aurora.dim('string')),
      '\u001b[1m\u001b[2mstring\u001b[22m\u001b[1m\u001b[22m',
      'Should apply bold with dim color'
    );
    runner.assertEqual(
      aurora.bold(aurora.green('string')),
      '\u001b[1m\u001b[32mstring\u001b[39m\u001b[22m',
      'Should apply bold with green color'
    );
    runner.assertEqual(
      aurora.bold(aurora.magenta('string')),
      '\u001b[1m\u001b[35mstring\u001b[39m\u001b[22m',
      'Should apply bold with magenta color'
    );
    runner.assertEqual(
      aurora.bold(aurora.red('string')),
      '\u001b[1m\u001b[31mstring\u001b[39m\u001b[22m',
      'Should apply bold with red color'
    );
    runner.assertEqual(
      aurora.bold(aurora.white('string')),
      '\u001b[1m\u001b[37mstring\u001b[39m\u001b[22m',
      'Should apply bold with white color'
    );
    runner.assertEqual(
      aurora.bold(aurora.yellow('string')),
      '\u001b[1m\u001b[33mstring\u001b[39m\u001b[22m',
      'Should apply bold with yellow color'
    );

    runner.assertEqual(
      aurora.red.bgGreen.underline('foo'),
      '\u001B[31m\u001B[42m\u001B[4mfoo\u001B[24m\u001B[49m\u001B[39m',
      'Should apply red, green, and underline'
    );
    runner.assertEqual(
      aurora.underline.red.bgGreen('foo'),
      '\u001B[4m\u001B[31m\u001B[42mfoo\u001B[49m\u001B[39m\u001B[24m',
      'Should apply underline, red, and green'
    );

    runner.assertEqual(
      aurora.red(`foo${aurora.underline.bgBlue('bar')}!`),
      '\u001B[31mfoo\u001B[4m\u001B[44mbar\u001B[49m\u001B[24m!\u001B[39m',
      'Should support nesting both syntaxes: chaining and nesting'
    );

    runner.assertEqual(
      aurora.red(`a${aurora.yellow(`b${aurora.green('c')}b`)}c`),
      '\u001b[31ma\u001b[33mb\u001b[32mc\u001b[33mb\u001b[31mc\u001b[39m',
      'support nesting styles of the same type (color, underline, bg)'
    );

    runner.assertEqual(
      aurora.reset(`${aurora.red.bgGreen.underline('foo')}foo`),
      '\u001B[0m\u001B[31m\u001B[42m\u001B[4mfoo\u001B[24m\u001B[49m\u001B[39mfoo\u001B[0m',
      'Should support resetting styles'
    );

    const { red, green } = aurora.red;
    const redBold = red.bold;
    const greenBold = green.bold;

    // Ensure getters return distinct functions (no shared references)
    runner.assertEqual(red !== green, true, 'getters are distinct: red !== green');
    runner.assertEqual(
      redBold !== greenBold,
      true,
      'chained getters are distinct: red.bold !== green.bold'
    );

    // And they produce different outputs, not the same reference
    runner.assertEqual(red('foo') !== green('foo'), true, "red('foo') !== green('foo')");
    runner.assertEqual(
      redBold('bar') !== greenBold('bar'),
      true,
      "red.bold('bar') !== green.bold('bar')"
    );
    runner.assertEqual(
      green('baz') !== greenBold('baz'),
      true,
      "green('baz') !== green.bold('baz')"
    );

    // Converted from Chalk tests to ansi-aurora equivalents
    // gray/grey aliases (like Chalk)
    runner.assertEqual(
      aurora.gray('foo'),
      '\u001B[90mfoo\u001B[39m',
      'gray outputs 90/39 sequence'
    );
    runner.assertEqual(
      aurora.grey('foo'),
      '\u001B[90mfoo\u001B[39m',
      'grey outputs 90/39 sequence'
    );

    // TODO: Chalk supports variable args join; ansi-aurora does not. Skipped.
    // runner.assertEqual(aurora.red('foo', 'bar'), '\u001B[31mfoo bar\u001B[39m', 'variable args join');

    // Falsy values
    runner.assertEqual(aurora.red(0), '\u001B[31m0\u001B[39m', 'support falsy values: 0');

    // TODO: Chalk empty call returns empty; ansi-aurora functions coerce undefined. Skipped.
    // runner.assertEqual(aurora.red(), '', "don't output escape codes on empty input");
    // runner.assertEqual(aurora.red.blue.black(), '', "empty chained call yields empty");

    // TODO: Chalk exposes a callable "chalk" object retaining Function.prototype methods.
    // ansi-aurora style functions are plain functions; Reflect.apply/bind/call semantics differ. Skipped.
    // runner.assertEqual(Reflect.apply(aurora.brightBlack, null, ['foo']), '\\u001B[90mfoo\\u001B[39m', 'Reflect.apply works on style function');
    // runner.assertEqual(aurora.reset(aurora.red.bgGreen.underline.bind(null)('foo') + 'foo'), '\\u001B[0m\\u001B[31m\\u001B[42m\\u001B[4mfoo\\u001B[24m\\u001B[49m\\u001B[39mfoo\\u001B[0m', 'reset wraps chained result and plain text');
    // runner.assertEqual(aurora.red.blue.black.call(null), '', 'no-arg call returns empty');

    // TODO: Chalk reopens color per line on line breaks; ansi-aurora leaves open across lines. Skipped.
    // runner.assertEqual(aurora.brightBlack('hello\nworld'), '\\u001B[90mhello\\u001B[39m\n\\u001B[90mworld\\u001B[39m', 'line breaks reopen/close');
    // runner.assertEqual(aurora.brightBlack('hello\r\nworld'), '\\u001B[90mhello\\u001B[39m\r\n\\u001B[90mworld\\u001B[39m', 'CRLF handling');

    // TODO: Chalk color level and hex/bgHex not supported. Skipped.
    // new Chalk({level: 1}).hex('#FF0000')('hello') etc.

    // Equivalent of blackBright
    runner.assertEqual(
      aurora.brightBlack('foo'),
      '\u001B[90mfoo\u001B[39m',
      'supports brightBlack color'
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
    console.log('\n🪆 Testing Nested Templates:');

    this.testNestedTemplateStructure(runner);
    this.testProperBoldRedNesting(runner);

    runner.assertEqual(
      aurora.red(aurora.blue(aurora.bold('Blue Bold'))),
      '\u001b[31m\u001b[34m\u001b[1mBlue Bold\u001b[22m\u001b[31m\u001b[39m',
      'should close nested styles in reverse order of how they were opened'
    );
    runner.assertEqual(
      aurora.red(aurora.bold('Red Bold')),
      '\u001b[31m\u001b[1mRed Bold\u001b[22m\u001b[39m',
      'should apply red and bold styles in nesting'
    );
    runner.assertEqual(
      aurora.red(`R${aurora.green(`G${aurora.blue('B')}G`)}R`),
      '\u001b[31mR\u001b[32mG\u001b[34mB\u001b[32mG\u001b[31mR\u001b[39m',
      'should apply red, green, and blue styles in nesting'
    );
    runner.assertEqual(
      `${aurora.bgRed('foo\nbar')}baz qux`,
      '\u001b[41mfoo\nbar\u001b[49mbaz qux',
      'should apply background red color'
    );
    runner.assertEqual(
      aurora.red(`Error: ${aurora.yellow('Warning')} continues in red`),
      '\u001B[31mError: \u001B[33mWarning\u001B[31m continues in red\u001B[39m',
      'should apply background red color'
    );
  }

  static testNestedTemplateStructure(runner) {
    const nestedTemplate = aurora.yellow(
      `foo ${aurora.bold(aurora.red('red'))} bar ${aurora.cyan('cyan')} baz`
    );
    console.log('Nested template result:', JSON.stringify(nestedTemplate));

    runner.assertEqual(
      nestedTemplate,
      '\u001b[33mfoo \u001b[1m\u001b[31mred\u001b[33m\u001b[22m bar \u001b[36mcyan\u001b[33m baz\u001b[39m',
      'nested template starts with yellow'
    );
  }

  static testProperBoldRedNesting(runner) {
    const boldRed = aurora.bold(aurora.red('text'));
    const expectedPattern = /\x1b\[1m\x1b\[31mtext\x1b\[39m.*\x1b\[22m/;

    runner.assertEqual(
      expectedPattern.test(boldRed),
      true,
      'proper nesting: bold(red()) preserves bold after color reset'
    );
  }
}

class AnsiFormattingTests {
  static run(runner) {
    console.log('\n🎯 Testing Proper ANSI Formatting:');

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
    const expected = `${ANSI_CODES.red}red${ANSI_CODES.resetColor}`;
    const actual = aurora.red('red');
    runner.assertEqual(actual, expected, 'proper ANSI red() - specific color reset');
  }

  static testDynamicColorSuite(runner) {
    // Force truecolor for deterministic checks
    const prev = process.env.FORCE_COLOR;
    process.env.FORCE_COLOR = '3';
    runner.assertEqual(
      aurora.rgb(255, 0, 0)('x'),
      '\u001b[38;2;255;0;0mx\u001b[39m',
      'rgb truecolor'
    );
    runner.assertEqual(
      aurora.bgRgb(0, 255, 0)('x'),
      '\u001b[48;2;0;255;0mx\u001b[49m',
      'bgRgb truecolor'
    );
    runner.assertEqual(aurora.hsl(0, 100, 50)('x'), '\u001b[38;2;255;0;0mx\u001b[39m', 'hsl red');
    runner.assertEqual(
      aurora.hsv(120, 100, 100)('x'),
      '\u001b[38;2;0;255;0mx\u001b[39m',
      'hsv green'
    );
    runner.assertEqual(aurora.hwb(240, 0, 0)('x'), '\u001b[38;2;0;0;255mx\u001b[39m', 'hwb blue');
    runner.assertEqual(aurora.ansi(1)('x'), '\u001b[31mx\u001b[39m', 'ansi red');
    runner.assertEqual(aurora.bgAnsi(4)('x'), '\u001b[44mx\u001b[49m', 'bgAnsi blue');
    if (prev === undefined) delete process.env.FORCE_COLOR;
    else process.env.FORCE_COLOR = prev;
  }

  static testGreenAnsiFormatting(runner) {
    const expected = `${ANSI_CODES.green}green${ANSI_CODES.resetColor}`;
    const actual = aurora.green('green');
    runner.assertEqual(actual, expected, 'proper ANSI green() - specific color reset');
  }

  static testBlueAnsiFormatting(runner) {
    const expected = `${ANSI_CODES.blue}blue${ANSI_CODES.resetColor}`;
    const actual = aurora.blue('blue');
    runner.assertEqual(actual, expected, 'proper ANSI blue() - specific color reset');
  }

  static testYellowAnsiFormatting(runner) {
    const expected = `${ANSI_CODES.yellow}yellow${ANSI_CODES.resetColor}`;
    const actual = aurora.yellow('yellow');
    runner.assertEqual(actual, expected, 'proper ANSI yellow() - specific color reset');
  }

  static testMagentaAnsiFormatting(runner) {
    const expected = `${ANSI_CODES.magenta}magenta${ANSI_CODES.resetColor}`;
    const actual = aurora.magenta('magenta');
    runner.assertEqual(actual, expected, 'proper ANSI magenta() - specific color reset');
  }

  static testCyanAnsiFormatting(runner) {
    const expected = `${ANSI_CODES.cyan}cyan${ANSI_CODES.resetColor}`;
    const actual = aurora.cyan('cyan');
    runner.assertEqual(actual, expected, 'proper ANSI cyan() - specific color reset');
  }

  static testBlackAnsiFormatting(runner) {
    const expected = `${ANSI_CODES.black}black${ANSI_CODES.resetColor}`;
    const actual = aurora.black('black');
    runner.assertEqual(actual, expected, 'proper ANSI black() - specific color reset');
  }

  static testWhiteAnsiFormatting(runner) {
    const expected = `${ANSI_CODES.white}white${ANSI_CODES.resetColor}`;
    const actual = aurora.white('white');
    runner.assertEqual(actual, expected, 'proper ANSI white() - specific color reset');
  }

  static testColorLevelBasic256Truecolor(runner) {
    // The color level is fixed per instance (like new Chalk({level})), so dynamic colors
    // are checked on instances created with an explicit level.
    const basicRed = createAurora({ level: 1 }).hex('#FF0000')('hello');
    runner.assertEqual(basicRed, '\u001B[91mhello\u001B[39m', 'level 1 maps hex to bright red');

    const red256 = createAurora({ level: 2 }).ansi256(196)('hello');
    runner.assertEqual(red256, '\u001B[38;5;196mhello\u001B[39m', 'level 2 uses 256-color SGR');

    const trueRed = createAurora({ level: 3 }).hex('#FF0000')('hello');
    runner.assertEqual(
      trueRed,
      '\u001B[38;2;255;0;0mhello\u001B[39m',
      'level 3 uses truecolor SGR'
    );
  }
}

// ============================================================================
// NUMERIC VALUE TESTS - EXPLICIT
// ============================================================================

class NumericValueTests {
  static run(runner) {
    console.log('\n🔢 Testing Numeric Values:');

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
    const actual = aurora.red(testDate);
    runner.assertEqual(actual, expected, 'proper ANSI red() with Date object');
  }

  static testLargeNegativeValue(runner) {
    const value = -1e10;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = aurora.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testNegativeOneValue(runner) {
    const value = -1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = aurora.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testNegativeDecimalValue(runner) {
    const value = -0.1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = aurora.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testZeroValue(runner) {
    const value = 0;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = aurora.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testPositiveDecimalValue(runner) {
    const value = 0.1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = aurora.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testPositiveOneValue(runner) {
    const value = 1;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = aurora.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }

  static testLargePositiveValue(runner) {
    const value = 1e10;
    const expected = `${ANSI_CODES.red}${value}${ANSI_CODES.resetColor}`;
    const actual = aurora.red(value);
    runner.assertEqual(actual, expected, `proper ANSI red() with ${value}`);
  }
}

class AnsiAuroraLazyAPITests {
  static run(runner) {
    console.log('\n🔄 Testing AnsiAurora Lazy API:');

    // Public API guarantees: results are plain strings (lazy internals are not exposed)
    const nested = aurora.red(aurora.bold('x'));
    runner.assertEqual(typeof nested, 'string', 'nested style returns a string');

    const chaining = aurora.red.bold('x');
    runner.assertEqual(typeof chaining, 'string', 'chain API returns a string');

    // Template literals and concatenation should produce correct strings
    runner.assertEqual(
      `${nested}`,
      '\x1b[31m\x1b[1mx\x1b[22m\x1b[39m',
      'template literal coerces nested composition'
    );

    runner.assertEqual(
      `${nested}`,
      '\x1b[31m\x1b[1mx\x1b[22m\x1b[39m',
      'string concatenation coerces nested composition'
    );

    // Strict equality should succeed for public strings
    runner.assertEqual(
      chaining === '\x1b[31m\x1b[1mx\x1b[22m\x1b[39m',
      true,
      'eager equals expected bytes'
    );

    runner.assertEqual(
      nested === '\x1b[31m\x1b[1mx\x1b[22m\x1b[39m',
      true,
      'nested equals expected bytes'
    );

    // JSON serialization produces a JSON string
    runner.assertEqual(
      JSON.stringify(chaining),
      '"\\u001b[31m\\u001b[1mx\\u001b[22m\\u001b[39m"',
      'eager JSON is a string'
    );

    runner.assertEqual(
      JSON.stringify(nested),
      '"\\u001b[31m\\u001b[1mx\\u001b[22m\\u001b[39m"',
      'nested JSON is a string'
    );

    // Map/Set keys: equal strings refer to the same key
    const key = '\x1b[31m\x1b[1mx\x1b[22m\x1b[39m';
    const m = new Map();
    m.set(chaining, 'E');
    m.set(nested, 'N'); // same string key overrides previous value
    runner.assertEqual(m.get(key), 'N', 'map stores by string key; last wins');
    runner.assertEqual(m.size, 1, 'map has a single string key');

    runner.assertEqual(m.has(key), true, 'map has string key');
  }
}

// ============================================================================
// EDGE CASE TESTS - EXPLICIT
// ============================================================================

class EdgeCaseTests {
  static run(runner) {
    console.log('\n🧪 Testing Edge Cases:');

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
    const actual = aurora.blue();
    runner.assertEqual(actual, expected, 'proper ANSI blue() with no arguments');
  }

  static testEmptyString(runner) {
    const expected = '';
    const actual = aurora.blue('');
    runner.assertEqual(actual, expected, 'proper ANSI blue() with empty string');
  }

  static testUndefinedValue(runner) {
    const expected = `${ANSI_CODES.blue}undefined${ANSI_CODES.resetColor}`;
    const actual = aurora.blue(undefined);
    runner.assertEqual(actual, expected, 'proper ANSI blue() with undefined');
  }

  static testZeroValue(runner) {
    const expected = `${ANSI_CODES.blue}0${ANSI_CODES.resetColor}`;
    const actual = aurora.blue(0);
    runner.assertEqual(actual, expected, 'proper ANSI blue() with zero');
  }

  static testNaNValue(runner) {
    const expected = `${ANSI_CODES.blue}NaN${ANSI_CODES.resetColor}`;
    const actual = aurora.blue(NaN);
    runner.assertEqual(actual, expected, 'proper ANSI blue() with NaN');
  }

  static testNullValue(runner) {
    const expected = `${ANSI_CODES.blue}null${ANSI_CODES.resetColor}`;
    const actual = aurora.blue(null);
    runner.assertEqual(actual, expected, 'proper ANSI blue() with null');
  }

  static testBooleanTrue(runner) {
    const expected = `${ANSI_CODES.blue}true${ANSI_CODES.resetColor}`;
    const actual = aurora.blue(true);
    runner.assertEqual(actual, expected, 'proper ANSI blue() with boolean true');
  }

  static testBooleanFalse(runner) {
    const expected = `${ANSI_CODES.blue}false${ANSI_CODES.resetColor}`;
    const actual = aurora.blue(false);
    runner.assertEqual(actual, expected, 'proper ANSI blue() with boolean false');
  }

  static testInfinityValue(runner) {
    const expected = `${ANSI_CODES.blue}Infinity${ANSI_CODES.resetColor}`;
    const actual = aurora.blue(Infinity);
    runner.assertEqual(actual, expected, 'proper ANSI blue() with Infinity');
  }
}

// ============================================================================
// RESET FUNCTION TESTS - EXPLICIT
// ============================================================================

class ResetFunctionTests {
  static run(runner) {
    console.log('\n🔄 Testing Reset Function:');

    this.testResetFunction(runner);
  }

  static testResetFunction(runner) {
    const resetResult = aurora.reset('reset text');
    const expectedReset = `${ANSI_CODES.reset}reset text${ANSI_CODES.reset}`;
    runner.assertEqual(resetResult, expectedReset, 'reset() function uses general reset');
  }
}

class ColorLevelTests {
  static run(runner) {
    console.log('\n🔄 Testing Color Level (env-driven):');

    const restore = {
      FORCE_COLOR: process.env.FORCE_COLOR,
      NO_COLOR: process.env.NO_COLOR,
    };

    // The environment is read when an instance is created (like chalk); later changes do not
    // affect existing instances. createAurora({}) detects the level from the env.

    // NO_COLOR should disable dynamic colors
    process.env.NO_COLOR = '1';
    delete process.env.FORCE_COLOR;
    const noColor = createAurora({});
    runner.assertEqual(noColor.hex('#FF0000')('x'), 'x', 'NO_COLOR disables hex colors');
    runner.assertEqual(noColor.ansi256(196)('x'), 'x', 'NO_COLOR disables 256 colors');

    // FORCE_COLOR selects the output style
    delete process.env.NO_COLOR;
    process.env.FORCE_COLOR = '3';
    const truecolor = createAurora({}).hex('#00ff00')('g');
    runner.assertEqual(truecolor, '\u001b[38;2;0;255;0mg\u001b[39m', 'level 3 truecolor green');

    process.env.FORCE_COLOR = '1';
    const basic = createAurora({});
    const basicGreen = basic.hex('#00ff00')('g');
    runner.assertEqual(basicGreen, '\u001b[92mg\u001b[39m', 'level 1 maps to bright green');

    // An existing instance keeps its level when the environment changes afterwards
    process.env.NO_COLOR = '1';
    runner.assertEqual(
      basic.hex('#00ff00')('g'),
      '\u001b[92mg\u001b[39m',
      'level is fixed at instance creation'
    );
    delete process.env.NO_COLOR;

    // Clean up env
    if (restore.FORCE_COLOR === undefined) delete process.env.FORCE_COLOR;
    else process.env.FORCE_COLOR = restore.FORCE_COLOR;
    if (restore.NO_COLOR === undefined) delete process.env.NO_COLOR;
    else process.env.NO_COLOR = restore.NO_COLOR;
  }
}

class ReplaceCloseFunctionTests {
  static run(runner) {
    console.log('\n🔄 Testing Replace Close Function:');

    this.testReplaceCloseFunction(runner);
  }

  static testReplaceCloseFunction(runner) {
    const replaceResult = aurora.replaceClose('replace CLOSE text', 'CLOSE', 'ABC', '8');
    const expectedReplace = 'replace ABC';
    runner.assertEqual(
      replaceResult,
      expectedReplace,
      'replaceClose() function replaces text correctly'
    );
  }

  static testResetFunction(runner) {
    const resetResult = aurora.reset('reset text');
    const expectedReset = `${ANSI_CODES.reset}reset text${ANSI_CODES.reset}`;
    runner.assertEqual(resetResult, expectedReset, 'reset() function uses general reset');
  }
}

class StreamInstanceTests {
  static run(runner) {
    console.log('\n🧵 Testing Stream-specific Instances:');

    // Basic API shape: ensure exposed style methods are callable
    runner.assertEqual(typeof auroraStdout.red, 'function', 'auroraStdout.red is a function');
    runner.assertEqual(typeof auroraStderr.red, 'function', 'auroraStderr.red is a function');

    // Levels are numbers
    runner.assertEqual(
      typeof auroraStdout.level === 'number',
      true,
      'auroraStdout.level is number'
    );
    runner.assertEqual(
      typeof auroraStderr.level === 'number',
      true,
      'auroraStderr.level is number'
    );

    // isColorSupported and supportsColor coherence
    runner.assertEqual(
      auroraStdout.isColorSupported === auroraStdout.level > 0,
      true,
      'auroraStdout.isColorSupported matches level'
    );
    runner.assertEqual(
      (auroraStdout.supportsColor ? auroraStdout.supportsColor.level : 0) === auroraStdout.level,
      true,
      'auroraStdout.supportsColor.level matches level'
    );

    // Produces strings
    runner.assertEqual(typeof auroraStdout.red('x'), 'string', 'auroraStdout.red returns string');
    runner.assertEqual(typeof auroraStderr.red('y'), 'string', 'auroraStderr.red returns string');

    // Stream detection parity: fake streams with getColorDepth
    const stream0 = { getColorDepth: () => 0 };
    const stream1 = { getColorDepth: () => 1 };
    const stream2 = { getColorDepth: () => 8 };
    const stream3 = { getColorDepth: () => 24 };

    // FORCE_COLOR decides before any stream is looked at: off while the streams are tested
    delete process.env.FORCE_COLOR;
    const a0 = createAurora({ stream: stream0 });
    const a1 = createAurora({ stream: stream1 });
    const a2 = createAurora({ stream: stream2 });
    const a3 = createAurora({ stream: stream3 });
    process.env.FORCE_COLOR = '3';

    runner.assertEqual(a0.level, 0, 'stream depth 0 => level 0');
    runner.assertEqual(a1.level, 0, 'stream depth 1 (two colors) => level 0');
    runner.assertEqual(a2.level, 2, 'stream depth 8 => level 2');
    runner.assertEqual(a3.level, 3, 'stream depth 24 => level 3');
  }
}

// index.d.ts is written by hand: it must declare what the library exports, no more and no less
class TypeDeclarationTests {
  static run(runner) {
    console.log('\n📐 Testing the type declarations:');

    runner.assertEqual(
      standalone.createAnsiAuroraLazy,
      createAurora,
      'createAnsiAuroraLazy is the old name of createAurora'
    );

    const declarations = readFileSync(new URL('../index.d.ts', import.meta.url), 'utf8');
    const declared = [...declarations.matchAll(/^export (?:function|const) (\w+)/gm)].map(
      m => m[1]
    );
    if (/^export default /m.test(declarations)) declared.push('default');
    const sorted = names => [...new Set(names)].sort().join(' ');
    runner.assertEqual(
      sorted(declared),
      sorted(Object.keys(standalone)),
      'index.d.ts declares exactly the exports of the library'
    );

    const styles = declarations.match(/^type BaseColor =(.*);$/m)[1].match(/\w+/g);
    runner.assertEqual(styles.length, 8, 'index.d.ts lists the eight base colors');
    for (const name of ['inverse', 'grey', 'bgGrey', 'redBright', 'bgBrightRed', 'bgRedBright']) {
      runner.assertEqual(typeof aurora[name], 'function', `aurora.${name} exists as declared`);
    }
    const instanceKeys = Object.keys(aurora).filter(key => typeof aurora[key]?.close === 'string');
    runner.assertEqual(
      instanceKeys.length,
      10 + 8 * 6 + 4,
      'style count matches the declared names'
    );
  }
}

// aurora.hex(), aurora.rgb(), ...: written in what the level of the instance can show
class DynamicColorLevelTests {
  static run(runner) {
    console.log('\n🎨 Testing dynamic colors per level:');

    const E = '\u001b[';
    const at = level => createAurora({ level });
    const l3 = at(3);
    const l2 = at(2);
    const l1 = at(1);
    const l0 = at(0);

    runner.assertEqual(l2.hex('#ff0000')('x'), `${E}38;5;196mx${E}39m`, 'level 2: hex red => 196');
    runner.assertEqual(l2.bgHex('#ff0000')('x'), `${E}48;5;196mx${E}49m`, 'level 2: bgHex red');
    runner.assertEqual(l2.rgb(128, 128, 128)('x'), `${E}38;5;244mx${E}39m`, 'level 2: rgb gray');
    runner.assertEqual(l2.hsl(120, 100, 50)('x'), `${E}38;5;46mx${E}39m`, 'level 2: hsl green');
    runner.assertEqual(l2.ansi256(196)('x'), `${E}38;5;196mx${E}39m`, 'level 2: ansi256 as it is');

    runner.assertEqual(l1.hex('#ff0000')('x'), `${E}91mx${E}39m`, 'level 1: hex red => bright red');
    runner.assertEqual(l1.bgHex('#ff0000')('x'), `${E}101mx${E}49m`, 'level 1: bgHex red');
    runner.assertEqual(l1.rgb(255, 255, 255)('x'), `${E}97mx${E}39m`, 'level 1: white is white');
    runner.assertEqual(l1.rgb(128, 128, 128)('x'), `${E}90mx${E}39m`, 'level 1: gray is gray');
    runner.assertEqual(l1.rgb(0, 0, 0)('x'), `${E}30mx${E}39m`, 'level 1: black is black');
    runner.assertEqual(l1.hsl(120, 100, 50)('x'), `${E}92mx${E}39m`, 'level 1: hsl green');
    runner.assertEqual(l1.bgHwb(240, 0, 0)('x'), `${E}44mx${E}49m`, 'level 1: bgHwb blue');
    runner.assertEqual(l1.ansi256(196)('x'), `${E}91mx${E}39m`, 'level 1: ansi256(196) => red');
    runner.assertEqual(l1.ansi256(244)('x'), `${E}90mx${E}39m`, 'level 1: ansi256(244) => gray');

    // Never a malformed escape code
    runner.assertEqual(l3.hex('#f00')('x'), `${E}38;2;255;0;0mx${E}39m`, 'three-digit hex color');
    runner.assertEqual(
      l3.hex(' #ABCDEF ')('x'),
      `${E}38;2;171;205;239mx${E}39m`,
      'hex with spaces'
    );
    runner.assertEqual(
      l3.hex('nope')('x'),
      'x',
      'a color that is not hex leaves the text as it is'
    );
    runner.assertEqual(l3.hex('#12')('x'), 'x', 'a hex color of two digits is not a color');
    runner.assertEqual(l3.bgHex(123)('x'), 'x', 'a number is not a hex color');
    runner.assertEqual(
      l3.rgb(300, -5, NaN)('x'),
      `${E}38;2;255;0;0mx${E}39m`,
      'rgb channels are kept within 0-255'
    );
    runner.assertEqual(
      l3.hsl(359, 100, 120)('x'),
      `${E}38;2;255;255;255mx${E}39m`,
      'hsl stays within 0-255'
    );
    runner.assertEqual(l3.ansi256(300)('x'), `${E}38;5;255mx${E}39m`, 'ansi256 stays within 0-255');

    // One color math for aurora.hsl() and the hsl() export
    runner.assertEqual(l3.hsl(-120, 100, 50)('x'), `${E}38;2;0;0;255mx${E}39m`, 'hue -120 is 240');
    runner.assertEqual(l3.hsv(480, 100, 100)('x'), `${E}38;2;0;255;0mx${E}39m`, 'hue 480 is 120');
    runner.assertEqual(l3.hwb(0, 20, 20)('x'), `${E}38;2;204;51;51mx${E}39m`, 'hwb(0, 20, 20)');
    runner.assertEqual(
      l3.hwb(200, 30, 40)('x'),
      `${E}38;2;77;127;153mx${E}39m`,
      'hwb(200, 30, 40)'
    );
    runner.assertEqual(l3.hwb(0, 60, 60)('x'), `${E}38;2;128;128;128mx${E}39m`, 'hwb gray');
    process.env.FORCE_COLOR = '3';
    for (const [name, args] of [
      ['hsl', [-120, 100, 50]],
      ['hsl', [30, 120, 50]],
      ['hsv', [400, 50, 50]],
      ['hwb', [200, 30, 40]],
      ['hwb', [90, 70, 70]],
      ['rgb', [300, -5, 12.7]],
      ['hex', ['#f80']],
      ['ansi256', [244]],
      ['ansi', [9]],
    ]) {
      runner.assertEqual(
        l3[name](...args)('x'),
        standalone[name](...args)('x'),
        `aurora.${name}(${args}) and the ${name}() export agree`
      );
    }

    // ansi(n): the basic color with index n
    runner.assertEqual(l3.ansi(1)('x'), `${E}31mx${E}39m`, 'ansi(1) => red');
    runner.assertEqual(l3.ansi(9)('x'), `${E}91mx${E}39m`, 'ansi(9) => bright red');
    runner.assertEqual(l3.bgAnsi(12)('x'), `${E}104mx${E}49m`, 'bgAnsi(12) => bright blue');
    runner.assertEqual(l3.ansi(17)('x'), `${E}31mx${E}39m`, 'ansi(17) wraps around to 1');
    runner.assertEqual(l3.ansi(-1)('x'), `${E}97mx${E}39m`, 'ansi(-1) wraps around to 15');

    // Every value but an empty string, null and undefined is text
    runner.assertEqual(l3.hex('#ffffff')(0), `${E}38;2;255;255;255m0${E}39m`, 'hex()(0) prints 0');
    runner.assertEqual(l3.rgb(1, 2, 3)(false), `${E}38;2;1;2;3mfalse${E}39m`, 'rgb()(false)');
    runner.assertEqual(l3.hex('#ffffff')(''), '', 'hex()("") stays empty');
    runner.assertEqual(l3.hex('#ffffff')(null), '', 'hex()(null) is empty');
    runner.assertEqual(l0.hex('#ffffff')(0), '0', 'colors off: hex()(0) prints 0');
    runner.assertEqual(l0.rgb(1, 2, 3)('x'), 'x', 'colors off: rgb() is plain');

    runner.assertEqual(at(9).level, 3, 'a level above 3 is 3');
    runner.assertEqual(at(-2).level, 0, 'a level below 0 is 0');
    runner.assertEqual(
      new aurora.Instance({ level: 2 }).hex('#ff0000')('x'),
      `${E}38;5;196mx${E}39m`,
      'new Instance({ level: 2 }) writes 256-color codes'
    );
    // The process of the tests is at level 3: an Instance follows its own level
    const plain = new aurora.Instance({ level: 0 });
    runner.assertEqual(plain.red('x'), 'x', 'new Instance({ level: 0 }): a style returns the text');
    runner.assertEqual(plain.red.bold.bgBlue('x'), 'x', 'new Instance({ level: 0 }): a chain too');
    runner.assertEqual(plain.hex('#ff0000')('x'), 'x', 'new Instance({ level: 0 }): hex() too');
    runner.assertEqual(plain.supportsColor, false, 'new Instance({ level: 0 }).supportsColor');
    runner.assertEqual(
      plain.isColorSupported,
      false,
      'new Instance({ level: 0 }).isColorSupported'
    );
    const basic = new aurora.Instance({ level: 1 });
    runner.assertEqual(basic.red.bold('x'), `${E}31m${E}1mx${E}22m${E}39m`, 'Instance at level 1');
    runner.assertEqual(
      JSON.stringify(basic.supportsColor),
      '{"level":1,"hasBasic":true,"has256":false,"has16m":false}',
      'new Instance({ level: 1 }).supportsColor is the level of the object'
    );
    basic.label = basic.bold;
    runner.assertEqual(basic.label('x'), `${E}1mx${E}22m`, 'an Instance can be extended');
  }
}

// Which level an instance gets from the environment, the stream and the command line
class ColorDetectionTests {
  static run(runner) {
    console.log('\n🔎 Testing color detection:');

    const KEYS = ['FORCE_COLOR', 'NO_COLOR', 'COLORTERM', 'TERM'];
    const restore = Object.fromEntries(KEYS.map(key => [key, process.env[key]]));
    const withEnv = (vars, fn) => {
      for (const key of KEYS) {
        if (vars[key] === undefined) delete process.env[key];
        else process.env[key] = vars[key];
      }
      return fn();
    };
    const levelFor = (vars, arg) => withEnv(vars, () => createAurora(arg).level);
    const pipe = { stream: { isTTY: false } };
    const terminal = { stream: { isTTY: true } };
    const rich = { COLORTERM: 'truecolor', TERM: 'xterm-256color' };

    // Output that does not go to a terminal stays plain, whatever the terminal could show
    runner.assertEqual(levelFor(rich, pipe), 0, 'a pipe gets no colors in a truecolor terminal');
    runner.assertEqual(levelFor({ TERM: 'xterm-256color' }, pipe), 0, 'a pipe gets no colors');
    runner.assertEqual(
      levelFor({ ...rich, FORCE_COLOR: '3' }, pipe),
      3,
      'FORCE_COLOR colors a pipe'
    );

    runner.assertEqual(levelFor(rich, terminal), 3, 'terminal with COLORTERM=truecolor => 3');
    runner.assertEqual(levelFor({ TERM: 'xterm-256color' }, terminal), 2, 'terminal, 256 => 2');
    runner.assertEqual(levelFor({ TERM: 'xterm' }, terminal), 1, 'terminal, plain TERM => 1');
    runner.assertEqual(levelFor({ TERM: 'dumb' }, terminal), 0, 'dumb terminal => 0');
    const depth4 = { stream: { getColorDepth: () => 4 } };
    runner.assertEqual(levelFor({}, depth4), 1, 'stream depth 4 (16 colors) => level 1');

    runner.assertEqual(levelFor({ FORCE_COLOR: 'false' }, terminal), 0, 'FORCE_COLOR=false => 0');
    runner.assertEqual(levelFor({ FORCE_COLOR: '0' }, terminal), 0, 'FORCE_COLOR=0 => 0');
    runner.assertEqual(levelFor({ FORCE_COLOR: 'true' }, pipe), 1, 'FORCE_COLOR=true => 1');
    runner.assertEqual(levelFor({ FORCE_COLOR: '2' }, pipe), 2, 'FORCE_COLOR=2 => 2');
    runner.assertEqual(
      levelFor({ FORCE_COLOR: '3', NO_COLOR: '1' }, terminal),
      0,
      'NO_COLOR wins over FORCE_COLOR'
    );
    runner.assertEqual(
      levelFor({ ...rich, NO_COLOR: '' }, terminal),
      3,
      'an empty NO_COLOR is not set'
    );

    // true and false as the argument decide whatever is detected. (What createAurora(true) gives
    // where nothing is asked for depends on the output of the process: see the piped runs below.)
    runner.assertEqual(levelFor({ NO_COLOR: '1' }, true), 1, 'createAurora(true) with NO_COLOR');
    runner.assertEqual(
      levelFor({ FORCE_COLOR: '3' }, false),
      0,
      'createAurora(false) with FORCE_COLOR'
    );

    // The default instance and the command line flags are fixed when the library is imported:
    // a fresh process each, with its output in a pipe
    const library = new URL('../index.js', import.meta.url).href;
    const script = `const m = await import(${JSON.stringify(library)});
      process.stdout.write(m.default.level + m.default.red('x') + m.hex('#ff0000')('y'));`;
    const runScript = (code, vars, ...flags) =>
      withEnv(vars, () =>
        execFileSync(process.execPath, ['--input-type=module', '-e', code, '--', ...flags], {
          encoding: 'utf8',
        })
      );
    const run = (vars, ...flags) => runScript(script, vars, ...flags);
    const RED_X = '\u001b[31mx\u001b[39m';
    runner.assertEqual(run(rich), '0xy', 'piped process: plain text');
    runner.assertEqual(run({ ...rich, FORCE_COLOR: 'false' }), '0xy', 'piped, FORCE_COLOR=false');
    runner.assertEqual(
      run(rich, '--color'),
      `3${RED_X}\u001b[38;2;255;0;0my\u001b[39m`,
      '--color switches colors on, as rich as the terminal'
    );
    runner.assertEqual(run({ TERM: 'dumb' }, '--color').slice(0, 1), '1', '--color is at least 1');
    runner.assertEqual(run({}, '--color=256').slice(0, 1), '2', '--color=256 => 2');
    runner.assertEqual(run({}, '--color=16m').slice(0, 1), '3', '--color=16m => 3');
    runner.assertEqual(run({ FORCE_COLOR: '3' }, '--no-color'), '0xy', '--no-color => 0');
    runner.assertEqual(
      run({ FORCE_COLOR: '1' }, '--color=16m').slice(0, 1),
      '1',
      'FORCE_COLOR over flags'
    );

    const forced = `const m = await import(${JSON.stringify(library)});
      process.stdout.write(String(m.createAurora(true).level));`;
    runner.assertEqual(runScript(forced, {}), '1', 'createAurora(true) colors a pipe');
    runner.assertEqual(runScript(forced, rich), '3', 'createAurora(true) uses what TERM says');

    // One answer for the process. The default instance, the supportsColor export and the hex()
    // export all follow process.stdout: here a terminal that knows more colors than TERM says
    // (the exports used to read TERM only, and wrote basic colors next to a truecolor instance).
    const terminalWith = depth => `process.stdout.isTTY = true;
      process.stdout.getColorDepth = () => ${depth};
      const m = await import(${JSON.stringify(library)});
      const out = [m.default.level, m.supportsColor.level, m.getSupportsColor().level];
      out.push(m.createAurora().level, new m.default.Instance().level, m.auroraStdout.level);
      out.push(m.hex('#ff8800')('x') === m.default.hex('#ff8800')('x'));
      // NO_COLOR and FORCE_COLOR are still read on every call
      process.env.NO_COLOR = '1';
      out.push(m.getSupportsColor().level, m.hex('#ff8800')('x'));
      delete process.env.NO_COLOR;
      process.env.FORCE_COLOR = '1';
      out.push(m.getSupportsColor().level);
      delete process.env.FORCE_COLOR;
      out.push(m.getSupportsColor().level, m.default.level);
      process.stdout.write(out.join(' '));`;
    const plainTerm = { TERM: 'xterm' };
    runner.assertEqual(
      runScript(terminalWith(24), plainTerm),
      '3 3 3 3 3 3 true 0 x 1 3 3',
      'a truecolor terminal with TERM=xterm: instance and exports agree on level 3'
    );
    runner.assertEqual(
      runScript(terminalWith(8), plainTerm),
      '2 2 2 2 2 2 true 0 x 1 2 2',
      'a 256-color terminal with TERM=xterm: instance and exports agree on level 2'
    );
    runner.assertEqual(
      runScript(terminalWith(24), plainTerm, '--color'),
      '3 3 3 3 3 3 true 0 x 1 3 3',
      '--color in a truecolor terminal keeps the colors of the terminal'
    );
    runner.assertEqual(
      runScript(terminalWith(1), plainTerm, '--color'),
      '1 1 1 1 1 1 true 0 x 1 1 1',
      '--color in a terminal without colors is level 1'
    );
    runner.assertEqual(
      runScript(terminalWith(24), { ...rich, FORCE_COLOR: '2' }),
      '2 2 2 2 2 2 true 0 x 1 3 2',
      'FORCE_COLOR decides before the terminal is asked'
    );

    withEnv(restore, () => {});
  }
}

class StandaloneHelperTests {
  static run(runner) {
    console.log('\n🎯 Testing standalone color helpers:');

    const restore = { FORCE_COLOR: process.env.FORCE_COLOR, NO_COLOR: process.env.NO_COLOR };
    delete process.env.NO_COLOR;
    process.env.FORCE_COLOR = '3';
    runner.assertEqual(
      standaloneHex('#ff0000').bold('x'),
      '\u001b[38;2;255;0;0m\u001b[1mx\u001b[22m\u001b[39m',
      'hex() export is chainable'
    );
    runner.assertEqual(
      standaloneRgb(0, 0, 255)('a', 'b'),
      '\u001b[38;2;0;0;255ma b\u001b[39m',
      'rgb() export joins arguments'
    );

    // A color added to a chain keeps the colors the chain already has: two chains that differ
    // only in an earlier color are two formatters (they used to share one cache entry)
    const E = '\u001b[';
    runner.assertEqual(
      standaloneHex('#ff0000').bgHex('#0000ff')('x'),
      `${E}38;2;255;0;0m${E}48;2;0;0;255mx${E}49m${E}39m`,
      'hex().bgHex(): red on blue'
    );
    runner.assertEqual(
      standaloneHex('#00ff00').bgHex('#0000ff')('x'),
      `${E}38;2;0;255;0m${E}48;2;0;0;255mx${E}49m${E}39m`,
      'hex().bgHex(): green on the same blue is green'
    );
    runner.assertEqual(
      standaloneRgb(1, 2, 3).bold.bgAnsi(4)('x') === standaloneRgb(3, 2, 1).bold.bgAnsi(4)('x'),
      false,
      'rgb().bold.bgAnsi(): the first color is kept behind a named style too'
    );
    runner.assertEqual(
      standaloneHex('#00ff00').bgHex('#0000ff'),
      standaloneHex('#00ff00').bgHex('#0000ff'),
      'hex().bgHex(): the same chain is the same formatter'
    );

    // The standalone helpers follow the environment on every call
    process.env.NO_COLOR = '1';
    runner.assertEqual(standaloneHex('#ff0000')('x'), 'x', 'hex() export with NO_COLOR is plain');
    runner.assertEqual(
      standaloneRgb(1, 2, 3).bold('x'),
      'x',
      'rgb() export with NO_COLOR: chained styles are plain too'
    );
    runner.assertEqual(
      standaloneHex('#ff0000').bold.underline.bgBlue('a', 'b'),
      'a b',
      'hex() export with NO_COLOR: a longer chain is plain, arguments are still joined'
    );
    runner.assertEqual(
      standaloneHex('#ff0000').bold.bgHex('#0000ff')('x'),
      'x',
      'hex() export with NO_COLOR: a color after a named style is plain'
    );
    // A formatter belongs to the level it was made for, like an instance
    delete process.env.NO_COLOR;
    const madeWithColors = standaloneHex('#ff0000');
    process.env.NO_COLOR = '1';
    runner.assertEqual(
      madeWithColors.bold('x'),
      '\u001b[38;2;255;0;0m\u001b[1mx\u001b[22m\u001b[39m',
      'a formatter made with colors keeps them, and so do the styles chained to it'
    );
    delete process.env.NO_COLOR;
    runner.assertEqual(
      standaloneHex('nope').bold('x'),
      '\u001b[1mx\u001b[22m',
      'colors on: a color that cannot be read leaves the other styles of the chain'
    );
    process.env.NO_COLOR = '1';

    // ansi() and bgAnsi(): the basic color with that index, plain text when colors are off
    delete process.env.NO_COLOR;
    process.env.FORCE_COLOR = '3';
    runner.assertEqual(standaloneAnsi(1)('x'), '\u001b[31mx\u001b[39m', 'ansi(1) export => red');
    runner.assertEqual(standaloneAnsi(9)('x'), '\u001b[91mx\u001b[39m', 'ansi(9) export');
    runner.assertEqual(standaloneAnsi(-1)('x'), '\u001b[97mx\u001b[39m', 'ansi(-1) export wraps');
    runner.assertEqual(standaloneBgAnsi(4)('x'), '\u001b[44mx\u001b[49m', 'bgAnsi(4) export');
    process.env.NO_COLOR = '1';
    runner.assertEqual(standaloneAnsi(1)('x'), 'x', 'ansi() export with NO_COLOR is plain');
    runner.assertEqual(standaloneBgAnsi(4)('x'), 'x', 'bgAnsi() export with NO_COLOR is plain');
    runner.assertEqual(
      standaloneAnsi(1).bold('x'),
      'x',
      'ansi() export with NO_COLOR: chained styles are plain too'
    );
    delete process.env.NO_COLOR;
    runner.assertEqual(standaloneAnsi(1)('x'), '\u001b[31mx\u001b[39m', 'ansi() follows the env');
    // ansi() has the same codes at levels 1 to 3, but what is chained to it has not
    process.env.FORCE_COLOR = '1';
    runner.assertEqual(
      standaloneAnsi(2).rgb(255, 0, 0)('x'),
      '\u001b[32m\u001b[91mx\u001b[39m\u001b[39m',
      'ansi().rgb() at level 1: a basic color'
    );
    process.env.FORCE_COLOR = '3';
    runner.assertEqual(
      standaloneAnsi(2).rgb(255, 0, 0)('x'),
      '\u001b[32m\u001b[38;2;255;0;0mx\u001b[39m\u001b[39m',
      'ansi().rgb() at level 3 afterwards: truecolor'
    );

    // 256 colors: a pure color stays that color (it used to come out as a gray)
    process.env.FORCE_COLOR = '2';
    delete process.env.NO_COLOR;
    const code256 = (r, g, b) => standaloneRgb(r, g, b)('x').slice(7, -7);
    runner.assertEqual(code256(255, 0, 0), '196', 'rgb() at 256 colors: red');
    runner.assertEqual(code256(0, 255, 0), '46', 'rgb() at 256 colors: green');
    runner.assertEqual(code256(0, 0, 255), '21', 'rgb() at 256 colors: blue');
    runner.assertEqual(code256(255, 255, 0), '226', 'rgb() at 256 colors: yellow');
    runner.assertEqual(code256(255, 128, 0), '214', 'rgb() at 256 colors: orange');
    runner.assertEqual(code256(0, 0, 0), '16', 'rgb() at 256 colors: black');
    runner.assertEqual(code256(255, 255, 255), '231', 'rgb() at 256 colors: white');
    runner.assertEqual(code256(128, 128, 128), '244', 'rgb() at 256 colors: gray');
    runner.assertEqual(code256(238, 238, 238), '255', 'rgb() at 256 colors: lightest gray');
    runner.assertEqual(
      standaloneHex('#ff0000')('x'),
      '\u001b[38;5;196mx\u001b[39m',
      'hex() at 256 colors: red'
    );

    for (const key of ['FORCE_COLOR', 'NO_COLOR']) {
      if (restore[key] === undefined) delete process.env[key];
      else process.env[key] = restore[key];
    }
  }
}

class WriterTests {
  static async run(runner) {
    console.log('\n📝 Testing createWriter():');

    const chunks = [];
    const out = createWriter({ write: chunk => chunks.push(chunk) }, { size: 20 });

    out.line(aurora.red('a'));
    out.write('b');
    runner.assertEqual(chunks.length, 0, 'nothing reaches the stream while text is collected');
    out.flush();
    runner.assertEqual(
      chunks.join('|'),
      `${aurora.red('a')}\nb`,
      'flush() writes everything in one piece, in order'
    );
    out.flush();
    runner.assertEqual(chunks.length, 1, 'flush() with nothing collected writes nothing');

    chunks.length = 0;
    out.write('0123456789');
    out.write('0123456789');
    runner.assertEqual(chunks.join('|'), '01234567890123456789', 'writes once `size` is reached');

    chunks.length = 0;
    out.line('first');
    out.line();
    out.line(42);
    await Promise.resolve();
    runner.assertEqual(
      chunks.join('|'),
      'first\n\n42\n',
      'collected lines are written when the synchronous code ends'
    );
    out.line('next');
    await Promise.resolve();
    runner.assertEqual(chunks.join('|'), 'first\n\n42\n|next\n', 'and again for the next batch');

    // Many writers: one shared 'exit' listener (Node warns about a leak from the eleventh on)
    const listeners = process.listenerCount('exit');
    for (let i = 0; i < 15; i++) createWriter({ write() {} }).line('x');
    runner.assertEqual(process.listenerCount('exit'), listeners, 'writers share one exit listener');

    // A stream that fails does not end the program from inside a write (like console.log) ...
    const nextTurn = () => new Promise(resolve => setImmediate(resolve));
    const failing = message =>
      new Writable({
        write(chunk, encoding, done) {
          done(new Error(message));
        },
      });
    const broken = failing('the reader went away');
    const toBroken = createWriter(broken);
    toBroken.line('lost');
    toBroken.flush();
    await nextTurn();
    runner.assertEqual(broken.destroyed, true, 'a failed write does not end the program');
    toBroken.line('lost too');
    toBroken.flush();
    await nextTurn();
    runner.assertEqual(broken.destroyed, true, 'nor does a write after the stream has failed');

    // ... and a program that listens for the errors of its stream still gets them
    let seen;
    const watched = failing('disk full');
    watched.on('error', error => {
      seen = error.message;
    });
    const toWatched = createWriter(watched);
    toWatched.line('x');
    toWatched.flush();
    await nextTurn();
    runner.assertEqual(seen, 'disk full', 'stream errors reach a listener of the program');
  }
}

class CompileTests {
  static run(runner) {
    console.log('\n⚡ Testing compile():');

    const c = createAurora({ level: 3 });
    const line = (time, msg, ms) =>
      `${c.gray(time)} ${c.cyan('INFO')} ${c.green(msg)} ${c.yellow(c.bold(ms))}`;
    const fast = compile(line);

    runner.assertEqual(fast !== line, true, 'compile() pre-builds a function that places its args');
    runner.assertEqual(c.compile, compile, 'compile is also available on the instance');
    runner.assertEqual(
      fast('12:00:01', 'request served', '5ms'),
      line('12:00:01', 'request served', '5ms'),
      'compiled line equals the normal call (plain strings)'
    );
    runner.assertEqual(fast('t', 7, 12.5), line('t', 7, 12.5), 'compiled line accepts numbers');
    runner.assertEqual(fast('', 'm', 'x'), line('', 'm', 'x'), 'empty argument keeps no codes');
    runner.assertEqual(
      fast('t', c.red('nested'), 'x'),
      line('t', c.red('nested'), 'x'),
      'styled argument still re-opens the outer color'
    );
    runner.assertEqual(
      fast('t', '\x1b[39mraw-close', 'x'),
      line('t', '\x1b[39mraw-close', 'x'),
      'argument with a raw close code equals the normal call'
    );
    runner.assertEqual(fast('t', null, undefined), line('t', null, undefined), 'null/undefined');

    const swapped = (x, y) => `${c.red(y)}|${c.blue.bold(x)}|${c.bold.dim(y)}`;
    runner.assertEqual(
      compile(swapped)('1', '2'),
      swapped('1', '2'),
      'arguments may be reordered and repeated'
    );

    const five = (p, q, r, s, t) => c.red(`${p}-${c.green(q)}-${r}-${s}-${t}`);
    runner.assertEqual(
      compile(five)('1', '2', '3', '4', '5'),
      five('1', '2', '3', '4', '5'),
      'five arguments (generic path)'
    );

    const padded = x => c.red(x.padEnd(6));
    runner.assertEqual(compile(padded), padded, 'a function that transforms its argument is kept');
    // Transformations that leave the first two placeholders as they are
    const TRANSFORMS = {
      trims: x => c.red(x.trim()),
      'trims the end': x => `${c.red(x.trimEnd())} `,
      'pads to a short width': x => c.red(x.padEnd(4)),
      'pads at the start': x => c.red(x.padStart(2)),
      'cuts long text': x => c.red(x.length > 20 ? `${x.slice(0, 20)}...` : x),
      slices: x => c.red(x.slice(0, 200)),
      lowercases: x => c.red(x.toLowerCase()),
      uppercases: x => c.red(x.toUpperCase()),
      capitalizes: x => c.red(x[0].toUpperCase() + x.slice(1)),
      'collapses white space': x => c.red(x.replace(/\s+/g, ' ')),
      'takes the first line': x => c.red(x.split('\n')[0]),
      'escapes HTML': x => c.red(x.replace(/&/g, '&amp;').replace(/</g, '&lt;')),
      'uses its argument as a replace() pattern': x => c.red('[{}]'.replace('{}', x)),
    };
    for (const [what, transform] of Object.entries(TRANSFORMS)) {
      runner.assertEqual(compile(transform), transform, `a function that ${what} is kept`);
    }
    const both = (x, y) => `${c.red(x)} ${c.bold(y.trim())}`;
    runner.assertEqual(compile(both), both, 'a transformation of the second argument is found');
    for (const args of [
      ['  T  ', 'Mixed Case', 'x'.repeat(5000)],
      ['a', 'b\nc', '<&>$&'],
    ]) {
      runner.assertEqual(fast(...args), line(...args), `compiled line: ${args[1]} is placed as is`);
    }
    const unused = (x, _y) => c.red(x);
    runner.assertEqual(compile(unused), unused, 'a function that drops an argument is kept');
    const derived = x => `${c.red(x)} ${x * 2}`;
    runner.assertEqual(compile(derived)(4), derived(4), 'derived numbers go through the function');
    runner.assertEqual(compile(derived)('q'), derived('q'), 'derived: strings stay exact');
    const rest = (...xs) => c.red(xs.join(' '));
    runner.assertEqual(compile(rest), rest, 'unknown arity is kept as is');
    runner.assertEqual(compile(rest, 2)('a', 'b'), rest('a', 'b'), 'explicit arity');

    for (const notAFunction of [null, undefined, 'text']) {
      let message = 'no error';
      try {
        compile(notAFunction);
      } catch (error) {
        message = `${error.name}: ${error.message}`;
      }
      runner.assertEqual(
        message,
        'TypeError: compile() expects a function',
        `compile(${notAFunction}) says what it expects`
      );
    }

    const off = createAurora(false);
    const offLine = (x, y) => `${off.red(x)} ${off.bold(y)}`;
    runner.assertEqual(off.compile(offLine)('a', 'b'), 'a b', 'works with colors disabled');
  }
}

// ============================================================================
// MAIN TEST EXECUTION
// ============================================================================

async function runAllTests() {
  console.log(TEST_CONFIG.title);
  console.log(TEST_CONFIG.separator);
  console.log('Starting comprehensive test suite...\n');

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
  StreamInstanceTests.run(runner);
  ColorDetectionTests.run(runner);
  DynamicColorLevelTests.run(runner);
  TypeDeclarationTests.run(runner);
  CompileTests.run(runner);
  StandaloneHelperTests.run(runner);
  await WriterTests.run(runner);

  return runner.printSummary();
}

// Run tests if this file is executed directly; a failed test fails the run
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!(await runAllTests())) process.exitCode = 1;
}

export { runAllTests, TestRunner };
