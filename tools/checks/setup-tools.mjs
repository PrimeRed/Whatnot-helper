// The second half of the setup: the tools that pnpm does not bring.
// Gitleaks, at a pinned version and checksum, and the browser that
// the end-to-end tests drive. Both are kept where git does not look.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { arch, platform } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { root, toolsDir } from './lib.mjs';

const GITLEAKS = {
  version: '8.30.1',
  'linux-x64': ['linux_x64', '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'],
};

function stop(message) {
  process.stdout.write(`${message}\n`);
  process.exit(1);
}

async function gitleaks() {
  const target = join(toolsDir, `gitleaks-${GITLEAKS.version}`);
  if (existsSync(target)) return;
  const known = GITLEAKS[`${platform()}-${arch()}`];
  if (!known) {
    stop(
      `Setup: no pinned gitleaks for ${platform()}-${arch()}. Add its name and checksum to tools/checks/setup-tools.mjs, from the release's checksums file.`,
    );
  }
  const [name, sum] = known;
  const url = `https://github.com/gitleaks/gitleaks/releases/download/v${GITLEAKS.version}/gitleaks_${GITLEAKS.version}_${name}.tar.gz`;
  mkdirSync(toolsDir, { recursive: true });
  const archive = join(toolsDir, 'gitleaks.tar.gz');
  const fetched = spawnSync('curl', ['-sSfL', '--retry', '3', '-o', archive, url], { encoding: 'utf8' });
  if (fetched.status !== 0) {
    stop(`Setup: gitleaks could not be fetched from github.com.\n${fetched.stderr}\nThe session's network must allow github.com and release-assets.githubusercontent.com.`);
  }
  const got = createHash('sha256').update(readFileSync(archive)).digest('hex');
  if (got !== sum) {
    rmSync(archive);
    stop(`Setup: the gitleaks archive has checksum ${got}, not the pinned ${sum}. Nothing was installed.`);
  }
  const unpacked = spawnSync('tar', ['-xzf', archive, '-C', toolsDir, 'gitleaks'], { encoding: 'utf8' });
  if (unpacked.status !== 0) stop(`Setup: the gitleaks archive could not be unpacked.\n${unpacked.stderr}`);
  rmSync(archive);
  spawnSync('mv', [join(toolsDir, 'gitleaks'), target]);
  chmodSync(target, 0o755);
  writeFileSync(join(toolsDir, 'gitleaks-path'), target);
}

function browser() {
  if (existsSync(chromium.executablePath())) return;
  const args = ['exec', 'playwright', 'install', ...(process.env.CI ? ['--with-deps'] : []), 'chromium'];
  const installed = spawnSync('pnpm', args, { cwd: root, encoding: 'utf8' });
  if (installed.status !== 0) {
    stop(`Setup: the browser for the end-to-end tests could not be installed.\n${installed.stdout}${installed.stderr}`);
  }
}

await gitleaks();
browser();
