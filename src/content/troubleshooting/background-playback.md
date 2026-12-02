---
problem: Background playback stops
order: 3
---

**Problem**: audio stops when the screen locks or the app goes to the background.

**Possible causes**

- iOS suspended the app (background audio entitlement issues in test builds).
- A route change (unplugging headphones) paused playback by design.
- An interruption (call, Siri) was not resumed.

**Steps**

1. Check Settings → the app is allowed Background App Refresh/audio; the shipping
   build declares the audio background mode.
2. If unplugging headphones pauses: that is the platform convention, not a bug — tap play.
3. After a call: use the Lock Screen play button.

**Expected result**: playback continues with the screen off.

**Known limitations**: development/test builds can behave differently from the App Store build.

**Escalation**: reproduce it, note the iOS version, and file a bug report via the
[bug report generator](/support/bug-report/).
