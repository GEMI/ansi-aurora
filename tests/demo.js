import { auroraStdout as aurora } from '../index.js';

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
  `  ${aurora.bgBrightRed('brightRed bg')} ${aurora.bgBrightGreen('brightGreen bg')} ${aurora.bgBrightCyan('brightCyan bg')}`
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
      `${aurora.bgGreen.white('white text on green')} background. ` +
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
console.log(`  Underline bold red string: ${aurora.bold(aurora.underline(aurora.red('ERROR')))}`);

// === Log Examples ===
console.log('\nLog Examples:');
console.log('  Demonstrates various log formatting styles.');
const lines = [
  `${aurora.gray('12:00:00')} ${aurora.bold.magenta('GET')} /health ${aurora.green('200')} ${aurora.gray('3ms')}`,
  `${aurora.gray('12:00:01')} ${aurora.underline.blue('POST')} /api/login ${aurora.bgYellow.black('302')} ${aurora.dim('15ms')}`,
  `${aurora.gray('12:00:02')} ${aurora.inverse.cyan('GET')} /api/data ${aurora.bgRed.white('500')} ${aurora.italic.gray('21ms')}`,
  `${aurora.gray('12:00:03')} ${aurora.bold.bgMagenta.white('PUT')} /api/user ${aurora.bgGreen.black('201')} ${aurora.strikethrough.red('7ms')}`,
  `${aurora.gray('12:00:04')} ${aurora.yellowBright('DELETE')} /api/item ${aurora.bold.redBright('404')} ${aurora.bgBlue.white('12ms')}`,
];
console.log(lines.join('\n'));

// === Advanced Examples ===
console.log('\nAdvanced Examples:');
console.log('  Testing both chaining and nesting approaches for complex combinations.');

// 1. Complex multi-style chaining
console.log('  1a. Multi-style (chaining): ' + aurora.underline.bgRed.green('underlined green text on red background'));
console.log('  1b. Multi-style (nesting):  ' + aurora.underline(aurora.bgRed(aurora.green('underlined green text on red background'))));

// 2. All styles combined on one text
console.log('  2a. Style overload (chaining): ' + aurora.bold.italic.underline.strikethrough.blink.dim.reverse('everything at once'));
console.log('  2b. Style overload (nesting):  ' + aurora.bold(aurora.italic(aurora.underline(aurora.strikethrough(aurora.blink(aurora.dim(aurora.reverse('everything at once'))))))));

// 3. Nested background with contrasting foreground
console.log('  3a. High contrast (chaining): ' + aurora.bgBrightYellow.black.bold('BLACK ON BRIGHT YELLOW') + ' ' + aurora.bgBlack.brightWhite.italic('white on black'));
console.log('  3b. High contrast (nesting):  ' + aurora.bgBrightYellow(aurora.black(aurora.bold('BLACK ON BRIGHT YELLOW'))) + ' ' + aurora.bgBlack(aurora.green(aurora.italic('white on black'))));

// 4. Rainbow effect with different backgrounds
console.log('  4a. Rainbow (chaining): ' + aurora.bgRed.white('R') + aurora.bgYellow.black('A') + aurora.bgGreen.white('I') + aurora.bgCyan.black('N') + aurora.bgBlue.white('B') + aurora.bgMagenta.white('O') + aurora.bgBrightRed.black('W'));
console.log('  4b. Rainbow (nesting):  ' + aurora.bgRed(aurora.white('R')) + aurora.bgYellow(aurora.black('A')) + aurora.bgGreen(aurora.white('I')) + aurora.bgCyan(aurora.black('N')) + aurora.bgBlue(aurora.white('B')) + aurora.bgMagenta(aurora.white('O')) + aurora.bgBrightRed(aurora.black('W')));

// 5. Deeply nested with alternating styles
console.log('  5a. Deep nesting (chaining): ' + aurora.red.bold('RED ' + aurora.blue.italic('BLUE ' + aurora.green.underline('GREEN ' + aurora.yellow.strikethrough('YELLOW') + ' back to GREEN') + ' back to BLUE') + ' back to RED'));
console.log('  5b. Deep nesting (nesting):  ' + aurora.red(aurora.bold('RED ' + aurora.blue(aurora.italic('BLUE ' + aurora.green(aurora.underline('GREEN ' + aurora.yellow(aurora.strikethrough('YELLOW')) + ' back to GREEN')) + ' back to BLUE')) + ' back to RED')));

