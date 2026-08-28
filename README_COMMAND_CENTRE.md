# ITUSurv v1.0 Command Centre

Live command-centre frontend wired to the production Google Apps Script surveillance endpoint.

## Live API

`https://script.google.com/macros/s/AKfycby8Bbss1WBswbDF1kLGqnPTwC0q3BcCqFCS3hz4dUn-S-4Zj7z3Pb4_O36CM5sX3gj3/exec`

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
