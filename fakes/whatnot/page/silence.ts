// A sound with nothing to hear, for the picture's stream. Chromium 153
// moves the time of a stream on only as something new comes in, which
// one drawing does not. An AudioContext would wait for a press; what
// plays muted in a `video` does not.

declare global {
  interface HTMLVideoElement {
    /** Chromium's, and missing from TypeScript's own list. */
    captureStream(): MediaStream;
  }
}

let silence: MediaStream | undefined;

/** Gives a stream the silent sound: at once, or as soon as it plays. */
export function addSilence(stream: MediaStream): void {
  silence ??= play();
  const sound = silence;
  const add = () => {
    for (const track of sound.getAudioTracks()) stream.addTrack(track);
  };
  add();
  if (stream.getAudioTracks().length === 0) sound.addEventListener('addtrack', add, { once: true });
}

function play(): MediaStream {
  const player = document.createElement('video');
  player.src = URL.createObjectURL(new Blob([oneSecond()], { type: 'audio/wav' }));
  player.muted = true;
  player.loop = true;
  player.play().catch(reportError);
  return player.captureStream();
}

/** One second of silence, as a WAV: its head, then 8000 samples of a byte each. */
function oneSecond(): ArrayBuffer {
  const samples = 8000;
  const bytes = new DataView(new ArrayBuffer(44 + samples));
  const word = (at: number, letters: string) => {
    new TextEncoder().encode(letters).forEach((letter, offset) => {
      bytes.setUint8(at + offset, letter);
    });
  };
  word(0, 'RIFF');
  bytes.setUint32(4, 36 + samples, true);
  word(8, 'WAVEfmt ');
  bytes.setUint32(16, 16, true);
  bytes.setUint16(20, 1, true); // plain samples
  bytes.setUint16(22, 1, true); // one channel
  bytes.setUint32(24, samples, true); // samples a second
  bytes.setUint32(28, samples, true); // bytes a second
  bytes.setUint16(32, 1, true); // bytes a sample
  bytes.setUint16(34, 8, true); // bits a sample
  word(36, 'data');
  bytes.setUint32(40, samples, true);
  for (let at = 44; at < bytes.byteLength; at += 1) bytes.setUint8(at, 128);
  return bytes.buffer;
}
