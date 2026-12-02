---
problem: A radio station does not play
order: 1
---

**Problem**: tapping play shows connecting/buffering but no audio, or playback fails.

**Possible causes**

- The station's stream server is temporarily down.
- Poor or filtered network (corporate Wi-Fi, mobile data restrictions).
- The stream URL redirects to something the app cannot play.
- Very rarely, a codec the device cannot decode.

**Steps**

1. Try another station. If everything else plays, the station is the problem, not the app.
2. Settings → Diagnostics shows station health and the last error.
3. Switch quality (MP3 ↔ AAC) in the player's ⚡ menu if the station offers both.
4. Toggle airplane mode off/on or switch Wi-Fi ↔ cellular.
5. Retry — the app reconnects automatically with backoff, but a manual retry resets the budget.

**Expected result**: the station plays, or the app clearly reports failure after its retry budget.

**Known limitations**: stations do go down for hours; the app cannot fix a dead server.

**Escalation**: if one specific station fails for days on multiple networks,
[file an issue](https://github.com/jphermans/rockfm-support/issues) with the station name.
