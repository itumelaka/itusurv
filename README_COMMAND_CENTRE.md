# ITUSurv v1.0 Command Centre

Live command-centre frontend wired to the production Google Apps Script surveillance endpoint.

## Live API

`https://script.google.com/macros/s/AKfycbzdLhInhBv_dIoO36i_xfOC-VcBn00AVHFTuFp6VTrTmXpKPXDy6eEZ_u3yVhcsth_d/exec`

## Features

- Live Google Sheet refresh
- Force refresh button
- Evidence links from spreadsheet
- Audit/pending review layer
- KPI recalculation from live filtered events
- Monthly + cumulative trend
- Recurring surveillance locations
- Sample-point ranking
- Pathogen/finding ranking
- Deterministic key insights
- Recent positive events
- Event Detail modal
- Evidence modal
- PWA service worker
- Projector/TV-friendly command-centre UI

## Important

`MVZT0048/24` remains excluded from positive KPI while pending evidence reconciliation.

The frontend does not write to Google Sheets. It is read-only.

## Local test

From the repository root:

```powershell
npx serve .
```

Then open the localhost URL shown by `serve`.

## v1.0.1 readability patch

- Larger typography across filters, KPI cards, panels, rankings, hotspot cards and event table.
- Improved projector/TV readability.
- Loading copy changed to natural Bahasa Malaysia: `Memuatkan data terkini…`.

## v1.0.3 presentation XL patch

- Additional +3 to +4 size increase for hotspot cards, ranking panels, insights, audit matrix and recent events table.
- Optimised further for projector / TV viewing distance.

## v1.1.0 Mobile Responsive Release

- Desktop command-centre layout retained.
- Responsive mobile header, filters and KPI cards.
- Touch-friendly controls with larger tap targets.
- Hotspots, rankings, intelligence and audit panels stack vertically on phones.
- Recent Positive Events automatically switch from desktop table to mobile event cards.
- Evidence and Event Detail modals adapt to phone width.
- No backend/API changes required.

## v1.1.1 Filter State Fix

- Dashboard always loads the complete supported-year dataset on startup.
- Year buttons now filter already-loaded data instantly without another API call.
- `Refresh Data` re-reads all supported years from the live Google Sheet.
- Data Quality, evidence coverage and pending-review counters now follow the selected year.
- Pending-review notes from another year no longer appear under the wrong year.
- Live supported years remain 2024 and 2025 until the 2023 dataset is fully audited.

## v1.2.0 — 2023 Historical Surveillance Support

- Added 2023 alongside 2024 and 2025.
- Year buttons remain instant local filters.
- `Refresh Data` reloads all three supported years.
- Added compatibility with the historical 2023 header/data layout.
- Historical named bacteriology and parasitology findings are classified conservatively by test context.
- Historical serotyping URLs are evidence links, not serotype text.
- Serum / virology / titre rows remain excluded from direct-positive KPI.

## v1.2.1 — Classification and Evidence Hotfix

- Restricted historical named-finding rules to 2023 while preserving 2024–2025 positive classification behavior.
- Kept `MVZT0048/24` pending review with `NO_ATTACHMENT`, excluded from positive KPIs and verified evidence coverage.
- Corrected evidence coverage to respect audited evidence status and updated the production API endpoint.

## v1.2.2 — Data Normalisation Hotfix

- Canonicalised historical Salmonella serotype casing so equivalent findings share one display value.
- Cleared stale grouped evidence from the `MVZT0048/24` audit exception.

## AI Phase 1A — Deterministic Intelligence

- Added an `AI ASSIST` panel driven entirely by the current filtered, audited ITUSurv dataset.
- Provides an executive summary, current-view explanation, deterministic risk signals and supported Malay/English quick questions.
- Uses no external AI API, API key, paid service or cloud function, so Phase 1A has zero AI API cost.
- Outputs are descriptive surveillance interpretations only; they do not diagnose disease or infer causality.
- Question support is intentionally limited to summaries, year comparisons, locations, findings, evidence and audit status.
- A future phase may add generative natural-language capabilities under separate governance and validation controls.
- The user-facing mode is labelled `AI ASSIST · AUDITED MODE`; its deterministic outputs are descriptive surveillance intelligence, not disease diagnosis or outbreak confirmation.
