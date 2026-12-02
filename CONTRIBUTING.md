# CONTRIBUTING.md

## Station contributions (the main path)

1. Fork/branch, add `public/collections/<category>/<your-collection>.json`
   following `public/schemas/rockfm-stations-v1.schema.json`.
2. Every station needs at least one **public** http(s) stream URL — no
   credentials, no private/authenticated streams, nothing invented.
3. Prefix custom station ids with `custom-`; ids must be unique.
4. Run `npm run validate:collections && npm run catalog` and commit the
   regenerated `index.json`.
5. Open a pull request. CI validates automatically; a maintainer reviews
   before publication. There is no anonymous upload path by design.

## Website code

- Node 22, `npm ci`, then `npm run check && npm run lint && npm test`.
- Keep the station model in lockstep with the native app and the JSON Schema
  (`docs/STATION_FORMAT.md` is the contract).
- No backend, no client framework, no new dependency without justification.
- Never render untrusted content as HTML; never `eval` (lint-enforced).
- All claims on the site must be verifiable — do not mark stations "verified"
  or features "shipped" that were not tested.

## Local preview

```sh
npm install
npm run dev         # dev server
npm run build       # production build under dist/ (Pages base path)
npm run preview     # serve the built site
```
