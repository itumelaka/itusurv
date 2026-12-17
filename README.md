# ITU Poultry Surveillance (`itusurv`)

Interactive poultry laboratory surveillance dashboard for Institut Teknologi Unggas (ITU).

## Project Goal

ITUSurv is a presentation-first, interactive web/PWA dashboard that helps management understand poultry laboratory surveillance findings, especially positive laboratory detections, recurring locations, sample points, organisms and year-to-year patterns.

The dashboard is designed for large-screen presentation on projectors and 60-inch TVs while remaining usable on desktop and mobile devices.

## Production Status

**Current frontend release: v1.5.0**

Production dashboard:

`https://itumelaka.github.io/itusurv/`

Current audited dashboard coverage: **2023, 2024 and 2025**.

Select **2026** in the year filters to include its live positive records in the dashboard charts, KPIs, event table and AI Assist. It starts deselected so the initial view remains 2023–2025. Views including 2026 show the data as provisional pending a review of laboratory reports. Evidence coverage and verified totals are unavailable for views that include 2026. Samples without recorded results are excluded from the positive counts.

Current dataset status: **PROVISIONAL** pending continued historical evidence reconciliation.

Validated all-years surveillance baseline as of 28 August 2026:

- 32 positive sample points
- 15 positive laboratory events
- 9 locations involved
- 10 distinct findings
- 15 verified positive events
- 1 pending-review event
- 94% audit-scope evidence coverage

These values are derived dynamically from the audited surveillance API and are not hardcoded into the frontend.

## Core Questions

The dashboard is designed to answer:

1. What organisms or laboratory findings are detected most frequently?
2. Which locations are repeatedly associated with positive findings?
3. Which sample points are most frequently positive?
4. How often do positive findings recur within a year and across years?
5. Are there recurring surveillance signals that deserve attention?
6. How do patterns differ between selected years and locations?
7. Are there evidence gaps or records that remain under review?

## Current Architecture

```text
Google Sheets / Google Drive evidence
                |
                v
       Google Apps Script audit API
                |
                v
     Normalised audited event dataset
                |
                v
       GitHub Pages / PWA frontend
                |
                +--> KPI / trends / rankings
                +--> AI Assist audited intelligence
```

The browser fetches the complete supported-year dataset from the production Google Apps Script endpoint. Year filtering is then performed locally for fast interaction. `Refresh Data` reloads the latest audited source dataset.

## AI Assist

ITUSurv v1.3.0 includes **AI ASSIST · AUDITED MODE**.

The current implementation is **deterministic audited intelligence**, not a generative LLM. It provides:

- supported Malay/English surveillance questions;
- executive summary generation;
- current-view explanation;
- deterministic risk-signal identification;
- recurring location and finding analysis;
- year comparison;
- evidence and pending-review interpretation.

It uses no external AI API, API key, paid service or cloud AI function.

The AI Assist interface is intentionally **LLM-ready**. A future generative model can be connected through a secure server-side API without redesigning the dashboard. Any future LLM integration must preserve audited data context, privacy controls and the existing classification safeguards.

## Important Interpretation Principles

- A **positive sample point** is not the same as a **positive laboratory event**.
- Multiple positive samples in one laboratory event count as multiple sample points but one event.
- Serology / titre data such as AI/ND HI values are not automatically treated as direct pathogen-positive events.
- Recurring detection is a surveillance signal; it does not by itself confirm outbreak, transmission or causality.
- `MVZT0048/24` remains `PENDING_REVIEW`, is excluded from positive KPI and has no qualifying attachment under the current audit decision.
- Source laboratory records remain authoritative; the normalised audited dataset is the dashboard analytical source of truth.

## Product Features

- Dark command-centre presentation interface
- Responsive desktop / projector / mobile layout
- Year, pathogen and location filtering
- KPI cards and surveillance trends
- Location hotspot and finding rankings
- Evidence and data-quality indicators
- Pending-review audit visibility
- AI Assist deterministic intelligence
- PWA manifest and service-worker cache
- Live Google Apps Script data refresh

## Documentation

- `PROJECT_CHARTER.md`
- `ARCHITECTURE.md`
- `DATA_MODEL.md`
- `POSITIVE_CLASSIFICATION_RULES.md`
- `DATA_NORMALISATION.md`
- `DASHBOARD_SPEC.md`
- `DEVELOPMENT_PLAN.md`
- `DECISIONS.md`
- `SOURCE_AUDIT.md`
- `README_COMMAND_CENTRE.md`
- `docs/2023_AUDIT_NOTE.md`

## Repository

Repository: `itumelaka/itusurv`

GitHub Pages:

`https://itumelaka.github.io/itusurv/`
## Semua Keputusan

The [all-results view](https://itumelaka.github.io/itusurv/results.html) shows individual, sanitised spreadsheet result rows grouped by month, type and outcome. Yearly records and dedicated AI/ND tables are selectable. The extra 2024 results and 2025 testing register are in the reference view because their entries can overlap the yearly tables.

For a snapshot update, read formatted cell values from the spreadsheet and save a JSON object `{ modifiedAt, sheets }` privately. `modifiedAt` is the Drive modified timestamp and `sheets` maps confirmed tab names to arrays of row values. Run `node scripts/build-all-results.js input.json > data/all-results.json`. Check the change in record counts and statuses before publishing. Only commit the generated snapshot. It contains no source spreadsheet identifiers, report links, exact locations or raw notes. The positive-surveillance view continues to use the live API.
