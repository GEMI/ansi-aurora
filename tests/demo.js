import { createAnsiAuroraLazy } from '../index.js';

// const eager = createAnsiAurora(true);
const aurora = createAnsiAuroraLazy(true);

console.log('=== ansi-aurora Demo ===');
console.log(
  'This demo showcases the features of ansi-aurora, a high-performance ANSI color and style library.\n'
);

// === Environment Check ===
console.log('Environment Check:');
console.log(`- Color support: ${aurora.isColorSupported ? 'Enabled' : 'Disabled'}`);
console.log(
  '- If colors/styles don\'t display, your terminal may not support ANSI codes or colors are disabled (e.g., NO_COLOR env variable set).'
);
console.log('- Try running in a modern terminal (e.g., Windows Terminal, iTerm2, or VS Code).');
console.log('- To force colors, set FORCE_COLOR=1 or pass --color as a command-line argument.');
console.log('- To disable colors, set NO_COLOR=1 or pass --no-color.\n');

// === Basic Colors ===
console.log('Basic Colors:');
console.log('  Demonstrates standard foreground colors.');
console.log(
  `  ${aurora.red('red')} ${aurora.green('green')} ${aurora.blue('blue')} ` +
    `${aurora.yellow('yellow')} ${aurora.magenta('magenta')} ${aurora.cyan('cyan')} ` +
    `${aurora.white('white')} ${aurora.black('black')}`
);
console.log('Bright Colors:');
console.log(
  `  ${aurora.brightRed('brightRed')} ${aurora.brightGreen('brightGreen')} ${aurora.brightBlue('brightBlue')} ` +
    `${aurora.brightYellow('brightYellow')} ${aurora.brightMagenta('brightMagenta')} ${aurora.brightCyan('brightCyan')} ` +
    `${aurora.brightWhite('brightWhite')} ${aurora.brightBlack('brightBlack')}`
);

// === Styles ===
console.log('\nStyles:');
console.log('  Demonstrates text modifiers (bold, italic, etc.).');
console.log(
  `  ${aurora.bold('bold')} ${aurora.dim('dim')} ${aurora.italic('italic')} ` +
    `${aurora.underline('underline')} ${aurora.blink('blink')} ${aurora.reverse('reverse')} ` +
    `${aurora.hidden('hidden')} ${aurora.strikethrough('strikethrough')}`
);

// === Background Colors ===
console.log('\nBackground Colors:');
console.log('  Demonstrates standard and bright background colors.');
console.log(
  `  ${aurora.bgRed('red bg')} ${aurora.bgGreen('green bg')} ${aurora.bgBlue('blue bg')} ` +
    `${aurora.bgYellow('yellow bg')} ${aurora.bgMagenta('magenta bg')} ${aurora.bgCyan('cyan bg')} ` +
    `${aurora.bgWhite('white bg')} ${aurora.bgBlack('black bg')}`
);
console.log(
  `  ${aurora.bgBrightRed('brightRed bg')} ${aurora.bgBrightGreen('brightGreen bg')} ` +
    `${aurora.bgBrightYellow('brightYellow bg')} ${aurora.bgBrightMagenta('brightMagenta bg')} ${aurora.bgBrightCyan('brightCyan bg')} ` +
    `${aurora.bgBrightWhite('brightWhite bg')} ${aurora.bgBrightBlack('brightBlack bg')}`
);

// === Chaining and Nesting ===
console.log('\nChaining and Nesting:');
console.log('  Demonstrates combining styles and colors, including nested formatting.');
console.log(
  `  ${aurora.red(aurora.bold('bold red'))} ${aurora.cyan(aurora.underline('underlined cyan'))} ` +
    `${aurora.bgGreen(aurora.white('white on green'))}`
);
console.log(
  `  Nested: ${aurora.yellow(
    `foo ${aurora.red('red')} bar ${aurora.cyan(aurora.bold('bold cyan'))} baz`
  )}`
);

// TODO: this is not working properly, there is no RED or Cyan in the output
console.log(
  `  Deep nesting: ${aurora.red(
    aurora.bold(aurora.cyan(aurora.yellow(aurora.underline('underlined yellow in bold'))))
  )}`
);

