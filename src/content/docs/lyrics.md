---
title: Lyrics and sync
order: 5
---

Lyrics come from the public [lrclib.net](https://lrclib.net) database
(Intelligence → Lyrics for the current track).

## How sync works

Internet radio does not expose a track position, so the timeline is anchored:

- **Automatically** — from the moment the app first observed the current track in the
  station's metadata, compensated by half the metadata poll interval (the average
  detection delay). This is usually within a few seconds.
- **Manually** — tap "Sync lyrics now" when you hear the vocal start; that re-anchors
  the timeline exactly.

The current line highlights and auto-scrolls. Scrolling the list yourself suspends
the auto-centering for a few seconds so the page never fights your finger.

If lyrics are unavailable, either lrclib has no entry for that artist/title pair, or
the network request failed — the screen distinguishes those cases.
