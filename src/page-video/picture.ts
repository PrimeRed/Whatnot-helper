// What the picture is: a `video` of Whatnot's page that has one. The
// page holds more than one `video`, and nothing else tells them apart
// for sure (docs/modules/page-video.md, Decisions).

export type Picture = HTMLVideoElement;

/** Every `video` of the page that has a picture. One without has no size of its own. */
export function pictures(page: Document): { picture: Picture[] } {
  return { picture: [...page.querySelectorAll('video')].filter(({ videoWidth, videoHeight }) => videoWidth > 0 && videoHeight > 0) };
}
