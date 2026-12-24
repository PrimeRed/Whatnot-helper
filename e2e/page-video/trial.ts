// What stands in for the helper until `screen` calls `place`: a script
// that Vite bundles and with-video.ts runs in a world of its own in the
// page, as an extension's script has one. No test imports it to run it.
import { type Life, start } from '@/lifecycle';
import { whole } from '@/page-health';
import { place, type Video } from '@/page-video';

export type Trial = {
  /** Places the picture over the test's place, in the life of the moment. */
  place(): void;
  /** Calls what `place` gave back. */
  stop(): void;
  /** Ends the life. */
  end(): void;
  /** Has the part looked for now, and says whether it is whole. */
  whole(): boolean;
  /** All that `hear` was told since the last placing. */
  heard(): Video[];
};

let life: Life | undefined;
let stop: (() => void) | undefined;
let heard: Video[] = [];

const end = start((given) => {
  life = given;
});

const trial: Trial = {
  place() {
    const into = document.querySelector('#test-host')?.shadowRoot?.querySelector('#place');
    if (!into || !life) throw new Error('The test has put no place into the page.');
    heard = [];
    const answer = place(life, into, (event) => {
      heard.push(event);
    });
    if (!answer.ok) throw new Error('A placing stands already.');
    stop = answer.value;
  },
  stop: () => stop?.(),
  end,
  whole: () => whole('video'),
  heard: () => heard,
};
Object.assign(globalThis, { trial });
