---
title: Analog VU meters — how honest are they?
order: 4
---

The player shows two analog VU meters. Here is the exact truth about what they do:

1. **The program deflection is simulated.** iOS provides no way to measure the audio
   level of an `AVPlayer` stream (no audio tap for ICY/HLS). The bouncing pattern is
   a smooth, deterministic simulation — the app's accessibility labels say so.
2. **The output gain is real.** The meters scale with the MIX panel's fader and rest
   when the output is muted or silent. Output amplitude = program × gain — and the
   meters reflect that.
3. **Play state is real.** Buffering, paused and interrupted states idle the needles.

The same honesty applies to this website's decorative meters: they are labeled as
decoration, never as measurements.
