// Benchmark scenarios. Every scenario is `a => string` where `a` is a color library instance.
//
// Rules (see benchmarks/benchmark.js for why):
// - Keep this module self-contained (no imports): the harness re-evaluates its source with
//   literal arguments wrapped in an opaque function so V8 cannot constant-fold the work away.
// - Scenarios whose output changes between calls must be tagged 'stateful'.
//
// The first 19 scenarios are the original ones from the old benchmarks/benchmark.js, unchanged
// (hence the lint exceptions below, which that code already needed).
/* eslint-disable no-unused-vars, prefer-template */

const simpleStringReplaceTestNesting = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} `;
};

const simpleStringReplaceTestChaining = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan('INFO')}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')} `;
};

const complexStyledTestChaining = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} [${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')} `;
};

const complexStyledTestNesting = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} [${a.cyan(a.bold('INFO'))}] ${a.gray(a.underline(ts))} ${a.green(a.bgRed('Server started'))} on ${a.yellow('http://localhost:3000')} `;
};

const deeplyNestedTestNesting = a => {
  const ts = a.gray('2025-01-01 12:34:56');
  const scope = a.magenta('[db]');
  const level = a.bold(a.underline(a.red('ERROR')));
  const msg = a.bold('Failed to connect to database');
  const header = `${ts} ${scope} ${level} ${msg}`;

  const detail = `host=${a.yellow('db.prod.internal')} port=${a.yellow('5432')} user=${a.cyan('service')}`;
  const hint = a.dim('Retrying in ') + a.bold(a.yellow('5s')) + a.dim(' ...');
  const caret = a.dim('    at ') + a.bold(a.cyan('connect (src/db.ts:42:13)'));

  return `${header}\n  ${detail}\n  ${hint}\n  ${caret}`;
};

const deeplyNestedTestChaining = a => {
  const ts = a.gray('2025-01-01 12:34:56');
  const scope = a.magenta('[db]');
  const level = a.bold.underline.red('ERROR');
  const msg = a.bold('Failed to connect to database');
  const header = `${ts} ${scope} ${level} ${msg}`;

  const detail = `host=${a.yellow('db.prod.internal')} port=${a.yellow('5432')} user=${a.cyan('service')}`;
  const hint = a.dim('Retrying in ') + a.bold.yellow('5s') + a.dim(' ...');
  const caret = a.dim('    at ') + a.bold.cyan('connect (src/db.ts:42:13)');

  return `${header}\n  ${detail}\n  ${hint}\n  ${caret}`;
};

const nestedStringReplaceTestNesting = a => {
  const user = 'alice';
  const action = 'logged in';
  const ip = '192.168.1.100';
  return `[${a.underline(`${a.blue('AUTH')}] ${a.gray('user')} ${a.bold(a.green(user))}`)} ${a.gray('action')} ${a.bold(a.cyan(action))} ${a.gray('from')} ${a.yellow(ip)}`;
};

const nestedStringReplaceTestChaining = a => {
  const user = 'alice';
  const action = 'logged in';
  const ip = '192.168.1.100';
  return `[${a.underline(`${a.blue('AUTH')}] ${a.gray('user')} ${a.bold.green(user)}`)} ${a.gray('action')} ${a.bold.cyan(action)} ${a.gray('from')} ${a.yellow(ip)}`;
};

const manyStringsTestChaining = a => {
  const lines = [
    `${a.gray('12:00:00')} ${a.bold.magenta('GET')} /health ${a.green('200')} ${a.gray('3ms')}`,
    `${a.gray('12:00:01')} ${a.underline.blue('POST')} /api/login ${a.bgYellow.black('302')} ${a.dim('15ms')}`,
    `${a.gray('12:00:02')} ${a.inverse.cyan('GET')} /api/data ${a.bgRed.white('500')} ${a.italic.gray('21ms')}`,
    `${a.gray('12:00:03')} ${a.bold.bgMagenta.white('PUT')} /api/user ${a.bgGreen.black('201')} ${a.strikethrough.red('7ms')}`,
    `${a.gray('12:00:04')} ${a.yellowBright('DELETE')} /api/item ${a.bold.redBright('404')} ${a.bgBlue.white('12ms')}`,
    `${a.gray('12:00:05')} ${a.bgCyan.black('PATCH')} /api/settings ${a.greenBright('204')} ${a.hidden('0ms')}`,
    `${a.gray('12:00:06')} ${a.bold.underline.redBright('HEAD')} /api/status ${a.bgWhite.black('301')} ${a.dim.blue('5ms')}`,
    `${a.gray('12:00:07')} ${a.bgGray.white('OPTIONS')} /api/help ${a.yellowBright('200')} ${a.bold.green('2ms')}`,
    `${a.gray('12:00:08')} ${a.bold.inverse.bgBlue.white('TRACE')} /api/debug ${a.magentaBright('418')} ${a.italic.cyan('42ms')}`,
  ];
  return lines.join('\n');
};

const manyStringsTestNesting = a => {
  const lines = [
    `${a.gray('12:00:00')} ${a.bold(a.magenta('GET'))} /health ${a.green('200')} ${a.gray('3ms')}`,
    `${a.gray('12:00:01')} ${a.underline(a.blue('POST'))} /api/login ${a.bgYellow(a.black('302'))} ${a.dim('15ms')}`,
    `${a.gray('12:00:02')} ${a.inverse(a.cyan('GET'))} /api/data ${a.bgRed(a.white('500'))} ${a.italic(a.gray('21ms'))}`,
    `${a.gray('12:00:03')} ${a.bold(a.bgMagenta(a.white('PUT')))} /api/user ${a.bgGreen(a.black('201'))} ${a.strikethrough(a.red('7ms'))}`,
    `${a.gray('12:00:04')} ${a.yellowBright('DELETE')} /api/item ${a.bold(a.redBright('404'))} ${a.bgBlue(a.white('12ms'))}`,
    `${a.gray('12:00:05')} ${a.bgCyan(a.black('PATCH'))} /api/settings ${a.greenBright('204')} ${a.hidden('0ms')}`,
    `${a.gray('12:00:06')} ${a.bold(a.underline(a.redBright('HEAD')))} /api/status ${a.bgWhite(a.black('301'))} ${a.dim(a.blue('5ms'))}`,
    `${a.gray('12:00:07')} ${a.bgGray(a.white('OPTIONS'))} /api/help ${a.yellowBright('200')} ${a.bold(a.green('2ms'))}`,
    `${a.gray('12:00:08')} ${a.bold(a.inverse(a.bgBlue(a.white('TRACE'))))} /api/debug ${a.magentaBright('418')} ${a.italic(a.cyan('42ms'))}`,
  ];
  return lines.join('\n');
};

// ==================== ULTRA COMPLEX STRESS TESTS ====================

const extremeChaining = a => {
  // Test extreme chaining depth (6+ levels)
  const header = a.bold.underline.italic.bgRed.white.blink('CRITICAL ALERT');
  const user = a.inverse.strikethrough.dim.cyan.bgYellow.black('admin@example.com');
  const action = a.bold.italic.underline.redBright.bgWhite.black('UNAUTHORIZED_ACCESS');
  const location = a.dim.strikethrough.greenBright.bgMagenta.white('192.168.1.1');

  return `[${header}] User ${user} performed ${action} from ${location}`;
};

const realWorldJsonHighlighting = a => {
  // Simulate JSON syntax highlighting with complex nesting
  const json = `{
  ${a.cyan('"users"')}: [
    {
      ${a.cyan('"id"')}: ${a.yellow('1')},
      ${a.cyan('"name"')}: ${a.green('"John Doe"')},
      ${a.cyan('"email"')}: ${a.green('"john@example.com"')},
      ${a.cyan('"status"')}: ${a.green('"active"')},
      ${a.cyan('"roles"')}: [${a.green('"admin"')}, ${a.green('"user"')}],
      ${a.cyan('"metadata"')}: {
        ${a.cyan('"created"')}: ${a.green('"2024-01-01T00:00:00Z"')},
        ${a.cyan('"lastLogin"')}: ${a.yellow('null')},
        ${a.cyan('"permissions"')}: {
          ${a.cyan('"read"')}: ${a.magenta('true')},
          ${a.cyan('"write"')}: ${a.magenta('false')},
          ${a.cyan('"delete"')}: ${a.red('false')}
        }
      }
    }
  ]
}`;
  return json;
};

const codeDiffSimulation = a => {
  // Simulate a complex code diff with multiple colors and backgrounds
  const lines = [
    `${a.gray('@@')} ${a.cyan('-15,7')} ${a.cyan('+15,8')} ${a.gray('@@')} ${a.bold('function authenticate(user) {')}`,
    `   ${a.gray('const token = generateToken(user);')}`,
    `${a.bgRed.white('-  if (!token) {')}`,
    `${a.bgRed.white('-    throw new Error("Token generation failed");')}`,
    `${a.bgRed.white('-  }')}`,
    `${a.bgGreen.black('+  if (!token || !validateToken(token)) {')}`,
    `${a.bgGreen.black('+    logger.error("Authentication failed for user:", user.email);')}`,
    `${a.bgGreen.black('+    throw new AuthenticationError("Invalid credentials");')}`,
    `${a.bgGreen.black('+  }')}`,
    `   ${a.gray('return { user, token, expiresAt: Date.now() + 3600000 };')}`,
    ` ${a.gray('}')}`,
  ];
  return lines.join('\n');
};

const progressBarComplex = a => {
  // Simulate a complex progress bar with multiple elements
  const percent = 67;
  const filled = Math.floor(percent / 2);
  const empty = 50 - filled;

  const bar = a.bgGreen.black('█'.repeat(filled)) + a.bgGray.white('░'.repeat(empty));
  const percentage = a.bold.cyan(`${percent}%`);
  const status = a.italic.yellow('Processing large dataset...');
  const speed = a.dim.magenta('1.2MB/s');
  const eta = a.underline.green('ETA: 2m 34s');
  const current = a.bold.white('834MB');
  const total = a.dim.white('1.2GB');

  return `[${bar}] ${percentage} ${status} ${speed} ${eta} (${current}/${total})`;
};

const unicodeAndEmojisStress = a => {
  // Test with unicode characters, emojis, and complex text
  const symbols = '⚠️🔥💀⚡🎯🚀💥⭐';
  const languages = ['English', 'Español', '中文', '日本語', 'العربية', 'Русский'];
  const mixedContent = [
    `${a.red.bold('⚠️ WARNING:')} ${a.yellow('System overload detected')} ${a.green('✅')}`,
    `${a.blue('🌐 Languages:')} ${languages.map(lang => a.cyan.underline(lang)).join(' | ')}`,
    `${a.magenta('🔢 Unicode:')} ${a.bgYellow.black('ñáéíóú')} ${a.bgCyan.red('αβγδε')} ${a.bgMagenta.white('你好世界')}`,
    `${a.rainbow ? a.rainbow('🌈 Rainbow text if supported') : a.bold.italic('🌈 Complex styling')}`,
  ];
  return mixedContent.join('\n');
};

const nestedTemplatingStress = a => {
  // Extremely complex template with deep nesting and conditional logic
  const user = { name: 'Alice', role: 'admin', active: true, loginCount: 1337 };
  const server = { name: 'prod-01', load: 0.89, memory: 0.76, disk: 0.23 };

  const userStatus = user.active ? a.green.bold('ACTIVE') : a.red.bold.blink('INACTIVE');

  const serverLoad =
    server.load > 0.8
      ? a.bgRed.white.bold(`${(server.load * 100).toFixed(1)}%`)
      : server.load > 0.6
        ? a.bgYellow.black(`${(server.load * 100).toFixed(1)}%`)
        : a.bgGreen.black(`${(server.load * 100).toFixed(1)}%`);

  const memoryBar =
    '█'.repeat(Math.floor(server.memory * 20)) + '░'.repeat(20 - Math.floor(server.memory * 20));

  return `
${a.bold.underline.cyan('=== SYSTEM STATUS DASHBOARD ===')}
${a.gray('┌')}${'─'.repeat(50)}${a.gray('┐')}
${a.gray('│')} ${a.yellow('User:')} ${a.bold.white(user.name)} ${a.dim(`(${user.role})`)} ${userStatus.padEnd(20)} ${a.gray('│')}
${a.gray('│')} ${a.yellow('Logins:')} ${a.cyan.bold(user.loginCount.toLocaleString())} ${a.dim('total sessions').padEnd(25)} ${a.gray('│')}
${a.gray('│')} ${a.yellow('Server:')} ${a.bold.green(server.name)} ${a.dim('Load:')} ${serverLoad.padEnd(15)} ${a.gray('│')}
${a.gray('│')} ${a.yellow('Memory:')} ${a.bgBlue.white(memoryBar)} ${a.white(`${(server.memory * 100).toFixed(1)}%`)} ${a.gray('│')}
${a.gray('└')}${'─'.repeat(50)}${a.gray('┘')}`;
};

const largeMixedContentStress = a => {
  // Process a large amount of mixed content with various styling (nested API only)
  const logEntries = [];
  const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
  const services = ['auth', 'api', 'db', 'cache', 'queue', 'worker', 'proxy'];
  const ips = ['192.168.1.100', '10.0.0.25', '172.16.0.45', '203.0.113.20'];

  for (let i = 0; i < 25; i++) {
    const timestamp = a.dim(
      a.gray(
        `2024-01-0${(i % 9) + 1} ${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`
      )
    );
    const service = a.cyan(a.bold(`[${services[i % services.length]}]`));
    const level = levels[i % levels.length];
    const ip = a.yellow(ips[i % ips.length]);

    let styledLevel;
    switch (level) {
      case 'DEBUG':
        styledLevel = a.dim(a.blue(level));
        break;
      case 'INFO':
        styledLevel = a.green(a.bold(level));
        break;
      case 'WARN':
        styledLevel = a.bgYellow(a.black(a.bold(level)));
        break;
      case 'ERROR':
        styledLevel = a.bgRed(a.white(a.bold(level)));
        break;
      case 'FATAL':
        styledLevel = a.bgMagenta(a.white(a.bold(a.blink(level))));
        break;
    }

    const messages = [
      `User authentication ${a.green('successful')} for ${a.cyan(a.underline('user@example.com'))}`,
      `Database query ${a.red('failed')} - ${a.yellow('connection timeout')} after ${a.bold('5000ms')}`,
      `Cache ${a.blue('hit')} for key ${a.italic(a.magenta('"user:session:abc123"'))} - ${a.green('retrieved in 2ms')}`,
      `Rate limit ${a.bgRed(a.white('exceeded'))} for IP ${ip} - ${a.strikethrough('blocked for 60s')}`,
      `Memory usage ${a.yellow('high')} - ${a.bold(a.red('89.5%'))} of ${a.cyan('8GB')} allocated`,
    ];

    const message = messages[i % messages.length];
    logEntries.push(`${timestamp} ${service} ${styledLevel} ${message}`);
  }

  return logEntries.join('\n');
};

const advancedColorFunctionsTest = a => {
  const hexColors =
    a.hex('#FF5733')('Hex Color #FF5733') + ' ' + a.bgHex('#33FF57')(a.black('Background Hex'));
  const rgbColors =
    a.rgb(255, 87, 51)('RGB(255,87,51)') + ' ' + a.bgRgb(51, 255, 87)(a.black('Background RGB'));

  // Note: Some libraries might not support HSL, so we'll use a try-catch approach
  let hslColors = '';
  try {
    if (a.hsl) {
      hslColors =
        a.hsl(120, 100, 50)('HSL Green') + ' ' + a.bgHsl(240, 100, 50)(a.white('HSL Blue BG'));
    }
  } catch (e) {
    hslColors = a.green('HSL Green') + ' ' + a.bgBlue.white('HSL Blue BG');
  }

  return `${hexColors}\n${rgbColors}\n${hslColors}`;
};

const memoryPressureTest = a => {
  // Create many styled strings to test memory usage and performance
  const results = [];
  for (let i = 0; i < 100; i++) {
    const styled =
      a.bold.underline.red(`Item ${i}`) +
      ' ' +
      a.bgGreen.black(`Status: ${i % 2 ? 'OK' : 'FAIL'}`) +
      ' ' +
      a.italic.cyan(`Progress: ${((i / 100) * 100).toFixed(1)}%`);
    results.push(styled);
  }
  return results.join(' | ');
};

// ---- From the old benchmarks/chained-benchmark.js and simple-benchmark.js ----

const shortLineNesting = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.bold(a.cyan('INFO'))}] ${a.gray(ts)} ${a.green('Server started')} on ${a.yellow('http://localhost:3000')}`;
};

const shortLineChaining = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan.bold('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')}`;
};

const shortLineChaining3 = a => {
  const ts = '2025-01-01 12:34:56';
  return `[${a.cyan.bold.underline('INFO')}] ${a.gray.underline(ts)} ${a.green.bgRed('Server started')} on ${a.yellow('http://localhost:3000')}`;
};

const gitDiff = a =>
  [
    a.red(a.bold('diff --git a/package.json b/package.json')),
    `a.red( ${a.cyan(a.red('--- a/package.json'))} )`,
    a.cyan('+++ b/package.json'),
    a.magenta('@@ -1,10 +1,11 @@'),
    a.red('- "version": "1.0.0"'),
    a.green('+ "version": "1.1.0"'),
    ' "name": "my-package"',
  ].join('\n');

// ---- Added: per-call overhead, deep nesting/chaining, repeated inner closes, varying input ----

const hotSingle = a => a.red('test');
const hotNested3 = a => a.red(a.bold(a.underline('test')));
const hotChain3 = a => a.red.bold.underline('test');

// A colored line that contains several segments of the same color group, so the outer style
// must re-open after every inner close (the multi-occurrence replace path).
const multiSegmentLine = a => {
  const user = 'alice';
  const path = '/api/v1/items';
  return a.yellow(
    `${a.cyan(user)} requested ${a.green(path)} via ${a.magenta('GET')} -> ${a.red('500')}`
  );
};

// Inputs that change on every call: nothing can be cached or folded.
let counter = 0;
const dynamicLogLine = a => {
  const i = ++counter;
  return `${a.gray(`12:00:${i % 60}`)} ${a.cyan('INFO')} ${a.green(`request #${i} served`)} ${a.yellow(a.bold(`${(i * 7) % 1000}ms`))}`;
};

// The same line as dynamicLogLine, pre-built with compile() where the library has it (libraries
// without it, and older versions of ansi-aurora, format the line the normal way).
// `c` is the same instance as `a`: the harness wraps every `a.x(identifier)` argument in an opaque
// lookup, which only the uncompiled function would pay on every call. The arguments are already
// different on every call, so only the literal needs the wrapper.
let compiledLine;
const compiledLogLine = a => {
  const c = a;
  compiledLine ??= (a.compile ?? (f => f))(
    (time, msg, ms) => `${c.gray(time)} ${a.cyan('INFO')} ${c.green(msg)} ${c.yellow(c.bold(ms))}`
  );
  const i = ++counter;
  return compiledLine(`12:00:${i % 60}`, `request #${i} served`, `${(i * 7) % 1000}ms`);
};

