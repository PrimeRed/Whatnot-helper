// What the tests bundle and run in a world of its own beside the fake's
// page: the reader, as a feature calls it, and what it was told. The
// bundle leaves its exports as `reader` in that world.
import { start } from '../../src/lifecycle/index';
import { type Chat, read } from '../../src/page-chat/index';

export { whole } from '../../src/page-health/index';

/** Every event, in order. */
export const heard: Chat[] = [];

start((life) => {
  read(life, (event) => {
    heard.push(event);
  });
});
