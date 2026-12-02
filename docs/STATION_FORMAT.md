# STATION_FORMAT.md

The canonical station exchange format: **`rockfm-stations` v1**.

Schema: [`public/schemas/rockfm-stations-v1.schema.json`](../public/schemas/rockfm-stations-v1.schema.json)
(JSON Schema Draft 2020-12). The station object is field-identical to the native
app's `WireStation` model (see SOURCE_ANALYSIS.md) — that compatibility is the
reason the envelope differs from any ad-hoc design.

## Envelope

```json
{
  "format": "rockfm-stations",
  "schemaVersion": 1,
  "name": "My Rock Stations",
  "description": "Optional",
  "stations": [ { …station… } ]
}
```

Single-station exports use the same envelope with one station — one format,
one parser, everywhere.

## Station object

| Property | Required | Rules |
|---|---|---|
| `id` | ✔ | `^[a-z0-9][a-z0-9-]{1,48}$`; unique within the collection; stable — renaming breaks import identity |
| `name` | ✔ | 1–60 chars |
| `flag` | ✔ | flag emoji (≤ 8 chars) |
| `countryCode` | – | `^[A-Z]{2}$` (ISO 3166-1 alpha-2) |
| `website`, `playlistURL`, `fallbackPlaylist` | – | http(s) URL |
| `mp3URL` | – | http(s); **at least one of mp3URL/aacURL required** |
| `aacURL` | – | http(s) |
| `metadataURLs` | – | ≤ 5 http(s) URLs, tried in order |
| `accentHex` | ✔ | `^#[0-9a-fA-F]{6}$` |

Limits: ≤ 500 stations per collection, ≤ 5 MB import size, 500-char URL max.

## Semantic rules (beyond JSON Schema)

- Duplicate **ids** within a collection: error.
- Duplicate **stream URLs across stations**: warning (same URL twice within one
  station is legitimate — primary + fallback quality).
- `javascript:`, `data:`, `file:` and credential URLs: error.
- Format mismatch (`rockfm-backup-1/2`): explicit refusal with explanation —
  backups are app documents, not station collections.
- Unknown properties: **warning only** — preserved on import, never silently
  discarded (documented policy; the native decoder ignores unknown keys).

## Versioning

`schemaVersion` must equal `1`. Other versions are rejected with an explicit
message — never guessed. Migration: a future v2 ships with a converter script
and a compatibility test pair; the native app keeps decoding v1.

## Files

- Website exports: `rockfm-station-<name>.json`, `rockfm-collection-<name>.json`
  (sanitized), `application/json`, UTF-8, trailing newline.
- Public library collections: `public/collections/<category>/<id>.json`, listed
  by the generated catalog `index.json` (see the catalog schema for its rules).
