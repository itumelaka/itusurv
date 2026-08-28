# ITUSurv v1 — Live Surveillance Architecture

## Goal

Convert the current static prototype into a live surveillance dashboard where a user can press **Refresh Data** and immediately retrieve the latest laboratory rows and evidence URLs from the master Google Sheet.

## Production flow

```text
Google Sheet (master laboratory data)
          |
          v
Google Apps Script Web App
  - read yearly tabs
  - normalise values
  - classify direct-positive findings
  - group rows into laboratory events
  - aggregate evidence URLs
  - apply explicit audit overrides
          |
          v
JSON Surveillance API
          |
          v
GitHub Pages Dashboard
  - Refresh Data
  - KPI recomputation
  - trend / hotspot / rankings
  - Event Detail
  - Lihat Bukti
  - data quality / audit flags
```

## Source spreadsheet

Spreadsheet ID:

`1j-ZLQ5TymsFz4Y0hiy7sarpyd5v0JoI4U6fJRc_lfCQ`

Verified source columns for tabs 2024 and 2025:

- BIL
- TERNAKAN
- TARIKH SAMPEL
- JENIS SAMPEL
- KEPUTUSAN / FINDINGS (LAB.REF)
- SEROTYPING RESULT
- UJIAN
- JUMLAH SAMPLE
- CATATAN
- LAPORAN MAKMAL
- LAPORAN KES POSITIF

Evidence URLs are read directly from the spreadsheet, including rich-text hyperlinks where present.

## Refresh behaviour

The dashboard will use a button labelled **Refresh Data**.

Expected behaviour:

1. disable button and show loading state;
2. request the latest JSON from GAS with `force=1`;
3. validate API response;
4. replace in-memory dashboard dataset;
5. recompute all KPI/chart/table views;
6. update `Last sync`;
7. show number of events loaded;
8. preserve current filter where still valid;
9. show a visible error state without deleting the last known good dataset if refresh fails.

A short 60-second server-side cache is used for normal reads. `force=1` bypasses the cached response.

## Positive classification boundary

The API must not treat every laboratory row as positive.

Initial deterministic rules:

- `NOT ISOLATED` → not positive.
- `ISOLATED` → direct-positive candidate.
- `CATATAN` containing `Isolated E.Coli` → E. coli positive even when Salmonella is not isolated.
- named parasitology finding → direct-positive candidate.
- AI/ND serology, HI titre, GMT and antibody-only data are excluded from direct-positive KPI.
- `TB` in 2024 serotyping means **Tidak Berkaitan**, not an organism.
- explicit audit overrides can exclude a row/event from KPI.

### MVZT0048/24

Locked as:

- `classification = PENDING_REVIEW`
- `dashboardPositive = false`
- excluded from positive KPI/trend/hotspot/rankings
- retained in audit status until the original source report is recovered.

## Evidence model

Each event returns:

```json
{
  "evidence": [
    {
      "type": "LAB_REPORT",
      "label": "Laporan Makmal",
      "url": "https://drive.google.com/..."
    },
    {
      "type": "POSITIVE_CASE",
      "label": "Laporan Kes Positif",
      "url": "https://drive.google.com/..."
    }
  ]
}
```

Evidence is deduplicated by URL at event level.

## Security / privacy

The dashboard repository can remain public, but any Google Drive URL returned to the frontend becomes visible to visitors who inspect browser/network data.

The Drive file itself remains governed by its Google Drive permission.

Before production deployment, decide whether:

1. evidence is intentionally accessible to dashboard viewers; or
2. evidence must be protected behind authenticated access.

## AI roadmap

### Phase AI-0 — deterministic intelligence, no paid model required

Build from the same JSON:

- evidence-gap detector;
- recurrence detector;
- hotspot explanation;
- automatic key-insight sentences;
- data-quality warnings;
- likely typo/normalisation suggestions.

These are rule-based and auditable.

### Phase AI-1 — natural-language assistant

Optional LLM layer:

- “Lokasi mana paling kerap positif?”
- “Kes mana belum ada evidence?”
- “Ringkaskan trend 2025.”
- “Terangkan chain re-sampling Reban C.”

The model receives only the already-normalised surveillance JSON, not unrestricted Drive access.

### Phase AI-2 — evidence-assisted review

Optional later stage:

- read uploaded laboratory reports;
- compare source report against spreadsheet row;
- flag contradictions;
- suggest classification for human approval.

AI must never silently overwrite official laboratory findings.
