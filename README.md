# ansi-aurora

> Fast ANSI text styles for Node.js terminals, with a chainable API.

## Features

- **Fast.** ansi-aurora was faster than each library in the [benchmark](#performance).
- **Chainable.** Write `aurora.red.bold.underline('text')`, as in chalk.
- **256 colors and truecolor.** Use `hex`, `rgb`, `hsl`, `hsv` and `hwb`.
- **Automatic color level.** ansi-aurora writes no colors to pipes and files. It obeys `NO_COLOR` and `FORCE_COLOR`.
- **No dependencies.** The package is one ES module with TypeScript definitions.
- **Tools for many lines.** See [`compile()`](#auroracompilefn), [`createWriter()`](#createwriterstream-options) and the [ESLint rule](#prefer-chains-over-nested-calls).

## Install

```console
$ npm install ansi-aurora
```

ansi-aurora is an ES module. It needs Node.js 20 or later.

## Usage

```js
import aurora from 'ansi-aurora';

console.log(aurora.blue('Hello world!'));

// Styled text and plain text
console.log(aurora.blue('Hello') + ' World' + aurora.red('!'));

// A chain applies more than one style
console.log(aurora.blue.bold.underline('Hello world!'));
console.log(aurora.white.bgGreen('White text on a green background'));

// A style in a style: the outer style continues after the inner style
console.log(aurora.red(`Hello ${aurora.underline.bgBlue('world')}!`));
```

A style accepts **one** value and returns a string.

- `String()` converts a value that is not a string.
- An empty string stays empty.
- To style more than one value, put the values into one string first.

In CommonJS, use `import()`. On Node.js 22.12 and later, `require()` also works. The instance is the `default` property:

```js
const { default: aurora } = require('ansi-aurora');
```

## Styles

### Modifiers

- `reset` - removes all styles
- `bold`, `dim`, `underline`
- `italic`, `blink`, `strikethrough` - some terminals do not support these styles
- `reverse` (alias: `inverse`) - exchanges the foreground color and the background color
- `hidden` - makes the text invisible

### Colors

- Normal: `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`, `gray` (alias: `grey`)
- Bright: `brightBlack`, `brightRed`, `brightGreen`, `brightYellow`, `brightBlue`, `brightMagenta`, `brightCyan`, `brightWhite`

Each bright color has an alias with the suffix `Bright`: `redBright`.

### Background colors

Add the prefix `bg` to a color name: `bgRed`, `bgGray` (alias: `bgGrey`), `bgBrightRed` (alias: `bgRedBright`).

### Chains

`aurora.red.bold.underline(text)` applies the three styles in one call.

If two styles in a chain set the same property, the terminal shows the last style. Example: `aurora.red.yellow.green(text)` is green.

## 256 colors and truecolor

```js
aurora.hex('#DEADED')('Hello world!');
aurora.rgb(15, 100, 204)('Hello world!');
aurora.hsl(32, 100, 50)('Hello world!');
aurora.hsv(32, 100, 100)('Hello world!');
aurora.hwb(32, 0, 50)('Hello world!');
aurora.ansi256(194)('Hello world!'); // a color of the 256-color palette
aurora.ansi(9)('Hello world!'); // a basic color by index: 0-7 normal, 8-15 bright
```

Each color function has a background variant: `bgHex`, `bgRgb`, `bgHsl`, `bgHsv`, `bgHwb`, `bgAnsi256`, `bgAnsi`.

ansi-aurora writes each color for the [level](#color-level) of the instance. Example: `aurora.hex('#FF0000')` is `38;2;255;0;0` at level 3, color 196 at level 2 and bright red at level 1.

ansi-aurora corrects an argument that is out of range:

- A color channel stays in the range 0-255.
- A percentage stays in the range 0-100.
- A hue wraps: `-120` becomes `240`.
- If a hex color is not valid (`aurora.hex('nope')`), the text stays unstyled.

### Instance functions and exports

The color functions have two forms.

**Instance functions** (`aurora.hex()`) return a plain formatter.

- A plain formatter is the fastest form.
- You cannot chain a plain formatter. To add other styles, nest the calls.
- A plain formatter does not apply its color again after a nested color ends.

```js
aurora.bold.underline(aurora.hex('#DEADED')('Hello world!'));
```

**Exports** (`import { hex } from 'ansi-aurora'`) return a chainable formatter.

- You can chain styles and other colors.
- A chainable formatter joins more than one argument with a space.
- You can use a chainable formatter as a template tag.

```js
import { hex, rgb } from 'ansi-aurora';

hex('#DEADED').bold.underline('Hello world!');
rgb(15, 100, 204).bgHex('#222222')('Hello', 'world!');
hex('#DEADED')`Hello ${name}!`;
```

An export reads the color level of the process on each call. Thus it is slower, but it obeys a change of `NO_COLOR` or `FORCE_COLOR` while the program runs.

## Color level

Each instance has a level. ansi-aurora sets the level when it creates the instance. The level does not change.

| Level | Colors                            |
| :---: | :-------------------------------- |
|  `0`  | none: each style returns its text |
|  `1`  | the 16 basic colors               |
|  `2`  | 256 colors                        |
|  `3`  | truecolor (16 million colors)     |

For the default instance, the first rule that applies sets the level:

1. `NO_COLOR` has a value that is not empty, or the command line has `--no-color`: level 0.
2. `FORCE_COLOR` has a value:
   - `0` or `false`: level 0
   - `1`, `true` or an empty value: level 1
   - `2`: level 2
   - `3`: level 3
3. The command line has a color flag:
   - `--color=256`: level 2
   - `--color=16m`: level 3
   - `--color`: the level that the terminal supports, with a minimum of level 1. If the output is not a terminal, `TERM` and `COLORTERM` set the level.
4. The output is a terminal: the level that the terminal supports.
5. The output is not a terminal (a pipe or a file): **level 0**.

`NO_COLOR` has priority over `FORCE_COLOR`. A change of these variables does not change an instance that exists.

```js
import aurora, { auroraStderr, createAurora } from 'ansi-aurora';

aurora.level; // the level of the default instance (stdout)
aurora.isColorSupported; // level > 0
aurora.supportsColor; // false, or { level, hasBasic, has256, has16m }

auroraStderr.red('for process.stderr'); // stderr can be a terminal when stdout is a file

createAurora({ level: 1 }); // an instance with the level that you select
createAurora({ stream: process.stderr }); // the level of a stream
createAurora(true); // colors on, also where ansi-aurora detects none
createAurora(false); // colors off
```

- Instances are frozen. `new aurora.Instance({ level })` makes an object with the same styles that you can change.
- The `supportsColor` export is the color support of the process at import. It agrees with the default instance.
- `getSupportsColor()` returns the color support of the process at the time of the call. It reads `NO_COLOR` and `FORCE_COLOR` on each call. It reads the level of the terminal only one time.
- In a browser there is no `process`, and the default instance has level 0. If the output accepts ANSI codes, use `createAurora({ level: 3 })`.

## API

### aurora.`<style>[.<style>...](text)`

Returns the text with the codes of each style in the chain. See [Styles](#styles).

### aurora.compile(fn)

Use `compile` for a line that the program prints many times.

`compile` calls `fn` one time with placeholder arguments. It returns a function that only joins the prepared parts with its arguments. In the benchmark, a compiled log line took 1.5 times less time.

```js
import aurora from 'ansi-aurora';

const logLine = aurora.compile(
  (time, message, duration) =>
    `${aurora.gray(time)} ${aurora.cyan('INFO')} ${aurora.green(message)} ${aurora.yellow.bold(duration)}`
);

console.log(logLine('12:00:01', 'request served', '5ms'));
```

Rules:

- `fn` must only put its arguments into the text. You can use colors, template literals and concatenation.
- Do not change or measure an argument in `fn` (`trim`, `padEnd`, `toFixed`). Format the value before you pass it.
- `compile` tests `fn` for such operations. If it finds one, it returns `fn` unchanged. The test finds the usual operations (pad, trim, cut, change of case, escape), but not all possible operations.
- Do not select a style from the value of an argument in `fn` (`level === 'ERROR' ? red(level) : green(level)`). Compile one function for each case, and select the function outside `fn`.
- If `fn` has rest parameters or default parameters, give the number of arguments as the second parameter.

If an argument is empty, already styled, or not a string or a number, the compiled function calls `fn`. Thus nested styles stay correct.

### createWriter(stream?, options?)

Each write to a stream is a system call. A system call takes more time than the style of a line. `createWriter` collects the text and writes it in one operation:

```js
import aurora, { createWriter } from 'ansi-aurora';

const out = createWriter(process.stdout);

for (const file of files) {
  out.line(`${aurora.green('✔')} ${file}`);
}
```

- `out.write(text)` collects text.
- `out.line(text)` collects text and adds a line break.
- `out.flush()` writes the collected text immediately.

The writer also writes the collected text automatically:

- when the current synchronous code ends
- when the collected text has `options.size` characters (default: 16384)
- when the process exits

If you also write to the same stream directly (`console.log`, `process.stdout.write`), call `out.flush()` first. If you do not, the direct text comes before the collected text.

A write that fails does not stop the program, as with `console.log`. Example: the reader of a pipe closes (`app | head`). If the program listens for the `'error'` event of the stream, it still receives the event.

In the benchmark, `createWriter` wrote 200,000 colored lines to a file approximately 13 times faster (`npm run bench:writer`).

### stripColor(text)

Removes the ANSI style codes from a string. `aurora.stripColor` is the same function.

## Prefer chains over nested calls

`aurora.red(aurora.bold(text))` makes the bold string first. Then `red` must search the string and wrap it again. `aurora.red.bold(text)` returns the same string in one call. The chain is approximately two times faster.

The package includes the ESLint rule `prefer-chain`. The rule finds nested calls. `eslint --fix` changes a nested call to a chain only if the output stays the same.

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

The rule knows the instances that you import from `ansi-aurora` and the instances that `createAurora()` makes. For other variable names, use the option `{ instances: ['colors'] }`.

## Migration from chalk

The chain syntax and the style names are the same as in chalk. For most code, change only the import. These are the differences:

- A style accepts one value. Change `chalk.red('a', 'b')` to ``aurora.red(`a b`)``.
- `aurora.red()` without an argument returns a red `undefined`. chalk returns an empty string.
- `aurora.hex(...)` returns a plain formatter. Change `chalk.hex('#DEADED').bold(text)` to `aurora.bold(aurora.hex('#DEADED')(text))`. As an alternative, use the [export](#instance-functions-and-exports): `hex('#DEADED').bold(text)`.
- ansi-aurora does not close and open a style again at a line break. Thus a background color continues to the end of each line.
- You cannot assign `level`. Create an instance with the necessary level.
- If `NO_COLOR` and `FORCE_COLOR` are both set, `NO_COLOR` has priority.
- `FORCE_COLOR=1` sets level 1 exactly. In chalk, it sets a minimum of level 1.
- There is no `visible` style.

## Performance

ansi-aurora was faster than each library in the benchmark.

- The minimal libraries without chains (picocolors, colorette, nanocolors, yoctocolors) took 5-9% more time in the scenarios that they can run.
- chalk took 33% more time.
- With colors off, the difference is larger for most libraries.

| Library         | Chains (`a.red.bold()`) | Scenarios it can run (of 31) | Time vs ansi-aurora¹ | With `NO_COLOR`¹ | Import | First 40 calls |
| :-------------- | :---------------------: | :--------------------------: | :------------------: | :--------------: | :----: | :------------: |
| **ansi-aurora** |           ✅            |              31              |       **1.00**       |     **1.00**     | 1.2 ms |   **19 µs**    |
| picocolors      |           ❌            |              13              |         1.05         |       1.14       | 0.8 ms |     26 µs      |
| colorette       |           ❌            |              13              |         1.06         |       1.15       | 0.7 ms |     45 µs      |
| nanocolors      |           ❌            |              13              |         1.07         |       1.14       | 0.7 ms |     34 µs      |
| yoctocolors     |           ❌            |              14              |         1.09         |       1.07       | 1.1 ms |     41 µs      |
| kleur           |           ❌²           |              13              |         1.23         |       1.14       | 0.4 ms |     69 µs      |
| chalk           |           ✅            |              28              |         1.33         |       1.37       | 3.5 ms |     126 µs     |

¹ The geometric mean of the time ratios for the scenarios that the two libraries can run. A higher value is slower. The table shows the lower result of two runs.
² kleur chains with calls (`kleur.red().bold()`), not with properties.

ansi-aurora is not the fastest library at import. It is one module of 14 KB (minified), and it builds its instance during import. The import takes approximately 0.4 ms longer than picocolors, once for each program start.

### Benchmark conditions

- Node 24 on an Apple M2 Pro, with the benchmark harness in this repository
- 31 scenarios: nested styles, chains, log lines, diffs and stress tests
- Each library runs in a new process, in random sequence, with `FORCE_COLOR=3`.
- The harness validates each output and encodes it, as a write to the terminal does.
- The result is the 95th percentile of the samples from 3 rounds.
- Import and first calls: the median of 80 new processes

The comments in `index.js` explain each optimization.

### Run the benchmarks

```console
$ npm run bench          # ansi-aurora vs other libraries
$ npm run bench:ab       # working tree vs the last commit
$ npm run bench:nocolor  # the same with NO_COLOR=1
$ npm run bench:import   # import, first-call and first-chain cost
$ npm run bench:writer   # one write for each line vs createWriter()
```

## Development

```console
$ npm install
$ npm run check
```

`npm run check` runs the lint, the format check, all tests and the build.

The package exports `dist/index.js`, the minified build of `index.js`. `npm run build` makes this file. `npm install` and `npm publish` also run the build.

- `npm run test:dist` makes sure that the build and the source give the same output.
- `npm run test:equiv` compares the output of the working tree with the last commit. A change that only increases speed must show zero differences.

## Acknowledgements

- [chalk](https://github.com/chalk/chalk) for the chainable API.
- [picocolors](https://github.com/alexeyraspopov/picocolors) and [colorette](https://github.com/jorgebucaran/colorette) for the minimal design of a color function. ansi-aurora uses their method to open an outer style again after an inner close code.

## License

[MIT](LICENSE) © GEMI
