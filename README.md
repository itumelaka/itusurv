# ITU Poultry Surveillance (`itusurv`)

Interactive poultry laboratory surveillance dashboard for Institut Teknologi Unggas (ITU).

## Project Goal

Build a presentation-first, interactive web/PWA dashboard that helps management quickly understand poultry laboratory surveillance findings, especially positive laboratory detections, recurring locations, sample points, pathogens and year-to-year patterns.

The dashboard is intended for large-screen presentation on projectors and 60-inch TVs, while remaining usable on desktop and mobile devices.

## Core Questions

The project is designed to answer:

1. What organisms or laboratory findings are detected most frequently?
2. Which locations are repeatedly associated with positive findings?
3. Which sample types or sample points are most frequently positive?
4. How often do positive findings recur within a year and across years?
5. Are there recurring hotspots that deserve attention?
6. How do patterns differ between bacteria, viruses and other laboratory findings?

## Current Scope

Initial source coverage: **2021–2026**.

Primary source materials include:

- master laboratory-results spreadsheet;
- laboratory report PDFs stored in Google Drive;
- existing folders containing identified positive cases;
- serotyping, bacteriology, virology and related laboratory reports.

The initial build focuses on **data audit and correct interpretation before visualisation**.

## Product Direction

- Custom web application / PWA
- GitHub Pages deployment
- Static-first architecture
- 16:9 presentation-first layout, with 1920×1080 as the primary display target
- Dark navy / teal / emerald visual language with restrained amber highlights
- Large typography suitable for projectors and large TVs
- Smooth, subtle animation rather than decorative motion
- Interactive filters by year, pathogen, location and sample type
- Offline-friendly application shell and last-known dataset where practical

## Important Data Principle

A laboratory result must not be classified as a disease-positive event merely because a value exists.

For example, bacteriological isolation/detection and confirmed molecular-positive findings may qualify as positive detections, while serology or antibody titres such as AI/ND HI titres require separate interpretation.

Classification rules are documented in [`POSITIVE_CLASSIFICATION_RULES.md`](POSITIVE_CLASSIFICATION_RULES.md).

## Planned Dashboard Views

1. **Executive Overview** — key metrics and overall positive trend.
2. **Where Are The Positives?** — locations, sample points and hotspot analysis.
3. **What Are We Detecting?** — organisms, pathogen groups and serotypes.
4. **Recurring Hotspots** — repeated positive events over time.

## Project Status

**Phase 1 — Data Audit / Project Foundation**

No production statistics should be treated as final until the source audit, normalisation and positive-classification rules are completed.

## Documentation

- [`PROJECT_CHARTER.md`](PROJECT_CHARTER.md)
- [`ARCHITECTURE.md`](ARCHITECTURE.md)
- [`DATA_MODEL.md`](DATA_MODEL.md)
- [`POSITIVE_CLASSIFICATION_RULES.md`](POSITIVE_CLASSIFICATION_RULES.md)
- [`DATA_NORMALISATION.md`](DATA_NORMALISATION.md)
- [`DASHBOARD_SPEC.md`](DASHBOARD_SPEC.md)
- [`DEVELOPMENT_PLAN.md`](DEVELOPMENT_PLAN.md)
- [`DECISIONS.md`](DECISIONS.md)
- [`SOURCE_AUDIT.md`](SOURCE_AUDIT.md)

## Repository

Repository: `itumelaka/itusurv`

Planned GitHub Pages path:

`https://itumelaka.github.io/itusurv/`

GitHub Pages should only be enabled after the first dashboard build is validated.
