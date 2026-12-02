# DEVELOPMENT_ROADMAP.md

Phase plan per the project brief. Statuses are honest: ✔ done and verified,
◐ partially done, ○ planned. A phase with unresolved critical defects blocks
the next one.

- **Phase 0 — Analysis & compatibility** ✔
  Native app + JS reference inspected; shared format fixed to the native wire
  model; schema, fixtures and docs (SOURCE_ANALYSIS, ARCHITECTURE,
  STATION_FORMAT, APP_INTEGRATION, KNOWN_LIMITATIONS) written.
- **Phase 1 — Website foundation** ✔
  Astro static output, GitHub Pages base path, design system with 5 themes,
  responsive navigation, i18n scaffolding (en/nl; de/fr fallback), landing page
  with real screenshots.
- **Phase 2 — Station Generator** ✔
  Form + validation + live JSON + previews + stable ids + copy/download +
  add-to-collection + import + reset/undo.
- **Phase 3 — Collection Builder** ✔
  CRUD, reorder (buttons + drag-drop import), search/filter/sort, duplicates,
  merge on import, local persistence with quota handling, validated export,
  bulk operations, stats.
- **Phase 4 — Advanced tools** ✔/◐
  ✔ JSON Editor (format/validate/legacy-convert/download), JSON Validator,
  Stream Tester, Metadata Assistant, Radio Discovery (fallback servers,
  debounce, cancel, pagination, add-to-collection). ◐ editor is a textarea —
  no syntax highlighting yet (documented).
- **Phase 5 — Public library** ✔
  6 real collections from the app catalog, generated catalog + schema, static
  pages, direct downloads, copy-link, client-side QR codes.
- **Phase 6 — Native integration** ○
  Spec complete (APP_INTEGRATION.md); Swift implementation + cross-project
  tests pending. Not claimed as done.
- **Phase 7 — Support & docs** ✔/◐
  ✔ 8 documentation pages, 8 troubleshooting guides, FAQ, bug/feature report
  generators, release page, privacy & terms templates. ◐ content grows with
  app releases.
- **Phase 8 — QA** ◐
  ✔ Vitest suites, CI type/lint/test/validation/build checks, build sanity
  route assertions. ○ Playwright e2e and physical-device browser passes are
  pending (planned before public launch).
- **Phase 9 — Deployment** ◐
  ✔ deploy.yml with official Pages actions; deployment requires enabling Pages
  (GitHub Actions source) and — for a private repo — a paid GitHub plan.
- **Phase 10 — Optional** ○
  PWA/offline, scheduled verification ✔ (workflow exists, manual review),
  more languages, more collections, JSON editor syntax highlighting.
