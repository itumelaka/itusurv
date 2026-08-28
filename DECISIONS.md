# Project Decisions

This file records significant project decisions and the reasons behind them.

## D001 — Build a Custom Web/PWA Dashboard

**Decision:** Use a custom web application / PWA.

**Reason:** Presentation-oriented, highly interactive, visually controlled and suitable for large displays.

**Status:** Accepted.

## D002 — Use GitHub Pages

**Decision:** Use GitHub Pages as the production frontend host.

Production URL: `https://itumelaka.github.io/itusurv/`

**Status:** Accepted and implemented.

## D003 — Repository Name

**Decision:** Repository name is `itusurv`.

**Status:** Accepted.

## D004 — Presentation-First Design

**Decision:** 16:9 projector / large-TV presentation is the primary UI target, with responsive desktop/mobile fallback.

**Status:** Accepted and implemented.

## D005 — Visual Direction

**Decision:** Dark navy / teal / emerald command-centre dashboard with restrained lime/amber emphasis.

**Status:** Accepted and implemented.

## D006 — Animation Style

**Decision:** Use subtle functional animation only.

**Status:** Accepted.

## D007 — Data Audit Before KPI Coding

**Decision:** Classification and normalisation rules take precedence over dashboard KPI convenience.

**Status:** Accepted and enforced.

## D008 — Separate Serology from Direct Detection

**Decision:** Antibody titre / serology records are not automatically classified as direct disease-positive events.

**Status:** Accepted and enforced.

## D009 — Live Google Apps Script API

**Decision:** Replace the initial static-only production assumption with a read-only Google Apps Script surveillance API while retaining GitHub Pages for the frontend.

**Reason:** Enables controlled live refresh from the audited Google Sheet while preserving a simple static/PWA frontend.

**Status:** Accepted and implemented.

## D010 — GitHub as Version-Control Source of Truth

**Decision:** Development folders may exist in OneDrive, but GitHub remains the source of truth for application version history.

**Status:** Accepted.

## D011 — Supported Production Years Are Explicit

**Decision:** Current production coverage is 2023, 2024 and 2025 only.

**Reason:** A year is added only after source-layout compatibility and surveillance interpretation are audited.

**Status:** Accepted.

## D012 — Pending-Review Audit Overrides Are Authoritative

**Decision:** Explicit audit overrides must take precedence over inferred evidence/classification state.

`MVZT0048/24` remains `PENDING_REVIEW`, `dashboardPositive=false`, `evidenceStatus=NO_ATTACHMENT`, and is excluded from positive KPI.

**Status:** Accepted and implemented.

## D013 — AI Assist Phase 1A Is Deterministic, Not a Generative LLM

**Decision:** Ship AI Assist v1.3.0 as audited deterministic intelligence.

**Reason:** It provides useful executive summaries, risk signals and natural surveillance question handling with no external AI API cost, no API-key exposure and no hallucination dependency.

User-facing label: `AI ASSIST · AUDITED MODE`.

**Status:** Accepted and implemented.

## D014 — Preserve an LLM-Ready Architecture for Future Use

**Decision:** Keep the AI Assist UI and context flow ready for a future generative LLM, but do not activate one merely for demonstration.

Any future LLM must:

- use a secure server-side API;
- receive only minimum audited context;
- never override classification or `PENDING_REVIEW`;
- never invent missing evidence;
- preserve privacy/governance controls;
- clearly distinguish observation from interpretation;
- retain deterministic fallback.

**Status:** Accepted; future implementation deferred.
