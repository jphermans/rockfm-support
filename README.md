# Rock Radio — Support & Station Hub

**Your Radio. Your Stations. Your Sound.**

The official support website and station hub for the native
[Rock Radio](https://rockfmonline.be) SwiftUI app (iPhone/iPad) — a rock & metal
radio player with 16 built-in stations, analog VU meters, vinyl mode and Music
Intelligence, ported from the Scriptable *Rock Radio Heavy Metal Edition v2.8.4*
implementation.

This is a **static site on GitHub Pages**: no backend, no database, no accounts.
Every tool runs in your browser; your station data stays on your device.

## What's here

| Area | Link | What it does |
|---|---|---|
| Landing | [/](./) | App introduction with real screenshots and an honest feature list |
| **Station Hub** | [/station-hub/](./station-hub/) | The tools (below) |
| Station Generator | [/station-hub/generator/](./station-hub/generator/) | Create a station without writing JSON |
| Collection Builder | [/station-hub/collection-builder/](./station-hub/collection-builder/) | Manage multi-station collections locally |
| Radio Discovery | [/station-hub/discovery/](./station-hub/discovery/) | Search the public Radio Browser database |
| JSON Editor / Validator | [/station-hub/json-editor/](./station-hub/json-editor/) | Edit, validate, convert legacy formats |
| Stream Tester | [/station-hub/stream-tester/](./station-hub/stream-tester/) | Optional browser stream preview |
| Metadata Assistant | [/station-hub/metadata-assistant/](./station-hub/metadata-assistant/) | Configure now-playing endpoints |
| Collections | [/collections/](./collections/) | Curated public station collections (real app-catalog data) |
| Documentation | [/documentation/](./documentation/) | App guides |
| Support | [/support/](./support/) | FAQ, troubleshooting, bug/feature report generators |
| Releases | [/releases/](./releases/) | Version information |
| Privacy / Terms | [/privacy/](./privacy/) · [/terms/](./terms/) | Legal templates |

## The shared station format

One canonical, versioned exchange format — `rockfm-stations` v1 — used by the
website today and specified for the native app:

- Schema (JSON Schema Draft 2020-12):
  [`public/schemas/rockfm-stations-v1.schema.json`](./schemas/rockfm-stations-v1.schema.json)
- Field reference and rules: [`docs/STATION_FORMAT.md`](./docs/STATION_FORMAT.md)
- Native app side spec: [`docs/APP_INTEGRATION.md`](./docs/APP_INTEGRATION.md)
  (**planned** in the app — no native compatibility is claimed yet)

The station object is deliberately field-identical to the app's built-in wire
model, so files round-trip without adapters once the app ships its importer.

## Repository layout

```
public/          schemas, collections (+ generated catalog), icons, screenshots
src/             Astro pages, components (client-side islands), services, i18n
content/         documentation, troubleshooting and FAQ markdown
scripts/         generate-catalog · validate-collections · verify-stations
fixtures/        valid / invalid / legacy documents shared with the tests
tests/           Vitest unit + integration suites
docs/            SOURCE_ANALYSIS · ARCHITECTURE · STATION_FORMAT ·
                 APP_INTEGRATION · DEVELOPMENT_ROADMAP · KNOWN_LIMITATIONS
.github/         ci.yml · deploy.yml (Pages) · verify-stations.yml · templates
```

## Development

```sh
npm install
npm run dev        # dev server
npm test           # Vitest
npm run check      # type check
npm run lint       # ESLint
npm run build      # production build (GitHub Pages base path baked in)
npm run catalog    # regenerate public/collections/index.json
```

Node 22+ required. Contributions: see [CONTRIBUTING.md](./CONTRIBUTING.md) —
station collections arrive via pull request with CI validation and maintainer
review; there is no anonymous upload path, by design.

## Honest-status notes

- The VU meters on this site are **decorative**, and the app's are simulated
  program deflection over a real output-gain signal — every page says so.
- A browser stream test never proves or disproves native playback.
- Public collections come from the app's shipping catalog; "curated" does not
  mean continuously stream-verified.
- German/French fall back to English for now (EN/NL complete).

Full list: [`docs/KNOWN_LIMITATIONS.md`](./docs/KNOWN_LIMITATIONS.md).

## License

MIT — see [LICENSE](./LICENSE). Station names, streams and logos belong to
their respective operators.