// Dynamic colors whose arguments change on every call (a gradient, a heat map): the color itself
// cannot be folded into the call site, unlike in advancedColorFunctionsTest.
const gradientLine = a => {
  const i = ++counter;
  const fg = a.rgb(i & 255, (i * 3) & 255, 128);
  const bg = a.bgRgb(64, i & 255, (i * 7) & 255);
  const hue = a.hsl(i % 360, 100, 50);
  return `${fg('gradient')} ${bg(' cell ')} ${hue('hue')}`;
};

// Chains around text that is already styled (every style of the chain has to re-open after the
// inner close codes), plus a chain of two styles that share a close code.
const chainOverStyledText = a => {
  const user = 'alice';
  const path = '/api/v1/items';
  const request = a.bold.underline(`${a.cyan(user)} requested ${a.green(path)}`);
  const result = a.dim.italic.bgBlue(`${a.red('500')} after ${a.yellow('31ms')}`);
  return `${request} ${result} ${a.bold.dim('slow')}`;
};

export const SCENARIOS = {
  simpleStringReplaceTestNesting,
  simpleStringReplaceTestChaining,
  complexStyledTestChaining,
  complexStyledTestNesting,
  deeplyNestedTestNesting,
  deeplyNestedTestChaining,
  nestedStringReplaceTestNesting,
  nestedStringReplaceTestChaining,
  manyStringsTestChaining,
  manyStringsTestNesting,
  extremeChaining,
  realWorldJsonHighlighting,
  codeDiffSimulation,
  progressBarComplex,
  unicodeAndEmojisStress,
  nestedTemplatingStress,
  largeMixedContentStress,
  advancedColorFunctionsTest,
  memoryPressureTest,
  shortLineNesting,
  shortLineChaining,
  shortLineChaining3,
  gitDiff,
  hotSingle,
  hotNested3,
  hotChain3,
  multiSegmentLine,
  dynamicLogLine,
  compiledLogLine,
  gradientLine,
  chainOverStyledText,
};

