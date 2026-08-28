# Development Plan

## Phase 0 — Project Foundation

Status: **In progress**

Tasks:

- [x] Create GitHub repository.
- [x] Choose repository name `itusurv`.
- [x] Choose GitHub Pages as target hosting.
- [x] Select PWA / custom web direction.
- [x] Select projector-first visual direction.
- [x] Establish initial documentation baseline.
- [ ] Commit foundation documentation.
- [ ] Verify clean repository state.

## Phase 1 — Source Audit

Tasks:

- [ ] Inventory spreadsheet sheets / years.
- [ ] Inventory Google Drive source folders.
- [ ] Identify bacteriology reports.
- [ ] Identify virology reports.
- [ ] Identify serology reports.
- [ ] Identify serotyping reports.
- [ ] Identify repeat / resample reports.
- [ ] Identify existing positive-case folders.
- [ ] Record source coverage by year.
- [ ] Record missing or ambiguous source periods.

Output:

`SOURCE_AUDIT.md`

## Phase 2 — Positive Classification Audit

Tasks:

- [ ] Extract candidate positive findings.
- [ ] Separate direct detection from serology.
- [ ] Review AI/ND titre records.
- [ ] Review ambiguous wording.
- [ ] Establish audited positive rules.
- [ ] Document unresolved cases.

Output:

Audited classification logic.

## Phase 3 — Data Normalisation

Tasks:

- [ ] Normalise locations.
- [ ] Normalise sample points.
- [ ] Normalise organism names.
- [ ] Preserve serotype detail.
- [ ] Identify duplicate reports.
- [ ] Group follow-up serotyping.
- [ ] Define positive event IDs.

Output:

Master normalised dataset.

## Phase 4 — Analytical Validation

Calculate and verify:

- [ ] total samples;
- [ ] positive samples;
- [ ] positive events;
- [ ] positive locations;
- [ ] organisms detected;
- [ ] monthly trend;
- [ ] annual trend;
- [ ] top sample points;
- [ ] recurring hotspots;
- [ ] positivity rates where denominator is valid.

No number is production-ready until traceable to source data.

## Phase 5 — Frontend Prototype

Tasks:

- [ ] Create HTML shell.
- [ ] Create visual design tokens.
- [ ] Build responsive 16:9 layout.
- [ ] Build filter bar.
- [ ] Build KPI cards.
- [ ] Build first charts.
- [ ] Load sample JSON.
- [ ] Validate projector readability.

## Phase 6 — Interactive Dashboard

Tasks:

- [ ] Connect real processed dataset.
- [ ] Add cross-filtering.
- [ ] Add hotspot interactions.
- [ ] Add detail tooltips.
- [ ] Add year transitions.
- [ ] Add presentation mode.
- [ ] Add subtle animations.

## Phase 7 — PWA

Tasks:

- [ ] Add manifest.
- [ ] Add service worker.
- [ ] Cache application shell.
- [ ] Cache last validated dataset.
- [ ] Add offline state.
- [ ] Add data version / freshness metadata.

## Phase 8 — GitHub Pages Deployment

Tasks:

- [ ] Enable Pages.
- [ ] Verify base paths for `/itusurv/`.
- [ ] Test direct load.
- [ ] Test service-worker scope.
- [ ] Test desktop.
- [ ] Test projector / TV.
- [ ] Test mobile fallback.
- [ ] Publish production URL.

Planned URL:

`https://itumelaka.github.io/itusurv/`

## Phase 9 — Presentation Hardening

Tasks:

- [ ] Verify labels at distance.
- [ ] Verify colours on projector.
- [ ] Verify animation speed.
- [ ] Verify offline fallback.
- [ ] Verify data timestamp.
- [ ] Prepare presentation flow.
