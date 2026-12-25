// The part of the page's script that lists the viewers' questions: it
// hears the chat's lines, and whether they can be found.
import { read } from '@/page-chat';
import { health } from '@/page-health';
import { fill } from '@/screen';
import type { PagePart } from '@/shell';
import { drawIn } from './draw';
import { openList } from './list';
import { STYLES } from './styles';

/** The line for `shell`'s list of the page's parts, after `screen`. */
export const questions: PagePart = (life) => {
  const place = fill(life, 'questions', STYLES);
  if (!place.ok) return;
  const drawn = drawIn(place.value);
  const list = openList(life, drawn);

  health(life, ({ off }) => {
    if (!life.ended) drawn.off.hidden = !off.includes('chat');
  });
  read(life, (event) => {
    if (life.ended) return;
    if (event.kind === 'stood') list.stand(event.lines);
    else list.come(event.lines);
  });
};
