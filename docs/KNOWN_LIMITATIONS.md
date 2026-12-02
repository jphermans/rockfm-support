# KNOWN_LIMITATIONS.md

Everything we know the site/app does not (yet) do — stated plainly.

## Native integration

The app implements `rockfm-stations` v1 **file import, URL import and custom
station export** (Settings → Station Collections), with an import preview and
conflict handling that never touches built-in stations. Cross-project
compatibility is backed by tests in the app that decode this repository's
fixtures (`fixtures/valid/…`). The **Online Station Library** (browsing this
site's collection catalog inside the app) is still planned.

## Stream verification

- A successful browser stream preview does NOT guarantee native iOS playback.
- A failed browser preview does NOT prove a station is broken (CORS,
  mixed-content, codec policies differ).
- The scheduled workflow checks endpoint **reachability** (HTTP HEAD) only —
  never decoding or playback. Failures are reported, stations are not removed.
- Public collections are sourced from the app's shipping catalog; "curated"
  does not mean continuously stream-verified.

## Metadata

AVPlayer exposes no audio-level tap, and metadata previews from a browser can
be blocked by CORS while working fine in the app. The assistant reports
"verification blocked" rather than claiming failure.

## Radio Discovery

Availability data is Radio Browser's externally reported state. Server
outages degrade search; manual station creation always remains available.

## i18n

Interface strings exist for English and Dutch; German and French currently
fall back to English. Content pages (docs, support) are English-only for now.
Station names and JSON data are never translated.

## JSON Editor

Plain textarea: parsing, validation, formatting and legacy conversion work;
syntax highlighting and inline error markers are on the roadmap.

## Hosting

GitHub Pages for a **private repository** requires a paid GitHub plan. If
Pages cannot be enabled, the built site still works anywhere static files can
be served, and the workflows remain valid.

## Browser storage

Draft collections live in LocalStorage (a few MB at most). Quota errors are
reported with an export-first suggestion; clearing site data deletes drafts —
export anything you want to keep.

## QR codes

Generated client-side from public URLs only. Private drafts are never encoded
into public URLs. Universal Links are out of scope until the app implements
them (and GitHub Pages subpath association requirements are verified).

## Not implemented (by design)

No backend, no database, no Docker/K8s, no user accounts, no tracking, no
anonymous station uploads. Station contributions go through pull requests
with CI validation and maintainer review.
