---
problem: Lyrics are unavailable or out of sync
order: 5
---

**Problem**: no lyrics, or the highlighted line is a few lines off.

**Possible causes**

- lrclib.net has no entry for that artist/title.
- Internet radio exposes no exact track position, so the auto anchor estimates it.

**Steps**

1. Out of sync? Tap **Sync lyrics now** the moment you hear the vocal start — that
   anchors the timeline exactly.
2. No lyrics at all? The screen says whether the request failed or nothing was found;
   a typo'd artist/title in the station metadata is often the cause.
3. After re-anchoring, the highlight and auto-scroll follow correctly.

**Expected result**: sub-second sync after manual anchoring; a few seconds of error
with the auto anchor.

**Known limitations**: sync is approximate by design and labeled as such.

**Escalation**: systematically wrong metadata → check the station's data first.
