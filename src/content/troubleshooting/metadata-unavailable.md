---
problem: Metadata (now playing) is unavailable or wrong
order: 4
---

**Problem**: the player shows "Metadata unavailable" or an outdated track.

**Possible causes**

- The station's metadata endpoint is down (independent of the stream).
- The station reports show/ad text instead of "Artist - Title".
- The track changed within the last poll interval (a few seconds of lag is normal).

**Steps**

1. Wait 10–30 s — the scheduler polls on an interval, not on every song change.
2. Check Diagnostics → metadata source per station.
3. "CACHED" in the status bar means the display shows the last good data; it will
   refresh when the provider recovers.

**Expected result**: fresh metadata while the provider works; an honest CACHED badge when not.

**Known limitations**: we cannot invent track data the station does not publish.

**Escalation**: a station that never shows metadata → file an issue with the station name.
