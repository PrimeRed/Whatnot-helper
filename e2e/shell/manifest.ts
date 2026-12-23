// What the built manifest is held to: a table, and what later modules
// add to it. For the test of line 2 alone.
import type { Added } from './added';

export type Manifest = Readonly<Record<string, unknown>>;

// The lists that several modules may add to. Their order says nothing.
const LISTS = ['permissions', 'optional_permissions', 'host_permissions', 'optional_host_permissions'];

const listOf = (held: unknown): unknown[] => (Array.isArray(held) ? [...(held as unknown[])] : []);

/** The manifest with the addresses after `connect-src` changed, where it has a policy. */
function withSides(manifest: Manifest, change: (sides: string[]) => string[]): Manifest {
  const policy = manifest.content_security_policy as { readonly extension_pages: string } | undefined;
  if (policy === undefined) return manifest;
  const extension_pages = policy.extension_pages.replace(/(?<=connect-src )[^;]*/, (sides) => change(sides.split(' ')).join(' '));
  return { ...manifest, content_security_policy: { ...policy, extension_pages } };
}

function withLine(manifest: Manifest, { by, adds }: Added): Manifest {
  if ('farSide' in adds) return withSides(manifest, (sides) => [...sides, adds.farSide]);
  if ('to' in adds) return { ...manifest, [adds.to]: [...listOf(manifest[adds.to]), adds.entry] };
  if (LISTS.includes(adds.field) || Object.hasOwn(manifest, adds.field)) {
    throw new Error(`${adds.field} is not one module's alone: ${by} may not set it whole.`);
  }
  return { ...manifest, [adds.field]: adds.value };
}

/** The manifest with these lines on top. */
export function withAdded(manifest: Manifest, lines: readonly Added[]): Manifest {
  return lines.reduce(withLine, manifest);
}

/** The manifest with those lists, and the addresses after `connect-src`, in one order: two that ask for the same are then alike. */
export function inOrder(manifest: Manifest): Manifest {
  const lists = LISTS.filter((list) => Array.isArray(manifest[list])).map((list) => [list, listOf(manifest[list]).sort()]);
  return withSides({ ...manifest, ...Object.fromEntries(lists) as Manifest }, (sides) => sides.sort());
}
