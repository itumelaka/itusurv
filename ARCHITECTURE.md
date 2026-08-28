# Architecture

## Architecture Goal

Maintain a simple, presentation-first architecture with a static GitHub Pages frontend while keeping surveillance classification and source access server-side through Google Apps Script.

## Production Flow

```text
Google Sheet: KEPUTUSAN UJIAN MAKMAL BAGI TERNAKAN POLTRI
                |
                +--> Google Drive evidence links
                |
                v
       Google Apps Script audit API
                |
                v
   Normalised / grouped surveillance events
                |
                v
      GitHub Pages PWA frontend
                |
                +--> KPI / trends / hotspots
                +--> evidence / pending-review views
                +--> AI Assist Phase 1A
```

## Frontend

- HTML5
- CSS
- Vanilla JavaScript
- PWA manifest
- Service worker
- Responsive command-centre layout
- Local year/pathogen/location filtering after one full supported-year fetch

Production URL:

`https://itumelaka.github.io/itusurv/`

## Backend

Google Apps Script is the read-only surveillance API layer used by the production dashboard.

Responsibilities:

- read supported year sheets;
- normalise historical headers and values;
- group related rows into events;
- apply positive-classification safeguards;
- preserve explicit audit overrides;
- attach qualifying evidence metadata;
- calculate audited KPI and data-quality metrics.

The current supported production years are 2023, 2024 and 2025.

## Data Source of Truth

- Source laboratory records remain authoritative.
- The normalised audited event dataset is the analytical source of truth for ITUSurv.
- Frontend displays are derivatives of that audited dataset.
- The dashboard must not reinterpret raw source rows independently of backend audit rules.

## Filter Strategy

At startup or `Refresh Data`, the frontend requests the complete supported-year dataset.

After loading:

- year buttons filter locally;
- pathogen/finding filters apply locally;
- location filters apply locally;
- all derived charts, KPI and AI Assist outputs use the current filtered view.

This avoids unnecessary API calls when switching years and improves presentation responsiveness.

## AI Assist Architecture

### Phase 1A — Current

`AI ASSIST · AUDITED MODE` is deterministic frontend intelligence.

It:

- uses the already-audited filtered dataset;
- generates executive summaries;
- explains current view;
- identifies deterministic risk signals;
- supports common BM/English surveillance question intents;
- does not call an external AI model;
- has zero external AI API cost.

### Future LLM Integration

The current AI Assist interface is LLM-ready. A future generative model should be connected only through a secure server-side endpoint.

Required future safeguards:

- no API key in GitHub Pages;
- send only minimum audited context, not unrestricted raw source data;
- never override `PENDING_REVIEW` or classification rules;
- never invent missing evidence;
- clearly distinguish observation from interpretation;
- preserve deterministic fallback if the LLM is unavailable.

## PWA Strategy

The service worker caches the application shell. Current frontend cache release: `itusurv-command-v1.3.0`.

The dashboard should remain readable if the live API is temporarily unavailable, subject to available cached/fallback data.

## Security / Privacy

- Do not expose unnecessary personal data in the public frontend.
- Do not place credentials or AI API keys in frontend code.
- `.clasp.json` is kept out of Git tracking.
- Source evidence links are used only as required by the audited surveillance workflow.

## Presentation Mode

Primary design target:

- 16:9 screens;
- projectors;
- 60-inch TVs;
- desktop browser;
- responsive mobile fallback.
