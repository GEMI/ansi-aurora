import { createAnsiAuroraLazy } from '../index.js';
import aurora from '../index.js';
import bench from 'benchmark';
import chalk from 'chalk';
import kleur from 'kleur';
import colors from 'colors';
import picocolors from 'picocolors';
import ansicolors from 'ansi-colors';
import clicolor from 'cli-color';
import * as colorette from 'colorette';
import * as nanocolors from 'nanocolors';
import yoctocolors from 'yoctocolors';

const eager = aurora;
const lazy = createAnsiAuroraLazy(true);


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
    ` ${a.gray('}')}`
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
    `${a.rainbow ? a.rainbow('🌈 Rainbow text if supported') : a.bold.italic('🌈 Complex styling')}`
  ];
  return mixedContent.join('\n');
};

const nestedTemplatingStress = a => {
  // Extremely complex template with deep nesting and conditional logic
  const user = { name: 'Alice', role: 'admin', active: true, loginCount: 1337 };
  const server = { name: 'prod-01', load: 0.89, memory: 0.76, disk: 0.23 };
  
  const userStatus = user.active 
    ? a.green.bold('ACTIVE') 
    : a.red.bold.blink('INACTIVE');
    
  const serverLoad = server.load > 0.8 
    ? a.bgRed.white.bold(`${(server.load * 100).toFixed(1)}%`)
    : server.load > 0.6 
      ? a.bgYellow.black(`${(server.load * 100).toFixed(1)}%`)
      : a.bgGreen.black(`${(server.load * 100).toFixed(1)}%`);
      
  const memoryBar = '█'.repeat(Math.floor(server.memory * 20)) + '░'.repeat(20 - Math.floor(server.memory * 20));
  
  return `
${a.bold.underline.cyan('=== SYSTEM STATUS DASHBOARD ===')}
${a.gray('┌')}${'─'.repeat(50)}${a.gray('┐')}
${a.gray('│')} ${a.yellow('User:')} ${a.bold.white(user.name)} ${a.dim(`(${user.role})`)} ${userStatus.padEnd(20)} ${a.gray('│')}
${a.gray('│')} ${a.yellow('Logins:')} ${a.cyan.bold(user.loginCount.toLocaleString())} ${a.dim('total sessions').padEnd(25)} ${a.gray('│')}
${a.gray('│')} ${a.yellow('Server:')} ${a.bold.green(server.name)} ${a.dim('Load:')} ${serverLoad.padEnd(15)} ${a.gray('│')}
${a.gray('│')} ${a.yellow('Memory:')} ${a.bgBlue.white(memoryBar)} ${a.white(`${(server.memory*100).toFixed(1)}%`)} ${a.gray('│')}
${a.gray('└')}${'─'.repeat(50)}${a.gray('┘')}`;
};

const largeMixedContentStress = a => {
  // Process a large amount of mixed content with various styling
  const logEntries = [];
  const levels = ['DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'];
  const services = ['auth', 'api', 'db', 'cache', 'queue', 'worker', 'proxy'];
  const ips = ['192.168.1.100', '10.0.0.25', '172.16.0.45', '203.0.113.20'];
  
  for (let i = 0; i < 25; i++) {
    const timestamp = a.dim.gray(`2024-01-0${(i % 9) + 1} ${String(i % 24).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}`);
    const service = a.cyan.bold(`[${services[i % services.length]}]`);
    const level = levels[i % levels.length];
    const ip = a.yellow(ips[i % ips.length]);
    
    let styledLevel;
    switch(level) {
      case 'DEBUG': styledLevel = a.dim.blue(level); break;
      case 'INFO':  styledLevel = a.green.bold(level); break;
      case 'WARN':  styledLevel = a.bgYellow.black.bold(level); break;
      case 'ERROR': styledLevel = a.bgRed.white.bold(level); break;
      case 'FATAL': styledLevel = a.bgMagenta.white.bold.blink(level); break;
    }
    
    const messages = [
      `User authentication ${a.green('successful')} for ${a.cyan.underline('user@example.com')}`,
      `Database query ${a.red('failed')} - ${a.yellow('connection timeout')} after ${a.bold('5000ms')}`,
      `Cache ${a.blue('hit')} for key ${a.italic.magenta('"user:session:abc123"')} - ${a.green('retrieved in 2ms')}`,
      `Rate limit ${a.bgRed.white('exceeded')} for IP ${ip} - ${a.strikethrough('blocked for 60s')}`,
      `Memory usage ${a.yellow('high')} - ${a.bold.red('89.5%')} of ${a.cyan('8GB')} allocated`
    ];
    
    const message = messages[i % messages.length];
    logEntries.push(`${timestamp} ${service} ${styledLevel} ${message}`);
  }
  
  return logEntries.join('\n');
};

