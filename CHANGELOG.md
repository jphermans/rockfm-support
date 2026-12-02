# CHANGELOG.md

All notable changes to the Rock Radio support website.

## 1.0.0 — 2026-12-02

### Added

- Astro static site: landing page (real app screenshots), Station Hub,
  collections library, documentation (8 guides), support center with FAQ and
  8 troubleshooting articles, releases, privacy & terms templates, 404.
- Shared station exchange format `rockfm-stations` v1: JSON Schema
  (Draft 2020-12) field-identical to the native app's wire model, layered
  semantic validation, unknown-property preservation policy.
- Station Generator, Collection Builder, JSON Editor, JSON Validator,
  Stream Tester, Metadata Assistant, Radio Discovery — all client-side,
  no backend.
- Public collection library: 6 collections generated from the app's shipping
  catalog (real stream URLs, nothing invented) + machine-readable generated
  catalog with its own schema.
- Legacy tolerance: import of `rockfm-backup-1` backups (custom stations
  extraction) and native `custom-stations.json` arrays.
- Five themes matching the app (Heavy Metal default), EN/NL interface strings.
- Bug report and feature request Markdown generators.
- CI (type check, lint, tests, collection validation, stale-catalog guard,
  build sanity checks) and GitHub Pages deployment via official actions.
- Optional scheduled station reachability verification (SSRF-hardened,
  conservative, non-blocking).
- 22 unit/integration tests over shared fixtures.
