---
problem: MP3 works but AAC does not (or the other way around)
order: 2
---

**Problem**: one quality variant of a station plays, the other buffers forever.

**Possible causes**: different CDN/ports per variant, a firewall blocking the AAC port,
or a mislabeled stream on the station side.

**Steps**

1. In the player's ⚡ menu, switch quality and wait ~10 seconds.
2. Try the other variant on a different network (Wi-Fi vs cellular).
3. If only AAC fails at work/school, a network policy is likely blocking it.

**Expected result**: the app falls back gracefully; you can always use the variant that works.

**Known limitations**: quality switching is per station; stations without an AAC variant
hide the toggle.

**Escalation**: persistent one-variant failure on all networks → file an issue.
