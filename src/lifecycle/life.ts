// A life: all that was set in it, and its removal when the life ends.
// When that is, its starter says: start.ts, or the life it is part of.

/** Removes one thing and nothing else. A second call does nothing. */
export type Stop = () => void;

export type ListenOptions = { capture?: boolean; passive?: boolean; once?: boolean };

export type Life = {
  /** Whether the life is over: ask it after a wait, before you go on. */
  readonly ended: boolean;
  listen<K extends keyof WindowEventMap>(target: Window, type: K, handler: (event: WindowEventMap[K]) => void, options?: ListenOptions): Stop;
  listen<K extends keyof DocumentEventMap>(target: Document, type: K, handler: (event: DocumentEventMap[K]) => void, options?: ListenOptions): Stop;
  listen<K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, handler: (event: HTMLElementEventMap[K]) => void, options?: ListenOptions): Stop;
  listen(target: EventTarget, type: string, handler: (event: Event) => void, options?: ListenOptions): Stop;
  /** A mutation observer. */
  watch(target: Node, what: MutationObserverInit, handler: (changes: MutationRecord[]) => void): Stop;
  /** A resize observer. */
  sized(target: Element, handler: (entries: ResizeObserverEntry[]) => void): Stop;
  /** An intersection observer. */
  seen(target: Element, handler: (entries: IntersectionObserverEntry[]) => void, options?: IntersectionObserverInit): Stop;
  after(ms: number, handler: () => void): Stop;
  every(ms: number, handler: () => void): Stop;
  /** Once, before the next frame is drawn. */
  frame(handler: (time: number) => void): Stop;
  /** Once, when the page next has nothing to do. */
  idle(handler: () => void): Stop;
  /** Once, when the life ends; at once where it is over. */
  atEnd(handler: () => void): Stop;
  /** A life inside this one, which ends with it or sooner. */
  part(): Part;
};

export type Part = Life & { end(): void };

/** What tells a life that its time is up. */
export type Watch = {
  /** Whether the life should have ended. Changes nothing. */
  readonly due: () => boolean;
  /** Ends whatever should have ended. */
  readonly look: () => void;
};

/** Calls a handler, unless its thing is removed or its life is over. */
type Call = (handler: () => void) => void;

const nothing: Stop = () => undefined;

// The browser calls the handler, as a listener of its own, so what it
// throws is an uncaught error of this script and stops nothing here.
function handToBrowser(handler: () => void): void {
  const bell = new EventTarget();
  bell.addEventListener('end', () => {
    handler();
  });
  bell.dispatchEvent(new Event('end'));
}

export function openLife({ due, look }: Watch): Part {
  // What the life's end does with each thing, in the order they were set.
  const held = new Map<Stop, () => void>();
  let over = false;

  const isOver = () => over || due();

  function hold(remove: () => void, atEnd = remove): Stop {
    const stop = () => {
      if (held.delete(stop)) remove();
    };
    held.set(stop, atEnd);
    return stop;
  }

  // `put` sets the browser's thing and gives back its removal. A thing
  // that is called once is removed before the call.
  function set(put: (call: Call) => () => void, once = false): Stop {
    if (isOver()) return nothing;
    const stop = hold(put((handler) => {
      look();
      if (isOver() || !held.has(stop)) return;
      if (once) stop();
      handler();
    }));
    return stop;
  }

  // `make` gives back an observer that observes already.
  function observe(make: (call: Call) => { disconnect(): void }): Stop {
    return set((call) => {
      const observer = make(call);
      return () => {
        observer.disconnect();
      };
    });
  }

  return {
    get ended() {
      return isOver();
    },

    listen(target: EventTarget, type: string, handler: (event: never) => void, options: ListenOptions = {}) {
      const { once = false, capture = false, ...rest } = options;
      return set((call) => {
        const heard = (event: Event) => {
          call(() => {
            handler(event as never);
          });
        };
        target.addEventListener(type, heard, { capture, ...rest });
        return () => {
          target.removeEventListener(type, heard, { capture });
        };
      }, once);
    },

    watch(target, what, handler) {
      if (typeof MutationObserver === 'undefined') return nothing;
      return observe((call) => {
        const observer = new MutationObserver((changes) => {
          call(() => {
            handler(changes);
          });
        });
        observer.observe(target, what);
        return observer;
      });
    },

    sized(target, handler) {
      if (typeof ResizeObserver === 'undefined') return nothing;
      return observe((call) => {
        const observer = new ResizeObserver((entries) => {
          call(() => {
            handler(entries);
          });
        });
        observer.observe(target);
        return observer;
      });
    },

    seen(target, handler, options) {
      if (typeof IntersectionObserver === 'undefined') return nothing;
      return observe((call) => {
        const observer = new IntersectionObserver((entries) => {
          call(() => {
            handler(entries);
          });
        }, options);
        observer.observe(target);
        return observer;
      });
    },

    after(ms, handler) {
      return set((call) => {
        const id = setTimeout(() => {
          call(handler);
        }, ms);
        return () => {
          clearTimeout(id);
        };
      }, true);
    },

    every(ms, handler) {
      return set((call) => {
        const id = setInterval(() => {
          call(handler);
        }, ms);
        return () => {
          clearInterval(id);
        };
      });
    },

    frame(handler) {
      if (typeof requestAnimationFrame === 'undefined') return nothing;
      return set((call) => {
        const id = requestAnimationFrame((time) => {
          call(() => {
            handler(time);
          });
        });
        return () => {
          cancelAnimationFrame(id);
        };
      }, true);
    },

    idle(handler) {
      if (typeof requestIdleCallback === 'undefined') return nothing;
      return set((call) => {
        const id = requestIdleCallback(() => {
          call(handler);
        });
        return () => {
          cancelIdleCallback(id);
        };
      }, true);
    },

    atEnd(handler) {
      if (!isOver()) {
        return hold(nothing, () => {
          handToBrowser(handler);
        });
      }
      handToBrowser(handler);
      return nothing;
    },

    part() {
      const part = openLife({ due: isOver, look });
      // A part that ends sooner is held no longer.
      part.atEnd(hold(nothing, () => {
        part.end();
      }));
      return part;
    },

    end() {
      over = true;
      for (const [stop, atEnd] of [...held].reverse()) {
        if (held.delete(stop)) atEnd();
      }
    },
  };
}
