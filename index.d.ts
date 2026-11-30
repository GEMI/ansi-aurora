// Type definitions for ansi-aurora

/** 0: no colors, 1: the 16 basic colors, 2: 256 colors, 3: truecolor (16 million colors). */
export type ColorLevel = 0 | 1 | 2 | 3;

export interface ColorSupport {
  level: ColorLevel;
  hasBasic: boolean;
  has256: boolean;
  has16m: boolean;
}

type BaseColor = 'Black' | 'Red' | 'Green' | 'Yellow' | 'Blue' | 'Magenta' | 'Cyan' | 'White';

export type Modifier =
  | 'reset'
  | 'bold'
  | 'dim'
  | 'italic'
  | 'underline'
  | 'blink'
  | 'reverse'
  | 'inverse'
  | 'hidden'
  | 'strikethrough';

/** `red`, `brightRed` (also written `redBright`), `gray` (also written `grey`). */
export type ForegroundColor =
  | Lowercase<BaseColor>
  | `bright${BaseColor}`
  | `${Lowercase<BaseColor>}Bright`
  | 'gray'
  | 'grey';

/** `bgRed`, `bgBrightRed` (also written `bgRedBright`), `bgGray` (also written `bgGrey`). */
export type BackgroundColor =
  | `bg${BaseColor}`
  | `bgBright${BaseColor}`
  | `bg${BaseColor}Bright`
  | 'bgGray'
  | 'bgGrey';

export type StyleName = Modifier | ForegroundColor | BackgroundColor;

/**
 * Styles one value and returns a string. Anything that is not a string is converted with
 * `String()`; an empty string stays empty.
 */
export type Formatter = (text: unknown) => string;

type Styles = { readonly [Name in StyleName]: Style };

/**
 * A style (`aurora.red`) or a chain of styles (`aurora.red.bold`): call it with the text, or add
 * another style to the chain.
 */
export interface Style extends Styles {
  (text: unknown): string;
}

/**
 * The color functions of an instance. Each returns a formatter for one color, written in what
 * the level of the instance can show (truecolor, 256 colors or the 16 basic colors).
 *
 * The formatter is a plain function: it cannot be chained (`aurora.hex('#f80').bold` does not
 * exist; write `aurora.bold(aurora.hex('#f80')(text))`, or use the `hex()` export, which chains).
 */
export interface ColorFunctions {
  /** `'#ff8800'`, `'ff8800'` or `'#f80'`. Text in anything else is returned as it is. */
  hex(color: string): Formatter;
  /** Channels from 0 to 255. */
  rgb(red: number, green: number, blue: number): Formatter;
  /** Hue in degrees, saturation and lightness from 0 to 100. */
  hsl(hue: number, saturation: number, lightness: number): Formatter;
  /** Hue in degrees, saturation and value from 0 to 100. */
  hsv(hue: number, saturation: number, value: number): Formatter;
  /** Hue in degrees, whiteness and blackness from 0 to 100. */
  hwb(hue: number, whiteness: number, blackness: number): Formatter;
  /** A color of the 256-color palette, 0 to 255. */
  ansi256(index: number): Formatter;
  /** One of the 16 basic colors by index: 0-7 the normal colors, 8-15 the bright ones. */
  ansi(index: number): Formatter;

  bgHex(color: string): Formatter;
  bgRgb(red: number, green: number, blue: number): Formatter;
  bgHsl(hue: number, saturation: number, lightness: number): Formatter;
  bgHsv(hue: number, saturation: number, value: number): Formatter;
  bgHwb(hue: number, whiteness: number, blackness: number): Formatter;
  bgAnsi256(index: number): Formatter;
  bgAnsi(index: number): Formatter;
}

/** What `new aurora.Instance()` creates: the styles and color functions, on a plain object. */
export interface AuroraInstance extends Styles, ColorFunctions {
  level: ColorLevel;
  isColorSupported: boolean;
  /** `false` when colors are off. */
  supportsColor: ColorSupport | false;
}

/** An ansi-aurora instance. It is frozen: its level is fixed when it is created. */
export interface Aurora extends Styles, ColorFunctions {
  /** The color level of this instance. */
  readonly level: ColorLevel;
  readonly isColorSupported: boolean;
  /** `false` when colors are off. */
  readonly supportsColor: ColorSupport | false;

  /** `new aurora.Instance({ level })`: the styles and color functions on a plain object. */
  readonly Instance: new (options?: { level?: number }) => AuroraInstance;

  /** Removes the ANSI style codes from a string. */
  stripColor(text: unknown): string;
  /**
   * Replaces every `close` in `text` by `replace`, starting at `firstIndex`, the position of
   * the first one (`text.indexOf(close)`); -1 returns the text as it is.
   */
  replaceClose(text: string, close: string, replace: string, firstIndex: number): string;
  /** The color support of the process as it is now. */
  getSupportsColor(): ColorSupport;
  compile: typeof compile;
}

export interface AuroraOptions {
  /** Use this level instead of detecting one. */
  level?: number;
  /** Detect the level for this stream (default: `process.stdout`). */
  stream?: { isTTY?: boolean; getColorDepth?(): number };
}

