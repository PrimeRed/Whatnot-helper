// The one way to the browser's storage: the local area, and only once
// Chrome has closed it to the page's script (D13).

// What this module needs of Chrome's own `chrome`.
declare const chrome: {
  readonly runtime: { getManifest(): { readonly version: string } };
  readonly storage: { readonly local: Area & { setAccessLevel(to: { accessLevel: 'TRUSTED_CONTEXTS' }): Promise<void> } };
};

type Area = {
  get(key: string): Promise<Readonly<Record<string, unknown>>>;
  getKeys(): Promise<string[]>;
  set(items: Readonly<Record<string, unknown>>): Promise<void>;
  remove(keys: readonly string[]): Promise<void>;
};

// Chrome's answer to the closing, for as long as this waking lasts
// (L2). A refusal is not held: the next call asks again.
let closing: Promise<void> | null = null;

async function close(): Promise<void> {
  await chrome.storage.local.setAccessLevel({ accessLevel: 'TRUSTED_CONTEXTS' });
}

/** The area, closed. It fails where Chrome does not agree to close it. */
export async function closedArea(): Promise<Area> {
  closing ??= close();
  try {
    await closing;
  } catch (refusal) {
    closing = null;
    throw refusal;
  }
  return chrome.storage.local;
}

/** The version of the helper that runs. */
export const helperVersion = (): string => chrome.runtime.getManifest().version;
