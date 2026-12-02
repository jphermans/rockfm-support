# ARCHITECTURE.md

One repository, one shared station format, static GitHub Pages hosting,
client-side functionality, zero mandatory backend.

```
rockfm-support/
├── public/               # static assets served as-is
│   ├── schemas/          # rockfm-stations-v1 + rockfm-catalog-v1 (JSON Schema 2020-12)
│   ├── collections/      # public station collections + generated index.json catalog
│   └── screenshots/      # real app screenshots (simulator captures)
├── src/
│   ├── layouts/Base.astro    # shell: nav, theme selector, language, footer
│   ├── pages/                # static routes (see sitemap); 404 included
│   ├── components/           # interactive islands (Astro <script>, no framework)
│   ├── services/             # validation, import/export, storage, discovery, preview
│   ├── models/station.ts     # the shared station model (mirrors native Swift)
│   ├── i18n/                 # en/nl dictionaries; de/fr fall back to en
│   └── content/              # markdown docs, troubleshooting, FAQ (Astro content)
├── scripts/              # generate-catalog / validate-collections / verify-stations
├── fixtures/             # valid / invalid / legacy documents (shared with tests)
├── tests/unit/           # Vitest: schema, semantics, round trips, catalog, i18n
└── .github/workflows/    # ci.yml, deploy.yml, verify-stations.yml
```

## Key decisions

1. **Astro static output, no client framework.** Pages are pre-rendered HTML;
   interactive tools are Astro component `<script>` islands of plain TypeScript.
   Documentation, support and privacy pages remain readable without JavaScript.
2. **Single source of truth for the station shape**: `src/models/station.ts`
   (TypeScript), `public/schemas/rockfm-stations-v1.schema.json` (contract) and
   the native Swift `WireStation` are kept field-identical.
3. **Validation is layered**: JSON Schema (structure) → semantic rules
   (cross-station uniqueness, stream presence) → unknown-property warnings
   (preserve, never discard). JSON Schema alone cannot express the semantic
   layer, so both always run.
4. **Catalog is generated, never hand-edited**: `npm run catalog` walks
   `public/collections/**` and writes `index.json` with real station counts;
   CI fails when the committed catalog is stale.
5. **Trust boundary**: imported JSON and API responses are data, never code —
   no `eval`, no HTML rendering of remote content (metadata previews render as
   text), URL schemes restricted to http(s).
6. **Honesty labels**: VU meters are decorative; stream tests measure browser
   playback only; discovery availability is externally reported. Each claim on
   the site states exactly what was measured.

## Deployment

GitHub Pages via `deploy.yml` (official actions/upload-pages-artifact +
actions/deploy-pages) from `main` after CI. Base path `/rockfm-support/` is
configured in `astro.config.mjs` (env-overridable for a future custom domain).

**Note on private repositories:** GitHub Pages for a *private* repo requires a
paid GitHub plan. If the site must stay private-repo-hosted and the plan does
not allow it, options: flip the repo public, or upgrade — the build itself is
plan-independent.
