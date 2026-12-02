# SECURITY.md

## Reporting a vulnerability

Please open a **private** security advisory on
`https://github.com/jphermans/rockfm-support/security/advisories/new`
(or contact the maintainer via GitHub). Do not open public issues for
vulnerabilities.

## Model

This is a static website: no backend, no database, no user accounts, no
server-side code. The attack surface is:

1. **Untrusted JSON** (imports, public collections, contributions):
   parsed with `JSON.parse`, never executed; no `eval` anywhere (lint-enforced);
   rendered as text, never as HTML.
2. **External services** (Radio Browser, streams, metadata endpoints): called
   only on explicit user action, with timeouts and cancellation. CSP meta
   tag restricts script sources (see below).
3. **URL safety**: station URLs restricted to `http(s)`; `javascript:`,
   `data:`, `file:` and credential URLs rejected at validation and at fetch time.
4. **GitHub Actions**: minimal permissions per workflow; pull requests run
   CI with `contents: read` only; deployment runs only from `main` after CI.
   The scheduled verifier is SSRF-hardened (private/loopback/link-local
   ranges rejected, redirect targets re-validated, response caps).

## Content Security Policy

GitHub Pages cannot set response headers, so a CSP `meta` element is used
(inline scripts from the build are allowed; the limitation versus header-based
CSP is documented — meta CSP cannot control frame-ancestors).

## Credentials

There are no secrets in this repository, and the frontend never holds tokens.
CI uses the standard GitHub-provided tokens only.
