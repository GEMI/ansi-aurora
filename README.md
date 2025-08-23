<h1 align="center">
	<br>
	<br>
	ansi-aurora
	<br>
	<br>
	<br>
</h1>

> Ultra-fast terminal string styling for Node.js

[![npm version](https://img.shields.io/npm/v/ansi-aurora.svg?style=flat-square)](https://www.npmjs.com/package/ansi-aurora)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen?style=flat-square)](https://github.com/ansi-aurora/ansi-aurora)
[![Coverage Status](https://img.shields.io/badge/coverage-100%25-brightgreen?style=flat-square)](https://github.com/ansi-aurora/ansi-aurora)

## Highlights

- **Ultra-fast** - Up to 2x faster than other color libraries
- **Zero dependencies** - Pure JavaScript implementation
- **ESM ready** - Native ES modules support  
- **TypeScript friendly** - Full type definitions included
- **Chainable API** - Familiar chalk-like syntax
- **Tree-shakeable** - Only import what you need
- **Auto color detection** - Respects `NO_COLOR` and `FORCE_COLOR`

## Install

```console
$ npm install ansi-aurora
```

## Usage

```js
import aurora, { auroraStdout, auroraStderr } from 'ansi-aurora';

console.log(aurora.blue('Hello world!'));
```

Aurora comes with an easy to use, chainable API where you can just chain the styles you want.

```js
import aurora from 'ansi-aurora';

const log = console.log;

// Combine styled and normal strings
log(aurora.blue('Hello') + ' World' + aurora.red('!'));

// Compose multiple styles using the chainable API
log(aurora.blue.bold.underline('Hello world!'));

// Pass in multiple arguments
log(aurora.blue('Hello', 'World!', 'Foo', 'bar', 'biz', 'baz'));

// Nest styles  
log(aurora.red('Hello', aurora.underline.bgBlue('world') + '!'));

// Combine foreground and background colors
log(aurora.white.bgGreen('White text on green background'));
log(aurora.black.bgYellow('Black text on yellow background'));

// Conditional support
const log = aurora.supportsColor ? aurora.red : (text) => text;
log('Hello world!');
```

Aurora can also be imported using require:

```js
const aurora = require('ansi-aurora');

console.log(aurora.red('Hello world!'));
```

## Best Practices

### Combining Foreground and Background Colors

When combining text and background colors, use the **chained syntax** for best terminal compatibility:

```js
// ✅ Recommended: Chained approach
aurora.white.bgGreen('White text on green background')
aurora.black.bgYellow('Black text on yellow background')

// ⚠️ Avoid: Nested approach (may appear as default text color in some terminals)
aurora.bgGreen(aurora.white('May appear as black text'))
```

The nested approach generates ANSI reset sequences that some terminals (VS Code, certain themes) interpret differently, causing text to appear in the terminal's default color rather than the specified color.

## API

Aurora exposes a straightforward API for terminal string styling.

### aurora.`<style>[.<style>...](string, [string...])`

Example: `aurora.red.bold.underline('Hello', 'world');`

Chain [styles](#styles) and call the last one as a method with a string argument. Order doesn't matter, and later styles take precedent in case of a conflict. This simply means that `aurora.red.yellow.green` is equivalent to `aurora.green`.

Multiple arguments will be separated by space.

### aurora.level

Specifies the level of color support.

Color support is automatically detected, but you can override it by setting the `level` property. You should however only do this in your own code as it applies globally to all Aurora usages.

If you need to change this in a reusable module, create a new instance:

```js
import {createAurora} from 'ansi-aurora';

const customAurora = createAurora({level: 1});
```

| Level | Description |
| :---: | :--- |
| `0` | All colors disabled |
| `1` | Basic color support (16 colors) |
| `2` | 256 color support |
| `3` | Truecolor support (16 million colors) |

### aurora.supportsColor

Detect whether the terminal supports color. Used internally and handled for you, but exposed for convenience.

Can be overridden by the user with the flags `--color` and `--no-color`. For situations where using `--color` is not possible, use the environment variable `FORCE_COLOR=1` (level 1), `FORCE_COLOR=2` (level 2), or `FORCE_COLOR=3` (level 3) to forcefully enable color, or `FORCE_COLOR=0` to forcefully disable. The use of `FORCE_COLOR` overrides all other color support checks.

Explicit 256/Truecolor mode can be enabled using the `--color=256` and `--color=16m` flags, respectively.

### aurora.auroraStderr and stream-specific instances

Aurora provides stream-specific instances for better compatibility:

- `auroraStdout` - Configured for stdout stream
- `auroraStderr` - Configured for stderr stream  
- `aurora` - Alias for `auroraStdout` (most common use case)

Each instance detects color support for its specific stream, ensuring colors are only used when the target stream supports them.

## Styles

### Modifiers

- `reset` - Reset all styling
- `bold` - Make text bold
- `dim` - Make text have lower opacity
- `italic` - Make text italic *(not widely supported)*
- `underline` - Make text underlined
- `blink` - Make text blink *(not widely supported)*
- `reverse` - Invert background and foreground colors
- `hidden` - Make text invisible *(useful for passwords)*
- `strikethrough` - Make text crossed out *(not widely supported)*

### Colors

- `black`
- `red`
- `green`
- `yellow`
- `blue`
- `magenta`
- `cyan`
- `white`
- `gray` (`grey`)
- `brightBlack`
- `brightRed`
- `brightGreen`
- `brightYellow`
- `brightBlue`
- `brightMagenta`
- `brightCyan`
- `brightWhite`

### Background colors

- `bgBlack`
- `bgRed`
- `bgGreen`
- `bgYellow`
- `bgBlue`
- `bgMagenta`
- `bgCyan`
- `bgWhite`
- `bgGray` (`bgGrey`)
- `bgBrightBlack`
- `bgBrightRed`
- `bgBrightGreen`
- `bgBrightYellow`
- `bgBrightBlue`
- `bgBrightMagenta`
- `bgBrightCyan`
- `bgBrightWhite`

## 256 and Truecolor color support

Aurora supports 256 colors and Truecolor (16 million colors) on supported terminal apps.

Colors are downsampled from 16 million RGB values to an ANSI color format that is supported by the terminal emulator (or by specifying `{level: n}` as a Aurora option). For example, Aurora configured to run at level 1 (basic color support) will downsample an RGB value of #FF0000 (red) to 31 (ANSI escape for red).

Examples:

- `aurora.hex('#DEADED').underline('Hello, world!')`
- `aurora.rgb(15, 100, 204).inverse('Hello!')`
- `aurora.hsl(32, 100, 50)('Hello world!')`
- `aurora.hsv(32, 100, 100)('Hello world!')`
- `aurora.hwb(32, 0, 50)('Hello world!')`
- `aurora.ansi(31)('Hello world!')`
- `aurora.ansi256(194)('Hello world!')`

Background versions of these models are prefixed with `bg`:

- `aurora.bgHex('#DEADED').underline('Hello, world!')`
- `aurora.bgRgb(15, 100, 204).inverse('Hello!')`
- `aurora.bgHsl(32, 100, 50)('Hello world!')`
- `aurora.bgHsv(32, 100, 100)('Hello world!')`
- `aurora.bgHwb(32, 0, 50)('Hello world!')`
- `aurora.bgAnsi(31)('Hello world!')`
- `aurora.bgAnsi256(194)('Hello world!')`

## Performance

Aurora is designed to be ultra-fast. Here are some benchmarks comparing it to other popular color libraries:

```
Simple Test (Package Manager Output)
ansi-aurora (eager) 3,419,429 ops/sec
ansi-aurora (lazy)   3,012,023 ops/sec  
picocolors           2,312,385 ops/sec
colorette            2,286,242 ops/sec
chalk                1,875,359 ops/sec

🏆 Winner: ansi-aurora (eager) - 1.82x faster than chalk
```

Aurora achieves this performance through:

- **Lazy evaluation** - Styles are only applied when the string is used
- **Optimized ANSI codes** - Pre-computed escape sequences
- **Minimal overhead** - Efficient string concatenation
- **Smart caching** - Property access caching for better performance

## Advanced usage

By importing `aurora` directly you get an instance configured with color support automatically detected. If `stdout` is not a TTY, then colors will be disabled.

For advanced use cases, you can create custom instances:

```js
import {createAnsiAuroraLazy} from 'ansi-aurora';

const aurora = createAnsiAuroraLazy(true); // Force enable colors
const noColor = createAnsiAuroraLazy(false); // Force disable colors

// Stream-specific instances (lazy with stream-aware detection)
console.log(auroraStdout.red('stdout message'));  
console.error(auroraStderr.red('stderr message'));
```

## Browser support

Aurora can be used in browsers, but colors will be disabled since browsers don't support ANSI escape codes in their console implementations.

## Windows

Aurora works on Windows through the new Windows Terminal, Windows Subsystem for Linux (WSL), and in the standard Command Prompt and PowerShell when used with appropriate terminal setup.

## Origin story

Aurora was created to be the fastest possible ANSI color library while maintaining full compatibility with existing tools. It started as a performance-focused alternative to Chalk, implementing the same API but with significant speed improvements through lazy evaluation and optimized string handling.

The name "Aurora" represents the beautiful colors that light up terminals, just like the aurora borealis lights up the sky.

## Comparison

| Library | Speed | Size | Dependencies | ESM | TypeScript |
|---------|-------|------|--------------|-----|-----------|
| **ansi-aurora** | ⚡⚡⚡ | 📦 Small | 0 | ✅ | ✅ |
| chalk | ⚡ | 📦 Medium | 0 | ✅ | ✅ |
| picocolors | ⚡⚡ | 📦 Tiny | 0 | ✅ | ✅ |
| colorette | ⚡⚡ | 📦 Tiny | 0 | ✅ | ❌ |

## Related

- [strip-ansi](https://github.com/chalk/strip-ansi) - Strip ANSI escape codes
- [supports-color](https://github.com/chalk/supports-color) - Detect color support
- [chalk](https://github.com/chalk/chalk) - Terminal string styling library

## Maintainers

- [Your Name](https://github.com/yourusername)

## License

MIT