// The checks of the project's own rules that lint cannot hold. Each
// is a function from files to findings, so that a test can try it.
// `pnpm -s rules` runs them all; docs/RULES.md names each rule.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, posix, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { report, root } from './lib.mjs';

/** Every file under a folder, as paths from the project's folder. */
export function walk(folder, base = root) {
  const start = join(base, folder);
  if (!existsSync(start)) return [];
  const out = [];
  for (const name of readdirSync(start)) {
    if (name === 'node_modules' || name === '.git') continue;
    const path = join(start, name);
    if (statSync(path).isDirectory()) out.push(...walk(relative(base, path), base));
    else out.push(relative(base, path).split('\\').join('/'));
  }
  return out;
}

const finding = (file, rule, fix) => ({ file, rule, fix });

/** L12: no size in rem in the helper's styles. */
export function remSizes(file, text) {
  if (!/^src\/.*\.(css|ts|tsx)$/.test(file) || /\.test\.tsx?$/.test(file)) return [];
  const out = [];
  text.split('\n').forEach((line, at) => {
    if (/(?<![\w-])\d*\.?\d+rem\b/.test(line)) {
      out.push(finding(`${file}:${at + 1}`, 'a size in rem (L12)', "Write it in px: rem follows Whatnot's page and leaks through the shadow root."));
    }
  });
  return out;
}

/** A module is imported by its index, and a file stays in its module. */
export function importsStayHome(file, text) {
  const home = /^src\/([^/]+)\//.exec(file);
  if (!home || !/\.(ts|tsx)$/.test(file)) return [];
  const out = [];
  const pattern = /(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g;
  for (const match of text.matchAll(pattern)) {
    const target = match[1];
    if (/^@\/[^/]+\/.+/.test(target)) {
      out.push(finding(file, `it imports ${target}, a file inside another module`, 'Import the module as `@/<module>`, which is what its index.ts exports.'));
    } else if (target.startsWith('.')) {
      const landed = posix.normalize(posix.join(posix.dirname(file), target));
      if (!landed.startsWith(`src/${home[1]}/`)) {
        out.push(finding(file, `it imports ${target}, which leaves its own module`, 'Import the other module as `@/<module>`.'));
      }
    }
  }
  return out;
}

/** D12: a saved copy of Whatnot's page holds nothing real. */
export function cleanCapture(file, text) {
  if (!file.startsWith('captures/') || file.endsWith('README.md')) return [];
  const out = [];
  const fix = 'Save the copy again with the helper\'s own Capture button, which takes these out. Never clean a copy by hand: ask the owner for a new one.';
  if (/<script\b/i.test(text)) out.push(finding(file, 'it holds a script (D12)', fix));
  const addresses = text.match(/\b(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/gi) ?? [];
  const real = addresses.filter((address) => !/\/\/example\.invalid$/i.test(address));
  if (real.length > 0) out.push(finding(file, `it holds an address, ${real[0]} (D12)`, fix));
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(text)) out.push(finding(file, 'it holds what looks like an email address (D12)', fix));
  if (/\b(wn_[a-z_]*tk_\w+|sk-[\w-]{16,}|eyJ[\w-]{10,}\.[\w-]{10,}|[A-Za-z0-9+/_-]{40,})/.test(text)) {
    out.push(finding(file, 'it holds what looks like a token or a key (D12)', fix));
  }
  return out;
}

/** D19: every dependency is on the list, with its decision. */
export function listedDependencies(pkg, list) {
  const out = [];
  const used = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const [name, version] of Object.entries(used)) {
    if (!(name in list)) {
      out.push(finding('package.json', `${name} is not on the list of dependencies (D19)`, 'A new dependency needs a decision in docs/PLAN.md, the owner\'s to take. Then add it to tools/checks/dependencies.json with that decision\'s tag.'));
    }
    if (!/^\d+\.\d+\.\d+$/.test(version)) {
      out.push(finding('package.json', `${name} is at ${version}, not one exact version (D19)`, 'Pin it to one exact version, as 1.2.3.'));
    }
  }
  for (const name of Object.keys(list)) {
    if (!(name in used)) {
      out.push(finding('tools/checks/dependencies.json', `${name} is listed and not used`, 'Take it off the list.'));
    }
  }
  if (pkg.optionalDependencies || pkg.peerDependencies) {
    out.push(finding('package.json', 'it has optional or peer dependencies', 'List every dependency under dependencies or devDependencies.'));
  }
  return out;
}

/** D19: pnpm's guards stay on. */
export function pnpmGuards(text) {
  const out = [];
  const fix = 'Put the guard back as it was: only the owner loosens it (D19).';
  const age = /^minimumReleaseAge:\s*(\d+)\s*$/m.exec(text);
  if (!age || Number(age[1]) < 1440) out.push(finding('pnpm-workspace.yaml', '`minimumReleaseAge` is under a day, or gone', fix));
  if (!/^trustPolicy:\s*no-downgrade\s*$/m.test(text)) out.push(finding('pnpm-workspace.yaml', '`trustPolicy` is not `no-downgrade`', fix));
  if (/dangerouslyAllowAllBuilds:\s*true/.test(text)) out.push(finding('pnpm-workspace.yaml', 'every dependency may run a build script', fix));
  return out;
}

/** D19: CI's actions are pinned, and CI may only read. */
export function pinnedWorkflow(file, text) {
  const out = [];
  text.split('\n').forEach((line, at) => {
    const uses = /^\s*-?\s*uses:\s*(\S+)/.exec(line);
    if (uses && !uses[1].startsWith('./') && !/@[0-9a-f]{40}$/.test(uses[1])) {
      out.push(finding(`${file}:${at + 1}`, `the action ${uses[1]} is not pinned to an exact commit (D19)`, 'Write it as owner/name@<the 40 letters of the commit>, with the version in a comment.'));
    }
    if (/pull_request_target/.test(line)) {
      out.push(finding(`${file}:${at + 1}`, 'it runs on pull_request_target (D19)', 'Run on pull_request, which gives a pull request no secret.'));
    }
    if (/^\s*[a-z-]+:\s*write\s*$/.test(line) || /^\s*permissions:\s*write-all\s*$/.test(line)) {
      out.push(finding(`${file}:${at + 1}`, 'it may write to the repository (D19)', 'CI only reads: `permissions: contents: read`.'));
    }
  });
  if (!/^permissions:\s*\n\s+contents:\s*read\s*$/m.test(text)) {
    out.push(finding(file, 'it does not say that it may only read (D19)', 'Add `permissions:` with `contents: read` at the top level.'));
  }
  return out;
}

export function all(base = root) {
  const read = (file) => readFileSync(join(base, file), 'utf8');
  const out = [];
  for (const file of walk('src', base)) {
    const text = read(file);
    out.push(...remSizes(file, text), ...importsStayHome(file, text));
  }
  for (const file of walk('captures', base)) out.push(...cleanCapture(file, read(file)));
  out.push(...listedDependencies(JSON.parse(read('package.json')), JSON.parse(read('tools/checks/dependencies.json'))));
  out.push(...pnpmGuards(read('pnpm-workspace.yaml')));
  for (const file of walk('.github/workflows', base)) out.push(...pinnedWorkflow(file, read(file)));
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) report('rules', all());
