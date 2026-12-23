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
  /** Calls what a real press of the button by key calls. */
  press: () => void;
  /** Calls what a mouse's button calls as it goes down on the button, and gives what its click calls. */
  down: () => () => void;
  /** Ends the life. */
  stop: Stop;
};

/** Starts the part, on the real `lifecycle`. */
export function started(seat?: FindSeat): Started {
  const heard: { type: string; handler: (event: Event) => void }[] = [];
  const on: EventTarget[] = [];
  let life: Life | undefined;
  const stop = start((real, address) => {
    // A listener is set as ever, and kept for `press`.
    life = Object.assign(Object.create(real) as Life, {
      listen(target: EventTarget, type: string, handler: (event: Event) => void) {
        heard.push({ type, handler });
        // The button is what hears the click.
        if (type === 'click') on.push(target);
        return real.listen(target, type, handler);
      },
    });
    capture(seat)(life, address);
  });
  if (!life) throw new Error('no life was started');
  /** Calls each listener of a type with an event that is real, as far as the part can tell. */
  const happen = (type: string, detail: number) => {
    const real = Object.create(new MouseEvent(type, { detail }), {
      isTrusted: { value: true },
      button: { value: 0 },
      detail: { value: detail },
      composedPath: { value: () => on },
    }) as MouseEvent;
    for (const one of heard) if (one.type === type) one.handler(real);
  };
  return {
    life,
    press() {
      happen('click', 0);
    },
    down() {
      happen('pointerdown', 0);
      return () => {
        happen('click', 1);
      };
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
