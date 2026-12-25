// The questions that are held, open and ticked, and which goes as one
// too many comes: docs/modules/questions.md, "How much it holds".

/** Who asked, and the words. The same in both is the same question. */
export type Question = { readonly who: string; readonly text: string };

export type Held = {
  /** The open ones, the oldest first. */
  open(): Question[];
  /** Whether a ticked one is held. */
  readonly anyTicked: boolean;
  /** Whether it is held, open or ticked. */
  has(question: Question): boolean;
  /** Opens it as the newest, unless it is open already. */
  ask(question: Question): void;
  tick(question: Question): void;
  /** Opens the one ticked last, where it stood, and gives it. */
  undo(): Question | undefined;
};

const keyOf = ({ who, text }: Question): string => JSON.stringify([who, text]);

export function holdQuestions(most: number): Held {
  // In the order they came.
  const all = new Map<string, Question>();
  // In the order they were ticked.
  const ticked = new Set<Question>();

  function drop(question: Question): void {
    all.delete(keyOf(question));
    ticked.delete(question);
  }

  return {
    open: () => [...all.values()].filter((question) => !ticked.has(question)),
    get anyTicked() {
      return ticked.size > 0;
    },
    has: (question) => all.has(keyOf(question)),
    ask({ who, text }) {
      const question = { who, text };
      const before = all.get(keyOf(question));
      if (before) {
        if (!ticked.has(before)) return;
        drop(before);
      }
      if (all.size >= most) {
        const oldest = [...all.values()];
        const goes = oldest.find((one) => ticked.has(one)) ?? oldest[0];
        if (goes) drop(goes);
      }
      all.set(keyOf(question), question);
    },
    tick(question) {
      ticked.add(question);
    },
    undo() {
      const last = [...ticked].at(-1);
      if (last) ticked.delete(last);
      return last;
    },
  };
}
