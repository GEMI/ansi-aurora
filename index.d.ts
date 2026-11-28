// TypeScript definitions for ansi-aurora
// Project: https://github.com/ansi-aurora/ansi-aurora

export interface ColorSupport {
  level: number;
  hasBasic: boolean;
  has256: boolean;
  has16m: boolean;
}

export interface SupportsColor {
  level: number;
  hasBasic: boolean;
  has256: boolean;
  has16m: boolean;
}

export interface AuroraOptions {
  level?: number;
  stream?: NodeJS.WriteStream;
  perLineReopen?: boolean;
  joinArgs?: boolean;
}

// Base color function type
export interface ColorFunction {
  (...text: unknown[]): string;
  (template: TemplateStringsArray, ...placeholders: unknown[]): string;
}

// Advanced color functions that take parameters
export interface HexColorFunction {
  (hex: string): ChainableColorFunction;
}

export interface RgbColorFunction {
  (red: number, green: number, blue: number): ChainableColorFunction;
}

export interface HslColorFunction {
  (hue: number, saturation: number, lightness: number): ChainableColorFunction;
}

export interface HsvColorFunction {
  (hue: number, saturation: number, value: number): ChainableColorFunction;
}

export interface HwbColorFunction {
  (hue: number, whiteness: number, blackness: number): ChainableColorFunction;
}

export interface AnsiColorFunction {
  (code: number): ChainableColorFunction;
}

export interface Ansi256ColorFunction {
  (index: number): ChainableColorFunction;
}

// Chainable color function that can be chained with other styles
export interface ChainableColorFunction extends ColorFunction {
  // Modifiers
  readonly reset: ChainableColorFunction;
  readonly bold: ChainableColorFunction;
  readonly dim: ChainableColorFunction;
  readonly italic: ChainableColorFunction;
  readonly underline: ChainableColorFunction;
  readonly blink: ChainableColorFunction;
  readonly reverse: ChainableColorFunction;
  readonly hidden: ChainableColorFunction;
  readonly strikethrough: ChainableColorFunction;

  // Basic colors
  readonly black: ChainableColorFunction;
  readonly red: ChainableColorFunction;
  readonly green: ChainableColorFunction;
  readonly yellow: ChainableColorFunction;
  readonly blue: ChainableColorFunction;
  readonly magenta: ChainableColorFunction;
  readonly cyan: ChainableColorFunction;
  readonly white: ChainableColorFunction;
  readonly gray: ChainableColorFunction;
  readonly grey: ChainableColorFunction;

  // Bright colors
  readonly brightBlack: ChainableColorFunction;
  readonly brightRed: ChainableColorFunction;
  readonly brightGreen: ChainableColorFunction;
  readonly brightYellow: ChainableColorFunction;
  readonly brightBlue: ChainableColorFunction;
  readonly brightMagenta: ChainableColorFunction;
  readonly brightCyan: ChainableColorFunction;
  readonly brightWhite: ChainableColorFunction;

  // Background colors
  readonly bgBlack: ChainableColorFunction;
  readonly bgRed: ChainableColorFunction;
  readonly bgGreen: ChainableColorFunction;
  readonly bgYellow: ChainableColorFunction;
  readonly bgBlue: ChainableColorFunction;
  readonly bgMagenta: ChainableColorFunction;
  readonly bgCyan: ChainableColorFunction;
  readonly bgWhite: ChainableColorFunction;
  readonly bgGray: ChainableColorFunction;
  readonly bgGrey: ChainableColorFunction;

  // Bright background colors
  readonly bgBrightBlack: ChainableColorFunction;
  readonly bgBrightRed: ChainableColorFunction;
  readonly bgBrightGreen: ChainableColorFunction;
  readonly bgBrightYellow: ChainableColorFunction;
  readonly bgBrightBlue: ChainableColorFunction;
  readonly bgBrightMagenta: ChainableColorFunction;
  readonly bgBrightCyan: ChainableColorFunction;
  readonly bgBrightWhite: ChainableColorFunction;

