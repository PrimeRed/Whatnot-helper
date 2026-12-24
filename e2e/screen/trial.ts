// What stands in for the extension where a test fills the places, for
// which the built helper has no filler yet: a script that Vite bundles and with-screen.ts runs in a world of its
// own in the page. No test imports it to run it.
import { type Life, start, type Stop } from '@/lifecycle';
import { fill, notice, type Place, screen } from '@/screen';

export type Trial = {
  /** Fills a place, in a life of its own, with a button of that name: `ok`, or the reason. */
  fill(place: Place, name: string, styles?: string): string;
  /** Fills a place, in a life of its own, with a box to type in that holds those words. */
  write(place: Place, words: string): string;
  /** Ends that filler's life. */
  leave(place: Place): void;
  /** Sets a line, in a life of its own. */
  say(tone: 'fault' | 'news', line: string): void;
  /** Calls what `notice` gave for that line. */
  unsay(line: string): void;
  /** From now on a save is answered as done. Without it there is no one to answer. */
  keeps(): void;
  /** What was saved since then, in order. */
  saves(): unknown[];
  /** Ends the part's life. */
  end(): void;
};

function aLife(): { life: Life; end: Stop } {
  let life: Life | undefined;
  const end = start((given) => {
    life = given;
  });
  if (!life) throw new Error('`start` gave no life.');
  return { life, end };
}

const fillers = new Map<Place, Stop>();
const said = new Map<string, Stop>();
const saved: unknown[] = [];

/** Fills a place with what `make` makes in the filler's life. */
function fillWith(place: Place, make: (life: Life) => HTMLElement, styles?: string): string {
  const { life, end } = aLife();
  const answer = fill(life, place, styles);
  if (!answer.ok) {
    end();
    return answer.reason.kind;
  }
  fillers.set(place, end);
  answer.value.append(make(life));
  return 'ok';
}

const trial: Trial = {
  fill: (place, name, styles) => fillWith(place, (life) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    // What a press does, as a test can see it.
    life.listen(button, 'click', () => {
      button.dataset.presses = String(Number(button.dataset.presses ?? 0) + 1);
    });
    return button;
  }, styles),
  write: (place, words) => fillWith(place, () => {
    const box = document.createElement('textarea');
    box.setAttribute('aria-label', place);
    box.value = words;
    return box;
  }),
  leave: (place) => fillers.get(place)?.(),
  say(tone, line) {
    said.set(line, notice(aLife().life, tone, line));
  },
  unsay: (line) => said.get(line)?.(),
  keeps() {
    const sendMessage = (asked: Record<string, unknown>) => {
      saved.push(asked['screen.look']);
      return Promise.resolve({ ok: true, value: null });
    };
    Object.assign(globalThis, { chrome: { runtime: { sendMessage } } });
  },
  saves: () => saved,
  end: () => undefined,
};
Object.assign(globalThis, { trial });
// Before the part has started, for the test of it.
Object.assign(globalThis, { early: trial.fill('chat', 'too early') });

const part = aLife();
screen(part.life, new URL(location.href));
trial.end = part.end;
