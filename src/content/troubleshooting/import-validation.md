---
problem: Station import fails or JSON validation fails
order: 7
---

**Problem**: a station JSON file is rejected by the website's validator (or, once
shipped, by the app's importer).

**Possible causes and fixes**

- `Missing required property "name"` — every station needs a name.
- `No supported stream URL provided` — set `mp3URL` or `aacURL` (AAC-only is fine).
- `Duplicate identifier "…"` — ids must be unique in a collection; rename one.
- `Unsupported schema version` — the file was made for a future/older format version.
- Invalid URLs — only `http(s)` is accepted; `javascript:`, `data:`, `file:` are rejected.
- It is a full application **backup** (`rockfm-backup-1`) — the JSON Editor extracts
  custom stations from it automatically.

**Steps**: paste the file into the [JSON Validator](/station-hub/json-validator/) —
every message names the station index and the field.

**Expected result**: a valid file downloads with the "validated" path.

**Known limitations**: the validator checks structure and semantics, not whether the
stream server is alive.