console.log(
  '  Allows to replace one word with a different color. ',
  aurora.red(`Error: ${aurora.yellow('Warning')} continues in red`)
);

// === Complex String with Interpolation ===
console.log('\nComplex String with Interpolation:');
console.log('  Tests string interpolation and long nested strings.');
console.log(
  aurora.yellow(
    `This is a complex string with ${aurora.red('red')} text, ` +
      `${aurora.cyan('cyan')} highlights, and ` +
      // TODO: white text on green background is not working properly
      `${aurora.bgGreen(aurora.white('white text on green'))} background. ` +
      `It includes numbers: ${aurora.blue(1234567890)}, ` +
      `symbols: ${aurora.green('!@#$%^&*()')}, ` +
      'and multi-line content:\n' +
      `${aurora.bold(
        `Line 1: ${aurora.cyan('nested cyan')}\n` +
          `Line 2: ${aurora.red.underline('underlined red')}`
      )}`
  )
);

// === Edge Cases ===
console.log('\nEdge Cases:');
console.log('  Tests empty strings, non-strings, and special cases.');
console.log(`  Empty string: "${aurora.red('')}" (should be empty)`);
console.log(`  Non-string input: ${aurora.blue(42)} (converts to string)`);
console.log(`  Null input: ${aurora.green(null)} (converts to empty string)`);
console.log(`  Undefined input: ${aurora.yellow(undefined)} (converts to empty string)`);
console.log(`  ${aurora.gray('12:00:03')} ${aurora.bold.bgMagenta.white('PUT')} /api/user ${aurora.bgGreen.black('201')} ${aurora.strikethrough.red('7ms')}`);
console.log(`  ${aurora.gray('12:00:08')} ${aurora.bold.inverse.bgBlue.white('TRACE')} /api/debug ${aurora.magentaBright('418')} ${aurora.italic.cyan('42ms')}`);


const lines = [
  `${aurora.gray('12:00:00')} ${aurora.bold.magenta('GET')} /health ${aurora.green('200')} ${aurora.gray('3ms')}`,
  `${aurora.gray('12:00:01')} ${aurora.underline.blue('POST')} /api/login ${aurora.bgYellow.black('302')} ${aurora.dim('15ms')}`,
  `${aurora.gray('12:00:02')} ${aurora.inverse.cyan('GET')} /api/data ${aurora.bgRed.white('500')} ${aurora.italic.gray('21ms')}`,
  `${aurora.gray('12:00:03')} ${aurora.bold.bgMagenta.white('PUT')} /api/user ${aurora.bgGreen.black('201')} ${aurora.strikethrough.red('7ms')}`,
  `${aurora.gray('12:00:04')} ${aurora.yellowBright('DELETE')} /api/item ${aurora.bold.redBright('404')} ${aurora.bgBlue.white('12ms')}`,
  `${aurora.gray('12:00:05')} ${aurora.bgCyan.black('PATCH')} /api/settings ${aurora.greenBright('204')} ${aurora.hidden('0ms')}`,
  `${aurora.gray('12:00:06')} ${aurora.bold.underline.redBright('HEAD')} /api/status ${aurora.bgWhite.black('301')} ${aurora.dim.blue('5ms')}`,
  `${aurora.gray('12:00:07')} ${aurora.bgGray.white('OPTIONS')} /api/help ${aurora.yellowBright('200')} ${aurora.bold.green('2ms')}`,
  `${aurora.gray('12:00:08')} ${aurora.bold.inverse.bgBlue.white('TRACE')} /api/debug ${aurora.magentaBright('418')} ${aurora.italic.cyan('42ms')}`,
];
console.log(lines.join('\n'));

// === End of Demo ===
console.log('\n=== End of Demo ===');
console.log('If colors/styles displayed correctly, ansi-aurora is working in your environment!');
console.log(
  'For issues, check your terminal\'s ANSI support or environment variables (NO_COLOR, FORCE_COLOR).'
);
