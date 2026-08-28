# Source Audit

## Purpose

Track what source material has been reviewed, what period it covers and what remains unresolved.

This document must be updated throughout Phase 1.

## Known Source Types

### Master Spreadsheet

Working source:

**KEPUTUSAN UJIAN MAKMAL BAGI TERNAKAN POLTRI**

Observed coverage includes historical records across approximately **2021–2026**.

The spreadsheet is expected to provide the main index for:

- year;
- sample dates;
- locations;
- sample descriptions;
- findings;
- test details;
- links to supporting reports.

### Google Drive Source Folder 1

Contains historical laboratory report PDFs and organised case folders.

Observed items include:

- bacteriology reports;
- virology reports;
- parasitology report(s);
- `positive cases 2024`;
- serotyping material;
- MVZT-labelled report folders.

### Google Drive Source Folder 2

Contains later laboratory report PDFs and supporting folders.

Observed items include records relating to:

- AI;
- ND;
- VRI / virology;
- bacteriology;
- E. coli;
- Salmonella;
- re-sampling;
- 2025-era reports.

## Known Positive-Case Organisation

A folder named:

`positive cases 2024`

already exists and contains case-specific subfolders / reports.

This is useful as an audit aid, but it must not be assumed to be complete without comparing it against the master spreadsheet and all source reports.

## Audit Matrix

| Year | Spreadsheet reviewed | Drive reviewed | Positive classification reviewed | Status |
|---|---|---|---|---|
| 2021 | Pending | Pending | Pending | Not started |
| 2022 | Pending | Pending | Pending | Not started |
| 2023 | Pending | Pending | Pending | Not started |
| 2024 | Partial evidence observed | Partial evidence observed | Pending | In progress |
| 2025 | Partial evidence observed | Partial evidence observed | Pending | In progress |
| 2026 | Pending | Pending | Pending | Not started |

## Audit Questions

For every year:

1. How many records exist?
2. How many reports can be traced to source PDFs?
3. Which records are directly positive?
4. Which records are serology only?
5. Which findings have serotype follow-ups?
6. Which reports are duplicates?
7. Which are repeat tests?
8. Which are new samples following resampling?
9. Which locations recur?
10. Which sample points recur?
11. Are there missing months or incomplete records?

## Audit Output

Phase 1 should eventually produce:

```text
source inventory
positive candidate list
ambiguous-result list
duplicate / follow-up list
location vocabulary
sample-point vocabulary
organism vocabulary
year coverage summary
```

## Important Warning

Folder names such as `positive cases 2024` are supporting evidence only.

Final dashboard statistics must come from the audited normalised dataset rather than folder membership alone.
