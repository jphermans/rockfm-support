---
title: Custom stations in the app
order: 2
---

Rock FM supports custom stations natively: **Stations → add**. The form matches the
source app's `editCustom()` fields:

- Station name (required)
- Country code (optional, e.g. `BE`)
- MP3 stream URL (at least one stream required)
- AAC stream URL (optional)
- Metadata URL (optional — Icecast `status-json.xsl` or Shoutcast `stats?json=1`)
- Accent color

Custom stations are stored in `custom-stations.json` inside the app's container and are
included in app backups. Built-in stations can never be overwritten by a custom station
with the same identifier — the app keeps them separate.

## Sharing custom stations

*Today*, the way to move custom stations between devices is a full app backup
(Settings → Backup & Restore). *Planned*: the shared rockfm-stations JSON exchange
format on this website — see the [Station Hub](/station-hub/) and the
[integration spec in the repository docs](https://github.com/jphermans/rockfm-support/blob/main/docs/APP_INTEGRATION.md).
The website's generator and collection builder already produce valid files for that format.
