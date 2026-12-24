// Which of the two screens shows, as the features hear it.
import type { Life, Stop } from '@/lifecycle';
import type { PageEvent } from '@/types';

/** Whether the helper's screen shows. If not, it is Whatnot's own. */
export type Shows = PageEvent<'shows', { helper: boolean }>;
export type Hear = (event: Shows) => void;

export type Told = {
  /** Hands `hear` which screen shows, at once and at each switch, until the function it gives back is called or the life ends. */
  add(life: Life, hear: Hear): Stop;
  /** Tells all of them of a switch. */
  tell(helper: boolean): void;
};

/** Calls a listener. A fault of its own keeps the word from no other. */
export function hand(hear: Hear, helper: boolean): void {
  try {
    hear({ kind: 'shows', helper });
  } catch (error) {
    reportError(error);
  }
}

/** The listeners of one screen, which starts as Whatnot's own. */
export function openTold(): Told {
  const all = new Set<{ readonly hear: Hear }>();
  let now = false;

  return {
    add(life, hear) {
      if (life.ended) return () => undefined;
      const one = { hear };
      all.add(one);
      const forget = life.atEnd(() => {
        all.delete(one);
      });
      hand(hear, now);
      return () => {
        forget();
        all.delete(one);
      };
    },
    tell(helper) {
      now = helper;
      for (const one of [...all]) if (all.has(one)) hand(one.hear, helper);
    },
  };
}
