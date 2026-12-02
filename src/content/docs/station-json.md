---
title: Station JSON — the shared exchange format
order: 8
---

The shared station exchange format (`rockfm-stations` v1) uses the same station object
shape as the app's built-in catalog, so files round-trip without adapters:

```json
{
  "format": "rockfm-stations",
  "schemaVersion": 1,
  "name": "My Rock Stations",
  "stations": [
    {
      "id": "custom-example-rock",
      "name": "Example Rock Radio",
      "flag": "🇧🇪",
      "mp3URL": "https://stream.example.com/live.mp3",
      "accentHex": "#FF4545"
    }
  ]
}
```

Rules worth knowing:

- At least **one stream URL** (MP3 or AAC) per station; AAC-only stations are valid.
- `id` must be unique in a collection and stable — never rename an existing id.
- URLs must be `http(s)`; `javascript:`, `data:` and `file:` are rejected.
- The full JSON Schema lives at
  [/schemas/rockfm-stations-v1.schema.json](/schemas/rockfm-stations-v1.schema.json).

Build stations in the [Station Generator](/station-hub/generator/), validate them in the
[JSON Validator](/station-hub/json-validator/), and see the repository's
`docs/STATION_FORMAT.md` for the complete field reference.

**Status:** implemented in the app — Settings → Station Collections imports
this format (file or https URL) and exports custom stations with it; the
website validator above checks the same rules. The Swift side decodes these
files without adapters (see `docs/APP_INTEGRATION.md`).
