<h1 align="center">
	<br>
	<br>
	ansi-aurora
	<br>
	<br>
	<br>
</h1>

> Fast terminal string styling for Node.js, with a chainable API

## Highlights

- **Fast** - faster than every library it was measured against, chainable or not ([benchmarks](#performance))
- **Chainable** - `aurora.red.bold.underline('text')`, the syntax known from chalk
- **256 colors and truecolor** - `hex`, `rgb`, `hsl`, `hsv`, `hwb`, mapped down to what the terminal can show
- **Knows when to stay plain** - no colors in pipes and files; respects `NO_COLOR` and `FORCE_COLOR`
- **Zero dependencies**, one ES module, TypeScript definitions included
- **Extras for hot paths** - [`compile()`](#auroracompilefn) for lines printed many times, [`createWriter()`](#createwriterstream-options) for many lines, an [ESLint rule](#prefer-chains-over-nested-calls) that turns nested calls into chains

## Install

```console
$ npm install ansi-aurora
```

ansi-aurora is an ES module and needs Node.js 20 or later.

## Usage

```js
import aurora from 'ansi-aurora';

console.log(aurora.blue('Hello world!'));

// Styled and plain text side by side
console.log(aurora.blue('Hello') + ' World' + aurora.red('!'));

// Several styles at once: chain them
console.log(aurora.blue.bold.underline('Hello world!'));
console.log(aurora.white.bgGreen('White text on a green background'));

// Styles inside styles: the outer style continues after the inner one ends
console.log(aurora.red(`Hello ${aurora.underline.bgBlue('world')}!`));
```

A style takes **one** value and returns a string. A value that is not a string is converted with `String()`; an empty string stays empty. To style several values, put them into one string first (a template literal, as above).

From CommonJS, use `import()`. On Node.js 22.12 and later `require()` works too, and the instance is the `default` property:

```js
const { default: aurora } = require('ansi-aurora');
```

## Styles

### Modifiers

- `reset` - reset all styling
- `bold`
- `dim`
- `italic` _(not supported everywhere)_
- `underline`
- `blink` _(not supported everywhere)_
- `reverse` (also `inverse`) - swap foreground and background
- `hidden` - invisible text
- `strikethrough` _(not supported everywhere)_

### Colors

`black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `gray` (also `grey`), and the bright variants `brightBlack`, `brightRed`, `brightGreen`, `brightYellow`, `brightBlue`, `brightMagenta`, `brightCyan`, `brightWhite` (also written `redBright` and so on).

### Background colors

The same names with a `bg` prefix: `bgRed`, `bgGray` (also `bgGrey`), `bgBrightRed` (also `bgRedBright`), ...

### Chains

`aurora.red.bold.underline(text)` applies all three styles in one call. Where two styles of a chain set the same thing (two foreground colors, say), the last one is what you see: `aurora.red.yellow.green(text)` is green.

## 256 colors and truecolor

```js
aurora.hex('#DEADED')('Hello world!');
aurora.rgb(15, 100, 204)('Hello world!');
aurora.hsl(32, 100, 50)('Hello world!');
aurora.hsv(32, 100, 100)('Hello world!');
aurora.hwb(32, 0, 50)('Hello world!');
aurora.ansi256(194)('Hello world!'); // a color of the 256-color palette
aurora.ansi(9)('Hello world!'); // one of the 16 basic colors by index: 0-7 normal, 8-15 bright
```

Each of them has a background variant: `bgHex`, `bgRgb`, `bgHsl`, `bgHsv`, `bgHwb`, `bgAnsi256`, `bgAnsi`.

A color is written in what the instance's [level](#color-support) can show: as it is at level 3, as the closest color of the 256-color palette at level 2 and as the closest of the 16 basic colors at level 1. For example, `aurora.hex('#FF0000')` is `38;2;255;0;0` at level 3, color 196 at level 2 and bright red at level 1.

Arguments out of range are brought into range instead of ending up in a broken escape code: channels are kept within 0-255, a hue wraps around (`-120` is `240`), percentages are kept within 0-100. Text in a color that is not a hex color (`aurora.hex('nope')`) is returned unstyled.

### Two flavours

The color functions of an instance (`aurora.hex()`, above) return a **plain formatter**: the fastest thing there is, cached per color, but it cannot be chained and, unlike a named style, does not continue after a nested color of its own kind ends. Combine it with other styles by nesting:

```js
aurora.bold.underline(aurora.hex('#DEADED')('Hello world!'));
```

The **exports** of the same names return chainable formatters. They also take several arguments (joined with a space) and work as template tags:

```js
import { hex, rgb } from 'ansi-aurora';

hex('#DEADED').bold.underline('Hello world!');
rgb(15, 100, 204).bgHex('#222222')('Hello', 'world!');
hex('#DEADED')`Hello ${name}!`;
```

They cost more per call (they read the color support of the process each time, so they follow a `NO_COLOR` or `FORCE_COLOR` that changes while the program runs).

## Color support

An instance has a level, fixed when it is created:

| Level | Colors                              |
| :---: | :---------------------------------- |
|  `0`  | none: every style returns its text  |
|  `1`  | the 16 basic colors                 |
|  `2`  | 256 colors                          |
|  `3`  | truecolor (16 million colors)       |

The default instance gets its level like this:

1. `NO_COLOR` (set to anything but an empty string) or `--no-color` on the command line of the program: level 0.
2. `FORCE_COLOR`: `0` or `false` is level 0, `1`, `true` or empty is level 1, `2` is level 2, `3` is level 3.
3. `--color` on the command line: colors on, as rich as `TERM` and `COLORTERM` say (at least level 1); `--color=256`: level 2; `--color=16m`: level 3.
4. Otherwise it depends on where the output goes. A terminal gets the level it supports. **Anything else gets level 0**: output that is piped into another program or redirected to a file stays plain text.

`NO_COLOR` wins over `FORCE_COLOR`. Changing either one after an instance exists does not change that instance.

```js
import aurora, { auroraStderr, createAurora } from 'ansi-aurora';

aurora.level; // the level of the default instance (stdout)
aurora.isColorSupported; // level > 0
aurora.supportsColor; // false, or { level, hasBasic, has256, has16m }

auroraStderr.red('for process.stderr'); // stderr can be a terminal when stdout is a file

createAurora({ level: 1 }); // an instance with a level of your choice
createAurora({ stream: process.stderr }); // detected for a stream
createAurora(true); // colors on even where none are detected
createAurora(false); // colors off
```

Instances are frozen. `new aurora.Instance({ level })` gives the same styles on a plain object you can extend.

The `supportsColor` export is the color support of the process as it was at import, `getSupportsColor()` as it is now.

In a browser (or wherever there is no `process`) the default instance has level 0. Create one with `createAurora({ level: 3 })` if the place you print to understands ANSI codes.

## API

### aurora.`<style>[.<style>...](text)`

See [Styles](#styles). Returns the text wrapped in the codes of every style of the chain.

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
- A write that fails (the reader of a pipe went away: `app | head`) does not end the program, the same as with `console.log`. A program that listens for the `'error'` events of the stream still gets them.

Printing 200,000 colored lines to a file takes about 13x less time this way (`npm run bench:writer`).

### stripColor(text)

Removes the ANSI style codes from a string. Also available as `aurora.stripColor`.

## Prefer chains over nested calls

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
aurora.red(aurora.bold(text)); // -> aurora.red.bold(text)
aurora.gray(aurora.bold(aurora.dim(x))); // -> aurora.gray.bold(aurora.dim(x))
```

The rule knows the instances imported from `ansi-aurora` and those created with `createAurora()`; pass other variable names with `{ instances: ['colors'] }`.

## Coming from chalk

The chain syntax and the style names are the same, so most code only needs the import changed. What differs:

- A style takes one value: `chalk.red('a', 'b')` becomes `` aurora.red(`a b`) ``.
- `aurora.red()` with no argument returns a red `undefined` (the argument is converted with `String()`); chalk returns an empty string.
- `aurora.hex(...)` returns a plain formatter: `chalk.hex('#DEADED').bold(text)` becomes `aurora.bold(aurora.hex('#DEADED')(text))`, or `hex('#DEADED').bold(text)` with the [export](#two-flavours).
- A style is not closed and opened again around line breaks, so a background color runs to the end of each line of a multi-line string.
- `level` cannot be assigned: create an instance with the level you want.
- With both `NO_COLOR` and `FORCE_COLOR` set, `NO_COLOR` wins.
- `FORCE_COLOR=1` means level 1 exactly, not "at least 1".
- There is no `visible` style.

## Performance

ansi-aurora was faster than every library it was measured against: by 5-9% against the minimal ones without chaining (picocolors, colorette, nanocolors, yoctocolors) on the scenarios they can run, and by a third against chalk. With colors switched off the distance grows.

| Library         | Chaining (`a.red.bold()`) | Scenarios it can run (of 31) | Time vs ansi-aurora¹ | With `NO_COLOR`¹ | Import | First 40 calls |
| :-------------- | :-----------------------: | :--------------------------: | :------------------: | :--------------: | :----: | :------------: |
| **ansi-aurora** |            ✅             |              31              |       **1.00**       |     **1.00**     | 1.2 ms |   **19 µs**    |
| picocolors      |            ❌             |              13              |         1.05         |       1.14       | 0.8 ms |     26 µs      |
| colorette       |            ❌             |              13              |         1.06         |       1.15       | 0.7 ms |     45 µs      |
| nanocolors      |            ❌             |              13              |         1.07         |       1.14       | 0.7 ms |     34 µs      |
| yoctocolors     |            ❌             |              14              |         1.09         |       1.07       | 1.1 ms |     41 µs      |
| kleur           |            ❌²            |              13              |         1.23         |       1.14       | 0.4 ms |     69 µs      |
| chalk           |            ✅             |              28              |         1.33         |       1.37       | 3.5 ms |     126 µs     |

¹ Geometric mean of the per-scenario time ratios over the scenarios both libraries can run; higher is slower. The lower of two runs is shown.
² kleur chains with calls (`kleur.red().bold()`), not with properties.

Where it is not the fastest: **importing it**. ansi-aurora is one module of 14 KB (minified) that builds its instance while it is imported; the minimal libraries are 3 KB. That costs about 0.4 ms more than picocolors once per program start, of which the first colored lines win a little back: the first 40 calls are the fastest of all. The first use of a chain (`aurora.red.bold`) costs about 2.5 µs.

On top of that, for the places where a program spends its time:

- [`aurora.compile(fn)`](#auroracompilefn) pre-builds a line that is printed many times: the same log line takes 1.5x less time.
- [`createWriter()`](#createwriterstream-options) writes many lines in one piece: printing 200,000 colored lines to a file takes 13x less time.
- The [`prefer-chain` ESLint rule](#prefer-chains-over-nested-calls) rewrites nested calls into chains where the output stays identical.

Measured on Node 24 (Apple M2 Pro) with the benchmark harness in this repository: 31 scenarios (nesting, chaining, real-world log lines, diffs, stress tests), every library in its own fresh process and in random order, inputs the JIT cannot pre-compute, every result flattened and encoded the way a write to the terminal does, `FORCE_COLOR=3` for every library, output validated, 3 rounds, the 95th percentile of the samples. Import and first calls are the median of 80 fresh processes.

Where the speed comes from:

- **One scan per call** - the close code is searched for directly, and nested styles are restored with a single substring loop; short text skips the search altogether
- **Chains are one call** - a chain's codes are put together once; text that is already styled is searched by every style of the chain but wrapped only once
- **Fast property access** - chained styles are resolved once and cached as plain properties, so V8 keeps every formatter in fast mode
- **One compiled function** - all formatters come from one closure factory, small enough for V8 to build them into the code that calls them
- **Compiled with the module** - the functions a program needs for its first colored line are compiled while the file is read, not in the middle of the first call
- **Cached dynamic colors** - `aurora.hex()`, `aurora.rgb()` and friends return a cached formatter per color (an integer key for `rgb`/`hsl`), and the color level is fixed per instance instead of reading `process.env` on every call
- **Free when disabled** - with colors off, every style is one function that returns the plain string

Run the benchmarks yourself:

```console
$ npm run bench          # ansi-aurora vs other libraries
$ npm run bench:ab       # working tree vs the last commit
$ npm run bench:nocolor  # the same with NO_COLOR=1
$ npm run bench:import   # import, first-call and first-chain cost
$ npm run bench:writer   # printing lines one by one vs createWriter()
```

## Development

```console
$ npm install
$ npm run check   # lint, format check, unit tests, output equivalence, ESLint rule, build, types
```

The package exports `dist/index.js`, a minified build of `index.js` (`npm run build`, also run on `npm install` and before publishing). It is a third of the size; `npm run test:dist` checks that its output equals the source's. `npm run test:equiv` compares the output of the working tree with the last commit byte for byte: a change that is only meant to make things faster must leave it at zero differences.

## Acknowledgements

- [chalk](https://github.com/chalk/chalk) for the API that made chained styles the way to color a terminal.
- [picocolors](https://github.com/alexeyraspopov/picocolors) and [colorette](https://github.com/jorgebucaran/colorette) for showing how little a color function needs to do; re-opening an outer style after an inner close code follows their approach.

## License

[MIT](LICENSE) © GEMI
