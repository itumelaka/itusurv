# PATCH 001 — Live API reconciliation

Fixes found during first real GAS deployment test.

## Fix 1 — Data Quality scope

Before:
- verifiedEvents counted all evidence-bearing events, including non-positive serology/non-positive laboratory rows.
- output observed: verifiedEvents = 44.

After:
- Data Quality is scoped to positive dashboard events plus explicit pending-review events.
- Verified counts only dashboard-positive events that have evidence.
- Evidence coverage denominator is positive + pending-review events.

Expected current prototype:
- positive events = 12
- pending review = 1
- verified positive events = 12
- evidence coverage = 92% (12/13)

## Fix 2 — 5 May 2025 evidence block grouping

Rows with no explicit MVZT reference are now grouped by contiguous sampling block:
- same source year
- same sampling date
- same raw location
- consecutive block in the sheet

This attaches an evidence URL placed on the first row of a sampling block to later positive rows in that same block.

Expected corrections:
- Pullet 05/05/2025 positive Tabung Air inherits the Pullet lab/serotyping evidence.
- Ayam Kampung 05/05/2025 positive Lantai inherits the Ayam Kampung re-sampling/serotyping evidence.

## Fix 3 — confirmed operational context

- `AYAM KAMPUNG REBAN A` → `Reban Ayam Kampung A`
- 25/02/2025 Reban C → pre-move empty-house context
- 05/05/2025 Pullet → follow-up investigation
- 05/05/2025 Ayam Kampung → `Reban C Ayam Kampung`, re-sampling, parent MVZT0331/25
