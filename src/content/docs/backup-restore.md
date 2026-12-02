---
title: Backup and restore
order: 6
---

Settings → Backup & Restore round-trips everything the app persists:

- favorites, custom stations, station order, recent stations
- per-station metadata and history
- listening statistics (daily and per-track)
- themes/settings, artwork cache index, station health

**Backups are documents you save somewhere safe** (Files, iCloud Drive…). The restore
is staged: the file is validated first and applied at next launch; a failed restore
rolls back to the pre-restore state.

Two formats exist: `rockfm-backup-1` (the legacy Scriptable shape) and `rockfm-backup-2`
(with an explicit manifest). The app reads both.

A backup is **not** a station collection — this website's tools will not mistake one
for the other; they can extract custom stations from a backup when you import it into
the JSON Editor.
