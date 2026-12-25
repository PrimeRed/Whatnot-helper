// The part of the page's script that shows the chat: it hears the lines
// and whether they can be found, and keeps the seller's one choice.
import type { Stop } from '@/lifecycle';
import { read } from '@/page-chat';
import { health } from '@/page-health';
import { fill, notice } from '@/screen';
import type { PagePart } from '@/shell';
import { askRead, askSave } from '@/store';
import { drawIn } from './draw';
import { openLines } from './lines';
import { STYLES } from './styles';
import { NOT_KEPT } from './words';

const nothing: Stop = () => undefined;

/** The line for `shell`'s list of the page's parts, after `screen`. */
export const quietChat: PagePart = (life) => {
  const place = fill(life, 'chat', STYLES);
  if (!place.ok) return;
  const drawn = drawIn(place.value);
  const lines = openLines(life, drawn);

  // How often the seller has turned the switch.
  let turns = 0;
  let unsay: Stop = nothing;

  life.listen(drawn.joins, 'change', () => {
    turns += 1;
    const turn = turns;
    unsay();
    unsay = nothing;
    const joins = drawn.joins.checked;
    lines.showJoins(joins);
    askSave('quiet-chat.look', { joins })
      .then(({ ok }) => {
        // A later turn has a save of its own to answer for it.
        if (!ok && turn === turns) unsay = notice(life, 'fault', NOT_KEPT);
      })
      .catch(reportError);
  });

  askRead('quiet-chat.look')
    .then((answer) => {
      // The seller's own turn goes over what was kept.
      if (life.ended || turns > 0 || !answer.ok || !answer.value.joins) return;
      drawn.joins.checked = true;
      lines.showJoins(true);
    })
    .catch(reportError);

  health(life, ({ off }) => {
    if (!life.ended) drawn.off.hidden = !off.includes('chat');
  });
  read(life, (event) => {
    if (life.ended) return;
    if (event.kind === 'stood') lines.begin(event.lines);
    else lines.add(event.lines);
  });
};
