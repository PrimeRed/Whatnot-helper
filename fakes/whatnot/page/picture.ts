// The show's picture: drawn once, and played in a `video` of the page
// from no file.
import { addSilence } from './silence.js';
import type { Tree } from './tree.js';

let width = 1080;
/** Sets how wide the picture is, before one plays. */
export function setSize(wide: 1080 | 720): void {
  width = wide;
}

/** The tree with the picture in its first `video`, or as it is where it has none. */
export function playedIn(part: Tree): Tree {
  if (part.name === 'video') return { ...part, made: play };
  for (const [at, piece] of part.inside.entries()) {
    if (typeof piece === 'string') continue;
    const played = playedIn(piece);
    if (played !== piece) return { ...part, inside: part.inside.with(at, played) };
  }
  return part;
}

function play(video: Element): void {
  if (!(video instanceof HTMLVideoElement)) return;
  const height = (width * 16) / 9;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  video.muted = true;
  // The stream is there first, so that the one drawing is its picture.
  const stream = canvas.captureStream();
  addSilence(stream);
  video.srcObject = stream;
  paint(canvas);
  // Taken out of the page before it began, it is not to play.
  video.play().catch((reason: unknown) => {
    if (video.isConnected) reportError(reason);
  });
}

// A made-up watch on a bench.
function paint(canvas: HTMLCanvasElement): void {
  const brush = canvas.getContext('2d');
  if (!brush) throw new Error('The fake page cannot draw its picture.');
  const { width, height } = canvas;
  const [x, y, size] = [width / 2, height * 0.45, width * 0.3];
  const block = (colour: string, left: number, top: number, wide: number, high: number) => {
    brush.fillStyle = colour;
    brush.fillRect(left, top, wide, high);
  };
  const disc = (colour: string, radius: number) => {
    brush.fillStyle = colour;
    brush.beginPath();
    brush.arc(x, y, radius, 0, Math.PI * 2);
    brush.fill();
  };
  block('#2b3a42', 0, 0, width, height);
  block('#8a6a4a', 0, height * 0.7, width, height * 0.3);
  block('#5b3a29', x - size * 0.45, y - size * 2, size * 0.9, size * 4);
  disc('#c9ced2', size);
  disc('#f4efe2', size * 0.86);
  block('#1d1d1f', x - size * 0.03, y - size * 0.7, size * 0.06, size * 0.7);
  block('#1d1d1f', x, y - size * 0.03, size * 0.5, size * 0.06);
}
