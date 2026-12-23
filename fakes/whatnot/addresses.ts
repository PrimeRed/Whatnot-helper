// The fake's addresses. Both are made up: no builder has seen the
// page. `live` has the shape that the owner gave for a show's page.

/** The one host the fake answers for. */
export const host = 'https://www.whatnot.com';

export const addresses = {
  /** The live screen's. */
  live: `${host}/dashboard/live/made-up-show`,
  /** One that shows the other screen, as every address but `live` does. */
  elsewhere: `${host}/dashboard/made-up-products`,
} as const;

/** For the browser's `proxy` setting: a way out that leads nowhere. */
export const nowhere = { server: 'http://127.0.0.1:9' } as const;

/** What looks private on the live screen, for a saved copy to drop. */
export const planted = {
  email: 'made.up.seller@mail.example',
  token: 'wn_made_up_tk_0000000000',
} as const;
