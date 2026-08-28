# Architecture

## Architecture Goal

Use a simple static-first architecture that works reliably on GitHub Pages and is easy to maintain.

## High-Level Flow

```text
Google Drive / Spreadsheet / Lab PDFs
                |
                v
          Data Audit Layer
                |
                v
       Normalised Master Dataset
                |
                v
       Processed JSON Datasets
                |
                v
       Static Web / PWA Frontend
                |
                v
          GitHub Pages
```

## Initial Technology Direction

### Frontend

- HTML5
- CSS
- JavaScript
- PWA manifest
- Service worker
- Client-side charting / visualisation library to be selected during implementation

### Hosting

- GitHub Pages

### Data

Initial production dashboard should consume static generated JSON files.

Example:

```text
data/
├── positive-cases.json
├── locations.json
├── pathogens.json
├── metadata.json
└── summaries.json
```

## Why Static-First

Advantages:

- suitable for GitHub Pages;
- low operational complexity;
- no server required for presentation;
- fast loading;
- easy offline caching;
- source dataset can be regenerated independently from the UI.

## Future Data Sync Options

These are deliberately deferred until the data model is stable.

Possible future approaches:

1. Manual data export / JSON regeneration.
2. Google Apps Script read-only API.
3. Scheduled data transformation pipeline.
4. GitHub Actions build workflow.

## PWA Strategy

The service worker should cache:

- application shell;
- essential CSS and JavaScript;
- icons / logos;
- last validated dataset.

The application should clearly display the dataset update timestamp.

## Presentation Mode

A presentation mode should optimise the interface for:

- 16:9 screens;
- projectors;
- 60-inch TVs;
- full-screen browser mode;
- reduced small text;
- fewer controls visible unless required.

## Security / Privacy

The initial design must not expose unnecessary personal data.

If source documents contain names, phone numbers, staff details or identifiers not needed for surveillance analysis, they must not be carried into public JSON datasets.

## Source of Truth

- Source laboratory records remain authoritative.
- The normalised master dataset is the analytical source of truth for the dashboard.
- Dashboard JSON is a generated derivative and must be reproducible.
