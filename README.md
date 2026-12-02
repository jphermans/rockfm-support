# Rock Radio — Support & Station Hub

**Your Radio. Your Stations. Your Sound.**

Support site and station hub for the Rock Radio app (iPhone/iPad, SwiftUI).
The app plays 16 built-in rock and metal stations, with VU meters, vinyl mode
and Music Intelligence. It started life as a Scriptable script, *Rock FM Heavy
Metal Edition v2.8.4*, and grew into a native app. This site is where its
stations, docs and support pages live.

Runs entirely on GitHub Pages. No backend, no database, no accounts, and
nothing you build here leaves your device: the tools run in your browser and
export plain JSON files.

## What's here

| Area | Link | What it does |
|---|---|---|
| Landing | [/](./) | What the app does, with real screenshots |
| Station Hub | [/station-hub/](./station-hub/) | The tools (below) |
| Station Generator | [/station-hub/generator/](./station-hub/generator/) | Build a station without touching JSON |
| Collection Builder | [/station-hub/collection-builder/](./station-hub/collection-builder/) | Manage multi-station collections locally |
| Radio Discovery | [/station-hub/discovery/](./station-hub/discovery/) | Search the Radio Browser database |
| JSON Editor / Validator | [/station-hub/json-editor/](./station-hub/json-editor/) | Edit, validate, convert legacy formats |
| Stream Tester | [/station-hub/stream-tester/](./station-hub/stream-tester/) | Browser stream preview (optional) |
| Metadata Assistant | [/station-hub/metadata-assistant/](./station-hub/metadata-assistant/) | Configure now-playing endpoints |
| Collections | [/collections/](./collections/) | Public station collections, generated from the app catalog |
| Documentation | [/documentation/](./documentation/) | App guides |
| Support | [/support/](./support/) | FAQ, troubleshooting, report generators |
| Releases | [/releases/](./releases/) | Version information |
| Privacy / Terms | [/privacy/](./privacy/) · [/terms/](./terms/) | Legal pages |

## The station format

There is one exchange format, `rockfm-stations` v1. The site uses it today;
the app side is specified but not shipped yet, so I do not claim native
compatibility. When the app's importer lands, a Swift `JSONDecoder` will read
these files without adapters, because the station object is the app's own
wire model, field for field.

- Schema: [`public/schemas/rockfm-stations-v1.schema.json`](./schemas/rockfm-stations-v1.schema.json)
- Fields and rules: [`docs/STATION_FORMAT.md`](./docs/STATION_FORMAT.md)
- App-side spec: [`docs/APP_INTEGRATION.md`](./docs/APP_INTEGRATION.md)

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
.github/         ci.yml (with the Pages deploy job) · verify-stations.yml · templates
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

Node 22 or newer. Contributions go through pull requests with CI validation
and maintainer review. There is no anonymous upload path; I am not
comfortable publishing stations nobody looked at. See
[CONTRIBUTING.md](./CONTRIBUTING.md).

## Where I have to be honest with you

- The VU meters on this site are decoration. The app's meters track the real
  output gain, but they are still a simulation, and the labels say so.
- A stream test in your browser proves exactly one thing: that your browser
  played it. Not that the app will, and not that it won't.
- The public collections come straight from the app's shipping catalog. Real
  URLs, nothing invented, but nobody re-checks them daily.
- German and French fall back to English. EN and NL are complete.

The rest of the caveats live in
[`docs/KNOWN_LIMITATIONS.md`](./docs/KNOWN_LIMITATIONS.md).

## License

MIT, see [LICENSE](./LICENSE). Station names, streams and logos belong to
their operators. Site by JPHsystems (Jean-Pierre Hermans).
