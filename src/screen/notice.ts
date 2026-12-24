// The notice: the lines across the top, each as text (D15).
import type { Life, Stop } from '@/lifecycle';
import { health } from '@/page-health';

export type Tone = 'fault' | 'news';

// A fault is said to a screen reader at once, news when it next pauses.
const ROLES: Readonly<Record<Tone, string>> = { fault: 'alert', news: 'status' };

export type Notice = {
  /** Shows a line under those that stand, until the function it gives back is called or the life ends. */
  say(life: Life, tone: Tone, line: string): Stop;
};

function lineOf(tone: Tone, words: string): HTMLElement {
  const line = document.createElement('p');
  line.className = tone;
  line.setAttribute('role', ROLES[tone]);
  line.textContent = words;
  return line;
}

/** Shows lines in `area`, for as long as the life lasts: what `page-health` says of the parts that are off stands first. */
export function openNotice(whole: Life, area: HTMLElement): Notice {
  let off: HTMLElement | undefined;
  health(whole, ({ line }) => {
    off?.remove();
    off = line === '' ? undefined : lineOf('fault', line);
    if (off) area.prepend(off);
  });

  return {
    say(life, tone, words) {
      const line = lineOf(tone, words);
      area.append(line);
      const remove = () => {
        line.remove();
      };
      const forget = life.atEnd(remove);
      return () => {
        forget();
        remove();
      };
    },
  };
}
