// What the tests of the button share: the part in a life of its own,
// the press that jsdom cannot make, and Chrome's side of a save. It is
// this module's own: no other may import it.
import { vi } from 'vitest';
import { type Life, start, type Stop } from '@/lifecycle';
import { capture, type FindSeat } from '@/page-capture';

export const COPIED = "Copy made: whatnot-page-2026-12-22-184530.txt. Look for it in Chrome's downloads. Nothing was sent anywhere.";
export const FAILED = 'No copy was made. The helper could not make a clean copy of this page, so it kept nothing. Nothing was sent anywhere.';

/** What Chrome was handed: each file's name, and what it holds. */
export type Saved = { name: string; blob: Blob | undefined };

/** Puts in place what jsdom lacks of a save, and the helper's version. Gives what is saved from now on. */
export function standInForChrome(version = '0.1.0'): Saved[] {
  const saved: Saved[] = [];
  const kept = new Map<string, Blob>();
  vi.stubGlobal('chrome', { runtime: { id: 'helper', getManifest: () => ({ version }) } });
  vi.stubGlobal('URL', class extends URL {
    static override createObjectURL(blob: Blob) {
      const address = `blob:made-up/${String(kept.size + 1)}`;
      kept.set(address, blob);
      return address;
    }
    static override revokeObjectURL(address: string) {
      kept.delete(address);
    }
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function save(this: HTMLAnchorElement) {
    saved.push({ name: this.download, blob: kept.get(this.href) });
  });
  return saved;
}

export type Started = {
  life: Life;
  /** Calls what a real press of the button calls. */
  press: () => void;
  /** Ends the life. */
  stop: Stop;
};

/** Starts the part, on the real `lifecycle`. */
export function started(seat?: FindSeat): Started {
  const heard: ((event: Event) => void)[] = [];
  let life: Life | undefined;
  const stop = start((real, address) => {
    // A listener is set as ever, and kept for `press`.
    life = Object.assign(Object.create(real) as Life, {
      listen(target: EventTarget, type: string, handler: (event: Event) => void) {
        if (type === 'click') heard.push(handler);
        return real.listen(target, type, handler);
      },
    });
    capture(seat)(life, address);
  });
  if (!life) throw new Error('no life was started');
  return {
    life,
    press() {
      const real = Object.create(new MouseEvent('click'), { isTrusted: { value: true } }) as MouseEvent;
      for (const handler of heard) handler(real);
    },
    stop,
  };
}

/** Each error that reaches the script's own world uncaught, until the test ends. */
export function uncaught(): unknown[] {
  const faults: unknown[] = [];
  vi.stubGlobal('reportError', (fault: unknown) => faults.push(fault));
  return faults;
}
