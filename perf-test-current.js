import * as c from './index.js';

console.log('🚀 PERFORMANCE TEST - Current ansi-aurora');
console.log('=' .repeat(50));

const iterations = 1000000;

// Test 1: Simple colors
console.log('\n📊 Testing: Simple Colors');
const start1 = performance.now();
for (let i = 0; i < iterations; i++) {
  c.red('test');
  c.blue('test');
  c.green('test');
}
const end1 = performance.now();
const opsPerSec1 = Math.round((iterations * 3) / ((end1 - start1) / 1000));
console.log(`✅ Simple colors: ${opsPerSec1.toLocaleString()} ops/sec`);

// Test 2: Modifiers
console.log('\n📊 Testing: Modifiers');
const start2 = performance.now();
for (let i = 0; i < iterations; i++) {
  c.bold('test');
  c.italic('test');
  c.underline('test');
}
const end2 = performance.now();
const opsPerSec2 = Math.round((iterations * 3) / ((end2 - start2) / 1000));
console.log(`✅ Modifiers: ${opsPerSec2.toLocaleString()} ops/sec`);

// Test 3: Mixed operations
console.log('\n📊 Testing: Mixed Operations');
const start3 = performance.now();
for (let i = 0; i < iterations; i++) {
  c.red(c.bold('test'));
  c.blue(c.italic('test'));
  c.green(c.underline('test'));
}
const end3 = performance.now();
const opsPerSec3 = Math.round((iterations * 3) / ((end3 - start3) / 1000));
console.log(`✅ Mixed operations: ${opsPerSec3.toLocaleString()} ops/sec`);

// Test 4: Edge cases (falsy values)
console.log('\n📊 Testing: Edge Cases (Falsy Values)');
const start4 = performance.now();
for (let i = 0; i < iterations; i++) {
  c.red('');
  c.blue(undefined);
  c.green(null);
}
const end4 = performance.now();
const opsPerSec4 = Math.round((iterations * 3) / ((end4 - start4) / 1000));
console.log(`✅ Edge cases: ${opsPerSec4.toLocaleString()} ops/sec`);

console.log('\n' + '=' .repeat(50));
console.log('🎯 Performance Summary:');
console.log(`   Simple colors: ${opsPerSec1.toLocaleString()} ops/sec`);
console.log(`   Modifiers: ${opsPerSec2.toLocaleString()} ops/sec`);
console.log(`   Mixed operations: ${opsPerSec3.toLocaleString()} ops/sec`);
console.log(`   Edge cases: ${opsPerSec4.toLocaleString()} ops/sec`);
console.log('=' .repeat(50));
