# SOURCE_ANALYSIS.md

Phase 0 analysis of the native Rock Radio SwiftUI app (primary reference) and the
Scriptable `RockFM-v2.8.4.js` implementation (secondary), performed 2026-12-02
against the app repository.

## Native station model (primary reference)

`RockFM/Core/Configuration/StationCatalog.swift` — `WireStation` (Codable), catalog
file `RockFM/Resources/stations.json`, format id `rockfm-stations-1`, 16 stations:

| Property | Type | Required | Notes |
|---|---|---|---|
| `id` | String | yes | stable identifier, e.g. `rockfm`, `rametal` |
| `name` | String | yes | display name |
| `flag` | String | yes | flag emoji |
| `countryCode` | String? | no | ISO 3166-1 alpha-2 |
| `website` | String | yes in catalog | station site |
| `playlistURL` | String | yes in catalog | playlist page for scraping |
| `mp3URL` | String | yes | MP3 stream |
| `aacURL` | String? | no | AAC stream |
| `metadataURLs` | [String]? | no | Icecast/Shoutcast endpoints, tried in order |
| `fallbackPlaylist` | String? | no | onlineradiobox.com style fallback |
| `accentHex` | String | yes | `#RRGGBB` accent color |

The runtime `Station` adds `isBuiltIn` (not persisted).

**Decision:** the shared exchange format `rockfm-stations` v1 uses exactly this
station object shape — see `public/schemas/rockfm-stations-v1.schema.json` — so a
native `JSONDecoder` decodes website exports without adapters.

## Custom stations

`RockFM/Services/StationStore.swift`: custom stations persist as a bare
`[Station]` Codable array in `custom-stations.json` (Application Support).
Built-ins and customs are merged at load; built-ins are protected from id
collisions. **There is no UI for JSON import/export of collections today** —
native import/export is specified in APP_INTEGRATION.md and planned.

## Backups (legacy tolerance)

`RockFM/Services/BackupService.swift`: `rockfm-backup-1` (legacy Scriptable
`{format, files: {…}}` shape) and `rockfm-backup-2` (manifest-based). Custom
stations ride in `files["custom-stations.json"]`. The website's importer
extracts exactly that entry and ignores everything else — a backup is never
treated as a station collection.

## Metadata providers (native, as implemented)

- Shoutcast `stats?json=1` (`songtitle`)
- Icecast `status-json.xsl` (`icestats.source.artist/title`)
- ICY stream title (read from the audio stream, `TimedMetadataReader`)
- Dedicated providers: Radio Paradise, SomaFM, KEXP, FIP Rock
- Web scrape: onlineradiobox.com, Rock FM official playlist page

This list is mirrored in `src/models/station.ts` (`METADATA_PROVIDER_IDS`).

## Catalog reality check

All 16 built-in station entries (ids, stream URLs, metadata endpoints, accent
colors) were extracted from `stations.json` into this repository's public
collections — no stream URL on this site is invented. Sources for the JS
reference: single-file Scriptable app, `station()` registry, same 16 stations.

## Versioning

App: `1.0.0` (AppConfiguration.version). Exchange format: versioned via
`schemaVersion`, currently `1`, with an explicit rejection policy for other
versions.
