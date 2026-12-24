// The keys of the two screens: the one that switches, and those that
// are kept from Whatnot's page.
import type { Life } from '@/lifecycle';

// Chrome uses it for nothing, and it types nothing.
const KEY = 'F2';

export type Keys = {
  /** Says that the key which is down has just switched: until it is let go nobody hears more of it. */
  spend(): void;
};

/** Calls `turn` at each press of the switch's key, on either screen and in any box, for as long as the life lasts. */
export function openKeys(life: Life, turn: () => void): Keys {
  let down: string | undefined;
  let spent: string | undefined;
  const take = (event: Event) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  // At the window, to hear them before the page does. The focus moves
  // with the screen: a key that is still held would type, or send what
  // is written, in the box that has it then.
  life.listen(window, 'keydown', (event) => {
    if (event.repeat) {
      if (event.code === spent) take(event);
      return;
    }
    down = event.code;
    spent = undefined;
    if (event.key !== KEY || event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
    take(event);
    spent = down;
    turn();
  }, { capture: true });
  life.listen(window, 'keyup', (event) => {
    if (event.code === spent) take(event);
    if (event.code === down) {
      down = undefined;
      spent = undefined;
    }
  }, { capture: true });

  return {
    spend() {
      spent = down;
    },
  };
}

/** Has a key that is held on a button press it once. */
export function pressOnce(life: Life, button: HTMLElement): void {
  life.listen(button, 'keydown', (event) => {
    // Those that press a button: a held Tab goes on.
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  });
}

/** Keeps the keys pressed in `host` from what lies about it: a shortcut of Whatnot's must not fire from a box of the helper's. */
export function keepKeysIn(life: Life, host: HTMLElement): void {
  for (const type of ['keydown', 'keypress', 'keyup']) {
    life.listen(host, type, (event) => {
      event.stopPropagation();
    });
  }
}
