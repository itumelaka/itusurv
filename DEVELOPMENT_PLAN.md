# Development Plan

Updated: 28 August 2026

## Phase 0 — Project Foundation

Status: **Completed**

- [x] GitHub repository created: `itumelaka/itusurv`.
- [x] GitHub Pages selected and deployed.
- [x] PWA / custom web direction established.
- [x] Presentation-first visual direction established.
- [x] Documentation baseline created.
- [x] Version-control workflow verified.

## Phase 1 — Source Audit

Status: **Operational / continuing historical reconciliation**

- [x] Primary spreadsheet source identified.
- [x] 2024–2025 audited for production use.
- [x] 2023 historical sheet audited and integrated.
- [x] Evidence links and serotyping continuation rows handled.
- [x] Historical header compatibility added.
- [ ] Continue reconciliation of older historical years if/when they are approved for dashboard inclusion.

## Phase 2 — Positive Classification Audit

Status: **Completed for supported years**

- [x] Direct detection separated from serology/titre interpretation.
- [x] Positive event vs sample-point rules established.
- [x] AI/ND titre rows excluded from automatic direct-positive KPI.
- [x] Explicit audit override established for `MVZT0048/24`.
- [x] Pending-review handling documented.

## Phase 3 — Data Normalisation

Status: **Completed for supported years**

- [x] Locations normalised.
- [x] Sample points normalised.
- [x] Organism / serotype display values normalised.
- [x] Follow-up and re-sampling context preserved.
- [x] Positive event IDs defined.
- [x] Historical Salmonella casing canonicalised.

## Phase 4 — Analytical Validation

Status: **Completed for current baseline**

Validated all-years baseline (2023–2025):

- [x] 32 positive sample points
- [x] 15 positive events
- [x] 9 locations involved
- [x] 10 distinct findings
- [x] 15 verified positive events
- [x] 1 pending-review event
- [x] 94% audit-scope evidence coverage

## Phase 5 — Frontend Prototype

Status: **Completed**

- [x] HTML shell and visual design tokens.
- [x] Responsive 16:9 command-centre layout.
- [x] KPI, filters, charts and tables.
- [x] Projector / large-text tuning.

## Phase 6 — Interactive Dashboard

Status: **Completed / production**

- [x] Real audited API connected.
- [x] Local year filtering.
- [x] Pathogen/finding and location filtering.
- [x] Hotspot / ranking analysis.
- [x] Evidence / audit panel.
- [x] Mobile responsive layout.

## Phase 7 — PWA

Status: **Completed**

- [x] Manifest.
- [x] Service worker.
- [x] Application-shell caching.
- [x] Production cache versioning.

## Phase 8 — GitHub Pages Deployment

Status: **Completed**

Production URL:

`https://itumelaka.github.io/itusurv/`

- [x] Pages live.
- [x] Desktop verified.
- [x] Projector-style large layout verified.
- [x] Mobile responsive layout verified.
- [x] Service-worker update flow verified.

## Phase 9 — Presentation Hardening

Status: **Completed for v1.3.0**

- [x] Large-screen typography enlarged.
- [x] Command-centre visual consistency.
- [x] Mobile stacking.
- [x] Management-oriented summaries and interpretation wording.

## Phase 10 — AI Assist Phase 1A

Status: **Completed / production v1.3.0**

- [x] AI Assist panel.
- [x] Executive Summary.
- [x] Explain Current View.
- [x] Identify Risk Signals.
- [x] BM/English deterministic surveillance intent matching.
- [x] Audited-mode guardrails.
- [x] No external AI API / no AI API cost.
- [x] LLM-ready interface retained for future integration.

## Future Phase — Generative LLM (Deferred)

Status: **Not implemented by design**

Possible future work:

- secure server-side LLM endpoint;
- free-form natural-language questions;
- audited-context prompt construction;
- privacy and governance review;
- deterministic fallback;
- validation against hallucination and classification override.

No generative LLM should be enabled merely for demonstration purposes. It should only be added when an approved API/model and governance approach are available.
