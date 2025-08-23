import { CHAIN_PROTO } from './core.js';

export const hex = CHAIN_PROTO.hex.bind({ _aaStyles: [] });
export const bgHex = CHAIN_PROTO.bgHex.bind({ _aaStyles: [] });
export const ansi256 = CHAIN_PROTO.ansi256.bind({ _aaStyles: [] });
export const bgAnsi256 = CHAIN_PROTO.bgAnsi256.bind({ _aaStyles: [] });

// Export dynamic color helpers
export const rgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'rgb')?.get?.call({
  _aaStyles: [],
});
export const bgRgb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgRgb')?.get?.call({
  _aaStyles: [],
});
export const hsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsl')?.get?.call({
  _aaStyles: [],
});
export const bgHsl = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsl')?.get?.call({
  _aaStyles: [],
});
export const hsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hsv')?.get?.call({
  _aaStyles: [],
});
export const bgHsv = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHsv')?.get?.call({
  _aaStyles: [],
});
export const hwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'hwb')?.get?.call({
  _aaStyles: [],
});
export const bgHwb = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgHwb')?.get?.call({
  _aaStyles: [],
});
export const ansi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'ansi')?.get?.call({
  _aaStyles: [],
});
export const bgAnsi = Object.getOwnPropertyDescriptor(CHAIN_PROTO, 'bgAnsi')?.get?.call({
  _aaStyles: [],
});
