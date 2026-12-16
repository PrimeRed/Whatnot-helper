// The unit tests' reporter: quiet when they pass. It prints each
// failure with where it is, then one line of summary.
import { relative } from 'node:path';

const clean = (text) => String(text ?? '').replace(/\u001b\[[0-9;]*m/g, '');

function show(error) {
  const lines = [clean(error.message)];
  if (error.diff) lines.push(clean(error.diff));
  const frames = clean(error.stack)
    .split('\n')
    .filter((line) => /^\s+at .*\.(ts|tsx|mjs):\d+/.test(line) && !line.includes('node_modules'))
    .slice(0, 3);
  return [...lines, ...frames].join('\n');
}

export default class QuietReporter {
  onInit(vitest) {
    this.root = vitest.config.root;
  }

  onTestRunEnd(modules, unhandled) {
    const out = [];
    let passed = 0;
    let failed = 0;
    for (const module of modules) {
      const file = relative(this.root, module.moduleId);
      for (const error of module.errors()) {
        failed += 1;
        out.push(`FAIL ${file}: it could not be loaded\n${show(error)}`);
      }
      for (const test of module.children.allTests()) {
        const result = test.result();
        if (result.state === 'passed') passed += 1;
        if (result.state !== 'failed') continue;
        failed += 1;
        const errors = (result.errors ?? []).map(show).join('\n');
        out.push(`FAIL ${file} > ${test.fullName}\n${errors}`);
      }
    }
    for (const error of unhandled) {
      failed += 1;
      out.push(`FAIL an error outside any test\n${show(error)}`);
    }
    if (failed > 0) {
      out.push(
        `unit: ${failed} failed, ${passed} passed. Run one alone with ` +
          '`pnpm -s unit <file> -t "<its name>"`.',
      );
      process.stdout.write(`${out.join('\n\n')}\n`);
    }
  }
}
