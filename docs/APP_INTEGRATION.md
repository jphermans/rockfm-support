# APP_INTEGRATION.md

Specification for the native Rock Radio (SwiftUI) side of the station exchange.
**Status: file import, URL import and export are implemented in the app and
covered by tests that decode this repository's fixtures (see §5); the Online
Station Library (catalog browsing inside the app) remains planned.**

## What the app should implement (Phase 6)

### 1. Swift models

Decode `rockfm-stations` v1 with the existing `Station` Codable shape —
the wire fields already match (SOURCE_ANALYSIS.md):

```swift
struct StationCollectionDocument: Codable {
    let format: String          // "rockfm-stations"
    let schemaVersion: Int      // must be 1
    let name: String?
    let description: String?
    let stations: [Station]
}
```

Validation rules to mirror (the website enforces the same):
unique ids within the document; ≥ 1 stream per station; http(s) URLs only;
`schemaVersion == 1` or reject with an explicit message.

### 2. Import paths

- **File import**: Files picker (`UIDocumentPickerViewController`), 5 MB cap,
  decode → validate → preview (name, version, counts: new / existing /
  duplicate / invalid) → user resolves conflicts (skip / add / update custom) →
  transactional apply.
- **URL import**: paste an HTTPS URL (e.g. a collection page's direct JSON
  link), 15 s timeout, 5 MB body cap, redirect policy max 3, validate before
  preview.
- **Online Station Library** (optional): fetch
  `https://jphermans.github.io/rockfm-support/collections/index.json`, cache the
  last good catalog locally, resolve `path` values **relative to the catalog
  URL** with `URL(string: path, relativeTo: catalogURL)`, offer per-collection
  import and update checks by `collectionVersion`. The app must work fully
  when GitHub Pages is unreachable.

### 3. Safety rules (non-negotiable)

- Built-in stations can never be overwritten; imports may only add custom
  stations or update existing *custom* stations with user confirmation.
- Never start playback automatically after an import.
- Imports are transactional — a failed apply leaves persisted state untouched.
- The app must never treat a `rockfm-backup-1/2` document as a station
  collection (separate code path, as today).

### 4. Export

Export custom stations as a `rockfm-stations` v1 document (same encoder) via
Share Sheet. Round trip must be covered by tests: website export → app import
→ app export → website import, with all supported properties surviving.

### 5. Shared fixtures

This repository's `fixtures/` directory is the shared corpus: `valid/basic.json`,
`valid/aac-only.json`, the invalid set, and the legacy backup sample. The app's
test target should vendor these files and decode them in XCTest/Swift Testing
suites. Cross-project compatibility is only claimed when those tests run green.

## Verification plan (when implemented)

1. Website-generated JSON decodes in the app (fixtures + generated files).
2. App exports import on the website.
3. Property round trips survive (incl. AAC-only stations and metadata lists).
4. Catalog-relative URL resolution matches the website's (standards-based).
5. Built-in protection and transactional rollback verified by tests.
