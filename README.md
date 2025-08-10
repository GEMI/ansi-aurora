# ansi-aurora

Ultra-fast ANSI color library for terminal output. Built for maximum performance with minimal overhead.

## Features

- ⚡ **Ultra-fast**: Optimized for maximum operations per second
- 🎨 **Full ANSI support**: Colors, backgrounds, and modifiers
- 🔗 **Chaining support**: Compatible with chalk/kleur syntax
- 📦 **Zero dependencies**: Pure JavaScript implementation
- 🚀 **ES modules**: Modern import/export syntax

## Installation

```bash
npm install ansi-aurora
```

## Project Structure

```
ansi-aurora/
├── benchmarks/          # Performance testing files
├── tests/               # Unit tests and demo
├── index.js             # Main library
├── index-template.js    # Template implementation
└── package.json         # Project configuration
```

## Usage

```javascript
import ansiAurora from 'ansi-aurora';

// Basic colors
console.log(ansiAurora.red('This is red text'));
console.log(ansiAurora.green('This is green text'));
console.log(ansiAurora.blue('This is blue text'));

// Modifiers
console.log(ansiAurora.bold('Bold text'));
console.log(ansiAurora.underline('Underlined text'));

// Background colors
console.log(ansiAurora.bgRed('Red background'));

// Chaining (like chalk/kleur)
console.log(ansiAurora.red(ansiAurora.bold('Bold red text')));
```

## Available Colors

### Foreground Colors
- `black`, `red`, `green`, `yellow`, `blue`, `magenta`, `cyan`, `white`
- `brightBlack`, `brightRed`, `brightGreen`, `brightYellow`, `brightBlue`, `brightMagenta`, `brightCyan`, `brightWhite`

### Background Colors
- `bgBlack`, `bgRed`, `bgGreen`, `bgYellow`, `bgBlue`, `bgMagenta`, `bgCyan`, `bgWhite`
- `bgBrightBlack`, `bgBrightRed`, `bgBrightGreen`, `bgBrightYellow`, `bgBrightBlue`, `bgBrightMagenta`, `bgBrightCyan`, `bgBrightWhite`

### Modifiers
- `bold`, `dim`, `italic`, `underline`, `blink`, `reverse`, `hidden`, `strikethrough`

## Performance

ansi-aurora is designed to be the fastest ANSI color library available. It achieves this through:

- Pre-computed ANSI escape codes
- Optimized string concatenation
- Minimal function call overhead
- Efficient property access patterns

## Testing

### Unit Tests

Run the basic functionality tests:

```bash
npm test
```

Or run tests directly:

```bash
node tests/test.js
```

### Demo

See the library in action:

```bash
node tests/demo.js
```

## Performance Testing

### Quick Benchmark

Run a basic performance comparison:

```bash
npm run bench
```

Or run it directly:

```bash
node benchmarks/benchmark.js
```

### Comprehensive Performance Tests

Run all performance benchmarks:

```bash
node benchmarks/run-all-benchmarks.js
```

Individual benchmark tests:

```bash
# Basic performance test
node benchmarks/basic-perf-test.js

# Full performance test suite
node benchmarks/full-perf-test.js

# Comprehensive benchmark
node benchmarks/comprehensive-benchmark.js

# Memory usage test
node benchmarks/memory-test.js

# Stress test
node benchmarks/stress-test.js

# Benchmark comparison with other libraries
node benchmarks/benchmark-comparison.js
```

## Benchmark Results

ansi-aurora is designed to be the fastest ANSI color library available. It achieves this through:

## License

MIT
