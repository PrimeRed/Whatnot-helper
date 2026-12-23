// Where the button stands. Whose seat it is, the button does not know:
// the entry file hands in a way to one.
import type { Life, Stop } from '@/lifecycle';

export type Seat = {
  /** The button goes in here. */
  place: HTMLElement;
  /** Shows a line, until the function it gives back is called or the life ends. */
  say(tone: 'fault' | 'news', line: string): Stop;
  /** The helper's elements, which a copy leaves out. */
  own(): readonly Element[];
};

/** A way to a seat, for one life. `styles` are the button's own, for a shadow root that is not this module's. */
export type FindSeat = (life: Life, styles: string) => Seat | undefined;
