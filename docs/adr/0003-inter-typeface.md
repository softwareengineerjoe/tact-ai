# 0003. Adopt Inter Variable (self-hosted) as the single typeface

* **Status:** Accepted
* **Date:** 2026-12-04
* **Deciders:** TACT AI engineering
* **Related requirement(s):** DESIGN_GUIDELINES section 3; MASTER 18.1, 29

## Context

DESIGN_GUIDELINES section 3 specified a system font stack and allowed one
custom face only through an ADR. System stacks resolve to different faces per
OS (SF Pro, Segoe UI, Roboto), whose widths differ, so truncation, wrapping and
table alignment vary between machines. The UI revamp targets consistent,
pixel-accurate layout and tabular numerals for metrics.

## Decision

Use **Inter Variable** as the only typeface, self-hosted through the npm
package `@fontsource-variable/inter` (latin subset woff2, bundled by Vite, no
third-party font CDN and no runtime request to Google). The system stack stays
as the fallback in `font-family`. Weights used: 400, 500, 600. No second face.

## Consequences

* Positive: identical metrics on every OS; `tabular-nums` available; open
  licence (SIL OFL 1.1); no external network dependency (privacy, CSP-friendly).
* Negative / trade-offs: about 50 KB of font data on first load.
* Follow-up actions: DESIGN_GUIDELINES section 3 updated; new dependency
  recorded in `apps/web/package.json`.
