// `pnpm -s captured`: Vite runs the module's TypeScript, and what the
// command says is printed. What it does: take-up.ts.
import { fileURLToPath } from 'node:url';
import { runnerImport } from 'vite';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const { module } = await runnerImport(at('./command.ts'), { configFile: false, logLevel: 'error', resolve: { alias: { '@': at('..') } } });
const { code, lines } = module.command(process.argv.slice(2));
process.stdout.write(`${lines.join('\n')}\n`);
process.exitCode = code;
