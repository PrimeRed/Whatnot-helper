// The end-to-end tests' reporter: quiet when they pass. It prints
// each failure with where it is, then one line of summary.
import { relative } from 'node:path';

const clean = (text) => String(text ?? '').replace(/\u001b\[[0-9;]*m/g, '');

export default class QuietReporter {
  constructor() {
    this.failures = [];
    this.passed = 0;
    this.flaky = [];
  }

  printsToStdio() {
    return true;
  }

  onBegin(config) {
    this.root = config.rootDir;
  }

  onTestEnd(test, result) {
    const last = result.retry === test.retries;
    if (result.status === 'passed' && result.retry > 0) this.flaky.push(test);
    if (result.status === 'passed' || result.status === 'skipped') {
      if (result.status === 'passed') this.passed += 1;
      return;
    }
    if (!last) return;
    const where = `${relative(process.cwd(), test.location.file)}:${test.location.line}`;
    const errors = result.errors
      .map((error) => clean(error.message ?? error.value ?? '') + (error.snippet ? `\n${clean(error.snippet)}` : ''))
      .join('\n');
    this.failures.push(`FAIL ${where} > ${test.title} (${result.status})\n${errors}`);
  }

  onError(error) {
    this.failures.push(`FAIL an error outside any test\n${clean(error.message ?? error.value ?? '')}`);
  }

  onEnd() {
    for (const test of this.flaky) {
      this.failures.push(
        `FAIL ${relative(process.cwd(), test.location.file)}:${test.location.line} > ${test.title}\n` +
          'It passed only on a second try. A test must pass every time: fake the clock, and wait for what the page shows, never for a fixed time.',
      );
    }
    if (this.failures.length > 0) {
      this.failures.push(
        `e2e: ${this.failures.length} failed, ${this.passed} passed. Run one alone with ` +
          '`pnpm -s e2e <file> -g "<its name>"`.',
      );
      process.stdout.write(`${this.failures.join('\n\n')}\n`);
    }
  }
}
