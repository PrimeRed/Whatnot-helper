// The check of the built extension: its manifest asks for no more
// than D14 allows, runs nothing in Whatnot's own world, and the
// build fetches no code from elsewhere (L17, L20).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hasEntrypoints, report, root, run } from './lib.mjs';
import { walk } from './rules.mjs';

const WHATNOT = /^https:\/\/(www\.)?whatnot\.com\/[^ ]*$/;
// What the seller is asked for when they switch a part on (D14).
const OPTIONAL = [/^https:\/\/api\.anthropic\.com\/\*$/, /^ws:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/\*$/, /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/\*$/];
const PERMISSIONS = ['storage', 'alarms'];

const finding = (rule, fix) => ({ file: '.output/chrome-mv3/manifest.json', rule, fix });

export function manifestFindings(manifest) {
  const out = [];
  const ask = 'What the extension may reach is a decision in docs/PLAN.md (D14), the owner\'s to change. Take it out of wxt.config.ts or the entry point that asks for it.';
  if (manifest.manifest_version !== 3) out.push(finding('it is not Manifest V3', 'Build for Manifest V3.'));
  for (const host of manifest.host_permissions ?? []) {
    if (!WHATNOT.test(host)) out.push(finding(`it asks at install for ${host}`, ask));
  }
  for (const permission of manifest.permissions ?? []) {
    if (!PERMISSIONS.includes(permission)) out.push(finding(`it asks for the permission "${permission}"`, ask));
  }
  for (const host of manifest.optional_host_permissions ?? []) {
    if (!OPTIONAL.some((allowed) => allowed.test(host))) out.push(finding(`it may later ask for ${host}`, ask));
  }
  for (const permission of manifest.optional_permissions ?? []) {
    out.push(finding(`it may later ask for the permission "${permission}"`, ask));
  }
  for (const script of manifest.content_scripts ?? []) {
    for (const match of script.matches ?? []) {
      if (!WHATNOT.test(match)) out.push(finding(`a script runs on ${match}`, ask));
    }
    if (script.world === 'MAIN') {
      out.push(finding("a script runs in Whatnot's own world", "Run it in the extension's own world, where Whatnot's page cannot reach it."));
    }
  }
  if (manifest.externally_connectable) {
    out.push(finding('other pages or extensions may send it messages', 'Take `externally_connectable` out (L23).'));
  }
  for (const entry of manifest.web_accessible_resources ?? []) {
    for (const match of entry.matches ?? []) {
      if (!WHATNOT.test(match)) out.push(finding(`${match} may load its files`, ask));
    }
  }
  const policy = manifest.content_security_policy?.extension_pages ?? '';
  if (/unsafe-eval|unsafe-inline|https?:\/\/(?!127\.0\.0\.1)/.test(policy.replace(/connect-src[^;]*/, ''))) {
    out.push(finding('its content security policy lets code in from elsewhere', 'Scripts come from the extension alone: `script-src \'self\'` (L17).'));
  }
  return out;
}

/** L17: the build fetches and makes no code at run time. */
export function remoteCode(file, text) {
  if (!/\.(js|html)$/.test(file)) return [];
  const out = [];
  const fix = 'The store forbids code fetched or made at run time (L17). Find what brought it in, and take it out.';
  if (/<script[^>]+src=["']https?:/i.test(text) || /import\(\s*["']https?:/.test(text) || /importScripts\(\s*["']https?:/.test(text)) {
    out.push({ file, rule: 'it loads a script from another address', fix });
  }
  if (/\beval\(|new Function\(/.test(text)) out.push({ file, rule: 'it makes code from text', fix });
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href && hasEntrypoints()) {
  run('node', ['tools/checks/build.mjs'], { what: 'The build of the extension' });
  const built = join(root, '.output', 'chrome-mv3');
  if (!existsSync(join(built, 'manifest.json'))) {
    report('manifest', [finding('the build wrote no manifest', 'Run `pnpm exec wxt build` to see why.')]);
  }
  const out = manifestFindings(JSON.parse(readFileSync(join(built, 'manifest.json'), 'utf8')));
  for (const file of walk('.output/chrome-mv3')) out.push(...remoteCode(file, readFileSync(join(root, file), 'utf8')));
  report('manifest', out);
}