// 6. Mixed bright and normal colors with styles
console.log('  6a. Mixed palette (chaining): ' + aurora.brightRed.bgBlack.bold('BRIGHT') + ' ' + aurora.red.bgBrightBlack.dim('normal') + ' ' + aurora.brightGreen.bgRed.italic('contrast') + ' ' + aurora.green.bgBrightRed.underline('more'));
console.log('  6b. Mixed palette (nesting):  ' + aurora.brightRed(aurora.bgBlack(aurora.bold('BRIGHT'))) + ' ' + aurora.red(aurora.bgBrightBlack(aurora.dim('normal'))) + ' ' + aurora.brightGreen(aurora.bgRed(aurora.italic('contrast'))) + ' ' + aurora.green(aurora.bgBrightRed(aurora.underline('more'))));

// 7. Invisible/hidden text reveal
console.log('  7a. Hidden reveal (chaining): This text contains ' + aurora.hidden('SECRET') + ' hidden content and ' + aurora.bgBlack.black('invisible') + ' text.');
console.log('  7b. Hidden reveal (nesting):  This text contains ' + aurora.hidden('SECRET') + ' hidden content and ' + aurora.bgBlack(aurora.black('invisible')) + ' text.');

// 8. Blinking emergency alert style
console.log('  8a. Alert style (chaining): ' + aurora.blink.bold.bgRed.brightWhite('⚠️  CRITICAL ALERT  ⚠️') + ' ' + aurora.reverse.red.bold('IMMEDIATE ACTION REQUIRED'));
console.log('  8b. Alert style (nesting):  ' + aurora.blink(aurora.bold(aurora.bgRed(aurora.brightWhite('⚠️  CRITICAL ALERT  ⚠️')))) + ' ' + aurora.reverse(aurora.red(aurora.bold('IMMEDIATE ACTION REQUIRED'))));

// 9. Code syntax highlighting simulation
console.log('  9a. Syntax highlight (chaining): ' + aurora.blue('function') + ' ' + aurora.yellow('calculateTotal') + aurora.white('(') + aurora.green('items') + aurora.white(') {') + ' ' + aurora.gray('// calculate sum') + ' ' + aurora.white('}'));
console.log('  9b. Syntax highlight (nesting):  ' + aurora.blue('function') + ' ' + aurora.yellow('calculateTotal') + aurora.white('(') + aurora.green('items') + aurora.white(') {') + ' ' + aurora.gray('// calculate sum') + ' ' + aurora.white('}'));

// 10. Complex table-like formatting with mixed styles
console.log('  10a. Table format (chaining):');
console.log('       ' + aurora.bgBlue.white.bold(' STATUS ') + ' ' + aurora.bgGreen.black.bold(' SUCCESS ') + ' ' + aurora.bgRed.white.bold(' ERROR '));
console.log('       ' + aurora.blue.underline('pending') + '  ' + aurora.green.italic('completed') + ' ' + aurora.red.strikethrough('failed'));
console.log('       ' + aurora.dim.gray('12:34:56') + ' ' + aurora.brightCyan.bold('INFO') + '     ' + aurora.brightRed.blink('WARN'));
console.log('  10b. Table format (nesting):');
console.log('       ' + aurora.bgBlue(aurora.white(aurora.bold(' STATUS '))) + ' ' + aurora.bgGreen(aurora.black(aurora.bold(' SUCCESS '))) + ' ' + aurora.bgRed(aurora.white(aurora.bold(' ERROR '))));
console.log('       ' + aurora.blue(aurora.underline('pending')) + '  ' + aurora.green(aurora.italic('completed')) + ' ' + aurora.red(aurora.strikethrough('failed')));
console.log('       ' + aurora.dim(aurora.gray('12:34:56')) + ' ' + aurora.brightCyan(aurora.bold('INFO')) + '     ' + aurora.brightRed(aurora.blink('WARN')));

// === End of Demo ===
console.log('\n=== End of Demo ===');
console.log('If colors/styles displayed correctly, ansi-aurora is working in your environment!');

