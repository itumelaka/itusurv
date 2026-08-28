# ITUSurv Project Status — 28 August 2026

## Release

Frontend: **v1.3.0**

Production dashboard: `https://itumelaka.github.io/itusurv/`

Latest feature commit:

`1d420b9 feat: add AI Assist deterministic intelligence`

Audited 2023 support commit:

`a590807 feat: add audited 2023 surveillance support`

## Backend

Google Apps Script production Web App uses the verified v1.2.2 audit logic snapshot (Version 7).

Supported years: 2023, 2024, 2025.

Verified baseline:

- positiveSamplePoints: 32
- positiveEvents: 15
- locationsInvolved: 9
- findings: 10
- verifiedEvents: 15
- pendingReview: 1
- evidenceCoveragePct: 94

## AI Assist

Phase 1A is production-ready and verified.

Current implementation:

- deterministic audited intelligence;
- no external AI API;
- zero AI API cost;
- executive summary;
- explain current view;
- identify risk signals;
- BM/English surveillance question intents;
- active-filter aware;
- `MVZT0048/24` excluded from positive outputs.

The interface is LLM-ready, but generative LLM integration is intentionally deferred until an appropriate approved API/model and governance approach are available.

## Audit Notes

- Dataset status remains PROVISIONAL.
- Historical 2023 support is active.
- `Salmonella Braenderup` casing is canonicalised across years.
- `MVZT0048/24` remains PENDING_REVIEW and has no qualifying evidence attachment in the audited API state.
- Serology/titre records are not automatically treated as direct pathogen-positive events.

## Session Close-Out

- Backend live audit verified.
- Frontend GitHub main synchronized.
- GitHub Pages AI Assist verified by live user testing.
- Manual v1.3.0 prepared for management handover.
