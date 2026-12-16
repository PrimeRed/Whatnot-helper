# Architecture

## Components

The usual parts of a Chrome extension on another site's page (D6),
before the architecture is written:

- a content script in Whatnot's seller live page, which reads the
  page and acts on it for the seller;
- a panel of its own, beside or in the page, for the quiet chat and
  the controls;
- a background part for shortcuts and alarms, which Chrome may put
  to sleep (L2);
- storage in the seller's own browser for settings and state (D3);
- a link to Whatnot's official Seller API, with the seller's token;
- a link to OBS on the same computer, for the camera picture and
  cards on the video;
- a call to an AI model, for the few parts that need one (D4);
- a Chrome Web Store listing.

TODO: the parts of the system and how they talk to each other, as a
table or a small diagram.

## The contract every module meets

TODO: what every module provides or obeys, whatever it does.

## What the build refuses

TODO: what the checks reject, so that nobody has to remember it.
