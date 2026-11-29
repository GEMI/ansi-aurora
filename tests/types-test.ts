// Compiled, never run (npm run typecheck): index.d.ts must accept what the library does and
// reject what it does not do. Every `@ts-expect-error` line fails the check if it compiles.
import aurora, {
  ansi,
  ansi256,
  aurora as named,
  auroraStderr,
  auroraStdout,
  bgHex,
  compile,
  createAnsiAuroraLazy,
  createAurora,
  createWriter,
  getSupportsColor,
  hex,
  hsl,
  rgb,
  stripColor,
  supportsColor,
} from '../index.js';
import type { Aurora, ChainedColor, ColorLevel, Formatter, Style, StyleName } from '../index.js';

const text: string = aurora.red('a');
const chained: string = aurora.red.bold.underline.bgBlue('a');
const aliases: string = aurora.redBright.bgGrey.inverse.brightCyan.bgBrightWhite(42);
const style: Style = aurora.dim.italic;
const name: StyleName = 'bgMagentaBright';
const sameInstance: Aurora = named;
const streams: Aurora[] = [auroraStdout, auroraStderr];

// @ts-expect-error a style takes one value
aurora.red('a', 'b');
// @ts-expect-error not a style
aurora.pink('a');
// @ts-expect-error not a style
const wrong: StyleName = 'bgPink';

// The color functions of an instance return plain formatters
const plain: Formatter = aurora.hex('#ff8800');
const colored: string = aurora.rgb(255, 136, 0)('a') + aurora.bgHsl(30, 100, 50)(1);
const basic: string = aurora.ansi(9)('a') + aurora.bgAnsi256(244)('a');
// @ts-expect-error not chainable: use the hex() export for that
aurora.hex('#ff8800').bold;
// @ts-expect-error three channels
aurora.rgb(255, 136);

// The exports of the same names chain, join arguments and work as template tags
const chain: ChainedColor = hex('#ff8800').bold.underline;
const joined: string = rgb(255, 136, 0)('a', 'b', 3);
const tagged: string = hsl(30, 100, 50)`a ${1} b`;
const mixed: string = bgHex('#222').rgb(1, 2, 3).ansi256(244).red('a') + ansi(1).bgAnsi(2)('a');
const viaAnsi256: string = ansi256(196).bold('a');

const level: ColorLevel = aurora.level;
const enabled: boolean = aurora.isColorSupported;
const support = aurora.supportsColor;
const depth: number = support === false ? 0 : support.level;
const processSupport: boolean = supportsColor.has16m && getSupportsColor().has256;
// @ts-expect-error an instance is frozen
aurora.level = 1;

const forced: Aurora = createAurora(true);
const off: Aurora = createAurora(false);
const fixed: Aurora = createAurora({ level: 2 });
const forStream: Aurora = createAurora({ stream: process.stderr });
const detected: Aurora = createAurora();
const oldName: Aurora = createAnsiAuroraLazy({ level: 1 });
// @ts-expect-error unknown option
createAurora({ perLineReopen: true });

const instance = new aurora.Instance({ level: 3 });
instance.level = 1;
const fromInstance: string = instance.red.bold('a') + instance.hex('#fff')('a');

const stripped: string = stripColor(aurora.red('a')) + aurora.stripColor(text);
const replaced: string = aurora.replaceClose('a\x1b[39mb', '\x1b[39m', '\x1b[31m', 1);

const logLine = compile((time: string, message: string) => `${aurora.gray(time)} ${message}`);
const line: string = logLine('12:00', 'ready');
// @ts-expect-error the compiled function keeps the parameters of the original
logLine('12:00');
const sameOnInstance: typeof compile = aurora.compile;

const out = createWriter(process.stdout, { size: 4096 });
out.write('a');
out.line(aurora.green('b'));
out.line();
out.flush();
const toArray = createWriter({ write: (chunk: string) => chunk.length });

declare const process: { stdout: NodeLikeStream; stderr: NodeLikeStream };
interface NodeLikeStream {
  isTTY?: boolean;
  getColorDepth?(): number;
  write(chunk: string): boolean;
}

export {
  aliases,
  basic,
  chain,
  chained,
  colored,
  depth,
  detected,
  enabled,
  fixed,
  forced,
  forStream,
  fromInstance,
  joined,
  level,
  line,
  mixed,
  name,
  off,
  oldName,
  plain,
  processSupport,
  replaced,
  sameInstance,
  sameOnInstance,
  streams,
  stripped,
  style,
  tagged,
  toArray,
  viaAnsi256,
  wrong,
};