  // Advanced color functions
  readonly hex: HexColorFunction;
  readonly rgb: RgbColorFunction;
  readonly hsl: HslColorFunction;
  readonly hsv: HsvColorFunction;
  readonly hwb: HwbColorFunction;
  readonly ansi: AnsiColorFunction;
  readonly ansi256: Ansi256ColorFunction;

  // Background versions of advanced color functions
  readonly bgHex: HexColorFunction;
  readonly bgRgb: RgbColorFunction;
  readonly bgHsl: HslColorFunction;
  readonly bgHsv: HsvColorFunction;
  readonly bgHwb: HwbColorFunction;
  readonly bgAnsi: AnsiColorFunction;
  readonly bgAnsi256: Ansi256ColorFunction;
}

// Main Aurora instance interface
export interface Aurora extends ChainableColorFunction {
  level: number;
  readonly supportsColor: boolean;
  readonly isColorSupported: boolean;

  // Constructor and instance management (these are function references, not types)
  readonly Instance: any;
  readonly constructor: any;

  // Utility functions
  stripColor(string: string): string;
  replaceClose(string: string, close: string, index?: number): string;
  getSupportsColor(): SupportsColor;
  compile: typeof compile;
}

// Lazy Aurora instance (from createAnsiAuroraLazy)
export interface LazyAurora extends Aurora {
  // All the same properties as Aurora but with lazy evaluation
}

// Function exports
export function createAurora(options?: AuroraOptions): Aurora;
export function createAnsiAuroraLazy(enabled?: boolean): LazyAurora;
export function createAnsiAuroraLazy(options?: AuroraOptions): LazyAurora;

// Utility functions
export function stripColor(string: string): string;
export function replaceClose(string: string, close: string, index?: number): string;
export function getSupportsColor(): SupportsColor;

/**
 * Pre-builds a line: runs `fn` once with placeholder arguments and returns a function that only
 * joins the pre-built pieces with its arguments. The result is exactly what `fn` returns.
 *
 * `fn` must only place its arguments (through colors, templates, concatenation). If it measures or
 * transforms them, `compile` returns `fn` unchanged. Do not branch on an argument's value inside
 * `fn`: probing cannot detect that.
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
 */
export function createWriter(
  stream?: { write(chunk: string): unknown },
  options?: { size?: number }
): Writer;

// Color format functions
export function hex(hex: string): ChainableColorFunction;
export function rgb(red: number, green: number, blue: number): ChainableColorFunction;
export function hsl(hue: number, saturation: number, lightness: number): ChainableColorFunction;
export function hsv(hue: number, saturation: number, value: number): ChainableColorFunction;
export function hwb(hue: number, whiteness: number, blackness: number): ChainableColorFunction;
export function ansi(code: number): ChainableColorFunction;
export function ansi256(index: number): ChainableColorFunction;

// Background color format functions
export function bgHex(hex: string): ChainableColorFunction;
export function bgRgb(red: number, green: number, blue: number): ChainableColorFunction;
export function bgHsl(hue: number, saturation: number, lightness: number): ChainableColorFunction;
export function bgHsv(hue: number, saturation: number, value: number): ChainableColorFunction;
export function bgHwb(hue: number, whiteness: number, blackness: number): ChainableColorFunction;
export function bgAnsi(code: number): ChainableColorFunction;
export function bgAnsi256(index: number): ChainableColorFunction;

// Stream-specific instances (lazy implementation)
export const auroraStdout: LazyAurora;
export const auroraStderr: LazyAurora;

// Chalk-compatible alias for stdout
export const aurora: LazyAurora;

// Default export is the main Aurora instance
declare const defaultAurora: LazyAurora;
export default defaultAurora;

// Module augmentation for Node.js types
declare global {
  namespace NodeJS {
    interface WriteStream {
      isTTY?: boolean;
    }
  }
}