const advancedColorFunctionsTest = a => {
  // Test advanced color functions (hex, rgb, hsl, etc.) if available
  if (!a.hex || !a.rgb) {
    // Fallback for libraries that don't support advanced colors
    return `${a.red('Advanced colors not supported')} - ${a.yellow('using fallback colors')}`;
  }
  
  const hexColors = a.hex('#FF5733')('Hex Color #FF5733') + ' ' + 
                   a.bgHex('#33FF57')(a.black('Background Hex'));
  const rgbColors = a.rgb(255, 87, 51)('RGB(255,87,51)') + ' ' +
                   a.bgRgb(51, 255, 87)(a.black('Background RGB'));
                   
  // Note: Some libraries might not support HSL, so we'll use a try-catch approach
  let hslColors = '';
  try {
    if (a.hsl) {
      hslColors = a.hsl(120, 100, 50)('HSL Green') + ' ' + a.bgHsl(240, 100, 50)(a.white('HSL Blue BG'));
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
    const styled = a.bold.underline.red(`Item ${i}`) + ' ' +
                  a.bgGreen.black(`Status: ${i % 2 ? 'OK' : 'FAIL'}`) + ' ' +
                  a.italic.cyan(`Progress: ${((i / 100) * 100).toFixed(1)}%`);
    results.push(styled);
  }
  return results.slice(0, 10).join(' | '); // Only return first 10 to avoid console spam
};

// Benchmark suites as callable runners
function runSimpleTestNesting() {
  new bench.Suite('Simple Test (Nesting)')
    .add('ansi-aurora (eager)', () => simpleStringReplaceTestNesting(eager))
    .add('ansi-aurora (lazy)', () => simpleStringReplaceTestNesting(lazy))
    .add('picocolors  ', () => simpleStringReplaceTestNesting(picocolors))
    .add('nanocolors  ', () => simpleStringReplaceTestNesting(nanocolors))
    .add('yoctocolors ', () => simpleStringReplaceTestNesting(yoctocolors))
    .add('colorette   ', () => simpleStringReplaceTestNesting(colorette))
    .add('chalk       ', () => simpleStringReplaceTestNesting(chalk))
    .add('kleur       ', () => simpleStringReplaceTestNesting(kleur))
    .add('ansi-colors ', () => simpleStringReplaceTestNesting(ansicolors))
    .add('colors      ', () => simpleStringReplaceTestNesting(colors))
    .add('cli-color   ', () => simpleStringReplaceTestNesting(clicolor))
    .on('start', () => console.log('\nStarting: Simple Test (Nesting)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runSimpleTestChaining() {
  new bench.Suite('Simple Test (Chaining)')
    .add('ansi-aurora (eager)', () => simpleStringReplaceTestChaining(eager))
    .add('ansi-aurora (lazy)', () => simpleStringReplaceTestChaining(lazy))
    .add('picocolors  ', () => simpleStringReplaceTestChaining(picocolors))
    .add('nanocolors  ', () => simpleStringReplaceTestChaining(nanocolors))
    .add('yoctocolors ', () => simpleStringReplaceTestChaining(yoctocolors))
    .add('colorette   ', () => simpleStringReplaceTestChaining(colorette))
    .add('chalk       ', () => simpleStringReplaceTestChaining(chalk))
    .add('kleur       ', () => simpleStringReplaceTestChaining(kleur))
    .add('ansi-colors ', () => simpleStringReplaceTestChaining(ansicolors))
    .add('colors      ', () => simpleStringReplaceTestChaining(colors))
    .add('cli-color   ', () => simpleStringReplaceTestChaining(clicolor))
    .on('start', () => console.log('\nStarting: Simple Test (Chaining)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runComplexStyledTestChaining() {
  new bench.Suite('Complex Styled Test (Chaining)')
    .add('ansi-aurora (eager)', () => complexStyledTestChaining(eager))
    .add('ansi-aurora (lazy)', () => complexStyledTestChaining(lazy))
    .add('picocolors  ', () => complexStyledTestChaining(picocolors))
    .add('nanocolors  ', () => complexStyledTestChaining(nanocolors))
    .add('yoctocolors ', () => complexStyledTestChaining(yoctocolors))
    .add('colorette   ', () => complexStyledTestChaining(colorette))
    .add('chalk       ', () => complexStyledTestChaining(chalk))
    .add('kleur       ', () => complexStyledTestChaining(kleur))
    .add('ansi-colors ', () => complexStyledTestChaining(ansicolors))
    .add('colors      ', () => complexStyledTestChaining(colors))
    .add('cli-color   ', () => complexStyledTestChaining(clicolor))
    .on('start', () => console.log('\nStarting: Complex Styled Test (Chaining)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runComplexStyledTestNesting() {
  new bench.Suite('Complex Styled Test (Nesting)')
    .add('ansi-aurora (eager)', () => complexStyledTestNesting(eager))
    .add('ansi-aurora (lazy)', () => complexStyledTestNesting(lazy))
    .add('picocolors  ', () => complexStyledTestNesting(picocolors))
    .add('nanocolors  ', () => complexStyledTestNesting(nanocolors))
    .add('yoctocolors ', () => complexStyledTestNesting(yoctocolors))
    .add('colorette   ', () => complexStyledTestNesting(colorette))
    .add('chalk       ', () => complexStyledTestNesting(chalk))
    .add('kleur       ', () => complexStyledTestNesting(kleur))
    .add('ansi-colors ', () => complexStyledTestNesting(ansicolors))
    .add('colors      ', () => complexStyledTestNesting(colors))
    .add('cli-color   ', () => complexStyledTestNesting(clicolor))
    .on('start', () => console.log('\nStarting: Complex Styled Test (Nesting)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runNestedStringReplaceNesting() {
  new bench.Suite('Nested String Replace (Nesting)')
    .add('ansi-aurora (eager)', () => nestedStringReplaceTestNesting(eager))
    .add('ansi-aurora (lazy)', () => nestedStringReplaceTestNesting(lazy))
    .add('picocolors  ', () => nestedStringReplaceTestNesting(picocolors))
    .add('nanocolors  ', () => nestedStringReplaceTestNesting(nanocolors))
    .add('yoctocolors ', () => nestedStringReplaceTestNesting(yoctocolors))
    .add('colorette   ', () => nestedStringReplaceTestNesting(colorette))
    .add('chalk       ', () => nestedStringReplaceTestNesting(chalk))
    .add('kleur       ', () => nestedStringReplaceTestNesting(kleur))
    .add('ansi-colors ', () => nestedStringReplaceTestNesting(ansicolors))
    .add('colors      ', () => nestedStringReplaceTestNesting(colors))
    .add('cli-color   ', () => nestedStringReplaceTestNesting(clicolor))
    .on('start', () => console.log('\nStarting: Nested String Replace (Nesting)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runNestedStringReplaceChaining() {
  new bench.Suite('Nested String Replace (Chaining)')
    .add('ansi-aurora (eager)', () => nestedStringReplaceTestChaining(eager))
    .add('ansi-aurora (lazy)', () => nestedStringReplaceTestChaining(lazy))
    .add('picocolors  ', () => nestedStringReplaceTestChaining(picocolors))
    .add('nanocolors  ', () => nestedStringReplaceTestChaining(nanocolors))
    .add('yoctocolors ', () => nestedStringReplaceTestChaining(yoctocolors))
    .add('colorette   ', () => nestedStringReplaceTestChaining(colorette))
    .add('chalk       ', () => nestedStringReplaceTestChaining(chalk))
    .add('kleur       ', () => nestedStringReplaceTestChaining(kleur))
    .add('ansi-colors ', () => nestedStringReplaceTestChaining(ansicolors))
    .add('colors      ', () => nestedStringReplaceTestChaining(colors))
    .add('cli-color   ', () => nestedStringReplaceTestChaining(clicolor))
    .on('start', () => console.log('\nStarting: Nested String Replace (Chaining)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runManyStringsChaining() {
  new bench.Suite('Many Strings (Chaining)')
    .add('ansi-aurora (eager)', () => manyStringsTestChaining(eager))
    .add('ansi-aurora (lazy)', () => manyStringsTestChaining(lazy))
    .add('picocolors  ', () => manyStringsTestChaining(picocolors))
    .add('nanocolors  ', () => manyStringsTestChaining(nanocolors))
    .add('yoctocolors ', () => manyStringsTestChaining(yoctocolors))
    .add('colorette   ', () => manyStringsTestChaining(colorette))
    .add('chalk       ', () => manyStringsTestChaining(chalk))
    .add('kleur       ', () => manyStringsTestChaining(kleur))
    .add('ansi-colors ', () => manyStringsTestChaining(ansicolors))
    .add('colors      ', () => manyStringsTestChaining(colors))
    .add('cli-color   ', () => manyStringsTestChaining(clicolor))
    .on('start', () => console.log('\nStarting: Many Strings (Chaining)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runManyStringsNesting() {
  new bench.Suite('Many Strings (Nesting)')
    .add('ansi-aurora (eager)', () => manyStringsTestNesting(eager))
    .add('ansi-aurora (lazy)', () => manyStringsTestNesting(lazy))
    .add('picocolors  ', () => manyStringsTestNesting(picocolors))
    .add('nanocolors  ', () => manyStringsTestNesting(nanocolors))
    .add('yoctocolors ', () => manyStringsTestNesting(yoctocolors))
    .add('colorette   ', () => manyStringsTestNesting(colorette))
    .add('chalk       ', () => manyStringsTestNesting(chalk))
    .add('kleur       ', () => manyStringsTestNesting(kleur))
    .add('ansi-colors ', () => manyStringsTestNesting(ansicolors))
    .add('colors      ', () => manyStringsTestNesting(colors))
    .add('cli-color   ', () => manyStringsTestNesting(clicolor))
    .on('start', () => console.log('\nStarting: Many Strings (Nesting)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runDeeplyNestedNesting() {
  new bench.Suite('Deeply Nested Structures (Nesting)')
    .add('ansi-aurora (eager)', () => deeplyNestedTestNesting(eager))
    .add('ansi-aurora (lazy)', () => deeplyNestedTestNesting(lazy))
    .add('picocolors  ', () => deeplyNestedTestNesting(picocolors))
    .add('colorette   ', () => deeplyNestedTestNesting(colorette))
    .add('yoctocolors ', () => deeplyNestedTestNesting(yoctocolors))
    .add('chalk       ', () => deeplyNestedTestNesting(chalk))
    .add('kleur       ', () => deeplyNestedTestNesting(kleur))
    .add('ansi-colors ', () => deeplyNestedTestNesting(ansicolors))
    .add('colors      ', () => deeplyNestedTestNesting(colors))
    .add('cli-color   ', () => deeplyNestedTestNesting(clicolor))
    .add('nanocolors  ', () => deeplyNestedTestNesting(nanocolors))
    .on('start', () => console.log('\nStarting: Deeply Nested Structures (Nesting)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runDeeplyNestedChaining() {
  new bench.Suite('Deeply Nested Structures (Chaining)')
    .add('ansi-aurora (eager)', () => deeplyNestedTestChaining(eager))
    .add('ansi-aurora (lazy)', () => deeplyNestedTestChaining(lazy))
    .add('picocolors  ', () => deeplyNestedTestChaining(picocolors))
    .add('colorette   ', () => deeplyNestedTestChaining(colorette))
    .add('yoctocolors ', () => deeplyNestedTestChaining(yoctocolors))
    .add('chalk       ', () => deeplyNestedTestChaining(chalk))
    .add('kleur       ', () => deeplyNestedTestChaining(kleur))
    .add('ansi-colors ', () => deeplyNestedTestChaining(ansicolors))
    .add('colors      ', () => deeplyNestedTestChaining(colors))
    .add('cli-color   ', () => deeplyNestedTestChaining(clicolor))
    .add('nanocolors  ', () => deeplyNestedTestChaining(nanocolors))
    .on('start', () => console.log('\nStarting: Deeply Nested Structures (Chaining)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

// ==================== ULTRA COMPLEX STRESS BENCHMARKS ====================

function runStressExtremeChaining() {
  new bench.Suite('STRESS: Extreme Chaining (6+ levels)')
    .add('ansi-aurora (eager)', () => extremeChaining(eager))
    .add('ansi-aurora (lazy)', () => extremeChaining(lazy))
    .add('picocolors  ', () => extremeChaining(picocolors))
    .add('colorette   ', () => extremeChaining(colorette))
    .add('yoctocolors ', () => extremeChaining(yoctocolors))
    .add('chalk       ', () => extremeChaining(chalk))
    .add('kleur       ', () => extremeChaining(kleur))
    .add('ansi-colors ', () => extremeChaining(ansicolors))
    .add('colors      ', () => extremeChaining(colors))
    .add('cli-color   ', () => extremeChaining(clicolor))
    .add('nanocolors  ', () => extremeChaining(nanocolors))
    .on('start', () => console.log('\n🔥 Starting: STRESS - Extreme Chaining (6+ levels)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressRealWorldJson() {
  new bench.Suite('STRESS: Real-world JSON Syntax Highlighting')
    .add('ansi-aurora (eager)', () => realWorldJsonHighlighting(eager))
    .add('ansi-aurora (lazy)', () => realWorldJsonHighlighting(lazy))
    .add('picocolors  ', () => realWorldJsonHighlighting(picocolors))
    .add('colorette   ', () => realWorldJsonHighlighting(colorette))
    // .add('yoctocolors ', () => realWorldJsonHighlighting(yoctocolors))
    // .add('chalk       ', () => realWorldJsonHighlighting(chalk))
    // .add('kleur       ', () => realWorldJsonHighlighting(kleur))
    // .add('ansi-colors ', () => realWorldJsonHighlighting(ansicolors))
    // .add('colors      ', () => realWorldJsonHighlighting(colors))
    // .add('cli-color   ', () => realWorldJsonHighlighting(clicolor))
    // .add('nanocolors  ', () => realWorldJsonHighlighting(nanocolors))
    .on('start', () => console.log('\n📄 Starting: STRESS - Real-world JSON Syntax Highlighting'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressCodeDiff() {
  new bench.Suite('STRESS: Code Diff Simulation')
    .add('ansi-aurora (eager)', () => codeDiffSimulation(eager))
    .add('ansi-aurora (lazy)', () => codeDiffSimulation(lazy))
    .add('picocolors  ', () => codeDiffSimulation(picocolors))
    .add('colorette   ', () => codeDiffSimulation(colorette))
    .add('yoctocolors ', () => codeDiffSimulation(yoctocolors))
    .add('chalk       ', () => codeDiffSimulation(chalk))
    .add('kleur       ', () => codeDiffSimulation(kleur))
    .add('ansi-colors ', () => codeDiffSimulation(ansicolors))
    .add('colors      ', () => codeDiffSimulation(colors))
    .add('cli-color   ', () => codeDiffSimulation(clicolor))
    .add('nanocolors  ', () => codeDiffSimulation(nanocolors))
    .on('start', () => console.log('\n🔧 Starting: STRESS - Code Diff Simulation'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressProgressBar() {
  new bench.Suite('STRESS: Complex Progress Bar')
    .add('ansi-aurora (eager)', () => progressBarComplex(eager))
    .add('ansi-aurora (lazy)', () => progressBarComplex(lazy))
    .add('picocolors  ', () => progressBarComplex(picocolors))
    .add('colorette   ', () => progressBarComplex(colorette))
    .add('yoctocolors ', () => progressBarComplex(yoctocolors))
    .add('chalk       ', () => progressBarComplex(chalk))
    .add('kleur       ', () => progressBarComplex(kleur))
    .add('ansi-colors ', () => progressBarComplex(ansicolors))
    .add('colors      ', () => progressBarComplex(colors))
    .add('cli-color   ', () => progressBarComplex(clicolor))
    .add('nanocolors  ', () => progressBarComplex(nanocolors))
    .on('start', () => console.log('\n📊 Starting: STRESS - Complex Progress Bar'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressUnicode() {
  new bench.Suite('STRESS: Unicode & Emojis')
    .add('ansi-aurora (eager)', () => unicodeAndEmojisStress(eager))
    .add('ansi-aurora (lazy)', () => unicodeAndEmojisStress(lazy))
    .add('picocolors  ', () => unicodeAndEmojisStress(picocolors))
    .add('colorette   ', () => unicodeAndEmojisStress(colorette))
    .add('yoctocolors ', () => unicodeAndEmojisStress(yoctocolors))
    .add('chalk       ', () => unicodeAndEmojisStress(chalk))
    .add('kleur       ', () => unicodeAndEmojisStress(kleur))
    .add('ansi-colors ', () => unicodeAndEmojisStress(ansicolors))
    .add('colors      ', () => unicodeAndEmojisStress(colors))
    .add('cli-color   ', () => unicodeAndEmojisStress(clicolor))
    .add('nanocolors  ', () => unicodeAndEmojisStress(nanocolors))
    .on('start', () => console.log('\n🌍 Starting: STRESS - Unicode & Emojis'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressDashboard() {
  new bench.Suite('STRESS: Complex Dashboard Template')
    .add('ansi-aurora (eager)', () => nestedTemplatingStress(eager))
    .add('ansi-aurora (lazy)', () => nestedTemplatingStress(lazy))
    .add('picocolors  ', () => nestedTemplatingStress(picocolors))
    .add('colorette   ', () => nestedTemplatingStress(colorette))
    .add('yoctocolors ', () => nestedTemplatingStress(yoctocolors))
    .add('chalk       ', () => nestedTemplatingStress(chalk))
    .add('kleur       ', () => nestedTemplatingStress(kleur))
    .add('ansi-colors ', () => nestedTemplatingStress(ansicolors))
    .add('colors      ', () => nestedTemplatingStress(colors))
    .add('cli-color   ', () => nestedTemplatingStress(clicolor))
    .add('nanocolors  ', () => nestedTemplatingStress(nanocolors))
    .on('start', () => console.log('\n📋 Starting: STRESS - Complex Dashboard Template'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressLargeMixed() {
  new bench.Suite('STRESS: Large Mixed Content (25 log entries)')
    .add('ansi-aurora (eager)', () => largeMixedContentStress(eager))
    .add('ansi-aurora (lazy)', () => largeMixedContentStress(lazy))
    .add('picocolors  ', () => largeMixedContentStress(picocolors))
    .add('colorette   ', () => largeMixedContentStress(colorette))
    .add('yoctocolors ', () => largeMixedContentStress(yoctocolors))
    .add('chalk       ', () => largeMixedContentStress(chalk))
    .add('kleur       ', () => largeMixedContentStress(kleur))
    .add('ansi-colors ', () => largeMixedContentStress(ansicolors))
    .add('colors      ', () => largeMixedContentStress(colors))
    .add('cli-color   ', () => largeMixedContentStress(clicolor))
    .add('nanocolors  ', () => largeMixedContentStress(nanocolors))
    .on('start', () => console.log('\n📦 Starting: STRESS - Large Mixed Content (25 log entries)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressAdvancedColors() {
  new bench.Suite('STRESS: Advanced Color Functions (Hex/RGB/HSL)')
    .add('ansi-aurora (eager)', () => advancedColorFunctionsTest(eager))
    .add('ansi-aurora (lazy)', () => advancedColorFunctionsTest(lazy))
    .add('picocolors  ', () => advancedColorFunctionsTest(picocolors))
    .add('colorette   ', () => advancedColorFunctionsTest(colorette))
    .add('yoctocolors ', () => advancedColorFunctionsTest(yoctocolors))
    .add('chalk       ', () => advancedColorFunctionsTest(chalk))
    .add('kleur       ', () => advancedColorFunctionsTest(kleur))
    .add('ansi-colors ', () => advancedColorFunctionsTest(ansicolors))
    .add('colors      ', () => advancedColorFunctionsTest(colors))
    .add('cli-color   ', () => advancedColorFunctionsTest(clicolor))
    .add('nanocolors  ', () => advancedColorFunctionsTest(nanocolors))
    .on('start', () => console.log('\n🎨 Starting: STRESS - Advanced Color Functions (Hex/RGB/HSL)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

function runStressMemoryPressure() {
  new bench.Suite('STRESS: Memory Pressure (100 styled strings)')
    .add('ansi-aurora (eager)', () => memoryPressureTest(eager))
    .add('ansi-aurora (lazy)', () => memoryPressureTest(lazy))
    .add('picocolors  ', () => memoryPressureTest(picocolors))
    .add('colorette   ', () => memoryPressureTest(colorette))
    .add('yoctocolors ', () => memoryPressureTest(yoctocolors))
    .add('chalk       ', () => memoryPressureTest(chalk))
    .add('kleur       ', () => memoryPressureTest(kleur))
    .add('ansi-colors ', () => memoryPressureTest(ansicolors))
    .add('colors      ', () => memoryPressureTest(colors))
    .add('cli-color   ', () => memoryPressureTest(clicolor))
    .add('nanocolors  ', () => memoryPressureTest(nanocolors))
    .on('start', () => console.log('\n🧠 Starting: STRESS - Memory Pressure (100 styled strings)'))
    .on('cycle', ({ target: { name, hz } }) =>
      console.log(`${name.padEnd(12)} ${Math.floor(hz).toLocaleString()} ops/sec`)
    )
    .on('complete', () => console.log('\n'))
    .run();
}

// Select which suites to run (comment out entries to skip)
const enabledSuites = [
  'simpleTestNesting',
  'simpleTestChaining',
  'complexStyledTestChaining',
  'complexStyledTestNesting',
  'nestedStringReplaceNesting',
  'nestedStringReplaceChaining',
  'manyStringsChaining',
  'manyStringsNesting',
  'deeplyNestedNesting',
  'deeplyNestedChaining',
  'stressExtremeChaining',
  'stressRealWorldJson',
  'stressCodeDiff',
  'stressProgressBar',
  'stressUnicode',
  'stressDashboard',
  'stressLargeMixed',
  'stressAdvancedColors',
  'stressMemoryPressure',
];

const RUNNERS = {
  simpleTestNesting: runSimpleTestNesting,
  simpleTestChaining: runSimpleTestChaining,
  complexStyledTestChaining: runComplexStyledTestChaining,
  complexStyledTestNesting: runComplexStyledTestNesting,
  nestedStringReplaceNesting: runNestedStringReplaceNesting,
  nestedStringReplaceChaining: runNestedStringReplaceChaining,
  manyStringsChaining: runManyStringsChaining,
  manyStringsNesting: runManyStringsNesting,
  deeplyNestedNesting: runDeeplyNestedNesting,
  deeplyNestedChaining: runDeeplyNestedChaining,
  stressExtremeChaining: runStressExtremeChaining,
  stressRealWorldJson: runStressRealWorldJson,
  stressCodeDiff: runStressCodeDiff,
  stressProgressBar: runStressProgressBar,
  stressUnicode: runStressUnicode,
  stressDashboard: runStressDashboard,
  stressLargeMixed: runStressLargeMixed,
  stressAdvancedColors: runStressAdvancedColors,
  stressMemoryPressure: runStressMemoryPressure,
};

for (const key of enabledSuites) {
  const fn = RUNNERS[key];
  if (typeof fn === 'function') fn();
}