/**
 * Creates an instance.
 *
 * - no argument: the level is detected for `process.stdout`;
 * - `{ level }`: that level; `{ stream }`: the level detected for that stream;
 * - `true`: colors on even where none are detected (at least level 1); `false`: colors off.
 */
export function createAurora(options?: AuroraOptions | boolean): Aurora;
/** @deprecated The name `createAurora` had before the first release. */
export const createAnsiAuroraLazy: typeof createAurora;

/** The instance for `process.stdout`; also the default export. */
export const aurora: Aurora;
export const auroraStdout: Aurora;
/** The instance for `process.stderr`. */
export const auroraStderr: Aurora;
export default aurora;

/** The color support of the process as it was when the library was imported. */
export const supportsColor: ColorSupport;
/** The color support of the process as it is now. */
export function getSupportsColor(): ColorSupport;
/** Removes the ANSI style codes from a string. */
export function stripColor(text: unknown): string;

/**
 * Pre-builds a line: runs `fn` once with placeholder arguments and returns a function that only
 * joins the pre-built pieces with its arguments. The result is exactly what `fn` returns.
 *
 * `fn` must only place its arguments (through colors, templates, concatenation). `compile` probes
 * `fn` and returns it unchanged if it measures or transforms them (pads, trims, cuts, changes
 * case, escapes); probing finds the usual transformations, not every possible one. Do not branch
 * on an argument's value inside `fn`: probing cannot detect that.
 *
 * @param arity number of arguments, when `fn.length` does not tell (rest/default parameters)
 */
export function compile<A extends unknown[]>(
  fn: (...args: A) => string,
  arity?: number
): (...args: A) => string;

export interface Writer {
  /** Collects text; it reaches the stream in one piece with everything else written this tick. */
  write(text: unknown): void;
  /** `write` plus a line break. */
  line(text?: unknown): void;
  /** Hands everything collected so far to the stream now. */
  flush(): void;
}

/**
 * Buffers output for a stream (default: `process.stdout`), so that many lines cost one write
 * instead of one write each. Collected text is written when the current synchronous code ends,
 * when `size` characters (default 16384) have piled up, on `flush()` and at process exit.
 *
 * A write that fails does not end the program (the same as `console.log`), unless the program
 * listens for the `'error'` events of the stream itself.
 */
export function createWriter(
  stream?: { write(chunk: string, callback?: (error?: Error | null) => void): unknown },
  options?: { size?: number }
): Writer;

type ChainedStyles = { readonly [Name in StyleName]: ChainedColor };

/**
 * What the `hex()`, `rgb()`, ... exports return. Unlike the color functions of an instance it
 * can be chained (`hex('#f80').bold.underline('text')`, `rgb(255, 136, 0).bgHex('#222')('text')`),
 * joins several arguments with a space and works as a template tag.
 */
export interface ChainedColor extends ChainedStyles {
  (...text: unknown[]): string;
  (strings: TemplateStringsArray, ...values: unknown[]): string;

  hex(color: string): ChainedColor;
  rgb(red: number, green: number, blue: number): ChainedColor;
  hsl(hue: number, saturation: number, lightness: number): ChainedColor;
  hsv(hue: number, saturation: number, value: number): ChainedColor;
  hwb(hue: number, whiteness: number, blackness: number): ChainedColor;
  ansi256(index: number): ChainedColor;
  ansi(index: number): ChainedColor;

  bgHex(color: string): ChainedColor;
  bgRgb(red: number, green: number, blue: number): ChainedColor;
  bgHsl(hue: number, saturation: number, lightness: number): ChainedColor;
  bgHsv(hue: number, saturation: number, value: number): ChainedColor;
  bgHwb(hue: number, whiteness: number, blackness: number): ChainedColor;
  bgAnsi256(index: number): ChainedColor;
  bgAnsi(index: number): ChainedColor;
}

// The color exports follow the color support of the process on every call (NO_COLOR and
// FORCE_COLOR are read each time), where an instance keeps the level it was created with.

/** `'#ff8800'`, `'ff8800'` or `'#f80'`. Text in anything else is returned as it is. */
export function hex(color: string): ChainedColor;
/** Channels from 0 to 255. */
export function rgb(red: number, green: number, blue: number): ChainedColor;
/** Hue in degrees, saturation and lightness from 0 to 100. */
export function hsl(hue: number, saturation: number, lightness: number): ChainedColor;
/** Hue in degrees, saturation and value from 0 to 100. */
export function hsv(hue: number, saturation: number, value: number): ChainedColor;
/** Hue in degrees, whiteness and blackness from 0 to 100. */
export function hwb(hue: number, whiteness: number, blackness: number): ChainedColor;
/** A color of the 256-color palette, 0 to 255. */
export function ansi256(index: number): ChainedColor;
/** One of the 16 basic colors by index: 0-7 the normal colors, 8-15 the bright ones. */
export function ansi(index: number): ChainedColor;

export function bgHex(color: string): ChainedColor;
export function bgRgb(red: number, green: number, blue: number): ChainedColor;
export function bgHsl(hue: number, saturation: number, lightness: number): ChainedColor;
export function bgHsv(hue: number, saturation: number, value: number): ChainedColor;
export function bgHwb(hue: number, whiteness: number, blackness: number): ChainedColor;
export function bgAnsi256(index: number): ChainedColor;
export function bgAnsi(index: number): ChainedColor;
