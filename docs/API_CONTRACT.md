# ITUSurv Surveillance API Contract v1

## Health

`GET ?action=health`

Example:

```json
{
  "ok": true,
  "service": "ITUSurv Live Surveillance API",
  "version": "1.0.0",
  "timestamp": "..."
}
```

## Surveillance

`GET ?action=surveillance&years=2024,2025`

Force refresh:

`GET ?action=surveillance&years=2024,2025&force=1`

## Top-level response

```json
{
  "ok": true,
  "meta": {},
  "kpi": {},
  "events": [],
  "pendingReview": []
}
```

## KPI

```json
{
  "positiveSamplePoints": 25,
  "positiveEvents": 12,
  "locationsInvolved": 8,
  "findings": 9,
  "verifiedEvents": 12,
  "pendingReview": 1,
  "evidenceCoveragePct": 92
}
```

Numbers above are prototype expectations, not hard-coded production values. Live values are derived from the source sheet.

## Event object

```json
{
  "eventId": "2025-MVZT0331-25",
  "year": 2025,
  "date": "2025-02-25",
  "labRef": "MVZT0331/25",
  "locationRaw": "REBAN KOSONG C A.KAMPUNG",
  "locationNormalised": "Reban Kosong Ayam Kampung C",
  "classification": "POSITIVE",
  "dashboardPositive": true,
  "evidenceStatus": "VERIFIED_REPORT",
  "evidence": [],
  "auditNote": "",
  "samples": [],
  "sourceRows": [2,3]
}
```

## Refresh-client rule

The browser must not mutate the API payload as the authoritative source. UI-specific derived metrics may be calculated client-side, but source fields and audit flags must be retained unchanged.
