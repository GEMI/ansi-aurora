import * as c from '../index.js';

const mode = process.argv[2] || 'fg-hex';

switch (mode) {
  case 'fg-hex':
    process.stdout.write(c.hex('#FF0000')('hello'));
    break;
  case 'bg-hex':
    process.stdout.write(c.bgHex('#FF0000')('hello'));
    break;
  case 'ansi256':
    process.stdout.write(c.ansi256(196)('hello'));
    break;
  case 'bg-ansi256':
    process.stdout.write(c.bgAnsi256(196)('hello'));
    break;
  default:
    process.stdout.write('');
}


