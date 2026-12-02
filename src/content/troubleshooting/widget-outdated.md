---
problem: Widget information is outdated
order: 6
---

**Problem**: the home-screen widget shows an old station or track.

**Possible causes**: WidgetKit budgets refreshes; the system decides timing.

**Steps**

1. Open the app once — that refreshes the shared snapshot.
2. Remove and re-add the widget if it is truly stuck (a system-level reset).

**Expected result**: the widget catches up within minutes.

**Known limitations**: no third-party app can force WidgetKit timelines.

**Escalation**: widget shows an error state for more than a day → file an issue.
