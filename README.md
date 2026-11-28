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

- **Fast** - The fastest chainable color library: 1.46x faster than chalk, on par with picocolors ([benchmarks](#performance))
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

### Prefer chains over nested calls

`aurora.red(aurora.bold(text))` builds the bold string first, then red has to search and wrap it again. `aurora.red.bold(text)` returns the same string from a single call and is about twice as fast.

The package ships an ESLint rule that finds nested calls and rewrites them (`eslint --fix`) wherever the output is guaranteed to stay exactly the same:

```js
// eslint.config.js
import auroraPlugin from 'ansi-aurora/eslint-plugin.js';

export default [
  {
    plugins: { aurora: auroraPlugin },
    rules: { 'aurora/prefer-chain': 'warn' },
  },
];
```

```js
aurora.red(aurora.bold(text));            // -> aurora.red.bold(text)
aurora.gray(aurora.bold(aurora.dim(x)));  // -> aurora.gray.bold(aurora.dim(x))
```

The rule knows the instances imported from `ansi-aurora` and those created with `createAnsiAuroraLazy()`; pass other variable names with `{ instances: ['colors'] }`.

## API

Aurora exposes a straightforward API for terminal string styling.

### aurora.`<style>[.<style>...](string, [string...])`

Example: `aurora.red.bold.underline('Hello', 'world');`

Chain [styles](#styles) and call the last one as a method with a string argument. Order doesn't matter, and later styles take precedent in case of a conflict. This simply means that `aurora.red.yellow.green` is equivalent to `aurora.green`.

Multiple arguments will be separated by space.

### aurora.level

The level of color support of this instance (read-only).

Color support is detected once, when an instance is created. Changing `NO_COLOR` or `FORCE_COLOR` afterwards does not affect existing instances (the same as chalk), including `hex()`, `rgb()` and the other dynamic colors.

To use a different level, create a new instance:

```js
import { createAnsiAuroraLazy } from 'ansi-aurora';

const customAurora = createAnsiAuroraLazy({ level: 1 });
```

| Level | Description |
| :---: | :--- |
| `0` | All colors disabled |
| `1` | Basic color support (16 colors) |
| `2` | 256 color support |
| `3` | Truecolor support (16 million colors) |

### aurora.compile(fn)

Pre-builds a line you print many times. `compile` runs `fn` once with placeholder arguments and returns a function that only joins the pre-built pieces with its arguments, so the color calls inside `fn` are not repeated on every call. The output is exactly what `fn` returns.

```js
import aurora from 'ansi-aurora';

const logLine = aurora.compile(
  (time, message, duration) =>
    `${aurora.gray(time)} ${aurora.cyan('INFO')} ${aurora.green(message)} ${aurora.yellow.bold(duration)}`
);

console.log(logLine('12:00:01', 'request served', '5ms'));
```

- `fn` must only place its arguments (colors, templates, concatenation). If it measures or transforms them (`padEnd`, `toFixed`, ...), `compile` returns `fn` unchanged: format such values before passing them in.
- Arguments that are empty, already styled or not strings/numbers are handled by `fn` itself, so nesting stays correct.
- Do not branch on an argument's value inside `fn` (`level === 'ERROR' ? red(level) : green(level)`); pick the compiled line outside instead.
- Pass the number of arguments as the second parameter when `fn.length` does not tell (rest or default parameters).

### createWriter(stream?, options?)

Formatting a colored line takes a fraction of a microsecond; writing it to the stream takes several, because every write is a system call. When a program prints many lines, `createWriter` collects them and writes them in one piece:

```js
import aurora, { createWriter } from 'ansi-aurora';

const out = createWriter(process.stdout);

for (const file of files) {
  out.line(`${aurora.green('✔')} ${file}`);
}
```

- `out.write(text)` collects text, `out.line(text)` adds a line break, `out.flush()` writes what has been collected so far.
- Collected text is written on its own when the current synchronous code ends, when `options.size` characters (default 16384) have piled up, and when the process exits.
- Text written to the same stream directly (`console.log`, `process.stdout.write`) while lines are still collected comes out before them. Call `out.flush()` first when you mix the two.

Printing 200,000 colored lines to a file takes about 13x less time this way (`npm run bench:writer`).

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

Colors are downsampled from 16 million RGB values to an ANSI color format that is supported by the terminal emulator (or by specifying `{level: n}` as a Aurora option). For example, Aurora configured to run at level 1 (basic color support) will downsample an RGB value of #FF0000 (red) to 91 (ANSI escape for bright red).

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

ansi-aurora is the fastest library with a chainable API: **1.46x faster than chalk** across the 27 scenarios both can run. Against the minimal libraries without chaining (picocolors, colorette, yoctocolors) it is on par, within 4% on the scenarios they support, while also running the 17 they can't.

| Library | Chaining (`a.red.bold()`) | Scenarios it can run (of 30) | Time vs ansi-aurora¹ | Import |
| :--- | :---: | :---: | :---: | :---: |
| **ansi-aurora** | ✅ | 30 | **1.00** | 1.2 ms |
| picocolors | ❌ | 12 | 0.97 | 0.8 ms |
| colorette | ❌ | 12 | 1.02 | 0.7 ms |
| yoctocolors | ❌ | 13 | 1.04 | 1.0 ms |
| kleur | ❌² | 12 | 1.28 | 0.4 ms |
| chalk | ✅ | 27 | 1.46 | 3.5 ms |

¹ Geometric mean of the per-scenario time ratios over the scenarios both libraries can run; lower is faster.
² kleur chains with calls (`kleur.red().bold()`), not with properties.

Typical costs: `aurora.red(text)` takes 24 ns (picocolors 25 ns, chalk 36 ns), a three-style chain such as `aurora.bold.underline.red(text)` 18 ns (chalk 35 ns).

On top of that, for the places where a program spends its time:

- [`aurora.compile(fn)`](#auroracompilefn) pre-builds a line that is printed many times: the same log line takes 1.45x less time (it is the 31st scenario of the benchmark, left out of the table because only ansi-aurora has it).
- [`createWriter()`](#createwriterstream-options) writes many lines in one piece: printing 200,000 colored lines to a file takes 13x less time.
- The [`prefer-chain` ESLint rule](#prefer-chains-over-nested-calls) rewrites nested calls into chains where the output stays identical: 1.35x less time on the nesting scenarios of the benchmark.

Measured on Node 24 (Apple M2 Pro) with the benchmark harness in this repository: 31 scenarios (nesting, chaining, real-world log lines, diffs, stress tests), every library in its own fresh process and in random order, inputs the JIT cannot pre-compute, every result kept so that the string really has to be built, `FORCE_COLOR=3` for every library, output validated, 3 rounds. Import time is the median of 100 fresh processes.

Where the speed comes from:

- **One scan per call** - the close code is searched for directly, and nested styles are restored with a single substring loop
- **Chains are one call** - a chain's codes are put together once; text that is already styled is searched by every style of the chain but wrapped only once
- **Fast property access** - chained styles are resolved once and cached as plain properties, so V8 keeps every formatter in fast mode
- **One compiled function** - all formatters come from one closure factory, and the library is a single module, so it imports and warms up quickly
- **Little work at import** - every style comes from one table, and what a program may never use (the no-color set, dynamic colors, the standalone helpers, the plan for styled text in chains) is built on first use
- **Cached dynamic colors** - `hex()`, `rgb()` and friends return a cached formatter per color (an integer key for `rgb`/`hsl`), and the color level is fixed per instance instead of reading `process.env` on every call
- **Free when disabled** - with colors off, every style is one function that returns the plain string

Run the benchmarks yourself:

```console
$ npm run bench          # ansi-aurora vs other libraries
$ npm run bench:ab       # working tree vs the last commit
$ npm run bench:import   # import, first-call and first-chain cost
$ npm run bench:writer   # printing lines one by one vs createWriter()
$ npm run test:equiv     # output must match the last commit byte for byte
```

The package exports `dist/index.js`, a minified build of `index.js` (`npm run build`, also run on `npm install` and before publishing). It is a third of the size and imports about 9% faster; `npm run test:dist` checks that its output equals the source's, and `npm run bench:import -- --libs=aurora,dist` compares the two.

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

Aurora was created to be the fastest possible ANSI color library while maintaining full compatibility with existing tools. It started as a performance-focused alternative to Chalk, implementing the same API but with significant speed improvements through optimized string handling.

The name "Aurora" represents the beautiful colors that light up terminals, just like the aurora borealis lights up the sky.

## Comparison

| Library | Speed | Chaining | Size | Dependencies | ESM | TypeScript |
|---------|-------|----------|------|--------------|-----|-----------|
| **ansi-aurora** | ⚡⚡⚡ | ✅ | 📦 Small | 0 | ✅ | ✅ |
| chalk | ⚡⚡ | ✅ | 📦 Medium | 0 | ✅ | ✅ |
| picocolors | ⚡⚡⚡ | ❌ | 📦 Tiny | 0 | ✅ | ✅ |
| colorette | ⚡⚡⚡ | ❌ | 📦 Tiny | 0 | ✅ | ❌ |

## Related

- [strip-ansi](https://github.com/chalk/strip-ansi) - Strip ANSI escape codes
- [supports-color](https://github.com/chalk/supports-color) - Detect color support
- [chalk](https://github.com/chalk/chalk) - Terminal string styling library

## Maintainers

- [Your Name](https://github.com/yourusername)

## License

MIT