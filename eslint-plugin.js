// ESLint plugin for ansi-aurora.
//
//   import auroraPlugin from 'ansi-aurora/eslint-plugin.js';
//   export default [{ plugins: { aurora: auroraPlugin }, rules: { 'aurora/prefer-chain': 'warn' } }];
//
// prefer-chain: `aurora.red(aurora.bold(text))` builds the bold string, then searches and wraps it
// again for red. `aurora.red.bold(text)` gives the same string in one call, about twice as fast.
// The rule rewrites nested calls into chains (`eslint --fix`), but only where the output is
// guaranteed to stay exactly the same:
//   - two styles in total: always;
//   - more than two: only around a plain string or number literal, and only when no two styles
//     share a close code (bold/dim, two foreground colors, two backgrounds).
import { createAurora } from './index.js';

const colors = createAurora({ level: 3 });
// style name -> close code; anything that is not a style (hex, level, stripColor...) is absent
const CLOSE = new Map(
  Object.entries(colors)
    .filter(([, value]) => typeof value === 'function' && typeof value.close === 'string')
    .map(([name, formatter]) => [name, formatter.close])
);

const INSTANCE_EXPORTS = new Set(['default', 'aurora', 'auroraStdout', 'auroraStderr']);
const FACTORY_EXPORTS = new Set(['createAurora', 'createAnsiAuroraLazy']);

// `a.red.bold` -> { base: 'a', styles: ['red', 'bold'] }; null for anything else
function readChain(callee, instances) {
  const styles = [];
  let node = callee;
  while (node.type === 'MemberExpression') {
    if (node.computed || node.optional || node.property.type !== 'Identifier') return null;
    if (!CLOSE.has(node.property.name)) return null;
    styles.unshift(node.property.name);
    node = node.object;
  }
  if (node.type !== 'Identifier' || !instances.has(node.name) || styles.length === 0) return null;
  return { base: node.name, styles };
}

const onlyArgument = call =>
  call.type === 'CallExpression' &&
  !call.optional &&
  call.arguments.length === 1 &&
  call.arguments[0].type !== 'SpreadElement'
    ? call.arguments[0]
    : null;

// Text that certainly has no escape code in it and is not empty
const isPlainLiteral = node =>
  node.type === 'Literal' &&
  (typeof node.value === 'number' ||
    (typeof node.value === 'string' && node.value !== '' && !node.value.includes('\x1b')));

const preferChain = {
  meta: {
    type: 'suggestion',
    fixable: 'code',
    docs: { description: 'use a chain (red.bold(x)) instead of nested calls (red(bold(x)))' },
    messages: { chain: 'Use {{chain}}(...) instead of nested calls: same output, one call.' },
    schema: [
      {
        type: 'object',
        properties: {
          // extra variable names that hold an ansi-aurora instance
          instances: { type: 'array', items: { type: 'string' } },
          // module names to treat as ansi-aurora (e.g. a local wrapper that re-exports it)
          modules: { type: 'array', items: { type: 'string' } },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const options = context.options[0] ?? {};
    const modules = new Set(['ansi-aurora', ...(options.modules ?? [])]);
    const instances = new Set(options.instances ?? []);
    const factories = new Set();
    const sourceCode = context.sourceCode;

    return {
      ImportDeclaration(node) {
        if (!modules.has(node.source.value)) return;
        for (const spec of node.specifiers) {
          const imported =
            spec.type === 'ImportDefaultSpecifier' ? 'default' : (spec.imported?.name ?? '');
          if (INSTANCE_EXPORTS.has(imported)) instances.add(spec.local.name);
          if (FACTORY_EXPORTS.has(imported)) factories.add(spec.local.name);
        }
      },
      // const c = createAurora(...)
      VariableDeclarator(node) {
        if (
          node.id.type === 'Identifier' &&
          node.init?.type === 'CallExpression' &&
          node.init.callee.type === 'Identifier' &&
          factories.has(node.init.callee.name)
        ) {
          instances.add(node.id.name);
        }
      },
      CallExpression(node) {
        const inner = onlyArgument(node);
        if (!inner || inner.type !== 'CallExpression') return;
        const text = onlyArgument(inner);
        if (!text) return;
        const outerChain = readChain(node.callee, instances);
        const innerChain = outerChain && readChain(inner.callee, instances);
        if (!innerChain || innerChain.base !== outerChain.base) return;

        const styles = [...outerChain.styles, ...innerChain.styles];
        if (styles.length > 2) {
          const distinct = new Set(styles.map(s => CLOSE.get(s))).size === styles.length;
          if (!distinct || !isPlainLiteral(text)) return;
        }
        const chain = `${outerChain.base}.${styles.join('.')}`;
        context.report({
          node,
          messageId: 'chain',
          data: { chain },
          fix:
            sourceCode.getCommentsInside(node).length > 0
              ? null
              : fixer => fixer.replaceText(node, `${chain}(${sourceCode.getText(text)})`),
        });
      },
    };
  },
};

export default {
  meta: { name: 'eslint-plugin-ansi-aurora' },
  rules: { 'prefer-chain': preferChain },
};