// Tags let you run a subset: --scenarios=tag:chaining
export const TAGS = {
  simpleStringReplaceTestNesting: ['nesting'],
  simpleStringReplaceTestChaining: ['chaining'],
  complexStyledTestChaining: ['chaining'],
  complexStyledTestNesting: ['nesting'],
  deeplyNestedTestNesting: ['nesting'],
  deeplyNestedTestChaining: ['chaining'],
  nestedStringReplaceTestNesting: ['nesting'],
  nestedStringReplaceTestChaining: ['chaining'],
  manyStringsTestChaining: ['chaining'],
  manyStringsTestNesting: ['nesting'],
  extremeChaining: ['chaining', 'stress'],
  realWorldJsonHighlighting: ['nesting', 'stress'],
  codeDiffSimulation: ['chaining', 'stress'],
  progressBarComplex: ['chaining', 'stress'],
  unicodeAndEmojisStress: ['chaining', 'stress'],
  nestedTemplatingStress: ['chaining', 'stress'],
  largeMixedContentStress: ['nesting', 'stress'],
  advancedColorFunctionsTest: ['color-functions', 'stress'],
  memoryPressureTest: ['chaining', 'stress'],
  shortLineNesting: ['nesting', 'simple'],
  shortLineChaining: ['chaining', 'simple'],
  shortLineChaining3: ['chaining', 'simple'],
  gitDiff: ['nesting', 'simple'],
  hotSingle: ['hot'],
  hotNested3: ['hot', 'nesting'],
  hotChain3: ['hot', 'chaining'],
  multiSegmentLine: ['nesting'],
  dynamicLogLine: ['nesting', 'stateful'],
  compiledLogLine: ['nesting', 'stateful', 'compile'],
  gradientLine: ['color-functions', 'stateful'],
  chainOverStyledText: ['chaining', 'nesting'],
};
